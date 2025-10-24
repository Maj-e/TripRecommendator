// ai.ts - lightweight OpenAI wrapper with fallback extractor
// use global fetch available in Node 18+

export type ExtractedPlace = { name: string; note?: string; confidence?: number };

export async function extractLocations(text: string): Promise<ExtractedPlace[]> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    // Fallback naive extractor: pick capitalized words/clusters as place candidates
    const candidates = Array.from(new Set(Array.from(text.matchAll(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b/g)).map(m => m[1])));
    return candidates.map(name => ({ name, confidence: 0.5 }));
  }

  // Call OpenAI Chat Completions (gpt-3.5-turbo compatible)
  const system = `You extract travel destination names from user free-text. Respond with a JSON array of objects with fields: name, note (optional), confidence (0.0-1.0). Reply ONLY with JSON.`;
  const body = {
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: `Extract place names from the following text:\n\n${text}` }
    ],
    temperature: 0.0,
    max_tokens: 500
  };

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error('OpenAI error: ' + res.status + ' ' + txt);
  }

  const data = await res.json();
  const msg = data?.choices?.[0]?.message?.content || '';
  try {
    const parsed = JSON.parse(msg);
    if (Array.isArray(parsed)) return parsed.map((p: any) => ({ name: String(p.name), note: p.note, confidence: Number(p.confidence ?? 0.5) }));
  } catch (err) {
    // attempt to extract lines as fallback
    const lines = msg.split(/\n+/).map((l: string) => l.trim()).filter(Boolean);
    const out: ExtractedPlace[] = lines.map((l: string) => ({ name: l, confidence: 0.5 }));
    return out;
  }

  return [];
}
