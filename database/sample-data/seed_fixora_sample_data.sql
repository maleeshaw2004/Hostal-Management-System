-- =============================================================================
-- Fixora Maintenance Management System - Sample Development Seed Data
-- Run AFTER V1__initial_fixora_schema.sql
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Users (Superclass) & Subclasses (Admin, Residents, Technicians)
-- NOTE: Demo bcrypt placeholder hashes below are for local development only.
-- -----------------------------------------------------------------------------

INSERT INTO users (name, email, password_hash, phone, role, is_active) VALUES
('Nimal Perera',      'admin@fixora.local',      '$2a$10$demoPlaceholderHashAdmin00000000000000000000000000000', '+94771000001', 'ADMIN',      TRUE),
('Kasun Silva',       'kasun@fixora.local',      '$2a$10$demoPlaceholderHashRes00100000000000000000000000000', '+94771000002', 'RESIDENT',   TRUE),
('Dilani Fernando',   'dilani@fixora.local',     '$2a$10$demoPlaceholderHashRes00200000000000000000000000000', '+94771000003', 'RESIDENT',   TRUE),
('Tharindu Jayasinghe','tharindu@fixora.local',  '$2a$10$demoPlaceholderHashRes00300000000000000000000000000', '+94771000004', 'RESIDENT',   TRUE),
('Ruwan Bandara',     'ruwan.tech@fixora.local', '$2a$10$demoPlaceholderHashTech0100000000000000000000000000', '+94771000005', 'TECHNICIAN', TRUE),
('Saman Kumara',      'saman.tech@fixora.local', '$2a$10$demoPlaceholderHashTech0200000000000000000000000000', '+94771000006', 'TECHNICIAN', TRUE)
ON CONFLICT (email) DO NOTHING;

