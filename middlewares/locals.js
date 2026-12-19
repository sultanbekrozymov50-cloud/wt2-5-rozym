const MESSAGES = {
    created: 'Event created.',
    updated: 'Event updated.',
    deleted: 'Event deleted.'
};

function locals(req, res, next) {
    const key = req.query.msg;
    res.locals.message = typeof key === 'string' && Object.hasOwn(MESSAGES, key) ? MESSAGES[key] : null;
    next();
}

module.exports = locals;
