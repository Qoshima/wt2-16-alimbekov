const {
    randomBytes,
    timingSafeEqual
} = require('node:crypto');

function getCsrfToken(req) {
    if (!req.session) {
        throw new Error('Session is required for CSRF');
    }

    if (!req.session.csrfToken) {
        req.session.csrfToken = randomBytes(32).toString('hex');
    }

    return req.session.csrfToken;
}

function verifyCsrfToken(req, res, next) {
    const expected = req.session?.csrfToken;
    const received = req.get('X-CSRF-Token') ?? req.body?._csrf;

    if (
        typeof expected !== 'string' ||
        typeof received !== 'string' ||
        !/^[a-f0-9]{64}$/.test(received)
    ) {
        return res.status(403).send('Invalid CSRF token');
    }

    const expectedBuffer = Buffer.from(expected, 'hex');
    const receivedBuffer = Buffer.from(received, 'hex');

    if (
        expectedBuffer.length !== 32 ||
        !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
        return res.status(403).send('Invalid CSRF token');
    }

    next();
}

module.exports = {
    getCsrfToken,
    verifyCsrfToken
};
