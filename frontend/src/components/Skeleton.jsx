export function Skeleton({ className = '', variant = 'line', ...props }) {
  return (
    <span
      aria-hidden="true"
      className={`skeleton skeleton-${variant} ${className}`.trim()}
      {...props}
    />
  )
}

export function SkeletonCards({
  count = 4,
  className = 'package-grid showcase-package-grid',
  variant = 'card',
}) {
  return (
    <div className={className} role="status" aria-label="Loading content" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className={`skeleton-card${variant === 'image' ? ' skeleton-card-image-only' : ''}`} key={index}>
          <Skeleton variant="image" />
          {variant !== 'image' && (
            <div className="skeleton-card-body">
              <Skeleton variant="line" className="skeleton-line-short" />
              <Skeleton variant="line" className="skeleton-line-title" />
              <Skeleton variant="line" />
              <Skeleton variant="line" className="skeleton-line-medium" />
              <div className="skeleton-card-footer">
                <Skeleton variant="button" />
                <Skeleton variant="button" />
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function SkeletonTable({ rows = 6, columns = 4 }) {
  return (
    <div
      className="skeleton-table"
      role="status"
      aria-label="Loading records"
      aria-busy="true"
      style={{ '--skeleton-columns': columns }}
    >
      <div className="skeleton-table-row skeleton-table-head">
        {Array.from({ length: columns }, (_, index) => <Skeleton variant="line" key={index} />)}
      </div>
      {Array.from({ length: rows }, (_, row) => (
        <div className="skeleton-table-row" key={row}>
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton variant="line" key={column} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function LoadingStatus({ label = 'Loading...' }) {
  return (
    <p className="loading-status" role="status" aria-live="polite">
      <span aria-hidden="true" />
      {label}
    </p>
  )
}
