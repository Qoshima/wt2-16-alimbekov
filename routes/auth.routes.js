const express = require('express');
const { rateLimit } = require('express-rate-limit');

const authController = require('../controllers/auth.controller');
const { verifyCsrfToken } = require('../middlewares/csrf');

const router = express.Router();

// Limit password guessing attempts.
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: 'Too many login attempts. Please try again later.'
});

// Display login page.
router.get('/login', authController.showLogin);

// Validate token and check credentials.
router.post(
    '/login',
    loginLimiter,
    verifyCsrfToken,
    authController.login
);

// Logout requires a valid CSRF token.
router.post(
    '/logout',
    verifyCsrfToken,
    authController.logout
);

module.exports = router;
