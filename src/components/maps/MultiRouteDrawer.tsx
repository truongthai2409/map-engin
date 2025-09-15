'use client'

import React, { useState, useCallback } from 'react'
import { Polyline, Marker } from '@react-google-maps/api'

interface Route {
  id: string
  name: string
  path: google.maps.LatLngLiteral[]
  color: string
  visible: boolean
}

interface MultiRouteDrawerProps {
  onRouteAdded?: (route: Route) => void
  onRouteRemoved?: (routeId: string) => void
  className?: string
}

export default function MultiRouteDrawer({
  onRouteAdded,
  onRouteRemoved,
  className = '',
}: MultiRouteDrawerProps) {
  const [routes, setRoutes] = useState<Route[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentPath, setCurrentPath] = useState<google.maps.LatLngLiteral[]>([])
  const [selectedColor, setSelectedColor] = useState('#FF0000')

  const colors = [
    '#FF0000', // Red
    '#00FF00', // Green  
    '#0000FF', // Blue
    '#FFFF00', // Yellow
    '#FF00FF', // Magenta
    '#00FFFF', // Cyan
    '#FFA500', // Orange
    '#800080', // Purple
  ]

  const startDrawing = useCallback(() => {
    setIsDrawing(true)
    setCurrentPath([])
    console.log('🎨 Started drawing route')
  }, [])

  const stopDrawing = useCallback(() => {
    if (currentPath.length >= 2) {
      const newRoute: Route = {
        id: `route-${Date.now()}`,
        name: `Route ${routes.length + 1}`,
        path: currentPath,
        color: selectedColor,
        visible: true,
      }
      
      setRoutes(prev => [...prev, newRoute])
      
      if (onRouteAdded) {
        onRouteAdded(newRoute)
      }
      
      console.log('✅ Route saved:', newRoute)
    }
    
    setIsDrawing(false)
    setCurrentPath([])
  }, [currentPath, selectedColor, routes.length, onRouteAdded])

  const cancelDrawing = useCallback(() => {
    setIsDrawing(false)
    setCurrentPath([])
    console.log('❌ Drawing cancelled')
  }, [])

  const addPoint = useCallback((event: google.maps.MapMouseEvent) => {
    if (isDrawing && event.latLng) {
      const newPoint = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      }
      setCurrentPath(prev => [...prev, newPoint])
      console.log('📍 Point added:', newPoint)
    }
  }, [isDrawing])

  const removeRoute = useCallback((routeId: string) => {
    setRoutes(prev => prev.filter(r => r.id !== routeId))
    if (onRouteRemoved) {
      onRouteRemoved(routeId)
    }
    console.log('🗑️ Route removed:', routeId)
  }, [onRouteRemoved])

  const toggleRouteVisibility = useCallback((routeId: string) => {
    setRoutes(prev => prev.map(route => 
      route.id === routeId 
        ? { ...route, visible: !route.visible }
        : route
    ))
  }, [])

  return (
    <div className={`bg-white rounded-lg shadow-lg p-4 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Vẽ đường đi</h3>
      
      {/* Drawing Controls */}
      <div className="space-y-4">
        {/* Color Picker */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Màu đường đi:
          </label>
          <div className="flex flex-wrap gap-2">
            {colors.map(color => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-8 h-8 rounded-full border-2 ${
                  selectedColor === color ? 'border-gray-900' : 'border-gray-300'
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
        </div>

        {/* Drawing Actions */}
        <div className="flex space-x-2">
          {!isDrawing ? (
            <button
              onClick={startDrawing}
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              🎨 Bắt đầu vẽ
            </button>
          ) : (
            <>
              <button
                onClick={stopDrawing}
                disabled={currentPath.length < 2}
                className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                ✅ Hoàn thành ({currentPath.length} điểm)
              </button>
              <button
                onClick={cancelDrawing}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                ❌ Hủy
              </button>
            </>
          )}
        </div>

        {/* Instructions */}
        {isDrawing && (
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-blue-800 text-sm">
              📍 Click trên bản đồ để thêm điểm. Cần ít nhất 2 điểm để tạo đường đi.
            </p>
          </div>
        )}
      </div>

      {/* Routes List */}
      {routes.length > 0 && (
        <div className="mt-6">
          <h4 className="text-md font-medium text-gray-900 mb-3">
            Các đường đi đã vẽ ({routes.length})
          </h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {routes.map(route => (
              <div
                key={route.id}
                className="flex items-center justify-between p-2 bg-gray-50 rounded border"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full border"
                    style={{ backgroundColor: route.color }}
                  />
                  <span className="text-sm font-medium">{route.name}</span>
                  <span className="text-xs text-gray-500">
                    ({route.path.length} điểm)
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleRouteVisibility(route.id)}
                    className={`text-xs px-2 py-1 rounded ${
                      route.visible
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {route.visible ? '👁️' : '🙈'}
                  </button>
                  <button
                    onClick={() => removeRoute(route.id)}
                    className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Render routes on map */}
      <>
        {/* Render saved routes */}
        {routes.map(route => route.visible && (
          <Polyline
            key={route.id}
            path={route.path}
            options={{
              strokeColor: route.color,
              strokeWeight: 4,
              strokeOpacity: 0.8,
              geodesic: true,
            }}
          />
        ))}
        
        {/* Render current drawing path */}
        {isDrawing && currentPath.length > 0 && (
          <>
            <Polyline
              path={currentPath}
              options={{
                strokeColor: selectedColor,
                strokeWeight: 4,
                strokeOpacity: 0.6,
                strokeStyle: 'dashed',
                geodesic: true,
              }}
            />
            {currentPath.map((point, index) => (
              <Marker
                key={index}
                position={point}
                icon={{
                  path: google.maps.SymbolPath.CIRCLE,
                  scale: 6,
                  fillColor: selectedColor,
                  fillOpacity: 1,
                  strokeColor: '#FFFFFF',
                  strokeWeight: 2,
                }}
                title={`Point ${index + 1}`}
              />
            ))}
          </>
        )}
      </>

      {/* Map click handler - cần được đăng ký từ parent component */}
      <div style={{ display: 'none' }} data-drawing={isDrawing} data-handler={addPoint} />
    </div>
  )
}
