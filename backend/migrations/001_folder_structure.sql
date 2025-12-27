-- Migration: Add folder structure support to foundation_documents
-- Date: 2024-12-10
-- Description: Remove document type enum and add folder hierarchy support

-- Step 1: Add new columns
ALTER TABLE foundation_documents ADD COLUMN IF NOT EXISTS "parentId" uuid;
ALTER TABLE foundation_documents ADD COLUMN IF NOT EXISTS "isFolder" boolean DEFAULT false;
ALTER TABLE foundation_documents ADD COLUMN IF NOT EXISTS "name" varchar(255);

-- Step 2: Migrate data from originalName to name
UPDATE foundation_documents SET "name" = "originalName" WHERE "name" IS NULL;

-- Step 3: Make name column NOT NULL
ALTER TABLE foundation_documents ALTER COLUMN "name" SET NOT NULL;

-- Step 4: Make file-related columns nullable (for folders)
ALTER TABLE foundation_documents ALTER COLUMN "storagePath" DROP NOT NULL;
ALTER TABLE foundation_documents ALTER COLUMN "mimeType" DROP NOT NULL;
ALTER TABLE foundation_documents ALTER COLUMN "size" DROP NOT NULL;

-- Step 5: Add foreign key constraint for parentId (self-reference)
ALTER TABLE foundation_documents
  ADD CONSTRAINT "fk_foundation_documents_parent"
  FOREIGN KEY ("parentId")
  REFERENCES foundation_documents(id)
  ON DELETE CASCADE;

-- Step 6: Drop old columns
ALTER TABLE foundation_documents DROP COLUMN IF EXISTS "type";
ALTER TABLE foundation_documents DROP COLUMN IF EXISTS "originalName";

-- Step 7: Create index for better query performance
CREATE INDEX IF NOT EXISTS "idx_foundation_documents_parent" ON foundation_documents("parentId");
CREATE INDEX IF NOT EXISTS "idx_foundation_documents_foundation_parent" ON foundation_documents("foundationId", "parentId");
