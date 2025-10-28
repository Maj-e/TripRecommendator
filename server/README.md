# Minimal server

This folder contains a minimal prebuilt Node server that requires no dependencies and aims to be lightweight for development when disk space is limited.

Run the server (Node 18+ required):

```bash
# from repo root
cd server
node dist/server.js
# or for live reload if your Node supports --watch
npm run dev
```

Endpoints:
- GET /api/health → { status: 'ok', timestamp }
- POST /api/locations { text: string } → { ok: true, advice, destinations: [{name,lat,lng,display_name,confidence}] }

Notes:
- The server uses a naive extractor (capitalized words) and OpenStreetMap Nominatim for geocoding.
- To use a real AI extractor, replace the logic in `src/ai.ts` and compile or adapt the server.
