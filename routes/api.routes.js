const express = require('express');
const router = express.Router();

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

module.exports = router;
