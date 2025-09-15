'use client'

import { useState, useRef, useEffect } from 'react'
import { useGooglePlacesSearch } from '@/hooks/useGoogleMaps'

interface PlacesSearchBoxProps {
  placeholder?: string
  onPlaceSelect?: (place: any) => void
  className?: string
  value?: string
  onChange?: (value: string) => void
}

export default function PlacesSearchBox({
  placeholder = 'Tìm kiếm địa điểm...',
  onPlaceSelect,
  className = '',
  value: controlledValue,
  onChange: controlledOnChange
}: PlacesSearchBoxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [internalValue, setInternalValue] = useState('')
  const searchRef = useRef<HTMLDivElement>(null)

  // Sử dụng controlled hoặc uncontrolled value
  const value = controlledValue !== undefined ? controlledValue : internalValue
  const setValue = controlledOnChange || setInternalValue

  const { query, setQuery, results, isSearching, error } = useGooglePlacesSearch(300)

  // Sync với query hook
  useEffect(() => {
    setQuery(value)
  }, [value, setQuery])

  // Close dropdown khi click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    setValue(newValue)
    setIsOpen(newValue.length > 0)
  }

  const handlePlaceSelect = (place: any) => {
    setValue(place.formatted_address)
    setIsOpen(false)
    onPlaceSelect?.(place)
  }

  const handleInputFocus = () => {
    if (value.length > 0) {
      setIsOpen(true)
    }
  }

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
        />
        
        {/* Search Icon / Loading */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          {isSearching ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-500"></div>
          ) : (
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
        </div>
      </div>

      {/* Dropdown Results */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-80 overflow-y-auto">
          {error && (
            <div className="px-4 py-3 text-red-600 text-sm border-b">
              {error}
            </div>
          )}
          
          {results.length === 0 && !isSearching && !error && value.length > 0 && (
            <div className="px-4 py-3 text-gray-500 text-sm">
              Không tìm thấy kết quả
            </div>
          )}
          
          {results.map((place) => (
            <button
              key={place.place_id}
              onClick={() => handlePlaceSelect(place)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
            >
              <div className="flex items-start space-x-3">
                {/* Place Icon */}
                <div className="flex-shrink-0 mt-1">
                  <svg className="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                </div>
                
                {/* Place Info */}
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {place.name}
                  </div>
                  <div className="text-sm text-gray-500 truncate">
                    {place.formatted_address}
                  </div>
                  
                  {/* Rating */}
                  {place.rating && (
                    <div className="flex items-center mt-1 space-x-1">
                      <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`h-3 w-3 ${i < Math.floor(place.rating) ? 'fill-current' : 'text-gray-300'}`}
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">
                        {place.rating} ({place.user_ratings_total || 0})
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
