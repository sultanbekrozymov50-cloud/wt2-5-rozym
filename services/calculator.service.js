const { calculateTicketPrice } = require('../lib/calculator');
const { validateInput } = require('../lib/validate');
const { HttpError } = require('../utils/http-error');

function calculate(raw) {
    const { ok, values, errors } = validateInput(raw);
    if (!ok) throw new HttpError(400, 'Validation failed', errors);
    return { input: values, result: calculateTicketPrice(values) };
}

module.exports = { calculate };
