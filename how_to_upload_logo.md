# วิธี Upload โลโก้มูลนิธิ

## API Endpoint

```
POST /foundations/:foundationId/logo
Content-Type: multipart/form-data
```

---

## Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| **file** | File | ✅ Yes | ไฟล์รูปภาพโลโก้ (PNG, JPG, JPEG, GIF, WebP) |

---

## Response

```json
{
  "id": "a831aa16-30f6-460b-b7c8-764146e902fb",
  "name": "มูลนิธิสนิท บุญเถื่อน",
  "shortName": "ม.ส.บ.",
  "logoStoragePath": "abc123-def456-logo.png",
  "address": "...",
  "createdAt": "2025-12-10T17:48:17.419Z",
  "updatedAt": "2025-12-10T17:58:45.460Z"
}
```

---

## ตัวอย่างการใช้งาน

### 1. Upload โลโก้ใหม่

```bash
curl -X POST http://localhost:3001/foundations/a831aa16-30f6-460b-b7c8-764146e902fb/logo \
  -F "file=@/path/to/logo.png"
```

**Response:**
- `logoStoragePath` จะถูกเซ็ตเป็นชื่อไฟล์ใน MinIO
- ถ้ามีโลโก้เก่า จะถูกลบออกอัตโนมัติ

### 2. Upload ด้วยไฟล์ต่างๆ

**PNG:**
```bash
curl -X POST http://localhost:3001/foundations/{foundationId}/logo \
  -F "file=@logo.png"
```

**JPG:**
```bash
curl -X POST http://localhost:3001/foundations/{foundationId}/logo \
  -F "file=@logo.jpg"
```

**WebP:**
```bash
curl -X POST http://localhost:3001/foundations/{foundationId}/logo \
  -F "file=@logo.webp"
```

---

## ดูโลโก้

### Get Logo URL (Presigned URL)

```
GET /foundations/:foundationId/logo
```

**Response:**
- Stream ของไฟล์รูปภาพ
- Header: `Content-Type: image/png`, `Cache-Control: public, max-age=3600`

**Example:**
```bash
curl http://localhost:3001/foundations/a831aa16-30f6-460b-b7c8-764146e902fb/logo \
  --output logo.png
```

**ใช้ใน HTML:**
```html
<img src="http://localhost:3001/foundations/a831aa16-30f6-460b-b7c8-764146e902fb/logo" alt="Logo" />
```

---

## ลบโลโก้

### Delete Logo

```
DELETE /foundations/:foundationId/logo
```

**Response:**
```json
{
  "id": "a831aa16-30f6-460b-b7c8-764146e902fb",
  "name": "มูลนิธิสนิท บุญเถื่อน",
  "logoStoragePath": null,
  ...
}
```

**Example:**
```bash
curl -X DELETE http://localhost:3001/foundations/a831aa16-30f6-460b-b7c8-764146e902fb/logo
```

---

## ขั้นตอนแนะนำ

### 📝 Workflow การจัดการโลโก้

```bash
FOUNDATION_ID="a831aa16-30f6-460b-b7c8-764146e902fb"

# 1. ตรวจสอบว่ามีโลโก้หรือไม่
curl http://localhost:3001/foundations/${FOUNDATION_ID} | jq '.logoStoragePath'
# Output: null (ไม่มี) หรือ "uuid.png" (มี)

# 2. Upload โลโก้ใหม่
curl -X POST http://localhost:3001/foundations/${FOUNDATION_ID}/logo \
  -F "file=@logo.png"

# 3. ดูโลโก้ที่อัปโหลด
curl http://localhost:3001/foundations/${FOUNDATION_ID}/logo \
  --output downloaded-logo.png

# 4. เปลี่ยนโลโก้ (upload ทับเดิม)
curl -X POST http://localhost:3001/foundations/${FOUNDATION_ID}/logo \
  -F "file=@new-logo.jpg"

# 5. ลบโลโก้
curl -X DELETE http://localhost:3001/foundations/${FOUNDATION_ID}/logo
```

---

## 💡 Tips

### ✅ แนะนำ:
- ใช้ไฟล์ PNG หรือ SVG เพื่อความคมชัด
- ขนาดแนะนำ: **500x500px** หรือ **1000x1000px**
- ขนาดไฟล์ไม่เกิน **2MB**

