import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchTechnicianJobById,
  getAvailableWorkflowActions,
  submitWorkflowAction,
} from '../adapters/worklistAdapter';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import {
  WorklistErrorState,
  WorklistLoadingState,
} from '../components/WorklistStates';
import '../technicians.css';

export function TechnicianJobDetailPage() {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [demoState, setDemoState] = useState('normal');
  const [actionNotice, setActionNotice] = useState('');

  const loadJob = useCallback(
    async (stateMode) => {
      setLoading(true);
      setError('');
      setActionNotice('');
      try {
        const data = await fetchTechnicianJobById(jobId, { demoState: stateMode });
        setJob(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load job.');
        setJob(null);
      } finally {
        setLoading(false);
      }
    },
    [jobId]
  );

  useEffect(() => {
    loadJob(demoState);
  }, [demoState, loadJob]);

  const handlePlannedAction = async (actionKey) => {
    const result = await submitWorkflowAction(jobId, actionKey);
    setActionNotice(result.message);
  };

  const availableActions = job ? getAvailableWorkflowActions(job.status) : [];

  return (
    <div className="tech-detail-wrapper">
      <div className="tech-detail-container">
        <div className="tech-detail-topbar">
          <Link to="/technician/worklist" className="tech-back-link">
            ← Back to Worklist
          </Link>
          <div className="tech-demo-switcher" aria-label="Detail state preview">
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
        </div>

        {loading && <WorklistLoadingState />}

        {!loading && error && (
          <WorklistErrorState
            message={error}
            onRetry={() => {
              setDemoState('normal');
              loadJob('normal');
            }}
          />
        )}

        {!loading && !error && !job && (
          <div className="tech-empty-card">
            <h3>Job not found</h3>
            <p>
              No maintenance job matched identifier <strong>{jobId || 'unknown'}</strong>.
            </p>
            <Link to="/technician/worklist" className="tech-btn-primary">
              Return to Worklist
            </Link>
          </div>
        )}

        {!loading && !error && job && (
          <article className="tech-detail-card">
            <div className="tech-job-card-top">
              <div className="tech-job-id-row">
                <span className="tech-job-code">#{job.ticketCode}</span>
                <span className="tech-job-category">{job.category}</span>
                <PriorityBadge priority={job.priority} />
              </div>
              <StatusBadge status={job.status} />
            </div>

            <h1>{job.title}</h1>
            <p className="tech-job-location">{job.description}</p>

            <dl className="tech-detail-grid">
              <div>
                <dt>Property</dt>
                <dd>{job.location.property}</dd>
              </div>
              <div>
                <dt>Building & Floor</dt>
                <dd>
                  {job.location.building} · {job.location.floor}
                </dd>
              </div>
              <div>
                <dt>Room / Area</dt>
                <dd>{job.location.room}</dd>
              </div>
              <div>
                <dt>Reported By</dt>
                <dd>{job.reportedBy}</dd>
              </div>
              <div>
                <dt>Estimated Duration</dt>
                <dd>{job.estimatedMinutes} minutes</dd>
              </div>
              <div>
                <dt>Elapsed Duration</dt>
                <dd>{job.elapsedMinutes} minutes</dd>
              </div>
              <div>
                <dt>Hold Reason</dt>
                <dd>{job.holdReason ?? 'None'}</dd>
              </div>
            </dl>

            <section className="tech-workflow-box" aria-label="Planned workflow actions">
              <div className="tech-workflow-header">
                <h2>Workflow Actions</h2>
                <span className="tech-planned-pill">Planned — Week 2 API Pending</span>
              </div>

              {availableActions.length === 0 ? (
                <p className="tech-workflow-muted">
                  This ticket is resolved. No further technician actions are available.
                </p>
              ) : (
                <div className="tech-workflow-actions">
                  {availableActions.map((action) => (
                    <button
                      key={action.key}
                      type="button"
                      className={`tech-btn-${action.variant}`}
                      onClick={() => handlePlannedAction(action.key)}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}

              {actionNotice && (
                <p className="tech-action-notice" role="status">
                  {actionNotice}
                </p>
              )}
            </section>
          </article>
        )}
      </div>
    </div>
  );
}
