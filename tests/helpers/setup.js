const fs = require('fs');
const os = require('os');
const path = require('path');

function createApp() {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'events-test-'));
    const file = path.join(dir, 'events.json');
    fs.copyFileSync(path.join(__dirname, '..', '..', 'data', 'events.json'), file);
    process.env.EVENTS_FILE = file;
    process.env.NODE_ENV = 'test';
    return require('../../app');
}

module.exports = { createApp };
