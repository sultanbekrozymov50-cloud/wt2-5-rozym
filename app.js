const path = require('path');
const express = require('express');
const config = require('./config');
const locals = require('./middlewares/locals');
const logger = require('./middlewares/logger');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.locals.student = config.student;

app.use(express.urlencoded({ extended: false, limit: config.bodyLimit }));
app.use(express.json({ limit: config.bodyLimit }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(locals);
app.use(logger);

module.exports = app;
