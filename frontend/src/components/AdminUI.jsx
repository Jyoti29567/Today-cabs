import Icon from './Icon'

export function AdminPageHeader({ eyebrow = 'ADMIN WORKSPACE', title, description, actions }) {
  return (
    <header className="admin-page-header">
      <div>
        <p>{eyebrow}</p>
        <h1>{title}</h1>
        {description && <span>{description}</span>}
      </div>
      {actions && <div className="admin-page-actions">{actions}</div>}
    </header>
  )
}

export function AdminCard({ title, description, actions, children, className = '' }) {
  return (
    <section className={`admin-ui-card ${className}`.trim()}>
      {(title || description || actions) && (
        <header className="admin-ui-card-header">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {actions && <div className="admin-ui-card-actions">{actions}</div>}
        </header>
      )}
      <div className="admin-ui-card-body">{children}</div>
    </section>
  )
}

export function AdminButton({ variant = 'secondary', icon, children, className = '', ...props }) {
  return (
    <button type="button" className={`admin-ui-button admin-ui-button-${variant} ${className}`.trim()} {...props}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  )
}

export function AdminStatusBadge({ tone = 'neutral', children }) {
  return <span className={`admin-ui-status admin-ui-status-${tone}`}>{children}</span>
}

export function AdminFormSection({ title, description, badge, children, className = '' }) {
  return (
    <fieldset className={`admin-form-section ${className}`.trim()}>
      <legend>
        <span>{title}</span>
        {badge && <em className="admin-form-section-badge">{badge}</em>}
      </legend>
      {description && <p>{description}</p>}
      <div className="admin-form-section-grid">{children}</div>
    </fieldset>
  )
}

export function AdminSummaryGrid({ items = [] }) {
  return (
    <div className="admin-summary-grid full-span">
      {items.map(item => (
        <div className="admin-summary-box" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value || '—'}</strong>
          {item.sub && <small>{item.sub}</small>}
        </div>
      ))}
    </div>
  )
}

export function AdminFilterPills({ options = [], value, onChange }) {
  return (
    <div className="admin-filter-pills" role="tablist">
      {options.map(option => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={value === option.value ? 'active' : ''}
          onClick={() => onChange(option.value)}
        >
          <span>{option.label}</span>
          {option.count !== undefined && <em>{option.count}</em>}
        </button>
      ))}
    </div>
  )
}

export function AdminEmptyState({ title, description, action }) {
  return (
    <div className="admin-ui-empty">
      <span aria-hidden="true">◫</span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

export function AdminConfirmDialog({ open, title = 'Confirm action', description, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  if (!open) return null

  return (
    <div className="admin-confirm-backdrop" role="presentation" onMouseDown={event => event.target === event.currentTarget && onCancel()}>
      <section className="admin-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="admin-confirm-title">
        <div className="admin-confirm-icon" aria-hidden="true">!</div>
        <h2 id="admin-confirm-title">{title}</h2>
        <p>{description}</p>
        <div className="admin-confirm-actions">
          <AdminButton onClick={onCancel}>Cancel</AdminButton>
          <AdminButton variant="danger" onClick={onConfirm}>{confirmLabel}</AdminButton>
        </div>
      </section>
    </div>
  )
}
