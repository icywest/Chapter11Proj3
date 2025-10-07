/**
 * EmptyState - Display when no data is available
 */
export default function EmptyState({ 
  icon = '📭',
  title = 'No Data Available',
  message = 'There is no data to display at this time.',
  action,
  actionLabel
}) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-state-icon" aria-hidden="true">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-message">{message}</p>
      {action && actionLabel && (
        <button className="btn btn-primary" onClick={action}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}