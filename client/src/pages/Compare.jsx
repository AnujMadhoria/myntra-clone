import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ScaleIcon, PlusIcon, XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { productsAPI, compareAPI } from '../utils/api'
import axios from 'axios'
import toast from 'react-hot-toast'

const Compare = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedProducts, setSelectedProducts] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [isComparing, setIsComparing] = useState(false)
  const [comparisonResult, setComparisonResult] = useState(null)
  const [showSearchModal, setShowSearchModal] = useState(false)

  // Initialize with products from URL params
  useEffect(() => {
    const productIds = searchParams.get('products')
    if (productIds) {
      const ids = productIds.split(',')
      fetchProductsById(ids)
    }
  }, [searchParams])

  const fetchProductsById = async (productIds) => {
    try {
      const promises = productIds.map(id => 
        productsAPI.getProduct(id)
      )
      const responses = await Promise.all(promises)
      const products = responses.map(response => response.data.product)
      setSelectedProducts(products)
    } catch (error) {
      console.error('Error fetching products:', error)
      toast.error('Failed to load products')
    }
  }

  const searchProducts = async (query) => {
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    try {
      const response = await productsAPI.getProducts({
        search: query,
        limit: 10
      })
      setSearchResults(response.data.products || [])
    } catch (error) {
      console.error('Search error:', error)
      toast.error('Failed to search products')
    } finally {
      setIsSearching(false)
    }
  }

  const handleSearchChange = (e) => {
    const query = e.target.value
    setSearchQuery(query)
    
    // Debounce search
    clearTimeout(window.searchTimeout)
    window.searchTimeout = setTimeout(() => {
      searchProducts(query)
    }, 300)
  }

  const addProductToComparison = (product) => {
    if (selectedProducts.length >= 5) {
      toast.error('You can compare up to 5 products at once')
      return
    }

    if (selectedProducts.find(p => p._id === product._id)) {
      toast.error('Product already added to comparison')
      return
    }

    const newProducts = [...selectedProducts, product]
    setSelectedProducts(newProducts)
    
    // Update URL params
    const productIds = newProducts.map(p => p._id).join(',')
    setSearchParams({ products: productIds })
    
    setShowSearchModal(false)
    setSearchQuery('')
    setSearchResults([])
    toast.success('Product added to comparison')
  }

  const removeProductFromComparison = (productId) => {
    const newProducts = selectedProducts.filter(p => p._id !== productId)
    setSelectedProducts(newProducts)
    
    if (newProducts.length > 0) {
      const productIds = newProducts.map(p => p._id).join(',')
      setSearchParams({ products: productIds })
    } else {
      setSearchParams({})
    }
    
    // Clear comparison result if less than 2 products
    if (newProducts.length < 2) {
      setComparisonResult(null)
    }
    
    toast.success('Product removed from comparison')
  }

  const handleCompare = async () => {
    if (selectedProducts.length < 2) {
      toast.error('Please select at least 2 products to compare')
      return
    }

    setIsComparing(true)
    
    try {
      const productIds = selectedProducts.map(p => p._id)
      const response = await compareAPI.generateComparison(productIds, null)
      
      setComparisonResult(response.data)
      toast.success('Comparison generated successfully!')
    } catch (error) {
      console.error('Comparison error:', error)
      toast.error(error.response?.data?.message || 'Failed to generate comparison')
    } finally {
      setIsComparing(false)
    }
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price)
  }

  const calculateDiscountedPrice = (price, discount) => {
    return price - (price * discount / 100)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center space-x-3 mb-4 sm:mb-0">
              <ScaleIcon className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Product Comparison</h1>
                <p className="text-gray-600">
                  Compare up to 5 products side by side
                  {selectedProducts.length > 0 && (
                    <span className="ml-2 text-primary font-medium">
                      ({selectedProducts.length} selected)
                    </span>
                  )}
                </p>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setShowSearchModal(true)}
                className="btn btn-outline btn-sm"
                disabled={selectedProducts.length >= 5}
              >
                <PlusIcon className="h-4 w-4 mr-2" />
                Add Product
              </button>
              
              {selectedProducts.length >= 2 && (
                <button
                  onClick={handleCompare}
                  disabled={isComparing}
                  className="btn btn-primary btn-sm"
                >
                  {isComparing ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Comparing...
                    </>
                  ) : (
                    <>
                      <ScaleIcon className="h-4 w-4 mr-2" />
                      Compare Products
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {selectedProducts.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ScaleIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No products selected for comparison
            </h2>
            <p className="text-gray-600 mb-6">
              Add products to compare their features, prices, and specifications
            </p>
            <button
              onClick={() => setShowSearchModal(true)}
              className="btn btn-primary"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              Add Products
            </button>
          </div>
        ) : (
          <>
            {/* Selected Products */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Selected Products</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {selectedProducts.map((product) => {
                  const discountedPrice = product.discount > 0 
                    ? calculateDiscountedPrice(product.price, product.discount)
                    : product.price
                  
                  return (
                    <div key={product._id} className="relative border border-gray-200 rounded-lg p-4">
                      {/* Remove Button */}
                      <button
                        onClick={() => removeProductFromComparison(product._id)}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                      >
                        <XMarkIcon className="h-4 w-4" />
                      </button>
                      
                      {/* Product Image */}
                      <div className="aspect-square mb-3">
                        <img
                          src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop'}
                          alt={product.name}
                          className="w-full h-full object-cover rounded"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop'
                          }}
                        />
                      </div>
                      
                      {/* Product Info */}
                      <h3 className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-gray-600 mb-2">{product.brand}</p>
                      
                      {/* Price */}
                      <div className="flex items-center space-x-1">
                        <span className="text-sm font-bold text-gray-900">
                          {formatPrice(discountedPrice)}
                        </span>
                        {product.discount > 0 && (
                          <span className="text-xs text-gray-500 line-through">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
                
                {/* Add More Button */}
                {selectedProducts.length < 5 && (
                  <button
                    onClick={() => setShowSearchModal(true)}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center text-gray-500 hover:border-primary hover:text-primary transition-colors min-h-[200px]"
                  >
                    <PlusIcon className="h-8 w-8 mb-2" />
                    <span className="text-sm font-medium">Add Product</span>
                  </button>
                )}
              </div>
            </div>

            {/* Comparison Result */}
            {comparisonResult && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Comparison Results</h2>
                
                {/* AI Summary */}
                {comparisonResult.aiSummary && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-blue-900 mb-2">AI Analysis</h3>
                    <p className="text-blue-800">{comparisonResult.aiSummary}</p>
                  </div>
                )}
                
                {/* Comparison Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50">
                          Feature
                        </th>
                        {comparisonResult.products.map((product) => (
                          <th key={product._id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[200px]">
                            <div className="flex flex-col items-center space-y-2">
                              <img
                                src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=60&h=60&fit=crop'}
                                alt={product.name}
                                className="h-12 w-12 rounded object-cover"
                              />
                              <span className="line-clamp-2 text-center">{product.name}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {/* Price Comparison */}
                      <tr className="bg-white">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white">
                          Price
                        </td>
                        {comparisonResult.comparison.priceComparison.map((item, index) => (
                          <td key={`price-${index}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            ₹{item.price.toLocaleString()}
                            {item.priceDifference > 0 && (
                              <div className="text-xs text-red-500">+₹{item.priceDifference.toLocaleString()}</div>
                            )}
                          </td>
                        ))}
                      </tr>
                      {/* Rating Comparison */}
                      <tr className="bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-gray-50">
                          Rating
                        </td>
                        {comparisonResult.comparison.ratingComparison.map((item, index) => (
                          <td key={`rating-${index}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.rating}/5 ({item.ratingCount} reviews)
                          </td>
                        ))}
                      </tr>
                      {/* Delivery Comparison */}
                      <tr className="bg-white">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white">
                          Delivery
                        </td>
                        {comparisonResult.comparison.deliveryComparison.map((item, index) => (
                          <td key={`delivery-${index}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.deliveryTime}
                          </td>
                        ))}
                      </tr>
                      {/* Material Comparison */}
                      <tr className="bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-gray-50">
                          Material
                        </td>
                        {comparisonResult.comparison.materialComparison.map((item, index) => (
                          <td key={`material-${index}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.material}
                          </td>
                        ))}
                      </tr>
                      {/* Sustainability Comparison */}
                      <tr className="bg-white">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white">
                          Eco-Friendly
                        </td>
                        {comparisonResult.comparison.sustainabilityComparison.map((item, index) => (
                          <td key={`sustainability-${index}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.isEcoFriendly ? (
                              <span className="text-green-600">✓ Yes</span>
                            ) : (
                              <span className="text-gray-400">✗ No</span>
                            )}
                            {item.sustainabilityTags.length > 0 && (
                              <div className="text-xs text-green-600 mt-1">
                                {item.sustainabilityTags.join(', ')}
                              </div>
                            )}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                {/* AI Recommendation */}
                {comparisonResult.aiRecommendation && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-3">AI Recommendation</h3>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-gray-700">{comparisonResult.aiRecommendation}</p>
                    </div>
                  </div>
                )}
                
                {/* Key Points */}
                {comparisonResult.bulletPoints && comparisonResult.bulletPoints.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Key Comparison Points</h3>
                    <div className="space-y-2">
                      {comparisonResult.bulletPoints.map((point, index) => (
                        <div key={`point-${index}`} className="flex items-start space-x-2">
                          <span className="text-primary">•</span>
                          <span className="text-gray-700">{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Search Modal */}
        {showSearchModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Add Product to Comparison</h2>
                  <button
                    onClick={() => {
                      setShowSearchModal(false)
                      setSearchQuery('')
                      setSearchResults([])
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                {/* Search Input */}
                <div className="relative mb-4">
                  <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Search for products..."
                    className="input input-bordered w-full pl-10"
                    autoFocus
                  />
                </div>
                
                {/* Search Results */}
                <div className="max-h-96 overflow-y-auto">
                  {isSearching ? (
                    <div className="flex items-center justify-center py-8">
                      <LoadingSpinner size="md" />
                    </div>
                  ) : searchResults.length > 0 ? (
                    <div className="space-y-2">
                      {searchResults.map((product) => {
                        const isAlreadySelected = selectedProducts.find(p => p._id === product._id)
                        const discountedPrice = product.discount > 0 
                          ? calculateDiscountedPrice(product.price, product.discount)
                          : product.price
                        
                        return (
                          <div
                            key={product._id}
                            className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              isAlreadySelected
                                ? 'border-gray-300 bg-gray-50 cursor-not-allowed'
                                : 'border-gray-200 hover:border-primary hover:bg-primary/5'
                            }`}
                            onClick={() => !isAlreadySelected && addProductToComparison(product)}
                          >
                            <img
                              src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=60&h=60&fit=crop'}
                              alt={product.name}
                              className="h-12 w-12 rounded object-cover"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=60&h=60&fit=crop'
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-gray-900 line-clamp-1">
                                {product.name}
                              </h3>
                              <p className="text-sm text-gray-600">{product.brand}</p>
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-bold text-gray-900">
                                  {formatPrice(discountedPrice)}
                                </span>
                                {product.discount > 0 && (
                                  <span className="text-xs text-gray-500 line-through">
                                    {formatPrice(product.price)}
                                  </span>
                                )}
                              </div>
                            </div>
                            {isAlreadySelected && (
                              <span className="text-sm text-gray-500">Already added</span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : searchQuery.trim() ? (
                    <div className="text-center py-8 text-gray-500">
                      No products found for "{searchQuery}"
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      Start typing to search for products
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Compare