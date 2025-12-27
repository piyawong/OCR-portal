# Project Structure

## Overview

**Document Storage Application** - ระบบจัดเก็บเอกสารสำหรับองค์กร (มูลนิธิและสมาคม) รองรับการ OCR เอกสาร PDF และจัดเก็บข้อมูลเป็น digital database

## Tech Stack

| Layer      | Technology                                      |
|------------|------------------------------------------------|
| Backend    | NestJS 11, TypeORM, PostgreSQL                 |
| Frontend   | Next.js 15, React 19, Tailwind CSS, Motion     |
| Storage    | MinIO (S3-Compatible Object Storage)           |
| Container  | Docker Compose (dev & prod profiles)           |
| OCR        | Google Cloud Vision API (Python scripts)       |

## Directory Structure

```
OCR/
├── backend/                    # NestJS API Server
│   ├── src/
│   │   ├── app.module.ts       # Root module configuration
│   │   ├── main.ts             # Application entry point
│   │   └── modules/
│   │       ├── organization/   # Organization module (มูลนิธิ + สมาคม)
│   │       │   ├── organization.controller.ts
│   │       │   ├── organization.module.ts
│   │       │   ├── organization.service.ts
│   │       │   ├── dto/
│   │       │   │   └── create-organization.dto.ts
│   │       │   └── entities/
│   │       │       ├── organization.entity.ts
│   │       │       ├── organization-document.entity.ts
│   │       │       ├── charter-section.entity.ts
│   │       │       ├── charter-article.entity.ts
│   │       │       ├── committee-member.entity.ts
│   │       │       └── index.ts
│   │       └── storage/        # MinIO storage service
│   │           ├── storage.module.ts
│   │           └── storage.service.ts
│   ├── migrations/             # Database migrations
│   │   └── 004_foundation_to_organization.sql
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
│
├── frontend/                   # Next.js Frontend
│   ├── src/
│   │   ├── app/                # App Router pages
│   │   │   ├── layout.tsx      # Root layout
│   │   │   ├── page.tsx        # Home page (organization list)
│   │   │   ├── globals.css     # Global styles
│   │   │   └── organizations/  # Organization pages
│   │   │       ├── page.tsx            # List page
│   │   │       ├── [id]/
│   │   │       │   ├── page.tsx        # Detail page
│   │   │       │   └── edit/
│   │   │       │       └── page.tsx    # Edit page
│   │   │       └── manage/
│   │   │           └── page.tsx        # Management page
│   │   ├── components/         # Reusable React components
│   │   │   └── ui/             # UI primitives (Magic UI)
│   │   │       ├── animated-list.tsx
│   │   │       ├── magic-card.tsx
│   │   │       ├── retro-grid.tsx
│   │   │       └── shimmer-button.tsx
│   │   └── lib/                # Utilities & API client
│   │       ├── api.ts          # Backend API client
│   │       └── utils.ts        # Helper utilities
│   ├── public/                 # Static assets
│   ├── Dockerfile
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── next.config.ts
│   └── tsconfig.json
│
├── scripts/                    # Python utility scripts
│   ├── ocr_foundation.py       # Google OCR for foundation documents
│   ├── insert_foundation_data.py # Insert OCR data to database
│   ├── upload_documents.py     # Upload documents to MinIO
│   ├── sheets_helper.py        # Google Sheets integration
│   └── requirements.txt        # Python dependencies
│
├── data/                       # Sample PDF documents
│   ├── ม,ส,บ-ตราสาร.pdf
│   ├── ม,ส,บ-บัญชีรายชื่อ.pdf
│   └── ม,ส,บ-ใบอนุญาติจัดตั้ง.pdf
│
├── credentials/                # Service account credentials
│   └── service-account.json    # Google Cloud credentials
│
├── output/                     # OCR output files
│
├── docker-compose.yml          # Base Docker configuration
├── docker-compose.override.yml # Development overrides
├── docker-compose.prod.yml     # Production overrides
├── .env.dev                    # Development environment
├── .env.example                # Environment template
├── .gitignore
├── CLAUDE.md                   # AI coding guidelines
├── STRUCTURE.md                # This file
├── README.md                   # Project documentation
├── requiment.md                # Original requirements
├── research.md                 # Research notes
└── task.md                     # Task tracking
```

## Architecture

### Backend Modules

| Module       | Purpose                                                   |
|--------------|-----------------------------------------------------------|
| organization | Unified management of organizations (มูลนิธิ and สมาคม)   |
| storage      | MinIO integration for file storage                        |

### Database Entities

**Organization Module:**
- `Organization` - Main entity with `type` field ('มูลนิธิ' or 'สมาคม') and `isCancelled` field
- `OrganizationDocument` - Documents with folder structure (self-referential `parentId`)
- `CharterSection` - ตราสาร sections (หมวด) - for มูลนิธิ only
- `CharterArticle` - ตราสาร articles (ข้อ) with nested sub-items - for มูลนิธิ only
- `CommitteeMember` - รายชื่อกรรมการ - for มูลนิธิ only

