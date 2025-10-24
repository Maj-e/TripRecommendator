# TripRecommendator (Dockerized)

Minimal Trip input -> AI extraction -> geocode -> map demo.

Goals:
- Accept free-text trip preferences (textarea)
- Extract place names using OpenAI (if OPENAI_API_KEY provided) or a naive fallback
- Geocode places (Nominatim)
- Show results on an interactive Leaflet map
- All frontend logic in TypeScript (vanilla), no React
- Mobile-first UI using Tailwind Play CDN
- Dockerized: build and run inside Docker (no local installs required)

Requirements
- Docker & Docker Compose
- (Optional) OPENAI_API_KEY environment variable to enable real AI extraction

Run (development-like, build inside Docker)

```bash
# build and start services
docker compose up --build -d

# stop
docker compose down
```

Environment
- OPENAI_API_KEY (optional) — if provided, server will call OpenAI Chat API to extract places.

Project structure (important files)
- `Dockerfile`, `docker-compose.yml` — build and run the app
- `src/` — backend TypeScript (Express)
- `src_client/` — frontend TypeScript (vanilla) compiled to `public/app.js`
- `public/` — static assets served by the server (index.html, styles)

Notes
- This project uses Nominatim (OpenStreetMap) for geocoding. Be mindful of rate limits for heavy usage.
- Tailwind is included via CDN for simplicity and to avoid a frontend build step.
# TripRecommendator — Docker setup for Node.js

Files added:

- `Dockerfile` — Node.js image for the application
- `.dockerignore` — files to ignore during build
- `docker-compose.yml` — service `app` exposing port 3000
- `package.json`, TypeScript sources — demo application

Basic commands:

1) Build and start with docker-compose (recommended):

```sh
docker-compose up --build
```

2) Build the image manually and run the container:

```sh
docker build -t triprecommendator_app:latest .
docker run -p 3000:3000 --rm triprecommendator_app:latest
```

3) Development (volumes mounted via `docker-compose.dev.yml`):

- Edit files locally; the dev container runs watchers and will reload the server automatically.

Notes:

- The server serves `index.html` from the `public/` directory.
- If you don't have Docker installed, install Docker Engine and Docker Compose first.
