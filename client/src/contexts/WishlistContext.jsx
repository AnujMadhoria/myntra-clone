import { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { useAuth } from './AuthContext'

const WishlistContext = createContext()

// Wishlist reducer
const wishlistReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      }
    case 'SET_WISHLIST':
      return {
        ...state,
        items: action.payload,
        loading: false
      }
    case 'ADD_ITEM':
      return {
        ...state,
        items: [...state.items, action.payload]
      }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item._id !== action.payload)
      }
    case 'UPDATE_ITEM':
      return {
        ...state,
        items: state.items.map(item => 
          item._id === action.payload._id ? action.payload : item
        )
      }
    case 'CLEAR_WISHLIST':
      return {
        ...state,
        items: []
      }
    case 'SET_SELECTED_ITEMS':
      return {
        ...state,
        selectedItems: action.payload
      }
    case 'TOGGLE_ITEM_SELECTION':
      const itemId = action.payload
      const isSelected = state.selectedItems.includes(itemId)
      return {
        ...state,
        selectedItems: isSelected 
          ? state.selectedItems.filter(id => id !== itemId)
          : [...state.selectedItems, itemId]
      }
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      }
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      }
    default:
      return state
  }
}

// Initial state
const initialState = {
  items: [],
  selectedItems: [],
  loading: false,
  error: null
}

// Wishlist Provider Component
export const WishlistProvider = ({ children }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState)
  const { user } = useAuth()

  // Load wishlist when user changes
  useEffect(() => {
    if (user) {
      fetchWishlist()
    } else {
      dispatch({ type: 'CLEAR_WISHLIST' })
      dispatch({ type: 'SET_SELECTED_ITEMS', payload: [] })
    }
  }, [user])

  // Fetch wishlist
  const fetchWishlist = useCallback(async () => {
    if (!user) return
    
    try {
      dispatch({ type: 'SET_LOADING', payload: true })
      const response = await axios.get('wishlist')
      dispatch({ type: 'SET_WISHLIST', payload: response.data.items || [] })
    } catch (error) {
      console.error('Failed to fetch wishlist:', error)
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load wishlist' })
    }
  }, [user])

  // Add item to wishlist
  const addToWishlist = useCallback(async (productId, options = {}) => {
    if (!user) {
      toast.error('Please login to add items to wishlist')
      return { success: false }
    }

    try {
      const response = await axios.post('wishlist', {
        productId,
        ...options
      })
      
      dispatch({ type: 'ADD_ITEM', payload: response.data.item })
      toast.success('Added to wishlist!')
      return { success: true }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to add to wishlist'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [user])

  // Remove item from wishlist
  const removeFromWishlist = useCallback(async (itemId) => {
    try {
      await axios.delete(`wishlist/${itemId}`)
      dispatch({ type: 'REMOVE_ITEM', payload: itemId })
      
      // Remove from selected items if it was selected
      dispatch({ 
        type: 'SET_SELECTED_ITEMS', 
        payload: state.selectedItems.filter(id => id !== itemId)
      })
      
      toast.success('Removed from wishlist')
      return { success: true }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to remove from wishlist'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [state.selectedItems])

  // Update wishlist item
  const updateWishlistItem = useCallback(async (itemId, updates) => {
    try {
      const response = await axios.put(`wishlist/${itemId}`, updates)
      dispatch({ type: 'UPDATE_ITEM', payload: response.data.item })
      toast.success('Wishlist item updated')
      return { success: true }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to update wishlist item'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [])

  // Clear entire wishlist
  const clearWishlist = useCallback(async () => {
    try {
      await axios.delete('wishlist')
      dispatch({ type: 'CLEAR_WISHLIST' })
      dispatch({ type: 'SET_SELECTED_ITEMS', payload: [] })
      toast.success('Wishlist cleared')
      return { success: true }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to clear wishlist'
      toast.error(errorMessage)
      return { success: false, error: errorMessage }
    }
  }, [])

  // Check if product is in wishlist
  const isInWishlist = useCallback((productId) => {
    return state.items.some(item => item && item.productId && item.productId._id === productId)
  }, [state.items])

  // Get wishlist item by product ID
  const getWishlistItem = useCallback((productId) => {
    return state.items.find(item => item && item.productId && item.productId._id === productId)
  }, [state.items])

  // Toggle item selection for comparison
  const toggleItemSelection = useCallback((itemId) => {
    dispatch({ type: 'TOGGLE_ITEM_SELECTION', payload: itemId })
  }, [])

  // Select all items
  const selectAllItems = useCallback(() => {
    const allItemIds = state.items.filter(item => item).map(item => item._id)
    dispatch({ type: 'SET_SELECTED_ITEMS', payload: allItemIds })
  }, [state.items])

  // Clear all selections
  const clearSelection = useCallback(() => {
    dispatch({ type: 'SET_SELECTED_ITEMS', payload: [] })
  }, [])

  // Get selected items with full product data
  const getSelectedItems = useCallback(() => {
    return state.items.filter(item => item && state.selectedItems.includes(item._id))
  }, [state.items, state.selectedItems])

  // Filter items by priority
  const getItemsByPriority = useCallback((priority) => {
    return state.items.filter(item => item && item.priority === priority)
  }, [state.items])

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' })
  }, [])

  const value = {
    items: state.items,
    selectedItems: state.selectedItems,
    loading: state.loading,
    error: state.error,
    fetchWishlist,
    addToWishlist,
    removeFromWishlist,
    updateWishlistItem,
    clearWishlist,
    isInWishlist,
    getWishlistItem,
    toggleItemSelection,
    selectAllItems,
    clearSelection,
    getSelectedItems,
    getItemsByPriority,
    clearError,
    // Computed values
    itemCount: state.items.length,
    selectedCount: state.selectedItems.length,
    hasItems: state.items.length > 0,
    hasSelection: state.selectedItems.length > 0
  }

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  )
}

// Custom hook to use wishlist context
export const useWishlist = () => {
  const context = useContext(WishlistContext)
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider')
  }
  return context
}