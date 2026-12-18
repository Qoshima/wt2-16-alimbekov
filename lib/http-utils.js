function sendHtml(res, statusCode, html) {
    res.writeHead(statusCode, {
        'Content-Type': 'text/html; charset=utf-8'
    });
    res.end(html);
}

function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8'
    });
    res.end(JSON.stringify(data));
}

function parseQuery(url) {
    return Object.fromEntries(url.searchParams); //takes param from URL, in example /api/calculate?bpm=120&timeSignature=4%2F4&bars=8 transform into object with three row values
}

async function readBody(req) { // POST-request
    const chunks = [];
    let totalBytes = 0;
    const maxBytes = 10 * 1024; //if more throws 413 error

    for await (const chunk of req.iterator({ destroyOnReturn: false })) { //async reading
        totalBytes += chunk.length;

        if (totalBytes > maxBytes) {
            const error = new Error('Request body is too large');
            error.statusCode = 413;
            throw error;
        }

        chunks.push(chunk);
    } //readable stream

    const body = Buffer.concat(chunks).toString('utf8'); //combine parts
    const urlSearchParams = new URLSearchParams(body); //transform URL-encoded data

    return Object.fromEntries(urlSearchParams); //save as {bpm: "", timeSignature: "", bars: ""}
}

module.exports = {
    sendHtml,
    sendJson,
    parseQuery,
    readBody
};
