const {
    ValidationError,
    NotFoundError,
    ConflictError
} = require('../lib/errors');

function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    let status = 500;
    let message = err.message || 'Internal server error';

    // PostgreSQL errors
    switch (err.code) {
        case '23505':
            status = 409;
            message = 'Duplicate record already exists';
            break;

        case '23503':
            status = req.method === 'DELETE' ||
            req.path.endsWith('/delete') ? 409 : 400;

            message = 'Foreign key constraint violation';
            break;

        case '23514':
            status = 400;
            message = 'Database constraint violation';
            break;

        case '22P02':
            status = 400;
            message = 'Invalid input format';
            break;

        case '23502':
        case '22001':
            status = 400;
            message = 'Invalid field value';
            break;
    }

    const databaseCodes = [
        '23505', '23503', '23514',
        '22P02', '23502', '22001'
    ];

    if (databaseCodes.includes(err.code)) {
        // Log database details only on the server.
        console.error('PostgreSQL error:', err.code, err.message);
    } else if (err instanceof ValidationError) {
        status = 400;
    } else if (err instanceof NotFoundError) {
        status = 404;
    } else if (err instanceof ConflictError) {
        status = 409;
    } else if (
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status <= 599
    ) {
        status = err.status;
    }

    if (status >= 500) {
        console.error(err.stack);

        const safeMessages = {
            502: 'External API request failed',
            504: 'External API request timed out'
        };

        message = safeMessages[status] ||
            'Internal server error';
    }

    const errorNames = {
        400: 'BadRequest',
        404: 'NotFound',
        409: 'Conflict',
        500: 'InternalServerError',
        502: 'BadGateway',
        504: 'GatewayTimeout'
    };

    const errorName = errorNames[status] || 'RequestError';

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(status).json({
            error: errorName,
            message
        });
    }

    // Preserve A2 form validation behavior.
    const formMode = res.locals.trackFormMode;

    if (
        (status === 400 || status === 409) &&
        (formMode === 'create' || formMode === 'edit')
    ) {
        const track = { ...(req.body || {}) };

        const errors = err.errors &&
        Object.keys(err.errors).length > 0
            ? err.errors
            : { _form: message };

        if (formMode === 'edit') {
            track.id = req.track?.id;
        }

        return res.status(status).render('tracks/form', {
            track,
            errors,
            mode: formMode
        });
    }

    return res.status(status).render('error', {
        status,
        message
    });
}

module.exports = errorHandler;
