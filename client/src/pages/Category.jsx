import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import ProductCard from '../components/product/ProductCard'
import FilterSidebar from '../components/product/FilterSidebar'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { 
  AdjustmentsHorizontalIcon,
  XMarkIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline'
import axios from 'axios'

const Category = () => {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [totalProducts, setTotalProducts] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState('relevance')
  const [viewMode, setViewMode] = useState('grid')
  
  const [filters, setFilters] = useState({
    priceRange: [0, 10000],
    brands: [],
    rating: 0,
    features: []
  })

  const productsPerPage = 20
  const totalPages = Math.ceil(totalProducts / productsPerPage)

  useEffect(() => {
    // Initialize filters from URL params
    const urlFilters = {
      priceRange: [
        parseInt(searchParams.get('minPrice')) || 0,
        parseInt(searchParams.get('maxPrice')) || 10000
      ],
      brands: searchParams.get('brands')?.split(',').filter(Boolean) || [],
      rating: parseInt(searchParams.get('rating')) || 0,
      features: searchParams.get('features')?.split(',').filter(Boolean) || []
    }
    
    setFilters(urlFilters)
    setSortBy(searchParams.get('sort') || 'relevance')
    setCurrentPage(parseInt(searchParams.get('page')) || 1)
  }, [searchParams])

  useEffect(() => {
    fetchProducts()
  }, [category, filters, sortBy, currentPage])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const params = {
        category: category,
        page: currentPage,
        limit: productsPerPage,
        sort: sortBy,
        minPrice: filters.priceRange[0],
        maxPrice: filters.priceRange[1],
        rating: filters.rating
      }
      
      if (filters.brands.length > 0) {
        params.brands = filters.brands.join(',')
      }
      
      if (filters.features.length > 0) {
        params.features = filters.features.join(',')
      }
      
      const response = await axios.get('products', { params })
      
      setProducts(response.data.products || [])
      setTotalProducts(response.data.total || 0)
    } catch (error) {
      console.error('Error fetching products:', error)
      setError(error.response?.data?.message || 'Failed to load products')
      setProducts([])
      setTotalProducts(0)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1)
    updateURL({ ...newFilters, page: 1 })
  }

  const handleSortChange = (newSort) => {
    setSortBy(newSort)
    setCurrentPage(1)
    updateURL({ sort: newSort, page: 1 })
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    updateURL({ page })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const updateURL = (updates) => {
    const newParams = new URLSearchParams(searchParams)
    
    Object.entries(updates).forEach(([key, value]) => {
      if (key === 'priceRange') {
        newParams.set('minPrice', value[0])
        newParams.set('maxPrice', value[1])
      } else if (Array.isArray(value)) {
        if (value.length > 0) {
          newParams.set(key, value.join(','))
        } else {
          newParams.delete(key)
        }
      } else if (value) {
        newParams.set(key, value)
      } else {
        newParams.delete(key)
      }
    })
    
    setSearchParams(newParams)
  }

  const clearAllFilters = () => {
    const defaultFilters = {
      priceRange: [0, 10000],
      brands: [],
      rating: 0,
      features: []
    }
    setFilters(defaultFilters)
    setSortBy('relevance')
    setCurrentPage(1)
    setSearchParams({})
  }

  const hasActiveFilters = () => {
    return (
      filters.priceRange[0] > 0 ||
      filters.priceRange[1] < 10000 ||
      filters.brands.length > 0 ||
      filters.rating > 0 ||
      filters.features.length > 0
    )
  }

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price_low_high', label: 'Price: Low to High' },
    { value: 'price_high_low', label: 'Price: High to Low' },
    { value: 'rating', label: 'Customer Rating' },
    { value: 'newest', label: 'Newest First' },
    { value: 'discount', label: 'Discount' }
  ]

  const getCategoryDisplayName = (cat) => {
    return cat.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ')
  }

  const renderPagination = () => {
    if (totalPages <= 1) return null

    const pages = []
    const maxVisiblePages = 5
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1)
    }

    // Previous button
    if (currentPage > 1) {
      pages.push(
        <button
          key="prev"
          onClick={() => handlePageChange(currentPage - 1)}
          className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-l-md hover:bg-gray-50"
        >
          Previous
        </button>
      )
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 py-2 text-sm font-medium border ${
            currentPage === i
              ? 'bg-primary text-white border-primary'
              : 'text-gray-500 bg-white border-gray-300 hover:bg-gray-50'
          }`}
        >
          {i}
        </button>
      )
    }

    // Next button
    if (currentPage < totalPages) {
      pages.push(
        <button
          key="next"
          onClick={() => handlePageChange(currentPage + 1)}
          className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-r-md hover:bg-gray-50"
        >
          Next
        </button>
      )
    }

    return (
      <div className="flex justify-center mt-8">
        <nav className="flex" aria-label="Pagination">
          {pages}
        </nav>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {getCategoryDisplayName(category)}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {loading ? 'Loading...' : `${totalProducts} products found`}
              </p>
            </div>
            
            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn btn-outline"
            >
              <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2" />
              Filters
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className={`lg:w-64 flex-shrink-0 ${
            showFilters ? 'block' : 'hidden lg:block'
          }`}>
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <div className="flex items-center space-x-2">
                  {hasActiveFilters() && (
                    <button
                      onClick={clearAllFilters}
                      className="text-sm text-primary hover:text-primary-dark"
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              <FilterSidebar
                filters={filters}
                onFilterChange={handleFilterChange}
                category={category}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Sort and View Options */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center space-x-4">
                  {/* Sort Dropdown */}
                  <div className="relative">
                    <select
                      value={sortBy}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="appearance-none bg-white border border-gray-300 rounded-md px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      {sortOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  </div>
                  
                  {/* View Mode Toggle */}
                  <div className="flex border border-gray-300 rounded-md">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`px-3 py-2 text-sm font-medium rounded-l-md ${
                        viewMode === 'grid'
                          ? 'bg-primary text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      Grid
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`px-3 py-2 text-sm font-medium rounded-r-md border-l ${
                        viewMode === 'list'
                          ? 'bg-primary text-white'
                          : 'bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      List
                    </button>
                  </div>
                </div>
                
                {/* Results Info */}
                <div className="text-sm text-gray-600">
                  Showing {((currentPage - 1) * productsPerPage) + 1}-{Math.min(currentPage * productsPerPage, totalProducts)} of {totalProducts} results
                </div>
              </div>
            </div>

            {/* Active Filters */}
            {hasActiveFilters() && (
              <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-gray-900">Active Filters</h3>
                  <button
                    onClick={clearAllFilters}
                    className="text-sm text-primary hover:text-primary-dark"
                  >
                    Clear All
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {/* Price Range Filter */}
                  {(filters.priceRange[0] > 0 || filters.priceRange[1] < 10000) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary bg-opacity-10 text-primary">
                      ₹{filters.priceRange[0]} - ₹{filters.priceRange[1]}
                      <button
                        onClick={() => handleFilterChange({ ...filters, priceRange: [0, 10000] })}
                        className="ml-2 text-primary hover:text-primary-dark"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  
                  {/* Brand Filters */}
                  {filters.brands.map((brand) => (
                    <span key={brand} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary bg-opacity-10 text-primary">
                      {brand}
                      <button
                        onClick={() => handleFilterChange({ 
                          ...filters, 
                          brands: filters.brands.filter(b => b !== brand) 
                        })}
                        className="ml-2 text-primary hover:text-primary-dark"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  
                  {/* Rating Filter */}
                  {filters.rating > 0 && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary bg-opacity-10 text-primary">
                      {filters.rating}+ Stars
                      <button
                        onClick={() => handleFilterChange({ ...filters, rating: 0 })}
                        className="ml-2 text-primary hover:text-primary-dark"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  
                  {/* Feature Filters */}
                  {filters.features.map((feature) => (
                    <span key={feature} className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary bg-opacity-10 text-primary">
                      {feature}
                      <button
                        onClick={() => handleFilterChange({ 
                          ...filters, 
                          features: filters.features.filter(f => f !== feature) 
                        })}
                        className="ml-2 text-primary hover:text-primary-dark"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Products Grid/List */}
            {loading ? (
              <div className="flex justify-center items-center py-12">
                <LoadingSpinner size="lg" />
              </div>
            ) : error ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <p className="text-red-600 mb-4">{error}</p>
                <button
                  onClick={fetchProducts}
                  className="btn btn-primary"
                >
                  Try Again
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2M4 13h2m13-8V4a1 1 0 00-1-1H7a1 1 0 00-1 1v1m8 0V4.5" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your filters or search criteria
                </p>
                {hasActiveFilters() && (
                  <button
                    onClick={clearAllFilters}
                    className="btn btn-primary"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            ) : (
              <>
                <div className={`grid gap-6 ${
                  viewMode === 'grid'
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                    : 'grid-cols-1'
                }`}>
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
                
                {/* Pagination */}
                {renderPagination()}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Category