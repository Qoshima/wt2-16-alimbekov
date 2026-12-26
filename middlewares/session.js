const session = require('express-session');
const FileStore = require('session-file-store')(session);
const path = require('node:path');
const os = require('node:os');

function createSessionMiddleware() {
    const secret = process.env.SESSION_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error('SESSION_SECRET must be configured');
    }

    const sessionDir = process.env.SESSION_DATA_DIR ||
        path.join(
            os.homedir(),
            '.local/state/wt2-music-library/sessions'
        );

    const isProduction = process.env.NODE_ENV === 'production';

    return session({
        name: 'wt2.sid',

        secret,

        store: new FileStore({
            path: sessionDir,
            ttl: 60 * 60 * 8
        }),

        resave: false,
        saveUninitialized: false,

        cookie: {
            httpOnly: true,
            secure: isProduction,
            sameSite: 'lax',
            maxAge: 1000 * 60 * 60 * 8
        }
    });
}

module.exports = createSessionMiddleware;
