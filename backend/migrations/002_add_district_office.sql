-- Migration: Add districtOffice field to foundations table
-- Date: 2024-12-10
-- Description: Add district office field to store registration office information

-- Add districtOffice column
ALTER TABLE foundations ADD COLUMN IF NOT EXISTS "districtOffice" varchar(255);

-- Add comment for documentation
COMMENT ON COLUMN foundations."districtOffice" IS 'District office or social development office where the foundation is registered';
