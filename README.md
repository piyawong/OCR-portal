# Document Storage Application

ระบบจัดเก็บเอกสารสำหรับสมาคมต่างๆ

## Tech Stack

- **Backend:** NestJS 11, TypeORM, PostgreSQL
- **Frontend:** Next.js 15, React 19, Tailwind CSS, Magic UI
- **Storage:** MinIO (S3-Compatible)
- **Container:** Docker Compose

## Quick Start

### Development

```bash
# Copy environment file
cp .env.example .env.dev

# Start all services (auto-loads docker-compose.override.yml)
docker compose up

# Or build and start
docker compose up --build
```

**URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- MinIO Console: http://localhost:9001 (minioadmin / minioadmin123)
- PostgreSQL: localhost:5432

### Production

```bash
# Copy and edit production environment
cp .env.example .env.prod
# Edit .env.prod with production values

# Start production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## API Endpoints

### Associations
- `GET /associations` - Get all associations (with optional `?search=` query)
- `GET /associations/:id` - Get association by ID
- `POST /associations` - Create new association
- `PATCH /associations/:id` - Update association
- `DELETE /associations/:id` - Delete association

### Documents
- `GET /documents` - Get all documents (with optional `?associationId=` filter)
- `GET /documents/:id` - Get document by ID
- `GET /documents/:id/download` - Download document file
- `POST /documents` - Upload new document (multipart/form-data)
- `PATCH /documents/:id` - Update document info
- `DELETE /documents/:id` - Delete document

## Project Structure

```
.
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── modules/
│   │   │   ├── association/ # Association CRUD
│   │   │   ├── document/    # Document management
│   │   │   └── storage/     # MinIO storage service
│   │   └── main.ts
│   └── Dockerfile
│
├── frontend/               # Next.js UI
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # React components
│   │   └── lib/           # Utilities & API client
│   └── Dockerfile
│
├── docker-compose.yml           # Base configuration
├── docker-compose.override.yml  # Development overrides
├── docker-compose.prod.yml      # Production overrides
└── .env.dev                     # Development environment
```

## Mock Data

The backend automatically seeds mock data on first run:

**5 Associations:**
- สมาคมนักบัญชีและผู้สอบบัญชีรับอนุญาตแห่งประเทศไทย
- สมาคมธนาคารไทย
- สมาคมประกันวินาศภัยไทย
- สมาคมส่งเสริมผู้ลงทุนไทย
- สมาคมบริษัทจดทะเบียนไทย

**5 Documents (PDF):**
- รายงานประจำปี 2567
- ระเบียบข้อบังคับสมาคม
- รายชื่อสมาชิก 2567
- งบการเงิน ไตรมาส 3/2567
- คู่มือการดำเนินงาน

## Development

### Backend Only
```bash
cd backend
npm install
npm run start:dev
```

### Frontend Only
```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DB_HOST | PostgreSQL host | postgres |
| DB_PORT | PostgreSQL port | 5432 |
| DB_USERNAME | Database user | admin |
| DB_PASSWORD | Database password | password123 |
| DB_DATABASE | Database name | document_storage |
| MINIO_ENDPOINT | MinIO host | minio |
| MINIO_PORT | MinIO API port | 9000 |
| MINIO_ACCESS_KEY | MinIO access key | minioadmin |
| MINIO_SECRET_KEY | MinIO secret key | minioadmin123 |
| MINIO_BUCKET | Bucket name | documents |
