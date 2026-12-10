function sendJson(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

function sendHtml(res, statusCode, html) {
    res.writeHead(statusCode, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
}

// Чтение тела запроса с ограничением в 10 KB (как требуют в задании)
async function readBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        let bytes = 0;
        req.on('data', chunk => {
            bytes += chunk.length;
            if (bytes > 10240) { 
                req.destroy();
                reject(new Error('Payload Too Large'));
            }
            body += chunk.toString();
        });
        req.on('end', () => resolve(new URLSearchParams(body)));
        req.on('error', reject);
    });
}

module.exports = { sendJson, sendHtml, readBody };