import React from 'react';
import { Search, Map, Plus, User, LogOut } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const Header = () => {
  const {
    currentView,
    setCurrentView,
    user,
    setShowAuthModal,
    setAuthMode,
    logout,
    searchQuery,
    setSearchQuery
  } = useAppContext();

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <h1 
              className="text-2xl font-bold text-blue-600 cursor-pointer" 
              onClick={() => setCurrentView('home')}
            >
              RāLa
            </h1>
            <div className="hidden md:flex items-center space-x-6">
              <button 
                onClick={() => setCurrentView('home')}
                className={`text-gray-700 hover:text-blue-600 ${
                  currentView === 'home' ? 'text-blue-600 font-medium' : ''
                }`}
              >
                Browse
              </button>
              <button 
                onClick={() => setCurrentView('map')}
                className={`text-gray-700 hover:text-blue-600 flex items-center space-x-1 ${
                  currentView === 'map' ? 'text-blue-600 font-medium' : ''
                }`}
              >
                <Map className="w-4 h-4" />
                <span>Map View</span>
              </button>
            </div>
          </div>
          
          <div className="flex-1 max-w-lg mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setCurrentView('list')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>List Item</span>
            </button>
            
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-gray-700">
                  <User className="w-5 h-5" />
                  <span>{user.name}</span>
                  <button
                    onClick={logout}
                    className="ml-2 text-gray-500 hover:text-gray-700"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="text-gray-700 hover:text-blue-600"
                >
                  Sign In
                </button>
                <button
                  onClick={() => {
                    setAuthMode('signup');
                    setShowAuthModal(true);
                  }}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;