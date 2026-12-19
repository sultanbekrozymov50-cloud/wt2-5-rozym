const eventsService = require('../services/events.service');
const { SORT_FIELDS, ORDERS } = require('../schemas/events.schema');
const { toInputDateTime } = require('../utils/view-helpers');

const PAGE_SIZES = [6, 12, 24, 48];

function filtersFrom(valid) {
    return {
        q: valid.q || '',
        category: valid.category || '',
        sort: valid.sort || 'startsAt',
        order: valid.order || 'asc',
        limit: valid.limit || eventsService.DEFAULT_LIMIT
    };
}

async function index(req, res) {
    const filters = filtersFrom(req.valid);
    const events = await eventsService.list(filters);
    const pagination = eventsService.paginate(events, req.valid.page, filters.limit);
    res.render('events/list', {
        title: 'Events',
        events: pagination.items,
        pagination,
        filters,
        sortFields: SORT_FIELDS,
        orders: ORDERS,
        pageSizes: PAGE_SIZES
    });
}

function newForm(req, res) {
    res.render('events/form', { title: 'New event', errors: {}, formError: null, values: {} });
}

async function create(req, res) {
    const event = await eventsService.create(req.valid);
    res.redirect(303, `/events/${event.id}?msg=created`);
}

function show(req, res) {
    res.render('events/show', { title: req.item.title });
}

function editForm(req, res) {
    const values = { ...req.item, startsAt: toInputDateTime(req.item.startsAt) };
    res.render('events/form', { title: 'Edit event', errors: {}, formError: null, values });
}

async function update(req, res) {
    await eventsService.update(req.item.id, req.valid);
    res.redirect(303, `/events/${req.item.id}?msg=updated`);
}

async function remove(req, res) {
    await eventsService.remove(req.item.id);
    res.redirect(303, '/events?msg=deleted');
}

async function apiIndex(req, res) {
    res.json(await eventsService.list(filtersFrom(req.valid)));
}

function apiShow(req, res) {
    res.json(req.item);
}

module.exports = { index, newForm, create, show, editForm, update, remove, apiIndex, apiShow };
