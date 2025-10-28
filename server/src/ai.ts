export type ExtractedPlace = { name: string; note?: string; confidence?: number };

export async function extractLocations(text: string): Promise<ExtractedPlace[]> {
  // naive fallback: pick capitalized words
  const candidates = Array.from(new Set(Array.from(text.matchAll(/\b([A-ZÀ-ÖØ-Ý][a-zà-öø-ÿ]+(?:\s+[A-ZÀ-ÖØ-Ý][a-zà-öø-ÿ]+)*)\b/g)).map(m => m[1])));
  return candidates.map(name => ({ name, confidence: 0.5 }));
}
