const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const { calculateTempo } = require('./lib/calculator.js');
const { validateInput } = require('./lib/validate.js');
const { sendHtml, sendJson, parseQuery, readBody } = require('./lib/http-utils.js');
const { addRecord, getHistory, clearHistory } = require('./lib/storage.js');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const INDEX_FILE = path.join(PUBLIC_DIR, 'index.html');
const STYLE_FILE = path.join(PUBLIC_DIR, 'style.css');

const allowedMethods = new Map([
    ['/', ['GET']],
    ['/style.css', ['GET']],
    ['/calculate', ['POST']], //HTML answer calculate
    ['/api/calculate', ['GET']], //JSON answer calculate http://localhost:3001/api/calculate?bpm=120&timeSignature=4%2F4&bars=8
    ['/api/history', ['GET', 'DELETE']],
    ['/about', ['GET']]
]);

function escapeHtml(value) {
    let str = String(value);
    str = str.replaceAll('&', '&amp;');
    str = str.replaceAll('<', '&lt;');
    str = str.replaceAll('>', '&gt;');
    str = str.replaceAll('"', '&quot;');
    str = str.replaceAll("'", '&#x27;');
    return str;
}

async function renderPage({ input = {}, errors = {}, result = null } = {}) {
    const template = await fs.readFile(INDEX_FILE, 'utf8');
    const history = await getHistory(10);

    // Prepare form field values
    const bpmValue = input.bpm ?? '';
    const barsValue = input.bars ?? '';

    // Prepare time signature options
    const timeSignatures = ['4/4', '3/4', '6/8'];
    let timeSignatureOptions = timeSignatures.map(ts => {
        const selected = input.timeSignature === ts ? 'selected' : '';
        return `<option value="${ts}" ${selected}>${ts}</option>`;
    }).join('');

// Handle invalid or missing time signature
    if (input.timeSignature && !timeSignatures.includes(input.timeSignature)) {
        const escapedInput = escapeHtml(input.timeSignature);
        timeSignatureOptions += `<option value="${escapedInput}" selected>${escapedInput}</option>`;
    } else if (input.timeSignature === '' ||
        (errors.timeSignature && input.timeSignature == null)) {
        timeSignatureOptions = '<option value="" disabled selected>Select a time signature</option>' + timeSignatureOptions;
    }

    // Prepare error messages
    const bpmError = errors.bpm ? escapeHtml(errors.bpm) : '';
    const barsError = errors.bars ? escapeHtml(errors.bars) : '';
    const timeSignatureError = errors.timeSignature ? escapeHtml(errors.timeSignature) : '';

    // Prepare calculation result
    let resultHtml = '';
    if (result !== null) {
        const categoryClasses = {
            'Simple Quadruple': 'category-quadruple',
            'Simple Triple': 'category-triple',
            'Compound Duple': 'category-compound'
        };

        const categoryClass = categoryClasses[result.category] || '';

        resultHtml = `
            <div class="result-section">
                <h3>Calculation Result</h3>
                <p><strong>BPM:</strong> ${escapeHtml(input.bpm)}</p>
                <p><strong>Time Signature:</strong> ${escapeHtml(input.timeSignature)}</p>
                <p><strong>Number of Bars:</strong> ${escapeHtml(input.bars)}</p>
                <p><strong>Milliseconds per Beat:</strong> ${result.msPerBeat.toFixed(2)} ms</p>
                <p><strong>Quarter Note Delay:</strong> ${result.quarterNote.toFixed(2)} ms</p>
                <p><strong>Eighth Note Delay:</strong> ${result.eighthNote.toFixed(2)} ms</p>
                <p><strong>Sixteenth Note Delay:</strong> ${result.sixteenthNote.toFixed(2)} ms</p>
                <p><strong>Dotted Eighth Note Delay:</strong> ${result.dottedEighthNote.toFixed(2)} ms</p>
                <p><strong>Bar Duration:</strong> ${result.secondsPerBar.toFixed(2)} s</p>
                <p><strong>Total Duration:</strong> ${result.totalTime.toFixed(2)} s</p>
                <p><strong>Category:</strong> <span class="${categoryClass}">${escapeHtml(result.category)}</span></p>
                <p><a href="/">Calculate Again</a> | <a href="#history">View History</a></p>
            </div>
        `;
    }

    // Prepare history
    let historyHtml = '';
    if (history.length === 0) {
        historyHtml = '<p>No calculations yet.</p>';
    } else {
        historyHtml = `
            <table>
                <thead>
                    <tr>
                        <th>Date (UTC)</th>
                        <th>BPM</th>
                        <th>Time Signature</th>
                        <th>Bars</th>
                        <th>Beat Duration (ms)</th>
                        <th>Total Duration (s)</th>
                        <th>Category</th>
                    </tr>
                </thead>
                <tbody>
                    ${history.map(record => {
            const result = record.result;
            const input = record.input;
            return `
                            <tr>
                                <td>${escapeHtml(record.createdAt)}</td>
                                <td>${escapeHtml(input.bpm ?? '')}</td>
                                <td>${escapeHtml(input.timeSignature ?? '')}</td>
                                <td>${escapeHtml(input.bars ?? '')}</td>
                                <td>${result.msPerBeat.toFixed(2)}</td>
                                <td>${result.totalTime.toFixed(2)}</td>
                                <td>${escapeHtml(result.category ?? '')}</td>
                            </tr>
                        `;
        }).join('')}
                </tbody>
            </table>
        `;
    }

    // Template replacement
    const replacements = {
        BPM_VALUE: escapeHtml(bpmValue),
        BARS_VALUE: escapeHtml(barsValue),
        TIME_SIGNATURE_OPTIONS: timeSignatureOptions,
        BPM_ERROR: bpmError,
        BARS_ERROR: barsError,
        TIME_SIGNATURE_ERROR: timeSignatureError,
        RESULT: resultHtml,
        HISTORY: historyHtml
    };

    const renderedTemplate = template.replace(/\{\{([A-Z_]+)\}\}/g, (match, key) => {
        return replacements[key] ?? match;
    });

    return renderedTemplate;
}

