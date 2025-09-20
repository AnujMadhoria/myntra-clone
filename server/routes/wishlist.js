const express = require('express');
const { body, validationResult } = require('express-validator');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/wishlist
// @desc    Get user's wishlist
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOrCreateForUser(req.user._id);
    
    // Transform items to include product data properly
    const transformedItems = wishlist.items.map(item => ({
      _id: item._id,
      product: item.productId, // The populated product data
      addedAt: item.addedAt,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      notes: item.notes,
      priority: item.priority
    }));
    
    res.json({
      items: transformedItems,
      itemCount: wishlist.itemCount,
      wishlist: {
        ...wishlist.toObject(),
        items: transformedItems
      }
    });
  } catch (error) {
    console.error('Wishlist fetch error:', error);
    res.status(500).json({ message: 'Server error fetching wishlist' });
  }
});

// @route   POST /api/wishlist
// @desc    Add item to wishlist
// @access  Private
router.post('/', [
  auth,
  body('productId')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('selectedSize')
    .optional()
    .trim()
    .isLength({ max: 10 })
    .withMessage('Selected size cannot exceed 10 characters'),
  body('selectedColor')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Selected color cannot exceed 20 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { productId, selectedSize, selectedColor, notes, priority } = req.body;

    // Check if product exists and is active
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (!product.isActive) {
      return res.status(400).json({ message: 'Product is not available' });
    }

    // Get or create wishlist
    const wishlist = await Wishlist.findOrCreateForUser(req.user._id);

    // Check if item already exists
    const existingItem = wishlist.items.find(item => 
      item.productId.toString() === productId
    );

    if (existingItem) {
      return res.status(400).json({ 
        message: 'Product already in wishlist',
        itemId: existingItem._id
      });
    }

    // Add item to wishlist
    await wishlist.addItem(productId, {
      selectedSize,
      selectedColor,
      notes,
      priority
    });

    // Populate and return updated wishlist
    const updatedWishlist = await Wishlist.findById(wishlist._id)
      .populate('items.productId');

    // Transform items to include product data properly
    const transformedItems = updatedWishlist.items.map(item => ({
      _id: item._id,
      product: item.productId, // The populated product data
      addedAt: item.addedAt,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      notes: item.notes,
      priority: item.priority
    }));

    res.status(201).json({
      message: 'Product added to wishlist successfully',
      wishlist: {
        ...updatedWishlist.toObject(),
        items: transformedItems
      },
      itemCount: updatedWishlist.itemCount
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({ message: 'Server error adding to wishlist' });
  }
});

// @route   DELETE /api/wishlist/:productId
// @desc    Remove item from wishlist
// @access  Private
router.delete('/:productId', auth, async (req, res) => {
  try {
    const { productId } = req.params;

    // Validate productId
    if (!productId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    // Get user's wishlist
    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    // Check if item exists in wishlist
    const itemExists = wishlist.hasProduct(productId);
    if (!itemExists) {
      return res.status(404).json({ message: 'Product not found in wishlist' });
    }

    // Remove item from wishlist
    await wishlist.removeItem(productId);

    // Populate and return updated wishlist
    const updatedWishlist = await Wishlist.findById(wishlist._id)
      .populate('items.productId');

    // Transform items to include product data properly
    const transformedItems = updatedWishlist.items.map(item => ({
      _id: item._id,
      product: item.productId, // The populated product data
      addedAt: item.addedAt,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      notes: item.notes,
      priority: item.priority
    }));

    res.json({
      message: 'Product removed from wishlist successfully',
      wishlist: {
        ...updatedWishlist.toObject(),
        items: transformedItems
      },
      itemCount: updatedWishlist.itemCount
    });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ message: 'Server error removing from wishlist' });
  }
});

// @route   PUT /api/wishlist/:productId
// @desc    Update wishlist item
// @access  Private
router.put('/:productId', [
  auth,
  body('selectedSize')
    .optional()
    .trim()
    .isLength({ max: 10 })
    .withMessage('Selected size cannot exceed 10 characters'),
  body('selectedColor')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Selected color cannot exceed 20 characters'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { productId } = req.params;
    const { selectedSize, selectedColor, notes, priority } = req.body;

    // Validate productId
    if (!productId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    // Get user's wishlist
    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    // Find the item to update
    const item = wishlist.items.find(item => 
      item.productId.toString() === productId
    );

    if (!item) {
      return res.status(404).json({ message: 'Product not found in wishlist' });
    }

    // Update item properties
    if (selectedSize !== undefined) item.selectedSize = selectedSize;
    if (selectedColor !== undefined) item.selectedColor = selectedColor;
    if (notes !== undefined) item.notes = notes;
    if (priority !== undefined) item.priority = priority;

    await wishlist.save();

    // Populate and return updated wishlist
    const updatedWishlist = await Wishlist.findById(wishlist._id)
      .populate('items.productId');

    res.json({
      message: 'Wishlist item updated successfully',
      wishlist: updatedWishlist,
      itemCount: updatedWishlist.itemCount
    });
  } catch (error) {
    console.error('Update wishlist item error:', error);
    res.status(500).json({ message: 'Server error updating wishlist item' });
  }
});

// @route   POST /api/wishlist/clear
// @desc    Clear all items from wishlist
// @access  Private
router.post('/clear', auth, async (req, res) => {
  try {
    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    if (!wishlist) {
      return res.status(404).json({ message: 'Wishlist not found' });
    }

    wishlist.items = [];
    await wishlist.save();

    res.json({
      message: 'Wishlist cleared successfully',
      wishlist,
      itemCount: 0
    });
  } catch (error) {
    console.error('Clear wishlist error:', error);
    res.status(500).json({ message: 'Server error clearing wishlist' });
  }
});

// @route   GET /api/wishlist/check/:productId
// @desc    Check if product is in wishlist
// @access  Private
router.get('/check/:productId', auth, async (req, res) => {
  try {
    const { productId } = req.params;

    // Validate productId
    if (!productId.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    const wishlist = await Wishlist.findOne({ userId: req.user._id });
    const inWishlist = wishlist ? wishlist.hasProduct(productId) : false;

    res.json({ inWishlist });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({ message: 'Server error checking wishlist' });
  }
});

// @route   GET /api/wishlist/priority/:priority
// @desc    Get wishlist items by priority
// @access  Private
router.get('/priority/:priority', auth, async (req, res) => {
  try {
    const { priority } = req.params;

    if (!['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority level' });
    }

    const wishlist = await Wishlist.findOne({ userId: req.user._id })
      .populate('items.productId');

    if (!wishlist) {
      return res.json({ items: [] });
    }

    const items = wishlist.getItemsByPriority(priority);

    res.json({ items, count: items.length });
  } catch (error) {
    console.error('Get wishlist by priority error:', error);
    res.status(500).json({ message: 'Server error fetching wishlist by priority' });
  }
});

module.exports = router;