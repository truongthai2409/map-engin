'use client'

import React from 'react'
import { useGoogleDirections, useGeolocation } from '@/hooks/useGoogleMaps'
import PlacesSearchBox from './PlacesSearchBox'

interface DirectionsPanelProps {
  map?: google.maps.Map | null
  onRouteCalculated?: (routeInfo: any) => void
  className?: string
}

export default function DirectionsPanel({ 
  map, 
  onRouteCalculated, 
  className = '' 
}: DirectionsPanelProps) {
  const {
    origin,
    setOrigin,
    destination,
    setDestination,
    waypoints,
    addWaypoint,
    removeWaypoint,
    routeInfo,
    isCalculating,
    error,
    calculateRoute,
    clearRoute,
  } = useGoogleDirections()

  const { location, isGetting, getCurrentLocation } = useGeolocation()

  // Notify parent when route is calculated
  React.useEffect(() => {
    if (routeInfo && onRouteCalculated) {
      onRouteCalculated(routeInfo)
    }
  }, [routeInfo, onRouteCalculated])

  const handleUseCurrentLocation = () => {
    getCurrentLocation()
  }

  // Set origin to current location when available
  React.useEffect(() => {
    if (location) {
      setOrigin(`${location.lat}, ${location.lng}`)
    }
  }, [location, setOrigin])

  const handleAddWaypoint = () => {
    addWaypoint('')
  }

  const handleWaypointChange = (index: number, value: string) => {
    const newWaypoints = [...waypoints]
    newWaypoints[index] = value
    // Update waypoints array manually since we don't have setter for individual waypoint
    removeWaypoint(index)
    setTimeout(() => {
      waypoints.splice(index, 0, value)
    }, 0)
  }

  return (
    <div className={`bg-white rounded-lg shadow-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Chỉ đường</h2>
        {routeInfo && (
          <button
            onClick={clearRoute}
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            Xóa tuyến đường
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Origin */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Điểm xuất phát
          </label>
          <div className="flex space-x-2">
            <PlacesSearchBox
              placeholder="Nhập điểm xuất phát..."
              value={origin}
              onChange={setOrigin}
              className="flex-1"
              onPlaceSelect={(place) => {
                setOrigin(place.formatted_address)
                if (map) {
                  map.setCenter(place.geometry.location)
                }
              }}
            />
            <button
              onClick={handleUseCurrentLocation}
              disabled={isGetting}
              className="px-3 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Sử dụng vị trí hiện tại"
            >
              {isGetting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Waypoints */}
        {waypoints.map((waypoint, index) => (
          <div key={index}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Điểm dừng {index + 1}
            </label>
            <div className="flex space-x-2">
              <PlacesSearchBox
                placeholder="Nhập điểm dừng..."
                value={waypoint}
                onChange={(value) => handleWaypointChange(index, value)}
                className="flex-1"
                onPlaceSelect={(place) => {
                  handleWaypointChange(index, place.formatted_address)
                }}
              />
              <button
                onClick={() => removeWaypoint(index)}
                className="px-3 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                title="Xóa điểm dừng"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}

        {/* Add Waypoint Button */}
        <button
          onClick={handleAddWaypoint}
          className="w-full py-2 px-4 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
        >
          + Thêm điểm dừng
        </button>

        {/* Destination */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Điểm đến
          </label>
          <PlacesSearchBox
            placeholder="Nhập điểm đến..."
            value={destination}
            onChange={setDestination}
            onPlaceSelect={(place) => {
              setDestination(place.formatted_address)
              if (map) {
                map.setCenter(place.geometry.location)
              }
            }}
          />
        </div>

        {/* Calculate Button */}
        <button
          onClick={() => calculateRoute(origin, destination, waypoints)}
          disabled={!origin || !destination || isCalculating}
          className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {isCalculating ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Đang tính toán...</span>
            </div>
          ) : (
            'Tìm đường đi'
          )}
        </button>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-red-700 text-sm">{error}</span>
          </div>
        </div>
      )}

      {/* Route Info */}
      {routeInfo && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-medium text-green-900 mb-3">Thông tin tuyến đường</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-green-700 font-medium">Khoảng cách:</span>
              <div className="text-green-900">{routeInfo.distance}</div>
            </div>
            <div>
              <span className="text-green-700 font-medium">Thời gian:</span>
              <div className="text-green-900">{routeInfo.duration}</div>
            </div>
          </div>
        </div>
      )}

      {/* Directions Steps */}
      <div id="directions-panel" className="mt-4 max-h-64 overflow-y-auto"></div>
    </div>
  )
}
