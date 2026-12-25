const fs = require('node:fs/promises'); //async operations with files
const path = require('node:path'); //work with path
const TRACKS_FILE = path.resolve(process.env.TRACKS_DATA_FILE || path.join(__dirname, '..', 'data', 'tracks.json'));
let writeQueue = Promise.resolve();

function enqueueWrite(operation) {
    const nextOperation = writeQueue.then(operation);
    writeQueue = nextOperation.catch(() => {});
    return nextOperation;
}

async function findAll() {
    const data = await fs.readFile(TRACKS_FILE, 'utf8');
    const tracks = JSON.parse(data);

    if (!Array.isArray(tracks)) {
        throw new Error('Invalid tracks file format');
    }

    return tracks;
}

async function findById(id) {
        const tracks = await findAll();
        const foundTrack = tracks.find(track => track.id === id);
        return foundTrack || null;
}

async function writeTracks(tracks) {
        const tempFile = TRACKS_FILE + '.tmp';

        const jsonContent = JSON.stringify(tracks, null, 2);

        await fs.writeFile(tempFile, jsonContent, 'utf8');

        await fs.rename(tempFile, TRACKS_FILE);
}

async function create(track) {
    return enqueueWrite(async () => {
        const tracks = await findAll();
        tracks.push(track);
        await writeTracks(tracks);
        return track;
    });
}

async function update(id, changes) {
    return enqueueWrite(async () => {
        const tracks = await findAll();
        const index = tracks.findIndex(track => track.id === id);

        if (index === -1) {
            return null;
        }

        tracks[index] = {
            ...tracks[index],
            ...changes,
            id: tracks[index].id,
            createdAt: tracks[index].createdAt
        };
        await writeTracks(tracks);
        return tracks[index];
    });
}

async function remove(id) {
    return enqueueWrite(async () => {
        const tracks = await findAll();
        const index = tracks.findIndex(track => track.id === id);

        if (index === -1) {
            return false;
        }

        tracks.splice(index, 1);
        await writeTracks(tracks);
        return true;
    });
}

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove
};