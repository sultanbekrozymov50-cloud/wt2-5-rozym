const CATEGORIES = ['concert', 'theatre', 'sport', 'conference', 'festival', 'exhibition'];

const SORT_FIELDS = ['title', 'startsAt', 'price', 'city', 'capacity'];

const ORDERS = ['asc', 'desc'];

const eventSchema = {
    title: { label: 'Title', type: 'string', required: true, min: 2, max: 200 },
    category: { label: 'Category', type: 'enum', required: true, values: CATEGORIES },
    startsAt: { label: 'Start date', type: 'date', required: true },
    city: { label: 'City', type: 'string', required: true, min: 2, max: 100 },
    venue: { label: 'Venue', type: 'string', required: true, min: 2, max: 150 },
    price: { label: 'Price', type: 'number', required: true, min: 0, max: 10000000 },
    capacity: { label: 'Capacity', type: 'integer', required: true, min: 1, max: 1000000 }
};

const listQuerySchema = {
    q: { label: 'Search text', type: 'string', max: 100 },
    category: { label: 'Category', type: 'enum', values: CATEGORIES },
    sort: { label: 'Sort field', type: 'enum', values: SORT_FIELDS },
    order: { label: 'Sort order', type: 'enum', values: ORDERS },
    page: { label: 'Page', type: 'integer', min: 1, max: 100000 },
    limit: { label: 'Page size', type: 'integer', min: 1, max: 50 }
};

module.exports = { CATEGORIES, SORT_FIELDS, ORDERS, eventSchema, listQuerySchema };
