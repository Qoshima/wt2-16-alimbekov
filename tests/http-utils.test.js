const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Readable } = require('node:stream');
const { sendHtml, sendJson, parseQuery, readBody } = require('../lib/http-utils.js');

test('Parses URL query parameters', () => {
    // Arrange
    const url = new URL(
        '/api/calculate?bpm=120&timeSignature=4%2F4&bars=16',
        'http://localhost'
    );

    // Act
    const result = parseQuery(url);

    // Assert
    assert.deepStrictEqual(result, {
        bpm: "120",
        timeSignature: "4/4",
        bars: "16"
    });
});

test('Returns empty object for URL without query parameters', () => {
    // Arrange
    const url = new URL('/api/calculate', 'http://localhost');

    // Act
    const result = parseQuery(url);

    // Assert
    assert.deepStrictEqual(result, {});
});

test('Reads request body from multiple chunks', async () => {
    // Arrange
    const stream = Readable.from([
        Buffer.from('bpm=120&'),
        Buffer.from('timeSignature=4%2F4&'),
        Buffer.from('bars=16')
    ]);

    // Act
    const result = await readBody(stream);

    // Assert
    assert.deepStrictEqual(result, {
        bpm: "120",
        timeSignature: "4/4",
        bars: "16"
    });
});

test('Returns empty object for empty request body', async () => {
    // Arrange
    const stream = Readable.from([]);

    // Act
    const result = await readBody(stream);

    // Assert
    assert.deepStrictEqual(result, {});
});

test('Decodes URL-encoded request body', async () => {
    // Arrange
    const stream = Readable.from([
        Buffer.from('name=Hello+World&symbol=%26&signature=6%2F8')
    ]);

    // Act
    const result = await readBody(stream);

    // Assert
    assert.deepStrictEqual(result, {
        name: "Hello World",
        symbol: "&",
        signature: "6/8"
    });
});

test('Accepts request body at maximum size', async () => {
    // Arrange
    const data = 'data=' + 'a'.repeat(10235);
    const buffer = Buffer.from(data);

    // Act
    const stream = Readable.from([buffer]);
    const result = await readBody(stream);

    // Assert
    assert.strictEqual(buffer.length, 10240);
    assert.deepStrictEqual(result, {
        data: 'a'.repeat(10235)
    });
});

test('Rejects request body exceeding maximum size', async () => {
    // Arrange
    const data = 'data=' + 'a'.repeat(10236); // 10241 bytes total
    const buffer = Buffer.from(data);

    // Act & Assert
    await assert.rejects(
        async () => {
            const stream = Readable.from([buffer]);
            await readBody(stream);
        },
        {
            message: "Request body is too large",
            statusCode: 413
        }
    );
});

test('Sends HTML response with correct status and headers', () => {
    // Arrange
    const response = {};
    const res = {
        writeHead(statusCode, headers) {
            response.statusCode = statusCode;
            response.headers = headers;
        },
        end(body) {
            response.body = body;
        }
    };

    // Act
    sendHtml(res, 200, '<h1>Hello World</h1>');

    // Assert
    assert.strictEqual(response.statusCode, 200);
    assert.strictEqual(response.headers['Content-Type'], 'text/html; charset=utf-8');
    assert.strictEqual(response.body, '<h1>Hello World</h1>');
});

test('Sends JSON response with correct status and headers', () => {
    // Arrange
    const response = {};
    const res = {
        writeHead(statusCode, headers) {
            response.statusCode = statusCode;
            response.headers = headers;
        },
        end(body) {
            response.body = body;
        }
    };

    const data = {
        bpm: 120,
        bars: 16
    };

    // Act
    sendJson(res, 200, data);

    // Assert
    assert.strictEqual(response.statusCode, 200);
    assert.strictEqual(response.headers['Content-Type'], 'application/json; charset=utf-8');
    assert.strictEqual(response.body, '{"bpm":120,"bars":16}');
});
