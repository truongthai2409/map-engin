'use client'

import React, { useState, useCallback, useRef } from 'react'
import { GoogleMap, Marker, DirectionsRenderer, DirectionsService } from '@react-google-maps/api'
import MultiRouteDrawer from './MultiRouteDrawer'

const mapContainerStyle = {
  width: '100%',
  height: '100%',
}

const defaultCenter = {
  lat: 21.0285,
  lng: 105.8542, // Hà Nội
}

const mapOptions = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: true,
  mapTypeControl: true,
  fullscreenControl: true,
  gestureHandling: 'greedy',
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'on' }],
    },
  ],
}

interface ReactGoogleMapProps {
  className?: string
  onMapLoad?: (map: google.maps.Map) => void
  center?: google.maps.LatLngLiteral
  zoom?: number
  directionsResult?: google.maps.DirectionsResult | null
  onDirectionsChange?: (result: google.maps.DirectionsResult | null) => void
  showRouteDrawer?: boolean
}

export default function ReactGoogleMap({
  className = '',
  onMapLoad,
  center = defaultCenter,
  zoom = 13,
  directionsResult,
  onDirectionsChange,
  showRouteDrawer = false,
}: ReactGoogleMapProps) {
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [localDirectionsResponse, setLocalDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null)
  const [markers, setMarkers] = useState<google.maps.LatLngLiteral[]>([])
  const [isDrawingMode, setIsDrawingMode] = useState(false)

  const directionsServiceRef = useRef<google.maps.DirectionsService>()
  const multiRouteDrawerRef = useRef<any>(null)

  // Use external directionsResult if provided, otherwise use local state
  const activeDirectionsResult = directionsResult || localDirectionsResponse

  const onLoad = useCallback((map: google.maps.Map) => {
    console.log('🗺️ Google Map loaded:', map)
    setMap(map)
    
    // Tạo DirectionsService
    directionsServiceRef.current = new google.maps.DirectionsService()
    console.log('🧭 DirectionsService created')
    
    // Notify parent
    if (onMapLoad) {
      onMapLoad(map)
    }
  }, [onMapLoad])

  const onUnmount = useCallback(() => {
    console.log('🗺️ Google Map unmounted')
    setMap(null)
    directionsServiceRef.current = undefined
  }, [])

  // Handle map click to add markers or drawing points
  const onMapClick = useCallback((event: google.maps.MapMouseEvent) => {
    if (event.latLng) {
      // Check if MultiRouteDrawer is in drawing mode
      const drawerElement = document.querySelector('[data-drawing="true"]')
      if (drawerElement && showRouteDrawer) {
        // Let MultiRouteDrawer handle the click
        const handler = (drawerElement as any).dataset.handler
        if (handler) {
          // This is a workaround - in real implementation, MultiRouteDrawer should handle this
          console.log('📍 Drawing mode click:', event.latLng.lat(), event.latLng.lng())
        }
        return
      }

      // Normal marker mode
      const newMarker = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      }
      setMarkers(prev => [...prev, newMarker])
      console.log('📍 Marker added:', newMarker)
    }
  }, [showRouteDrawer])

  // Calculate directions
  const calculateRoute = useCallback((origin: string, destination: string, waypoints?: string[]) => {
    if (!directionsServiceRef.current) {
      console.error('DirectionsService not available')
      return
    }

    const request: google.maps.DirectionsRequest = {
      origin,
      destination,
      waypoints: waypoints?.map(wp => ({
        location: wp,
        stopover: true,
      })),
      travelMode: google.maps.TravelMode.DRIVING,
      unitSystem: google.maps.UnitSystem.METRIC,
      language: 'vi',
      region: 'vn',
    }

    console.log('🚀 Calculating route:', request)

    directionsServiceRef.current.route(request, (result, status) => {
      console.log('📍 Directions result:', status, result)
      
      if (status === google.maps.DirectionsStatus.OK && result) {
        setLocalDirectionsResponse(result)
        
        // Notify parent component if callback provided
        if (onDirectionsChange) {
          onDirectionsChange(result)
        }
        
        // Log route info
        if (result.routes[0]?.legs[0]) {
          const leg = result.routes[0].legs[0]
          console.log('✅ Route calculated:', {
            distance: leg.distance?.text,
            duration: leg.duration?.text,
            start: leg.start_address,
            end: leg.end_address,
          })
        }
      } else {
        console.error('❌ Directions request failed:', status)
        setLocalDirectionsResponse(null)
        if (onDirectionsChange) {
          onDirectionsChange(null)
        }
      }
    })
  }, [])

  // Clear directions
  const clearDirections = useCallback(() => {
    setLocalDirectionsResponse(null)
    if (onDirectionsChange) {
      onDirectionsChange(null)
    }
    console.log('🧹 Directions cleared')
  }, [onDirectionsChange])

  // Clear markers
  const clearMarkers = useCallback(() => {
    setMarkers([])
    console.log('🧹 Markers cleared')
  }, [])

  // Expose functions to parent via ref
  React.useImperativeHandle(onMapLoad, () => ({
    calculateRoute,
    clearDirections,
    clearMarkers,
    map,
  }), [calculateRoute, clearDirections, clearMarkers, map])

  return (
    <div className={`relative ${className}`}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={center}
        zoom={zoom}
        options={mapOptions}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={onMapClick}
      >
        {/* Render custom markers */}
        {markers.map((marker, index) => (
          <Marker
            key={index}
            position={marker}
            title={`Marker ${index + 1}`}
            animation={google.maps.Animation.DROP}
          />
        ))}

        {/* Render directions */}
        {activeDirectionsResult && (
          <DirectionsRenderer
            directions={activeDirectionsResult}
            options={{
              suppressMarkers: false,
              draggable: true,
              preserveViewport: false,
              polylineOptions: {
                strokeColor: '#4285F4',
                strokeWeight: 5,
                strokeOpacity: 0.8,
              },
            }}
            onDirectionsChanged={() => {
              console.log('📍 Directions changed (user dragged)')
            }}
          />
        )}

        {/* MultiRouteDrawer component */}
        {showRouteDrawer && <MultiRouteDrawer />}
      </GoogleMap>

      {/* Map Controls Overlay */}
      <div className="absolute top-4 right-4 space-y-2">
        <button
          onClick={() => map?.setCenter(defaultCenter)}
          className="bg-white p-2 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
          title="Về Hà Nội"
        >
          <svg className="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </button>
        
        <button
          onClick={() => map?.setCenter({ lat: 10.8231, lng: 106.6297 })}
          className="bg-white p-2 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
          title="Về TP.HCM"
        >
          <svg className="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        </button>

        {activeDirectionsResult && (
          <button
            onClick={clearDirections}
            className="bg-red-500 text-white p-2 rounded-lg shadow-lg hover:bg-red-600 transition-colors"
            title="Xóa tuyến đường"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}

        {markers.length > 0 && (
          <button
            onClick={clearMarkers}
            className="bg-orange-500 text-white p-2 rounded-lg shadow-lg hover:bg-orange-600 transition-colors"
            title="Xóa markers"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        )}
      </div>

      {/* Status Display */}
      {process.env.NODE_ENV === 'development' && (
        <div className="absolute bottom-4 left-4 bg-white p-2 rounded shadow text-xs">
          <div>Map loaded: {map ? '✅' : '❌'}</div>
          <div>Markers: {markers.length}</div>
          <div>Directions: {activeDirectionsResult ? '✅' : '❌'}</div>
        </div>
      )}
    </div>
  )
}
