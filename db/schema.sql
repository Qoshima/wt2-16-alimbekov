CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS tracks (
                                      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL CHECK (length(trim(title)) > 0),
    artist VARCHAR(120) NOT NULL CHECK (length(trim(artist)) > 0),
    album VARCHAR(200) NOT NULL CHECK (length(trim(album)) > 0),

    duration_sec INTEGER NOT NULL
    CHECK (duration_sec BETWEEN 1 AND 3600),

    genre VARCHAR(30) NOT NULL
    CHECK (genre IN (
           'Rock', 'Pop', 'Hip-Hop', 'Jazz',
           'Classical', 'Electronic', 'Metal', 'Other'
                    )),

    bpm DOUBLE PRECISION CHECK (bpm BETWEEN 40 AND 240),

    release_year INTEGER NOT NULL
    CHECK (release_year BETWEEN 1900 AND EXTRACT(YEAR FROM CURRENT_DATE)),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

CREATE TABLE IF NOT EXISTS playlists (
                                         id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(150) NOT NULL
    CHECK (length(trim(name)) > 0),

    is_public BOOLEAN NOT NULL DEFAULT false,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

CREATE TABLE IF NOT EXISTS playlist_tracks (
                                               id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    playlist_id UUID NOT NULL
    REFERENCES playlists(id) ON DELETE CASCADE,

    track_id UUID NOT NULL
    REFERENCES tracks(id) ON DELETE RESTRICT,

    position INTEGER NOT NULL CHECK (position > 0),

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    UNIQUE (playlist_id, position)
    );

-- Prevent duplicate tracks, ignoring case and surrounding spaces
CREATE UNIQUE INDEX IF NOT EXISTS uq_tracks_identity
    ON tracks (
    lower(trim(title)),
    lower(trim(artist)),
    lower(trim(album))
    );

-- Indexes for foreign keys
CREATE INDEX IF NOT EXISTS idx_playlist_tracks_playlist
    ON playlist_tracks(playlist_id);

CREATE INDEX IF NOT EXISTS idx_playlist_tracks_track
    ON playlist_tracks(track_id);

-- Indexes for case-insensitive substring searches
CREATE INDEX IF NOT EXISTS idx_tracks_title
    ON tracks USING GIN (title gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_tracks_artist
    ON tracks USING GIN (artist gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_tracks_album
    ON tracks USING GIN (album gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_tracks_genre
    ON tracks(genre);
