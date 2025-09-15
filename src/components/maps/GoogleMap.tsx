'use client'

import { useRef, useEffect, useState } from 'react'
import { useGoogleMaps } from '@/hooks/useGoogleMaps'

interface GoogleMapProps {
  className?: string
  onMapLoad?: (map: google.maps.Map) => void
  center?: { lat: number; lng: number }
  zoom?: number
}

export default function GoogleMap({ 
  className = 'w-full h-full', 
  onMapLoad,
  center,
  zoom = 13 
}: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapElement, setMapElement] = useState<HTMLDivElement | null>(null)
  const { map, isLoaded, error } = useGoogleMaps(mapElement)
  
  // Set map element when ref is ready
  useEffect(() => {
    if (mapRef.current) {
      console.log('📍 Map container element is ready:', mapRef.current)
      setMapElement(mapRef.current)
    }
  }, [])

  // Notify parent when map is loaded
  useEffect(() => {
    if (map && isLoaded && onMapLoad) {
      onMapLoad(map)
    }
  }, [map, isLoaded, onMapLoad])

  // Update map center and zoom when props change
  useEffect(() => {
    if (map && center) {
      map.setCenter(center)
      map.setZoom(zoom)
    }
  }, [map, center, zoom])

  if (error) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 rounded-lg border`}>
        <div className="text-center p-8">
          <div className="text-red-500 text-lg mb-2">⚠️</div>
          <div className="text-gray-600 text-sm">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-3 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            Thử lại
          </button>
        </div>
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 rounded-lg border`}>
        <div className="text-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <div className="text-gray-600 text-sm">Đang tải bản đồ...</div>
        </div>
      </div>
    )
  }

  return (
    <div className={className}>
      <div ref={mapRef} className="w-full h-full rounded-lg" />
    </div>
  )
}
