const express = require('express');
const router = express.Router();
const controller = require('../controllers/tracks.controller');
const loadTrack = require('../middlewares/load-track');

router.get('/tracks', controller.list);
router.get('/tracks/:id', loadTrack, controller.show);

module.exports = router;
