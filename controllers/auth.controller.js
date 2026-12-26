const bcrypt = require('bcryptjs');
const { readUsers } = require('../lib/auth-users');
const { getCsrfToken } = require('../middlewares/csrf');

// Used to avoid exposing valid usernames through timing.
const dummyHashPromise = bcrypt.hash(
    'unused-placeholder-password',
    12
);

function showLogin(req, res) {
    if (req.session.username) {
        return res.redirect('/');
    }

    res.set('Cache-Control', 'no-store');

    return res.render('login', {
        error: null,
        csrfToken: getCsrfToken(req)
    });
}

async function login(req, res) {
    const { username, password } = req.body;

    const validInput =
        typeof username === 'string' &&
        typeof password === 'string' &&
        username.length >= 3 &&
        username.length <= 32 &&
        password.length > 0 &&
        Buffer.byteLength(password, 'utf8') <= 72;

    let user = null;
    let passwordMatches = false;

    if (validInput) {
        const users = await readUsers();

        user = users.find(
            account => account.username === username
        );

        passwordMatches = await bcrypt.compare(
            password,
            user?.passwordHash || await dummyHashPromise
        );
    }

    if (!user || !passwordMatches) {
        res.set('Cache-Control', 'no-store');

        return res.status(401).render('login', {
            error: 'Invalid username or password',
            csrfToken: getCsrfToken(req)
        });
    }

    // Prevent session fixation.
    await new Promise((resolve, reject) => {
        req.session.regenerate(err => {
            if (err) return reject(err);
            resolve();
        });
    });

    // Store only identity, not the password or role.
    req.session.username = user.username;

    await new Promise((resolve, reject) => {
        req.session.save(err => {
            if (err) return reject(err);
            resolve();
        });
    });

    return res.redirect(303, '/');
}

async function logout(req, res) {
    await new Promise((resolve, reject) => {
        req.session.destroy(err => {
            if (err) return reject(err);
            resolve();
        });
    });

    res.clearCookie('wt2.sid', { path: '/' });

    return res.redirect(303, '/login');
}

module.exports = {
    showLogin,
    login,
    logout
};
