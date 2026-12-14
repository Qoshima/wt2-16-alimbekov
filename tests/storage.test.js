const { test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

let testDir;
let addRecord;
let getHistory;
let clearHistory;

before(async () => {
    testDir = await fs.mkdtemp(path.join(os.tmpdir(), 'music-library-'));

    process.env.HISTORY_DATA_DIR = testDir;

    ({ addRecord, getHistory, clearHistory } = require('../lib/storage.js'));
});

beforeEach(async () => {
    const historyFile = path.join(testDir, 'history.json');
    await fs.rm(historyFile, { force: true });

    const tempFile = path.join(testDir, 'history.json.tmp');
    await fs.rm(tempFile, { force: true });
});

after(async () => {
    if (testDir) {
        await fs.rm(testDir, { recursive: true, force: true });
        delete process.env.HISTORY_DATA_DIR;
    }
});

test('Returns empty history when file does not exist', async () => {
    // Act
    const result = await getHistory();

    // Assert
    assert.deepStrictEqual(result, []);
});
test('Adds a new record to history', async () => {
    // Arrange
    const input = {
        bpm: 120,
        timeSignature: '4/4',
        bars: 16
    };

    const result = {
        msPerBeat: 500,
        totalTime: 32
    };

    // Act
    const record = await addRecord(input, result);
    const history = await getHistory();

    // Assert
    assert.ok(record.id);
    assert.deepStrictEqual(record.input, input);
    assert.deepStrictEqual(record.result, result);
    assert.ok(record.createdAt);
    assert.strictEqual(history.length, 1);
    assert.deepStrictEqual(history[0], record);
});
test('Generates unique UUIDs and valid timestamps', async () => {
    // Arrange
    const input = {
        bpm: 120,
        timeSignature: '4/4',
        bars: 16
    };

    const result = {
        msPerBeat: 500,
        totalTime: 32
    };

    // Act
    const record1 = await addRecord(input, result);
    const record2 = await addRecord(input, result);

    // Assert
    assert.notStrictEqual(record1.id, record2.id);

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    assert.match(record1.id, uuidRegex);
    assert.match(record2.id, uuidRegex);

    assert.strictEqual(record1.createdAt, new Date(record1.createdAt).toISOString());
    assert.strictEqual(record2.createdAt, new Date(record2.createdAt).toISOString());
});
test('Persists records to JSON file', async () => {
    // Arrange
    const input = {
        bpm: 120,
        timeSignature: '4/4',
        bars: 16
    };

    const result = {
        msPerBeat: 500,
        totalTime: 32
    };

    const historyFile = path.join(testDir, 'history.json');

    // Act
    const record = await addRecord(input, result);
    const fileContent = await fs.readFile(historyFile, 'utf8');
    const history = JSON.parse(fileContent);

    // Assert
    assert.ok(Array.isArray(history));
    assert.strictEqual(history.length, 1);
    assert.deepStrictEqual(history[0], record);
});
test('Returns history in newest-first order', async () => {
    // Arrange
    const result = {};

    const record1 = await addRecord({ bpm: 80, timeSignature: '4/4', bars: 16 }, result);
    const record2 = await addRecord({ bpm: 120, timeSignature: '4/4', bars: 16 }, result);
    const record3 = await addRecord({ bpm: 160, timeSignature: '4/4', bars: 16 }, result);

    // Act
    const history = await getHistory();

    // Assert
    assert.strictEqual(history.length, 3);
    assert.deepStrictEqual(history, [record3, record2, record1]);
});
test('Returns history with specified limit', async () => {
    // Arrange
    const result = {};

    await addRecord({ bpm: 80, timeSignature: '4/4', bars: 16 }, result);
    await addRecord({ bpm: 100, timeSignature: '4/4', bars: 16 }, result);
    await addRecord({ bpm: 120, timeSignature: '4/4', bars: 16 }, result);
    await addRecord({ bpm: 140, timeSignature: '4/4', bars: 16 }, result);
    await addRecord({ bpm: 160, timeSignature: '4/4', bars: 16 }, result);

    // Act
    const history = await getHistory(2);

    // Assert
    assert.strictEqual(history.length, 2);
    assert.strictEqual(history[0].input.bpm, 160);
    assert.strictEqual(history[1].input.bpm, 140);
});
test('Clears all records from history', async () => {
    // Arrange
    const result = {};

    await addRecord({ bpm: 80, timeSignature: '4/4', bars: 16 }, result);
    await addRecord({ bpm: 120, timeSignature: '4/4', bars: 16 }, result);
    await addRecord({ bpm: 160, timeSignature: '4/4', bars: 16 }, result);

    // Act
    await clearHistory();
    const history = await getHistory();

    const historyFile = path.join(testDir, 'history.json');
    const fileContent = await fs.readFile(historyFile, 'utf8');
    const fileHistory = JSON.parse(fileContent);

    // Assert
    assert.deepStrictEqual(history, []);
    assert.deepStrictEqual(fileHistory, []);
});
test('Handles concurrent writes without losing records', async () => {
    // Arrange
    const operations = [];
    for (let i = 0; i < 10; i++) {
        operations.push(addRecord({ bpm: 80 + i * 10, timeSignature: '4/4', bars: 16 }, {}));
    }

    // Act
    const records = await Promise.all(operations);
    const history = await getHistory();

    // Assert
    assert.strictEqual(records.length, 10);
    assert.strictEqual(history.length, 10);

    const ids = records.map(record => record.id);
    assert.strictEqual(new Set(ids).size, 10);

    assert.deepStrictEqual(history, records.reverse());
});
test('Handles concurrent add and clear operations', async () => {
    // Arrange
    const operations = [
        addRecord({ bpm: 80, timeSignature: '4/4', bars: 16 }, {}),
        addRecord({ bpm: 120, timeSignature: '4/4', bars: 16 }, {}),
        clearHistory(),
        addRecord({ bpm: 160, timeSignature: '4/4', bars: 16 }, {})
    ];

    // Act
    await Promise.all(operations);
    const history = await getHistory();

    // Assert
    assert.strictEqual(history.length, 1);
    assert.strictEqual(history[0].input.bpm, 160);
});
test('Rejects corrupted JSON history file', async () => {
    // Arrange
    const historyFile = path.join(testDir, 'history.json');

    await fs.writeFile(historyFile, '{"invalid":', 'utf8');

    // Act & Assert
    await assert.rejects(async () => {
        await getHistory();
    }, SyntaxError);

    // Additional check: ensure corrupted data was not overwritten
    const fileContent = await fs.readFile(historyFile, 'utf8');
    assert.strictEqual(fileContent, '{"invalid":');
});
test('Rejects invalid history file structure', async () => {
    // Arrange
    const historyFile = path.join(testDir, 'history.json');

    await fs.writeFile(historyFile, '{"invalid": true}', 'utf8');

    // Act & Assert
    await assert.rejects(async () => {
        await getHistory();
    }, {
        name: 'Error',
        message: 'Invalid history file format'
    });

    // Additional check: ensure data was not overwritten
    const fileContent = await fs.readFile(historyFile, 'utf8');
    assert.strictEqual(fileContent, '{"invalid": true}');
});
test('Recovers write queue after failed operation', async () => {
    // Arrange
    const historyFile = path.join(testDir, 'history.json');

    await fs.writeFile(historyFile, '{"invalid":', 'utf8');

    const input = {
        bpm: 120,
        timeSignature: '4/4',
        bars: 16
    };

    // Act
    await assert.rejects(async () => {
        await addRecord(input, {});
    }, SyntaxError);

    await clearHistory();

    const record = await addRecord(input, {});
    const history = await getHistory();

    // Assert
    assert.strictEqual(history.length, 1);
    assert.deepStrictEqual(history[0], record);
});
