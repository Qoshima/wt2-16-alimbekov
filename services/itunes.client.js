const {
    ValidationError,
    NotFoundError
} = require('../lib/errors');

const cache = new Map();

const CACHE_TTL = 10 * 60 * 1000;
const CACHE_LIMIT = 200;

function upstreamError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function normalize(value) {
    return value.trim().toLowerCase();
}

function cleanTrack(track) {
    return {
        itunesId: track.trackId,
        title: track.trackName,
        artist: track.artistName,
        album: track.collectionName ?? null,
        genre: track.primaryGenreName ?? null,
        durationSec: Math.round(track.trackTimeMillis / 1000),
        releaseYear: track.releaseDate
            ? Number(track.releaseDate.slice(0, 4))
            : null,
        artworkUrl: track.artworkUrl100 ?? null,
        storeUrl: track.trackViewUrl ?? null
    };
}

async function search(q) {
    if (
        typeof q !== 'string' ||
        q.trim().length < 2 ||
        q.trim().length > 350
    ) {
        throw new ValidationError('Search query must contain 2-350 characters');
    }

    const query = q.trim();
    const key = normalize(query);

    const cached = cache.get(key);

    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        console.log('iTunes cache HIT');
        return { data: cached.data, cacheHit: true };
    }

    cache.delete(key);

    console.log('iTunes cache MISS');

    const signal = AbortSignal.timeout(5000);
    let payload;

    try {
        const url = new URL(process.env.ITUNES_BASE_URL);

        url.searchParams.set('term', query);
        url.searchParams.set('entity', 'song');
        url.searchParams.set('country', 'US');
        url.searchParams.set('limit', '10');

        const response = await fetch(url, { signal });

        if (response.status === 404) {
            throw new NotFoundError('External tracks not found');
        }

        if (!response.ok) {
            throw upstreamError(502, 'iTunes request failed');
        }

        payload = await response.json();

    } catch (error) {
        if (signal.aborted) {
            throw upstreamError(504, 'iTunes request timed out');
        }

        if (error instanceof NotFoundError || error.status === 502) {
            throw error;
        }

        throw upstreamError(502, 'Invalid iTunes response or connection failure');
    }

    if (!payload || !Array.isArray(payload.results)) {
        throw upstreamError(502, 'Invalid iTunes response format');
    }

    if (payload.results.length === 0) {
        throw new NotFoundError('No tracks found');
    }

    const data = payload.results
        .filter(track =>
            track &&
            Number.isInteger(track.trackId) &&
            typeof track.trackName === 'string' &&
            typeof track.artistName === 'string' &&
            Number.isFinite(track.trackTimeMillis) &&
            track.trackTimeMillis > 0
        )
        .map(cleanTrack);

    if (data.length === 0) {
        throw upstreamError(502, 'Invalid track metadata');
    }

    if (cache.size >= CACHE_LIMIT) {
        cache.delete(cache.keys().next().value);
    }

    cache.set(key, {
        data,
        timestamp: Date.now()
    });

    return { data, cacheHit: false };
}

module.exports = { search };
