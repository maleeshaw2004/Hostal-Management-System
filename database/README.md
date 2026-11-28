# Fixora Database

Store the EERD/ER diagrams and sample-data SQL scripts here. Database schema changes belong in backend Flyway migrations.

## Files
- [fixora-eerd.md](./fixora-eerd.md) — Upgraded Enhanced Entity-Relationship Diagram (EERD), specialization hierarchy, and schema documentation.
- [Maintenance Ticket Management Model (ERD) (1).svg](./Maintenance%20Ticket%20Management%20Model%20(ERD)%20(1).svg) — Original conceptual ERD diagram.
- [V1__initial_fixora_schema.sql](../backend/src/main/resources/db/migration/V1__initial_fixora_schema.sql) — Primary PostgreSQL 16 Flyway schema migration.
- [seed_fixora_sample_data.sql](./sample-data/seed_fixora_sample_data.sql) — Idempotent development sample data covering all tables.

## Local Quick Start (Docker PostgreSQL 16)
1. Copy `.env.example` to `.env` in the repository root and set `DB_PASSWORD` and `JWT_SECRET`.
2. Start PostgreSQL:
   ```bash
   docker compose up -d
   ```
3. Apply the schema manually (or start the Spring Boot backend so Flyway runs automatically):
   ```bash
   docker exec -i fixora-db psql -U postgres -d fixora < backend/src/main/resources/db/migration/V1__initial_fixora_schema.sql
   ```
4. Load optional development sample data:
   ```bash
   docker exec -i fixora-db psql -U postgres -d fixora < database/sample-data/seed_fixora_sample_data.sql
   ```
