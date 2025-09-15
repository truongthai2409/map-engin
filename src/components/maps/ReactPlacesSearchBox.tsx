'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Autocomplete } from '@react-google-maps/api'
import { useDebounce } from 'use-debounce'

interface ReactPlacesSearchBoxProps {
  placeholder?: string
  onPlaceSelect?: (place: google.maps.places.PlaceResult) => void
  className?: string
  value?: string
  onChange?: (value: string) => void
}

export default function ReactPlacesSearchBox({
  placeholder = 'Tìm kiếm địa điểm...',
  onPlaceSelect,
  className = '',
  value: controlledValue,
  onChange: controlledOnChange
}: ReactPlacesSearchBoxProps) {
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null)
  const [internalValue, setInternalValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  // Use controlled or uncontrolled value
  const value = controlledValue !== undefined ? controlledValue : internalValue
  const setValue = controlledOnChange || setInternalValue

  // Debounce for performance
  const [debouncedValue] = useDebounce(value, 300)

  const inputRef = useRef<HTMLInputElement>(null)

  const onLoad = (autocompleteInstance: google.maps.places.Autocomplete) => {
    console.log('🔍 Autocomplete loaded:', autocompleteInstance)
    setAutocomplete(autocompleteInstance)

    // Configure autocomplete options
    autocompleteInstance.setOptions({
      fields: [
        'place_id',
        'name', 
        'formatted_address',
        'geometry',
        'rating',
        'user_ratings_total',
        'price_level',
        'types',
        'photos'
      ],
      language: 'vi',
      region: 'vn',
      types: ['establishment', 'geocode'], // Allow both places and addresses
    })

    // Set component restrictions to Vietnam
    autocompleteInstance.setComponentRestrictions({
      country: ['vn']
    })
  }

  const onPlaceChanged = () => {
    if (autocomplete) {
      setIsLoading(true)
      
      const place = autocomplete.getPlace()
      console.log('📍 Place selected:', place)

      if (place.formatted_address) {
        setValue(place.formatted_address)
      }

      if (onPlaceSelect) {
        onPlaceSelect(place)
      }

      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value)
  }

  // Clear input
  const clearInput = () => {
    setValue('')
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }

  return (
    <div className={`relative ${className}`}>
      <Autocomplete
        onLoad={onLoad}
        onPlaceChanged={onPlaceChanged}
        options={{
          fields: [
            'place_id',
            'name', 
            'formatted_address',
            'geometry',
            'rating',
            'user_ratings_total',
            'types'
          ]
        }}
      >
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={handleInputChange}
            placeholder={placeholder}
            className="w-full px-4 py-3 pr-20 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            disabled={isLoading}
          />
          
          {/* Right side icons */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
            {/* Clear button */}
            {value && (
              <button
                onClick={clearInput}
                className="text-gray-400 hover:text-gray-600 transition-colors"
                title="Xóa"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            
            {/* Loading or search icon */}
            {isLoading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
            ) : (
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </div>
        </div>
      </Autocomplete>

      {/* Optional: Show search suggestions based on debounced value */}
      {process.env.NODE_ENV === 'development' && debouncedValue && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-2 text-xs text-gray-500">
          Searching for: "{debouncedValue}"
        </div>
      )}
    </div>
  )
}
