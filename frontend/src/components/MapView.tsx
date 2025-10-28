import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Props = {
  destinations: { name: string; lat: number; lng: number; display_name?: string }[]
}

export default function MapView({ destinations }: Props) {
  const mapRef = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!containerRef.current) return
    if (!mapRef.current) {
      mapRef.current = L.map(containerRef.current, {
        center: [20, 0],
        zoom: 2,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapRef.current)
    }

    // remove existing markers
    const layerGroup = L.layerGroup()
    destinations.forEach((d) => {
      const marker = L.marker([d.lat, d.lng])
      marker.bindPopup(`<b>${d.name}</b><br/>${d.display_name ?? ''}`)
      layerGroup.addLayer(marker)
    })

    layerGroup.addTo(mapRef.current)

    if (destinations.length > 0) {
      const bounds = L.latLngBounds(destinations.map((d) => [d.lat, d.lng] as [number, number]))
      mapRef.current.fitBounds(bounds.pad(0.5))
    }

    // cleanup: remove markers when destinations change
    return () => {
      if (mapRef.current) {
        mapRef.current.eachLayer((layer) => {
          // remove only markers and layerGroup
          if ((layer as any).getLatLng) {
            mapRef.current!.removeLayer(layer)
          }
        })
      }
    }
  }, [destinations])

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
}
