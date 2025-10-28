export type GeocodeResult = { name: string; lat: number; lon: number; display_name?: string };

export async function geocodePlace(q: string): Promise<GeocodeResult | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`;
  const res = await fetch(url, { headers: { 'User-Agent': 'TripRecommendator/1.0 (example)' } });
  if (!res.ok) return null;
  const json = await res.json().catch(() => []);
  if (!Array.isArray(json) || json.length === 0) return null;
  const it = json[0];
  return { name: q, lat: Number(it.lat), lon: Number(it.lon), display_name: it.display_name };
}
