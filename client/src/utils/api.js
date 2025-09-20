import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      
      // Only redirect if not already on login/register page
      if (!window.location.pathname.includes('/login') && 
          !window.location.pathname.includes('/register')) {
        window.location.href = '/login'
      }
    }
    
    // Handle network errors
    if (!error.response) {
      error.message = 'Network error. Please check your connection.'
    }
    
    return Promise.reject(error)
  }
)

export default api

// Export common API methods for convenience
export const apiMethods = {
  get: (url, config) => api.get(url, config),
  post: (url, data, config) => api.post(url, data, config),
  put: (url, data, config) => api.put(url, data, config),
  patch: (url, data, config) => api.patch(url, data, config),
  delete: (url, config) => api.delete(url, config)
}

// API endpoints
export const endpoints = {
  // Auth endpoints
  auth: {
    register: '/api/auth/register',
    login: '/api/auth/login',
    profile: '/api/auth/profile',
    updateProfile: '/api/auth/profile',
    changePassword: '/api/auth/change-password'
  },
  
  // Product endpoints
  products: {
    list: '/api/products',
    detail: (id) => `/api/products/${id}`,
    search: '/api/products/search',
    brands: '/api/products/brands',
    categories: '/api/products/categories'
  },
  
  // Wishlist endpoints
  wishlist: {
    list: '/api/wishlist',
    add: '/api/wishlist/add',
    remove: (id) => `/api/wishlist/remove/${id}`,
    clear: '/api/wishlist/clear',
    update: (id) => `/api/wishlist/update/${id}`
  },
  
  // Compare endpoints
  compare: {
    generate: '/api/compare'
  }
}

// Helper functions for common API operations
export const authAPI = {
  register: (userData) => api.post(endpoints.auth.register, userData),
  login: (credentials) => api.post(endpoints.auth.login, credentials),
  getProfile: () => api.get(endpoints.auth.profile),
  updateProfile: (userData) => api.put(endpoints.auth.updateProfile, userData),
  changePassword: (passwordData) => api.post(endpoints.auth.changePassword, passwordData)
}

export const productsAPI = {
  getProducts: (params) => api.get(endpoints.products.list, { params }),
  getProduct: (id) => api.get(endpoints.products.detail(id)),
  searchProducts: (query, params) => api.get(endpoints.products.search, { 
    params: { q: query, ...params } 
  }),
  getBrands: (category) => api.get(endpoints.products.brands, { 
    params: category ? { category } : {} 
  }),
  getCategories: () => api.get(endpoints.products.categories)
}

export const wishlistAPI = {
  getWishlist: () => api.get(endpoints.wishlist.list),
  addToWishlist: (productId) => api.post(endpoints.wishlist.add, { productId }),
  removeFromWishlist: (productId) => api.delete(endpoints.wishlist.remove(productId)),
  clearWishlist: () => api.delete(endpoints.wishlist.clear),
  updateWishlistItem: (productId, updates) => api.patch(endpoints.wishlist.update(productId), updates)
}

export const compareAPI = {
  generateComparison: (productIds, preferences) => api.post(endpoints.compare.generate, {
    productIds,
    preferences
  })
}