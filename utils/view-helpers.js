function formatDate(iso) {
    return new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

function formatPrice(value) {
    return value === 0 ? 'Free' : `${Number(value).toLocaleString('en-US')} KZT`;
}

function pad(number) {
    return String(number).padStart(2, '0');
}

function toInputDateTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

module.exports = { formatDate, formatPrice, toInputDateTime };
