/**
 * Utility functions for the Stock Dashboard application
 */

/**
 * Formats a number as currency with proper locale and precision
 * @param {number|string} value - The number to format
 * @param {string} locale - The locale to use (default: user's locale)
 * @param {string} currency - The currency code (default: USD)
 * @returns {string} Formatted currency string
 */
export const formatCurrency = (value, locale = undefined, currency = 'USD') => {
  const numValue = Number(value)
  
  if (!isFinite(numValue)) return '0.00'
  
  return numValue.toLocaleString(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).replace(/^[^\d]+/, '') // Remove currency symbol for consistency with original
}

/**
 * Legacy money formatter (maintains backward compatibility)
 * Formats numbers as currency with 2 decimals
 * @param {number|string} n - The number to format
 * @returns {string} Formatted number string
 */
export const currency = (n) => {
  const numValue = Number(n)
  return isFinite(numValue)
    ? numValue.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    : '0.00'
}

/**
 * Formats large numbers with K/M/B suffixes
 * @param {number} num - The number to format
 * @param {number} precision - Decimal places (default: 1)
 * @returns {string} Formatted abbreviated number
 */
export const abbreviateNumber = (num, precision = 1) => {
  const numValue = Number(num)
  
  if (!isFinite(numValue)) return '0'
  
  const absValue = Math.abs(numValue)
  
  if (absValue >= 1e9) {
    return (numValue / 1e9).toFixed(precision) + 'B'
  }
  if (absValue >= 1e6) {
    return (numValue / 1e6).toFixed(precision) + 'M'
  }
  if (absValue >= 1e3) {
    return (numValue / 1e3).toFixed(precision) + 'K'
  }
  
  return numValue.toFixed(precision)
}

/**
 * Formats a date string to a more readable format
 * @param {string|Date} dateStr - The date to format
 * @param {string} locale - The locale to use
 * @returns {string} Formatted date string
 */
export const formatDate = (dateStr, locale = undefined) => {
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    
    return date.toLocaleDateString(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return dateStr
  }
}

/**
 * Safely parses a numeric value with fallback
 * @param {*} value - Value to parse
 * @param {number} fallback - Fallback value if parsing fails
 * @returns {number} Parsed number or fallback
 */
export const parseNumber = (value, fallback = 0) => {
  const parsed = Number(value)
  return isFinite(parsed) ? parsed : fallback
}

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, wait = 300) => {
  let timeout
  
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle function for performance optimization
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit = 300) => {
  let inThrottle
  
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Deep clone an object (simple implementation)
 * @param {*} obj - Object to clone
 * @returns {*} Cloned object
 */
export const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj
  
  try {
    return JSON.parse(JSON.stringify(obj))
  } catch {
    return obj
  }
}

/**
 * Calculate percentage change between two values
 * @param {number} oldValue - Original value
 * @param {number} newValue - New value
 * @returns {number} Percentage change
 */
export const percentageChange = (oldValue, newValue) => {
  const old = Number(oldValue)
  const newVal = Number(newValue)
  
  if (!isFinite(old) || !isFinite(newVal) || old === 0) return 0
  
  return ((newVal - old) / old) * 100
}