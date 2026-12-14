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
    return Object.fromEntries(url.searchParams);
}

async function readBody(req) {
    const chunks = [];
    let totalBytes = 0;
    const maxBytes = 10 * 1024;

    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        totalBytes += chunk.length;

        if (totalBytes > maxBytes) {
            const error = new Error('Request body is too large');
            error.statusCode = 413;
            throw error;
        }

        chunks.push(chunk);
    }

    const body = Buffer.concat(chunks).toString('utf8');
    const urlSearchParams = new URLSearchParams(body);

    return Object.fromEntries(urlSearchParams);
}

module.exports = {
    sendHtml,
    sendJson,
    parseQuery,
    readBody
};
