// Types cho Google Maps API responses
export interface DirectionsResponse {
  routes: google.maps.DirectionsRoute[];
  status: google.maps.DirectionsStatus;
}

export interface PlacesResponse {
  candidates: google.maps.places.PlaceResult[];
  status: google.maps.places.PlacesServiceStatus;
}

export interface GeocodeResponse {
  results: google.maps.GeocoderResult[];
  status: google.maps.GeocoderStatus;
}

// Types
export interface MapLocation {
  lat: number
  lng: number
}

export interface RouteInfo {
  distance: string
  duration: string
  polyline: string
  steps: google.maps.DirectionsStep[]
}

export interface MapState {
  map: google.maps.Map | null
  directionsService: google.maps.DirectionsService | null
  directionsRenderer: google.maps.DirectionsRenderer | null
  isLoaded: boolean
  error: string | null
}