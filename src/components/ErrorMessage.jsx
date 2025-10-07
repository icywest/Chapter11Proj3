/**
 * ErrorMessage - Reusable error display component
 */
export default function ErrorMessage({ 
  error, 
  onRetry, 
  title = 'Error',
  showDetails = true 
}) {
  const errorMessage = typeof error === 'string' 
    ? error 
    : error?.message || 'An unexpected error occurred'

  return (
    <div className="error-message-container" role="alert" aria-live="assertive">
      <div className="error-icon" aria-hidden="true">⚠️</div>
      <h3 className="error-title">{title}</h3>
      {showDetails && <p className="error-details">{errorMessage}</p>}
      {onRetry && (
        <button 
          className="btn btn-secondary" 
          onClick={onRetry}
          aria-label="Retry loading data"
        >
          Try Again
        </button>
      )}
    </div>
  )
}