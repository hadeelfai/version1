import React from 'react';
import { Star, Heart, User, Shield } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const ProductCard = ({ product }) => {
  const { setSelectedProduct } = useAppContext();

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-48 object-cover cursor-pointer"
          onClick={() => setSelectedProduct(product)}
        />
        {product.premium && (
          <span className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-medium">
            Premium
          </span>
        )}
        <button className="absolute top-2 right-10 text-white hover:text-red-500">
          <Heart className="w-5 h-5" />
        </button>
      </div>
      
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-500">{product.category}</span>
          <div className="flex items-center space-x-1">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm text-gray-600">{product.rating} ({product.reviews})</span>
          </div>
        </div>
        
        <h3 
          className="font-semibold text-gray-800 mb-2 cursor-pointer hover:text-blue-600" 
          onClick={() => setSelectedProduct(product)}
        >
          {product.title}
        </h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
        
        <div className="flex items-center space-x-2 mb-3">
          <User className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">{product.owner}</span>
          {product.verified && (
            <Shield className="w-4 h-4 text-blue-500" />
          )}
          <span className="text-sm text-gray-500">• {product.location}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-gray-800">SAR {product.price}</span>
            <span className="text-gray-500 text-sm ml-1">per day</span>
          </div>
          <button 
            onClick={() => setSelectedProduct(product)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Rent Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;