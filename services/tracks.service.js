const repository = require('../models/tracks.repository');
const ALLOWED_SORT_FIELDS = ['title', 'durationSec', 'releaseYear'];
const ALLOWED_ORDERS = ['asc', 'desc'];
const { ValidationError, NotFoundError, ConflictError } = require('../lib/errors');
const crypto = require('node:crypto');

let mutationQueue = Promise.resolve();

function enqueueMutation(operation) {
    const nextOperation = mutationQueue.then(operation);
    mutationQueue = nextOperation.catch(() => {});
    return nextOperation;
}

async function listTracks(query = {}) {
    if (query.sort !== undefined && !ALLOWED_SORT_FIELDS.includes(query.sort)) {
        throw new ValidationError('Invalid sort field');
    }

    if (query.order !== undefined && !ALLOWED_ORDERS.includes(query.order)) {
        throw new ValidationError('Invalid sort order');
    }

    if (query.q !== undefined && typeof query.q !== 'string') {
        throw new ValidationError('Query parameter q must be a string');
    }

    if (query.genre !== undefined && typeof query.genre !== 'string') {
        throw new ValidationError('Query parameter genre must be a string');
    }

    let tracks = await repository.findAll();

    if (query.q) {
        const searchTerm = query.q.trim().toLowerCase();
        tracks = tracks.filter(track =>
            track.title.toLowerCase().includes(searchTerm) ||
            track.artist.toLowerCase().includes(searchTerm) ||
            track.album.toLowerCase().includes(searchTerm)
        );
    }

    if (query.genre) {
        tracks = tracks.filter(track => track.genre === query.genre);
    }

    if (query.sort) {
        const order = query.order === 'desc' ? -1 : 1;

        tracks = tracks.sort((a, b) => {
            let result = 0;

            switch (query.sort) {
                case 'title':
                    result = a.title.localeCompare(b.title);
                    break;
                case 'durationSec':
                    result = a.durationSec - b.durationSec;
                    break;
                case 'releaseYear':
                    result = a.releaseYear - b.releaseYear;
                    break;
                default:
                    return 0;
            }

            return result * order;
        });
    }

    return tracks;
}

async function getTrackById(id) {
    const track = await repository.findById(id);

    if (!track) {
        throw new NotFoundError('Track not found');
    }

    return track;
}

async function ensureUniqueTrack(data, excludeId = null) {
    const tracks = await repository.findAll();

    const isDuplicate = tracks.some(track => {
        if (track.id === excludeId) {
            return false;
        }

        const titleMatch = track.title.trim().toLowerCase() === data.title.trim().toLowerCase();
        const artistMatch = track.artist.trim().toLowerCase() === data.artist.trim().toLowerCase();
        const albumMatch = track.album.trim().toLowerCase() === data.album.trim().toLowerCase();

        return titleMatch && artistMatch && albumMatch;
    });

    if (isDuplicate) {
        throw new ConflictError('Track with same title, artist and album already exists');
    }
}

async function createTrack(data) {
    return enqueueMutation(async () => {
        await ensureUniqueTrack(data);

        const now = new Date().toISOString();

        const track = {
            id: crypto.randomUUID(),
            title: data.title,
            artist: data.artist,
            album: data.album,
            durationSec: data.durationSec,
            genre: data.genre,
            bpm: data.bpm,
            releaseYear: data.releaseYear,
            createdAt: now,
            updatedAt: now
        };

        return await repository.create(track);
    });
}

async function updateTrack(id, data) {
    return enqueueMutation(async () => {
        await getTrackById(id);
        await ensureUniqueTrack(data, id);

        const now = new Date().toISOString();

        const changes = {
            title: data.title,
            artist: data.artist,
            album: data.album,
            durationSec: data.durationSec,
            genre: data.genre,
            bpm: data.bpm,
            releaseYear: data.releaseYear,
            updatedAt: now
        };

        return await repository.update(id, changes);
    });
}

async function deleteTrack(id) {
    return enqueueMutation(async () => {
        const result = await repository.remove(id);

        if (!result) {
            throw new NotFoundError('Track not found');
        }

        return true;
    });
}

module.exports = {
    listTracks,
    getTrackById,
    createTrack,
    updateTrack,
    deleteTrack
};
