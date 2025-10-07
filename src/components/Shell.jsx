import { NavLink, useLocation } from 'react-router-dom'
import { useMemo } from 'react'

/**
 * Shell - Main application layout with sidebar navigation
 */
export default function Shell({ children }) {
  const location = useLocation()

  // Determine current section for better UX
  const currentSection = useMemo(() => {
    const path = location.pathname
    if (path.startsWith('/client/')) return 'client'
    if (path.startsWith('/company/')) return 'company'
    return 'home'
  }, [location.pathname])

  // Breadcrumb for better navigation context
  const breadcrumb = useMemo(() => {
    switch (currentSection) {
      case 'client':
        return 'Client Portfolio'
      case 'company':
        return 'Company Details'
      default:
        return 'Home'
    }
  }, [currentSection])

  return (
    <div className="shell">
      {/* Sidebar Navigation */}
      <aside className="sidebar" role="navigation" aria-label="Main navigation">
        <div className="sidebar-header">
          <h3>Stock Dashboard</h3>
          <p className="sidebar-subtitle">Portfolio Management System</p>
        </div>

        <nav className="nav">
          <NavLink
            to="/home"
            className={({ isActive }) => `navlink ${isActive ? 'active' : ''}`}
            aria-current={currentSection === 'home' ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden="true">🏠</span>
            <span>Home</span>
          </NavLink>

          {currentSection === 'client' && (
            <div className="nav-context">
              <span className="nav-icon" aria-hidden="true">📊</span>
              <span>Viewing Portfolio</span>
            </div>
          )}

          {currentSection === 'company' && (
            <div className="nav-context">
              <span className="nav-icon" aria-hidden="true">📈</span>
              <span>Viewing Company</span>
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <p className="sidebar-help">
            <strong>How to use:</strong><br />
            Select a client on the Home page to view their portfolio. 
            Click any holding to see detailed company charts and information.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <section className="content" role="main">
        {/* Breadcrumb */}
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span className="breadcrumb-item">{breadcrumb}</span>
        </nav>

        {/* Page Content */}
        <div className="content-inner">
          {children}
        </div>
      </section>
    </div>
  )
}