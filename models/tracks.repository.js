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

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove
};
