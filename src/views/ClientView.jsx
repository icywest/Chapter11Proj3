import { useEffect, useMemo, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getClient, getPortfolio } from '../api'
import { currency } from '../utils'

// Constants
const TOP_HOLDINGS_COUNT = 3
const STORAGE_KEY = 'lastSymbol'

/**
 * Normalizes portfolio data from various API response formats
 */
const normalizePortfolioData = (portfolioItem) => {
  const shares = Number(portfolioItem.amount ?? portfolioItem.shares ?? portfolioItem.quantity ?? 0)
  const price = Number(portfolioItem.close ?? portfolioItem.price ?? 0)
  const total = Number(portfolioItem.value ?? shares * price)

  return {
    symbol: portfolioItem.symbol,
    company: portfolioItem.name ?? portfolioItem.company ?? portfolioItem.companyName ?? portfolioItem.symbol,
    shares,
    price,
    total: Number(total.toFixed(2))
  }
}

/**
 * Extracts client name from various API response formats
 */
const getClientDisplayName = (client) => {
  if (!client) return 'Client'
  
  return (
    client.name ||
    [client.first, client.firstname, client.firstName]
      .filter(Boolean)
      .join(' ') ||
    'Client'
  )
}

/**
 * ClientView - Displays client portfolio with holdings and analytics
 * Route: /client/:clientId
 */
export default function ClientView() {
  const { clientId } = useParams()
  const navigate = useNavigate()

  const [state, setState] = useState({
    client: null,
    portfolio: [],
    loading: true,
    error: null
  })

  // Fetch client and portfolio data
  useEffect(() => {
    let isMounted = true

    const fetchClientData = async () => {
      if (!clientId) {
        setState(prev => ({ ...prev, loading: false, error: 'No client ID provided' }))
        return
      }

      try {
        setState(prev => ({ ...prev, loading: true, error: null }))

        const [clientInfo, portfolioData] = await Promise.all([
          getClient(clientId),
          getPortfolio(clientId)
        ])

        if (!isMounted) return

        const normalizedPortfolio = Array.isArray(portfolioData)
          ? portfolioData.map(normalizePortfolioData)
          : []

        setState({
          client: clientInfo,
          portfolio: normalizedPortfolio,
          loading: false,
          error: null
        })
      } catch (error) {
        if (!isMounted) return
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message || 'Failed to load client data'
        }))
      }
    }

    fetchClientData()

    return () => {
      isMounted = false
    }
  }, [clientId])

  // Calculate portfolio summary statistics
  const portfolioSummary = useMemo(() => {
    const totalValue = state.portfolio.reduce((sum, item) => sum + item.total, 0)
    const totalShares = state.portfolio.reduce((sum, item) => sum + item.shares, 0)
    
    return {
      totalValue: Number(totalValue.toFixed(2)),
      itemCount: state.portfolio.length,
      totalShares
    }
  }, [state.portfolio])

  // Get top holdings by total value
  const topHoldings = useMemo(() => {
    return [...state.portfolio]
      .sort((a, b) => b.total - a.total)
      .slice(0, TOP_HOLDINGS_COUNT)
  }, [state.portfolio])

  // Navigate to company detail page
  const handleCompanyClick = useCallback((symbol) => {
    if (!symbol) return
    
    try {
      localStorage.setItem(STORAGE_KEY, symbol)
    } catch (error) {
      console.warn('Failed to save symbol to localStorage:', error)
    }
    
    navigate(`/company/${symbol}`)
  }, [navigate])

  const clientName = getClientDisplayName(state.client)
  const { loading, error, portfolio } = state

  return (
    <div className="client-view">
      {/* Client Header */}
      <header className="header-bar secondary" role="banner">
        <h2>{clientName}</h2>
      </header>

      {/* Loading State */}
      {loading && (
        <div className="status-message" role="status" aria-live="polite">
          <p>Loading portfolio…</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="status-message error" role="alert" aria-live="assertive">
          <p>Error: {error}</p>
        </div>
      )}

      {/* Portfolio Content */}
      {!loading && !error && (
        <main role="main">
          {/* Top Holdings Cards */}
          {topHoldings.length > 0 && (
            <section className="top-cards" aria-labelledby="top-holdings-title">
              <h3 id="top-holdings-title" className="sr-only">Top Holdings</h3>
              {topHoldings.map((holding) => (
                <article
                  key={holding.symbol}
                  className="top-card"
                  onClick={() => handleCompanyClick(holding.symbol)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleCompanyClick(holding.symbol)
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View ${holding.company} details`}
                >
                  <div className="eyebrow">Top Holding</div>
                  <div className="symbol">{holding.symbol}</div>
                  <div className="company-name">{holding.company}</div>
                  <div className="value">Value: ${currency(holding.total)}</div>
                </article>
              ))}
            </section>
          )}

          {/* Portfolio Table */}
          <section aria-labelledby="portfolio-table-title">
            <h3 id="portfolio-table-title">Portfolio Details</h3>
            {portfolio.length === 0 ? (
              <p className="empty-state">No holdings found for this client.</p>
            ) : (
              <div className="table-container">
                <table className="table card" role="table">
                  <thead>
                    <tr>
                      <th scope="col">Symbol</th>
                      <th scope="col">Company</th>
                      <th scope="col" className="num">Shares</th>
                      <th scope="col" className="num">Current Price</th>
                      <th scope="col" className="num">Total Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolio.map((holding) => (
                      <tr
                        key={holding.symbol}
                        className="clickable-row"
                        onClick={() => handleCompanyClick(holding.symbol)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleCompanyClick(holding.symbol)
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label={`View ${holding.company} details`}
                      >
                        <td data-label="Symbol">{holding.symbol}</td>
                        <td data-label="Company">{holding.company}</td>
                        <td data-label="Shares" className="num">
                          {holding.shares.toLocaleString()}
                        </td>
                        <td data-label="Current Price" className="num">
                          ${currency(holding.price)}
                        </td>
                        <td data-label="Total Value" className="num">
                          ${currency(holding.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Portfolio Summary */}
          <section className="summary card" aria-labelledby="summary-title">
            <h3 id="summary-title" className="sr-only">Portfolio Summary</h3>
            <div className="summary-item">
              <strong>Total Portfolio Value:</strong>{' '}
              <span className="highlight">${currency(portfolioSummary.totalValue)}</span>
            </div>
            <div className="summary-item">
              <strong>Number of Holdings:</strong> {portfolioSummary.itemCount}
            </div>
            <div className="summary-item">
              <strong>Total Shares:</strong> {portfolioSummary.totalShares.toLocaleString()}
            </div>
          </section>
        </main>
      )}
    </div>
  )
}