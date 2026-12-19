const { HttpError } = require('../utils/http-error');

function notFound(req, res, next) {
    next(new HttpError(404, `Cannot ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
