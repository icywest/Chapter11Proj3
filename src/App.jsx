import { Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import Shell from './components/Shell.jsx'

// Lazy load views for code splitting
const HomeView = lazy(() => import('./views/HomeView.jsx'))
const ClientView = lazy(() => import('./views/ClientView.jsx'))
const CompanyView = lazy(() => import('./views/CompanyView.jsx'))

// Loading fallback component
const LoadingFallback = () => (
  <div className="loading-fallback" role="status" aria-live="polite">
    <p>Loading page…</p>
  </div>
)

// 404 Not Found component
const NotFound = () => (
  <div className="not-found" role="alert">
    <h2>404 - Page Not Found</h2>
    <p>The page you're looking for doesn't exist.</p>
  </div>
)

/**
 * App - Main application routing configuration
 */
export default function App() {
  return (
    <Shell>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/home" replace />} />
          
          {/* Main routes */}
          <Route path="/home" element={<HomeView />} />
          <Route path="/client/:clientId" element={<ClientView />} />
          <Route path="/company/:symbol" element={<CompanyView />} />
          
          {/* 404 fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Shell>
  )
}