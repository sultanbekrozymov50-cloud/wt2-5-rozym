const fs = require('fs/promises');
const crypto = require('crypto');
const FILE_PATH = './data/history.json';

// Очередь промисов для безопасной параллельной записи
let writeLock = Promise.resolve();

async function getHistory() {
    try {
        const data = await fs.readFile(FILE_PATH, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        if (err.code === 'ENOENT') return [];
        throw err;
    }
}

async function saveCalculation(input, result) {
    const record = {
        id: crypto.randomUUID(),
        input,
        result,
        createdAt: new Date().toISOString()
    };
    
    writeLock = writeLock.then(async () => {
        const history = await getHistory();
        history.push(record);
        await fs.writeFile(FILE_PATH, JSON.stringify(history, null, 2));
    }).catch(console.error);
    
    await writeLock;
    return record;
}

async function clearHistory() {
    writeLock = writeLock.then(async () => {
        await fs.writeFile(FILE_PATH, JSON.stringify([]));
    }).catch(console.error);
    await writeLock;
}

module.exports = { getHistory, saveCalculation, clearHistory };