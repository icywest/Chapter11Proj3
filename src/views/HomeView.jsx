import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getClients } from '../api'

/**
 * Extracts display name from client object with various formats
 */
const getClientName = (client) => {
  if (!client) return `Client ${client.id ?? client.user ?? ''}`

  const id = client.id ?? client.user
  
  return (
    client.name ||
    [client.first, client.firstname, client.firstName]
      .filter(Boolean)
      .join(' ') ||
    `${client.firstname ?? ''} ${client.lastname ?? ''}`.trim() ||
    `Client ${id}`
  )
}

/**
 * HomeView - Client selection landing page
 * Route: /home
 */
export default function HomeView() {
  const navigate = useNavigate()

  const [state, setState] = useState({
    clients: [],
    selectedClientId: '',
    loading: true,
    error: null
  })

  // Fetch clients list
  useEffect(() => {
    let isMounted = true

    const fetchClients = async () => {
      try {
        setState(prev => ({ ...prev, loading: true, error: null }))
        
        const clientsList = await getClients()
        
        if (!isMounted) return

        setState(prev => ({
          ...prev,
          clients: Array.isArray(clientsList) ? clientsList : [],
          loading: false,
          error: null
        }))
      } catch (error) {
        if (!isMounted) return
        
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message || 'Failed to load clients'
        }))
      }
    }

    fetchClients()

    return () => {
      isMounted = false
    }
  }, [])

  // Handle client selection
  const handleClientSelect = useCallback((event) => {
    setState(prev => ({ ...prev, selectedClientId: event.target.value }))
  }, [])

  // Navigate to selected client's portfolio
  const handleOpenClient = useCallback(() => {
    if (!state.selectedClientId) return
    navigate(`/client/${state.selectedClientId}`)
  }, [state.selectedClientId, navigate])

  // Handle Enter key on select
  const handleKeyPress = useCallback((event) => {
    if (event.key === 'Enter' && state.selectedClientId) {
      handleOpenClient()
    }
  }, [state.selectedClientId, handleOpenClient])

  const { clients, selectedClientId, loading, error } = state

  return (
    <div className="home-view">
      <header className="header-bar" role="banner">
        <h2>Home – React Project #3</h2>
        <p>Select a client to view their portfolio</p>
      </header>

      <main role="main">
        {/* Loading State */}
        {loading && (
          <div className="status-message" role="status" aria-live="polite">
            <p>Loading clients…</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="status-message error" role="alert" aria-live="assertive">
            <p>Error: {error}</p>
          </div>
        )}

        {/* Client Selector */}
        {!loading && !error && (
          <section className="select-block card" aria-labelledby="client-selector-title">
            <h3 id="client-selector-title">Choose a Client</h3>
            
            <div className="form-group">
              <label htmlFor="client-select" className="form-label">
                Client List
              </label>
              <select
                id="client-select"
                className="form-select"
                value={selectedClientId}
                onChange={handleClientSelect}
                onKeyPress={handleKeyPress}
                aria-label="Select a client from the list"
                aria-required="true"
              >
                <option value="">-- Select a Client --</option>
                {clients.map((client) => {
                  const id = client.id ?? client.user
                  const name = getClientName(client)
                  
                  return (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  )
                })}
              </select>
            </div>

            <div className="actions">
              <button
                className="btn btn-primary"
                onClick={handleOpenClient}
                disabled={!selectedClientId}
                aria-label="Open selected client's portfolio"
              >                
              Open Client Portfolio
              </button>
            </div>

            {clients.length === 0 && (
              <p className="empty-state">No clients available at this time.</p>
            )}
          </section>
        )}
      </main>
    </div>
  )
}