const { readUsers } = require('../lib/auth-users');

// Load the current user from the server-side database.
async function loadCurrentUser(req, res, next) {
    req.user = null;
    res.locals.currentUser = null;

    const username = req.session?.username;

    if (!username) {
        return next();
    }

    const users = await readUsers();
    const user = users.find(
        account => account.username === username
    );

    if (user) {
        // Never expose the password hash to templates.
        req.user = {
            username: user.username,
            role: user.role
        };

        res.locals.currentUser = req.user;
    }

    next();
}

// Only authenticated users can access protected pages.
function requireAuth(req, res, next) {
    if (req.user) {
        return next();
    }

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Authentication required'
        });
    }

    return res.redirect('/login');
}

// Check whether the user's role is allowed.
function requireRole(...allowedRoles) {
    return function (req, res, next) {
        if (!req.user) {
            return requireAuth(req, res, next);
        }

        if (allowedRoles.includes(req.user.role)) {
            return next();
        }

        if (req.originalUrl.startsWith('/api/')) {
            return res.status(403).json({
                error: 'Forbidden',
                message: 'Insufficient permissions'
            });
        }

        return res.status(403).render('error', {
            status: 403,
            message: 'You do not have permission to perform this action.'
        });
    };
}

module.exports = {
    loadCurrentUser,
    requireAuth,
    requireRole
};
