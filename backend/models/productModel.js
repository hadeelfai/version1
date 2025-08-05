const db = require('../db');

class ProductModel {
  // Create new product
  async create(productData) {
    const {
      owner_id, title, description, category_id, price_per_day,
      security_deposit, location_address, latitude, longitude,
      city, region, insurance_included, insurance_fee,
      min_rental_days, max_rental_days, images = []
    } = productData;

    const client = await db.getClient();
    
    try {
      await client.query('BEGIN');

      // Insert product
      const productQuery = `
        INSERT INTO products (
          owner_id, title, description, category_id, price_per_day,
          security_deposit, location_address, latitude, longitude,
          city, region, insurance_included, insurance_fee,
          min_rental_days, max_rental_days
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *
      `;

      const productResult = await client.query(productQuery, [
        owner_id, title, description, category_id, price_per_day,
        security_deposit, location_address, latitude, longitude,
        city, region, insurance_included, insurance_fee,
        min_rental_days, max_rental_days
      ]);

      const product = productResult.rows[0];

      // Insert images
      if (images.length > 0) {
        const imageQuery = `
          INSERT INTO product_images (product_id, image_url, is_primary, order_index)
          VALUES ($1, $2, $3, $4)
        `;

        for (let i = 0; i < images.length; i++) {
          await client.query(imageQuery, [
            product.id, 
            images[i], 
            i === 0, // First image is primary
            i
          ]);
        }
      }

      await client.query('COMMIT');
      return await this.findByIdWithDetails(product.id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Find products with filters and pagination
  async findWithFilters(filters) {
    let query = `
      SELECT p.*, c.name as category_name, u.full_name as owner_name,
             u.avatar_url as owner_avatar, u.trust_score as owner_trust_score,
             COALESCE(AVG(r.rating), 0) as avg_rating,
             COUNT(r.id) as review_count,
             pi.image_url as primary_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.owner_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE p.status = 'active'
    `;

    const params = [];
    let paramCount = 1;

    // Category filter
    if (filters.category) {
      query += ` AND c.slug = ${paramCount}`;
      params.push(filters.category);
      paramCount++;
    }

    // Price range filter
    if (filters.min_price) {
      query += ` AND p.price_per_day >= ${paramCount}`;
      params.push(filters.min_price);
      paramCount++;
    }

    if (filters.max_price) {
      query += ` AND p.price_per_day <= ${paramCount}`;
      params.push(filters.max_price);
      paramCount++;
    }

    // Location filter (using Haversine formula)
    if (filters.lat && filters.lng) {
      query += ` AND (
        6371 * acos(
          cos(radians(${paramCount})) * cos(radians(p.latitude)) * 
          cos(radians(p.longitude) - radians(${paramCount + 1})) + 
          sin(radians(${paramCount})) * sin(radians(p.latitude))
        )
      ) <= ${paramCount + 2}`;
      params.push(filters.lat, filters.lng, filters.radius);
      paramCount += 3;
    }

    // Location text filter
    if (filters.location) {
      query += ` AND (p.city ILIKE ${paramCount} OR p.region ILIKE ${paramCount})`;
      params.push(`%${filters.location}%`);
      paramCount++;
    }

    query += `
      GROUP BY p.id, c.name, u.full_name, u.avatar_url, u.trust_score, pi.image_url
      ORDER BY p.premium DESC, p.created_at DESC
      LIMIT ${paramCount} OFFSET ${paramCount + 1}
    `;

    params.push(filters.limit, (filters.page - 1) * filters.limit);

    const result = await db.query(query, params);
    return result.rows;
  }

  // Count products with filters
  async countWithFilters(filters) {
    let query = `
      SELECT COUNT(DISTINCT p.id)
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.status = 'active'
    `;

    const params = [];
    let paramCount = 1;

    // Apply same filters as findWithFilters
    if (filters.category) {
      query += ` AND c.slug = ${paramCount}`;
      params.push(filters.category);
      paramCount++;
    }

    if (filters.min_price) {
      query += ` AND p.price_per_day >= ${paramCount}`;
      params.push(filters.min_price);
      paramCount++;
    }

    if (filters.max_price) {
      query += ` AND p.price_per_day <= ${paramCount}`;
      params.push(filters.max_price);
      paramCount++;
    }

    if (filters.lat && filters.lng) {
      query += ` AND (
        6371 * acos(
          cos(radians(${paramCount})) * cos(radians(p.latitude)) * 
          cos(radians(p.longitude) - radians(${paramCount + 1})) + 
          sin(radians(${paramCount})) * sin(radians(p.latitude))
        )
      ) <= ${paramCount + 2}`;
      params.push(filters.lat, filters.lng, filters.radius);
      paramCount += 3;
    }

    if (filters.location) {
      query += ` AND (p.city ILIKE ${paramCount} OR p.region ILIKE ${paramCount})`;
      params.push(`%${filters.location}%`);
      paramCount++;
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }

  // Find product by ID with all details
  async findByIdWithDetails(id) {
    const query = `
      SELECT p.*, c.name as category_name, u.full_name as owner_name,
             u.avatar_url as owner_avatar, u.trust_score as owner_trust_score,
             u.phone as owner_phone, u.nafath_verified as owner_verified,
             COALESCE(AVG(r.rating), 0) as avg_rating,
             COUNT(r.id) as review_count
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users u ON p.owner_id = u.id
      LEFT JOIN reviews r ON p.id = r.product_id
      WHERE p.id = $1
      GROUP BY p.id, c.name, u.full_name, u.avatar_url, u.trust_score, 
               u.phone, u.nafath_verified
    `;

    const result = await db.query(query, [id]);
    if (result.rows.length === 0) return null;

    const product = result.rows[0];

    // Get images
    const imageQuery = `
      SELECT image_url, is_primary, order_index
      FROM product_images
      WHERE product_id = $1
      ORDER BY order_index
    `;
    const imageResult = await db.query(imageQuery, [id]);
    product.images = imageResult.rows;

    return product;
  }

  // Check availability for date range
  async checkAvailability(productId, startDate, endDate) {
    const query = `
      SELECT COUNT(*) as blocked_days
      FROM product_availability
      WHERE product_id = $1 
      AND date BETWEEN $2 AND $3 
      AND available = false
    `;

    const result = await db.query(query, [productId, startDate, endDate]);
    return parseInt(result.rows[0].blocked_days) === 0;
  }

  // Get availability calendar
  async getAvailability(productId, startDate, endDate) {
    const query = `
      SELECT date, available
      FROM product_availability
      WHERE product_id = $1 
      AND date BETWEEN $2 AND $3
      ORDER BY date
    `;

    const result = await db.query(query, [productId, startDate, endDate]);
    return result.rows;
  }

  // Update product
  async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE products 
      SET ${fields.join(', ')}
      WHERE id = ${paramCount}
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Delete product
  async delete(id) {
    const query = 'DELETE FROM products WHERE id = $1';
    await db.query(query, [id]);
  }

  // Find by owner
  async findByOwner(ownerId, options = {}) {
    const { page = 1, limit = 10, status = 'active' } = options;

    const query = `
      SELECT p.*, c.name as category_name,
             COALESCE(AVG(r.rating), 0) as avg_rating,
             COUNT(r.id) as review_count,
             pi.image_url as primary_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = true
      WHERE p.owner_id = $1 AND p.status = $2
      GROUP BY p.id, c.name, pi.image_url
      ORDER BY p.created_at DESC
      LIMIT $3 OFFSET $4
    `;

    const result = await db.query(query, [
      ownerId, status, limit, (page - 1) * limit
    ]);
    return result.rows;
  }
}

module.exports = new ProductModel();