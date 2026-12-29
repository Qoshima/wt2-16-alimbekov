const { calculateTempo } = require('../lib/calculator');
const { validateInput } = require('../lib/validate');
const { addRecord, getHistory } = require('../lib/storage');
const { ValidationError } = require('../lib/errors');

async function renderCalculator(res, input = {}, errors = {}, result = null, status = 200) {
    const history = await getHistory(10);

    return res.status(status).render('calculator', {
        input,
        errors,
        result,
        history
    });
}

async function show(req, res) {
    const { bpm, timeSignature, bars } = req.query;

    if (bpm === undefined && timeSignature === undefined && bars === undefined) {
        return renderCalculator(res);
    }

    const validation = validateInput(req.query);

    if (!validation.ok) {
        return renderCalculator(res, req.query, validation.errors, null, 400);
    }

    const input = validation.values;
    const result = calculateTempo(input);

    return renderCalculator(res, input, {}, result);
}

async function calculate(req, res) {
    const validation = validateInput(req.body ?? {});

    if (!validation.ok) {
        return renderCalculator(res, req.body, validation.errors, null, 400);
    }

    const input = validation.values;
    const result = calculateTempo(input);
    if (req.user?.role === 'admin' || req.user?.role === 'editor') {
        await addRecord(input, result);
    }

    const query = new URLSearchParams(input);
    return res.redirect(303, `/calculator?${query}`);
}


async function calculateApi(req, res) {
    const validation = validateInput(req.query);

    if (!validation.ok) {
        throw new ValidationError(
            'Validation failed',
            validation.errors
        );
    }

    const input = validation.values;
    const result = calculateTempo(input);

    return res.json({
        input,
        result,
        calculatedAt: new Date().toISOString()
    });
}

module.exports = {
    show,
    calculate,
    calculateApi
};