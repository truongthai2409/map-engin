import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { address } = await request.json()

    if (!address) {
      return NextResponse.json(
        { error: 'Địa chỉ là bắt buộc' },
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

    const baseUrl = 'https://maps.googleapis.com/maps/api/geocode/json'
    const params = new URLSearchParams({
      address,
      key: GOOGLE_MAPS_API_KEY,
      language: 'vi',
      region: 'vn',
    })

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
          error: `Google Geocoding API error: ${data.status}`,
          details: data.error_message || 'Unknown error'
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      results: data.results,
      status: data.status,
    })

  } catch (error) {
    console.error('Geocoding API error:', error)
    return NextResponse.json(
      { error: 'Có lỗi xảy ra khi geocoding' },
      { status: 500 }
    )
  }
}
