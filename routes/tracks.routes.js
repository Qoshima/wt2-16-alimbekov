const express = require('express');
const router = express.Router();

const controller = require('../controllers/tracks.controller');
const loadTrack = require('../middlewares/load-track');
const validate = require('../middlewares/validate');
const trackSchema = require('../lib/track-schema');
const { requireRole } = require('../middlewares/auth');

const {
    getCsrfToken,
    verifyCsrfToken
} = require('../middlewares/csrf');

// Only admins and editors can modify tracks.
const canManageTracks = requireRole('admin', 'editor');

router.use((req, res, next) => {
    res.locals.csrfToken = getCsrfToken(req);
    next();
});

function setFormMode(mode) {
    return function (req, res, next) {
        res.locals.trackFormMode = mode;
        next();
    };
}

// READ — available to all authenticated users.

router.get('/', controller.list);

// CREATE form must come before /:id
router.get('/new', canManageTracks, controller.newForm);

// READ
router.get('/:id', loadTrack, controller.show);

router.post(
    '/',
    canManageTracks,
    verifyCsrfToken,
    setFormMode('create'),
    validate(trackSchema),
    controller.create
);

// UPDATE — admin and editor only.
router.get(
    '/:id/edit',
    canManageTracks,
    loadTrack,
    controller.editForm
);

router.post(
    '/:id',
    canManageTracks,
    verifyCsrfToken,
    loadTrack,
    setFormMode('edit'),
    validate(trackSchema),
    controller.update
);

// DELETE — admin and editor only.
router.post(
    '/:id/delete',
    canManageTracks,
    verifyCsrfToken,
    loadTrack,
    controller.remove
);



module.exports = router;
