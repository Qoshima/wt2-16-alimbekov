const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validateInput } = require('../lib/validate.js');

test('Accepts valid input and converts numeric strings', () => {
    // Arrange
    const rawInput = {
        bpm: "120",
        timeSignature: "4/4",
        bars: "16"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, true);
    assert.deepStrictEqual(result.values, {
        bpm: 120,
        timeSignature: "4/4",
        bars: 16
    });
    assert.deepStrictEqual(result.errors, {});
});

test('Rejects BPM below minimum', () => {
    // Arrange
    const rawInput = {
        bpm: "39",
        timeSignature: "4/4",
        bars: "16"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bpm, "BPM must be between 40 and 240");
    assert.deepStrictEqual(result.values, {
        timeSignature: "4/4",
        bars: 16
    });
});

test('Rejects BPM above maximum', () => {
    // Arrange
    const rawInput = {
        bpm: "241",
        timeSignature: "4/4",
        bars: "16"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bpm, "BPM must be between 40 and 240");
    assert.deepStrictEqual(result.values, {
        timeSignature: "4/4",
        bars: 16
    });
});

test('Rejects unsupported time signature', () => {
    // Arrange
    const rawInput = {
        bpm: "120",
        timeSignature: "2/4",
        bars: "16"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.timeSignature, "Time signature must be 4/4, 3/4, or 6/8");
    assert.deepStrictEqual(result.values, {
        bpm: 120,
        bars: 16
    });
});

test('Rejects zero bars', () => {
    // Arrange
    const rawInput = {
        bpm: "120",
        timeSignature: "4/4",
        bars: "0"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bars, "Bars must be a positive integer");
    assert.deepStrictEqual(result.values, {
        bpm: 120,
        timeSignature: "4/4"
    });
});

test('Rejects fractional bars', () => {
    // Arrange
    const rawInput = {
        bpm: "120",
        timeSignature: "4/4",
        bars: "2.5"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bars, "Bars must be a positive integer");
    assert.deepStrictEqual(result.values, {
        bpm: 120,
        timeSignature: "4/4"
    });
});

test('Rejects empty input fields', () => {
    // Arrange
    const rawInput = {
        bpm: "",
        timeSignature: "",
        bars: ""
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bpm, "BPM is required");
    assert.deepStrictEqual(result.errors.timeSignature, "Time signature is required");
    assert.deepStrictEqual(result.errors.bars, "Bars is required");
    assert.deepStrictEqual(result.values, {});
});

test('Collects multiple validation errors', () => {
    // Arrange
    const rawInput = {
        bpm: "abc",
        timeSignature: "9/8",
        bars: "-5"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bpm, "BPM must be a finite number");
    assert.deepStrictEqual(result.errors.timeSignature, "Time signature must be 4/4, 3/4, or 6/8");
    assert.deepStrictEqual(result.errors.bars, "Bars must be a positive integer");
    assert.deepStrictEqual(result.values, {});
});

test('Rejects infinite BPM', () => {
    // Arrange
    const rawInput = {
        bpm: "Infinity",
        timeSignature: "4/4",
        bars: "16"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, false);
    assert.deepStrictEqual(result.errors.bpm, "BPM must be a finite number");
    assert.deepStrictEqual(result.values, {
        timeSignature: "4/4",
        bars: 16
    });
});

test('Accepts fractional BPM', () => {
    // Arrange
    const rawInput = {
        bpm: "120.5",
        timeSignature: "6/8",
        bars: "16"
    };

    // Act
    const result = validateInput(rawInput);

    // Assert
    assert.strictEqual(result.ok, true);
    assert.deepStrictEqual(result.values, {
        bpm: 120.5,
        timeSignature: "6/8",
        bars: 16
    });
    assert.deepStrictEqual(result.errors, {});
});
