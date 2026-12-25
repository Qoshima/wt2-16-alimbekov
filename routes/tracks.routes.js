const express = require('express');
const router = express.Router();
const controller = require('../controllers/tracks.controller');
const loadTrack = require('../middlewares/load-track');
const validate = require('../middlewares/validate');
const trackSchema = require('../lib/track-schema');

function setFormMode(mode) {
    return function (req, res, next) {
        res.locals.trackFormMode = mode;
        next();
    };
}

router.get('/', controller.list);
router.get('/new', controller.newForm);
router.get('/:id/edit', loadTrack, controller.editForm);
router.get('/:id', loadTrack, controller.show);

router.post('/', setFormMode('create'), validate(trackSchema), controller.create);
router.post('/:id', loadTrack, setFormMode('edit'), validate(trackSchema), controller.update);
router.post('/:id/delete', loadTrack, controller.remove);

module.exports = router;