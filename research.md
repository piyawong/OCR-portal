# Research Document: Document Storage Application

## Project Overview

ระบบสำหรับเก็บข้อมูลเอกสารจาก PDF เป็น Digital Database โดยแบ่งตามสมาคม

### Requirements Summary
- เก็บข้อมูลเอกสารจาก PDF
- แบ่งข้อมูลตามสมาคม (1 สมาคม = หลายเอกสาร)
- Fields เบื้องต้น: ชื่อสมาคม (เพิ่ม fields อื่นๆ ภายหลัง)
- ค้นหาด้วยชื่อสมาคม
- Download file PDF
- **Frontend UI ด้วย Next.js (TypeScript)**
- รองรับทั้ง dev และ prod environment ผ่าน Docker Compose

---

## Tech Stack

### 1. NestJS v11 (Latest - January 2025)

**Version:** `11.x` (Released January 2025)

**Key Features ใน v11:**
- **Logger Improvements:** ConsoleLogger ปรับปรุงใหม่ รองรับ JSON logging, custom log prefixes
- **Performance Improvements:** ปรับปรุง module opaque key generation ทำให้ startup เร็วขึ้น
- **Microservice Enhancements:** ปรับปรุง NATS, Kafka, Redis transporters
- **New ParseDatePipe:** จัดการ Date ง่ายขึ้น
- **IntrinsicException:** Exception ที่ไม่ถูก auto-log
- **TypeScript First:** ออกแบบมาสำหรับ TypeScript ตั้งแต่แรก

**Package Versions (Recommended):**
```json
{
  "@nestjs/core": "^11.0.0",
  "@nestjs/common": "^11.0.0",
  "@nestjs/platform-express": "^11.0.0",
  "@nestjs/config": "^3.3.0",
  "@nestjs/typeorm": "^10.0.2",
  "typescript": "^5.7.0"
}
```

