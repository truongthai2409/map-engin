'use client'

import React, { useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { redirect } from 'next/navigation'
import GoogleMapProvider from '@/components/maps/GoogleMapProvider'
import ReactGoogleMap from '@/components/maps/ReactGoogleMap'
import ReactDirectionsPanel from '@/components/maps/ReactDirectionsPanel'
import ReactPlacesSearchBox from '@/components/maps/ReactPlacesSearchBox'
import MapDebugInfo from '@/components/maps/MapDebugInfo'

export default function MapsPage() {
  const { data: session, status } = useSession()
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [showDirections, setShowDirections] = useState(false)
  const [showDrawRoute, setShowDrawRoute] = useState(false)
  const [routeInfo, setRouteInfo] = useState<any>(null)
  const [directionsResult, setDirectionsResult] = useState<google.maps.DirectionsResult | null>(null)

  // Tất cả hooks phải được gọi ở top level
  const handleMapLoad = useCallback((loadedMap: google.maps.Map) => {
    setMap(loadedMap)
  }, [])

  const handleRouteCalculated = useCallback((info: any) => {
    setRouteInfo(info)
  }, [])

  const handleDirectionsResult = useCallback((result: google.maps.DirectionsResult | null) => {
    setDirectionsResult(result)
    console.log('🗺️ Directions result received:', result)
  }, [])

  // Redirect nếu chưa đăng nhập
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    redirect('/auth/signin?callbackUrl=/maps')
  }

  const handlePlaceSearch = (place: google.maps.places.PlaceResult) => {
    console.log('🔍 Place selected:', place)
    if (map && place.geometry?.location) {
      const location = {
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      }
      map.setCenter(location)
      map.setZoom(15)

      // Add marker
      new google.maps.Marker({
        position: location,
        map: map,
        title: place.name || place.formatted_address,
        animation: google.maps.Animation.DROP,
      })
    }
  }

  return (
    <GoogleMapProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-4">
                <h1 className="text-2xl font-bold text-gray-900">Google Maps</h1>
                <div className="hidden sm:block text-sm text-gray-500">
                  Xin chào, {session?.user?.name}
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => {
                    setShowDirections(!showDirections)
                    if (showDrawRoute) setShowDrawRoute(false)
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    showDirections
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {showDirections ? 'Ẩn chỉ đường' : 'Chỉ đường'}
                </button>

                <button
                  onClick={() => {
                    setShowDrawRoute(!showDrawRoute)
                    if (showDirections) setShowDirections(false)
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    showDrawRoute
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {showDrawRoute ? 'Ẩn vẽ đường' : 'Vẽ đường'}
                </button>
                
                <a
                  href="/dashboard"
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Dashboard
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex h-[calc(100vh-4rem)]">
        {/* Sidebar */}
        <div className={`${showDirections || showDrawRoute ? 'w-96' : 'w-80'} bg-white border-r flex-shrink-0 overflow-hidden`}>
          <div className="h-full flex flex-col">
            {/* Search Box */}
            <div className="p-4 border-b">
              <ReactPlacesSearchBox
                placeholder="Tìm kiếm địa điểm, quán ăn, khách sạn..."
                onPlaceSelect={handlePlaceSearch}
                className="w-full"
              />
            </div>

            {/* Directions Panel, Route Drawing, or Quick Actions */}
            <div className="flex-1 overflow-y-auto">
              {showDirections ? (
                <ReactDirectionsPanel
                  onRouteCalculated={handleRouteCalculated}
                  onDirectionsResult={handleDirectionsResult}
                  className="m-4"
                />
              ) : showDrawRoute ? (
                <div className="p-4">
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
                    <h3 className="text-lg font-semibold text-purple-900 mb-2">🎨 Vẽ đường đi tùy chỉnh</h3>
                    <p className="text-purple-700 text-sm">
                      Bật chế độ vẽ đường trong bản đồ để tạo tuyến đường tùy chỉnh. 
                      Click trên bản đồ để thêm các điểm.
                    </p>
                  </div>
                  <div className="text-sm text-gray-600 space-y-2">
                    <p>• Click "Bắt đầu vẽ" trong bản đồ</p>
                    <p>• Click trên bản đồ để thêm điểm</p>
                    <p>• Chọn màu cho từng đường</p>
                    <p>• Click "Hoàn thành" để lưu đường</p>
                  </div>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {/* Quick Actions */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Tìm kiếm nhanh</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { icon: '🏨', label: 'Khách sạn', query: 'khách sạn' },
                        { icon: '🍜', label: 'Quán ăn', query: 'nhà hàng' },
                        { icon: '⛽', label: 'Trạm xăng', query: 'trạm xăng' },
                        { icon: '🏥', label: 'Bệnh viện', query: 'bệnh viện' },
                        { icon: '🏪', label: 'Cửa hàng', query: 'cửa hàng' },
                        { icon: '🅿️', label: 'Bãi đỗ xe', query: 'bãi đỗ xe' },
                      ].map((item) => (
                        <button
                          key={item.label}
                          onClick={() => {
                            // Trigger search for this category
                            if (map) {
                              // This would use Places Nearby Search
                              console.log('Search for:', item.query)
                            }
                          }}
                          className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left"
                        >
                          <div className="text-lg mb-1">{item.icon}</div>
                          <div className="text-sm font-medium text-gray-900">{item.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recent Searches */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Tìm kiếm gần đây</h3>
                    <div className="text-sm text-gray-500">
                      Chưa có lịch sử tìm kiếm
                    </div>
                  </div>

                  {/* Map Info */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Thông tin bản đồ</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Trạng thái:</span>
                        <span className="text-green-600 font-medium">
                          {map ? 'Đã tải' : 'Đang tải...'}
                        </span>
                      </div>
                      
                      {routeInfo && (
                        <>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Khoảng cách:</span>
                            <span className="font-medium">{routeInfo.distance}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Thời gian:</span>
                            <span className="font-medium">{routeInfo.duration}</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
            <ReactGoogleMap
              onMapLoad={handleMapLoad}
              directionsResult={directionsResult}
              showRouteDrawer={showDrawRoute}
              className="w-full h-full"
            />

          {/* Route Info Overlay */}
          {routeInfo && (
            <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg max-w-sm">
              <h4 className="font-semibold text-gray-900 mb-2">Thông tin tuyến đường</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Khoảng cách:</span>
                  <div className="font-medium">{routeInfo.distance}</div>
                </div>
                <div>
                  <span className="text-gray-600">Thời gian:</span>
                  <div className="font-medium">{routeInfo.duration}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
        {/* Debug Components */}
        {process.env.NODE_ENV === 'development' && <MapDebugInfo />}
      </div>
    </GoogleMapProvider>
  )
}