**Organization Fields by Type:**
| Field              | มูลนิธิ | สมาคม |
|--------------------|---------|-------|
| name               | ✓       | ✓     |
| type               | ✓       | ✓     |
| isCancelled        | ✓       | ✓     |
| address            | ✓       | ✓     |
| shortName          | ✓       | -     |
| logoStoragePath    | ✓       | -     |
| registrationNumber | ✓       | -     |
| permitDate         | ✓       | -     |
| districtOffice     | ✓       | -     |
| logoDescription    | ✓       | -     |
| description        | -       | ✓     |
| phone              | -       | ✓     |
| email              | -       | ✓     |
| charterSections    | ✓       | -     |
| committeeMembers   | ✓       | -     |
| documents          | ✓       | ✓     |

### Frontend Routes

| Route                          | Description                    |
|--------------------------------|--------------------------------|
| `/`                            | Home page (organization list)  |
| `/organizations`               | Organization list              |
| `/organizations/[id]`          | Organization detail            |
| `/organizations/[id]/edit`     | Organization edit form         |
| `/organizations/manage`        | Organization management        |

## API Endpoints

### Organizations
- `GET /organizations` - List all (with `?search=`, `?type=`, `?isCancelled=` query params)
- `GET /organizations/:id` - Get by ID with full data
- `POST /organizations` - Create
- `PUT /organizations/:id` - Update
- `DELETE /organizations/:id` - Delete

### Organization Logo (มูลนิธิ only)
- `GET /organizations/:id/logo` - Get logo
- `POST /organizations/:id/logo` - Upload logo (multipart/form-data)
- `DELETE /organizations/:id/logo` - Delete logo

### Organization Documents
- `GET /organizations/:id/documents` - List documents (with `?parentId=` for folder navigation)
- `POST /organizations/:id/documents` - Upload document (multipart/form-data)
- `GET /organizations/documents/:id/download` - Download document
- `DELETE /organizations/documents/:id` - Delete document
- `PUT /organizations/documents/:id/move` - Move document to folder

### Organization Folders
- `POST /organizations/:id/folders` - Create folder
- `PUT /organizations/folders/:id` - Update folder
- `DELETE /organizations/folders/:id` - Delete folder

### Charter Management (มูลนิธิ only)
- `GET /organizations/:id/charter` - Get charter sections with articles
- `POST /organizations/:id/charter/sections` - Create section
- `PUT /organizations/charter/sections/:id` - Update section
- `DELETE /organizations/charter/sections/:id` - Delete section
- `POST /organizations/charter/sections/:id/articles` - Create article
- `PUT /organizations/charter/articles/:id` - Update article
- `DELETE /organizations/charter/articles/:id` - Delete article

### Committee Management (มูลนิธิ only)
- `GET /organizations/:id/committee` - Get committee members
- `POST /organizations/:id/committee` - Create member
- `PUT /organizations/committee/:id` - Update member
- `DELETE /organizations/committee/:id` - Delete member

## Development

### Services URLs (Development)

| Service        | URL                    | Credentials            |
|----------------|------------------------|------------------------|
| Frontend       | http://localhost:3000  | -                      |
| Backend API    | http://localhost:3001  | -                      |
| MinIO Console  | http://localhost:9001  | minioadmin / minioadmin123 |
| PostgreSQL     | localhost:5432         | See .env.dev           |

### Commands

```bash
# Start all services (development)
docker compose up

# Build and start
docker compose up --build

# Production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Backend only
cd backend && npm run start:dev

# Frontend only
cd frontend && npm run dev

# Run Python scripts (use venv_linux)
source venv_linux/bin/activate
python scripts/ocr_foundation.py

# Run database migration
psql -h localhost -U ocr -d ocr_db -f backend/migrations/004_foundation_to_organization.sql
```

## Naming Conventions

- **Files:** kebab-case for modules, PascalCase for components
- **Variables:** camelCase
- **Constants:** UPPER_SNAKE_CASE
- **DTOs:** `create-*.dto.ts`, `update-*.dto.ts`
- **Entities:** `*.entity.ts`
- **Services:** `*.service.ts`
- **Controllers:** `*.controller.ts`

## Dependencies

### Backend (Key packages)
- `@nestjs/core`, `@nestjs/common` - NestJS framework
- `@nestjs/typeorm`, `typeorm` - ORM
- `pg` - PostgreSQL driver
- `minio` - Object storage client
- `class-validator`, `class-transformer` - Validation

### Frontend (Key packages)
- `next`, `react`, `react-dom` - React framework
- `tailwindcss` - Styling
- `motion` - Animations
- `lucide-react` - Icons
- `clsx`, `tailwind-merge` - Utility classes