**Sources:**
- [NestJS Official](https://nestjs.com)
- [NestJS 11 Announcement](https://trilon.io/blog/announcing-nestjs-11-whats-new)
- [NestJS GitHub Releases](https://github.com/nestjs/nest/releases)

---

### 2. Next.js v15.5 (Latest - August 2025)

**Version:** `15.5.x` (Released August 2025)

**Key Features ใน v15.5:**
- **Turbopack Builds (Beta):** Compilation เร็วขึ้น 2x-5x เมื่อเทียบกับ Webpack
- **Node.js Middleware (Stable):** ใช้ fs, crypto, และ npm packages ได้ใน middleware
- **Typed Routes:** Compile-time type safety สำหรับ routes
- **Route Export Validation:** ตรวจสอบ exports ที่ผิดพลาดตอน build
- **next typegen command:** Generate type artifacts โดยไม่ต้อง full build
- **TypeScript Config Support:** รองรับ `next.config.ts` แทน `.js`

**Key TypeScript Improvements:**
- `typedRoutes` feature stable แล้ว - ทุก `<Link>` component จะถูก type-check
- Helper types: `PageProps`, `LayoutProps`, `RouteContext`
- TypeScript LSP plugin เร็วขึ้น ~60%

**Package Versions (Recommended):**
```json
{
  "next": "^15.5.0",
  "react": "^19.0.0",
  "react-dom": "^19.0.0",
  "typescript": "^5.7.0"
}
```

**Create Project:**
```bash
npx create-next-app@latest frontend --typescript --tailwind --eslint --app --src-dir
```

**Previous Releases (2025):**
- **v15.4 (July 2025):** Turbopack Builds 100% test compatibility
- **v15.3 (April 2025):** TypeScript LSP performance improvements

**Sources:**
- [Next.js Official](https://nextjs.org)
- [Next.js 15.5 Release](https://nextjs.org/blog/next-15-5)
- [Next.js GitHub Releases](https://github.com/vercel/next.js/releases)

---

### 4. MinIO (Latest - 2025)

**Version:** `RELEASE.2025-10-15T17-29-55Z`

**Key Features:**
- S3-Compatible Object Storage
- High-performance
- GNU AGPL v3.0 License
- Web Console ที่ port 9001
- API ที่ port 9000

**Docker Image:**
```yaml
image: quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z
```

**Environment Variables:**
```env
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin123
MINIO_STORAGE_LOCATION=/data
```

**Best Practices:**
- ใช้ Docker secrets หรือ .env file สำหรับ credentials
- เพิ่ม health check
- Mount volume สำหรับ persistent data

**Sources:**
- [MinIO GitHub Releases](https://github.com/minio/minio/releases)
- [MinIO Docker Hub](https://hub.docker.com/r/minio/minio)
- [MinIO Docker Compose Setup Guide](https://medium.com/@murisuu/self-host-s3-minio-docker-compose-setup-48588b2f9bcd)

---

### 5. Docker Compose (Dev/Prod Setup)

**Best Practices 2025:**

#### Multiple Compose Files Strategy
```
docker-compose.yml          # Base configuration
docker-compose.override.yml # Dev overrides (auto-loaded)
docker-compose.prod.yml     # Production overrides
```

**Run Commands:**
```bash
# Development (auto-loads override)
docker compose up

# Production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

#### Key Differences Dev vs Prod:

| Feature | Development | Production |
|---------|-------------|------------|
| Volume Mounts | Bind mount source code | Named volumes only |
| Restart Policy | `no` | `always` หรือ `unless-stopped` |
| Logging | Verbose | Minimal/JSON |
| Health Checks | Optional | Required |
| Environment | `.env.dev` | `.env.prod` + secrets |
| Build | With dev dependencies | Multi-stage, slim |

#### Environment Files:
```
.env.dev      # Development variables
.env.prod     # Production variables (gitignored)
.env.example  # Template for team
```

**Sources:**
- [Docker Compose in Production](https://docs.docker.com/compose/how-tos/production/)
- [6 Docker Compose Best Practices](https://release.com/blog/6-docker-compose-best-practices-for-dev-and-prod)
- [Docker Environment Variables Best Practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/)

---

### 6. Database Selection

#### Option A: PostgreSQL with JSONB (Recommended)

**เหมาะสำหรับ project นี้เพราะ:**
- รองรับทั้ง structured data (สมาคม, เอกสาร) และ flexible JSON (metadata)
- JSONB indexing สำหรับ search
- ACID compliance
- TypeORM integration ดีมาก

**Version:** PostgreSQL 16.x

**NestJS Integration:**
```typescript
// TypeORM Configuration
import { TypeOrmModule } from '@nestjs/typeorm';

TypeOrmModule.forRoot({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: process.env.NODE_ENV !== 'production',
});
```

#### Option B: MongoDB

**เหมาะถ้า:**
- Schema เปลี่ยนบ่อย
- ต้องการ horizontal scaling
- Document-centric data model

**Sources:**
- [PostgreSQL vs MongoDB 2025](https://dev.to/hamzakhan/postgresql-vs-mongodb-in-2025-which-database-should-power-your-next-project-2h97)
- [NestJS Database Documentation](https://docs.nestjs.com/techniques/database)

---

### 7. PDF Processing

#### For Text-Based PDFs:

**pdf-parse** (Recommended for simple extraction)
```bash
npm install pdf-parse
npm install -D @types/pdf-parse
```

```typescript
import * as pdfParse from 'pdf-parse';

async extractText(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}
```

#### For Scanned PDFs (OCR):

**Tesseract.js + PDF.js**
```bash
npm install tesseract.js pdfjs-dist
```

**Alternative: unpdf**
```bash
npm install unpdf
```
- รองรับทั้ง text extraction และ OCR
- TypeScript support ดี

**Sources:**
- [7 PDF Parsing Libraries for Node.js](https://strapi.io/blog/7-best-javascript-pdf-parsing-libraries-nodejs-2025)
- [pdf-parse npm](https://www.npmjs.com/package/pdf-parse)
- [Building OCR with Node.js](https://medium.com/@rjaloudi/building-an-ocr-application-with-node-js-pdf-js-and-tesseract-js-c54fbd039173)

---

### 8. File Upload & Storage

**NestJS File Upload:**
```bash
npm install @nestjs/platform-express multer
npm install -D @types/multer
```

**MinIO SDK:**
```bash
npm install minio
```

```typescript
import * as Minio from 'minio';

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT,
  port: parseInt(process.env.MINIO_PORT),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});
```

---

## Testing Strategy

### Backend Testing (NestJS)

#### 1. Unit Testing

**Tools:**
- Jest (มากับ NestJS)
- @nestjs/testing

**Run:**
```bash
npm run test           # Run unit tests
npm run test:watch     # Watch mode
npm run test:cov       # Coverage report
```

**Coverage Target:** ≥ 80%

**Example Unit Test:**
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { AssociationService } from './association.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Association } from './entities/association.entity';

describe('AssociationService', () => {
  let service: AssociationService;
  let mockRepository;

  beforeEach(async () => {
    mockRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AssociationService,
        {
          provide: getRepositoryToken(Association),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AssociationService>(AssociationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of associations', async () => {
      const result = [{ id: 1, name: 'Test Association' }];
      mockRepository.find.mockResolvedValue(result);

      expect(await service.findAll()).toEqual(result);
    });
  });
});
```

#### 2. E2E Testing

**Tools:**
- Jest
- Supertest
- @nestjs/testing

**Run:**
```bash
npm run test:e2e
```

**Example E2E Test:**
```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('AssociationController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/associations (GET)', () => {
    return request(app.getHttpServer())
      .get('/associations')
      .expect(200)
      .expect('Content-Type', /json/);
  });

  it('/associations (POST)', () => {
    return request(app.getHttpServer())
      .post('/associations')
      .send({ name: 'New Association' })
      .expect(201);
  });
});
```

#### 3. Test Database

**Option A: SQLite In-Memory (Fast)**
```typescript
// test/test.config.ts
export const testConfig = {
  type: 'sqlite',
  database: ':memory:',
  entities: ['src/**/*.entity.ts'],
  synchronize: true,
};
```

**Option B: Docker Test Database**
```yaml
# docker-compose.test.yml
services:
  test-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: test
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
    ports:
      - "5433:5432"
```

**Sources:**
- [NestJS Unit and E2E Testing Guide](https://www.freecodecamp.org/news/nestjs-unit-testing-e2e-testing-guide/)
- [NestJS Testing Documentation](https://docs.nestjs.com/fundamentals/testing)
- [E2E Testing in NestJS](https://delvingdeveloper.com/posts/end-to-end-testing-nestjs)

---

### Frontend Testing (Next.js)

#### 1. Unit & Component Testing

**Tools:**
- Jest
- React Testing Library
- @testing-library/jest-dom

**Installation:**
```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

**Quick Setup:**
```bash
npx create-next-app@latest --example with-jest frontend
```

**jest.config.ts:**
```typescript
import type { Config } from 'jest';
import nextJest from 'next/jest';

const createJestConfig = nextJest({
  dir: './',
});

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};

export default createJestConfig(config);
```

**jest.setup.ts:**
```typescript
import '@testing-library/jest-dom';
```

**Example Component Test:**
```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import SearchForm from '@/components/SearchForm';

describe('SearchForm', () => {
  it('renders search input', () => {
    render(<SearchForm onSearch={jest.fn()} />);
    expect(screen.getByPlaceholderText(/ค้นหาสมาคม/i)).toBeInTheDocument();
  });

  it('calls onSearch when form is submitted', () => {
    const mockSearch = jest.fn();
    render(<SearchForm onSearch={mockSearch} />);

    const input = screen.getByPlaceholderText(/ค้นหาสมาคม/i);
    fireEvent.change(input, { target: { value: 'test' } });
    fireEvent.submit(screen.getByRole('form'));

    expect(mockSearch).toHaveBeenCalledWith('test');
  });
});
```

**Run:**
```bash
npm run test           # Run tests
npm run test:watch     # Watch mode
npm run test:cov       # Coverage
```

#### 2. E2E Testing (Alternative: Playwright)

**Installation:**
```bash
npm install -D @playwright/test
npx playwright install
```

**playwright.config.ts:**
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

**Example E2E Test:**
```typescript
import { test, expect } from '@playwright/test';

test('search for association', async ({ page }) => {
  await page.goto('/');

  await page.fill('input[placeholder*="ค้นหา"]', 'สมาคมทดสอบ');
  await page.click('button[type="submit"]');

  await expect(page.locator('.association-card')).toBeVisible();
});

test('download PDF', async ({ page }) => {
  await page.goto('/associations/1');

  const downloadPromise = page.waitForEvent('download');
  await page.click('button:has-text("Download PDF")');
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toContain('.pdf');
});
```

**Run:**
```bash
npx playwright test
npx playwright test --ui  # Interactive UI
```

#### 3. Known Issues (Next.js 15 + React 19)

**Compatibility Notes:**
- React Testing Library รองรับ React 19 แล้ว (ต้องใช้ version ล่าสุด)
- async Server Components ยังไม่รองรับ Jest - แนะนำใช้ E2E tests
- ถ้าเจอ dependency conflicts ให้ใช้ `--legacy-peer-deps`

**Alternative: Vitest**
```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react
```
- เร็วกว่า Jest
- รองรับ ESM ได้ดีกว่า
- Compatible กับ Next.js 15

**Sources:**
- [Next.js Testing with Jest](https://nextjs.org/docs/pages/guides/testing/jest)
- [Next.js 15 Jest Setup Guide](https://dev.to/peterlidee/3-how-to-setup-jest-in-a-next-15-project-eslint-for-testing-aab)
- [Testing Next.js Components 2025](https://medium.com/@sureshdotariya/testing-next-js-components-with-jest-and-react-testing-library-in-2025-478ecf7dcb7d)

---

## Recommended Project Structure (Monorepo)

```
project-root/
├── docker-compose.yml
├── docker-compose.override.yml    # Development
├── docker-compose.prod.yml        # Production
├── .env.example
├── .env.dev
├── .env.prod                      # gitignored
│
├── backend/                       # NestJS API
│   ├── Dockerfile
│   ├── package.json
│   ├── tsconfig.json
│   ├── nest-cli.json
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   ├── config/
│   │   │   ├── configuration.ts
│   │   │   └── validation.schema.ts
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   ├── filters/
│   │   │   ├── guards/
│   │   │   ├── interceptors/
│   │   │   └── pipes/
│   │   └── modules/
│   │       ├── association/
│   │       │   ├── association.module.ts
│   │       │   ├── association.controller.ts
│   │       │   ├── association.service.ts
│   │       │   ├── dto/
│   │       │   │   ├── create-association.dto.ts
│   │       │   │   └── update-association.dto.ts
│   │       │   └── entities/
│   │       │       └── association.entity.ts
│   │       ├── document/
│   │       │   ├── document.module.ts
│   │       │   ├── document.controller.ts
│   │       │   ├── document.service.ts
│   │       │   ├── dto/
│   │       │   └── entities/
│   │       └── storage/
│   │           ├── storage.module.ts
│   │           └── storage.service.ts
│   └── test/
│       ├── app.e2e-spec.ts
│       ├── jest-e2e.json
│       └── test.config.ts
│
└── frontend/                      # Next.js UI
    ├── Dockerfile
    ├── package.json
    ├── tsconfig.json
    ├── next.config.ts
    ├── tailwind.config.ts
    ├── jest.config.ts
    ├── jest.setup.ts
    ├── playwright.config.ts
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── globals.css
    │   │   ├── associations/
    │   │   │   ├── page.tsx
    │   │   │   └── [id]/
    │   │   │       └── page.tsx
    │   │   └── api/              # Optional: API routes
    │   ├── components/
    │   │   ├── ui/
    │   │   ├── AssociationCard.tsx
    │   │   ├── SearchForm.tsx
    │   │   └── DocumentList.tsx
    │   ├── hooks/
    │   │   └── useAssociations.ts
    │   ├── lib/
    │   │   ├── api.ts           # API client
    │   │   └── utils.ts
    │   └── types/
    │       └── index.ts
    ├── __tests__/               # Unit tests
    │   └── components/
    └── e2e/                     # Playwright E2E tests
        └── associations.spec.ts
```

---

## Package.json Dependencies

### Backend (NestJS) - backend/package.json

```json
{
  "dependencies": {
    "@nestjs/common": "^11.0.0",
    "@nestjs/config": "^3.3.0",
    "@nestjs/core": "^11.0.0",
    "@nestjs/platform-express": "^11.0.0",
    "@nestjs/typeorm": "^10.0.2",
    "class-transformer": "^0.5.1",
    "class-validator": "^0.14.1",
    "minio": "^8.0.2",
    "pdf-parse": "^1.1.1",
    "pg": "^8.13.1",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.1",
    "typeorm": "^0.3.20"
  },
  "devDependencies": {
    "@nestjs/cli": "^11.0.0",
    "@nestjs/schematics": "^11.0.0",
    "@nestjs/testing": "^11.0.0",
    "@types/express": "^5.0.0",
    "@types/jest": "^29.5.14",
    "@types/multer": "^1.4.12",
    "@types/node": "^22.10.0",
    "@types/pdf-parse": "^1.1.4",
    "@types/supertest": "^6.0.2",
    "@typescript-eslint/eslint-plugin": "^8.17.0",
    "@typescript-eslint/parser": "^8.17.0",
    "eslint": "^9.16.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-prettier": "^5.2.1",
    "jest": "^29.7.0",
    "prettier": "^3.4.2",
    "source-map-support": "^0.5.21",
    "supertest": "^7.0.0",
    "ts-jest": "^29.2.5",
    "ts-loader": "^9.5.1",
    "ts-node": "^10.9.2",
    "tsconfig-paths": "^4.2.0",
    "typescript": "^5.7.2"
  }
}
```

### Frontend (Next.js) - frontend/package.json

```json
{
  "dependencies": {
    "next": "^15.5.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.0",
    "@testing-library/dom": "^10.4.0",
    "@testing-library/jest-dom": "^6.6.3",
    "@testing-library/react": "^16.1.0",
    "@types/jest": "^29.5.14",
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.16.0",
    "eslint-config-next": "^15.5.0",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0",
    "postcss": "^8.4.49",
    "prettier": "^3.4.2",
    "tailwindcss": "^3.4.16",
    "ts-node": "^10.9.2",
    "typescript": "^5.7.2"
  }
}
```

---

## Docker Compose Configuration (Fullstack)

### docker-compose.yml (Base)
```yaml
services:
  # NestJS Backend API
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      - NODE_ENV=${NODE_ENV:-development}
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_USERNAME=${DB_USERNAME}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_DATABASE=${DB_DATABASE}
      - MINIO_ENDPOINT=minio
      - MINIO_PORT=9000
      - MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}
      - MINIO_SECRET_KEY=${MINIO_SECRET_KEY}
    depends_on:
      postgres:
        condition: service_healthy
      minio:
        condition: service_healthy

  # Next.js Frontend
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    environment:
      - NODE_ENV=${NODE_ENV:-development}
      - NEXT_PUBLIC_API_URL=http://backend:3001
    depends_on:
      - backend

  # PostgreSQL Database
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${DB_DATABASE}
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USERNAME}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # MinIO Object Storage
  minio:
    image: quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ACCESS_KEY}
      MINIO_ROOT_PASSWORD: ${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 30s
      timeout: 20s
      retries: 3

volumes:
  postgres_data:
  minio_data:
```

### docker-compose.override.yml (Development)
```yaml
services:
  backend:
    build:
      target: development
    volumes:
      - ./backend:/app
      - /app/node_modules
    ports:
      - "3001:3001"      # API port
      - "9229:9229"      # Debug port
    command: npm run start:dev

  frontend:
    build:
      target: development
    volumes:
      - ./frontend:/app
      - /app/node_modules
      - /app/.next
    ports:
      - "3000:3000"      # Next.js port
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:3001
    command: npm run dev

  postgres:
    ports:
      - "5432:5432"

  minio:
    ports:
      - "9000:9000"      # API
      - "9001:9001"      # Console
```

### docker-compose.prod.yml (Production)
```yaml
services:
  backend:
    build:
      target: production
    ports:
      - "3001:3001"
    restart: always
    command: node dist/main.js

  frontend:
    build:
      target: production
    ports:
      - "3000:3000"
    restart: always
    command: node server.js

  postgres:
    restart: always

  minio:
    restart: always
```

### Backend Dockerfile (backend/Dockerfile)
```dockerfile
# Development stage
FROM node:22-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "start:dev"]

# Build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM node:22-alpine AS production
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./
EXPOSE 3001
CMD ["node", "dist/main.js"]
```

### Frontend Dockerfile (frontend/Dockerfile)
```dockerfile
# Development stage
FROM node:22-alpine AS development
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npm", "run", "dev"]

# Build stage
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Production stage
FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

### next.config.ts (for standalone output)
```typescript
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // Enable typed routes
  experimental: {
    typedRoutes: true,
  },
};

export default nextConfig;
```

### Run Commands
```bash
# Development
docker compose up

# Production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Build only
docker compose build

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop all
docker compose down

# Stop and remove volumes
docker compose down -v
```

---

## Security Considerations

1. **Environment Variables:** ไม่ commit .env files ที่มี secrets
2. **Input Validation:** ใช้ class-validator สำหรับ DTO validation
3. **File Upload:** จำกัดขนาดไฟล์, validate file type
4. **Database:** ใช้ parameterized queries (TypeORM จัดการให้)
5. **MinIO:** ใช้ strong passwords, ไม่ expose ports ใน production

---

## Next Steps

1. ✅ Research complete
2. 🔲 Initialize project structure (monorepo)
3. 🔲 Setup NestJS backend project
4. 🔲 Setup Next.js frontend project
5. 🔲 Configure Docker Compose (dev/prod)
6. 🔲 Create database entities (Association, Document)
7. 🔲 Implement MinIO storage service
8. 🔲 Create CRUD APIs (Backend)
9. 🔲 Build UI components (Frontend)
   - Search form
   - Association list/cards
   - Document list
   - PDF download button
10. 🔲 Connect Frontend to Backend API
11. 🔲 Add PDF upload & download functionality
12. 🔲 Implement search functionality
13. 🔲 Write backend unit tests
14. 🔲 Write backend E2E tests
15. 🔲 Write frontend component tests
16. 🔲 Write frontend E2E tests (Playwright)

---

## Summary Table

| Component | Technology | Version | Port |
|-----------|------------|---------|------|
| Backend API | NestJS | 11.x | 3001 |
| Frontend UI | Next.js | 15.5.x | 3000 |
| Database | PostgreSQL | 16.x | 5432 |
| Object Storage | MinIO | 2025-10-15 | 9000/9001 |
| Runtime | Node.js | 22.x | - |
| Language | TypeScript | 5.7.x | - |

| Testing | Backend | Frontend |
|---------|---------|----------|
| Unit Test | Jest + @nestjs/testing | Jest + React Testing Library |
| E2E Test | Jest + Supertest | Playwright |
| Coverage Target | ≥ 80% | ≥ 80% |
