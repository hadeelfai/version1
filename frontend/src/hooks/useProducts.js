import { useState, useEffect } from 'react';

export const useProduct = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Create a new product
  const createProduct = async (productData) => {
    setLoading(true);
    setError(null);
    
    try {
      // Simulate API call
      const newProduct = {
        id: Date.now(),
        ...productData,
        rating: 0,
        reviews: 0,
        verified: false,
        premium: false,
        createdAt: new Date().toISOString(),
        availability: generateDefaultAvailability()
      };
      
      setProducts(prev => [newProduct, ...prev]);
      return newProduct;
    } catch (err) {
      setError('Failed to create product');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update an existing product
  const updateProduct = async (productId, updates) => {
    setLoading(true);
    setError(null);
    
    try {
      setProducts(prev => prev.map(product => 
        product.id === productId 
          ? { ...product, ...updates, updatedAt: new Date().toISOString() }
          : product
      ));
      
      if (selectedProduct && selectedProduct.id === productId) {
        setSelectedProduct(prev => ({ ...prev, ...updates }));
      }
    } catch (err) {
      setError('Failed to update product');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete a product
  const deleteProduct = async (productId) => {
    setLoading(true);
    setError(null);
    
    try {
      setProducts(prev => prev.filter(product => product.id !== productId));
      
      if (selectedProduct && selectedProduct.id === productId) {
        setSelectedProduct(null);
      }
    } catch (err) {
      setError('Failed to delete product');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get product by ID
  const getProductById = (productId) => {
    return products.find(product => product.id === productId);
  };

  // Get products by owner
  const getProductsByOwner = (ownerId) => {
    return products.filter(product => product.ownerId === ownerId);
  };

  // Get products by category
  const getProductsByCategory = (category) => {
    return products.filter(product => 
      product.category.toLowerCase() === category.toLowerCase()
    );
  };

  // Toggle product favorite
  const toggleFavorite = (productId) => {
    setProducts(prev => prev.map(product => 
      product.id === productId 
        ? { ...product, isFavorited: !product.isFavorited }
        : product
    ));
  };

  // Check product availability for a date
  const checkAvailability = (productId, date) => {
    const product = getProductById(productId);
    return product?.availability?.[date] === true;
  };

  // Update product availability
  const updateAvailability = (productId, dateAvailability) => {
    updateProduct(productId, { 
      availability: { 
        ...getProductById(productId)?.availability,
        ...dateAvailability 
      }
    });
  };

  // Generate default availability (next 30 days)
  const generateDefaultAvailability = () => {
    const availability = {};
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      availability[dateString] = true; // Available by default
    }
    
    return availability;
  };

  // Get popular products (highest rated)
  const getPopularProducts = (limit = 6) => {
    return [...products]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);
  };

  // Get recent products
  const getRecentProducts = (limit = 6) => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit);
  };

  // Get products by location
  const getProductsByLocation = (location, radius = 50) => {
    // Simple text-based location matching for now
    return products.filter(product => 
      product.location.toLowerCase().includes(location.toLowerCase())
    );
  };

  // Search products with text query
  const searchProducts = (query) => {
    if (!query.trim()) return products;
    
    const searchTerm = query.toLowerCase();
    return products.filter(product =>
      product.title.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm)
    );
  };

  // Get product statistics
  const getProductStats = () => {
    return {
      total: products.length,
      verified: products.filter(p => p.verified).length,
      premium: products.filter(p => p.premium).length,
      avgRating: products.reduce((sum, p) => sum + p.rating, 0) / products.length || 0,
      totalReviews: products.reduce((sum, p) => sum + p.reviews, 0)
    };
  };

  return {
    // State
    products,
    loading,
    error,
    selectedProduct,
    
    // Setters
    setProducts,
    setSelectedProduct,
    setError,
    
    // Actions
    createProduct,
    updateProduct,
    deleteProduct,
    toggleFavorite,
    
    // Getters
    getProductById,
    getProductsByOwner,
    getProductsByCategory,
    getProductsByLocation,
    getPopularProducts,
    getRecentProducts,
    searchProducts,
    getProductStats,
    
    // Availability
    checkAvailability,
    updateAvailability,
    generateDefaultAvailability
  };
};