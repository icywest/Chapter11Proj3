/**
 * Application-wide constants and configuration
 */

// API Configuration
export const API_CONFIG = {
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 2,
  RETRY_DELAY: 1000,
  CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
}

// UI Configuration
export const UI_CONFIG = {
  TOP_HOLDINGS_COUNT: 3,
  ITEMS_PER_PAGE: 25,
  CHART_ANIMATION_DURATION: 300
}

// Chart Colors
export const CHART_COLORS = {
  primary: '#3b82f6',
  success: '#22c55e',
  danger: '#ef4444',
  warning: '#f59e0b',
  info: '#06b6d4',
  high: '#22c55e',
  low: '#ef4444',
  volume: '#3b82f6'
}

// LocalStorage Keys
export const STORAGE_KEYS = {
  LAST_SYMBOL: 'lastSymbol',
  LAST_CLIENT: 'lastClient',
  USER_PREFERENCES: 'userPreferences',
  THEME: 'theme'
}

// Route Paths
export const ROUTES = {
  HOME: '/home',
  CLIENT: '/client/:clientId',
  COMPANY: '/company/:symbol',
  ROOT: '/'
}

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK: 'Network error: Please check your connection',
  NO_DATA: 'No data available',
  INVALID_ID: 'Invalid client ID provided',
  INVALID_SYMBOL: 'Invalid stock symbol provided',
  TIMEOUT: 'Request timeout: Please try again',
  UNKNOWN: 'An unexpected error occurred'
}

// Status Messages
export const STATUS_MESSAGES = {
  LOADING_CLIENTS: 'Loading clients…',
  LOADING_PORTFOLIO: 'Loading portfolio…',
  LOADING_COMPANY: 'Loading company data…',
  NO_CLIENTS: 'No clients available',
  NO_HOLDINGS: 'No holdings found for this client',
  COMPANY_NOT_FOUND: 'Company not found'
}