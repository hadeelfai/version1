import { useState, useEffect, useMemo } from 'react';

export const useSearch = (products = []) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: 0, max: null });
  const [sortBy, setSortBy] = useState('newest');
  const [location, setLocation] = useState('');
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);

  // Filter and search products
  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Text search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(product => 
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.owner.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => 
        product.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Price range filter
    if (priceRange.min > 0 || priceRange.max !== null) {
      filtered = filtered.filter(product => {
        const price = product.price;
        const minCondition = priceRange.min ? price >= priceRange.min : true;
        const maxCondition = priceRange.max ? price <= priceRange.max : true;
        return minCondition && maxCondition;
      });
    }

    // Location filter
    if (location.trim()) {
      filtered = filtered.filter(product => 
        product.location.toLowerCase().includes(location.toLowerCase())
      );
    }

    // Availability filter
    if (showAvailableOnly) {
      const today = new Date().toISOString().split('T')[0];
      filtered = filtered.filter(product => 
        product.availability && product.availability[today] === true
      );
    }

    // Sort products
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return b.id - a.id; // Assuming higher ID means newer
        case 'location':
          // Simple alphabetical sort by location for now
          return a.location.localeCompare(b.location);
        default:
          return 0;
      }
    });

    return filtered;
  }, [products, searchQuery, selectedCategory, priceRange, sortBy, location, showAvailableOnly]);

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setPriceRange({ min: 0, max: null });
    setSortBy('newest');
    setLocation('');
    setShowAvailableOnly(false);
  };

  // Quick search by category
  const searchByCategory = (category) => {
    setSelectedCategory(category);
    setSearchQuery('');
  };

  // Get search suggestions
  const getSearchSuggestions = (query) => {
    if (!query || query.length < 2) return [];
    
    const suggestions = new Set();
    const queryLower = query.toLowerCase();

    products.forEach(product => {
      if (product.title.toLowerCase().includes(queryLower)) {
        suggestions.add(product.title);
      }
      if (product.category.toLowerCase().includes(queryLower)) {
        suggestions.add(product.category);
      }
    });

    return Array.from(suggestions).slice(0, 5);
  };

  // Search statistics
  const searchStats = {
    totalProducts: products.length,
    filteredCount: filteredProducts.length,
    hasActiveFilters: searchQuery || selectedCategory !== 'all' || priceRange.min > 0 || priceRange.max !== null || location || showAvailableOnly
  };

  return {
    // State
    searchQuery,
    selectedCategory,
    priceRange,
    sortBy,
    location,
    showAvailableOnly,
    
    // Setters
    setSearchQuery,
    setSelectedCategory,
    setPriceRange,
    setSortBy,
    setLocation,
    setShowAvailableOnly,
    
    // Results
    filteredProducts,
    searchStats,
    
    // Actions
    clearFilters,
    searchByCategory,
    getSearchSuggestions
  };
};