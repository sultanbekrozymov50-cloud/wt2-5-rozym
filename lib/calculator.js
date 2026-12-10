/**
 * Вычисляет итоговую стоимость билетов с учетом всех скидок и сборов.
 * @param {Object} input
 * @param {number} input.basePrice - базовая цена билета
 * @param {number} input.quantity - количество билетов
 * @param {string} input.buyerType - 'regular', 'student' или 'senior'
 * @param {number} input.daysBeforeEvent - дней до мероприятия
 * @returns {Object} result
 */
function calculateTicketPrice(input) {
    const { basePrice, quantity, buyerType, daysBeforeEvent } = input;

    let discountPercent = 0;
    const discountsApplied = [];

    // 1. Скидка по типу покупателя
    if (buyerType === 'student') {
        discountPercent += 20;
        discountsApplied.push('Student (-20%)');
    } else if (buyerType === 'senior') {
        discountPercent += 30;
        discountsApplied.push('Senior (-30%)');
    }

    // 2. Скидка за раннее бронирование (30 и более дней)
    if (daysBeforeEvent >= 30) {
        discountPercent += 15;
        discountsApplied.push('Early Bird (-15%)');
    }

    // 3. Групповая скидка (от 10 билетов)
    if (quantity >= 10) {
        discountPercent += 10;
        discountsApplied.push('Group (-10%)');
    }

    // Высчитываем суммы
    const subtotal = basePrice * quantity;
    const discountAmount = subtotal * (discountPercent / 100);
    const discountedPrice = subtotal - discountAmount;

    // 4. Сервисный сбор (5% от стоимости со скидками)
    const serviceFee = discountedPrice * 0.05;
    const total = discountedPrice + serviceFee;
    
    // Итоговая цена за один билет
    const pricePerTicket = total / quantity;

    return {
        pricePerTicket: Number(pricePerTicket.toFixed(2)),
        discountsApplied: discountsApplied.length > 0 ? discountsApplied : ['None'],
        total: Number(total.toFixed(2))
    };
}

module.exports = { calculateTicketPrice };