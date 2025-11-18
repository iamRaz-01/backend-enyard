-- Migration: Add Firebase UID support and make phone optional
-- This migration adds Firebase UID support and makes phone/password optional for Firebase-authenticated users

-- Add uid column
ALTER TABLE users ADD COLUMN IF NOT EXISTS uid VARCHAR(255) UNIQUE;

-- Make phone nullable (if it's currently NOT NULL, drop the NOT NULL constraint)
ALTER TABLE users ALTER COLUMN phone DROP NOT NULL;

-- Make password nullable (if it's currently NOT NULL, drop the NOT NULL constraint)
ALTER TABLE users ALTER COLUMN password DROP NOT NULL;

-- Create index on uid for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_uid ON users(uid);
