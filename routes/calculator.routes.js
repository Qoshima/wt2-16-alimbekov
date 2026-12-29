
const express = require('express');
const router = express.Router();

const controller = require('../controllers/calculator.controller');
const { verifyCsrfToken } = require('../middlewares/csrf');

// Display calculator and results.
router.get('/', controller.show);

// Calculate with CSRF protection.
router.post(
    '/',
    verifyCsrfToken,
    controller.calculate
);

module.exports = router;