INSERT INTO admins (user_id, employee_code, department, designation)
SELECT id, 'ADM-001', 'Hostel Operations', 'Chief Hostel Warden'
FROM users WHERE email = 'admin@fixora.local'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO residents (user_id, resident_code, emergency_contact_name, emergency_contact_phone, move_in_date)
SELECT id, 'RES-2026-001', 'Sunil Silva', '+94712223344', DATE '2026-01-15'
FROM users WHERE email = 'kasun@fixora.local'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO residents (user_id, resident_code, emergency_contact_name, emergency_contact_phone, move_in_date)
SELECT id, 'RES-2026-002', 'Mala Fernando', '+94712223355', DATE '2026-01-20'
FROM users WHERE email = 'dilani@fixora.local'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO residents (user_id, resident_code, emergency_contact_name, emergency_contact_phone, move_in_date)
SELECT id, 'RES-2026-003', 'Ajith Jayasinghe', '+94712223366', DATE '2026-02-01'
FROM users WHERE email = 'tharindu@fixora.local'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO technicians (user_id, employee_code, specialization, skills, status, max_concurrent)
SELECT id, 'TECH-001', 'Electrical & HVAC', ARRAY['AC Repair', 'Wiring', 'Circuit Breakers', 'Lighting'], 'AVAILABLE', 5
FROM users WHERE email = 'ruwan.tech@fixora.local'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO technicians (user_id, employee_code, specialization, skills, status, max_concurrent)
SELECT id, 'TECH-002', 'Plumbing & Carpentry', ARRAY['Pipe Leak', 'Water Heater', 'Door Locks', 'Furniture'], 'BUSY', 4
FROM users WHERE email = 'saman.tech@fixora.local'
ON CONFLICT (user_id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. Buildings -> Floors -> Rooms -> Room Occupancies
-- -----------------------------------------------------------------------------

INSERT INTO buildings (code, name, address) VALUES
('HST-A', 'Hostel Block A (North Wing)', '100 Campus Road, North Sector'),
('HST-B', 'Hostel Block B (South Wing)', '102 Campus Road, South Sector')
ON CONFLICT (code) DO NOTHING;

INSERT INTO floors (building_id, floor_number, name)
SELECT b.id, f.floor_number, f.name
FROM buildings b
CROSS JOIN (VALUES
    (0, 'Ground Floor'),
    (1, 'First Floor'),
    (2, 'Second Floor')
) AS f(floor_number, name)
WHERE b.code = 'HST-A'
ON CONFLICT (building_id, floor_number) DO NOTHING;

INSERT INTO floors (building_id, floor_number, name)
SELECT b.id, f.floor_number, f.name
FROM buildings b
CROSS JOIN (VALUES
    (0, 'Ground Floor'),
    (1, 'First Floor')
) AS f(floor_number, name)
WHERE b.code = 'HST-B'
ON CONFLICT (building_id, floor_number) DO NOTHING;

INSERT INTO rooms (building_id, floor_id, room_number, room_type, capacity, qr_code)
SELECT b.id, f.id, r.room_number, r.room_type, r.capacity, r.qr_code
FROM (VALUES
    ('HST-A', 0, 'A-001', 'COMMON_AREA', 0, 'QR-HST-A-001'),
    ('HST-A', 1, 'A-101', 'DOUBLE',      2, 'QR-HST-A-101'),
    ('HST-A', 1, 'A-102', 'SINGLE',      1, 'QR-HST-A-102'),
    ('HST-A', 2, 'A-201', 'DORMITORY',   4, 'QR-HST-A-201'),
    ('HST-B', 1, 'B-101', 'DOUBLE',      2, 'QR-HST-B-101'),
    ('HST-B', 1, 'B-102', 'WASHROOM',    0, 'QR-HST-B-102')
) AS r(b_code, floor_num, room_number, room_type, capacity, qr_code)
JOIN buildings b ON b.code = r.b_code
JOIN floors f    ON f.building_id = b.id AND f.floor_number = r.floor_num
ON CONFLICT (qr_code) DO NOTHING;

INSERT INTO room_occupancies (resident_id, room_id, bed_number, check_in_date, is_active)
SELECT u.id, rm.id, occ.bed_number, occ.check_in_date, TRUE
FROM (VALUES
    ('kasun@fixora.local',    'QR-HST-A-101', 'B1', DATE '2026-01-15'),
    ('tharindu@fixora.local', 'QR-HST-A-101', 'B2', DATE '2026-02-01'),
    ('dilani@fixora.local',   'QR-HST-B-101', 'B1', DATE '2026-01-20')
) AS occ(email, qr_code, bed_number, check_in_date)
JOIN users u   ON u.email = occ.email
JOIN rooms rm  ON rm.qr_code = occ.qr_code
WHERE NOT EXISTS (
    SELECT 1 FROM room_occupancies ro WHERE ro.resident_id = u.id AND ro.is_active = TRUE
);

-- -----------------------------------------------------------------------------
-- 3. Ticket Categories & Facility Assets
-- -----------------------------------------------------------------------------

INSERT INTO ticket_categories (name, description, target_hours) VALUES
('Electrical', 'Lighting, sockets, fans, circuit breakers, and power outages', 12),
('HVAC / Air Conditioning', 'Air conditioners, ventilation, and exhaust units', 24),
('Plumbing', 'Leaking pipes, taps, drainage, water heaters, and washrooms', 8),
('Carpentry & Furniture', 'Beds, study desks, wardrobes, doors, and locks', 48),
('Internet & Network', 'Wi-Fi access points and Ethernet ports', 12)
ON CONFLICT (name) DO NOTHING;

INSERT INTO assets (asset_tag, name, brand_model, serial_number, building_id, room_id, category_id, status, installed_at, warranty_expiry)
SELECT
    a.asset_tag, a.name, a.brand_model, a.serial_number,
    b.id, rm.id, tc.id, a.status, a.installed_at, a.warranty_expiry
FROM (VALUES
    ('AST-AC-101',  'Split AC Unit 12000 BTU',   'LG Dual Inverter S3',   'SN-LG-99101', 'HST-A', 'QR-HST-A-101', 'HVAC / Air Conditioning', 'UNDER_MAINTENANCE', DATE '2024-06-01', DATE '2027-06-01'),
    ('AST-WH-102',  'Instant Water Heater 3.5kW','Singer SH-350',         'SN-SG-44210', 'HST-B', 'QR-HST-B-102', 'Plumbing',                'FAULTY',            DATE '2023-11-10', DATE '2026-11-10'),
    ('AST-FAN-102', 'Ceiling Fan 56-inch',       'KDK M56RG',             'SN-KD-77301', 'HST-A', 'QR-HST-A-102', 'Electrical',              'OPERATIONAL',       DATE '2024-03-15', DATE '2026-03-15'),
    ('AST-AP-001',  'Hallway Wi-Fi Access Point','UniFi U6 Pro',          'SN-UF-55001', 'HST-A', 'QR-HST-A-001', 'Internet & Network',      'OPERATIONAL',       DATE '2025-01-10', DATE '2028-01-10')
) AS a(asset_tag, name, brand_model, serial_number, b_code, qr_code, cat_name, status, installed_at, warranty_expiry)
JOIN buildings b          ON b.code = a.b_code
LEFT JOIN rooms rm        ON rm.qr_code = a.qr_code
JOIN ticket_categories tc ON tc.name = a.cat_name
ON CONFLICT (asset_tag) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 4. Sample Maintenance Tickets, Assignments, Hold Periods, History, Attachments, Ratings & Notifications
-- -----------------------------------------------------------------------------

-- Ticket 1: ON_HOLD (reassigned once, waiting for spare capacitor)
INSERT INTO maintenance_tickets (
    ticket_number, title, description, status, priority,
    submitted_by_user_id, category_id, building_id, room_id, asset_id,
    submitted_at, sla_due_at
)
SELECT
    'FX-2026-0001',
    'AC not cooling in Room A-101',
    'The split AC turns on but blows warm air and displays error code CH05.',
    'ON_HOLD',
    'HIGH',
    u.id, tc.id, b.id, rm.id, ast.id,
    CURRENT_TIMESTAMP - INTERVAL '18 hours',
    CURRENT_TIMESTAMP + INTERVAL '6 hours'
FROM users u
JOIN ticket_categories tc ON tc.name = 'HVAC / Air Conditioning'
JOIN buildings b          ON b.code = 'HST-A'
JOIN rooms rm             ON rm.qr_code = 'QR-HST-A-101'
JOIN assets ast           ON ast.asset_tag = 'AST-AC-101'
WHERE u.email = 'kasun@fixora.local'
ON CONFLICT (ticket_number) DO NOTHING;

-- Ticket 2: RESOLVED (with photo attachment and 5-star resident rating)
INSERT INTO maintenance_tickets (
    ticket_number, title, description, status, priority,
    submitted_by_user_id, category_id, building_id, room_id, asset_id,
    submitted_at, sla_due_at, resolved_at
)
SELECT
    'FX-2026-0002',
    'Leaking sink pipe in Block B Washroom',
    'Continuous water drip under the left washbasin causing wet floor.',
    'RESOLVED',
    'URGENT',
    u.id, tc.id, b.id, rm.id, ast.id,
    CURRENT_TIMESTAMP - INTERVAL '2 days',
    CURRENT_TIMESTAMP - INTERVAL '40 hours',
    CURRENT_TIMESTAMP - INTERVAL '42 hours'
FROM users u
JOIN ticket_categories tc ON tc.name = 'Plumbing'
JOIN buildings b          ON b.code = 'HST-B'
JOIN rooms rm             ON rm.qr_code = 'QR-HST-B-102'
JOIN assets ast           ON ast.asset_tag = 'AST-WH-102'
WHERE u.email = 'dilani@fixora.local'
ON CONFLICT (ticket_number) DO NOTHING;

-- Ticket 3: OPEN (unassigned)
INSERT INTO maintenance_tickets (
    ticket_number, title, description, status, priority,
    submitted_by_user_id, category_id, building_id, room_id, asset_id,
    submitted_at, sla_due_at
)
SELECT
    'FX-2026-0003',
    'Study desk drawer broken in Room A-101',
    'The rail on the right-hand desk drawer came loose and cannot close.',
    'OPEN',
    'LOW',
    u.id, tc.id, b.id, rm.id, NULL,
    CURRENT_TIMESTAMP - INTERVAL '3 hours',
    CURRENT_TIMESTAMP + INTERVAL '45 hours'
FROM users u
JOIN ticket_categories tc ON tc.name = 'Carpentry & Furniture'
JOIN buildings b          ON b.code = 'HST-A'
JOIN rooms rm             ON rm.qr_code = 'QR-HST-A-101'
WHERE u.email = 'tharindu@fixora.local'
ON CONFLICT (ticket_number) DO NOTHING;

-- Ticket 1 Assignment History: initially assigned to Saman (inactive), reassigned to Ruwan (active)
INSERT INTO ticket_assignments (ticket_id, technician_id, assigned_by_user_id, is_active, assigned_at, unassigned_at, reassignment_reason)
SELECT t.id, tech.id, adm.id, FALSE,
       CURRENT_TIMESTAMP - INTERVAL '17 hours',
       CURRENT_TIMESTAMP - INTERVAL '16 hours',
       'Requires HVAC specialist certification'
FROM maintenance_tickets t
JOIN technicians tech ON tech.employee_code = 'TECH-002'
JOIN users adm        ON adm.email = 'admin@fixora.local'
WHERE t.ticket_number = 'FX-2026-0001'
  AND NOT EXISTS (SELECT 1 FROM ticket_assignments ta WHERE ta.ticket_id = t.id AND ta.technician_id = tech.id);

INSERT INTO ticket_assignments (ticket_id, technician_id, assigned_by_user_id, is_active, assigned_at)
SELECT t.id, tech.id, adm.id, TRUE, CURRENT_TIMESTAMP - INTERVAL '16 hours'
FROM maintenance_tickets t
JOIN technicians tech ON tech.employee_code = 'TECH-001'
JOIN users adm        ON adm.email = 'admin@fixora.local'
WHERE t.ticket_number = 'FX-2026-0001'
  AND NOT EXISTS (SELECT 1 FROM ticket_assignments ta WHERE ta.ticket_id = t.id AND ta.is_active = TRUE);

-- Ticket 2 Assignment: completed by Saman
INSERT INTO ticket_assignments (ticket_id, technician_id, assigned_by_user_id, is_active, assigned_at)
SELECT t.id, tech.id, adm.id, TRUE, CURRENT_TIMESTAMP - INTERVAL '47 hours'
FROM maintenance_tickets t
JOIN technicians tech ON tech.employee_code = 'TECH-002'
JOIN users adm        ON adm.email = 'admin@fixora.local'
WHERE t.ticket_number = 'FX-2026-0002'
  AND NOT EXISTS (SELECT 1 FROM ticket_assignments ta WHERE ta.ticket_id = t.id);

-- Ticket 1 Open Hold Period
INSERT INTO ticket_hold_periods (ticket_id, held_by_user_id, reason, started_at)
SELECT t.id, u.id, 'Waiting for replacement outdoor PCB capacitor from supplier', CURRENT_TIMESTAMP - INTERVAL '10 hours'
FROM maintenance_tickets t
JOIN users u ON u.email = 'ruwan.tech@fixora.local'
WHERE t.ticket_number = 'FX-2026-0001'
  AND NOT EXISTS (SELECT 1 FROM ticket_hold_periods thp WHERE thp.ticket_id = t.id AND thp.ended_at IS NULL);

-- Ticket Status History
INSERT INTO ticket_status_history (ticket_id, from_status, to_status, changed_by_user_id, note, changed_at)
SELECT t.id, h.from_status, h.to_status, u.id, h.note, h.changed_at
FROM maintenance_tickets t
JOIN (VALUES
    (NULL,          'OPEN',        'kasun@fixora.local',      'Ticket submitted via QR scan',       CURRENT_TIMESTAMP - INTERVAL '18 hours'),
    ('OPEN',        'ASSIGNED',    'admin@fixora.local',      'Assigned to HVAC technician',        CURRENT_TIMESTAMP - INTERVAL '16 hours'),
    ('ASSIGNED',    'IN_PROGRESS', 'ruwan.tech@fixora.local', 'Inspection started in Room A-101',   CURRENT_TIMESTAMP - INTERVAL '12 hours'),
    ('IN_PROGRESS', 'ON_HOLD',     'ruwan.tech@fixora.local', 'Paused SLA awaiting replacement part', CURRENT_TIMESTAMP - INTERVAL '10 hours')
) AS h(from_status, to_status, email, note, changed_at) ON TRUE
JOIN users u ON u.email = h.email
WHERE t.ticket_number = 'FX-2026-0001'
  AND NOT EXISTS (SELECT 1 FROM ticket_status_history tsh WHERE tsh.ticket_id = t.id);

-- Ticket Attachments
INSERT INTO ticket_attachments (ticket_id, uploaded_by_user_id, file_name, file_path, mime_type, file_size_bytes, attachment_stage)
SELECT t.id, u.id, 'ac-error-ch05.jpg', 'uploads/tickets/FX-2026-0001/ac-error-ch05.jpg', 'image/jpeg', 412890, 'REPORTED'
FROM maintenance_tickets t
JOIN users u ON u.email = 'kasun@fixora.local'
WHERE t.ticket_number = 'FX-2026-0001'
  AND NOT EXISTS (SELECT 1 FROM ticket_attachments ta WHERE ta.ticket_id = t.id);

INSERT INTO ticket_attachments (ticket_id, uploaded_by_user_id, file_name, file_path, mime_type, file_size_bytes, attachment_stage)
SELECT t.id, u.id, 'pipe-fixed.jpg', 'uploads/tickets/FX-2026-0002/pipe-fixed.jpg', 'image/jpeg', 358120, 'RESOLVED'
FROM maintenance_tickets t
JOIN users u ON u.email = 'saman.tech@fixora.local'
WHERE t.ticket_number = 'FX-2026-0002'
  AND NOT EXISTS (SELECT 1 FROM ticket_attachments ta WHERE ta.ticket_id = t.id);

-- Ticket Rating (Feedback) for Ticket 2
INSERT INTO ticket_ratings (ticket_id, resident_id, technician_id, rating, comment)
SELECT t.id, u.id, tech.id, 5, 'Fast repair and very clean work!'
FROM maintenance_tickets t
JOIN users u          ON u.email = 'dilani@fixora.local'
JOIN technicians tech ON tech.employee_code = 'TECH-002'
WHERE t.ticket_number = 'FX-2026-0002'
ON CONFLICT (ticket_id) DO NOTHING;

-- Notifications
INSERT INTO notifications (user_id, ticket_id, type, title, message, is_read)
SELECT u.id, t.id, 'TICKET_ON_HOLD',
       'Ticket FX-2026-0001 Placed On Hold',
       'Your AC maintenance request is on hold awaiting a spare capacitor.',
       FALSE
FROM maintenance_tickets t
JOIN users u ON u.email = 'kasun@fixora.local'
WHERE t.ticket_number = 'FX-2026-0001'
  AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.ticket_id = t.id AND n.user_id = u.id);

INSERT INTO notifications (user_id, ticket_id, type, title, message, is_read)
SELECT u.id, t.id, 'RATING_RECEIVED',
       'New 5-Star Feedback on FX-2026-0002',
       'Dilani Fernando rated your repair 5/5: Fast repair and very clean work!',
       FALSE
FROM maintenance_tickets t
JOIN users u ON u.email = 'saman.tech@fixora.local'
WHERE t.ticket_number = 'FX-2026-0002'
  AND NOT EXISTS (SELECT 1 FROM notifications n WHERE n.ticket_id = t.id AND n.user_id = u.id);

COMMIT;
