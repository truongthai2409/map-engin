import HTTPClient from "@/lib/axios";
import { DirectionsResponse, GeocodeResponse, PlacesResponse } from "@/types/maps/maps.interface";

// API functions cho Google Maps
export const mapsApi = {
    // Lấy directions giữa 2 điểm
    getDirections: async (origin: string, destination: string, waypoints?: string[]) => {
      return HTTPClient.post<DirectionsResponse>('/maps/directions', {
        origin,
        destination,
        waypoints,
      })
    },
  
    // Tìm kiếm địa điểm
    searchPlaces: async (query: string, location?: { lat: number; lng: number }) => {
      return HTTPClient.post<PlacesResponse>('/maps/places/search', {
        query,
        location,
      })
    },
  
    // Geocoding - chuyển địa chỉ thành tọa độ
    geocode: async (address: string) => {
      return HTTPClient.post<GeocodeResponse>('/maps/geocode', { address })
    },
  
    // Reverse geocoding - chuyển tọa độ thành địa chỉ
    reverseGeocode: async (lat: number, lng: number) => {
      return HTTPClient.post<GeocodeResponse>('/maps/reverse-geocode', { lat, lng })
    },
  }