const playlists = require('../models/playlists.repository');
const tracks = require('../models/tracks.repository');

const {
    NotFoundError,
    ValidationError
} = require('../lib/errors');

async function list(req, res) {
    const includePrivate = ['admin', 'editor'].includes(req.user?.role);

    const track = await tracks.findByIdWithPlaylists(
        req.params.id,
        includePrivate
    );

    if (!track) {
        throw new NotFoundError('Track not found');
    }

    return res.json(track.playlists);
}

async function add(req, res) {
    const result = await playlists.addTrack(
        req.params.id,
        req.body.playlistId,
        req.body.position
    );

    return res.status(201).json(result);
}

function validateDate(value) {
    if (value === undefined) return null;

    if (
        typeof value !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw new ValidationError('Use YYYY-MM-DD date format');
    }

    const date = new Date(value);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value ||
        value.startsWith('0000-')
    ) {
        throw new ValidationError('Invalid date');
    }

    return value;
}

async function report(req, res) {
    const from = validateDate(req.query.from);
    const to = validateDate(req.query.to);

    if (from && to && from > to) {
        throw new ValidationError('Invalid date range');
    }

    const includePrivate = ['admin', 'editor'].includes(req.user?.role);

    return res.json(
        await playlists.getDurationReport(from, to, includePrivate)
    );
}

module.exports = {
    list,
    add,
    report
};
