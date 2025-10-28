import express, { Request, Response } from 'express';
import path from 'path';
import { extractLocations } from './ai';
import { geocodePlace } from './geocode';

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

app.post('/api/locations', async (req: Request, res: Response) => {
  const text = req.body?.text;
  if (!text || typeof text !== 'string') return res.status(400).json({ ok: false, error: 'missing_text' });
  try {
    const places = await extractLocations(text);
    const destinations = [] as any[];
    for (const p of places) {
      try {
        const geo = await geocodePlace(p.name);
        if (geo) destinations.push({ name: p.name, lat: geo.lat, lng: geo.lon, country: geo.display_name, confidence: p.confidence ?? 0.5 });
      } catch (e) {
        // ignore
      }
    }
    return res.json({ ok: true, advice: 'Suggestions based on your text', destinations });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: 'server_error' });
  }
});

// serve frontend in production
const frontendDist = path.resolve(process.cwd(), '..', 'frontend', 'dist');
if (require('fs').existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('/', (_req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
