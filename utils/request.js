function isApiRequest(req) {
    return req.originalUrl === '/api' || req.originalUrl.startsWith('/api/') || req.originalUrl.startsWith('/api?');
}

module.exports = { isApiRequest };
