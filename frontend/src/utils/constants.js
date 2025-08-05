// App constants
export const APP_CONFIG = {
  name: 'RāLa',
  tagline: 'Rent, lease, and earn — all in one place.',
  description: 'RALA is a proudly Saudi platform that helps people earn from underutilized items or access what they need at affordable prices.',
  version: '1.0.0'
};

export const VIEWS = {
  HOME: 'home',
  MAP: 'map',
  LIST: 'list',
  PROFILE: 'profile'
};

export const AUTH_MODES = {
  SIGNIN: 'signin',
  SIGNUP: 'signup'
};

export const MESSAGE_TYPES = {
  USER: 'user',
  BOT: 'bot'
};

export const PRODUCT_STATUS = {
  AVAILABLE: 'available',
  RENTED: 'rented',
  MAINTENANCE: 'maintenance'
};

export const CURRENCY = {
  SYMBOL: 'SAR',
  CODE: 'SAR'
};

export const COLORS = {
  primary: 'blue-600',
  secondary: 'green-500',
  accent: 'purple-500',
  warning: 'orange-500',
  success: 'green-500',
  error: 'red-500'
};

export const ROUTES = {
  HOME: '/',
  MAP: '/map',
  LIST: '/list',
  PROFILE: '/profile'
};

export const API_ENDPOINTS = {
  PRODUCTS: '/api/products',
  USERS: '/api/users',
  BOOKINGS: '/api/bookings',
  CATEGORIES: '/api/categories'
};

export const DEFAULT_LOCATION = {
  city: 'Riyadh',
  country: 'Saudi Arabia',
  lat: 24.7136,
  lng: 46.6753
};

export const FORM_VALIDATION = {
  MIN_PASSWORD_LENGTH: 8,
  MIN_DESCRIPTION_LENGTH: 20,
  MAX_DESCRIPTION_LENGTH: 500,
  MIN_PRICE: 1,
  MAX_PRICE: 10000
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 12,
  MAX_PAGE_SIZE: 50
};

export const SEARCH_FILTERS = {
  SORT_OPTIONS: [
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest First' },
    { value: 'location', label: 'Nearest to Me' }
  ],
  PRICE_RANGES: [
    { min: 0, max: 50, label: 'Under SAR 50' },
    { min: 50, max: 100, label: 'SAR 50 - 100' },
    { min: 100, max: 200, label: 'SAR 100 - 200' },
    { min: 200, max: 500, label: 'SAR 200 - 500' },
    { min: 500, max: null, label: 'Over SAR 500' }
  ]
};