/**
 * LoadingSpinner - Reusable loading indicator component
 */
export default function LoadingSpinner({ size = 'medium', message = 'Loading…' }) {
  const sizeClass = `spinner-${size}`
  
  return (
    <div className="loading-spinner-container" role="status" aria-live="polite">
      <div className={`spinner ${sizeClass}`} aria-hidden="true">
        <div className="spinner-circle"></div>
      </div>
      <p className="loading-message">{message}</p>
    </div>
  )
}