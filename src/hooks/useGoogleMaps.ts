import { useState, useEffect, useCallback, useRef } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import { useDebounce } from 'use-debounce'
import { mapsApi } from '@/services/maps/maps.service'
import { MapLocation, MapState, RouteInfo } from '@/types'
// import { mapsApi } from '@/lib/axios'



// Hook chính cho Google Maps
export const useGoogleMaps = (mapElement: HTMLDivElement | null) => {
  const [mapState, setMapState] = useState<MapState>({
    map: null,
    directionsService: null,
    directionsRenderer: null,
    isLoaded: false,
    error: null,
  })

  const loader = useRef<Loader | null>(null)

  useEffect(() => {
    if (!mapElement) return

    const initializeMap = async () => {
      try {
        // Kiểm tra API key (client-side cần NEXT_PUBLIC_)
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
        if (!apiKey) {
          throw new Error('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY chưa được cấu hình trong .env.local')
        }

        console.log('🗺️ Initializing Google Maps...')
        console.log('🔑 Using API key:', apiKey.substring(0, 10) + '...')

        // Tạo loader nếu chưa có
        if (!loader.current) {
          console.log('🆕 Creating new Google Maps Loader...')
          loader.current = new Loader({
            apiKey,
            version: 'weekly',
            libraries: ['places', 'geometry'],
            language: 'vi',
            region: 'VN',
          })
          console.log('✅ Loader created with config:', {
            version: 'weekly',
            libraries: ['places', 'geometry'],
            language: 'vi',
            region: 'VN'
          })
        } else {
          console.log('♻️ Reusing existing Google Maps Loader')
        }

        // Load Google Maps
        console.log('📦 Loading Google Maps API...')
        console.log('⏳ This may take a few seconds...')
        
        const startTime = Date.now()
        await loader.current.load()
        const loadTime = Date.now() - startTime
        
        console.log(`✅ Google Maps API loaded successfully in ${loadTime}ms`)
        console.log('🌍 Google Maps global object:', typeof window.google)

        // Tạo map với center tại Hà Nội
        console.log('🗺️ Creating Google Map instance...')
        console.log('📍 Map element:', mapElement)
        console.log('📍 Map element dimensions:', {
          width: mapElement.offsetWidth,
          height: mapElement.offsetHeight
        })
        
        const mapOptions = {
          center: { lat: 21.0285, lng: 105.8542 }, // Hà Nội
          zoom: 13,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
          zoomControl: true,
          gestureHandling: 'greedy',
          styles: [
            {
              featureType: 'poi',
              elementType: 'labels',
              stylers: [{ visibility: 'on' }],
            },
          ],
        }
        
        console.log('🎛️ Map options:', mapOptions)
        
        const map = new google.maps.Map(mapElement, mapOptions)
        console.log('✅ Map instance created:', map)

        // Kiểm tra map đã ready chưa
        google.maps.event.addListenerOnce(map, 'idle', () => {
          console.log('🎯 Map is fully loaded and ready!')
        })

        // Tạo directions service và renderer
        console.log('🧭 Creating directions service and renderer...')
        const directionsService = new google.maps.DirectionsService()
        const directionsRenderer = new google.maps.DirectionsRenderer({
          draggable: true,
          panel: document.getElementById('directions-panel') || undefined,
        })

        directionsRenderer.setMap(map)
        console.log('✅ Directions service connected to map')

        console.log('🎯 Google Maps initialization completed successfully!')

        setMapState({
          map,
          directionsService,
          directionsRenderer,
          isLoaded: true,
          error: null,
        })

      } catch (error: any) {
        console.error('❌ Error initializing Google Maps:', error)
        
        let errorMessage = 'Không thể tải Google Maps'
        
        if (error.message.includes('API key')) {
          errorMessage = 'API key không hợp lệ hoặc chưa được cấu hình'
        } else if (error.message.includes('RefererNotAllowedMapError')) {
          errorMessage = 'Domain không được phép sử dụng API key này'
        } else if (error.message.includes('QuotaExceeded')) {
          errorMessage = 'Đã vượt quá giới hạn sử dụng API'
        } else if (error.message.includes('Network')) {
          errorMessage = 'Lỗi kết nối mạng'
        }
        
        setMapState(prev => ({
          ...prev,
          error: errorMessage,
          isLoaded: false,
        }))
      }
    }

    initializeMap()

    // Cleanup
    return () => {
      setMapState({
        map: null,
        directionsService: null,
        directionsRenderer: null,
        isLoaded: false,
        error: null,
      })
    }
  }, [mapElement])

  return mapState
}

