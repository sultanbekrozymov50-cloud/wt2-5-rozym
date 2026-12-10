const test = require('node:test');
const assert = require('node:assert');
const { calculateTicketPrice } = require('../lib/calculator');

test('1. Обычный билет (без скидок) + сбор 5%', () => {
    const res = calculateTicketPrice({ basePrice: 1000, quantity: 1, buyerType: 'regular', daysBeforeEvent: 10 });
    // 1000 + 5% = 1050
    assert.strictEqual(res.pricePerTicket, 1050);
    assert.deepStrictEqual(res.discountsApplied, ['None']);
});

test('2. Студент (-20%)', () => {
    const res = calculateTicketPrice({ basePrice: 1000, quantity: 1, buyerType: 'student', daysBeforeEvent: 10 });
    assert.strictEqual(res.pricePerTicket, 840);
});

test('3. Пенсионер (-30%)', () => {
    const res = calculateTicketPrice({ basePrice: 1000, quantity: 1, buyerType: 'senior', daysBeforeEvent: 10 });
    assert.strictEqual(res.pricePerTicket, 735);
});

test('4. Раннее бронирование (ровно 30 дней) (-15%)', () => {
    const res = calculateTicketPrice({ basePrice: 1000, quantity: 1, buyerType: 'regular', daysBeforeEvent: 30 });
    assert.strictEqual(res.pricePerTicket, 892.5);
});

test('5. Группа (ровно 10 билетов) (-10%)', () => {
    const res = calculateTicketPrice({ basePrice: 1000, quantity: 10, buyerType: 'regular', daysBeforeEvent: 10 });
    assert.strictEqual(res.total, 9450); // (10000 - 1000) * 1.05 = 9450
});

test('6. Максимальная скидка (Студент -20%, Early -15%, Group -10% = 45%)', () => {
    const res = calculateTicketPrice({ basePrice: 1000, quantity: 10, buyerType: 'student', daysBeforeEvent: 30 });
    const subtotal = 1000 * 10;
    const discountAmount = subtotal * 0.45;
    const expectedTotal = (subtotal - discountAmount) * 1.05;
    assert.strictEqual(res.total, expectedTotal);
});