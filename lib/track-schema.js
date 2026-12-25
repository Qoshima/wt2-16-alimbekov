const currentYear = new Date().getFullYear();

const trackSchema = {
    title: {
        type: 'string',
        required: true,
        min: 1,
        max: 200
    },
    artist: {
        type: 'string',
        required: true,
        min: 1,
        max: 120
    },
    album: {
        type: 'string',
        required: true,
        min: 1,
        max: 200
    },
    durationSec: {
        type: 'integer',
        required: true,
        min: 1,
        max: 3600
    },
    genre: {
        type: 'enum',
        required: true,
        values: ['Rock', 'Pop', 'Hip-Hop', 'Jazz', 'Classical', 'Electronic', 'Metal', 'Other']
    },
    bpm: {
        type: 'number',
        required: false,
        min: 40,
        max: 240
    },
    releaseYear: {
        type: 'integer',
        required: true,
        min: 1900,
        max: currentYear
    }
};

module.exports = trackSchema;
