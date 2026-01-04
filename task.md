@data ลองดู data ตัวอย่างในนี้ file format จะเป็น (ตัวย่อมูลนิธิ)-{ประเภทเอกสาร} ต้องการให้
1.) ใช้ google ocr อ่าน เนื้อหาทั้งหมด แล้วปรับ
  structure db ให้เก็บเป็น มูลนิธิ -> ตราสาร,บัญชีรายชื่อ,ใบอณุญาตจัดตั้ง โดยที่ ตราสาร - เครื่องหมายมูลนิธิ (png) และ ตราสาร -< เลขที่หมวด -< เนื้อหาต่างๆ
  (เช่น {number 1,. มูลนิธินี้มีชื่อว่าสนิทบุญเถื่อน}) โดย ใน website ถ้าค้นหามูลนิธิ จะแสดงข้อมูลตราสารที่เก็บ และสามารถ download file pdf เอกสารได้

  สำหรับการใช้ google ocr ให้ใช้จาก @credentials/service-account.json โดย google ocr คือให้เขียน python มาอ่าน หรือใช้ http ก็ได้ ไม่ต้องยุ่งกับ core service

---

## Discovered During Work

### 2025-12-10
- [x] Add districtOffice field to Foundation entity - สำหรับเก็บชื่อสำนักงานเขต/พัฒนาสังคมฯ ที่รับจดทะเบียน

### 2025-12-27 - Migration: Foundation → Organization
- [x] Create unified Organization entity with `type` field ('มูลนิธิ' | 'สมาคม')
- [x] Add `isCancelled` boolean field to Organization
- [x] Merge Association module into Organization module
- [x] Create database migration script (004_foundation_to_organization.sql)
- [x] Delete old modules (foundation, association, document)
- [x] Update frontend API client with new Organization types
- [x] Create organization pages (list, detail, edit, manage)
- [x] Update home page to use organizations
- [x] Delete old frontend pages (foundations, associations)
- [x] Update STRUCTURE.md documentation

**Migration Notes:**
- Database: Run `backend/migrations/004_foundation_to_organization.sql` to drop old tables and create new schema
- Backend auto-seeds sample data on startup via `OrganizationService.onModuleInit()`
- Frontend routes changed: `/foundations/*` → `/organizations/*`
- API endpoints changed: `/foundations/*`, `/associations/*` → `/organizations/*`

### 2025-01-04 - Add new fields to charter_sections and committee_members
- [x] Add `memberTermDuration` (number) to charter_sections - วาระการดำรงตำแหน่งกรรมการ (ปี)
- [x] Add `appointmentDate` (date) to committee_members - วันที่แต่งตั้ง
- [x] Update DTOs, entities, and API.md documentation
- [x] Update frontend api.ts types (CharterSection, CommitteeMember)
- [x] Add "วันที่รับตำแหน่ง" and "สถานะ" columns to committee members table UI
- [x] Status calculation: appointmentDate + memberTermDuration (default 4 years) vs current date
