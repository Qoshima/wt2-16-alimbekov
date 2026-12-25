# Music Library and Playlists

**Web Technologies 2 (Back End) — Assignment 2**  
**Variant:** 16  
**Student:** Alimbekov Yernur  
**Student ID:** 250991  
**Group:** SE-2524  
**University:** Astana IT University

## Project Overview

Music Library is a server-rendered web application for managing
music tracks. It provides CRUD operations, case-insensitive search,
genre filtering, sorting, and a JSON API.

The music tempo and delay calculator from Assignment 1 is also
integrated into the application.

## Technologies

- Node.js 24 LTS
- Express 5
- EJS
- CommonJS
- HTML5 and CSS3
- JSON file storage
- Node.js Test Runner and Supertest
- Git and GitHub

## Installation and Running

```bash
git clone https://github.com/Qoshima/wt2-16-alimbekov.git
cd wt2-16-alimbekov
npm ci
npm start
```

Open http://127.0.0.1:3000 in your browser.

To use a different port:

```bash
PORT=3001 npm start
```

Development mode:

```bash
npm run dev
```

Run automated tests:

```bash
npm test
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| PORT | 3000 | HTTP server port |
| TRACKS_DATA_FILE | ./data/tracks.json | Track catalog JSON file |
| HISTORY_DATA_DIR | ./data | Calculation history directory |

The available variables are documented in `.env.example`.
The application reads them through `process.env`.

## Project Architecture

```text
app.js
server.js
routes/
controllers/
services/
models/
middlewares/
views/
public/
lib/
data/
tests/
docs/screenshots/a2/
```

The application follows the MVC architecture with separate
service and repository layers.

- Routes define HTTP endpoints and middleware chains.
- Controllers handle requests and responses.
- Services implement business rules and query processing.
- Repositories manage JSON persistence.
- Middleware handles logging, validation, resource loading and errors.
- EJS views render HTML pages.

## Track Validation Rules

| Field | Rules |
|---|---|
| Title | Required string, 1–200 characters |
| Artist | Required string, 1–120 characters |
| Album | Required string, 1–200 characters |
| Duration | Integer, 1–3600 seconds |
| Genre | Required enum |
| BPM | Optional number, 40–240 |
| Release Year | Integer, 1900 to the current year |

Each track has a UUID, a creation timestamp and an update timestamp.
The seed catalog contains 18 demonstration records, including a
personalized entry with the student's name and ID.

## Business Rule

Tracks with the same title, artist and album cannot be created
or updated as duplicates.

Comparison is case-insensitive and ignores leading and trailing
whitespace. Violations return HTTP 409 Conflict.

## HTML Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | / | Home page |
| GET | /about | Project information |
| GET | /tracks | Track list |
| GET | /tracks/new | Create form |
| POST | /tracks | Create a track |
| GET | /tracks/:id | Track details |
| GET | /tracks/:id/edit | Edit form |
| POST | /tracks/:id | Update a track |
| POST | /tracks/:id/delete | Delete a track |
| GET | /calculator | Tempo and delay calculator |
| POST | /calculator | Calculate and save result |

Successful form submissions use HTTP 303 redirects.

## JSON API

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/tracks | List tracks |
| GET | /api/tracks/:id | Retrieve one track |
| GET | /api/calculate | Calculate tempo and delays |

### Search, Filter and Sort

Supported query parameters:

- `q`: search by title, artist or album.
- `genre`: filter by genre.
- `sort`: title, durationSec or releaseYear.
- `order`: asc or desc.

Example:

```bash
curl 'http://127.0.0.1:3000/api/tracks?q=Meteora&genre=Rock&sort=durationSec&order=desc'
```

Calculator example:

```bash
curl 'http://127.0.0.1:3000/api/calculate?bpm=120&timeSignature=4%2F4&bars=4'
```

## Error Handling

| Status | Meaning |
|---|---|
| 400 | Invalid input or query parameters |
| 404 | Resource or page not found |
| 409 | Duplicate track |
| 500 | Internal server error |

API errors return JSON. Page errors return HTML.
Invalid forms preserve submitted values and display field errors.

## Security and Persistence

EJS escaped output protects rendered user data from HTML injection
in the tested XSS scenario. The application independently validates
form data on the server.

JSON files are saved using temporary files and atomic replacement.
Promise-based queues serialize mutations within one Node.js process
and protect against concurrent duplicate creation.

## Testing

The project includes 44 passing automated tests:

- 37 tests from Assignment 1.
- 7 Supertest integration tests from Assignment 2.

Manual testing also covered CRUD operations, validation errors,
duplicate detection, HTTP 404 responses and XSS protection.

## Decisions

The application separates HTTP handling, business logic and
persistence to improve maintainability and testability.
The repository abstraction allows JSON storage to be replaced
with a database in future assignments. Reusable validation
middleware ensures consistent validation for create and update
operations. EJS partials avoid duplicated HTML layouts, while
Post/Redirect/Get prevents repeated form submissions.

## Screenshots

### Track list with search, filters and sorting

![Track list](docs/screenshots/a2/tracks-filters.png)

### Server-side validation error

![Validation error](docs/screenshots/a2/validation-error.png)

### Track details and personalized seed record

![Track details](docs/screenshots/a2/track-details.png)

### HTTP 404 page

![404 error](docs/screenshots/a2/404.png)

### XSS protection

![XSS protection](docs/screenshots/a2/xss-protection.png)

## Repository and Submission

- Repository: https://github.com/Qoshima/wt2-16-alimbekov
- Development branch: `a2`
- Submission tag: `a2-final`
- Previous assignment: `a1-final`

AI assistance is documented in `AI_USAGE.md`.