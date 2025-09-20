import { useState, useEffect } from 'react'
import { XMarkIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline'
import { productsAPI } from '../../utils/api'

const FilterSidebar = ({ filters, onFilterChange, onClose }) => {
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    price: true,
    brand: false,
    rating: false,
    features: false
  })
  const [availableBrands, setAvailableBrands] = useState([])
  const [priceRange, setPriceRange] = useState({
    min: filters.minPrice || '',
    max: filters.maxPrice || ''
  })

  // Categories with their display names
  const categories = [
    { value: 'men', label: 'Men' },
    { value: 'women', label: 'Women' },
    { value: 'kids', label: 'Kids' },
    { value: 'home', label: 'Home & Living' },
    { value: 'beauty', label: 'Beauty' },
    { value: 'studio', label: 'Studio' }
  ]

  // Sort options
  const sortOptions = [
    { value: 'createdAt:desc', label: 'Newest First' },
    { value: 'createdAt:asc', label: 'Oldest First' },
    { value: 'price:asc', label: 'Price: Low to High' },
    { value: 'price:desc', label: 'Price: High to Low' },
    { value: 'rating:desc', label: 'Highest Rated' },
    { value: 'name:asc', label: 'Name: A to Z' },
    { value: 'name:desc', label: 'Name: Z to A' }
  ]

  // Rating options
  const ratingOptions = [
    { value: '4', label: '4★ & above' },
    { value: '3', label: '3★ & above' },
    { value: '2', label: '2★ & above' },
    { value: '1', label: '1★ & above' }
  ]

  // Fetch available brands
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await productsAPI.getBrands()
        setAvailableBrands(response.data.brands || [])
      } catch (error) {
        console.error('Failed to fetch brands:', error)
      }
    }
    fetchBrands()
  }, [])

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const handleFilterChange = (key, value) => {
    onFilterChange({ [key]: value })
  }

  const handlePriceChange = (type, value) => {
    const newPriceRange = { ...priceRange, [type]: value }
    setPriceRange(newPriceRange)
    
    // Update filters with debounce
    clearTimeout(window.priceTimeout)
    window.priceTimeout = setTimeout(() => {
      onFilterChange({
        minPrice: newPriceRange.min,
        maxPrice: newPriceRange.max
      })
    }, 500)
  }

  const handleSortChange = (value) => {
    const [sortBy, sortOrder] = value.split(':')
    onFilterChange({ sortBy, sortOrder })
  }

  const getCurrentSortValue = () => {
    return `${filters.sortBy}:${filters.sortOrder}`
  }

  const FilterSection = ({ title, children, sectionKey }) => (
    <div className="border-b border-gray-200 pb-4 mb-4">
      <button
        onClick={() => toggleSection(sectionKey)}
        className="flex items-center justify-between w-full text-left font-medium text-gray-900 mb-3"
      >
        {title}
        {expandedSections[sectionKey] ? (
          <ChevronUpIcon className="h-4 w-4" />
        ) : (
          <ChevronDownIcon className="h-4 w-4" />
        )}
      </button>
      {expandedSections[sectionKey] && children}
    </div>
  )

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search Products
        </label>
        <div className="relative">
          <input
            type="text"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="Search for products..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Sort By */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sort By
        </label>
        <select
          value={getCurrentSortValue()}
          onChange={(e) => handleSortChange(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* Categories */}
      <FilterSection title="Category" sectionKey="category">
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="category"
              value=""
              checked={filters.category === ''}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="mr-2 text-primary focus:ring-primary"
            />
            <span className="text-sm text-gray-700">All Categories</span>
          </label>
          {categories.map((category) => (
            <label key={category.value} className="flex items-center">
              <input
                type="radio"
                name="category"
                value={category.value}
                checked={filters.category === category.value}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="mr-2 text-primary focus:ring-primary"
              />
              <span className="text-sm text-gray-700">{category.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Price Range */}
      <FilterSection title="Price Range" sectionKey="price">
        <div className="space-y-3">
          <div className="flex space-x-2">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Min Price</label>
              <input
                type="number"
                placeholder="₹0"
                value={priceRange.min}
                onChange={(e) => handlePriceChange('min', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Max Price</label>
              <input
                type="number"
                placeholder="₹10000"
                value={priceRange.max}
                onChange={(e) => handlePriceChange('max', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              />
            </div>
          </div>
          
          {/* Quick Price Filters */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Under ₹500', min: '', max: '500' },
              { label: '₹500-₹1000', min: '500', max: '1000' },
              { label: '₹1000-₹2000', min: '1000', max: '2000' },
              { label: 'Above ₹2000', min: '2000', max: '' }
            ].map((range, index) => (
              <button
                key={index}
                onClick={() => {
                  setPriceRange({ min: range.min, max: range.max })
                  onFilterChange({ minPrice: range.min, maxPrice: range.max })
                }}
                className="text-xs p-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </FilterSection>

      {/* Brands */}
      {availableBrands.length > 0 && (
        <FilterSection title="Brand" sectionKey="brand">
          <div className="space-y-2 max-h-40 overflow-y-auto">
            <label className="flex items-center">
              <input
                type="radio"
                name="brand"
                value=""
                checked={filters.brand === ''}
                onChange={(e) => handleFilterChange('brand', e.target.value)}
                className="mr-2 text-primary focus:ring-primary"
              />
              <span className="text-sm text-gray-700">All Brands</span>
            </label>
            {availableBrands.map((brand) => (
              <label key={brand} className="flex items-center">
                <input
                  type="radio"
                  name="brand"
                  value={brand}
                  checked={filters.brand === brand}
                  onChange={(e) => handleFilterChange('brand', e.target.value)}
                  className="mr-2 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-700">{brand}</span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Rating */}
      <FilterSection title="Customer Rating" sectionKey="rating">
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="rating"
              value=""
              checked={filters.rating === ''}
              onChange={(e) => handleFilterChange('rating', e.target.value)}
              className="mr-2 text-primary focus:ring-primary"
            />
            <span className="text-sm text-gray-700">All Ratings</span>
          </label>
          {ratingOptions.map((option) => (
            <label key={option.value} className="flex items-center">
              <input
                type="radio"
                name="rating"
                value={option.value}
                checked={filters.rating === option.value}
                onChange={(e) => handleFilterChange('rating', e.target.value)}
                className="mr-2 text-primary focus:ring-primary"
              />
              <span className="text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Additional Filters */}
      <FilterSection title="Features" sectionKey="features">
        <div className="space-y-3">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={(e) => handleFilterChange('inStock', e.target.checked)}
              className="mr-2 text-primary focus:ring-primary rounded"
            />
            <span className="text-sm text-gray-700">In Stock Only</span>
          </label>
          
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={filters.sustainable}
              onChange={(e) => handleFilterChange('sustainable', e.target.checked)}
              className="mr-2 text-primary focus:ring-primary rounded"
            />
            <span className="text-sm text-gray-700">Eco-Friendly</span>
          </label>
        </div>
      </FilterSection>
    </div>
  )
}

export default FilterSidebar