# Technician Worklist — Missing Contract Decisions

These items are currently mocked/assumed in `worklistAdapter.js` so UI development is not blocked while waiting for Week 2 assignment/job APIs:

1. **Endpoint Path:** Assumed `GET /api/technicians/me/jobs` (alternative: `GET /api/tickets?assignedTo=me`).
2. **Response Envelope:** Assumed array or `{ data: [...] }` — confirm whether Spring `Page<T>` pagination wrapper (`content`, `totalElements`, `pageable`) will be used.
3. **Job Identifier:** Using both internal `id` (`job-1048`) and display `ticketCode` (`MT-1048`). Confirm exact field names from backend DTO.
4. **Status & Priority Enums:** Assumed `ASSIGNED | IN_PROGRESS | ON_HOLD | RESOLVED` and `HIGH | MEDIUM | LOW`.
5. **Duration & Hold Fields:** Included `estimatedMinutes`, `elapsedMinutes`, and `holdReason` on the worklist summary; confirm whether these are returned in the list DTO or only on the job detail endpoint.