// Hook cho tìm kiếm địa điểm với debounce
export const useGooglePlacesSearch = (debounceMs = 500) => {
  const [query, setQuery] = useState('')
  const [debouncedQuery] = useDebounce(query, debounceMs)
  const [results, setResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Cancel previous request
  const abortControllerRef = useRef<AbortController | null>(null)

  const searchPlaces = useCallback(async (searchQuery: string, location?: MapLocation) => {
    if (!searchQuery.trim()) {
      setResults([])
      return
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()
    setIsSearching(true)
    setError(null)

    try {
      const response = await mapsApi.searchPlaces(searchQuery, location)
      
      if (response.data.status === 'OK') {
        setResults(response.data.results)
      } else {
        setResults([])
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Places search error:', error)
        setError('Lỗi khi tìm kiếm địa điểm')
        setResults([])
      }
    } finally {
      setIsSearching(false)
    }
  }, [])

  // Trigger search khi debouncedQuery thay đổi
  useEffect(() => {
    if (debouncedQuery) {
      searchPlaces(debouncedQuery)
    } else {
      setResults([])
    }
  }, [debouncedQuery, searchPlaces])

  return {
    query,
    setQuery,
    results,
    isSearching,
    error,
    searchPlaces,
  }
}

// Hook cho directions với optimization
export const useGoogleDirections = () => {
  const [origin, setOrigin] = useState<string>('')
  const [destination, setDestination] = useState<string>('')
  const [waypoints, setWaypoints] = useState<string[]>([])
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Debounce cho auto-calculation
  const [debouncedOrigin] = useDebounce(origin, 1000)
  const [debouncedDestination] = useDebounce(destination, 1000)
  const [debouncedWaypoints] = useDebounce(waypoints, 1000)

  const abortControllerRef = useRef<AbortController | null>(null)

  const calculateRoute = useCallback(async (
    originAddr: string,
    destinationAddr: string,
    waypointsAddr: string[] = []
  ) => {
    if (!originAddr.trim() || !destinationAddr.trim()) {
      setRouteInfo(null)
      return
    }

    // Cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()
    setIsCalculating(true)
    setError(null)

    try {
      console.log('🚀 Calling directions API with:', { originAddr, destinationAddr, waypointsAddr })
      
      const response = await mapsApi.getDirections(originAddr, destinationAddr, waypointsAddr)
      
      console.log('📍 Directions API response:', response.data)
      
      if (response.data.status === 'OK' && response.data.routes.length > 0) {
        const route = response.data.routes[0]
        const leg = route.legs[0]
        
        setRouteInfo({
          distance: leg.distance_formatted,
          duration: leg.duration_formatted,
          polyline: route.overview_polyline,
          steps: leg.steps,
        })
        setError(null)
      } else {
        console.warn('⚠️ No routes found:', response.data.status)
        setError(`Không tìm thấy tuyến đường: ${response.data.status}`)
        setRouteInfo(null)
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('❌ Directions error:', error)
        
        // Detailed error handling
        let errorMessage = 'Lỗi khi tính toán tuyến đường'
        
        if (error.response) {
          // Server error response
          errorMessage = error.response.data?.error || `Server error: ${error.response.status}`
          console.error('Server error details:', error.response.data)
        } else if (error.request) {
          // Network error
          errorMessage = 'Lỗi kết nối mạng'
          console.error('Network error:', error.request)
        } else if (error.message) {
          // Other error
          errorMessage = error.message
        }
        
        setError(errorMessage)
        setRouteInfo(null)
      }
    } finally {
      setIsCalculating(false)
    }
  }, [])

  // Auto-trigger khi debounced values thay đổi
  useEffect(() => {
    if (debouncedOrigin && debouncedDestination) {
      calculateRoute(debouncedOrigin, debouncedDestination, debouncedWaypoints)
    }
  }, [debouncedOrigin, debouncedDestination, debouncedWaypoints, calculateRoute])

  const addWaypoint = useCallback((waypoint: string) => {
    setWaypoints(prev => [...prev, waypoint])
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
  }, [])

  return {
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
  }
}

// Hook cho geolocation
export const useGeolocation = () => {
  const [location, setLocation] = useState<MapLocation | null>(null)
  const [isGetting, setIsGetting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Trình duyệt không hỗ trợ geolocation')
      return
    }

    setIsGetting(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setIsGetting(false)
      },
      (error) => {
        console.error('Geolocation error:', error)
        setError('Không thể lấy vị trí hiện tại')
        setIsGetting(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes
      }
    )
  }, [])

  return {
    location,
    isGetting,
    error,
    getCurrentLocation,
  }
}
