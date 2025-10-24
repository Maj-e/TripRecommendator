import React, { useState } from 'react'

export default function App() {
  const [text, setText] = useState('')
  const [destinations, setDestinations] = useState<any[]>([])
  const [status, setStatus] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return setStatus('Please enter some text')
    setStatus('Searching...')
    try {
      const res = await fetch('/api/locations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
      if (!res.ok) return setStatus('Server error: ' + res.status)
      const body = await res.json()
      setDestinations(body.destinations || [])
      setStatus('Done')
    } catch (err) {
      setStatus('Network error')
    }
  }

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">TripRecommendator</h1>
      <form onSubmit={submit} className="mb-4">
        <textarea value={text} onChange={e => setText(e.target.value)} className="w-full p-2 border rounded" rows={4} placeholder="e.g. beaches and nightlife near Lisbon and Malaga" />
        <div className="mt-2 flex gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded">Find destinations</button>
          <div className="text-sm text-gray-600 self-center">{status}</div>
        </div>
      </form>

      <section>
        <h2 className="text-lg font-semibold mb-2">Results</h2>
        <div id="results" className="bg-white rounded shadow-sm overflow-hidden">
          {destinations.map((d, i) => (
            <div key={i} className="p-2 border-b">{d.name} {d.country ? `- ${d.country}` : ''}</div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <div id="map" style={{ height: 360 }} aria-label="Map of suggested destinations" />
      </section>
    </div>
  )
}
