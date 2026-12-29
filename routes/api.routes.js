const express = require('express');
const router = express.Router();
const playlists = require('../controllers/playlists-api.controller');
const itunes = require('../services/itunes.client');

const tracks = require('../controllers/tracks-api.controller');
const calculator = require('../controllers/calculator.controller');
const validate = require('../middlewares/validate');
const trackSchema = require('../lib/track-schema');

const { requireRole } = require('../middlewares/auth');
const { verifyCsrfToken, getCsrfToken } = require('../middlewares/csrf');

// Protect all data modification endpoints.
const protectWrite = [
    requireRole('admin', 'editor'),
    verifyCsrfToken
];

// CSRF token for authenticated API clients.
router.get('/csrf', (req, res) => {
    res.set('Cache-Control', 'no-store');

    return res.json({
        csrfToken: getCsrfToken(req)
    });
});

// Tracks - available to authenticated users.
router.get('/tracks', tracks.list);
router.get('/tracks/:id', tracks.show);

// Only admins and editors can modify tracks.
router.post(
    '/tracks',
    ...protectWrite,
    validate(trackSchema),
    tracks.create
);

router.put(
    '/tracks/:id',
    ...protectWrite,
    validate(trackSchema),
    tracks.update
);

router.delete(
    '/tracks/:id',
    ...protectWrite,
    tracks.remove
);

// Calculator
router.get('/calculate', calculator.calculateApi);

// Playlist relations
router.get('/tracks/:id/playlists', playlists.list);

router.post(
    '/tracks/:id/playlists',
    ...protectWrite,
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

// Reports
router.get(
    '/reports/playlist-duration',
    playlists.report
);

// External API
router.get('/external/itunes', async (req, res) => {
    const result = await itunes.search(req.query.q);

    return res
        .set('X-Cache', result.cacheHit ? 'HIT' : 'MISS')
        .json(result.data);
});

module.exports = router;