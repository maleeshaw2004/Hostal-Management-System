export function WorklistLoadingState() {
  return (
    <div className="tech-state-list" aria-busy="true" aria-label="Loading jobs">
      {[1, 2, 3].map((item) => (
        <div key={item} className="tech-skeleton-card">
          <div className="tech-skeleton-line short" />
          <div className="tech-skeleton-line long" />
          <div className="tech-skeleton-line medium" />
        </div>
      ))}
    </div>
  );
}

export function WorklistEmptyState({ hasFilters, onClearFilters }) {
  return (
    <div className="tech-empty-card">
      <h3>{hasFilters ? 'No matching jobs found' : 'No assigned jobs yet'}</h3>
      <p>
        {hasFilters
          ? 'Try adjusting your status filter or search query.'
          : 'You currently have no maintenance jobs assigned to your queue.'}
      </p>
      {hasFilters && (
        <button type="button" className="tech-btn-secondary" onClick={onClearFilters}>
          Clear Filters
        </button>
      )}
    </div>
  );
}

export function WorklistErrorState({ message, onRetry }) {
  return (
    <div className="tech-error-card" role="alert">
      <h3>Failed to load worklist</h3>
      <p>{message}</p>
      <button type="button" className="tech-btn-primary" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
