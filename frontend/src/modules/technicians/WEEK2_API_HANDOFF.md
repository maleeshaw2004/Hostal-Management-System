# Week 2 API Handoff & Integration Guide

## 1. Environment Configuration
Set in `frontend/.env`:
- `VITE_API_URL=http://localhost:8080/api`
- `VITE_USE_MOCK_DATA=true` (switch to `false` when Week 2 endpoints are live)

## 2. Shared Authenticated Client
`frontend/src/lib/api.js` exports `apiClient` (Axios) with:
- Base URL from `VITE_API_URL`
- Automatic `Authorization: Bearer <token>` header from `localStorage.getItem('fixora_token')`
- Normalized error message extraction

## 3. Pending Week 2 Endpoints
- `GET /technicians/me/jobs` — Worklist
- `GET /technicians/me/jobs/:jobId` — Job details
- `POST /technicians/me/jobs/:jobId/accept` — Accept & start work
- `POST /technicians/me/jobs/:jobId/reject` — Reject assignment (`{ rejectionReason }`)
- `POST /technicians/me/jobs/:jobId/hold` — Put on hold (`{ holdReason }`)
- `POST /technicians/me/jobs/:jobId/resume` — Resume work
- `POST /technicians/me/jobs/:jobId/resolve` — Resolve ticket (`{ resolutionNotes }`)

## 4. UI State Mapping
`getAvailableWorkflowActions(status)` in `worklistAdapter.js` maps each state to enabled actions:
- `ASSIGNED` -> `Accept & Start Work`, `Reject Assignment`
- `IN_PROGRESS` -> `Put On Hold`, `Resolve Ticket`
- `ON_HOLD` -> `Resume Work`
- `RESOLVED` -> No actions (read-only)

Unimplemented actions currently call `submitWorkflowAction()` in mock mode and display a clear `Planned — Week 2 API Pending` notice.
