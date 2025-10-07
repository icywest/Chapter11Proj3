const DEV = import.meta.env.DEV
const API_TIMEOUT = 10000 // 10 seconds

// Base URL configuration
const STOCKS_BASE = DEV
  ? '/stocks' // Vite proxy for development
  : 'https://www.randyconnolly.com/funwebdev/3rd/api/stocks'

/**
 * API endpoint definitions
 */
const endpoints = {
  clients: `${STOCKS_BASE}/client.php`,
  companies: `${STOCKS_BASE}/companies.php`,
  portfolioById: (id) => `${STOCKS_BASE}/portfolio.php?id=${encodeURIComponent(id)}`,
  portfolioByUser: (guid) => `${STOCKS_BASE}/portfolio.php?user=${encodeURIComponent(guid)}`,
  history: (symbol) => `${STOCKS_BASE}/history.php?symbol=${encodeURIComponent(symbol)}`
}

/**
 * Simple in-memory cache
 */
const cache = new Map()
const CACHE_DURATION = 5 * 60 * 1000 // 5 minutes

/**
 * Cache helper functions
 */
const cacheHelpers = {
  get(key) {
    const cached = cache.get(key)
    if (!cached) return null
    
    const isExpired = Date.now() - cached.timestamp > CACHE_DURATION
    if (isExpired) {
      cache.delete(key)
      return null
    }
    
    return cached.data
  },
  
  set(key, data) {
    cache.set(key, {
      data,
      timestamp: Date.now()
    })
  },
  
  clear() {
    cache.clear()
  }
}

/**
 * Custom fetch wrapper with timeout and abort support
 */
const fetchWithTimeout = async (url, options = {}, timeout = API_TIMEOUT) => {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    })
    clearTimeout(timeoutId)
    return response
  } catch (error) {
    clearTimeout(timeoutId)
    if (error.name === 'AbortError') {
      throw new Error(`Request timeout: ${url}`)
    }
    throw error
  }
}

/**
 * Core JSON fetcher with error handling and caching
 */
const getJSON = async (url, useCache = true) => {
  // Check cache first
  if (useCache) {
    const cached = cacheHelpers.get(url)
    if (cached) return cached
  }

  try {
    const response = await fetchWithTimeout(url)
    
    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status} ${response.statusText} for ${url}`
      )
    }

    const contentType = response.headers.get('content-type')
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error(`Invalid content type: expected JSON, got ${contentType}`)
    }

    const data = await response.json()
    
    // Cache successful response
    if (useCache) {
      cacheHelpers.set(url, data)
    }
    
    return data
  } catch (error) {
    // Enhanced error messages
    if (error.message.includes('Failed to fetch')) {
      throw new Error('Network error: Please check your connection')
    }
    throw error
  }
}

/**
 * Retry logic wrapper
 */
const withRetry = async (fn, retries = 2, delay = 1000) => {
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn()
    } catch (error) {
      if (i === retries) throw error
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)))
    }
  }
}

/* ==================== Public API Functions ==================== */

/**
 * Get array of all clients
 * @returns {Promise<Array>} Array of client objects
 */
export const getClients = () => withRetry(() => getJSON(endpoints.clients))

/**
 * Get a single client by ID or GUID
 * @param {string|number} idOrGuid - Client identifier
 * @returns {Promise<Object>} Client object
 */
export const getClient = (idOrGuid) => {
  if (!idOrGuid) {
    return Promise.reject(new Error('Client ID is required'))
  }

  const isGuid = typeof idOrGuid === 'string' && idOrGuid.includes('-')
  const query = isGuid 
    ? `?user=${encodeURIComponent(idOrGuid)}` 
    : `?id=${encodeURIComponent(idOrGuid)}`
  
  return withRetry(() => getJSON(`${endpoints.clients}${query}`))
}

/**
 * Get portfolio holdings for a client
 * @param {string|number} idOrGuid - Client identifier
 * @returns {Promise<Array>} Array of portfolio holdings
 */
export const getPortfolio = (idOrGuid) => {
  if (!idOrGuid) {
    return Promise.reject(new Error('Client ID is required'))
  }

  const isGuid = typeof idOrGuid === 'string' && idOrGuid.includes('-')
  const url = isGuid
    ? endpoints.portfolioByUser(idOrGuid)
    : endpoints.portfolioById(idOrGuid)
  
  return withRetry(() => getJSON(url))
}

/**
 * Get all company metadata
 * @returns {Promise<Array>} Array of company objects
 */
export const getCompanies = () => withRetry(() => getJSON(endpoints.companies))

/**
 * Get historical price data for a stock symbol
 * @param {string} symbol - Stock ticker symbol
 * @returns {Promise<Array>} Array of historical data points
 */
export const getHistory = (symbol) => {
  if (!symbol) {
    return Promise.reject(new Error('Stock symbol is required'))
  }
  
  return withRetry(() => getJSON(endpoints.history(symbol)))
}

/* ==================== Utility Functions ==================== */

/**
 * Get the most recent close price from history data
 * @param {Array} historyArray - Array of historical data
 * @returns {number} Latest closing price
 */
export const latestClose = (historyArray) => {
  if (!Array.isArray(historyArray) || historyArray.length === 0) return 0
  
  const latest = historyArray[historyArray.length - 1]
  return Number(latest.close ?? latest.price ?? 0)
}

/**
 * Calculate summary statistics from historical data
 * @param {Array} historyArray - Array of historical data
 * @returns {Object} Summary statistics
 */
export const summarizeHistory = (historyArray) => {
  if (!Array.isArray(historyArray) || historyArray.length === 0) {
    return {
      days: 0,
      latestDate: null,
      latestClose: 0,
      maxHigh: 0,
      minLow: 0,
      avgClose: 0,
      avgVolume: 0
    }
  }

  let maxHigh = -Infinity
  let minLow = Infinity
  let sumClose = 0
  let sumVolume = 0

  for (const entry of historyArray) {
    const high = Number(entry.high ?? 0)
    const low = Number(entry.low ?? 0)
    const close = Number(entry.close ?? 0)
    const volume = Number(entry.volume ?? 0)

    if (high > maxHigh) maxHigh = high
    if (low < minLow && low > 0) minLow = low
    
    sumClose += close
    sumVolume += volume
  }

  const lastEntry = historyArray[historyArray.length - 1]
  const days = historyArray.length

  return {
    days,
    latestDate: lastEntry.date,
    latestClose: Number(lastEntry.close ?? 0),
    maxHigh: maxHigh === -Infinity ? 0 : maxHigh,
    minLow: minLow === Infinity ? 0 : minLow,
    avgClose: sumClose / days,
    avgVolume: Math.round(sumVolume / days)
  }
}

/**
 * Clear the API cache
 * Useful for forcing fresh data fetch
 */
export const clearCache = () => {
  cacheHelpers.clear()
}

/**
 * Prefetch data for better UX
 * @param {string} type - Data type to prefetch ('clients', 'companies')
 * @returns {Promise<void>}
 */
export const prefetch = async (type) => {
  try {
    switch (type) {
      case 'clients':
        await getClients()
        break
      case 'companies':
        await getCompanies()
        break
      default:
        console.warn(`Unknown prefetch type: ${type}`)
    }
  } catch (error) {
    console.error(`Prefetch failed for ${type}:`, error)
  }
}

/**
 * Health check for API availability
 * @returns {Promise<boolean>} True if API is reachable
 */
export const healthCheck = async () => {
  try {
    await fetchWithTimeout(endpoints.clients, {}, 5000)
    return true
  } catch {
    return false
  }
}