const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product ID is required']
    },
    addedAt: {
      type: Date,
      default: Date.now
    },
    selectedSize: {
      type: String,
      trim: true
    },
    selectedColor: {
      type: String,
      trim: true
    },
    notes: {
      type: String,
      maxlength: [200, 'Notes cannot exceed 200 characters']
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    }
  }],
  name: {
    type: String,
    default: 'My Wishlist',
    trim: true,
    maxlength: [50, 'Wishlist name cannot exceed 50 characters']
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters']
  }
}, {
  timestamps: true
});

// Index for efficient queries
wishlistSchema.index({ userId: 1 });
wishlistSchema.index({ 'items.productId': 1 });
wishlistSchema.index({ userId: 1, 'items.productId': 1 }, { unique: true });

// Virtual for item count
wishlistSchema.virtual('itemCount').get(function() {
  return this.items.length;
});

// Method to add item to wishlist
wishlistSchema.methods.addItem = function(productId, options = {}) {
  const existingItem = this.items.find(item => 
    item.productId.toString() === productId.toString()
  );
  
  if (existingItem) {
    // Update existing item
    if (options.selectedSize) existingItem.selectedSize = options.selectedSize;
    if (options.selectedColor) existingItem.selectedColor = options.selectedColor;
    if (options.notes) existingItem.notes = options.notes;
    if (options.priority) existingItem.priority = options.priority;
    existingItem.addedAt = new Date();
  } else {
    // Add new item
    this.items.push({
      productId,
      selectedSize: options.selectedSize,
      selectedColor: options.selectedColor,
      notes: options.notes,
      priority: options.priority || 'medium'
    });
  }
  
  return this.save();
};

// Method to remove item from wishlist
wishlistSchema.methods.removeItem = function(productId) {
  this.items = this.items.filter(item => 
    item.productId.toString() !== productId.toString()
  );
  return this.save();
};

// Method to check if product is in wishlist
wishlistSchema.methods.hasProduct = function(productId) {
  return this.items.some(item => 
    item.productId.toString() === productId.toString()
  );
};

// Method to get items by priority
wishlistSchema.methods.getItemsByPriority = function(priority) {
  return this.items.filter(item => item.priority === priority);
};

// Static method to find or create wishlist for user
wishlistSchema.statics.findOrCreateForUser = async function(userId) {
  let wishlist = await this.findOne({ userId }).populate('items.productId');
  
  if (!wishlist) {
    wishlist = new this({ userId });
    await wishlist.save();
    wishlist = await this.findOne({ userId }).populate('items.productId');
  }
  
  return wishlist;
};

// Ensure virtuals are included in JSON
wishlistSchema.set('toJSON', { virtuals: true });
wishlistSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);