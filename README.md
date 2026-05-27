# Type-Safe URL Shortener + Dashboard

A full-stack TypeScript URL shortener with a REST API that creates short links and tracks clicks.

## Features

- Shorten any valid `http`/`https` URL
- Redirect via short code (301)
- Click analytics per short code
- Full TypeScript type safety across all request/response contracts
- Reads configuration from environment variables

## Requirements

- Node.js 18+
- npm

## Installation

```bash
npm install
npm run build
```

## Running

```bash
npm start
```

The server reads `PORT` from the environment (defaults to `3000`).

```bash
PORT=3000 NODE_ENV=test npm start
```

## API Endpoints

### `GET /`
Health check. Returns HTTP 200.

```json
{ "status": "ok", "message": "URL Shortener is running" }
```

### `POST /shorten`
Shorten a URL.

**Request body:**
```json
{ "url": "https://example.com/some/long/path" }
```

**Response:**
```json
{ "short_code": "a1b2c3d4" }
```

### `GET /:short_code`
Redirects to the original URL with HTTP 301.

### `GET /analytics/:short_code`
Returns click count for a short code.

```json
{ "clicks": 5 }
```

If no clicks have been recorded yet, returns `{ "clicks": 0 }`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port the server listens on |
| `NODE_ENV` | `development` | Environment mode |

## Design Decisions

- **In-memory store** using a `Map<string, UrlRecord>` — simple, fast, no external dependencies required.
- **8-character hex short codes** via `crypto.randomBytes(4)` — collision-resistant and URL-safe.
- **Deduplication** — submitting the same URL twice returns the existing short code.
- **Type-safe request/response** — TypeScript interfaces for all API contracts prevent runtime shape errors.
- **URL validation** — only `http` and `https` protocols accepted.
