# Music Tempo and Delay Calculator

**Web Technologies 2 (Back End) — Assignment 1**  
**Variant 16:** Music Library and Playlists  
**Author:** Alimbekov Yernur  
**Student ID:** 250991  
**Group:** SE-2524  
**University:** Astana IT University

## 1. Project Overview

Music Tempo and Delay Calculator is a server-side web application that calculates musical note delays, beat duration, bar duration, and the total duration of a specified number of bars. It supports three time signatures: 4/4, 3/4, and 6/8.

The application provides an HTML form and a JSON API. The server validates all input, performs the calculation, stores successful calculations in a JSON file, and displays the ten most recent calculations on the web page. The project demonstrates HTTP routing, streamed request body parsing, server-side rendering, asynchronous file operations, input validation, and unit testing using native Node.js modules.

## 2. Technologies

- Node.js 24 LTS and npm
- Native `node:http` module
- CommonJS (`require` and `module.exports`)
- HTML5 and CSS3 with a responsive dark interface
- JSON persistence using `node:fs/promises`
- `node:crypto` for unique record identifiers
- `node:test` and `node:assert` for unit testing
- Git, GitHub, curl, and Postman

No external runtime dependencies or web frameworks are required.

## 3. Project Structure

```text
wt2-16-alimbekov/
├── server.js
├── lib/
│   ├── calculator.js
│   ├── validate.js
│   ├── storage.js
│   └── http-utils.js
├── public/
│   ├── index.html
│   └── style.css
├── data/
│   ├── seed.json
│   └── history.json          # Generated on write; ignored by Git
├── tests/
│   ├── calculator.test.js
│   ├── validate.test.js
│   ├── storage.test.js
│   └── http-utils.test.js
├── docs/
│   └── screenshots/         # Submission screenshots
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── AI_USAGE.md
└── README.md
```

| File or directory | Purpose |
| --- | --- |
| `server.js` | Creates the HTTP server, handles routes, renders HTML, handles errors, and logs requests. |
| `lib/calculator.js` | Pure function that calculates tempo, note delays, durations, and the time signature category. |
| `lib/validate.js` | Validates raw input and returns `ok`, `values`, and `errors`. |
| `lib/storage.js` | Asynchronously reads and writes calculation history using a Promise-based write queue. |
| `lib/http-utils.js` | Parses query parameters and streamed request bodies, and sends HTML and JSON responses. |
| `public/index.html` | HTML template with the calculator form, result area, history, and personal information. |
| `public/style.css` | Responsive styles, category colors, focus indicators, and validation error styles. |
| `data/seed.json` | Demonstration calculation containing the author's full name and student ID. |
| `data/history.json` | Runtime storage for successful calculations. |
| `tests/` | Unit tests for calculation, validation, HTTP utilities, and persistence. |
| `docs/screenshots/` | Screenshots of the interface and API for submission. |
| `.env.example` | Example environment variables. |
| `AI_USAGE.md` | Disclosure of AI assistance used during development. |

## 4. Installation and Running

### Prerequisites

- Node.js 24.x
- npm
- Git

### Installation

Clone the repository after the Assignment 1 changes have been merged into `main`:

```bash
git clone https://github.com/Qoshima/wt2-16-alimbekov.git
cd wt2-16-alimbekov
npm install
npm test
```

While development is still in progress, use `git switch a1` after cloning to access the Assignment 1 branch.

### Start the application

```bash
npm start
```

