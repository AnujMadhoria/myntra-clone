const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const User = require('../models/User');

// Load environment variables
dotenv.config();

const sampleProducts = [
  {
    name: "Classic Cotton T-Shirt",
    description: "Comfortable 100% cotton t-shirt perfect for everyday wear. Soft fabric with excellent breathability.",
    price: 599,
    originalPrice: 799,
    discount: 25,
    category: "shirts",
    subcategory: "t-shirts",
    brand: "StyleCraft",
    images: [
      {
        url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
        alt: "Classic Cotton T-Shirt Front View"
      },
      {
        url: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=500",
        alt: "Classic Cotton T-Shirt Back View"
      }
    ],
    sizes: [
      { size: "S", stock: 15 },
      { size: "M", stock: 25 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 10 }
    ],
    colors: [
      { name: "White", hex: "#FFFFFF", stock: 30 },
      { name: "Black", hex: "#000000", stock: 25 },
      { name: "Navy", hex: "#000080", stock: 15 }
    ],
    material: "100% Cotton",
    rating: { average: 4.2, count: 156 },
    deliveryTime: "3-5 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["organic", "sustainable"],
      certifications: ["GOTS Certified"]
    },
    totalStock: 70,
    tags: ["casual", "comfortable", "basic"],
    featured: true
  },
  {
    name: "Premium Denim Jeans",
    description: "High-quality denim jeans with perfect fit and durability. Classic straight cut design.",
    price: 2499,
    originalPrice: 3499,
    discount: 29,
    category: "pants",
    subcategory: "jeans",
    brand: "DenimCo",
    images: [
      {
        url: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500",
        alt: "Premium Denim Jeans"
      }
    ],
    sizes: [
      { size: "28", stock: 8 },
      { size: "30", stock: 15 },
      { size: "32", stock: 20 },
      { size: "34", stock: 12 },
      { size: "36", stock: 5 }
    ],
    colors: [
      { name: "Dark Blue", hex: "#1e3a8a", stock: 35 },
      { name: "Light Blue", hex: "#3b82f6", stock: 25 }
    ],
    material: "98% Cotton, 2% Elastane",
    rating: { average: 4.5, count: 89 },
    deliveryTime: "5-7 days",
    sustainability: {
      isEcoFriendly: false,
      tags: [],
      certifications: []
    },
    totalStock: 60,
    tags: ["denim", "casual", "durable"],
    featured: true
  },
  {
    name: "Running Sneakers Pro",
    description: "Professional running shoes with advanced cushioning and breathable mesh upper. Perfect for daily runs.",
    price: 4999,
    originalPrice: 6999,
    discount: 29,
    category: "shoes",
    subcategory: "sneakers",
    brand: "SportMax",
    images: [
      {
        url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
        alt: "Running Sneakers Pro"
      }
    ],
    sizes: [
      { size: "7", stock: 5 },
      { size: "8", stock: 12 },
      { size: "9", stock: 15 },
      { size: "10", stock: 10 },
      { size: "11", stock: 8 }
    ],
    colors: [
      { name: "Black/White", hex: "#000000", stock: 25 },
      { name: "Blue/White", hex: "#0066cc", stock: 15 },
      { name: "Red/White", hex: "#cc0000", stock: 10 }
    ],
    material: "Synthetic Mesh, Rubber Sole",
    rating: { average: 4.7, count: 234 },
    deliveryTime: "1-2 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["recycled"],
      certifications: ["Recycled Materials"]
    },
    totalStock: 50,
    tags: ["running", "sports", "comfortable"],
    featured: true
  },
  {
    name: "Elegant Summer Dress",
    description: "Beautiful floral summer dress perfect for casual outings and parties. Lightweight and comfortable.",
    price: 1899,
    originalPrice: 2499,
    discount: 24,
    category: "dresses",
    subcategory: "summer-dress",
    brand: "FloralFashion",
    images: [
      {
        url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500",
        alt: "Elegant Summer Dress"
      }
    ],
    sizes: [
      { size: "XS", stock: 8 },
      { size: "S", stock: 15 },
      { size: "M", stock: 20 },
      { size: "L", stock: 12 },
      { size: "XL", stock: 5 }
    ],
    colors: [
      { name: "Floral Blue", hex: "#4169E1", stock: 30 },
      { name: "Floral Pink", hex: "#FF69B4", stock: 30 }
    ],
    material: "100% Viscose",
    rating: { average: 4.3, count: 67 },
    deliveryTime: "3-5 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["sustainable", "fair-trade"],
      certifications: ["Fair Trade Certified"]
    },
    totalStock: 60,
    tags: ["summer", "casual", "party"],
    featured: false
  },
  {
    name: "Leather Crossbody Bag",
    description: "Genuine leather crossbody bag with multiple compartments. Perfect for daily use and travel.",
    price: 3499,
    originalPrice: 4999,
    discount: 30,
    category: "accessories",
    subcategory: "bags",
    brand: "LeatherCraft",
    images: [
      {
        url: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
        alt: "Leather Crossbody Bag"
      }
    ],
    sizes: [
      { size: "One Size", stock: 25 }
    ],
    colors: [
      { name: "Brown", hex: "#8B4513", stock: 15 },
      { name: "Black", hex: "#000000", stock: 10 }
    ],
    material: "Genuine Leather",
    rating: { average: 4.6, count: 45 },
    deliveryTime: "5-7 days",
    sustainability: {
      isEcoFriendly: false,
      tags: [],
      certifications: []
    },
    totalStock: 25,
    tags: ["leather", "crossbody", "travel"],
    featured: false
  },
  {
    name: "Winter Wool Jacket",
    description: "Warm wool jacket perfect for winter weather. Classic design with modern fit.",
    price: 5999,
    originalPrice: 7999,
    discount: 25,
    category: "jackets",
    subcategory: "winter-jacket",
    brand: "WinterWear",
    images: [
      {
        url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500",
        alt: "Winter Wool Jacket"
      }
    ],
    sizes: [
      { size: "S", stock: 8 },
      { size: "M", stock: 15 },
      { size: "L", stock: 12 },
      { size: "XL", stock: 5 }
    ],
    colors: [
      { name: "Charcoal", hex: "#36454F", stock: 20 },
      { name: "Navy", hex: "#000080", stock: 20 }
    ],
    material: "80% Wool, 20% Polyester",
    rating: { average: 4.4, count: 78 },
    deliveryTime: "5-7 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["sustainable"],
      certifications: ["Responsible Wool Standard"]
    },
    totalStock: 40,
    tags: ["winter", "warm", "formal"],
    featured: false
  },
  {
    name: "Casual Polo Shirt",
    description: "Classic polo shirt made from premium cotton blend. Perfect for smart casual occasions.",
    price: 899,
    originalPrice: 1299,
    discount: 31,
    category: "shirts",
    subcategory: "polo",
    brand: "PoloClassic",
    images: [
      {
        url: "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=500",
        alt: "Casual Polo Shirt"
      }
    ],
    sizes: [
      { size: "S", stock: 12 },
      { size: "M", stock: 18 },
      { size: "L", stock: 15 },
      { size: "XL", stock: 8 }
    ],
    colors: [
      { name: "White", hex: "#FFFFFF", stock: 20 },
      { name: "Navy", hex: "#000080", stock: 18 },
      { name: "Red", hex: "#DC143C", stock: 15 }
    ],
    material: "60% Cotton, 40% Polyester",
    rating: { average: 4.1, count: 92 },
    deliveryTime: "3-5 days",
    sustainability: {
      isEcoFriendly: false,
      tags: [],
      certifications: []
    },
    totalStock: 53,
    tags: ["polo", "casual", "smart-casual"],
    featured: false
  },
  {
    name: "Formal Dress Shoes",
    description: "Elegant leather dress shoes perfect for formal occasions and office wear. Handcrafted quality.",
    price: 6999,
    originalPrice: 8999,
    discount: 22,
    category: "shoes",
    subcategory: "formal",
    brand: "FormalFeet",
    images: [
      {
        url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=500",
        alt: "Formal Dress Shoes"
      }
    ],
    sizes: [
      { size: "7", stock: 6 },
      { size: "8", stock: 10 },
      { size: "9", stock: 12 },
      { size: "10", stock: 8 },
      { size: "11", stock: 4 }
    ],
    colors: [
      { name: "Black", hex: "#000000", stock: 25 },
      { name: "Brown", hex: "#8B4513", stock: 15 }
    ],
    material: "Genuine Leather",
    rating: { average: 4.8, count: 156 },
    deliveryTime: "1-2 weeks",
    sustainability: {
      isEcoFriendly: false,
      tags: [],
      certifications: []
    },
    totalStock: 40,
    tags: ["formal", "leather", "office"],
    featured: true
  },
  {
    name: "Yoga Leggings",
    description: "High-performance yoga leggings with moisture-wicking fabric. Perfect for workouts and yoga sessions.",
    price: 1299,
    originalPrice: 1799,
    discount: 28,
    category: "pants",
    subcategory: "leggings",
    brand: "YogaFit",
    images: [
      {
        url: "https://images.unsplash.com/photo-1506629905607-d9c297d3f5f5?w=500",
        alt: "Yoga Leggings"
      }
    ],
    sizes: [
      { size: "XS", stock: 10 },
      { size: "S", stock: 15 },
      { size: "M", stock: 20 },
      { size: "L", stock: 12 },
      { size: "XL", stock: 8 }
    ],
    colors: [
      { name: "Black", hex: "#000000", stock: 35 },
      { name: "Navy", hex: "#000080", stock: 30 }
    ],
    material: "88% Polyester, 12% Elastane",
    rating: { average: 4.5, count: 203 },
    deliveryTime: "3-5 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["recycled", "sustainable"],
      certifications: ["Recycled Polyester"]
    },
    totalStock: 65,
    tags: ["yoga", "fitness", "stretchy"],
    featured: false
  },
  {
    name: "Men's Casual T-Shirt",
    description: "Comfortable cotton t-shirt perfect for everyday wear. Classic fit with premium quality fabric.",
    price: 899,
    originalPrice: 1299,
    discount: 31,
    category: "men",
    subcategory: "t-shirts",
    brand: "CasualWear",
    images: [
      {
        url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500",
        alt: "Men's Casual T-Shirt"
      }
    ],
    sizes: [
      { size: "S", stock: 15 },
      { size: "M", stock: 25 },
      { size: "L", stock: 20 },
      { size: "XL", stock: 10 }
    ],
    colors: [
      { name: "White", hex: "#ffffff", stock: 35 },
      { name: "Black", hex: "#000000", stock: 35 }
    ],
    material: "100% Cotton",
    rating: { average: 4.2, count: 156 },
    deliveryTime: "1-2 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["organic"],
      certifications: ["Organic Cotton"]
    },
    totalStock: 70,
    tags: ["casual", "comfortable", "everyday"],
    featured: true
  },
  {
    name: "Women's Summer Dress",
    description: "Elegant floral summer dress with flowing fabric. Perfect for casual outings and special occasions.",
    price: 1899,
    originalPrice: 2499,
    discount: 24,
    category: "women",
    subcategory: "dresses",
    brand: "FloralFashion",
    images: [
      {
        url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500",
        alt: "Women's Summer Dress"
      }
    ],
    sizes: [
      { size: "XS", stock: 8 },
      { size: "S", stock: 15 },
      { size: "M", stock: 20 },
      { size: "L", stock: 12 }
    ],
    colors: [
      { name: "Floral Blue", hex: "#4a90e2", stock: 30 },
      { name: "Floral Pink", hex: "#f5a623", stock: 25 }
    ],
    material: "95% Viscose, 5% Elastane",
    rating: { average: 4.6, count: 89 },
    deliveryTime: "3-5 days",
    sustainability: {
      isEcoFriendly: false,
      tags: [],
      certifications: []
    },
    totalStock: 55,
    tags: ["summer", "elegant", "floral"],
    featured: true
  },
  {
    name: "Kids Colorful Hoodie",
    description: "Warm and cozy hoodie for kids with vibrant colors. Perfect for school and play time.",
    price: 1299,
    originalPrice: 1799,
    discount: 28,
    category: "kids",
    subcategory: "hoodies",
    brand: "KidsWear",
    images: [
      {
        url: "https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?w=500",
        alt: "Kids Colorful Hoodie"
      }
    ],
    sizes: [
      { size: "4-5Y", stock: 12 },
      { size: "6-7Y", stock: 15 },
      { size: "8-9Y", stock: 18 },
      { size: "10-11Y", stock: 10 }
    ],
    colors: [
      { name: "Rainbow", hex: "#ff6b6b", stock: 30 },
      { name: "Blue", hex: "#4ecdc4", stock: 25 }
    ],
    material: "80% Cotton, 20% Polyester",
    rating: { average: 4.4, count: 67 },
    deliveryTime: "1-2 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["sustainable"],
      certifications: ["OEKO-TEX"]
    },
    totalStock: 55,
    tags: ["kids", "colorful", "warm"],
    featured: false
  },
  {
    name: "Home Decorative Cushion",
    description: "Elegant decorative cushion to enhance your living space. Soft fabric with beautiful patterns.",
    price: 799,
    originalPrice: 1199,
    discount: 33,
    category: "home",
    subcategory: "cushions",
    brand: "HomeDecor",
    images: [
      {
        url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500",
        alt: "Home Decorative Cushion"
      }
    ],
    sizes: [
      { size: "16x16", stock: 20 },
      { size: "18x18", stock: 25 },
      { size: "20x20", stock: 15 }
    ],
    colors: [
      { name: "Beige", hex: "#f5f5dc", stock: 30 },
      { name: "Grey", hex: "#808080", stock: 30 }
    ],
    material: "100% Cotton Cover, Polyester Fill",
    rating: { average: 4.3, count: 45 },
    deliveryTime: "5-7 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["sustainable"],
      certifications: ["Sustainable Cotton"]
    },
    totalStock: 60,
    tags: ["home", "decorative", "comfort"],
    featured: false
  },
  {
    name: "Beauty Face Serum",
    description: "Hydrating face serum with natural ingredients. Suitable for all skin types and daily use.",
    price: 1599,
    originalPrice: 2199,
    discount: 27,
    category: "beauty",
    subcategory: "skincare",
    brand: "GlowSkin",
    images: [
      {
        url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500",
        alt: "Beauty Face Serum"
      }
    ],
    sizes: [
      { size: "30ml", stock: 25 },
      { size: "50ml", stock: 20 }
    ],
    colors: [
      { name: "Clear", hex: "#ffffff", stock: 45 }
    ],
    material: "Hyaluronic Acid, Vitamin C, Natural Extracts",
    rating: { average: 4.7, count: 123 },
    deliveryTime: "1-2 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["organic", "sustainable"],
      certifications: ["Cruelty-Free", "Natural"]
    },
    totalStock: 45,
    tags: ["beauty", "skincare", "hydrating"],
    featured: true
  },
  {
    name: "Studio Art Canvas",
    description: "Premium quality canvas for artists and creative professionals. Perfect for painting and artwork.",
    price: 999,
    originalPrice: 1499,
    discount: 33,
    category: "studio",
    subcategory: "canvas",
    brand: "ArtStudio",
    images: [
      {
        url: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500",
        alt: "Studio Art Canvas"
      }
    ],
    sizes: [
      { size: "16x20", stock: 15 },
      { size: "18x24", stock: 20 },
      { size: "24x36", stock: 10 }
    ],
    colors: [
      { name: "White", hex: "#ffffff", stock: 45 }
    ],
    material: "100% Cotton Canvas, Wood Frame",
    rating: { average: 4.5, count: 34 },
    deliveryTime: "3-5 days",
    sustainability: {
      isEcoFriendly: true,
      tags: ["sustainable"],
      certifications: ["FSC Certified Wood"]
    },
    totalStock: 45,
    tags: ["studio", "art", "canvas"],
    featured: false
  }
];

const sampleUsers = [
  {
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
    preferences: {
      budget: "mid-range",
      ecoFriendly: true,
      categories: ["men", "women"]
    }
  },
  {
    name: "Jane Smith",
    email: "jane@example.com",
    password: "password123",
    preferences: {
      budget: "premium",
      ecoFriendly: false,
      categories: ["women", "beauty"]
    }
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Insert sample products
    const insertedProducts = await Product.insertMany(sampleProducts);
    console.log(`Inserted ${insertedProducts.length} products`);

    // Insert sample users
    const insertedUsers = await User.insertMany(sampleUsers);
    console.log(`Inserted ${insertedUsers.length} users`);

    console.log('Database seeded successfully!');
    console.log('\nSample login credentials:');
    console.log('Email: john@example.com, Password: password123');
    console.log('Email: jane@example.com, Password: password123');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run the seed function
seedDatabase();