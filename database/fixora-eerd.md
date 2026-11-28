# Fixora — Enhanced Entity-Relationship Diagram (EERD) & Database Design

This document upgrades the original ERD ([Maintenance Ticket Management Model (ERD) (1).svg](./Maintenance%20Ticket%20Management%20Model%20(ERD)%20(1).svg)) into an **Enhanced Entity-Relationship Diagram (EERD)** aligned with all Fixora backend and frontend modules.

---

## 1. Summary of ERD → EERD Upgrades

| Area | Original ERD | Upgraded EERD & PostgreSQL Schema |
| :--- | :--- | :--- |
| **User Specialization (`{d, total}`)** | Flat `USER` with `role` attribute and a separate 1:1 `TECHNICIAN` profile (`has_profile`). | **Disjoint, Total Specialization** of superclass `USER` into `RESIDENT`, `TECHNICIAN`, and `ADMIN` (mapped via Table-per-Subclass inheritance + PostgreSQL role-consistency triggers). |
| **M:N Room Occupancy (`occupies`)** | Raw M:N relationship between `USER` and `ROOM`. | Resolved into associative entity **`ROOM_OCCUPANCY`** (`resident_id`, `room_id`, `bed_number`, `check_in_date`, `check_out_date`, `is_active`) supporting shared hostel rooms and stay history. |
| **Role-Specific Participation** | Generic `USER` submits tickets, occupies rooms, and rates tickets. | `RESIDENT` occupies rooms and rates tickets; `TECHNICIAN` handles ticket assignments; `ADMIN` manages buildings/assets and approves/reassigns work; any active `USER` can submit tickets (resident or staff reporting common-area issues). |
| **Unexpanded Entities Completed** | `FLOOR`, `TICKET_HOLD_PERIOD`, `TICKET_RATING`, and `TICKET_ATTACHMENT` had no attributes listed. | Fully specified with primary keys, foreign keys, timestamps, SLA hold constraints, 1–5 rating bounds, and 5 MB attachment size check (matching `application.properties`). |
| **Active Assignment Uniqueness** | `TICKET_ASSIGNMENT` included `active_ticket_id (UQ)` + `is_active`. | Enforced automatically via PostgreSQL generated column `active_ticket_id BIGINT GENERATED ALWAYS AS (CASE WHEN is_active THEN ticket_id ELSE NULL END) STORED UNIQUE`. |
| **Composite Location Integrity** | `ROOM` linked separately to `BUILDING` and `FLOOR`; `ASSET` linked to `BUILDING` and `ROOM`. | Enforced via composite foreign keys `(floor_id, building_id)` and `(room_id, building_id)` so a room cannot belong to a floor in another building, and an asset cannot reference a room in another building. |
| **Fixora Module Alignment** | Missing `notification`, `auth` token storage, and status audit history. | Added **`NOTIFICATION`**, **`REFRESH_TOKEN`**, and **`TICKET_STATUS_HISTORY`** to match `com.fixora.notification`, `com.fixora.auth`, and `com.fixora.ticket`. |

---

## 2. Conceptual EERD (Superclass / Subclass Hierarchy)

```mermaid
flowchart TD
    USER["USER (Superclass)\nPK: id\nname, email (UQ), password_hash,\nphone, role, is_active"]
    SPEC(("d\nTotal"))

    USER === SPEC
    SPEC --> RESIDENT["RESIDENT (Subclass)\nPK/FK: user_id\nresident_code (UQ),\nemergency_contact_name,\nemergency_contact_phone,\nmove_in_date, move_out_date"]
    SPEC --> TECHNICIAN["TECHNICIAN (Subclass)\nPK: id | FK(UQ): user_id\nemployee_code (UQ),\nspecialization, skills[],\nstatus, max_concurrent"]
    SPEC --> ADMIN["ADMIN (Subclass)\nPK/FK: user_id\nemployee_code (UQ),\ndepartment, designation"]

    RESIDENT -- "1 : N" --> OCC["ROOM_OCCUPANCY\n(Associative Entity)"]
    ROOM["ROOM"] -- "1 : N" --> OCC

    RESIDENT -- "1 : N (rates)" --> RATING["TICKET_RATING"]
    USER -- "1 : N (submits)" --> TICKET["MAINTENANCE_TICKET"]
    TECHNICIAN -- "1 : N (assigned_to)" --> ASSIGN["TICKET_ASSIGNMENT"]
    ADMIN -- "1 : N (assigns/reassigns)" --> ASSIGN
    USER -- "1 : N (receives)" --> NOTIF["NOTIFICATION"]
    USER -- "1 : N (owns)" --> TOKEN["REFRESH_TOKEN"]
```

