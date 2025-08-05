import React from 'react';
import { MapPin } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { mockProducts } from '../data/mockData';

const MapPage = () => {
  const { setSelectedProduct } = useAppContext();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Available Rentals Near You</h2>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-gray-100 rounded-lg h-96 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 rounded-lg"></div>
            <div className="relative z-10 text-center text-white">
              <MapPin className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Interactive Map</h3>
              <p className="text-blue-100">Map showing available rentals will be displayed here</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-800">Nearby Items</h3>
          {mockProducts.slice(0, 3).map(product => (
            <div key={product.id} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex space-x-3">
                <img
                  src={product.image}
                  alt={product.title}
                  className="w-16 h-16 object-cover rounded"
                />
                <div className="flex-1">
                  <h4 className="font-medium text-sm">{product.title}</h4>
                  <p className="text-xs text-gray-600">{product.location}</p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-bold">SAR {product.price}/day</span>
                    <button 
                      onClick={() => setSelectedProduct(product)}
                      className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MapPage;