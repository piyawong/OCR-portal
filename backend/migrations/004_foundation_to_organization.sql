-- ========================================
-- Migration: Foundation + Association → Organization
-- Date: 2025-12-27
-- Description: Drop old tables and create unified organization structure
-- ========================================

-- Drop old tables (in correct order due to foreign keys)
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS committee_members CASCADE;
DROP TABLE IF EXISTS charter_articles CASCADE;
DROP TABLE IF EXISTS charter_sections CASCADE;
DROP TABLE IF EXISTS foundation_documents CASCADE;
DROP TABLE IF EXISTS foundations CASCADE;
DROP TABLE IF EXISTS associations CASCADE;

-- ========================================
-- Create new unified organization structure
-- ========================================

-- Organizations table (merged from foundations + associations)
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(500) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('มูลนิธิ', 'สมาคม')),
  is_cancelled BOOLEAN DEFAULT false,

  -- Common fields
  address TEXT,

  -- Foundation-specific fields
  short_name VARCHAR(50),
  logo_url VARCHAR(255),
  logo_storage_path VARCHAR(255),
  registration_number VARCHAR(100),
  permit_date DATE,
  district_office VARCHAR(255),
  logo_description TEXT,

  -- Association-specific fields
  description TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),

  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_organizations_type ON organizations(type);
CREATE INDEX idx_organizations_cancelled ON organizations(is_cancelled);
CREATE INDEX idx_organizations_type_cancelled ON organizations(type, is_cancelled);
CREATE INDEX idx_organizations_name ON organizations(name);

-- Organization Documents table (with folder structure)
CREATE TABLE organization_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  parent_id UUID,
  is_folder BOOLEAN DEFAULT false,
  name VARCHAR(255) NOT NULL,
  storage_path VARCHAR(255),
  mime_type VARCHAR(100),
  size BIGINT,
  raw_ocr_text TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES organization_documents(id) ON DELETE CASCADE
);

CREATE INDEX idx_org_docs_organization_id ON organization_documents(organization_id);
CREATE INDEX idx_org_docs_parent_id ON organization_documents(parent_id);
CREATE INDEX idx_org_docs_is_folder ON organization_documents(is_folder);

-- Charter Sections table (for type="มูลนิธิ")
CREATE TABLE charter_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  number VARCHAR(20) NOT NULL,
  title VARCHAR(255) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE INDEX idx_charter_sections_organization_id ON charter_sections(organization_id);
CREATE INDEX idx_charter_sections_sort_order ON charter_sections(sort_order);

-- Charter Articles table (with sub-items support)
CREATE TABLE charter_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL,
  parent_id UUID,
  number VARCHAR(20) NOT NULL,
  content TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  FOREIGN KEY (section_id) REFERENCES charter_sections(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES charter_articles(id) ON DELETE CASCADE
);

CREATE INDEX idx_charter_articles_section_id ON charter_articles(section_id);
CREATE INDEX idx_charter_articles_parent_id ON charter_articles(parent_id);
CREATE INDEX idx_charter_articles_sort_order ON charter_articles(sort_order);

-- Committee Members table
CREATE TABLE committee_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL,
  name VARCHAR(255) NOT NULL,
  address TEXT,
  phone VARCHAR(50),
  position VARCHAR(100),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),

  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE INDEX idx_committee_members_organization_id ON committee_members(organization_id);
CREATE INDEX idx_committee_members_sort_order ON committee_members(sort_order);

-- ========================================
-- Migration complete
-- ========================================
-- Note: Data will be re-seeded by OrganizationService.onModuleInit()
-- Backend will auto-create sample data for both มูลนิธิ and สมาคม
