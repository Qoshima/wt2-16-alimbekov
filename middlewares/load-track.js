const service = require('../services/tracks.service');

async function loadTrack(req, res, next) {
    const track = await service.getTrackById(req.params.id);
    req.track = track;
    next();
}

module.exports = loadTrack;
