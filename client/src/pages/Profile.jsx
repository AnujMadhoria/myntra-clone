import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { UserIcon, CogIcon, HeartIcon, ShoppingBagIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import toast from 'react-hot-toast'

const Profile = () => {
  const { user, updateProfile, changePassword, loading } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  
  // Profile form data
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    preferences: {
      budget: '',
      ecoFriendly: false,
      categories: []
    }
  })

  // Password change form data
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  
  const [formErrors, setFormErrors] = useState({})

  // Available categories and budget options
  const availableCategories = [
    { value: 'men', label: 'Men\'s Fashion' },
    { value: 'women', label: 'Women\'s Fashion' },
    { value: 'kids', label: 'Kids Fashion' },
    { value: 'home', label: 'Home & Living' },
    { value: 'beauty', label: 'Beauty & Personal Care' },
    { value: 'studio', label: 'Studio Collection' }
  ]

  const budgetOptions = [
    { value: 'budget', label: 'Budget Friendly (Under ₹1000)' },
    { value: 'mid-range', label: 'Mid Range (₹1000-₹5000)' },
    { value: 'premium', label: 'Premium (Above ₹5000)' },
    { value: 'no-preference', label: 'No Preference' }
  ]

  // Initialize profile data when user data is available
  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        preferences: {
          budget: user.preferences?.budget || '',
          ecoFriendly: user.preferences?.ecoFriendly || false,
          categories: user.preferences?.categories || []
        }
      })
    }
  }, [user])

  // Clear form errors when data changes
  useEffect(() => {
    if (Object.keys(formErrors).length > 0) {
      setFormErrors({})
    }
  }, [profileData, passwordData])

  const validateProfileForm = () => {
    const errors = {}

    if (!profileData.name.trim()) {
      errors.name = 'Name is required'
    } else if (profileData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters'
    }

    if (!profileData.email) {
      errors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(profileData.email)) {
      errors.email = 'Please enter a valid email address'
    }

    return errors
  }

  const validatePasswordForm = () => {
    const errors = {}

    if (!passwordData.currentPassword) {
      errors.currentPassword = 'Current password is required'
    }

    if (!passwordData.newPassword) {
      errors.newPassword = 'New password is required'
    } else if (passwordData.newPassword.length < 6) {
      errors.newPassword = 'Password must be at least 6 characters'
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordData.newPassword)) {
      errors.newPassword = 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    }

    if (!passwordData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password'
    } else if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match'
    }

    if (passwordData.currentPassword === passwordData.newPassword) {
      errors.newPassword = 'New password must be different from current password'
    }

    return errors
  }

  const handleProfileChange = (e) => {
    const { name, value, type, checked } = e.target
    
    if (name.startsWith('preferences.')) {
      const prefKey = name.split('.')[1]
      setProfileData(prev => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          [prefKey]: type === 'checkbox' ? checked : value
        }
      }))
    } else {
      setProfileData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }))
    }
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleCategoryChange = (categoryValue) => {
    setProfileData(prev => {
      const currentCategories = prev.preferences.categories
      const isSelected = currentCategories.includes(categoryValue)
      
      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          categories: isSelected
            ? currentCategories.filter(cat => cat !== categoryValue)
            : [...currentCategories, categoryValue]
        }
      }
    })
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    
    const errors = validateProfileForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setIsSaving(true)
    
    try {
      const result = await updateProfile({
        name: profileData.name.trim(),
        email: profileData.email.toLowerCase().trim(),
        preferences: profileData.preferences
      })
      
      if (result.success) {
        toast.success('Profile updated successfully!')
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Profile update error:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    const errors = validatePasswordForm()
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    setIsChangingPassword(true)
    
    try {
      const result = await changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      })
      
      if (result.success) {
        toast.success('Password changed successfully!')
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      }
    } catch (error) {
      console.error('Password change error:', error)
    } finally {
      setIsChangingPassword(false)
    }
  }

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }))
  }

  const tabs = [
    { id: 'profile', name: 'Profile', icon: UserIcon },
    { id: 'preferences', name: 'Preferences', icon: CogIcon },
    { id: 'security', name: 'Security', icon: ShoppingBagIcon }
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="h-16 w-16 bg-primary rounded-full flex items-center justify-center">
              <UserIcon className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user?.name}</h1>
              <p className="text-gray-600">{user?.email}</p>
              <p className="text-sm text-gray-500">
                Member since {new Date(user?.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-left transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span>{tab.name}</span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="btn btn-outline btn-sm"
                      >
                        Edit Profile
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleProfileSubmit}>
                    <div className="space-y-4">
                      {/* Name Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          value={profileData.name}
                          onChange={handleProfileChange}
                          disabled={!isEditing}
                          className={`input input-bordered w-full ${
                            formErrors.name ? 'border-red-500' : ''
                          } ${!isEditing ? 'bg-gray-50' : ''}`}
                        />
                        {formErrors.name && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                        )}
                      </div>

                      {/* Email Field */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={profileData.email}
                          onChange={handleProfileChange}
                          disabled={!isEditing}
                          className={`input input-bordered w-full ${
                            formErrors.email ? 'border-red-500' : ''
                          } ${!isEditing ? 'bg-gray-50' : ''}`}
                        />
                        {formErrors.email && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                        )}
                      </div>
                    </div>

                    {isEditing && (
                      <div className="flex space-x-3 mt-6">
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="btn btn-primary"
                        >
                          {isSaving ? (
                            <>
                              <LoadingSpinner size="sm" className="mr-2" />
                              Saving...
                            </>
                          ) : (
                            'Save Changes'
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditing(false)
                            setFormErrors({})
                            // Reset form data
                            setProfileData({
                              name: user?.name || '',
                              email: user?.email || '',
                              preferences: {
                                budget: user?.preferences?.budget || '',
                                ecoFriendly: user?.preferences?.ecoFriendly || false,
                                categories: user?.preferences?.categories || []
                              }
                            })
                          }}
                          className="btn btn-outline"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              )}

              {/* Preferences Tab */}
              {activeTab === 'preferences' && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Shopping Preferences</h2>
                  
                  <form onSubmit={handleProfileSubmit}>
                    <div className="space-y-6">
                      {/* Budget Preference */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Budget Preference
                        </label>
                        <select
                          name="preferences.budget"
                          value={profileData.preferences.budget}
                          onChange={handleProfileChange}
                          disabled={!isEditing}
                          className={`input input-bordered w-full ${!isEditing ? 'bg-gray-50' : ''}`}
                        >
                          <option value="">Select your budget preference</option>
                          {budgetOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Eco-Friendly Preference */}
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            name="preferences.ecoFriendly"
                            checked={profileData.preferences.ecoFriendly}
                            onChange={handleProfileChange}
                            disabled={!isEditing}
                            className="mr-3 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                          />
                          <span className="text-sm text-gray-700">
                            I prefer eco-friendly and sustainable products
                          </span>
                        </label>
                      </div>

                      {/* Category Preferences */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          Interested Categories
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {availableCategories.map((category) => (
                            <label key={category.value} className="flex items-center">
                              <input
                                type="checkbox"
                                checked={profileData.preferences.categories.includes(category.value)}
                                onChange={() => handleCategoryChange(category.value)}
                                disabled={!isEditing}
                                className="mr-2 h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                              />
                              <span className="text-sm text-gray-700">{category.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-3 mt-6">
                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => setIsEditing(true)}
                          className="btn btn-outline"
                        >
                          Edit Preferences
                        </button>
                      ) : (
                        <>
                          <button
                            type="submit"
                            disabled={isSaving}
                            className="btn btn-primary"
                          >
                            {isSaving ? (
                              <>
                                <LoadingSpinner size="sm" className="mr-2" />
                                Saving...
                              </>
                            ) : (
                              'Save Preferences'
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="btn btn-outline"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">Change Password</h2>
                  
                  <form onSubmit={handlePasswordSubmit}>
                    <div className="space-y-4">
                      {/* Current Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Current Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.current ? 'text' : 'password'}
                            name="currentPassword"
                            value={passwordData.currentPassword}
                            onChange={handlePasswordChange}
                            className={`input input-bordered w-full pr-10 ${
                              formErrors.currentPassword ? 'border-red-500' : ''
                            }`}
                            placeholder="Enter your current password"
                          />
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility('current')}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          >
                            {showPasswords.current ? (
                              <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                            ) : (
                              <EyeIcon className="h-5 w-5 text-gray-400" />
                            )}
                          </button>
                        </div>
                        {formErrors.currentPassword && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.currentPassword}</p>
                        )}
                      </div>

                      {/* New Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          New Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.new ? 'text' : 'password'}
                            name="newPassword"
                            value={passwordData.newPassword}
                            onChange={handlePasswordChange}
                            className={`input input-bordered w-full pr-10 ${
                              formErrors.newPassword ? 'border-red-500' : ''
                            }`}
                            placeholder="Enter your new password"
                          />
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility('new')}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          >
                            {showPasswords.new ? (
                              <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                            ) : (
                              <EyeIcon className="h-5 w-5 text-gray-400" />
                            )}
                          </button>
                        </div>
                        {formErrors.newPassword && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.newPassword}</p>
                        )}
                      </div>

                      {/* Confirm New Password */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Confirm New Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPasswords.confirm ? 'text' : 'password'}
                            name="confirmPassword"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            className={`input input-bordered w-full pr-10 ${
                              formErrors.confirmPassword ? 'border-red-500' : ''
                            }`}
                            placeholder="Confirm your new password"
                          />
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility('confirm')}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          >
                            {showPasswords.confirm ? (
                              <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                            ) : (
                              <EyeIcon className="h-5 w-5 text-gray-400" />
                            )}
                          </button>
                        </div>
                        {formErrors.confirmPassword && (
                          <p className="mt-1 text-sm text-red-600">{formErrors.confirmPassword}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="btn btn-primary mt-6"
                    >
                      {isChangingPassword ? (
                        <>
                          <LoadingSpinner size="sm" className="mr-2" />
                          Changing Password...
                        </>
                      ) : (
                        'Change Password'
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile