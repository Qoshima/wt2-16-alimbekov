const fs = require('node:fs/promises'); //async operations with files
const path = require('node:path'); //work with path
const crypto = require('node:crypto'); //generating UUID

const DATA_DIR = path.resolve(process.env.HISTORY_DATA_DIR || path.join(__dirname, '..', 'data'));
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');

let writeQueue = Promise.resolve();

async function readHistory() {
    try {
        const data = await fs.readFile(HISTORY_FILE, 'utf8');
        const history = JSON.parse(data);

        if (!Array.isArray(history)) {
            throw new Error('Invalid history file format');
        }

        return history;
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

async function writeHistory(history) {
    await fs.mkdir(DATA_DIR, { recursive: true });

    const tempFile = HISTORY_FILE + '.tmp';
    const data = JSON.stringify(history, null, 2);

    await fs.writeFile(tempFile, data, 'utf8');
    await fs.rename(tempFile, HISTORY_FILE);
}

function enqueueWrite(operation) {
    const nextOperation = writeQueue.then(operation);
    writeQueue = nextOperation.catch(() => {});
    return nextOperation;
}

async function addRecord(input, result) {
    return enqueueWrite(async () => {
        const record = {
            id: crypto.randomUUID(),
            input: input,
            result: result,
            createdAt: new Date().toISOString()
        };

        const history = await readHistory();
        history.push(record);
        await writeHistory(history);

        return record;
    });
}

async function getHistory(limit = 20) {
    const history = await readHistory();
    return history.reverse().slice(0, limit);
}

async function clearHistory() {
    return enqueueWrite(async () => {
        await writeHistory([]);
    });
}

module.exports = {
    addRecord,
    getHistory,
    clearHistory
};