---

## 3. Relational EERD (Full Logical Schema)

```mermaid
erDiagram
    USERS ||--o| RESIDENTS : "is_a (d, total)"
    USERS ||--o| TECHNICIANS : "is_a (d, total)"
    USERS ||--o| ADMINS : "is_a (d, total)"
    USERS ||--o{ REFRESH_TOKENS : "has"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ MAINTENANCE_TICKETS : "submits"
    USERS ||--o{ TICKET_ASSIGNMENTS : "assigns"
    USERS ||--o{ TICKET_HOLD_PERIODS : "places_hold"
    USERS ||--o{ TICKET_STATUS_HISTORY : "changes_status"
    USERS ||--o{ TICKET_ATTACHMENTS : "uploads"

    BUILDINGS ||--o{ FLOORS : "has_floors"
    BUILDINGS ||--o{ ROOMS : "contains_rooms"
    FLOORS ||--o{ ROOMS : "located_on"
    BUILDINGS ||--o{ ASSETS : "housed_in"
    ROOMS ||--o{ ASSETS : "installed_in"
    TICKET_CATEGORIES ||--o{ ASSETS : "categorizes"

    RESIDENTS ||--o{ ROOM_OCCUPANCIES : "occupies"
    ROOMS ||--o{ ROOM_OCCUPANCIES : "occupied_by"

    TICKET_CATEGORIES ||--o{ MAINTENANCE_TICKETS : "classified_by"
    BUILDINGS ||--o{ MAINTENANCE_TICKETS : "occurs_in"
    ROOMS ||--o{ MAINTENANCE_TICKETS : "targets_room"
    ASSETS ||--o{ MAINTENANCE_TICKETS : "targets_asset"

    MAINTENANCE_TICKETS ||--o{ TICKET_ASSIGNMENTS : "reassignment_hist"
    TECHNICIANS ||--o{ TICKET_ASSIGNMENTS : "assigned_to"
    MAINTENANCE_TICKETS ||--o{ TICKET_HOLD_PERIODS : "held_by"
    MAINTENANCE_TICKETS ||--o{ TICKET_STATUS_HISTORY : "audit_trail"
    MAINTENANCE_TICKETS ||--o{ TICKET_ATTACHMENTS : "has_photos"
    MAINTENANCE_TICKETS ||--o| TICKET_RATINGS : "rated_by"
    RESIDENTS ||--o{ TICKET_RATINGS : "rates"
    TECHNICIANS ||--o{ TICKET_RATINGS : "evaluated_in"
    MAINTENANCE_TICKETS ||--o{ NOTIFICATIONS : "triggers"

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar phone
        varchar role "RESIDENT | TECHNICIAN | ADMIN"
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    RESIDENTS {
        bigint user_id PK,FK
        varchar resident_code UK
        varchar emergency_contact_name
        varchar emergency_contact_phone
        date move_in_date
        date move_out_date
    }

    TECHNICIANS {
        bigint id PK
        bigint user_id FK,UK
        varchar employee_code UK
        varchar specialization
        text[] skills
        varchar status "AVAILABLE | BUSY | OFF_DUTY | ON_LEAVE"
        int max_concurrent
    }

    ADMINS {
        bigint user_id PK,FK
        varchar employee_code UK
        varchar department
        varchar designation
    }

    REFRESH_TOKENS {
        bigint id PK
        bigint user_id FK
        varchar token_hash UK
        timestamptz expires_at
        timestamptz revoked_at
        timestamptz created_at
    }

    BUILDINGS {
        bigint id PK
        varchar code UK
        varchar name
        varchar address
        boolean is_active
    }

    FLOORS {
        bigint id PK
        bigint building_id FK
        int floor_number
        varchar name
    }

    ROOMS {
        bigint id PK
        bigint building_id FK
        bigint floor_id FK
        varchar room_number
        varchar room_type
        int capacity
        varchar qr_code UK
        boolean is_active
    }

    ROOM_OCCUPANCIES {
        bigint id PK
        bigint resident_id FK
        bigint room_id FK
        varchar bed_number
        date check_in_date
        date check_out_date
        boolean is_active
    }

    TICKET_CATEGORIES {
        bigint id PK
        varchar name UK
        text description
        int target_hours
        boolean is_active
    }

    ASSETS {
        bigint id PK
        varchar asset_tag UK
        varchar name
        varchar brand_model
        varchar serial_number
        bigint building_id FK
        bigint room_id FK
        bigint category_id FK
        varchar status "OPERATIONAL | UNDER_MAINTENANCE | FAULTY | RETIRED"
        date installed_at
        date warranty_expiry
    }

    MAINTENANCE_TICKETS {
        bigint id PK
        varchar ticket_number UK
        varchar title
        text description
        varchar status "OPEN | ASSIGNED | IN_PROGRESS | ON_HOLD | RESOLVED | CLOSED | REOPENED | CANCELLED"
        varchar priority "LOW | MEDIUM | HIGH | URGENT"
        bigint submitted_by_user_id FK
        bigint category_id FK
        bigint building_id FK
        bigint room_id FK
        bigint asset_id FK
        timestamptz submitted_at
        timestamptz sla_due_at
        timestamptz resolved_at
        timestamptz closed_at
    }

    TICKET_ASSIGNMENTS {
        bigint id PK
        bigint ticket_id FK
        bigint technician_id FK
        bigint assigned_by_user_id FK
        boolean is_active
        bigint active_ticket_id UK "GENERATED"
        timestamptz assigned_at
        timestamptz unassigned_at
        text reassignment_reason
    }

    TICKET_HOLD_PERIODS {
        bigint id PK
        bigint ticket_id FK
        bigint held_by_user_id FK
        text reason
        timestamptz started_at
        timestamptz ended_at
    }

    TICKET_STATUS_HISTORY {
        bigint id PK
        bigint ticket_id FK
        varchar from_status
        varchar to_status
        bigint changed_by_user_id FK
        text note
        timestamptz changed_at
    }

    TICKET_ATTACHMENTS {
        bigint id PK
        bigint ticket_id FK
        bigint uploaded_by_user_id FK
        varchar file_name
        varchar file_path
        varchar mime_type
        bigint file_size_bytes
        varchar attachment_stage "REPORTED | IN_PROGRESS | RESOLVED | OTHER"
        timestamptz uploaded_at
    }

    TICKET_RATINGS {
        bigint id PK
        bigint ticket_id FK,UK
        bigint resident_id FK
        bigint technician_id FK
        smallint rating "1..5"
        text comment
        timestamptz created_at
    }

    NOTIFICATIONS {
        bigint id PK
        bigint user_id FK
        bigint ticket_id FK
        varchar type
        varchar title
        text message
        boolean is_read
        timestamptz read_at
        timestamptz created_at
    }
```

