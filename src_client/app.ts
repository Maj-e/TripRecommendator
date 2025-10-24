// app.ts - frontend TypeScript (vanilla) that posts free-text to /api/locations and renders results on Leaflet map
declare const L: any; // Leaflet global from CDN

const form = document.getElementById('tripForm') as HTMLFormElement | null;
const textarea = document.getElementById('inputText') as HTMLTextAreaElement | null;
const results = document.getElementById('results') as HTMLDivElement | null;
const statusEl = document.getElementById('status') as HTMLDivElement | null;
const mapEl = document.getElementById('map') as HTMLDivElement | null;

let map: any = null;
let markers: any[] = [];

function setStatus(text: string) {
  if (statusEl) statusEl.textContent = text;
}

async function submitHandler(e: Event) {
  e.preventDefault();
  if (!textarea) return;
  const text = textarea.value.trim();
  if (!text) {
    setStatus('Please enter some text');
    return;
  }
  setStatus('Searching...');
  try {
    const res = await fetch('/api/locations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!res.ok) {
      setStatus('Error from server');
      return;
    }
    const body = await res.json();
    renderResults(body.destinations || []);
    setStatus('Done');
  } catch (err) {
    setStatus('Network error');
  }
}

function ensureMap() {
  if (!mapEl) return;
  if (map) return;
  map = L.map(mapEl).setView([20, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
  }).addTo(map);
}

function clearMarkers() {
  markers.forEach(m => map.removeLayer(m));
  markers = [];
}

function renderResults(items: any[]) {
  if (!results) return;
  results.innerHTML = '';
  ensureMap();
  clearMarkers();
  items.forEach((it, idx) => {
    const el = document.createElement('div');
    el.className = 'result-item p-2 border-b';
    el.innerHTML = `<strong>${escapeHtml(it.name)}</strong> ${it.country ? `- ${escapeHtml(it.country)}` : ''}`;
    el.tabIndex = 0;
    el.addEventListener('click', () => {
      if (it.lat && it.lng) map.setView([it.lat, it.lng], 10);
    });
    results.appendChild(el);

    if (it.lat && it.lng) {
      const marker = L.marker([it.lat, it.lng]).addTo(map).bindPopup(`${escapeHtml(it.name)}`);
      markers.push(marker);
    }
  });
}

function escapeHtml(s: string) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

if (form) form.addEventListener('submit', submitHandler);

// initialize map container size
window.addEventListener('load', () => {
  ensureMap();
});
