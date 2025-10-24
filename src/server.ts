import express, { Request, Response } from 'express';
import path from 'path';
import { extractLocations } from './ai';
import { geocodePlace } from './geocode';
// minimal server: no authentication required

const app = express();
// simple request logger to help debug 405/route issues
app.use((req, _res, next) => {
  // eslint-disable-next-line no-console
  console.log(new Date().toISOString(), req.method, req.url);
  next();
});
const PORT = process.env.PORT || 3000;

// Accept JSON and urlencoded form bodies (so plain form POSTs work without JS)
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve static files from `public/`
// Serve built frontend if present (frontend/dist) otherwise fallback to public/
const frontendDist = path.resolve(process.cwd(), 'frontend', 'dist');
if (require('fs').existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('/', (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
} else {
  app.use(express.static(path.resolve(process.cwd(), 'public')));
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

async function handleLocationsText(text: any, res: Response) {
  if (!text || typeof text !== 'string') return res.status(400).json({ ok: false, error: 'missing_text' });
  const places = await extractLocations(text);
  const destinations: any[] = [];
  for (const p of places) {
    try {
      const geo = await geocodePlace(p.name);
      if (geo) {
        destinations.push({ name: p.name, country: geo.display_name?.split(',').pop()?.trim(), lat: geo.lat, lng: geo.lon, confidence: p.confidence ?? 0.5 });
      }
    } catch (err) {
      // ignore individual failures
    }
  }
  return res.json({ ok: true, destinations });
}

app.post('/api/locations', async (req: Request, res: Response) => {
  try {
    return await handleLocationsText(req.body?.text, res);
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error('locations error', err?.message || err);
    return res.status(500).json({ ok: false, error: 'server_error' });
  }
});

// Accept GET as well so classic form submissions or unexpected GETs don't produce 405
app.get('/api/locations', async (req: Request, res: Response) => {
  try {
    const text = req.query?.text;
    return await handleLocationsText(text, res);
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error('locations error (GET)', err?.message || err);
    return res.status(500).json({ ok: false, error: 'server_error' });
  }
});

// no authentication routes — keep the server minimal

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on port ${PORT}`);
});
