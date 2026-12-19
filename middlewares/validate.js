const { HttpError } = require('../utils/http-error');

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}/;

function isBlank(raw) {
    return raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '');
}

function parseString(label, rule, raw) {
    if (typeof raw !== 'string') return { error: `${label} must be text.` };
    const value = raw.trim();
    if (rule.min !== undefined && value.length < rule.min) {
        return { error: `${label} must be at least ${rule.min} characters.` };
    }
    if (rule.max !== undefined && value.length > rule.max) {
        return { error: `${label} must be at most ${rule.max} characters.` };
    }
    return { value };
}

function parseNumber(label, rule, raw) {
    if (typeof raw !== 'number' && typeof raw !== 'string') return { error: `${label} must be a number.` };
    const value = Number(raw);
    if (!Number.isFinite(value)) return { error: `${label} must be a number.` };
    if (rule.type === 'integer' && !Number.isInteger(value)) return { error: `${label} must be a whole number.` };
    if (rule.min !== undefined && value < rule.min) return { error: `${label} must be at least ${rule.min}.` };
    if (rule.max !== undefined && value > rule.max) return { error: `${label} must be at most ${rule.max}.` };
    return { value };
}

function parseDate(label, rule, raw) {
    if (typeof raw !== 'string' || !DATE_PATTERN.test(raw.trim())) {
        return { error: `${label} must be a valid date.` };
    }
    const date = new Date(raw.trim());
    if (Number.isNaN(date.getTime())) return { error: `${label} must be a valid date.` };
    return { value: date.toISOString() };
}

function parseEnum(label, rule, raw) {
    if (typeof raw !== 'string' || !rule.values.includes(raw)) {
        return { error: `${label} must be one of: ${rule.values.join(', ')}.` };
    }
    return { value: raw };
}

const PARSERS = {
    string: parseString,
    number: parseNumber,
    integer: parseNumber,
    date: parseDate,
    enum: parseEnum
};

function check(schema, input) {
    const values = {};
    const errors = {};
    const source = input || {};
    for (const [field, rule] of Object.entries(schema)) {
        const label = rule.label || field;
        const raw = source[field];
        if (isBlank(raw)) {
            if (rule.required) errors[field] = `${label} is required.`;
            continue;
        }
        const result = PARSERS[rule.type](label, rule, raw);
        if (result.error) errors[field] = result.error;
        else values[field] = result.value;
    }
    return { values, errors };
}

function validate(schema, source = 'body') {
    return (req, res, next) => {
        const { values, errors } = check(schema, req[source]);
        if (Object.keys(errors).length > 0) {
            return next(new HttpError(400, 'Validation failed', errors));
        }
        req.valid = values;
        next();
    };
}

module.exports = { validate, check };
