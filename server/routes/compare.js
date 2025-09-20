const express = require('express');
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const Wishlist = require('../models/Wishlist');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Helper function to call AI API
const callAIAPI = async (prompt, productData) => {
  try {
    const aiApiKey = process.env.AI_API_KEY;
    const aiApiUrl = process.env.AI_API_URL;
    const aiModel = process.env.AI_MODEL || 'gpt-4o-mini';

    if (!aiApiKey || !aiApiUrl) {
      throw new Error('AI API configuration missing');
    }

    // OpenAI API format
    if (aiApiUrl.includes('openai.com')) {
      const response = await axios.post(
        aiApiUrl,
        {
          model: aiModel,
          messages: [
            {
              role: 'system',
              content: 'You are a helpful shopping assistant that provides concise product comparisons and recommendations.'
            },
            {
              role: 'user',
              content: `${prompt}\n\nProduct Data: ${JSON.stringify(productData, null, 2)}`
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${aiApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content;
    }
    // HuggingFace API format
    else if (aiApiUrl.includes('huggingface.co')) {
      const response = await axios.post(
        aiApiUrl,
        {
          inputs: `${prompt}\n\nProduct Data: ${JSON.stringify(productData, null, 2)}`,
          parameters: {
            max_length: 500,
            temperature: 0.7
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${aiApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data[0].generated_text || response.data.generated_text;
    }
    else {
      throw new Error('Unsupported AI API provider');
    }
  } catch (error) {
    console.error('AI API call error:', error.response?.data || error.message);
    throw new Error('Failed to get AI recommendation');
  }
};

// Helper function to extract product attributes for comparison
const extractProductAttributes = (product) => {
  return {
    id: product._id,
    name: product.name,
    brand: product.brand,
    price: product.price,
    originalPrice: product.originalPrice,
    discount: product.discountPercentage || product.discount,
    rating: product.rating.average,
    ratingCount: product.rating.count,
    material: product.material,
    deliveryTime: product.deliveryTime,
    category: product.category,
    sustainability: {
      isEcoFriendly: product.sustainability.isEcoFriendly,
      tags: product.sustainability.tags
    },
    sizes: product.sizes.map(s => s.size),
    colors: product.colors.map(c => c.name),
    totalStock: product.totalStock
  };
};

// Helper function to generate comparison data
const generateComparisonData = (products) => {
  const comparison = {
    priceComparison: [],
    ratingComparison: [],
    deliveryComparison: [],
    sustainabilityComparison: [],
    materialComparison: [],
    summary: {
      cheapest: null,
      mostExpensive: null,
      highestRated: null,
      fastestDelivery: null,
      mostEcoFriendly: null
    }
  };

  // Price comparison
  const sortedByPrice = [...products].sort((a, b) => a.price - b.price);
  comparison.summary.cheapest = sortedByPrice[0];
  comparison.summary.mostExpensive = sortedByPrice[sortedByPrice.length - 1];

  products.forEach(product => {
    const priceDiff = product.price - comparison.summary.cheapest.price;
    comparison.priceComparison.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      priceDifference: priceDiff,
      percentageDifference: comparison.summary.cheapest.price > 0 ? 
        ((priceDiff / comparison.summary.cheapest.price) * 100).toFixed(1) : 0
    });
  });

  // Rating comparison
  const sortedByRating = [...products].sort((a, b) => b.rating - a.rating);
  comparison.summary.highestRated = sortedByRating[0];

  products.forEach(product => {
    comparison.ratingComparison.push({
      productId: product.id,
      name: product.name,
      rating: product.rating,
      ratingCount: product.ratingCount,
      ratingDifference: (product.rating - comparison.summary.highestRated.rating).toFixed(1)
    });
  });

  // Delivery comparison
  const deliveryOrder = { '1-2 days': 1, '3-5 days': 2, '5-7 days': 3, '1-2 weeks': 4 };
  const sortedByDelivery = [...products].sort((a, b) => 
    deliveryOrder[a.deliveryTime] - deliveryOrder[b.deliveryTime]
  );
  comparison.summary.fastestDelivery = sortedByDelivery[0];

  products.forEach(product => {
    comparison.deliveryComparison.push({
      productId: product.id,
      name: product.name,
      deliveryTime: product.deliveryTime,
      deliveryRank: deliveryOrder[product.deliveryTime]
    });
  });

  // Sustainability comparison
  const ecoFriendlyProducts = products.filter(p => p.sustainability.isEcoFriendly);
  if (ecoFriendlyProducts.length > 0) {
    comparison.summary.mostEcoFriendly = ecoFriendlyProducts[0];
  }

  products.forEach(product => {
    comparison.sustainabilityComparison.push({
      productId: product.id,
      name: product.name,
      isEcoFriendly: product.sustainability.isEcoFriendly,
      sustainabilityTags: product.sustainability.tags,
      sustainabilityScore: product.sustainability.tags.length + (product.sustainability.isEcoFriendly ? 2 : 0)
    });
  });

  // Material comparison
  products.forEach(product => {
    comparison.materialComparison.push({
      productId: product.id,
      name: product.name,
      material: product.material
    });
  });

  return comparison;
};

// @route   POST /api/compare
// @desc    Compare selected products with AI recommendation
// @access  Private
router.post('/', [
  auth,
  body('productIds')
    .isArray({ min: 2, max: 5 })
    .withMessage('Please select between 2 and 5 products to compare'),
  body('productIds.*')
    .isMongoId()
    .withMessage('Invalid product ID format')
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

    const { productIds } = req.body;

    // Fetch products
    const products = await Product.find({
      _id: { $in: productIds },
      isActive: true
    }).lean();

    if (products.length !== productIds.length) {
      return res.status(404).json({ 
        message: 'One or more products not found or not available' 
      });
    }

    // Extract product attributes
    const productAttributes = products.map(extractProductAttributes);

    // Generate comparison data
    const comparisonData = generateComparisonData(productAttributes);

    // Generate bullet points for AI prompt
    const bulletPoints = [];
    
    // Price differences
    if (comparisonData.summary.cheapest && comparisonData.summary.mostExpensive) {
      const priceDiff = comparisonData.summary.mostExpensive.price - comparisonData.summary.cheapest.price;
      bulletPoints.push(`${comparisonData.summary.cheapest.name} is ₹${priceDiff} cheaper than ${comparisonData.summary.mostExpensive.name}`);
    }

    // Rating differences
    if (comparisonData.summary.highestRated) {
      bulletPoints.push(`${comparisonData.summary.highestRated.name} has the highest rating of ${comparisonData.summary.highestRated.rating}/5`);
    }

    // Delivery differences
    if (comparisonData.summary.fastestDelivery) {
      bulletPoints.push(`${comparisonData.summary.fastestDelivery.name} has the fastest delivery time of ${comparisonData.summary.fastestDelivery.deliveryTime}`);
    }

    // Sustainability
    const ecoProducts = productAttributes.filter(p => p.sustainability.isEcoFriendly);
    if (ecoProducts.length > 0) {
      bulletPoints.push(`${ecoProducts.map(p => p.name).join(', ')} ${ecoProducts.length === 1 ? 'is' : 'are'} eco-friendly`);
    }

    // Material differences
    const materials = [...new Set(productAttributes.map(p => p.material))];
    if (materials.length > 1) {
      bulletPoints.push(`Materials vary: ${materials.join(', ')}`);
    }

    // Create AI prompt
    const aiPrompt = `Based on the following product comparison points, write a concise shopping recommendation highlighting budget, quality, sustainability, and speed of delivery. Focus on helping the user make the best choice based on their priorities:\n\n${bulletPoints.join('\n')}`;

    // Get AI recommendation
    let aiRecommendation = '';
    try {
      aiRecommendation = await callAIAPI(aiPrompt, productAttributes);
    } catch (aiError) {
      console.error('AI recommendation failed:', aiError.message);
      // Provide fallback recommendation
      aiRecommendation = `Based on the comparison: ${comparisonData.summary.cheapest?.name} offers the best value for money, ${comparisonData.summary.highestRated?.name} has the highest customer satisfaction, and ${comparisonData.summary.fastestDelivery?.name} provides the quickest delivery. ${ecoProducts.length > 0 ? `Consider ${ecoProducts[0].name} for eco-friendly shopping.` : ''}`;
    }

    res.json({
      message: 'Product comparison completed successfully',
      comparison: comparisonData,
      aiRecommendation: aiRecommendation.trim(),
      bulletPoints,
      products: productAttributes,
      comparedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Product comparison error:', error);
    res.status(500).json({ message: 'Server error during product comparison' });
  }
});

// @route   POST /api/compare/wishlist
// @desc    Compare all items in user's wishlist
// @access  Private
router.post('/wishlist', auth, async (req, res) => {
  try {
    // Get user's wishlist
    const wishlist = await Wishlist.findOne({ userId: req.user._id })
      .populate('items.productId');

    if (!wishlist || wishlist.items.length < 2) {
      return res.status(400).json({ 
        message: 'You need at least 2 items in your wishlist to compare' 
      });
    }

    if (wishlist.items.length > 5) {
      return res.status(400).json({ 
        message: 'Please select up to 5 items for comparison. Use the regular compare endpoint to select specific items.' 
      });
    }

    // Extract product IDs
    const productIds = wishlist.items
      .filter(item => item.productId && item.productId.isActive)
      .map(item => item.productId._id);

    if (productIds.length < 2) {
      return res.status(400).json({ 
        message: 'You need at least 2 active products in your wishlist to compare' 
      });
    }

    // Use the same comparison logic as the main compare endpoint
    const products = wishlist.items
      .filter(item => item.productId && item.productId.isActive)
      .map(item => item.productId);

    const productAttributes = products.map(extractProductAttributes);
    const comparisonData = generateComparisonData(productAttributes);

    // Generate AI recommendation for wishlist
    const bulletPoints = [];
    
    if (comparisonData.summary.cheapest && comparisonData.summary.mostExpensive) {
      const priceDiff = comparisonData.summary.mostExpensive.price - comparisonData.summary.cheapest.price;
      bulletPoints.push(`${comparisonData.summary.cheapest.name} is ₹${priceDiff} cheaper than ${comparisonData.summary.mostExpensive.name}`);
    }

    if (comparisonData.summary.highestRated) {
      bulletPoints.push(`${comparisonData.summary.highestRated.name} has the highest rating of ${comparisonData.summary.highestRated.rating}/5`);
    }

    const aiPrompt = `Based on your wishlist comparison, write a personalized shopping recommendation considering your saved items. Focus on budget optimization, quality, and delivery preferences:\n\n${bulletPoints.join('\n')}`;

    let aiRecommendation = '';
    try {
      aiRecommendation = await callAIAPI(aiPrompt, productAttributes);
    } catch (aiError) {
      aiRecommendation = `From your wishlist: ${comparisonData.summary.cheapest?.name} offers the best value, while ${comparisonData.summary.highestRated?.name} has the highest customer ratings. Consider your budget and preferences when making your final decision.`;
    }

    res.json({
      message: 'Wishlist comparison completed successfully',
      comparison: comparisonData,
      aiRecommendation: aiRecommendation.trim(),
      bulletPoints,
      products: productAttributes,
      wishlistItemCount: wishlist.items.length,
      comparedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Wishlist comparison error:', error);
    res.status(500).json({ message: 'Server error during wishlist comparison' });
  }
});

module.exports = router;