const express = require('express');
const router = express.Router();
const playlists = require('../controllers/playlists-api.controller');
const itunes = require('../services/itunes.client');

const tracks = require('../controllers/tracks-api.controller');
const calculator = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const trackSchema = require('../lib/track-schema');

router.get('/tracks', tracks.list);
router.get('/tracks/:id', tracks.show);

router.post('/tracks', validate(trackSchema), tracks.create);
router.put('/tracks/:id', validate(trackSchema), tracks.update);
router.delete('/tracks/:id', tracks.remove);

router.get('/calculate', calculator.calculateApi);

router.get('/tracks/:id/playlists', playlists.list);

router.post(
    '/tracks/:id/playlists',
    validate({
        playlistId: {
            type: 'string',
            required: true,
            min: 36,
            max: 36
        },
        position: {
            type: 'integer',
            required: true,
            min: 1,
            max: 2147483647
        }
    }),
    playlists.add
);

router.get('/reports/playlist-duration', playlists.report);

router.get('/external/itunes', async (req, res) => {
    const result = await itunes.search(req.query.q);

    return res
        .set('X-Cache', result.cacheHit ? 'HIT' : 'MISS')
        .json(result.data);
});

module.exports = router;
