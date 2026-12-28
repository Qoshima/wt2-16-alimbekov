# Music Library and Playlists

Web Technologies 2 — Assignment 3  
PostgreSQL and External API Integration

**Student:** Alimbekov Yernur  
**Group:** SE-2524  
**Student ID:** 250991  
**Domain variant:** 16

## Overview

A music library application built with Node.js, Express,
EJS and PostgreSQL.

Assignment 3 replaces JSON-based track storage with a
relational database, introduces database transactions,
SQL aggregation, REST API pagination and integration
with the iTunes Search API.

## Technology Stack

- Node.js
- Express.js
- EJS
- PostgreSQL 16
- node-postgres (pg)
- dotenv
- iTunes Search API
- Postman / Newman

## Entity Relationship Diagram

```mermaid
erDiagram
    TRACKS ||--o{ PLAYLIST_TRACKS : contains
    PLAYLISTS ||--o{ PLAYLIST_TRACKS : contains

    TRACKS {
        UUID id PK
        VARCHAR title
        VARCHAR artist
        VARCHAR album
        INTEGER duration_sec
        VARCHAR genre
        DOUBLE bpm
        INTEGER release_year
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    PLAYLISTS {
        UUID id PK
        VARCHAR name
        BOOLEAN is_public
        TIMESTAMPTZ created_at
        TIMESTAMPTZ updated_at
    }

    PLAYLIST_TRACKS {
        UUID id PK
        UUID playlist_id FK
        UUID track_id FK
        INTEGER position
        TIMESTAMPTZ created_at
    }
```

Tracks and playlists have a many-to-many relationship
implemented through the playlist_tracks junction table.

Each playlist can contain multiple tracks, and each
track can belong to multiple playlists.

## Database Design

The database schema includes:

- UUID primary keys.
- Foreign key constraints.
- NOT NULL and CHECK constraints.
- Unique track identity constraints.
- Unique track positions within each playlist.
- Indexes on foreign keys.
- Trigram indexes for efficient text searching.
- Genre index for filtering.
- Creation and modification timestamps.

CHECK constraints validate duration, BPM, release year,
genre and playlist position.

ON DELETE CASCADE removes junction records when their
playlist is deleted.

ON DELETE RESTRICT prevents deleting tracks that are
still referenced by playlists.

The seed dataset contains:

| Table | Records |
|---|---:|
| tracks | 18 |
| playlists | 5 |
| playlist_tracks | 10 |

## Installation

### Requirements

- Node.js
- npm
- PostgreSQL 16 or compatible version

### Setup

Clone the repository:

```bash
git clone https://github.com/Qoshima/wt2-16-alimbekov.git
cd wt2-16-alimbekov
npm ci
```

Create a PostgreSQL user and database.

On Ubuntu:

```bash
sudo -u postgres createuser --pwprompt music_app
sudo -u postgres createdb -O music_app music_library_a3
```

Create the environment configuration:

```bash
cp .env.example .env
```

Configure the database connection:

```env
PORT=3004
DATABASE_URL=postgresql://music_app:YOUR_PASSWORD@127.0.0.1:5432/music_library_a3
ITUNES_BASE_URL=https://itunes.apple.com/search
HISTORY_DATA_DIR=./data
```

Special characters in the password must be URL-encoded.

Initialize the database:

```bash
npm run db:setup
```

Start the application:

```bash
npm start
```

With PORT=3004, the local application is available at:

http://127.0.0.1:3004

## REST API

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tracks | List tracks |
| GET | /api/tracks/:id | Retrieve a track with playlists |
| POST | /api/tracks | Create a track |
| PUT | /api/tracks/:id | Update a track |
| DELETE | /api/tracks/:id | Delete a track |
| GET | /api/tracks/:id/playlists | List related playlists |
| POST | /api/tracks/:id/playlists | Add a track to a playlist |
| GET | /api/reports/playlist-duration | Playlist duration report |
| GET | /api/external/itunes | Search the iTunes API |

