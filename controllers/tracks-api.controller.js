const repository = require('../models/tracks.repository');
const service = require('../services/tracks.service');
const trackSchema = require('../lib/track-schema');
const itunes = require('../services/itunes.client');

const {
    ValidationError,
    NotFoundError
} = require('../lib/errors');

function positiveInteger(value, fallback, max) {
    if (value === undefined) return fallback;

    if (
        typeof value !== 'string' ||
        !/^[0-9]+$/.test(value)
    ) {
        throw new ValidationError('Invalid pagination parameter');
    }

    const number = Number(value);

    if (!Number.isSafeInteger(number) || number < 1 || number > max) {
        throw new ValidationError('Pagination value out of range');
    }

    return number;
}

async function list(req, res) {
    const {
        q = '',
        genre,
        sort = 'title',
        order = 'asc'
    } = req.query;

    const page = positiveInteger(req.query.page, 1, 1000000);
    const limit = positiveInteger(req.query.limit, 10, 50);

    if (typeof q !== 'string' || q.length > 200) {
        throw new ValidationError('Invalid search query');
    }

    if (
        genre !== undefined &&
        !trackSchema.genre.values.includes(genre)
    ) {
        throw new ValidationError('Invalid genre');
    }

    if (!['title', 'durationSec', 'releaseYear'].includes(sort)) {
        throw new ValidationError('Invalid sort field');
    }

    if (!['asc', 'desc'].includes(order)) {
        throw new ValidationError('Invalid sort order');
    }

    const result = await repository.findPage({
        q: q.trim(),
        genre,
        sort,
        order,
        page,
        limit
    });

    return res.json(result);
}

async function show(req, res) {
    const track = await repository.findByIdWithPlaylists(req.params.id);

    if (!track) {
        throw new NotFoundError('Track not found');
    }

    return res.json(track);
}

async function create(req, res) {
    const track = await service.createTrack(req.body);

    return res
        .status(201)
        .location(`/api/tracks/${track.id}`)
        .json(track);
}

async function update(req, res) {
    const track = await service.updateTrack(
        req.params.id,
        req.body
    );

    return res.json(track);
}

async function remove(req, res) {
    await service.deleteTrack(req.params.id);

    return res.status(204).end();
}

async function show(req, res) {
    const track = await repository.findByIdWithPlaylists(req.params.id);

    if (!track) {
        throw new NotFoundError('Track not found');
    }

    if (req.query.include === 'external') {
        const result = await itunes.search(
            `${track.title} ${track.artist}`
        );

        const matches = result.data.filter(item =>
            item.title.trim().toLowerCase() ===
            track.title.trim().toLowerCase() &&
            item.artist.trim().toLowerCase() ===
            track.artist.trim().toLowerCase()
        );

        if (matches.length === 0) {
            throw new NotFoundError('Matching iTunes track not found');
        }

        track.external = matches.find(item =>
            item.album?.trim().toLowerCase() ===
            track.album.trim().toLowerCase()
        ) || matches[0];

        res.set('X-Cache', result.cacheHit ? 'HIT' : 'MISS');
    }

    return res.json(track);
}

module.exports = {
    list,
    show,
    create,
    update,
    remove
};
