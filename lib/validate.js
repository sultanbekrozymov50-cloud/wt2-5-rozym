function validateInput(raw) {
    const errors = {};
    const values = {};
    
    const bp = Number(raw.basePrice);
    if (isNaN(bp) || bp < 0 || raw.basePrice === '') errors.basePrice = "Base price must be a positive number.";
    else values.basePrice = bp;
    
    const q = Number(raw.quantity);
    if (isNaN(q) || q < 1 || !Number.isInteger(q) || raw.quantity === '') errors.quantity = "Quantity must be an integer >= 1.";
    else values.quantity = q;
    
    if (!['regular', 'student', 'senior'].includes(raw.buyerType)) errors.buyerType = "Invalid buyer type.";
    else values.buyerType = raw.buyerType;
    
    const d = Number(raw.daysBeforeEvent);
    if (isNaN(d) || d < 0 || !Number.isInteger(d) || raw.daysBeforeEvent === '') errors.daysBeforeEvent = "Days before event must be >= 0.";
    else values.daysBeforeEvent = d;
    
    return {
        ok: Object.keys(errors).length === 0,
        values,
        errors
    };
}

module.exports = { validateInput };