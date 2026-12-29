const pool = require('../db/pool');

// Preserve the property names used in Assignment 2.
const COLUMNS = `
    id,
    title,
    artist,
    album,
    duration_sec AS "durationSec",
    genre,
    bpm,
    release_year AS "releaseYear",
    created_at AS "createdAt",
    updated_at AS "updatedAt"
`;

async function findAll() {
    const { rows } = await pool.query(`
        SELECT ${COLUMNS}
        FROM tracks
        ORDER BY created_at, id
    `);

    return rows;
}

async function findById(id) {
    const { rows } = await pool.query(`
        SELECT ${COLUMNS}
        FROM tracks
        WHERE id = $1
    `, [id]);

    return rows[0] || null;
}

async function create(track) {
    const { rows } = await pool.query(`
        INSERT INTO tracks (
            id, title, artist, album,
            duration_sec, genre, bpm, release_year,
            created_at, updated_at
        )
        VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9, $10
        )
        RETURNING ${COLUMNS}
    `, [
        track.id,
        track.title,
        track.artist,
        track.album,
        track.durationSec,
        track.genre,
        track.bpm ?? null,
        track.releaseYear,
        track.createdAt,
        track.updatedAt
    ]);

    return rows[0];
}

async function update(id, changes) {
    const { rows } = await pool.query(`
        UPDATE tracks
        SET
            title = $1,
            artist = $2,
            album = $3,
            duration_sec = $4,
            genre = $5,
            bpm = $6,
            release_year = $7,
            updated_at = $8
        WHERE id = $9
        RETURNING ${COLUMNS}
    `, [
        changes.title,
        changes.artist,
        changes.album,
        changes.durationSec,
        changes.genre,
        changes.bpm ?? null,
        changes.releaseYear,
        changes.updatedAt,
        id
    ]);

    return rows[0] || null;
}

async function remove(id) {
    const result = await pool.query(`
        DELETE FROM tracks
        WHERE id = $1
    `, [id]);

    return result.rowCount > 0;
}

async function findPage({
                            q = '',
                            genre,
                            sort = 'title',
                            order = 'asc',
                            page = 1,
                            limit = 10
                        }) {
    const sortColumns = new Map([
        ['title', 'title'],
        ['durationSec', 'duration_sec'],
        ['releaseYear', 'release_year']
    ]);

    const column = sortColumns.get(sort) || 'title';
    const direction = order === 'desc' ? 'DESC' : 'ASC';

    const pattern = q
        ? '%' + q.replace(/[\\%_]/g, '\\$&') + '%'
        : null;

    const offset = (page - 1) * limit;

    const where = `
        WHERE (
            $1::text IS NULL
            OR title ILIKE $1
            OR artist ILIKE $1
            OR album ILIKE $1
        )
        AND ($2::text IS NULL OR genre = $2)
    `;

    const { rows } = await pool.query(`
        SELECT ${COLUMNS}
        FROM tracks
        ${where}
        ORDER BY ${column} ${direction}, id ASC
        LIMIT $3 OFFSET $4
    `, [pattern, genre ?? null, limit, offset]);

    const count = await pool.query(`
        SELECT COUNT(*)::integer AS total
        FROM tracks
        ${where}
    `, [pattern, genre ?? null]);

    return {
        data: rows,
        meta: {
            page,
            limit,
            total: count.rows[0].total
        }
    };
}

async function findByIdWithPlaylists(id, includePrivate = false) {
    const { rows } = await pool.query(`
        SELECT ${COLUMNS}, related.playlists
        FROM tracks t
        LEFT JOIN LATERAL (
            SELECT COALESCE(
                jsonb_agg(
                    jsonb_build_object(
                        'id', p.id,
                        'name', p.name,
                        'isPublic', p.is_public,
                        'position', pt.position
                    )
                    ORDER BY p.name, pt.position
                ),
                '[]'::jsonb
            ) AS playlists
            FROM playlist_tracks pt
            JOIN playlists p ON p.id = pt.playlist_id
            WHERE pt.track_id = t.id
              AND ($2::boolean OR p.is_public = true)
        ) related ON true
        WHERE t.id = $1
    `, [id, includePrivate]);

    return rows[0] || null;
}

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove,
    findPage,
    findByIdWithPlaylists
};