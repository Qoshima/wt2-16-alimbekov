const { NotFoundError } = require('../lib/errors');

function notFound(req, res, next) {
    next(new NotFoundError('Page not found'));
}

module.exports = notFound;
