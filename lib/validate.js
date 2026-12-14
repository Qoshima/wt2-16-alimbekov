function validateInput(rawInput) {
    const values = {};
    const errors = {};

    if (!rawInput.bpm || typeof rawInput.bpm !== 'string' || rawInput.bpm.trim() === '') {
        errors.bpm = "BPM is required";
    } else {
        const bpmValue = Number(rawInput.bpm);
        if (!Number.isFinite(bpmValue)) {
            errors.bpm = "BPM must be a finite number";
        } else if (bpmValue < 40 || bpmValue > 240) {
            errors.bpm = "BPM must be between 40 and 240";
        } else {
            values.bpm = bpmValue;
        }
    }

    const validTimeSignatures = ['4/4', '3/4', '6/8'];

    if (!rawInput.timeSignature || typeof rawInput.timeSignature !== 'string') {
        errors.timeSignature = "Time signature is required";
    } else if (!validTimeSignatures.includes(rawInput.timeSignature)) {
        errors.timeSignature = "Time signature must be 4/4, 3/4, or 6/8";
    } else {
        values.timeSignature = rawInput.timeSignature;
    }

    if (!rawInput.bars || typeof rawInput.bars !== 'string' || rawInput.bars.trim() === '') {
        errors.bars = "Bars is required";
    } else {
        const barsValue = Number(rawInput.bars);
        if (!Number.isSafeInteger(barsValue) || barsValue <= 0) {
            errors.bars = "Bars must be a positive integer";
        } else {
            values.bars = barsValue;
        }
    }

    return {
        ok: Object.keys(errors).length === 0,
        values,
        errors
    };
}

module.exports = {
    validateInput
};