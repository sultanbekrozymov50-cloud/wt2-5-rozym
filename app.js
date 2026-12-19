const path = require('path');
const express = require('express');
const config = require('./config');
const { CATEGORIES } = require('./schemas/events.schema');
const viewHelpers = require('./utils/view-helpers');
const locals = require('./middlewares/locals');
const logger = require('./middlewares/logger');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');
const pagesRoutes = require('./routes/pages.routes');
const eventsRoutes = require('./routes/events.routes');
const calculatorRoutes = require('./routes/calculator.routes');
const apiRoutes = require('./routes/api.routes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.locals.student = config.student;
app.locals.categories = CATEGORIES;
Object.assign(app.locals, viewHelpers);

app.use(express.urlencoded({ extended: false, limit: config.bodyLimit }));
app.use(express.json({ limit: config.bodyLimit }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(locals);
app.use(logger);

app.use('/', pagesRoutes);
app.use('/events', eventsRoutes);
app.use('/calculator', calculatorRoutes);
app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
