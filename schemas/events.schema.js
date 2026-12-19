const CATEGORIES = ['concert', 'theatre', 'sport', 'conference', 'festival', 'exhibition'];

const SORT_FIELDS = ['title', 'startsAt', 'price', 'city', 'capacity'];

const ORDERS = ['asc', 'desc'];

const eventSchema = {
    title: { type: 'string', required: true, min: 2, max: 200 },
    category: { type: 'enum', required: true, values: CATEGORIES },
    startsAt: { type: 'date', required: true },
    city: { type: 'string', required: true, min: 2, max: 100 },
    venue: { type: 'string', required: true, min: 2, max: 150 },
    price: { type: 'number', required: true, min: 0, max: 10000000 },
    capacity: { type: 'integer', required: true, min: 1, max: 1000000 }
};

const listQuerySchema = {
    q: { type: 'string', max: 100 },
    category: { type: 'enum', values: CATEGORIES },
    sort: { type: 'enum', values: SORT_FIELDS },
    order: { type: 'enum', values: ORDERS }
};

module.exports = { CATEGORIES, SORT_FIELDS, ORDERS, eventSchema, listQuerySchema };
