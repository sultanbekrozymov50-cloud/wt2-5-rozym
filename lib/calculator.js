/**
 * @param {Object} input
 * @param {number} input.basePrice 
 * @param {number} input.quantity 
 * @param {string} input.buyerType 
 * @param {number} input.daysBeforeEvent 
 * @returns {Object} result
 */
function calculateTicketPrice(input) {
    const { basePrice, quantity, buyerType, daysBeforeEvent } = input;

    let discountPercent = 0;
    const discountsApplied = [];


    if (buyerType === 'student') {
        discountPercent += 20;
        discountsApplied.push('Student (-20%)');
    } else if (buyerType === 'senior') {
        discountPercent += 30;
        discountsApplied.push('Senior (-30%)');
    }


    if (daysBeforeEvent >= 30) {
        discountPercent += 15;
        discountsApplied.push('Early Bird (-15%)');
    }


    if (quantity >= 10) {
        discountPercent += 10;
        discountsApplied.push('Group (-10%)');
    }

    const subtotal = basePrice * quantity;
    const discountAmount = subtotal * (discountPercent / 100);
    const discountedPrice = subtotal - discountAmount;

    const serviceFee = discountedPrice * 0.05;
    const total = discountedPrice + serviceFee;
    
    const pricePerTicket = total / quantity;

    return {
        pricePerTicket: Number(pricePerTicket.toFixed(2)),
        discountsApplied: discountsApplied.length > 0 ? discountsApplied : ['None'],
        total: Number(total.toFixed(2))
    };
}

module.exports = { calculateTicketPrice };