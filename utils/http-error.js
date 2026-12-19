const NAMES = {
    400: 'ValidationError',
    404: 'NotFound',
    409: 'Conflict'
};

class HttpError extends Error {
    constructor(status, message, fields) {
        super(message);
        this.status = status;
        this.code = NAMES[status] || 'HttpError';
        this.fields = fields || {};
    }
}

module.exports = { HttpError };
