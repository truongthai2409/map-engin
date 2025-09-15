'use client'

import React from 'react'
import { Polyline, Marker } from '@react-google-maps/api'

interface CustomRouteProps {
  path: google.maps.LatLngLiteral[]
  strokeColor?: string
  strokeWeight?: number
  strokeOpacity?: number
  showMarkers?: boolean
  markerIcon?: string
  onPathChange?: (path: google.maps.LatLngLiteral[]) => void
}

export default function CustomRoute({
  path,
  strokeColor = '#FF0000',
  strokeWeight = 4,
  strokeOpacity = 0.8,
  showMarkers = true,
  markerIcon,
  onPathChange,
}: CustomRouteProps) {
  
  const handleMarkerDrag = (index: number, event: google.maps.MapMouseEvent) => {
    if (event.latLng && onPathChange) {
      const newPath = [...path]
      newPath[index] = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      }
      onPathChange(newPath)
    }
  }

  if (path.length === 0) return null

  return (
    <>
      {/* Draw polyline for the route */}
      <Polyline
        path={path}
        options={{
          strokeColor,
          strokeWeight,
          strokeOpacity,
          geodesic: true,
          editable: false,
          draggable: false,
        }}
      />

      {/* Show markers at waypoints if enabled */}
      {showMarkers && path.map((point, index) => (
        <Marker
          key={index}
          position={point}
          draggable={onPathChange !== undefined}
          onDragEnd={(event) => handleMarkerDrag(index, event)}
          icon={markerIcon || {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 6,
            fillColor: strokeColor,
            fillOpacity: 1,
            strokeColor: '#FFFFFF',
            strokeWeight: 2,
          }}
          title={`Waypoint ${index + 1}`}
        />
      ))}
    </>
  )
}
