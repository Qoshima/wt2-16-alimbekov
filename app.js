const express = require('express');
const path = require('node:path');
const pagesRouter = require('./routes/pages.routes');
const tracksRouter = require('./routes/tracks.routes');
const apiRouter = require('./routes/api.routes');
const calculatorRouter = require('./routes/calculator.routes');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();
app.locals.trackSchema = require('./lib/track-schema');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public'), {
    index: false
}));
app.use(logger);

app.use('/', pagesRouter);
app.use('/tracks', tracksRouter);
app.use('/calculator', calculatorRouter);
app.use('/api', apiRouter);

app.use(notFound);
app.use(errorHandler);

module.exports = app;