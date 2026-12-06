CREATE SEQUENCE IF NOT EXISTS ticket_id_seq;

SELECT setval(
    'ticket_id_seq',
    COALESCE((SELECT MAX(ticket_id) FROM "Ticket"), 0) + 1,
    false
);

ALTER TABLE "Ticket"
    ALTER COLUMN ticket_id SET DEFAULT nextval('ticket_id_seq');
