import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    console.log('🚀 Directions API called')
    
    const { origin, destination, waypoints } = await request.json()
    console.log('📍 Request params:', { origin, destination, waypoints })

    if (!origin || !destination) {
      console.warn('⚠️ Missing origin or destination')
      return NextResponse.json(
        { error: 'Origin và destination là bắt buộc' },
        { status: 400 }
      )
    }

    const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY

    if (!GOOGLE_MAPS_API_KEY) {
      console.error('❌ Google Maps API key not configured')
      return NextResponse.json(
        { error: 'Google Maps API key chưa được cấu hình trong server .env' },
        { status: 500 }
      )
    }

    console.log('🔑 API key found, length:', GOOGLE_MAPS_API_KEY.length)

    // Xây dựng URL cho Google Directions API
    const baseUrl = 'https://maps.googleapis.com/maps/api/directions/json'
    const params = new URLSearchParams({
      origin,
      destination,
      key: GOOGLE_MAPS_API_KEY,
      alternatives: 'true', // Lấy nhiều tuyến đường thay thế
      language: 'vi', // Tiếng Việt
      units: 'metric', // Đơn vị mét
    })

    // Thêm waypoints nếu có
    if (waypoints && waypoints.length > 0) {
      params.append('waypoints', waypoints.join('|'))
    }

    const fullUrl = `${baseUrl}?${params}`
    console.log('🌐 Calling Google API:', fullUrl.replace(GOOGLE_MAPS_API_KEY, 'API_KEY_HIDDEN'))

    const response = await fetch(fullUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    })

    console.log('📡 Google API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Google API HTTP error:', response.status, errorText)
      throw new Error(`Google API error: ${response.status} - ${errorText}`)
    }

    const data = await response.json()
    console.log('📊 Google API response data:', { 
      status: data.status, 
      routesCount: data.routes?.length || 0,
      errorMessage: data.error_message 
    })

    // Kiểm tra status từ Google API
    if (data.status !== 'OK') {
      console.warn('⚠️ Google API returned non-OK status:', data.status, data.error_message)
      return NextResponse.json(
        { 
          error: `Google Directions API error: ${data.status}`,
          details: data.error_message || 'Unknown error',
          status: data.status
        },
        { status: 400 }
      )
    }

    // Xử lý và format response
    const routes = data.routes.map((route: any) => ({
      ...route,
      overview_polyline: route.overview_polyline.points,
      legs: route.legs.map((leg: any) => ({
        ...leg,
        duration_formatted: leg.duration?.text || '',
        distance_formatted: leg.distance?.text || '',
        start_address: leg.start_address,
        end_address: leg.end_address,
      })),
    }))

    console.log('✅ Successfully processed directions request')
    return NextResponse.json({
      routes,
      status: data.status,
      geocoded_waypoints: data.geocoded_waypoints,
    })

  } catch (error: any) {
    console.error('❌ Directions API error:', error)
    
    // More detailed error response
    let errorMessage = 'Có lỗi xảy ra khi lấy chỉ đường'
    let statusCode = 500
    
    if (error.message?.includes('API key')) {
      errorMessage = 'API key không hợp lệ'
      statusCode = 401
    } else if (error.message?.includes('400')) {
      errorMessage = 'Tham số request không hợp lệ'
      statusCode = 400
    } else if (error.message?.includes('403')) {
      errorMessage = 'API key không có quyền truy cập'
      statusCode = 403
    } else if (error.message?.includes('Network')) {
      errorMessage = 'Lỗi kết nối đến Google API'
      statusCode = 503
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: error.message,
        timestamp: new Date().toISOString()
      },
      { status: statusCode }
    )
  }
}
