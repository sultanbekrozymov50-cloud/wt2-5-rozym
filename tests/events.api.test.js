const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { createApp } = require('./helpers/setup');

const app = createApp();

test('GET /api/events returns the seeded events as JSON', async () => {
    const res = await request(app).get('/api/events').expect(200).expect('Content-Type', /json/);
    assert.ok(Array.isArray(res.body));
    assert.ok(res.body.length >= 8);
});

test('GET /api/events searches case-insensitively with q', async () => {
    const res = await request(app).get('/api/events?q=JAZZ').expect(200);
    assert.strictEqual(res.body.length, 1);
    assert.strictEqual(res.body[0].title, 'Almaty Jazz Night');
});

test('GET /api/events filters by category and sorts by price', async () => {
    const res = await request(app).get('/api/events?category=sport&sort=price&order=desc').expect(200);
    assert.ok(res.body.length >= 2);
    assert.ok(res.body.every((event) => event.category === 'sport'));
    const prices = res.body.map((event) => event.price);
    assert.deepStrictEqual(prices, [...prices].sort((a, b) => b - a));
});

test('GET /api/events rejects invalid sort, order and category with 400 JSON', async () => {
    for (const query of ['sort=secret', 'order=up', 'category=party']) {
        const res = await request(app).get(`/api/events?${query}`).expect(400);
        assert.strictEqual(res.body.error, 'ValidationError');
    }
});

test('GET /api/events/:id returns one event', async () => {
    const list = await request(app).get('/api/events');
    const first = list.body[0];
    const res = await request(app).get(`/api/events/${first.id}`).expect(200);
    assert.strictEqual(res.body.id, first.id);
});

test('GET /api/events/:id returns 404 JSON for an unknown id', async () => {
    const res = await request(app).get('/api/events/does-not-exist').expect(404);
    assert.strictEqual(res.body.error, 'NotFound');
    assert.ok(res.body.message);
});

test('GET /api/calculate returns the A1 result', async () => {
    const res = await request(app)
        .get('/api/calculate?basePrice=1000&quantity=1&buyerType=student&daysBeforeEvent=10')
        .expect(200);
    assert.strictEqual(res.body.result.pricePerTicket, 840);
});

test('GET /api/calculate returns 400 JSON for invalid input', async () => {
    const res = await request(app).get('/api/calculate?basePrice=abc&quantity=0').expect(400);
    assert.strictEqual(res.body.error, 'ValidationError');
    assert.ok(res.body.fields.basePrice);
});

test('unknown /api path returns JSON 404', async () => {
    const res = await request(app).get('/api/unknown').expect(404);
    assert.strictEqual(res.body.error, 'NotFound');
});
