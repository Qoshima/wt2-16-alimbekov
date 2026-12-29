const pool = require('../db/pool');
const { NotFoundError } = require('../lib/errors');

async function addTrack(trackId, playlistId, position) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const track = await client.query(`
            SELECT id FROM tracks
            WHERE id = $1
            FOR KEY SHARE
        `, [trackId]);

        if (track.rowCount === 0) {
            throw new NotFoundError('Track not found');
        }

        // First change: update the parent playlist.
        const playlist = await client.query(`
            UPDATE playlists
            SET updated_at = clock_timestamp()
            WHERE id = $1
            RETURNING id
        `, [playlistId]);

        if (playlist.rowCount === 0) {
            throw new NotFoundError('Playlist not found');
        }

        // Second change: insert the playlist-track relation.
        const { rows } = await client.query(`
            INSERT INTO playlist_tracks (
                playlist_id, track_id, position
            )
            VALUES ($1, $2, $3)
            RETURNING
                id,
                playlist_id AS "playlistId",
                track_id AS "trackId",
                position,
                created_at AS "createdAt"
        `, [playlistId, trackId, position]);

        await client.query('COMMIT');

        return rows[0];
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

async function getDurationReport(from = null, to = null, includePrivate = false) {
    const { rows } = await pool.query(`
        SELECT
            p.id,
            p.name,
            p.is_public AS "isPublic",
            COUNT(pt.id)::integer AS "trackCount",
            COALESCE(SUM(t.duration_sec), 0)::double precision
                AS "totalDurationSec"
        FROM playlists p
        LEFT JOIN playlist_tracks pt
            ON pt.playlist_id = p.id
            AND ($1::date IS NULL OR
                pt.created_at >= ($1::date::timestamp AT TIME ZONE 'UTC'))
            AND ($2::date IS NULL OR
                pt.created_at < (($2::date + 1)::timestamp AT TIME ZONE 'UTC'))
        LEFT JOIN tracks t ON t.id = pt.track_id
        WHERE ($3::boolean OR p.is_public = true)
        GROUP BY p.id, p.name, p.is_public
        ORDER BY "totalDurationSec" DESC, p.name
    `, [from, to, includePrivate]);

    return rows;
}

module.exports = {
    addTrack,
    getDurationReport
};
