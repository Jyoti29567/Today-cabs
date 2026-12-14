import Icon from './Icon'

function getPageNumbers(currentPage, lastPage) {
  if (lastPage <= 7) {
    return Array.from({ length: lastPage }, (_, index) => index + 1)
  }
  const pages = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(lastPage - 1, currentPage + 1)
  if (start > 2) pages.push('...')
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < lastPage - 1) pages.push('...')
  pages.push(lastPage)
  return pages
}

export default function Pagination({
  currentPage = 1,
  lastPage = 1,
  total = 0,
  perPage = 9,
  onPageChange,
  itemLabel = 'results',
}) {
  if (!lastPage || lastPage <= 1) {
    if (!total) return null
    return (
      <div className="pagination-wrap">
        <span className="pagination-summary">
          Showing {total} {itemLabel}
        </span>
      </div>
    )
  }

  const startItem = (currentPage - 1) * perPage + 1
  const endItem = Math.min(total, currentPage * perPage)
  const pages = getPageNumbers(currentPage, lastPage)

  const handleSelect = page => {
    if (page === '...' || page === currentPage || page < 1 || page > lastPage) return
    onPageChange(page)
  }

  return (
    <nav className="pagination-wrap" aria-label="Pagination">
      <span className="pagination-summary">
        Showing {startItem}–{endItem} of {total} {itemLabel}
      </span>
      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn page-nav"
          disabled={currentPage <= 1}
          onClick={() => handleSelect(currentPage - 1)}
          aria-label="Previous page"
        >
          <Icon name="chevronLeft" size={15} /> Prev
        </button>
        {pages.map((page, index) =>
          page === '...' ? (
            <span className="page-ellipsis" key={`ellipsis-${index}`}>...</span>
          ) : (
            <button
              key={page}
              type="button"
              className={page === currentPage ? 'page-btn active' : 'page-btn'}
              onClick={() => handleSelect(page)}
              aria-current={page === currentPage ? 'page' : undefined}
            >
              {page}
            </button>
          )
        )}
        <button
          type="button"
          className="page-btn page-nav"
          disabled={currentPage >= lastPage}
          onClick={() => handleSelect(currentPage + 1)}
          aria-label="Next page"
        >
          Next <Icon name="chevronRight" size={15} />
        </button>
      </div>
    </nav>
  )
}
