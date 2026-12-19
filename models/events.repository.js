const fs = require('fs/promises');
const path = require('path');

function filePath() {
    return process.env.EVENTS_FILE || path.join(__dirname, '..', 'data', 'events.json');
}

let queue = Promise.resolve();

function enqueue(task) {
    const run = queue.then(task);
    queue = run.catch(() => {});
    return run;
}

async function readAll() {
    try {
        const raw = await fs.readFile(filePath(), 'utf-8');
        return JSON.parse(raw);
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
}

async function writeAll(items) {
    const file = filePath();
    const tmp = `${file}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(items, null, 2));
    await fs.rename(tmp, file);
}

async function findAll() {
    return readAll();
}

async function findById(id) {
    const items = await readAll();
    return items.find((item) => item.id === id) || null;
}

function insert(event) {
    return enqueue(async () => {
        const items = await readAll();
        items.push(event);
        await writeAll(items);
        return event;
    });
}

function update(id, changes) {
    return enqueue(async () => {
        const items = await readAll();
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return null;
        items[index] = { ...items[index], ...changes };
        await writeAll(items);
        return items[index];
    });
}

function remove(id) {
    return enqueue(async () => {
        const items = await readAll();
        const next = items.filter((item) => item.id !== id);
        if (next.length === items.length) return false;
        await writeAll(next);
        return true;
    });
}

module.exports = { findAll, findById, insert, update, remove };