Open [http://127.0.0.1:3000/](http://127.0.0.1:3000/) in a browser on the same machine as the server.

To use a custom port (Linux/macOS):

```bash
PORT=3001 npm start
```

Development mode automatically restarts the server when watched JavaScript files change:

```bash
npm run dev
```

If the application is running on a remote machine, use SSH local port forwarding to access the loopback-bound server. For example, for a remote application running on port 3001:

```bash
ssh -N -L 3001:127.0.0.1:3001 user@server
```

Then open `http://127.0.0.1:3001/` on the local machine.

### Load the demonstration record

Optionally, before starting the server, initialize the default history file with the provided personal seed record (Linux/macOS):

```bash
cp -n data/seed.json data/history.json
```

This command does not overwrite an existing history file. If no history file exists and the seed is not imported, the application starts with an empty history and creates the file when a write is performed.

## 5. Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port. |
| `HISTORY_DATA_DIR` | `data/` in the project directory | Directory containing the history JSON file. Relative overrides are resolved from the working directory. |

The `.env.example` file documents the available environment variables. The application reads variables through `process.env`; it does not automatically load a `.env` file. Variables can be supplied directly when starting Node.js.

## 6. Calculator Formulas

Let `BPM` be the tempo, `n/d` be the time signature, and `bars` be the number of bars. This implementation interprets BPM as quarter notes per minute for all supported time signatures, including 6/8.

| Output | Formula | Unit |
| --- | --- | --- |
| Milliseconds per beat | `60000 / BPM` | ms |
| Quarter note delay | `msPerBeat` | ms |
| Eighth note delay | `msPerBeat / 2` | ms |
| Sixteenth note delay | `msPerBeat / 4` | ms |
| Dotted eighth note delay | `msPerBeat * 0.75` | ms |
| Bar duration | `(60 / BPM) * n * (4 / d)` | s |
| Total duration | `secondsPerBar * bars` | s |

| Time signature | Category |
| --- | --- |
| 4/4 | Simple Quadruple |
| 3/4 | Simple Triple |
| 6/8 | Compound Duple |

Intermediate calculations and stored results are not rounded. The HTML interface displays calculated durations rounded to two decimal places.

### Example

For 120 BPM, a 4/4 time signature, and 8 bars:

- Milliseconds per beat: 500 ms
- Quarter note delay: 500 ms
- Eighth note delay: 250 ms
- Sixteenth note delay: 125 ms
- Dotted eighth note delay: 375 ms
- Bar duration: 2 s
- Total duration: 16 s
- Category: Simple Quadruple

## 7. HTTP Endpoints

| Method | Endpoint | Description | Success | Route-specific errors |
| --- | --- | --- | --- | --- |
| GET | `/` | Display the calculator form and the latest ten calculations. | 200 HTML | 500 |
| GET | `/style.css` | Serve the application stylesheet. | 200 CSS | 500 |
| POST | `/calculate` | Validate form input, calculate, store, and display the result. | 200 HTML | 400, 413, 500 |
| GET | `/api/calculate` | Calculate from query parameters and save the result. | 200 JSON | 400, 500 |
| GET | `/api/history` | Return history in newest-first order; optional `limit` parameter. | 200 JSON | 400, 500 |
| DELETE | `/api/history` | Clear all calculation history. | 204, empty body | 500 |
| GET | `/about` | Display author and project information. | 200 HTML | 500 |

Unknown paths return **404 Not Found**. Unsupported methods on known paths return **405 Method Not Allowed** with an `Allow` header. API error responses use JSON, while page errors use HTML. Internal errors are logged on the server and returned as generic **500 Internal Server Error** responses.

### Calculate using the JSON API

```bash
curl -i 'http://127.0.0.1:3000/api/calculate?bpm=120&timeSignature=4%2F4&bars=8'
```

Example response (the timestamp is illustrative):

```json
{
  "input": {
    "bpm": 120,
    "timeSignature": "4/4",
    "bars": 8
  },
  "result": {
    "msPerBeat": 500,
    "quarterNote": 500,
    "eighthNote": 250,
    "sixteenthNote": 125,
    "dottedEighthNote": 375,
    "secondsPerBar": 2,
    "totalTime": 16,
    "category": "Simple Quadruple"
  },
  "calculatedAt": "2026-12-14T18:32:24.317Z"
}
```

### Submit an HTML form request

```bash
curl -i -d 'bpm=128&timeSignature=6%2F8&bars=16' \
  http://127.0.0.1:3000/calculate
```

### Retrieve calculation history

```bash
curl -i 'http://127.0.0.1:3000/api/history?limit=5'
```

The response is an array of records containing `id`, `input`, `result`, and `createdAt`. The demonstration seed record also contains an `author` field.

### Clear history

```bash
curl -i -X DELETE http://127.0.0.1:3000/api/history
```

**Warning:** This operation removes all records from the active history file. The separate seed file is not modified. The endpoint does not implement authentication in Assignment 1, so the server is bound to the loopback interface for local development.

## 8. Validation Rules

| Field | Accepted values |
| --- | --- |
| `bpm` | Finite number from 40 to 240 inclusive; fractional values are allowed. |
| `timeSignature` | `4/4`, `3/4`, or `6/8`. |
| `bars` | Positive safe integer from 1 to 9,007,199,254,740,991. |
| `limit` | Integer from 1 to 100 inclusive; default is 20. |
| Request body | URL-encoded form data; maximum size is 10 KiB (10,240 bytes). |

The form uses native HTML validation, while the server independently validates every request and returns all field errors together. Invalid calculations are not added to history. Original submitted values are preserved in the form where supported by the browser, and invalid values are also shown in validation messages.

Example invalid API request:

```bash
curl -i 'http://127.0.0.1:3000/api/calculate?bpm=300&timeSignature=7%2F8&bars=-1'
```

Expected HTTP status: `400 Bad Request`.

```json
{
  "error": "ValidationError",
  "details": {
    "bpm": "BPM must be between 40 and 240",
    "timeSignature": "Time signature must be 4/4, 3/4, or 6/8",
    "bars": "Bars must be a positive integer"
  }
}
```

## 9. Persistence and Logging

Each successful form or API calculation is stored in `data/history.json` by default. Records receive a UUID generated by `crypto.randomUUID()` and a UTC timestamp. File operations use `fs/promises`; a Promise queue serializes writes, and a temporary file is renamed to replace the history file. History persists across server restarts. Missing history is treated as an empty array, while corrupted JSON is handled as an internal server error.

The server logs completed requests with a UTC timestamp, HTTP method, path, response status, and elapsed time. Example:

```text
2026-12-14T19:06:56.525Z POST /calculate 200 10.2ms
```

## 10. Testing

Run all unit tests:

```bash
npm test
```

The latest completed unit test run passed all 37 tests:

| Module | Passed |
| --- | ---: |
| Calculator | 6 |
| HTTP utilities | 9 |
| Storage | 12 |
| Validation | 10 |
| **Total** | **37/37** |

Tests cover typical calculations, BPM boundaries, all supported categories, invalid input, URL parsing, request body limits, response headers, persistence, concurrent writes, and corrupted history files.

Manual checks performed during development include successful HTML and JSON calculations, HTML and JSON validation errors, history retrieval and limits, history deletion, CSS delivery, the About page, unknown routes, unsupported methods, oversized request bodies, and history persistence after restarting the server. The interface was also inspected in Safari at desktop and narrower window sizes.

## 11. Decisions

The application separates calculation, validation, storage, and HTTP utilities into independent modules to keep each responsibility clear. The calculator is implemented as a pure function so that its formulas can be tested without a running server or file system. Asynchronous JSON storage and a Promise-based write queue are used to avoid blocking request handlers and losing records during concurrent writes in a single server process. Server-side rendering uses an HTML template and a single-pass placeholder replacement function instead of an external template engine. Dynamic user-controlled HTML values are escaped to reduce the risk of cross-site scripting.

## 12. Screenshots

### Calculator form

![Calculator form](docs/screenshots/form.png)

### Successful calculation

![Calculation result](docs/screenshots/result.png)

### Server-side validation error (HTTP 400)

![Validation error](docs/screenshots/validation-error.png)

### Postman API request

![Successful API request in Postman](docs/screenshots/postman-api.png)

## 13. Repository

- Repository: [Qoshima/wt2-16-alimbekov](https://github.com/Qoshima/wt2-16-alimbekov)
- Assignment branch: `a1`
- Intended submission tag: `a1-final`

This project is an individual educational assignment for the Web Technologies 2 (Back End) course at Astana IT University. AI assistance is documented in `AI_USAGE.md`.