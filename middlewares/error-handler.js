const { HttpError } = require('../utils/http-error');
const { isApiRequest } = require('../utils/request');

function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 600 ? err.status : 500;
    if (status === 500) console.error(err.stack);

    const message = status === 500 ? 'Something went wrong on our side.' : err.message;
    const fields = status === 500 ? {} : err.fields || {};
    const hasFields = Object.keys(fields).length > 0;
    const code = status === 500 ? 'InternalError' : err instanceof HttpError ? err.code : 'RequestError';

    if (isApiRequest(req)) {
        const body = { error: code, message };
        if (hasFields) body.fields = fields;
        return res.status(status).json(body);
    }

    if (res.locals.form && (status === 400 || status === 409)) {
        const values = (req.method === 'GET' ? req.query : req.body) || {};
        return res.status(status).render(res.locals.form.view, {
            errors: fields,
            formError: hasFields ? null : message,
            values
        });
    }

    res.status(status).render('error', { status, message, fields });
}

module.exports = errorHandler;
