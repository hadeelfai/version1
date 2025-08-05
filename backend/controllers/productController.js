const Product = require('../models/productModel');
const { validationResult } = require('express-validator');
const S3Service = require('../services/s3Service');

class ProductController {
  // Get all products with filters
  async getProducts(req, res) {
    try {
      const {
        category,
        location,
        min_price,
        max_price,
        lat,
        lng,
        radius = 10,
        page = 1,
        limit = 20
      } = req.query;

      const filters = {
        category,
        location,
        min_price: min_price ? parseFloat(min_price) : null,
        max_price: max_price ? parseFloat(max_price) : null,
        lat: lat ? parseFloat(lat) : null,
        lng: lng ? parseFloat(lng) : null,
        radius: parseFloat(radius),
        page: parseInt(page),
        limit: parseInt(limit)
      };

      const products = await Product.findWithFilters(filters);
      const total = await Product.countWithFilters(filters);

      res.json({
        products,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          pages: Math.ceil(total / filters.limit)
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Get single product
  async getProduct(req, res) {
    try {
      const { id } = req.params;
      const product = await Product.findByIdWithDetails(id);
      
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      res.json({ product });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Create new product
  async createProduct(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const productData = {
        ...req.body,
        owner_id: req.userId
      };

      // Handle image uploads
      if (req.files && req.files.length > 0) {
        const imageUrls = await Promise.all(
          req.files.map(file => S3Service.uploadFile(file))
        );
        productData.images = imageUrls;
      }

      const product = await Product.create(productData);

      res.status(201).json({
        message: 'Product created successfully',
        product
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Update product
  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      
      // Check if user owns the product
      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      if (product.owner_id !== req.userId) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const updatedProduct = await Product.update(id, req.body);

      res.json({
        message: 'Product updated successfully',
        product: updatedProduct
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Delete product
  async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      
      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({ message: 'Product not found' });
      }

      if (product.owner_id !== req.userId) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      await Product.delete(id);

      res.json({ message: 'Product deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }

  // Get product availability
  async getAvailability(req, res) {
    try {
      const { id } = req.params;
      const { start_date, end_date } = req.query;

      const availability = await Product.getAvailability(id, start_date, end_date);

      res.json({ availability });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
}

module.exports = new ProductController();