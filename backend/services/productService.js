const Product = require('../models/productModel');
const OpenAI = require('openai');

class ProductService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  // Generate AI description
  async generateDescription(title, category, features = []) {
    if (!process.env.OPENAI_API_KEY) {
      return this.generateFallbackDescription(title, category);
    }

    try {
      const prompt = `Generate a compelling rental product description for a ${category} item titled "${title}". 
      ${features.length > 0 ? `Key features: ${features.join(', ')}` : ''}
      
      The description should be:
      - Professional and trustworthy
      - Highlighting rental benefits
      - Including safety/maintenance information
      - Optimized for Saudi Arabian market
      - 50-100 words
      
      Focus on why someone would want to rent this item rather than buy it.`;

      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150,
        temperature: 0.7,
      });

      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI description generation failed:', error);
      return this.generateFallbackDescription(title, category);
    }
  }

  // Fallback description generator
  generateFallbackDescription(title, category) {
    const benefits = [
      'High-quality',
      'Well-maintained',
      'Perfect condition',
      'Professional grade',
      'Ready to use'
    ];

    const randomBenefit = benefits[Math.floor(Math.random() * benefits.length)];
    
    return `${randomBenefit} ${title.toLowerCase()} available for rent. Perfect for your ${category.toLowerCase()} needs. Thoroughly cleaned and inspected before each rental. Great value alternative to purchasing.`;
  }

  // Calculate product score for ranking
  calculateProductScore(product) {
    let score = 0;

    // Base score from product data
    score += product.premium ? 50 : 0;
    score += product.verified ? 30 : 0;
    score += product.insurance_included ? 10 : 0;

    // Owner trust score influence
    score += (product.owner_trust_score || 0) * 5;

    // Rating influence
    if (product.avg_rating && product.review_count > 0) {
      score += product.avg_rating * 10;
      score += Math.min(product.review_count, 10); // Max 10 points from review count
    }

    // Recency bonus (newer products get slight boost)
    const daysOld = (Date.now() - new Date(product.created_at)) / (1000 * 60 * 60 * 24);
    if (daysOld < 30) {
      score += 20 - (daysOld * 0.67); // Linear decrease over 30 days
    }

    return Math.round(score);
  }

  // Get similar products
  async getSimilarProducts(productId, limit = 5) {
    const product = await Product.findById(productId);
    if (!product) return [];

    const query = `
      SELECT p.*, c.name as category_name,
             COALESCE(AVG(r.rating), 0) as avg_rating,
             COUNT(r.id) as review_count,
             pi.image_url as primary_image,
             (6371 * acos(cos(radians($2)) * cos(radians(p.latitude)) * 
              cos(radians(p.longitude) - radians($3)) + sin(radians($2)) * 
              sin(radians(p.latitude)))) AS distance
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE p.id != $1 
      AND p.status = 'active'
      AND (p.category_id = $4 OR p.price_per_day BETWEEN $5 AND $6)
      GROUP BY p.id, c.name, pi.image_url
      HAVING (6371 * acos(cos(radians($2)) * cos(radians(p.latitude)) * 
              cos(radians(p.longitude) - radians($3)) + sin(radians($2)) * 
              sin(radians(p.latitude)))) <= 50
      ORDER BY distance, ABS(p.price_per_day - $7)
      LIMIT $8
    `;

    const priceRange = product.price_per_day * 0.5; // 50% price range
    const result = await db.query(query, [
      productId,
      product.latitude,
      product.longitude,
      product.category_id,
      product.price_per_day - priceRange,
      product.price_per_day + priceRange,
      product.price_per_day,
      limit
    ]);

    return result.rows;
  }

  // Validate product data
  validateProductData(productData) {
    const errors = [];

    // Required fields
    if (!productData.title || productData.title.trim().length < 5) {
      errors.push('Title must be at least 5 characters long');
    }

    if (!productData.description || productData.description.trim().length < 20) {
      errors.push('Description must be at least 20 characters long');
    }

    if (!productData.price_per_day || productData.price_per_day < 1) {
      errors.push('Price per day must be at least 1 SAR');
    }

    if (productData.price_per_day > 10000) {
      errors.push('Price per day cannot exceed 10,000 SAR');
    }

    // Location validation
    if (!productData.latitude || !productData.longitude) {
      errors.push('Location coordinates are required');
    }

    // Rental period validation
    if (productData.min_rental_days && productData.max_rental_days) {
      if (productData.min_rental_days > productData.max_rental_days) {
        errors.push('Minimum rental days cannot be greater than maximum');
      }
    }

    return errors;
  }

  // Get product availability calendar
  async getAvailabilityCalendar(productId, startDate, endDate) {
    const bookingsQuery = `
      SELECT start_date, end_date, status
      FROM bookings
      WHERE product_id = $1
      AND status IN ('approved', 'confirmed')
      AND end_date >= $2
      AND start_date <= $3
    `;

    const bookings = await db.query(bookingsQuery, [productId, startDate, endDate]);
    
    const unavailableQuery = `
      SELECT date
      FROM product_availability
      WHERE product_id = $1
      AND date BETWEEN $2 AND $3
      AND available = false
    `;

    const unavailableDates = await db.query(unavailableQuery, [productId, startDate, endDate]);

    return {
      bookings: bookings.rows,
      unavailable_dates: unavailableDates.rows.map(row => row.date)
    };
  }
}

module.exports = new ProductService();