### ⚠️ หมายเหตุ:
- **Upload ทับ:** ถ้ามีโลโก้เก่า จะถูกลบออกจาก MinIO อัตโนมัติ
- **Cache:** โลโก้ถูก cache 1 ชั่วโมง (3600 วินาที)
- **MIME Types รองรับ:**
  - `image/png`
  - `image/jpeg`
  - `image/gif`
  - `image/webp`

---

## 🌐 ใช้งานผ่าน Frontend

### วิธีที่ง่ายที่สุด: ใช้ UI

1. เปิด **http://localhost:3000/foundations/{id}/edit**
2. ไปที่ Tab **"ข้อมูลพื้นฐาน"**
3. ที่ส่วน **"เครื่องหมายมูลนิธิ (โลโก้)"**
   - มีโลโก้แล้ว: คลิกที่รูป → เลือก **"เปลี่ยนโลโก้"** หรือ **"ลบโลโก้"**
   - ยังไม่มีโลโก้: คลิก **"อัปโหลดโลโก้"**
4. เลือกไฟล์รูปภาพ
5. รอจนกว่าจะอัปโหลดเสร็จ

---

## 🔍 Troubleshooting

### ปัญหา: Upload แล้วไม่เห็นรูป

**วิธีแก้:**
1. ตรวจสอบว่า MinIO รันอยู่: http://localhost:9001
2. เช็ค `logoStoragePath` ใน database:
   ```bash
   curl http://localhost:3001/foundations/{id} | jq '.logoStoragePath'
   ```
3. ลอง refresh หน้าเว็บ (cache 1 ชั่วโมง)

### ปัญหา: ไฟล์ใหญ่เกินไป

**วิธีแก้:**
- ลดขนาดรูปภาพก่อน upload
- แปลงเป็น WebP เพื่อลดขนาด:
  ```bash
  # ใช้ ImageMagick
  convert logo.png -resize 500x500 -quality 85 logo.webp
  ```

---

## 📊 การจัดเก็บข้อมูล

- **Backend Service:** `StorageService` (backend/src/modules/storage/storage.service.ts)
- **Storage:** MinIO (S3-compatible object storage)
- **Bucket:** `documents` (default)
- **File naming:** UUID-based (เช่น `abc123-def456.png`)
- **Database field:** `logoStoragePath` ใน table `foundations`

---

## Example: Complete Logo Management Flow

```bash
#!/bin/bash

FOUNDATION_ID="a831aa16-30f6-460b-b7c8-764146e902fb"
LOGO_FILE="logo.png"

echo "=== 1. สร้างมูลนิธิ ==="
RESPONSE=$(curl -s -X POST http://localhost:3001/foundations \
  -H "Content-Type: application/json" \
  -d '{
    "name": "มูลนิธิทดสอบ",
    "shortName": "ม.ท."
  }')

FOUNDATION_ID=$(echo $RESPONSE | jq -r '.id')
echo "Created Foundation ID: $FOUNDATION_ID"

echo ""
echo "=== 2. Upload โลโก้ ==="
curl -X POST http://localhost:3001/foundations/${FOUNDATION_ID}/logo \
  -F "file=@${LOGO_FILE}" | jq '{
    id: .id,
    name: .name,
    logoStoragePath: .logoStoragePath
  }'

echo ""
echo "=== 3. ดาวน์โหลดโลโก้ที่อัปโหลด ==="
curl http://localhost:3001/foundations/${FOUNDATION_ID}/logo \
  --output downloaded-logo.png

echo "Logo saved to: downloaded-logo.png"

echo ""
echo "=== 4. ตรวจสอบข้อมูลมูลนิธิ ==="
curl -s http://localhost:3001/foundations/${FOUNDATION_ID} | jq '{
  id: .id,
  name: .name,
  hasLogo: (.logoStoragePath != null)
}'
```

---

## 🔗 Related Documentation

- [API.md](./API.md) - Complete API documentation
- [STRUCTURE.md](./STRUCTURE.md) - Project structure
- Backend Service: `backend/src/modules/foundation/foundation.service.ts:719-778`
