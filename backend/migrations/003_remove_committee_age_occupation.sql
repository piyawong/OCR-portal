-- Migration: Remove age and occupation columns from committee_members table
-- Date: 2025-12-10
-- Description: Simplify committee member structure to keep only: name, address, phone, position

-- Remove age column
ALTER TABLE committee_members DROP COLUMN IF EXISTS age;

-- Remove occupation column
ALTER TABLE committee_members DROP COLUMN IF EXISTS occupation;

-- Optional: Add comment to table for documentation
COMMENT ON TABLE committee_members IS 'Committee members with name, address, phone, and position only';
