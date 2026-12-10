# WT2 Assignment 1: Event Ticketing

**Variant:** 5  
**Domain:** Event Ticketing (Ticket Price Calculator)

## How to install and run
1. Clone the repository.
2. Ensure you have Node.js (version 24.x LTS) installed.
3. No external dependencies are needed (`npm install` is not required for A1).
4. Run the server:
   - For production: `npm start`
   - For development (with watch mode): `npm run dev`
5. Run the tests: `npm test`

## Environment Variables
Create a `.env` file in the root directory (do not commit it). 
Alternatively, the server defaults to port 3000.
- `PORT` - The port on which the server runs (e.g., 3000).

## Endpoints

| Method | Path | Input | Success | Error |
|--------|------|-------|---------|-------|
| GET | `/` | none | 200, HTML form | - |
| POST | `/calculate` | form body | 200, HTML result | 400 (validation error), 413 (too large) |
| GET | `/api/calculate` | query string | 200, JSON result | 400 (validation error) |
| GET | `/api/history` | `?limit=N` | 200, JSON array | 400 (invalid limit) |
| DELETE | `/api/history` | none | 204, empty body | - |
| GET | `/about` | none | 200, HTML info | - |

## Decisions
For this assignment, I used a pure function for the business logic (`lib/calculator.js`) to make it easily testable with `node:test` without any I/O side effects. To handle concurrent writes to `data/history.json`, I implemented a simple promise queue in `storage.js`. Request routing is handled via a manual `if/else` block parsing `req.url` since Express is not allowed in A1.

## Screenshots
*(Вставь сюда скриншоты: формы, страницы с результатом, страницы с ошибкой 400 и результат GET /api/calculate в Postman)*