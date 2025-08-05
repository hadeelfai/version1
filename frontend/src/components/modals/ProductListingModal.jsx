// components/product/ProductListingModal.jsx
import Modal from '../common/Modal';

const ProductListingModal = ({ isOpen, onClose, product }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="p-4">
        <h2 className="text-xl font-bold">{product.name}</h2>
        <p>{product.description}</p>
        <button onClick={onClose} className="mt-4 bg-blue-500 text-white px-4 py-2 rounded">
          Close
        </button>
      </div>
    </Modal>
  );
};

export default ProductListingModal;
