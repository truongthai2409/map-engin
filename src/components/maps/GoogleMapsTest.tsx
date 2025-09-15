'use client'

import { useEffect, useState } from 'react'

export default function GoogleMapsTest() {
  const [status, setStatus] = useState('Checking...')
  const [details, setDetails] = useState<any>({})

  useEffect(() => {
    const checkGoogleMaps = () => {
      console.log('🧪 Starting Google Maps test...')
      
      // Check API key
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
      console.log('🔑 API Key check:', apiKey ? `Found (${apiKey.length} chars)` : 'Missing')
      
      setDetails((prev: any) => ({
        ...prev,
        apiKey: apiKey ? `Found (${apiKey.length} chars)` : 'Missing',
        apiKeyValue: apiKey ? apiKey.substring(0, 10) + '...' : 'N/A'
      }))

      if (!apiKey) {
        setStatus('❌ API Key Missing')
        return
      }

      // Test loading Google Maps script manually
      const testScript = () => {
        const script = document.createElement('script')
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&callback=initMap`
        script.async = true
        script.defer = true
        
        // Define callback
        ;(window as any).initMap = () => {
          console.log('✅ Google Maps script loaded successfully!')
          setStatus('✅ Google Maps API Working')
          setDetails((prev: any) => ({
            ...prev,
            scriptLoaded: true,
            googleObject: typeof (window as any).google,
            mapsObject: typeof (window as any).google?.maps
          }))
        }

        script.onerror = (error) => {
          console.error('❌ Google Maps script failed to load:', error)
          setStatus('❌ Script Load Failed')
          setDetails(prev => ({
            ...prev,
            scriptLoaded: false,
            error: 'Script failed to load'
          }))
        }

        document.head.appendChild(script)
        setStatus('⏳ Loading Google Maps Script...')
      }

      testScript()
    }

    checkGoogleMaps()
  }, [])

  return (
    <div className="fixed top-4 left-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50 max-w-md">
      <h3 className="font-semibold text-gray-900 mb-3">🧪 Google Maps Test</h3>
      
      <div className="space-y-2 text-sm">
        <div>
          <strong>Status:</strong> {status}
        </div>
        
        {Object.entries(details).map(([key, value]) => (
          <div key={key} className="grid grid-cols-2 gap-2">
            <span className="text-gray-600 capitalize">{key}:</span>
            <span className="font-mono text-xs">{String(value)}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <button
          onClick={() => {
            console.log('🔄 Reloading page...')
            window.location.reload()
          }}
          className="w-full px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
        >
          Reload Page
        </button>
        
        <button
          onClick={() => {
            const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
            const testUrl = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
            console.log('🌐 Opening test URL:', testUrl)
            window.open(testUrl, '_blank')
          }}
          className="w-full px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
        >
          Test API Key Direct
        </button>
      </div>
    </div>
  )
}
