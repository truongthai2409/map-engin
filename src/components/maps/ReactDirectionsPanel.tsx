'use client'

import React, { useState, useCallback } from 'react'
import ReactPlacesSearchBox from './ReactPlacesSearchBox'
import { useGeolocation } from '@/hooks/useGoogleMaps'

interface ReactDirectionsPanelProps {
  onRouteCalculated?: (routeInfo: any) => void
  onDirectionsRequest?: (origin: string, destination: string, waypoints?: string[]) => void
  onDirectionsResult?: (result: google.maps.DirectionsResult | null) => void
  className?: string
}

export default function ReactDirectionsPanel({ 
  onRouteCalculated,
  onDirectionsRequest,
  onDirectionsResult,
  className = '' 
}: ReactDirectionsPanelProps) {
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [waypoints, setWaypoints] = useState<string[]>([])
  const [isCalculating, setIsCalculating] = useState(false)
  const [routeInfo, setRouteInfo] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const { location, isGetting, getCurrentLocation } = useGeolocation()

  // Set origin to current location when available
  React.useEffect(() => {
    if (location) {
      const locationString = `${location.lat}, ${location.lng}`
      setOrigin(locationString)
      console.log('📍 Current location set as origin:', locationString)
    }
  }, [location])

  const handleCalculateRoute = useCallback(async () => {
    if (!origin.trim() || !destination.trim()) {
      setError('Vui lòng nhập điểm xuất phát và điểm đến')
      return
    }

    setIsCalculating(true)
    setError(null)

    try {
      console.log('🚀 Calculating route:', { origin, destination, waypoints })

      // Use DirectionsService directly
      const directionsService = new google.maps.DirectionsService()
      
      const request: google.maps.DirectionsRequest = {
        origin,
        destination,
        waypoints: waypoints.filter(wp => wp.trim()).map(wp => ({
          location: wp,
          stopover: true,
        })),
        travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.METRIC,
        language: 'vi',
        region: 'vn',
        avoidHighways: false,
        avoidTolls: false,
      }

      directionsService.route(request, (result, status) => {
        console.log('📍 Directions response:', status, result)

        if (status === google.maps.DirectionsStatus.OK && result) {
          const route = result.routes[0]
          const leg = route.legs[0]
          
          const routeData = {
            distance: leg.distance?.text || 'N/A',
            duration: leg.duration?.text || 'N/A',
            start_address: leg.start_address,
            end_address: leg.end_address,
            steps: leg.steps?.length || 0,
            overview_polyline: route.overview_polyline,
            directionsResult: result, // Full result for DirectionsRenderer
          }

          setRouteInfo(routeData)
          setError(null)

          // Notify parent components
          if (onRouteCalculated) {
            onRouteCalculated(routeData)
          }
          if (onDirectionsRequest) {
            onDirectionsRequest(origin, destination, waypoints.filter(wp => wp.trim()))
          }
          if (onDirectionsResult) {
            onDirectionsResult(result)
          }

          console.log('✅ Route calculated successfully:', routeData)
        } else {
          const errorMessage = getDirectionsErrorMessage(status)
          console.error('❌ Directions failed:', status, errorMessage)
          setError(errorMessage)
          setRouteInfo(null)
          if (onDirectionsResult) {
            onDirectionsResult(null)
          }
        }

        setIsCalculating(false)
      })

    } catch (error: any) {
      console.error('❌ Error calculating route:', error)
      setError('Có lỗi xảy ra khi tính toán tuyến đường')
      setIsCalculating(false)
    }
  }, [origin, destination, waypoints, onRouteCalculated, onDirectionsRequest])

  const addWaypoint = useCallback(() => {
    setWaypoints(prev => [...prev, ''])
  }, [])

  const updateWaypoint = useCallback((index: number, value: string) => {
    setWaypoints(prev => {
      const newWaypoints = [...prev]
      newWaypoints[index] = value
      return newWaypoints
    })
  }, [])

  const removeWaypoint = useCallback((index: number) => {
    setWaypoints(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearRoute = useCallback(() => {
    setOrigin('')
    setDestination('')
    setWaypoints([])
    setRouteInfo(null)
    setError(null)
    if (onDirectionsResult) {
      onDirectionsResult(null)
    }
    console.log('🧹 Route cleared')
  }, [onDirectionsResult])

  const handleUseCurrentLocation = useCallback(() => {
    getCurrentLocation()
  }, [getCurrentLocation])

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
            <ReactPlacesSearchBox
              placeholder="Nhập điểm xuất phát..."
              value={origin}
              onChange={setOrigin}
              className="flex-1"
              onPlaceSelect={(place) => {
                if (place.formatted_address) {
                  setOrigin(place.formatted_address)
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
              <ReactPlacesSearchBox
                placeholder="Nhập điểm dừng..."
                value={waypoint}
                onChange={(value) => updateWaypoint(index, value)}
                className="flex-1"
                onPlaceSelect={(place) => {
                  if (place.formatted_address) {
                    updateWaypoint(index, place.formatted_address)
                  }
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
          onClick={addWaypoint}
          className="w-full py-2 px-4 border border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700 transition-colors"
        >
          + Thêm điểm dừng
        </button>

        {/* Destination */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Điểm đến
          </label>
          <ReactPlacesSearchBox
            placeholder="Nhập điểm đến..."
            value={destination}
            onChange={setDestination}
            onPlaceSelect={(place) => {
              if (place.formatted_address) {
                setDestination(place.formatted_address)
              }
            }}
          />
        </div>

        {/* Calculate Button */}
        <button
          onClick={handleCalculateRoute}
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
          {routeInfo.steps > 0 && (
            <div className="mt-2 text-sm text-green-700">
              {routeInfo.steps} bước chỉ đường
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Helper function to get user-friendly error messages
function getDirectionsErrorMessage(status: google.maps.DirectionsStatus): string {
  switch (status) {
    case google.maps.DirectionsStatus.NOT_FOUND:
      return 'Không tìm thấy địa điểm. Vui lòng kiểm tra lại địa chỉ.'
    case google.maps.DirectionsStatus.ZERO_RESULTS:
      return 'Không tìm thấy tuyến đường giữa các điểm đã chọn.'
    case google.maps.DirectionsStatus.MAX_WAYPOINTS_EXCEEDED:
      return 'Quá nhiều điểm dừng. Tối đa 23 điểm dừng.'
    case google.maps.DirectionsStatus.INVALID_REQUEST:
      return 'Yêu cầu không hợp lệ. Vui lòng kiểm tra lại thông tin.'
    case google.maps.DirectionsStatus.OVER_QUERY_LIMIT:
      return 'Đã vượt quá giới hạn truy vấn. Vui lòng thử lại sau.'
    case google.maps.DirectionsStatus.REQUEST_DENIED:
      return 'Yêu cầu bị từ chối. Kiểm tra API key và quyền truy cập.'
    case google.maps.DirectionsStatus.UNKNOWN_ERROR:
      return 'Lỗi không xác định. Vui lòng thử lại.'
    default:
      return 'Có lỗi xảy ra khi tính toán tuyến đường.'
  }
}
