import React, { useState } from 'react'import React, { useState } from 'react'

import InputForm from './components/InputForm'

import MapView from './components/MapView'export default function App() {

  const [text, setText] = useState('')

export type Destination = {  const [destinations, setDestinations] = useState<any[]>([])

  name: string  const [status, setStatus] = useState('')

  lat: number

  lng: number  async function submit(e: React.FormEvent) {

  display_name?: string    e.preventDefault()

}    if (!text.trim()) return setStatus('Please enter some text')

    setStatus('Searching...')

export default function App() {    try {

  const [destinations, setDestinations] = useState<Destination[]>([])      const res = await fetch('/api/locations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })

  const [advice, setAdvice] = useState<string | null>(null)      if (!res.ok) return setStatus('Server error: ' + res.status)

      const body = await res.json()

  return (      setDestinations(body.destinations || [])

    <div style={{ padding: 16, maxWidth: 1000, margin: '0 auto' }}>      setStatus('Done')

      <h1>Trip Recommendator</h1>    } catch (err) {

      <InputForm      setStatus('Network error')

        onResult={(dests, adv) => {    }

          setDestinations(dests)  }

          setAdvice(adv ?? null)

        }}  return (

      />    <div className="p-4 max-w-3xl mx-auto">

      <h1 className="text-2xl font-bold mb-4">TripRecommendator</h1>

      <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>      <form onSubmit={submit} className="mb-4">

        <div style={{ flex: 1 }}>        <textarea value={text} onChange={e => setText(e.target.value)} className="w-full p-2 border rounded" rows={4} placeholder="e.g. beaches and nightlife near Lisbon and Malaga" />

          <h3>Advice</h3>        <div className="mt-2 flex gap-2">

          <div style={{ whiteSpace: 'pre-wrap' }}>{advice}</div>          <button className="px-4 py-2 bg-blue-600 text-white rounded">Find destinations</button>

        </div>          <div className="text-sm text-gray-600 self-center">{status}</div>

        <div style={{ flex: 2, minHeight: 400 }}>        </div>

          <MapView destinations={destinations} />      </form>

        </div>

      </div>      <section>

    </div>        <h2 className="text-lg font-semibold mb-2">Results</h2>

  )        <div id="results" className="bg-white rounded shadow-sm overflow-hidden">

}          {destinations.map((d, i) => (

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
