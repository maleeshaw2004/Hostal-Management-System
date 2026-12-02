import { useCallback, useEffect, useMemo, useState } from 'react';
import { fetchTechnicianWorklist } from '../adapters/worklistAdapter';
import { WorklistJobCard } from '../components/WorklistJobCard';
import {
  WorklistEmptyState,
  WorklistErrorState,
  WorklistLoadingState,
} from '../components/WorklistStates';
import '../technicians.css';

const STATUS_TABS = [
  { key: 'ALL', label: 'All Jobs' },
  { key: 'ASSIGNED', label: 'Assigned' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'ON_HOLD', label: 'On Hold' },
  { key: 'RESOLVED', label: 'Resolved' },
];

export function TechnicianWorklistPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [demoState, setDemoState] = useState('normal');

  const loadJobs = useCallback(async (stateMode) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTechnicianWorklist({ demoState: stateMode });
      setJobs(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs(demoState);
  }, [demoState, loadJobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
      const matchesQuery =
        !q ||
        job.ticketCode.toLowerCase().includes(q) ||
        job.title.toLowerCase().includes(q) ||
        job.locationLabel.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [jobs, statusFilter, searchQuery]);

  const counts = useMemo(() => {
    return {
      total: jobs.length,
      assigned: jobs.filter((j) => j.status === 'ASSIGNED').length,
      inProgress: jobs.filter((j) => j.status === 'IN_PROGRESS').length,
      onHold: jobs.filter((j) => j.status === 'ON_HOLD').length,
    };
  }, [jobs]);

  const hasFilters = statusFilter !== 'ALL' || searchQuery.trim() !== '';

  return (
    <div className="tech-shell">
      <aside className="tech-sidebar">
        <div className="tech-brand">
          <span className="tech-brand-name">Fixora</span>
          <span className="tech-brand-role">TECHNICIAN PORTAL</span>
        </div>
        <nav className="tech-nav" aria-label="Technician navigation">
          <span className="tech-nav-item active">My Worklist</span>
        </nav>
      </aside>

      <main className="tech-main">
        <header className="tech-header">
          <div>
            <h1>Technician Worklist</h1>
            <p>View and manage your assigned maintenance jobs.</p>
          </div>
          <div className="tech-demo-switcher" aria-label="Mock state preview">
            <span>Preview State:</span>
            {['normal', 'loading', 'empty', 'error'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`tech-demo-btn ${demoState === mode ? 'active' : ''}`}
                onClick={() => setDemoState(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </header>

        <section className="tech-stats-grid" aria-label="Worklist summary">
          <div className="tech-stat-card">
            <span className="tech-stat-label">Total Assigned</span>
            <strong className="tech-stat-value">{counts.total}</strong>
          </div>
          <div className="tech-stat-card">
            <span className="tech-stat-label">Ready to Start</span>
            <strong className="tech-stat-value">{counts.assigned}</strong>
          </div>
          <div className="tech-stat-card">
            <span className="tech-stat-label">In Progress</span>
            <strong className="tech-stat-value">{counts.inProgress}</strong>
          </div>
          <div className="tech-stat-card">
            <span className="tech-stat-label">On Hold</span>
            <strong className="tech-stat-value">{counts.onHold}</strong>
          </div>
        </section>

        <section className="tech-toolbar">
          <div className="tech-tabs" role="tablist" aria-label="Filter by status">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.key}
                className={`tech-tab ${statusFilter === tab.key ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            className="tech-search"
            placeholder="Search by ID, title, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search jobs"
          />
        </section>

        <section className="tech-content">
          {loading && <WorklistLoadingState />}

          {!loading && error && (
            <WorklistErrorState
              message={error}
              onRetry={() => {
                setDemoState('normal');
                loadJobs('normal');
              }}
            />
          )}

          {!loading && !error && filteredJobs.length === 0 && (
            <WorklistEmptyState
              hasFilters={hasFilters}
              onClearFilters={() => {
                setStatusFilter('ALL');
                setSearchQuery('');
              }}
            />
          )}

          {!loading && !error && filteredJobs.length > 0 && (
            <div className="tech-job-list">
              {filteredJobs.map((job) => (
                <WorklistJobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
