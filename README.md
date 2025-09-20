# Myntra Clone - E-commerce Platform

A full-stack e-commerce platform inspired by Myntra, built with React, Node.js, Express, and MongoDB. Features include user authentication, product catalog, wishlist management, and AI-powered product comparison.

## 🚀 Features

### Frontend (React)
- **Modern UI/UX**: Clean, responsive design with TailwindCSS
- **User Authentication**: Login, registration, and profile management
- **Product Catalog**: Browse products with filtering and sorting
- **Search & Filter**: Advanced product search with multiple filters
- **Wishlist Management**: Add/remove products to/from wishlist
- **Product Comparison**: AI-powered product comparison tool
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Real-time Updates**: Toast notifications for user actions

### Backend (Node.js/Express)
- **RESTful API**: Well-structured API endpoints
- **JWT Authentication**: Secure user authentication
- **MongoDB Integration**: Efficient data storage and retrieval
- **AI Integration**: External AI API for product comparisons
- **Data Validation**: Comprehensive input validation
- **Error Handling**: Robust error handling and logging
- **CORS Support**: Cross-origin resource sharing enabled

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Hot Toast** - Toast notifications
- **Heroicons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variables

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas)
- **Git**

## 🚀 Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd myntraclone
```

### 2. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

#### Configure Environment Variables

Edit the `.env` file in the server directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/myntraclone
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/myntraclone

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d

# AI API Configuration (Optional)
AI_API_URL=https://api.example.com/ai
AI_API_KEY=your-ai-api-key-here
```

#### Start the Backend Server

```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start

# Seed database with sample data (optional)
npm run seed
```

The backend server will start on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to client directory
cd ../client

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

#### Configure Environment Variables

Edit the `.env` file in the client directory:

```env
# API Configuration
VITE_API_URL=http://localhost:5000

# App Configuration
VITE_APP_NAME=Myntra Clone
VITE_APP_VERSION=1.0.0
```

#### Start the Frontend Development Server

```bash
# Development mode
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The frontend development server will start on `http://localhost:3000`

## 🗄️ Database Setup

### Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. The application will automatically create the database and collections

### MongoDB Atlas (Cloud)

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string
4. Update the `MONGODB_URI` in your `.env` file

### Sample Data

To populate the database with sample products:

```bash
cd server
npm run seed
```

This will create:
- Sample product categories (men, women, kids, home-living, beauty)
- 50+ sample products with realistic data
- Product images, prices, ratings, and specifications

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/change-password` - Change password

### Products
- `GET /api/products` - Get products with filtering/sorting
- `GET /api/products/:id` - Get single product
- `GET /api/products/search` - Search products
- `GET /api/products/brands` - Get available brands
- `GET /api/products/categories` - Get product categories

### Wishlist
- `GET /api/wishlist` - Get user's wishlist
- `POST /api/wishlist/add` - Add product to wishlist
- `DELETE /api/wishlist/remove/:id` - Remove product from wishlist
- `DELETE /api/wishlist/clear` - Clear entire wishlist
- `PATCH /api/wishlist/update/:id` - Update wishlist item

### AI Comparison
- `POST /api/compare/generate` - Generate AI product comparison

## 🎨 UI Components

### Pages
- **Home** - Product catalog with filtering
- **Login/Register** - User authentication
- **Profile** - User profile management
- **Product Detail** - Individual product view
- **Category** - Category-specific product listing
- **Wishlist** - User's saved products
- **Compare** - AI-powered product comparison

### Components
- **Navbar** - Navigation with search and user menu
- **Footer** - Site footer with links
- **ProductCard** - Product display component
- **FilterSidebar** - Product filtering interface
- **LoadingSpinner** - Loading state indicator
- **ProtectedRoute** - Authentication guard
- **PublicRoute** - Public route handler

## 🔒 Authentication Flow

1. **Registration**: Users create accounts with email/password
2. **Login**: JWT tokens issued on successful authentication
3. **Protected Routes**: Certain pages require authentication
4. **Token Management**: Automatic token refresh and logout
5. **Profile Management**: Users can update profile and change passwords

## 🛡️ Security Features

- **Password Hashing**: bcryptjs for secure password storage
- **JWT Tokens**: Secure authentication tokens
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Configured for secure cross-origin requests
- **Environment Variables**: Sensitive data stored in environment files

## 📱 Responsive Design

- **Mobile First**: Designed for mobile devices first
- **Breakpoints**: Responsive design for all screen sizes
- **Touch Friendly**: Optimized for touch interactions
- **Performance**: Optimized images and lazy loading

## 🧪 Testing

### Backend Testing
```bash
cd server
npm test
```

### Frontend Testing
```bash
cd client
npm test
```

## 🚀 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Create a new app on your hosting platform
2. Set environment variables
3. Connect your repository
4. Deploy

### Frontend Deployment (Vercel/Netlify)

1. Build the project: `npm run build`
2. Deploy the `dist` folder
3. Set environment variables
4. Configure redirects for SPA

### Environment Variables for Production

Make sure to set these environment variables in production:

**Backend:**
- `NODE_ENV=production`
- `MONGODB_URI`
- `JWT_SECRET`
- `AI_API_KEY` (if using AI features)

**Frontend:**
- `VITE_API_URL` (your backend URL)

## 📁 Project Structure

```
myntraclone/
├── client/                 # React frontend
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts
│   │   ├── pages/         # Page components
│   │   ├── utils/         # Utility functions
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/                # Node.js backend
│   ├── controllers/       # Route controllers
│   ├── middleware/        # Custom middleware
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── utils/            # Utility functions
│   ├── app.js            # Express app setup
│   └── server.js         # Server entry point
└── README.md
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Troubleshooting

### Common Issues

**Backend won't start:**
- Check MongoDB connection
- Verify environment variables
- Ensure port 5000 is available

**Frontend won't start:**
- Check if backend is running
- Verify API URL in environment variables
- Clear npm cache: `npm cache clean --force`

**Database connection issues:**
- Check MongoDB service status
- Verify connection string
- Check network connectivity (for Atlas)

**CORS errors:**
- Verify frontend URL in backend CORS configuration
- Check API URL in frontend environment variables

### Getting Help

If you encounter any issues:

1. Check the console for error messages
2. Verify all environment variables are set correctly
3. Ensure all dependencies are installed
4. Check that both frontend and backend servers are running

## 🎯 Future Enhancements

- [ ] Shopping cart functionality
- [ ] Payment integration
- [ ] Order management
- [ ] Product reviews and ratings
- [ ] Advanced search with filters
- [ ] Email notifications
- [ ] Social media integration
- [ ] Mobile app (React Native)
- [ ] Admin dashboard
- [ ] Analytics and reporting

---

**Happy Coding! 🚀**