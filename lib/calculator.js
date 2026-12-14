function calculateTempo({ bpm, timeSignature, bars }) {
    const [beats, beatUnit] = timeSignature.split('/').map(Number);

    const msPerBeat = 60000 / bpm;

    const secondsPerBar = (60 / bpm) * beats * (4 / beatUnit);

    const totalTime = secondsPerBar * bars;

    const quarterNote = msPerBeat;
    const eighthNote = msPerBeat / 2;
    const sixteenthNote = msPerBeat / 4;
    const dottedEighthNote = msPerBeat * 0.75;

    const timeSignatureCategories = {
        '3/4': 'Simple Triple',
        '4/4': 'Simple Quadruple',
        '6/8': 'Compound Duple'
    };

    const category = timeSignatureCategories[timeSignature] || 'unknown';

    return {
        msPerBeat,
        quarterNote,
        eighthNote,
        sixteenthNote,
        dottedEighthNote,
        secondsPerBar,
        totalTime,
        category
    };
}

module.exports = {
    calculateTempo
};