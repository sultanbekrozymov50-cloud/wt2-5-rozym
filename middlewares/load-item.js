const eventsService = require('../services/events.service');

async function loadItem(req, res, next) {
    const item = await eventsService.getById(req.params.id);
    req.item = item;
    res.locals.item = item;
    next();
}

module.exports = loadItem;
