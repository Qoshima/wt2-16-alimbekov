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

    if (err instanceof ValidationError) {
        status = 400;
    } else if (err instanceof NotFoundError) {
        status = 404;
    } else if (err instanceof ConflictError) {
        status = 409;
    } else if (err.status && Number.isInteger(err.status) && err.status >= 400 && err.status <= 599) {
        status = err.status;
    }

    let message = err.message || 'Internal server error';

    if (status >= 500) {
        console.error(err.stack);
        message = 'Internal server error';
    }

    const errorNames = {
        400: 'BadRequest',
        404: 'NotFound',
        409: 'Conflict',
        500: 'InternalServerError'
    };

    const errorName = errorNames[status] || (status >= 500 ? 'InternalServerError' : 'RequestError');

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(status).json({
            error: errorName,
            message: message
        });
    }

    // Повторное отображение формы с ошибками
    const formMode = res.locals.trackFormMode;
    if ((status === 400 || status === 409) && (formMode === 'create' || formMode === 'edit')) {
        const track = { ...(req.body || {}) };
        const errors = err.errors && Object.keys(err.errors).length > 0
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