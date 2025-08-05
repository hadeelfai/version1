const { Pool } = require('pg');
const redis = require('redis');

const pgPool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

const redisClient = redis.createClient({
  url: process.env.REDIS_URL
});

redisClient.on('error', (err) => console.error('Redis error:', err));

(async () => {
  await redisClient.connect();
})();

module.exports = {
  query: async (text, params) => {
    try {
      const result = await pgPool.query(text, params);
      return result;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  },

  getClient: async () => {
    return await pgPool.connect();
  },

  redis: {
    get: async (key) => await redisClient.get(key),
    set: async (key, value, ttl = 3600) => await redisClient.set(key, value, { EX: ttl }),
    del: async (key) => await redisClient.del(key)
  }
};