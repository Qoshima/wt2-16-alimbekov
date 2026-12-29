const express = require('express');
const path = require('node:path');

const pagesRouter = require('./routes/pages.routes');
const tracksRouter = require('./routes/tracks.routes');
const apiRouter = require('./routes/api.routes');
const calculatorRouter = require('./routes/calculator.routes');
const authRouter = require('./routes/auth.routes');

const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const createSessionMiddleware = require('./middlewares/session');
const { getCsrfToken } = require('./middlewares/csrf');
const {
    loadCurrentUser,
    requireAuth
} = require('./middlewares/auth');

const app = express();

app.locals.trackSchema = require('./lib/track-schema');
app.locals.currentUser = null;
app.locals.csrfToken = '';

// Trust only the local reverse proxy (Cloudflare Tunnel).
app.set('trust proxy', 'loopback');
app.disable('x-powered-by');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Так браузеры и прокси получат указание не кешировать страницы с приватными данными
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
});

// Request parsers
app.use(express.urlencoded({
    extended: false,
    limit: '10kb'
}));

app.use(express.json({
    limit: '10kb'
}));

// Static assets
app.use(express.static(path.join(__dirname, 'public'), {
    index: false
}));

// Request logger
app.use(logger);

// Authentication

app.use(createSessionMiddleware());

// Make CSRF token available in every EJS template.
app.use((req, res, next) => {
    res.locals.csrfToken = getCsrfToken(req);
    next();
});

app.use(loadCurrentUser);
app.use('/', authRouter);


// Require login for all application routes
app.use(requireAuth);

// Application routes
app.use('/', pagesRouter);
app.use('/tracks', tracksRouter);
app.use('/calculator', calculatorRouter);
app.use('/api', apiRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;