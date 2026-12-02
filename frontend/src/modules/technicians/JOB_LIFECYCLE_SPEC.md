# Application Job Lifecycle Specification (Week 2 Reference)

## 1. Agreed Application States
- `ASSIGNED`: Ticket assigned to a technician; awaiting acceptance or rejection.
- `IN_PROGRESS`: Technician accepted and is actively working (work duration timer active).
- `ON_HOLD`: Work paused due to external dependency (parts, access, etc.); hold timer active.
- `RESOLVED`: Work completed with resolution summary/evidence; awaiting resident verification.

## 2. State Transition Matrix

| From State | Action | To State | Initiating Role | Required Inputs |
| --- | --- | --- | --- | --- |
| `ASSIGNED` | `ACCEPT` | `IN_PROGRESS` | Technician | `jobId` |
| `ASSIGNED` | `REJECT` | `AWAITING_REASSIGNMENT` (or `OPEN`) | Technician | `jobId`, `rejectionReason` (non-empty) |
| `IN_PROGRESS` | `HOLD` | `ON_HOLD` | Technician | `jobId`, `holdReason` (non-empty) |
| `ON_HOLD` | `RESUME` | `IN_PROGRESS` | Technician | `jobId` |
| `IN_PROGRESS` | `RESOLVE` | `RESOLVED` | Technician | `jobId`, `resolutionNotes`, optional completion photos/checklist |

## 3. Reason & Validation Rules
- **Rejection (`REJECT`):** `rejectionReason` is mandatory (min 10 chars). Returns ticket to manager reassignment queue.
- **Hold (`HOLD`):** `holdReason` is mandatory (e.g., waiting for spare parts, resident unavailable). Records `holdStartedAt`.
- **Resume (`RESUME`):** Records `holdEndedAt`, accumulates hold duration, and resumes active work timer.
- **Resolution (`RESOLVE`):** Requires `resolutionNotes` (and checklist completion if applicable). Calculates total elapsed vs hold duration.
- **Invalid / Repeated Transitions:**
  - Calling `ACCEPT` on `IN_PROGRESS` or `RESOLVE` on `RESOLVED` must return `409 Conflict` with a clear message.
  - Technician cannot transition a job not assigned to them (`403 Forbidden`).

## 4. Team Coordination Items
- **Event / History Payloads (with Sachini):** Confirm audit event schema (`eventType`, `actorId`, `fromStatus`, `toStatus`, `reason`, `timestamp`) for ticket history & audit logs.
- **Manager Assignment Expectations (with Sano):** Confirm whether `REJECT` sets status to `AWAITING_REASSIGNMENT` or `OPEN`, and whether manager receives an immediate notification.

## 5. Test Scenarios
1. Happy path: `ASSIGNED` -> `ACCEPT` -> `IN_PROGRESS` -> `RESOLVE` -> `RESOLVED`.
2. Hold/Resume cycle: `IN_PROGRESS` -> `HOLD` (with reason) -> `ON_HOLD` -> `RESUME` -> `IN_PROGRESS`.
3. Missing reason: `HOLD` or `REJECT` with empty reason returns `400 Bad Request`.
4. Invalid transition: `RESOLVE` directly from `ASSIGNED` returns `409 Conflict`.
