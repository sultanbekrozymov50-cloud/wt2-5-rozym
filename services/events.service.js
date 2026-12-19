const crypto = require('crypto');
const repository = require('../models/events.repository');
const { HttpError } = require('../utils/http-error');

const DEFAULT_LIMIT = 6;

function normalize(text) {
    return String(text).trim().toLowerCase();
}

function matchesQuery(event, q) {
    const needle = normalize(q);
    return [event.title, event.city, event.venue].some((text) => normalize(text).includes(needle));
}

function comparator(field, order) {
    const direction = order === 'desc' ? -1 : 1;
    return (a, b) => {
        const x = a[field];
        const y = b[field];
        const result = typeof x === 'string'
            ? x.localeCompare(y, 'en', { sensitivity: 'base' })
            : x - y;
        return result * direction;
    };
}

async function list(filters = {}) {
    const { q, category, sort = 'startsAt', order = 'asc' } = filters;
    const events = await repository.findAll();
    return events
        .filter((event) => !q || matchesQuery(event, q))
        .filter((event) => !category || event.category === category)
        .sort(comparator(sort, order));
}

function paginate(items, page = 1, limit = DEFAULT_LIMIT) {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / limit));
    const current = Math.min(page, pages);
    const start = (current - 1) * limit;
    return { items: items.slice(start, start + limit), total, page: current, pages, limit };
}

async function getById(id) {
    const event = await repository.findById(id);
    if (!event) throw new HttpError(404, 'Event not found');
    return event;
}

function assertInFuture(startsAt) {
    if (new Date(startsAt).getTime() <= Date.now()) {
        throw new HttpError(400, 'Validation failed', { startsAt: 'Start date must be in the future.' });
    }
}

async function assertVenueIsFree(data, excludeId) {
    const events = await repository.findAll();
    const time = new Date(data.startsAt).getTime();
    const busy = events.find((event) =>
        event.id !== excludeId &&
        new Date(event.startsAt).getTime() === time &&
        normalize(event.venue) === normalize(data.venue) &&
        normalize(event.city) === normalize(data.city)
    );
    if (busy) {
        throw new HttpError(409, `${data.venue} in ${data.city} is already booked at this time by "${busy.title}".`);
    }
}

async function create(data) {
    assertInFuture(data.startsAt);
    await assertVenueIsFree(data);
    const now = new Date().toISOString();
    const event = { id: crypto.randomUUID(), ...data, createdAt: now, updatedAt: now };
    return repository.insert(event);
}

async function update(id, data) {
    const current = await getById(id);
    if (new Date(data.startsAt).getTime() !== new Date(current.startsAt).getTime()) {
        assertInFuture(data.startsAt);
    }
    await assertVenueIsFree(data, id);
    return repository.update(id, { ...data, updatedAt: new Date().toISOString() });
}

async function remove(id) {
    await getById(id);
    await repository.remove(id);
}

module.exports = { list, paginate, getById, create, update, remove, DEFAULT_LIMIT };
