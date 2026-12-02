import { Link } from 'react-router-dom';
import { PriorityBadge, StatusBadge } from './StatusBadge';

export function WorklistJobCard({ job }) {
  return (
    <article className="tech-job-card">
      <div className="tech-job-card-top">
        <div className="tech-job-id-row">
          <span className="tech-job-code">#{job.ticketCode}</span>
          <span className="tech-job-category">{job.category}</span>
          <PriorityBadge priority={job.priority} />
        </div>
        <StatusBadge status={job.status} />
      </div>

      <h3 className="tech-job-title">{job.title}</h3>
      <p className="tech-job-location">{job.locationLabel}</p>

      {job.holdReason && (
        <p className="tech-job-hold-note">Hold reason: {job.holdReason}</p>
      )}

      <div className="tech-job-card-footer">
        <div className="tech-job-meta">
          <span>Reported by: {job.reportedBy}</span>
          <span>
            Est: {job.estimatedMinutes}m
            {job.elapsedMinutes > 0 ? ` · Elapsed: ${job.elapsedMinutes}m` : ''}
          </span>
        </div>
        <Link to={`/technician/jobs/${job.id}`} className="tech-btn-link">
          View Details →
        </Link>
      </div>
    </article>
  );
}
