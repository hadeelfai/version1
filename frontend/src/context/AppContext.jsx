import React, { createContext, useContext, useState, useEffect } from 'react';
import { mockProducts } from '../data/mockData';

const AppContext = createContext();

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  // View state
  const [currentView, setCurrentView] = useState('home');
  
  // User state
  const [user, setUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('signin');
  
  // Product state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [filteredProducts, setFilteredProducts] = useState(mockProducts);
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  
  // Chat state
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { type: 'bot', message: 'Hello! How can I help you with RALA today?' }
  ]);
  const [newMessage, setNewMessage] = useState('');

  // Filter products based on search and category
  useEffect(() => {
    let filtered = mockProducts;
    
    if (searchQuery) {
      filtered = filtered.filter(product => 
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(product => 
        product.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }
    
    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategory]);

  // Auth functions
  const login = (userData) => {
    setUser(userData);
    setShowAuthModal(false);
  };

  const logout = () => {
    setUser(null);
  };

  // Chat functions
  const sendMessage = (message) => {
    if (message.trim()) {
      setChatMessages(prev => [...prev, { type: 'user', message }]);
      setNewMessage('');
      
      // Simulate bot response
      setTimeout(() => {
        setChatMessages(prev => [...prev, { 
          type: 'bot', 
          message: 'Thanks for your message! How can I help you today?' 
        }]);
      }, 1000);
    }
  };

  const value = {
    // View state
    currentView,
    setCurrentView,
    
    // User state
    user,
    setUser,
    showAuthModal,
    setShowAuthModal,
    authMode,
    setAuthMode,
    login,
    logout,
    
    // Product state
    selectedProduct,
    setSelectedProduct,
    filteredProducts,
    setFilteredProducts,
    
    // Search state
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    
    // Chat state
    showChatbot,
    setShowChatbot,
    chatMessages,
    setChatMessages,
    newMessage,
    setNewMessage,
    sendMessage
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};