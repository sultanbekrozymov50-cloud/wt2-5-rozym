const test = require('node:test');
const assert = require('node:assert');
const { check, validate } = require('../middlewares/validate');
const { eventSchema } = require('../schemas/events.schema');

const valid = {
    title: 'Jazz Night',
    category: 'concert',
    startsAt: '2027-05-01T19:00',
    city: 'Almaty',
    venue: 'Palace',
    price: '1500',
    capacity: '200'
};

test('validator accepts a correct event and coerces types', () => {
    const { values, errors } = check(eventSchema, valid);
    assert.deepStrictEqual(errors, {});
    assert.strictEqual(values.price, 1500);
    assert.strictEqual(values.capacity, 200);
    assert.strictEqual(typeof values.startsAt, 'string');
});

test('validator collects every error at once', () => {
    const { errors } = check(eventSchema, { title: 'x', category: 'party', price: '-1', capacity: '1.5' });
    assert.deepStrictEqual(Object.keys(errors).sort(), ['capacity', 'category', 'city', 'price', 'startsAt', 'title', 'venue']);
});

test('validator trims strings and reports blank required fields', () => {
    const { values, errors } = check(eventSchema, { ...valid, title: '  Concert  ', city: '   ' });
    assert.strictEqual(values.title, 'Concert');
    assert.match(errors.city, /required/);
});

test('validator skips optional fields that are empty', () => {
    const schema = { q: { type: 'string', max: 5 } };
    const { values, errors } = check(schema, { q: '' });
    assert.deepStrictEqual(values, {});
    assert.deepStrictEqual(errors, {});
});

test('validator rejects invalid dates and arrays', () => {
    const { errors } = check(eventSchema, { ...valid, startsAt: 'tomorrow', title: ['a', 'b'] });
    assert.ok(errors.startsAt);
    assert.ok(errors.title);
});

test('validate middleware calls next with a 400 error', () => {
    const middleware = validate(eventSchema);
    let received;
    middleware({ body: { title: 'x' } }, {}, (err) => { received = err; });
    assert.strictEqual(received.status, 400);
    assert.ok(received.fields.title);
});

test('validate middleware stores cleaned values in req.valid', () => {
    const middleware = validate(eventSchema);
    const req = { body: valid };
    let received = 'not called';
    middleware(req, {}, (err) => { received = err; });
    assert.strictEqual(received, undefined);
    assert.strictEqual(req.valid.capacity, 200);
});
