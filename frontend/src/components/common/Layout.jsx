import Header from './Header';
import Chatbot from './Chatbot';
import AuthModal from '../modals/AuthModal';
import ProductDetailModal from '../modals/ProductDetailModal';
import { useAppContext } from '../../context/AppContext';

import Footer from './Footer';

const Layout = ({ children }) => {
  const { showAuthModal, selectedProduct, setSelectedProduct } = useAppContext();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main>
        {children}
      </main>
      <Chatbot />

      <Footer />


      {showAuthModal && <AuthModal />}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}


        />
      )}
    </div>
  );
};

export default Layout;