'use client'

import React from 'react'
import { LoadScript } from '@react-google-maps/api'

// Libraries cần thiết cho Google Maps
const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ['places', 'geometry']

interface GoogleMapProviderProps {
  children: React.ReactNode
}

export default function GoogleMapProvider({ children }: GoogleMapProviderProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center h-64 bg-red-50 border border-red-200 rounded-lg">
        <div className="text-center p-4">
          <div className="text-red-500 text-lg mb-2">⚠️</div>
          <div className="text-red-700 font-medium">Google Maps API Key Missing</div>
          <div className="text-red-600 text-sm mt-1">
            Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to .env.local
          </div>
        </div>
      </div>
    )
  }

  return (
    <LoadScript
      googleMapsApiKey={apiKey}
      libraries={libraries}
      language="vi"
      region="VN"
      loadingElement={
        <div className="flex items-center justify-center h-64 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="text-center p-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <div className="text-gray-600 text-sm">Đang tải Google Maps...</div>
          </div>
        </div>
      }
      onLoad={() => {
        console.log('✅ Google Maps API loaded successfully with @react-google-maps/api')
      }}
      onError={(error) => {
        console.error('❌ Failed to load Google Maps API:', error)
      }}
    >
      {children}
    </LoadScript>
  )
}
