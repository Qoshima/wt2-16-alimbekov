const { performance } = require('node:perf_hooks');

function logger(req, res, next) {
    const start = performance.now();

    res.on('finish', () => {
        const duration = (performance.now() - start).toFixed(2);
        console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    });

    next();
}

module.exports = logger;
