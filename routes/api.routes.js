const express = require('express');
const router = express.Router();
const controller = require('../controllers/tracks.controller');
const loadTrack = require('../middlewares/load-track');
const calculatorController = require('../controllers/calculator.controller');

router.get('/tracks', controller.list);
router.get('/tracks/:id', loadTrack, controller.show);

router.get('/calculate', calculatorController.calculateApi);

module.exports = router;