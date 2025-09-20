import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useWishlist } from '../contexts/WishlistContext'
import { useAuth } from '../contexts/AuthContext'
import { HeartIcon, TrashIcon, ScaleIcon, EyeIcon } from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import axios from 'axios'
import toast from 'react-hot-toast'

const Wishlist = () => {
  const { user } = useAuth()
  const {
    items,
    selectedItems,
    loading,
    error,
    fetchWishlist,
    removeFromWishlist,
    clearWishlist,
    toggleItemSelection,
    selectedCount,
    totalItems
  } = useWishlist()
  
  const [isComparing, setIsComparing] = useState(false)
  const [comparisonResult, setComparisonResult] = useState(null)
  const [showComparison, setShowComparison] = useState(false)
  const [sortBy, setSortBy] = useState('dateAdded')
  const [filterBy, setFilterBy] = useState('all')

  // Fetch wishlist on component mount
  useEffect(() => {
    if (user) {
      fetchWishlist()
    }
  }, [user, fetchWishlist])

  // Filter and sort items
  const filteredAndSortedItems = items
    .filter(item => {
      // First check if item and product exist
      if (!item || !item.product) return false
      
      if (filterBy === 'all') return true
      if (filterBy === 'inStock') return item.product.stock > 0
      if (filterBy === 'outOfStock') return item.product.stock === 0
      if (filterBy === 'onSale') return item.product.discount > 0
      return true
    })
    .sort((a, b) => {
      // Add null checks for sorting as well
      if (!a || !a.product || !b || !b.product) return 0
      
      switch (sortBy) {
        case 'dateAdded':
          return new Date(b.dateAdded) - new Date(a.dateAdded)
        case 'priceAsc':
          return a.product.price - b.product.price
        case 'priceDesc':
          return b.product.price - a.product.price
        case 'name':
          return a.product.name.localeCompare(b.product.name)
        case 'rating':
          return (b.product.rating || 0) - (a.product.rating || 0)
        default:
          return 0
      }
    })

  const handleRemoveItem = async (productId) => {
    try {
      await removeFromWishlist(productId)
      toast.success('Item removed from wishlist')
    } catch (error) {
      toast.error('Failed to remove item')
    }
  }

  const handleClearWishlist = async () => {
    if (window.confirm('Are you sure you want to clear your entire wishlist?')) {
      try {
        await clearWishlist()
        toast.success('Wishlist cleared successfully')
      } catch (error) {
        toast.error('Failed to clear wishlist')
      }
    }
  }

  const handleCompareSelected = async () => {
    if (selectedCount < 2) {
      toast.error('Please select at least 2 items to compare')
      return
    }

    if (selectedCount > 5) {
      toast.error('You can compare up to 5 items at once')
      return
    }

    setIsComparing(true)
    
    try {
      const selectedProductIds = Object.keys(selectedItems).filter(id => selectedItems[id])
      
      const response = await axios.post('compare/wishlist', {
        productIds: selectedProductIds
      })
      
      setComparisonResult(response.data)
      setShowComparison(true)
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => fetchWishlist()}
            className="btn btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center space-x-3 mb-4 sm:mb-0">
              <HeartSolidIcon className="h-8 w-8 text-red-500" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>
                <p className="text-gray-600">
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} saved
                  {selectedCount > 0 && (
                    <span className="ml-2 text-primary font-medium">
                      ({selectedCount} selected)
                    </span>
                  )}
                </p>
              </div>
            </div>
            
            {totalItems > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedCount >= 2 && (
                  <button
                    onClick={handleCompareSelected}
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
                        Compare ({selectedCount})
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={handleClearWishlist}
                  className="btn btn-outline btn-sm text-red-600 border-red-600 hover:bg-red-600 hover:text-white"
                >
                  <TrashIcon className="h-4 w-4 mr-2" />
                  Clear All
                </button>
              </div>
            )}
          </div>
        </div>

        {totalItems === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <HeartIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Your wishlist is empty
            </h2>
            <p className="text-gray-600 mb-6">
              Save items you love to your wishlist and compare them later
            </p>
            <Link to="/" className="btn btn-primary">
              Start Shopping
            </Link>
          </div>
        ) : (
          <>
            {/* Filters and Sort */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                <div className="flex flex-wrap gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Filter by
                    </label>
                    <select
                      value={filterBy}
                      onChange={(e) => setFilterBy(e.target.value)}
                      className="input input-bordered input-sm"
                    >
                      <option value="all">All Items</option>
                      <option value="inStock">In Stock</option>
                      <option value="outOfStock">Out of Stock</option>
                      <option value="onSale">On Sale</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sort by
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="input input-bordered input-sm"
                    >
                      <option value="dateAdded">Date Added</option>
                      <option value="priceAsc">Price: Low to High</option>
                      <option value="priceDesc">Price: High to Low</option>
                      <option value="name">Name</option>
                      <option value="rating">Rating</option>
                    </select>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600">
                  Showing {filteredAndSortedItems.length} of {totalItems} items
                </div>
              </div>
            </div>

            {/* Wishlist Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAndSortedItems.map((item) => {
                // Add null check for item.product
                if (!item || !item.product) {
                  return null
                }
                
                const product = item.product
                const discountedPrice = product.discount > 0 
                  ? calculateDiscountedPrice(product.price, product.discount)
                  : product.price
                
                return (
                  <div key={item._id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    {/* Selection Checkbox */}
                    <div className="absolute top-2 left-2 z-10">
                      <input
                        type="checkbox"
                        checked={selectedItems[product._id] || false}
                        onChange={() => toggleItemSelection(product._id)}
                        className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                    </div>
                    
                    {/* Product Image */}
                    <div className="relative aspect-square">
                      <img
                        src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=300&fit=crop'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=300&fit=crop'
                        }}
                      />
                      
                      {/* Stock Status */}
                      {product.stock === 0 && (
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <span className="text-white font-semibold">Out of Stock</span>
                        </div>
                      )}
                      
                      {/* Discount Badge */}
                      {product.discount > 0 && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-semibold">
                          {product.discount}% OFF
                        </div>
                      )}
                    </div>
                    
                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                        {product.name}
                      </h3>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {product.brand}
                      </p>
                      
                      {/* Price */}
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="text-lg font-bold text-gray-900">
                          {formatPrice(discountedPrice)}
                        </span>
                        {product.discount > 0 && (
                          <span className="text-sm text-gray-500 line-through">
                            {formatPrice(product.price)}
                          </span>
                        )}
                      </div>
                      
                      {/* Rating */}
                      {product.rating && (
                        <div className="flex items-center mb-3">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <svg
                                key={i}
                                className={`h-4 w-4 ${
                                  i < Math.floor(product.rating)
                                    ? 'text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                            ))}
                          </div>
                          <span className="ml-1 text-sm text-gray-600">
                            ({product.rating})
                          </span>
                        </div>
                      )}
                      
                      {/* Sustainability Badge */}
                      {product.sustainability?.ecoFriendly && (
                        <div className="mb-3">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            🌱 Eco-Friendly
                          </span>
                        </div>
                      )}
                      
                      {/* Date Added */}
                      <p className="text-xs text-gray-500 mb-3">
                        Added {new Date(item.dateAdded).toLocaleDateString()}
                      </p>
                      
                      {/* Actions */}
                      <div className="flex space-x-2">
                        <Link
                          to={`/product/${product._id}`}
                          className="flex-1 btn btn-outline btn-sm"
                        >
                          <EyeIcon className="h-4 w-4 mr-1" />
                          View
                        </Link>
                        <button
                          onClick={() => handleRemoveItem(product._id)}
                          className="btn btn-outline btn-sm text-red-600 border-red-600 hover:bg-red-600 hover:text-white"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* Comparison Modal */}
        {showComparison && comparisonResult && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Product Comparison</h2>
                  <button
                    onClick={() => setShowComparison(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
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
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Feature
                        </th>
                        {comparisonResult.products.map((product) => (
                          <th key={product._id} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <div className="flex items-center space-x-2">
                              <img
                                src={product.images?.[0]?.url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=40&h=40&fit=crop'}
                                alt={product.name}
                                className="h-10 w-10 rounded object-cover"
                              />
                              <span className="line-clamp-2">{product.name}</span>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {comparisonResult.comparison.map((row, index) => (
                        <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {row.feature}
                          </td>
                          {row.values.map((value, valueIndex) => (
                            <td key={valueIndex} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {value}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Recommendations */}
                {comparisonResult.recommendations && comparisonResult.recommendations.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Recommendations</h3>
                    <div className="space-y-2">
                      {comparisonResult.recommendations.map((rec, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <span className="text-primary">•</span>
                          <span className="text-gray-700">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Wishlist