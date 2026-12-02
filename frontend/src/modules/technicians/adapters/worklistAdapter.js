import { apiClient } from '../../../lib/api';
import { MOCK_TECHNICIAN_JOBS } from '../mock/worklistMockData';

export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false';
const MOCK_DELAY_MS = 350;

/**
 * Maps raw API or mock job DTO into a consistent UI view-model.
 */
function mapJobDtoToViewModel(dto) {
  const loc = dto.location ?? {};
  const locationLabel = [loc.property, loc.building, loc.floor, loc.room]
    .filter(Boolean)
    .join(' · ');

  return {
    id: dto.id,
    ticketCode: dto.ticketCode ?? dto.id,
    title: dto.title ?? 'Untitled maintenance job',
    description:
      dto.description ??
      'Detailed issue description will be provided by the Week 2 ticket API.',
    category: dto.category ?? 'General',
    priority: dto.priority ?? 'MEDIUM',
    status: dto.status ?? 'ASSIGNED',
    location: {
      property: loc.property ?? '—',
      building: loc.building ?? '—',
      floor: loc.floor ?? '—',
      room: loc.room ?? '—',
    },
    locationLabel: locationLabel || 'Location not specified',
    reportedBy: dto.reportedBy ?? 'Resident',
    assignedAt: dto.assignedAt ?? null,
    dueAt: dto.dueAt ?? null,
    estimatedMinutes: dto.estimatedMinutes ?? 0,
    elapsedMinutes: dto.elapsedMinutes ?? 0,
    holdReason: dto.holdReason ?? null,
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetches technician assigned jobs.
 * Supports `demoState` ('normal' | 'loading' | 'empty' | 'error') in mock mode.
 */
export async function fetchTechnicianWorklist({ demoState = 'normal' } = {}) {
  if (USE_MOCK_DATA) {
    if (demoState === 'loading') {
      await delay(60000);
      return [];
    }
    await delay(MOCK_DELAY_MS);
    if (demoState === 'error') {
      throw new Error(
        'Unable to load technician worklist. Please check your connection and try again.'
      );
    }
    if (demoState === 'empty') {
      return [];
    }
    return MOCK_TECHNICIAN_JOBS.map(mapJobDtoToViewModel);
  }

  const response = await apiClient.get('/technicians/me/jobs');
  const items = Array.isArray(response.data)
    ? response.data
    : response.data?.data ?? [];
  return items.map(mapJobDtoToViewModel);
}

/**
 * Fetches a single job by ID for the Job Details page.
 * Supports `demoState` ('normal' | 'loading' | 'empty' | 'error') in mock mode.
 */
export async function fetchTechnicianJobById(jobId, { demoState = 'normal' } = {}) {
  if (USE_MOCK_DATA) {
    if (demoState === 'loading') {
      await delay(60000);
      return null;
    }
    await delay(250);
    if (demoState === 'error') {
      throw new Error('Unable to load job details. Please try again.');
    }
    if (demoState === 'empty' || !jobId) {
      return null;
    }
    const found = MOCK_TECHNICIAN_JOBS.find(
      (job) => job.id === jobId || job.ticketCode === jobId
    );
    return found ? mapJobDtoToViewModel(found) : null;
  }

  const response = await apiClient.get(`/technicians/me/jobs/${jobId}`);
  const dto = response.data?.data ?? response.data;
  return dto ? mapJobDtoToViewModel(dto) : null;
}

/**
 * Maps current job status to allowed UI workflow actions.
 */
export function getAvailableWorkflowActions(status) {
  switch (status) {
    case 'ASSIGNED':
      return [
        { key: 'ACCEPT', label: 'Accept & Start Work', variant: 'primary' },
        { key: 'REJECT', label: 'Reject Assignment', variant: 'danger' },
      ];
    case 'IN_PROGRESS':
      return [
        { key: 'HOLD', label: 'Put On Hold', variant: 'secondary' },
        { key: 'RESOLVE', label: 'Resolve Ticket', variant: 'primary' },
      ];
    case 'ON_HOLD':
      return [
        { key: 'RESUME', label: 'Resume Work', variant: 'primary' },
      ];
    case 'RESOLVED':
    default:
      return [];
  }
}

/**
 * Planned Week 2 workflow action stub.
 * Keeps UI honest: does not pretend Week 2 APIs are live.
 */
export async function submitWorkflowAction(jobId, actionKey, payload = {}) {
  if (USE_MOCK_DATA) {
    await delay(200);
    return {
      implemented: false,
      jobId,
      actionKey,
      payload,
      message: `Planned Week 2 action "${actionKey}" is not connected to a live API yet.`,
    };
  }

  const endpointMap = {
    ACCEPT: `/technicians/me/jobs/${jobId}/accept`,
    REJECT: `/technicians/me/jobs/${jobId}/reject`,
    HOLD: `/technicians/me/jobs/${jobId}/hold`,
    RESUME: `/technicians/me/jobs/${jobId}/resume`,
    RESOLVE: `/technicians/me/jobs/${jobId}/resolve`,
  };

  const url = endpointMap[actionKey];
  if (!url) {
    throw new Error(`Unsupported workflow action: ${actionKey}`);
  }
  const response = await apiClient.post(url, payload);
  return response.data;
}