const server = http.createServer(async (req, res) => {
    const startTime = performance.now();
    const method = req.method;
    let url = null;

    res.once('finish', () => {
        const timestamp = new Date().toISOString();
        const duration = (performance.now() - startTime).toFixed(1);

        console.log(`${timestamp} ${method} ${url?.pathname ?? '<invalid-url>'} ${res.statusCode} ${duration}ms`);
    });

    try {
        url = new URL(req.url, 'http://localhost');

        if (method === 'GET' && url.pathname === '/') {
            const html = await renderPage();
            sendHtml(res, 200, html);
            return;
        }

        if (method === 'GET' && url.pathname === '/style.css') {
            const css = await fs.readFile(STYLE_FILE, 'utf8');
            res.writeHead(200, {
                'Content-Type': 'text/css; charset=utf-8'
            });
            res.end(css);
            return;
        }

        if (method === 'GET' && url.pathname === '/api/calculate') {
            const rawInput = parseQuery(url);
            const validation = validateInput(rawInput);

            if (!validation.ok) {
                sendJson(res, 400, {
                    error: "ValidationError",
                    details: validation.errors
                });
                return;
            }

            const input = validation.values;
            const result = calculateTempo(input);
            const record = await addRecord(input, result);

            sendJson(res, 200, {
                input: input,
                result: result,
                calculatedAt: record.createdAt
            });
            return;
        }

        if (method === 'GET' && url.pathname === '/api/history') {
            const rawLimit = url.searchParams.get('limit');
            let limit = 20;

            if (rawLimit !== null) {
                limit = Number(rawLimit);

                if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
                    sendJson(res, 400, {
                        error: "ValidationError",
                        details: {
                            limit: "Limit must be an integer between 1 and 100"
                        }
                    });
                    return;
                }
            }

            const history = await getHistory(limit);
            sendJson(res, 200, history);
            return;
        }

        if (method === 'DELETE' && url.pathname === '/api/history') {
            await clearHistory();
            res.writeHead(204);
            res.end();
            return;
        }

        if (method === 'GET' && url.pathname === '/about') {
            const html = `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>About - Music Tempo and Delay Calculator</title>
                    <link rel="stylesheet" href="/style.css">
                </head>
                <body>
                    <h1>About This Project</h1>
                    <p><strong>Full Name:</strong> Alimbekov Yernur</p>
                    <p><strong>Student ID:</strong> 250991</p>
                    <p><strong>Variant:</strong> 16</p>
                    <p><strong>Domain:</strong> Music Library and Playlists</p>
                    <p><strong>Group:</strong> SE-2524</p>
                    <p><strong>Project:</strong> Music Tempo and Delay Calculator</p>
                    <p><strong>Course:</strong> Web Technologies 2 (Back End)</p>
                    <p><a href="/">← Back to Calculator</a></p>
                </body>
                </html>
            `;
            sendHtml(res, 200, html);
            return;
        }

        if (method === 'POST' && url.pathname === '/calculate') {
            const rawInput = await readBody(req);
            const validation = validateInput(rawInput);

            if (!validation.ok) {
                // Enhance error messages with original values
                const enhancedErrors = {};

                for (const [key, message] of Object.entries(validation.errors)) {
                    if (rawInput[key] !== undefined && rawInput[key] !== null) {
                        enhancedErrors[key] = `${message}. Entered value: ${rawInput[key]}`;
                    } else {
                        enhancedErrors[key] = message;
                    }
                }

                const html = await renderPage({
                    input: rawInput,
                    errors: enhancedErrors
                });
                sendHtml(res, 400, html);
                return;
            }

            const input = validation.values;
            const result = calculateTempo(input);
            await addRecord(input, result);

            const html = await renderPage({
                input: input,
                result: result
            });
            sendHtml(res, 200, html);
            return;
        }

        // HTTP 404 and 405 handling
        const allowed = allowedMethods.get(url.pathname);
        const isApiRequest = url.pathname.startsWith('/api/');

        if (allowed) {
            if (!allowed.includes(method)) {
                const allowHeader = allowed.join(', ');
                res.setHeader('Allow', allowHeader);

                if (isApiRequest) {
                    sendJson(res, 405, {
                        error: 'MethodNotAllowed',
                        message: `Method ${method} not allowed`,
                        allow: allowHeader
                    });
                } else {
                    sendHtml(res, 405, `
                <h1>405 Method Not Allowed</h1>
                <p>Allow: ${allowHeader}</p>
            `);
                }

                return;
            }

            throw new Error(`Unhandled route: ${method} ${url.pathname}`);
        }

        if (isApiRequest) {
            sendJson(res, 404, {
                error: 'NotFound',
                message: 'API endpoint not found'
            });
        } else {
            sendHtml(res, 404, `
        <h1>404 Not Found</h1>
        <p>The requested page was not found.</p>
    `);
        }

        return;

    } catch (error) {
        console.error(error);

        const isApiRequest = url?.pathname.startsWith('/api/') ?? false;

        if (!res.headersSent) {
            if (error.statusCode === 413) {
                req.pause();
                res.setHeader('Connection', 'close');
                sendHtml(res, 413, '<h1>413 Content Too Large</h1><p>Maximum request body size is 10 KB.</p>');
            } else {
                if (isApiRequest) {
                    sendJson(res, 500, {
                        error: "InternalServerError",
                        message: "Internal Server Error"
                    });
                } else {
                    sendHtml(res, 500, '<h1>Internal Server Error</h1>');
                }
            }
        } else {
            res.destroy();
        }
    }
});

server.listen(PORT, '127.0.0.1', () => {
    console.log(`Server running at http://127.0.0.1:${PORT}/`);
});