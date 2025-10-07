import { useEffect, useMemo, useState, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { getCompanies, getHistory } from '../api'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'

// Constants
const CHART_CONFIG = {
  strokeDasharray: '3 3',
  lineType: 'monotone',
  animationDuration: 300
}

const COLORS = {
  high: '#22c55e',
  low: '#ef4444',
  volume: '#3b82f6'
}

/**
 * CompanyView - Displays company information and historical price/volume charts
 * Route: /company/:symbol
 */
export default function CompanyView() {
  const { symbol } = useParams()

  const [state, setState] = useState({
    company: null,
    history: [],
    loading: true,
    error: null
  })

  // Fetch company data and history
  useEffect(() => {
    let isMounted = true
    const controller = new AbortController()

    const fetchCompanyData = async () => {
      if (!symbol) {
        setState(prev => ({ ...prev, loading: false, error: 'No symbol provided' }))
        return
      }

      try {
        setState(prev => ({ ...prev, loading: true, error: null }))

        const [companies, history] = await Promise.all([
          getCompanies(),
          getHistory(symbol)
        ])

        if (!isMounted) return

        const company = companies.find(c =>
          (c.symbol ?? c.ticker ?? '').toLowerCase() === symbol.toLowerCase()
        )

        setState({
          company: company || null,
          history: Array.isArray(history) ? history : [],
          loading: false,
          error: company ? null : `Company with symbol "${symbol}" not found`
        })
      } catch (error) {
        if (!isMounted) return
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message || 'Failed to load company data'
        }))
      }
    }

    fetchCompanyData()

    return () => {
      isMounted = false
      controller.abort()
    }
  }, [symbol])

  // Transform history data for High/Low chart
  const highLowData = useMemo(() => {
    return state.history.map(entry => ({
      date: entry.date,
      high: Number(entry.high ?? 0),
      low: Number(entry.low ?? 0)
    }))
  }, [state.history])

  // Transform history data for Volume chart
  const volumeData = useMemo(() => {
    return state.history.map(entry => ({
      date: entry.date,
      volume: Number(entry.volume ?? 0)
    }))
  }, [state.history])

  // Derive company display values
  const companyInfo = useMemo(() => ({
    name: state.company?.name ?? state.company?.company ?? symbol?.toUpperCase() ?? 'Unknown',
    sector: state.company?.sector ?? state.company?.industry ?? '',
    website: state.company?.website ?? state.company?.url ?? ''
  }), [state.company, symbol])

  // Custom tooltip for better UX
  const CustomTooltip = useCallback(({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null

    return (
      <div className="chart-tooltip" style={{
        background: 'white',
        padding: '0.75rem',
        border: '1px solid #e5e7eb',
        borderRadius: '0.375rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <p style={{ margin: 0, fontWeight: 600, marginBottom: '0.25rem' }}>{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ margin: 0, color: entry.color, fontSize: '0.875rem' }}>
            {entry.name}: {entry.value.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }, [])

  const { loading, error } = state

  return (
    <div className="company-view">
      {/* Company Header */}
      <header className="header-bar secondary" role="banner">
        <h2>{companyInfo.name}</h2>
        {(companyInfo.sector || companyInfo.website) && (
          <div className="meta" role="contentinfo">
            {companyInfo.sector && <span>{companyInfo.sector}</span>}
            {companyInfo.website && (
              <>
                {' · '}
                <a
                  href={companyInfo.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${companyInfo.name} website`}
                >
                  {companyInfo.website}
                </a>
              </>
            )}
          </div>
        )}
      </header>

      {/* Loading State */}
      {loading && (
        <div className="status-message" role="status" aria-live="polite">
          <p>Loading company data…</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="status-message error" role="alert" aria-live="assertive">
          <p>Error: {error}</p>
        </div>
      )}

      {/* Charts Grid */}
      {!loading && !error && (
        <div className="grid" role="main">
          {/* High/Low Chart */}
          <section className="chart-card" aria-labelledby="highlow-title">
            <h3 id="highlow-title">High / Low Price</h3>
            <div className="chart-wrap" role="img" aria-label="High and low price chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={highLowData}>
                  <CartesianGrid strokeDasharray={CHART_CONFIG.strokeDasharray} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type={CHART_CONFIG.lineType}
                    dataKey="high"
                    stroke={COLORS.high}
                    strokeWidth={2}
                    dot={false}
                    name="High"
                    animationDuration={CHART_CONFIG.animationDuration}
                  />
                  <Line
                    type={CHART_CONFIG.lineType}
                    dataKey="low"
                    stroke={COLORS.low}
                    strokeWidth={2}
                    dot={false}
                    name="Low"
                    animationDuration={CHART_CONFIG.animationDuration}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Volume Chart */}
          <section className="chart-card" aria-labelledby="volume-title">
            <h3 id="volume-title">Trading Volume</h3>
            <div className="chart-wrap" role="img" aria-label="Trading volume chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={volumeData}>
                  <CartesianGrid strokeDasharray={CHART_CONFIG.strokeDasharray} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type={CHART_CONFIG.lineType}
                    dataKey="volume"
                    stroke={COLORS.volume}
                    strokeWidth={2}
                    dot={false}
                    name="Volume"
                    animationDuration={CHART_CONFIG.animationDuration}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}