-- Add username column
ALTER TABLE users
ADD COLUMN username VARCHAR(50);

-- Generate usernames for existing users
UPDATE users
SET username = 'user_' || id::TEXT
WHERE username IS NULL;

-- Make username mandatory
ALTER TABLE users
ALTER COLUMN username SET NOT NULL;

-- Prevent duplicate usernames (case-insensitive)
CREATE UNIQUE INDEX uk_users_username
ON users (LOWER(username));

-- Add account status
ALTER TABLE users
ADD COLUMN account_status VARCHAR(30)
NOT NULL DEFAULT 'ACTIVE';

-- Preserve existing inactive account status
UPDATE users
SET account_status = 'SUSPENDED'
WHERE is_active = FALSE;

-- Validate allowed statuses
ALTER TABLE users
ADD CONSTRAINT chk_users_account_status
CHECK (
    account_status IN (
        'PENDING',
        'ACTIVE',
        'REJECTED',
        'SUSPENDED'
    )
);