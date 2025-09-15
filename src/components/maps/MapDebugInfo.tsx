'use client'

import { useState } from 'react'

export default function MapDebugInfo() {
  const [isOpen, setIsOpen] = useState(false)

  const debugInfo = {
    clientApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? 'Configured' : 'Missing',
    apiKeyLength: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.length || 0,
    timestamp: new Date().toISOString(),
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'Server',
    url: typeof window !== 'undefined' ? window.location.href : 'Server',
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-gray-800 text-white p-2 rounded-full z-50 hover:bg-gray-700 transition-colors"
        title="Debug Info"
      >
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50 max-w-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">Debug Info</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-gray-500 hover:text-gray-700"
        >
          ✕
        </button>
      </div>
      
      <div className="space-y-2 text-xs">
        <div className="grid grid-cols-3 gap-2">
          <span className="text-gray-600">Client API Key:</span>
          <span className={`col-span-2 font-mono ${debugInfo.clientApiKey === 'Configured' ? 'text-green-600' : 'text-red-600'}`}>
            {debugInfo.clientApiKey}
          </span>
        </div>
        
        {debugInfo.apiKeyLength > 0 && (
          <div className="grid grid-cols-3 gap-2">
            <span className="text-gray-600">Key Length:</span>
            <span className="col-span-2 font-mono text-gray-900">
              {debugInfo.apiKeyLength} chars
            </span>
          </div>
        )}
        
        <div className="grid grid-cols-3 gap-2">
          <span className="text-gray-600">Time:</span>
          <span className="col-span-2 font-mono text-gray-900 text-xs">
            {new Date().toLocaleTimeString()}
          </span>
        </div>
        
        <div className="pt-2 border-t">
          <div className="text-gray-600 mb-1">Quick Tests:</div>
          
          <button
            onClick={() => {
              console.log('🧪 Testing directions API...')
              fetch('/api/maps/directions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  origin: 'Hanoi, Vietnam',
                  destination: 'Ho Chi Minh City, Vietnam'
                })
              })
              .then(res => res.json())
              .then(data => {
                console.log('✅ API Test Result:', data)
                alert('Check console for API test result')
              })
              .catch(err => {
                console.error('❌ API Test Error:', err)
                alert('API test failed - check console')
              })
            }}
            className="w-full mb-2 px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
          >
            Test Directions API
          </button>
          
          <button
            onClick={() => {
              if (typeof window !== 'undefined') {
                const testUrl = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places&callback=console.log`
                console.log('🧪 Test Google Maps JS API URL:', testUrl)
                window.open(testUrl, '_blank')
              }
            }}
            className="w-full px-2 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
          >
            Test Maps JS API
          </button>
        </div>
        
        <div className="pt-2 border-t text-xs text-gray-500">
          <div>Check console for detailed logs</div>
          <div>Open DevTools → Console</div>
        </div>
      </div>
    </div>
  )
}
