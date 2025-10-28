import React, { useState } from 'react'

type Props = {
  onResult: (destinations: any[], advice?: string) => void
}

export default function InputForm({ onResult }: Props) {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const apiBase = import.meta.env.VITE_API_BASE ?? ''

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault()
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await fetch(apiBase + '/api/locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      onResult(data.destinations || [], data.advice)
    } catch (err: any) {
      console.error(err)
      alert('Request failed: ' + (err.message || err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Describe your trip or wishes:
        <br />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          style={{ width: '100%', marginTop: 8 }}
        />
      </label>
      <div style={{ marginTop: 8 }}>
        <button type="submit" disabled={loading}>
          {loading ? 'Thinking…' : 'Extract locations & geocode'}
        </button>
      </div>
    </form>
  )
}
