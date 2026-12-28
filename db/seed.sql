INSERT INTO tracks (
    id, title, artist, album, duration_sec,
    genre, bpm, release_year, created_at, updated_at
)
VALUES
(
    '867862a1-7892-4637-baaa-b0913b6877a6',
    'Numb',
    'Linkin Park',
    'Meteora',
    187,
    'Rock',
    110,
    2003,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    'ed7536c5-ec5b-467a-9a1f-75050aa99d13',
    'In the End',
    'Linkin Park',
    'Hybrid Theory',
    216,
    'Rock',
    120,
    2000,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    'e8d139dd-42be-43ca-8293-a4ea76a14887',
    'Crawling',
    'Linkin Park',
    'Hybrid Theory',
    179,
    'Rock',
    115,
    2000,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    'c026a88d-0c95-4f98-b6be-e93b8080965b',
    'Breaking the Habit',
    'Linkin Park',
    'Minutes to Midnight',
    232,
    'Rock',
    125,
    2007,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '98335134-ebb5-4b76-a849-6f74b5c84899',
    'Given Up',
    'Linkin Park',
    'Minutes to Midnight',
    178,
    'Rock',
    118,
    2007,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '0214a549-50cc-40a1-b5ad-41d1ed139d6d',
    'Papercut',
    'Linkin Park',
    'Hybrid Theory',
    156,
    'Rock',
    112,
    2000,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '0c58c449-5f87-471b-b6eb-afd4bc48c249',
    'Shadow of the Day',
    'Linkin Park',
    'Minutes to Midnight',
    212,
    'Rock',
    122,
    2007,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '37ab84ef-868c-42d9-9252-9a7ff5befb03',
    'What I''ve Done',
    'Linkin Park',
    'Minutes to Midnight',
    222,
    'Rock',
    130,
    2007,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '6c6662ac-b825-4b75-acaa-7b5eaa0a1043',
    'Faint',
    'Linkin Park',
    'Hybrid Theory',
    160,
    'Rock',
    110,
    2000,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    'bd4fbe92-0340-4aa4-97b7-e1c97ec76b1d',
    'Runaway',
    'Linkin Park',
    'Meteora',
    185,
    'Rock',
    115,
    2003,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '7ff1faf3-df9a-4db5-8268-ff8c1cb9ca58',
    'Bleed It Out',
    'Linkin Park',
    'Meteora',
    210,
    'Rock',
    120,
    2003,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '57cb75f9-78be-4ebd-bd84-c38fc0496cfb',
    'By Myself',
    'Linkin Park',
    'Meteora',
    195,
    'Rock',
    118,
    2003,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '0bf7b676-95e8-412c-97d4-82667b71c42e',
    'No More Sorrow',
    'Linkin Park',
    'Meteora',
    200,
    'Rock',
    125,
    2003,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '50a48abd-201e-41de-82bc-97a2f5cdbc44',
    'Leave Out All the Rest',
    'Linkin Park',
    'A Thousand Suns',
    208,
    'Rock',
    122,
    2010,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '8f6a09e1-fefc-4db2-b57a-e242f057bd8d',
    'The Catalyst',
    'Linkin Park',
    'A Thousand Suns',
    230,
    'Rock',
    130,
    2010,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    '1756864b-ab98-4877-928a-52cd93a84292',
    'Burn It Down',
    'Linkin Park',
    'Living Things',
    215,
    'Rock',
    128,
    2012,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    'f4aa5a0a-8394-4121-af1f-2813d82abfe7',
    'In Pieces',
    'Linkin Park',
    'Living Things',
    198,
    'Rock',
    125,
    2012,
    '2023-10-01T12:00:00Z',
    '2023-10-01T12:00:00Z'
),
(
    'b86bf550-6c60-4b32-a59a-7563f5e79503',
    'AITU Demo Track — 250991',
    'Alimbekov Yernur',
    'Assignment 2 Demo Collection',
    180,
    'Electronic',
    120,
    2026,
    '2026-12-25T08:00:11.172Z',
    '2026-12-25T08:00:11.172Z'
)
ON CONFLICT (id) DO NOTHING;


INSERT INTO playlists (id, name, is_public)
VALUES
    ('10000000-0000-4000-8000-000000000001', 'Rock Favorites', true),
    ('10000000-0000-4000-8000-000000000002', 'Workout Mix', true),
    ('10000000-0000-4000-8000-000000000003', 'Evening Playlist', false),
    ('10000000-0000-4000-8000-000000000004', 'Linkin Park Collection', true),
    ('10000000-0000-4000-8000-000000000005', 'Yernur Study Mix', false)
    ON CONFLICT (id) DO NOTHING;

INSERT INTO playlist_tracks (playlist_id, track_id, position)
VALUES
    ('10000000-0000-4000-8000-000000000001', '867862a1-7892-4637-baaa-b0913b6877a6', 1),
    ('10000000-0000-4000-8000-000000000001', 'ed7536c5-ec5b-467a-9a1f-75050aa99d13', 2),

    ('10000000-0000-4000-8000-000000000002', '867862a1-7892-4637-baaa-b0913b6877a6', 1),
    ('10000000-0000-4000-8000-000000000002', 'e8d139dd-42be-43ca-8293-a4ea76a14887', 2),

    ('10000000-0000-4000-8000-000000000003', 'c026a88d-0c95-4f98-b6be-e93b8080965b', 1),
    ('10000000-0000-4000-8000-000000000003', '98335134-ebb5-4b76-a849-6f74b5c84899', 2),

    ('10000000-0000-4000-8000-000000000004', '0214a549-50cc-40a1-b5ad-41d1ed139d6d', 1),
    ('10000000-0000-4000-8000-000000000004', '0c58c449-5f87-471b-b6eb-afd4bc48c249', 2),

    ('10000000-0000-4000-8000-000000000005', 'b86bf550-6c60-4b32-a59a-7563f5e79503', 1),
    ('10000000-0000-4000-8000-000000000005', '867862a1-7892-4637-baaa-b0913b6877a6', 2)
    ON CONFLICT (playlist_id, position) DO NOTHING;
