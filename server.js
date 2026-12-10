const http = require('http');
const fs = require('fs/promises');
const { calculateTicketPrice } = require('./lib/calculator');
const { validateInput } = require('./lib/validate');
const { getHistory, saveCalculation, clearHistory } = require('./lib/storage');
const { sendJson, sendHtml, readBody } = require('./lib/http-utils');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const start = Date.now();
    // Логирование после завершения ответа
    res.on('finish', () => {
        console.log(`${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`);
    });

    try {
        const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const path = url.pathname;

        // Отдача статики
        if (req.method === 'GET' && path === '/') {
            const html = await fs.readFile('./public/index.html', 'utf-8');
            return sendHtml(res, 200, html);
        }
        if (req.method === 'GET' && path === '/style.css') {
            const css = await fs.readFile('./public/style.css', 'utf-8');
            res.writeHead(200, { 'Content-Type': 'text/css' });
            return res.end(css);
        }
        if (req.method === 'GET' && path === '/about') {
            // ОБЯЗАТЕЛЬНО ВПИШИ СВОЙ ID НИЖЕ:
            return sendHtml(res, 200, `<h1>About</h1><p>Name: Sultanbek Rozym</p><p>ID: [ТВОЙ СТУДЕНЧЕСКИЙ ID]</p><p>Variant 5: Event Ticketing</p>`);
        }
        
        // Обработка логики калькулятора (HTML-форма и JSON API)
        if (path === '/calculate' || path === '/api/calculate') {
            if (req.method !== (path === '/calculate' ? 'POST' : 'GET')) {
                res.writeHead(405, { 'Allow': path === '/calculate' ? 'POST' : 'GET' });
                return res.end();
            }

            let raw = {};
            if (path === '/calculate') {
                try {
                    const formData = await readBody(req);
                    raw = Object.fromEntries(formData.entries());
                } catch (e) {
                    return sendHtml(res, 413, '<h1>413 Payload Too Large</h1>');
                }
            } else {
                raw = Object.fromEntries(url.searchParams.entries());
            }

            const { ok, values, errors } = validateInput(raw);

            if (!ok) {
                if (path === '/calculate') {
                    let html = await fs.readFile('./public/index.html', 'utf-8');
                    const errorList = Object.values(errors).map(e => `<li>${e}</li>`).join('');
                    html = html.replace('<!-- ERRORS -->', `<ul style="color:red">${errorList}</ul>`);
                    return sendHtml(res, 400, html);
                } else {
                    return sendJson(res, 400, { error: "ValidationError", details: errors });
                }
            }

            const result = calculateTicketPrice(values);
            await saveCalculation(values, result);

            if (path === '/calculate') {
                const html = `
                    <!DOCTYPE html>
                    <html><head><link rel="stylesheet" href="/style.css"></head>
                    <body>
                        <main>
                            <h1>Calculation Result</h1>
                            <p><strong>Price per ticket:</strong> ${result.pricePerTicket} KZT</p>
                            <p><strong>Total:</strong> ${result.total} KZT</p>
                            <p><strong>Discounts:</strong> ${result.discountsApplied.join(', ')}</p>
                            <br>
                            <a href="/">Calculate again</a> | <a href="/api/history">View History JSON</a>
                        </main>
                        <footer>Sultanbek Rozym, ID: 254745</footer>
                    </body></html>
                `;
                return sendHtml(res, 200, html);
            } else {
                return sendJson(res, 200, { input: values, result, createdAt: new Date().toISOString() });
            }
        }

        // История расчетов
        if (path === '/api/history') {
            if (req.method === 'GET') {
                const limit = Number(url.searchParams.get('limit') || 20);
                if (isNaN(limit) || limit < 1 || limit > 100) return sendJson(res, 400, { error: 'Invalid limit' });
                const history = await getHistory();
                return sendJson(res, 200, history.reverse().slice(0, limit));
            }
            if (req.method === 'DELETE') {
                await clearHistory();
                res.writeHead(204);
                return res.end();
            }
            res.writeHead(405, { 'Allow': 'GET, DELETE' });
            return res.end();
        }

        // 404 Not Found
        if (path.startsWith('/api/')) return sendJson(res, 404, { error: 'Not found' });
        return sendHtml(res, 404, '<h1>404 Not Found</h1>');

    } catch (err) {
        console.error(err);
        sendHtml(res, 500, '<h1>500 Internal Server Error</h1>');
    }
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));