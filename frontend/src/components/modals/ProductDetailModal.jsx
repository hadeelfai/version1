import React from 'react';
import { X, Star, MapPin, User, Shield } from 'lucide-react';
import { useAppContext } from '../../context/AppContext';

const ProductDetailModal = ({ product, onClose }) => {
  const { user, setShowAuthModal } = useAppContext();

  const handleBookClick = () => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      alert('Booking feature coming soon!');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">{product.title}</h2>
          <button onClick={onClose}>
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-64 object-cover rounded-lg mb-4"
              />
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Description</h3>
                  <p className="text-gray-600">{product.description}</p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="font-semibold">{product.rating}</span>
                    <span className="text-gray-500">({product.reviews} reviews)</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{product.location}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-gray-400" />
                  <span className="text-gray-600">{product.owner}</span>
                  {product.verified && (
                    <Shield className="w-4 h-4 text-blue-500" title="Verified Owner" />
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-2xl font-bold">SAR {product.price}</span>
                  <span className="text-gray-500">per day</span>
                </div>
                {product.deposit && (
                  <p className="text-sm text-gray-600">
                    + SAR {product.deposit} security deposit
                  </p>
                )}
              </div>

              <button
                onClick={handleBookClick}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
              >
                {!user ? 'Sign In to Book' : 'Book Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;