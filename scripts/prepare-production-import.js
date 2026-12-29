const fs = require('node:fs');

const tracks = JSON.parse(fs.readFileSync(0, 'utf8'));

if (!Array.isArray(tracks) || tracks.length === 0) {
    throw new Error('Invalid or empty source library');
}

const encoded = Buffer
    .from(JSON.stringify(tracks), 'utf8')
    .toString('base64');

console.log(`
LOCK TABLE tracks, playlists, playlist_tracks
IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM tracks)
       OR EXISTS (SELECT 1 FROM playlists)
       OR EXISTS (SELECT 1 FROM playlist_tracks)
    THEN
        RAISE EXCEPTION 'Target database is not empty';
    END IF;
END
$$;

INSERT INTO tracks (
    id, title, artist, album,
    duration_sec, genre, bpm, release_year,
    created_at, updated_at
)
SELECT
    id, title, artist, album,
    "durationSec", genre, bpm, "releaseYear",
    "createdAt", "updatedAt"
FROM jsonb_to_recordset(
    convert_from(decode('${encoded}', 'base64'), 'UTF8')::jsonb
) AS t (
    id uuid,
    title text,
    artist text,
    album text,
    "durationSec" integer,
    genre text,
    bpm double precision,
    "releaseYear" integer,
    "createdAt" timestamptz,
    "updatedAt" timestamptz
);

SELECT COUNT(*) AS imported_tracks FROM tracks;
`);