import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { query, location } = await request.json()

    if (!query) {
      return NextResponse.json(
        { error: 'Query tìm kiếm là bắt buộc' },
        { status: 400 }
      )
    }

    const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY

    if (!GOOGLE_MAPS_API_KEY) {
      return NextResponse.json(
        { error: 'Google Maps API key chưa được cấu hình' },
        { status: 500 }
      )
    }

    // Sử dụng Places API Text Search
    const baseUrl = 'https://maps.googleapis.com/maps/api/place/textsearch/json'
    const params = new URLSearchParams({
      query,
      key: GOOGLE_MAPS_API_KEY,
      language: 'vi',
      region: 'vn', // Ưu tiên kết quả ở Việt Nam
    })

    // Thêm location bias nếu có
    if (location) {
      params.append('location', `${location.lat},${location.lng}`)
      params.append('radius', '50000') // 50km radius
    }

    const response = await fetch(`${baseUrl}?${params}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Google API error: ${response.status}`)
    }

    const data = await response.json()

    if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
      return NextResponse.json(
        { 
          error: `Google Places API error: ${data.status}`,
          details: data.error_message || 'Unknown error'
        },
        { status: 400 }
      )
    }

    // Format response
    const places = data.results.map((place: any) => ({
      place_id: place.place_id,
      name: place.name,
      formatted_address: place.formatted_address,
      geometry: place.geometry,
      rating: place.rating,
      user_ratings_total: place.user_ratings_total,
      price_level: place.price_level,
      types: place.types,
      photos: place.photos?.map((photo: any) => ({
        photo_reference: photo.photo_reference,
        width: photo.width,
        height: photo.height,
      })) || [],
    }))

    return NextResponse.json({
      results: places,
      status: data.status,
      next_page_token: data.next_page_token,
    })

  } catch (error) {
    console.error('Places search API error:', error)
    return NextResponse.json(
      { error: 'Có lỗi xảy ra khi tìm kiếm địa điểm' },
      { status: 500 }
    )
  }
}