### Search, Filtering and Pagination

Example:

```text
GET /api/tracks?q=Linkin&genre=Rock&sort=title&order=asc&page=1&limit=10
```

The paginated response contains data and metadata:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 18
  }
}
```

The maximum page size is 50.

SQL queries use parameterized values and whitelisted
sorting fields to prevent SQL injection.

## Database Transactions

Adding a track to a playlist uses a transaction:

1. BEGIN.
2. Verify and lock the referenced track.
3. Update the playlist modification timestamp.
4. Insert a record into playlist_tracks.
5. COMMIT.

If an operation fails, ROLLBACK restores the previous
database state.

A duplicate playlist position was used to demonstrate
transaction rollback. The API returned HTTP 409, and
the database was verified to remain unchanged.

## SQL Aggregation

The playlist duration report uses JOIN, GROUP BY,
COUNT and SUM.

The core aggregation query is:

```sql
SELECT
    p.id,
    p.name,
    p.is_public,
    COUNT(pt.id) AS track_count,
    COALESCE(SUM(t.duration_sec), 0) AS total_duration_sec
FROM playlists p
LEFT JOIN playlist_tracks pt
    ON pt.playlist_id = p.id
LEFT JOIN tracks t
    ON t.id = pt.track_id
GROUP BY p.id, p.name, p.is_public
ORDER BY total_duration_sec DESC, p.name;
```

LEFT JOIN ensures that empty playlists remain included
in the report.

The API also supports optional date-range filtering.

## External API Integration

The application integrates with the iTunes Search API.

Example:

```text
GET /api/external/itunes?q=Linkin%20Park
```

Database records can be enriched with external metadata:

```text
GET /api/tracks/:id?include=external
```

The normalized external response contains:

- itunesId
- title
- artist
- album
- genre
- durationSec
- releaseYear
- artworkUrl
- storeUrl

Track duration is converted from milliseconds to seconds.

The integration includes:

- Configurable external API URL.
- Five-second request timeout.
- Response normalization.
- Ten-minute in-memory cache.
- Cache size limit.
- X-Cache HIT/MISS response header.
- External error handling.

### Observed Cache Performance

| Request | Response time |
|---|---:|
| Cache MISS | 656.693 ms |
| Cache HIT | 4.118 ms |

These measurements were recorded during local testing.

## HTTP Error Handling

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted |
| 400 | Invalid input |
| 404 | Resource not found |
| 409 | Resource or constraint conflict |
| 502 | External API failure |
| 504 | External API timeout |

PostgreSQL errors are mapped to controlled HTTP
responses without exposing raw database error details.

## API Testing

Postman files are located in the postman directory:

- music-library.postman_collection.json
- development.postman_environment.json

Import both files into Postman and configure baseUrl
for the running application.

Start a separate instance to simulate external failure:

```bash
PORT=3005 ITUNES_BASE_URL=http://127.0.0.1:1/search npm start
```

Run the collection using Newman:

```bash
npx --yes newman run \
  postman/music-library.postman_collection.json \
  -e postman/development.postman_environment.json \
  --env-var baseUrl=http://127.0.0.1:3004 \
  --env-var badBaseUrl=http://127.0.0.1:3005
```

Use a development database because the collection
includes write operations and creates test fixtures.

### Recorded Test Results

| Metric | Result |
|---|---:|
| HTTP requests | 23 |
| Assertions | 46 |
| Failed assertions | 0 |
| Average response time | 6 ms |
| Total execution time | 437 ms |

The HTTP 504 response was additionally verified
using a simulated unresponsive external API.

## Security and Reliability

- Environment variables store database credentials.
- Local .env files are excluded from Git.
- Parameterized SQL queries are used.
- Database constraints enforce data integrity.
- Transactions prevent partial database updates.
- External API requests have timeouts.
- PostgreSQL connections are managed through a
  shared connection pool.
- Graceful shutdown closes the connection pool.

## Author

Alimbekov Yernur  
Astana IT University  
Software Engineering, SE-2524