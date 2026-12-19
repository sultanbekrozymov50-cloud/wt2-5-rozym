# WT2 Assignment 2: Event Ticketing (Express 5 + MVC + EJS)

**Student:** Sultanbek Rozym, ID 254745  
**Variant:** 5  
**Domain:** Event Ticketing  
**Main resource:** Event (`title`, `category`, `startsAt`, `city`, `venue`, `price`, `capacity`)

## How to install and run

1. Clone the repository and use Node.js 24 or newer.
2. Install dependencies: `npm install`
3. Start the server: `npm start` (or `npm run dev` for watch mode). The default port is 3000, change it with the `PORT` environment variable.
4. Run the tests: `npm test`

Runtime dependencies: `express` (5.x) and `ejs`. Dev dependency: `supertest` (bonus tests for the JSON endpoints).

## Project structure

```
app.js, server.js, config.js
routes/        pages.routes.js, events.routes.js, api.routes.js, calculator.routes.js
controllers/   pages.controller.js, events.controller.js, calculator.controller.js
services/      events.service.js, calculator.service.js
models/        events.repository.js
schemas/       events.schema.js
middlewares/   logger.js, validate.js, load-item.js, form-context.js, locals.js, not-found.js, error-handler.js
utils/         http-error.js, request.js, view-helpers.js
views/         partials/header, partials/footer, home, about, calculator, error, events/list, events/show, events/form
public/        css/style.css, js/app.js
lib/           calculator.js and validate.js from A1
data/          events.json (10 seed records)
tests/         calculator (A1), validate, events.api, events.pages
```

Layer rules: routes only wire middleware and controllers, controllers use `req`/`res` and services, services hold the business rules and use the repository, the repository is the only code that touches `data/events.json`.

## Pages

| Method | Path | Purpose | Success | Errors |
|--------|------|---------|---------|--------|
| GET | `/` | Home | 200 | - |
| GET | `/events` | List with `q`, `category`, `sort`, `order`, `page`, `limit` | 200 | 400 invalid query |
| GET | `/events/new` | Empty form | 200 | - |
| POST | `/events` | Create | 303 to `/events/:id?msg=created` | 400 form with errors, 409 venue is booked |
| GET | `/events/:id` | Details | 200 | 404 |
| GET | `/events/:id/edit` | Filled form | 200 | 404 |
| POST | `/events/:id` | Update | 303 to `/events/:id?msg=updated` | 400, 404, 409 |
| POST | `/events/:id/delete` | Delete (browser `confirm()`) | 303 to `/events?msg=deleted` | 404 |
| GET | `/calculator` | A1 ticket price calculator | 200 | 400 |
| GET | `/about` | Name, student ID, variant, domain | 200 | - |

## JSON endpoints

| Method | Path | Success | Errors |
|--------|------|---------|--------|
| GET | `/api/events` | 200, array. Supports `q`, `category`, `sort`, `order` | 400 |
| GET | `/api/events/:id` | 200, object | 404 `{ "error": "NotFound", "message": "..." }` |
| GET | `/api/calculate` | 200, `{ input, result }` | 400 JSON |

Unknown URLs return a 404 page, or JSON for paths that start with `/api/`.

## Search, filter, sort and pagination

- `?q=` searches title, city and venue case-insensitively.
- `?category=` filters by the enum field (`concert`, `theatre`, `sport`, `conference`, `festival`, `exhibition`).
- `?sort=` accepts `title`, `startsAt`, `price`, `city`, `capacity`. `?order=` accepts `asc` or `desc`. Any other value returns 400.
- `?page=` and `?limit=` (1 to 50, default 6) paginate the HTML list. The Previous and Next links keep all current filters. The form keeps the selected values after submitting.

## Middleware order

`express.urlencoded` and `express.json` and `express.static` → `locals` → `logger` → routers → `not-found` → `error-handler`.

- `logger` prints method, URL, status and duration on `res.on('finish')`.
- `validate(schema, source)` is a factory. The same `eventSchema` is used by create and update. It supports string, number, integer, date, enum, required, min and max, collects all errors and calls `next(err)` with a 400 error.
- `loadItem` loads the event by `:id` into `req.item` and `res.locals.item`, or answers 404.
- `not-found` creates a 404 error for unknown URLs.
- `error-handler` has four parameters, uses the status of the error (400, 404, 409) or 500, logs the stack for 500, returns JSON for `/api/` and HTML otherwise. For 400 and 409 on a form route it renders the form again with messages and entered values.

## Business rules (service layer)

1. **A venue cannot host two events at the same time.** Creating or updating an event whose venue, city and start time match another event returns **409 Conflict** with a message on the form.
2. **The start date must be in the future.** On create it is always checked. On update it is checked only when the start date is changed. A violation returns **400** with a message on the `startsAt` field.

## Security

User data is printed only with `<%= %>`. `<%- %>` is used only to include partials. An event titled `<script>alert(1)</script>` is shown as text and no alert appears (covered by a test).

## Decisions

The data layer is isolated in `models/events.repository.js`, which reads and writes `data/events.json` through `fs/promises` with a write queue and an atomic rename. In A3 only this layer has to be replaced by PostgreSQL. The path of the file can be overridden with `EVENTS_FILE`, which the tests use to work on a temporary copy.

## Screenshots

*(add screenshots: list with filters, form with errors, details, 404 page, `<script>` test)*