---

## 4. Key Integrity Rules Implemented in SQL

- **Disjoint User Subtypes (`{d}`):** Triggers on `residents`, `technicians`, and `admins` verify that the referenced `users.role` matches the subtype table (`RESIDENT`, `TECHNICIAN`, or `ADMIN`).
- **Single Active Assignment per Ticket:** `ticket_assignments.active_ticket_id` is a `GENERATED ALWAYS AS (CASE WHEN is_active THEN ticket_id ELSE NULL END) STORED UNIQUE` column, guaranteeing at most one active technician assignment per ticket while preserving complete reassignment history.
- **Single Open Hold Period per Ticket:** Partial unique index `uq_ticket_hold_periods_open_ticket` on `ticket_hold_periods(ticket_id) WHERE ended_at IS NULL`.
- **Single Active Room Occupancy per Resident:** Partial unique index `uq_room_occupancies_active_resident` on `room_occupancies(resident_id) WHERE is_active = TRUE`.
- **Cross-Building Safety:** Composite foreign keys enforce that `rooms(floor_id, building_id)` matches `floors(id, building_id)` and `assets(room_id, building_id)` matches `rooms(id, building_id)`.
- **Hibernate Compatibility:** Status/type columns use `VARCHAR` with `CHECK` constraints so Spring Boot JPA `@Enumerated(EnumType.STRING)` works cleanly with `spring.jpa.hibernate.ddl-auto=validate`.
