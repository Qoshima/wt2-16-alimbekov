const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calculateTempo } = require('../lib/calculator.js');

test('Calculates tempo and delay at 120 BPM', () => {
    // Arrange
    const input = {
        bpm: 120,
        timeSignature: "4/4",
        bars: 16
    };

    // Act
    const result = calculateTempo(input);

    // Assert
    assert.strictEqual(result.msPerBeat, 500);
    assert.strictEqual(result.quarterNote, 500);
    assert.strictEqual(result.eighthNote, 250);
    assert.strictEqual(result.sixteenthNote, 125);
    assert.strictEqual(result.dottedEighthNote, 375);
    assert.strictEqual(result.secondsPerBar, 2);
    assert.strictEqual(result.totalTime, 32);
    assert.strictEqual(result.category, "Simple Quadruple");
});

test('Typical input', () => {
    // Arrange
    const input = {
        bpm: 100,
        timeSignature: "3/4",
        bars: 8
    };

    // Act
    const result = calculateTempo(input);

    // Assert
    assert.strictEqual(result.msPerBeat, 600);
    assert.strictEqual(result.quarterNote, 600);
    assert.strictEqual(result.eighthNote, 300);
    assert.strictEqual(result.sixteenthNote, 150);
    assert.strictEqual(result.dottedEighthNote, 450);
    assert.ok(Math.abs(result.secondsPerBar - 1.8) < 1e-9);
    assert.ok(Math.abs(result.totalTime - 14.4) < 1e-9);
    assert.strictEqual(result.category, "Simple Triple");
});

test('Lower boundary', () => {
    // Arrange
    const input = {
        bpm: 40,
        timeSignature: "4/4",
        bars: 1
    };

    // Act
    const result = calculateTempo(input);

    // Assert
    assert.strictEqual(result.msPerBeat, 1500);
    assert.strictEqual(result.quarterNote, 1500);
    assert.strictEqual(result.eighthNote, 750);
    assert.strictEqual(result.sixteenthNote, 375);
    assert.strictEqual(result.dottedEighthNote, 1125);
    assert.strictEqual(result.secondsPerBar, 6);
    assert.strictEqual(result.totalTime, 6);
    assert.strictEqual(result.category, "Simple Quadruple");
});

test('Upper boundary', () => {
    // Arrange
    const input = {
        bpm: 240,
        timeSignature: "4/4",
        bars: 1
    };

    // Act
    const result = calculateTempo(input);

    // Assert
    assert.strictEqual(result.msPerBeat, 250);
    assert.strictEqual(result.quarterNote, 250);
    assert.strictEqual(result.eighthNote, 125);
    assert.strictEqual(result.sixteenthNote, 62.5);
    assert.strictEqual(result.dottedEighthNote, 187.5);
    assert.strictEqual(result.secondsPerBar, 1);
    assert.strictEqual(result.totalTime, 1);
    assert.strictEqual(result.category, "Simple Quadruple");
});

test('Compound Duple', () => {
    // Arrange
    const input = {
        bpm: 120,
        timeSignature: "6/8",
        bars: 8
    };

    // Act
    const result = calculateTempo(input);

    // Assert
    assert.strictEqual(result.msPerBeat, 500);
    assert.strictEqual(result.quarterNote, 500);
    assert.strictEqual(result.eighthNote, 250);
    assert.strictEqual(result.sixteenthNote, 125);
    assert.strictEqual(result.dottedEighthNote, 375);
    assert.strictEqual(result.secondsPerBar, 1.5);
    assert.strictEqual(result.totalTime, 12);
    assert.strictEqual(result.category, "Compound Duple");
});

test('Simple Triple', () => {
    // Arrange
    const input = {
        bpm: 120,
        timeSignature: "3/4",
        bars: 1
    };

    // Act
    const result = calculateTempo(input);

    // Assert
    assert.strictEqual(result.msPerBeat, 500);
    assert.strictEqual(result.quarterNote, 500);
    assert.strictEqual(result.eighthNote, 250);
    assert.strictEqual(result.sixteenthNote, 125);
    assert.strictEqual(result.dottedEighthNote, 375);
    assert.strictEqual(result.secondsPerBar, 1.5);
    assert.strictEqual(result.totalTime, 1.5);
    assert.strictEqual(result.category, "Simple Triple");
});
