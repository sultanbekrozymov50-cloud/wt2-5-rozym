const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { createApp } = require('./helpers/setup');

const app = createApp();

const payload = {
    title: 'Open Air Cinema',
    category: 'festival',
    startsAt: '2027-09-10T20:00',
    city: 'Almaty',
    venue: 'Gorky Park',
    price: '2500',
    capacity: '300'
};

test('POST /events creates an event and redirects with 303', async () => {
    const res = await request(app).post('/events').type('form').send(payload).expect(303);
    assert.match(res.headers.location, /^\/events\/[0-9a-f-]{36}\?msg=created$/);
    const page = await request(app).get(res.headers.location).expect(200);
    assert.match(page.text, /Event created\./);
    assert.match(page.text, /Open Air Cinema/);
});

test('POST /events with an invalid field returns 400 and keeps entered values', async () => {
    const res = await request(app).post('/events').type('form').send({ ...payload, title: 'x' }).expect(400);
    assert.match(res.text, /Title must be at least 2 characters/);
    assert.match(res.text, /value="Gorky Park"/);
});

test('POST /events with a booked venue and time returns 409', async () => {
    const res = await request(app).post('/events').type('form').send(payload).expect(409);
    assert.match(res.text, /already booked/);
});

test('POST /events with a past date returns 400', async () => {
    const res = await request(app)
        .post('/events')
        .type('form')
        .send({ ...payload, venue: 'Another Hall', startsAt: '2020-01-01T10:00' })
        .expect(400);
    assert.match(res.text, /must be in the future/);
});

test('user input is escaped in HTML', async () => {
    const title = '<script>alert(1)</script>';
    const created = await request(app)
        .post('/events')
        .type('form')
        .send({ ...payload, title, venue: 'Escape Hall' })
        .expect(303);
    const page = await request(app).get(created.headers.location).expect(200);
    assert.ok(!page.text.includes(title));
    assert.ok(page.text.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('POST /events/:id updates and POST /events/:id/delete removes', async () => {
    const created = await request(app)
        .post('/events')
        .type('form')
        .send({ ...payload, venue: 'Update Hall' })
        .expect(303);
    const id = created.headers.location.split('?')[0];
    const updated = await request(app).post(id).type('form').send({ ...payload, venue: 'Update Hall', title: 'Renamed' }).expect(303);
    assert.match(updated.headers.location, /msg=updated$/);
    const deleted = await request(app).post(`${id}/delete`).expect(303);
    assert.strictEqual(deleted.headers.location, '/events?msg=deleted');
    await request(app).get(id).expect(404);
});

test('GET /events/new is not treated as an id', async () => {
    const res = await request(app).get('/events/new').expect(200);
    assert.match(res.text, /New event/);
});

test('unknown event page returns an HTML 404', async () => {
    const res = await request(app).get('/events/unknown-id').expect(404);
    assert.match(res.headers['content-type'], /html/);
});

test('GET /events with an invalid sort returns 400', async () => {
    await request(app).get('/events?sort=password').expect(400);
});

test('pagination links keep the current filters', async () => {
    const res = await request(app).get('/events?sort=price&order=desc&limit=3').expect(200);
    assert.match(res.text, /href="\/events\?sort=price&amp;order=desc&amp;limit=3&amp;page=2" rel="next"/);
});

test('footer contains the student name and ID on every page', async () => {
    for (const url of ['/', '/about', '/events', '/calculator', '/missing']) {
        const res = await request(app).get(url);
        assert.match(res.text, /Sultanbek Rozym/);
        assert.match(res.text, /254745/);
    }
});
