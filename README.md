# PageMonitor

แดชบอร์ด Node.js สำหรับแอดมินเพจที่อยากดูโพสต์และคอมเมนต์จาก Facebook Page พร้อมตอบกลับได้ทันที โดยไม่ต้องเปิดหน้า Facebook เลย

## ฟีเจอร์หลัก
- แสดงโพสต์ล่าสุดของเพจ พร้อมรูป คำบรรยาย ลิ้งก์กลับไปที่ Facebook
- ดูรายการคอมเมนต์ ใครเป็นคนเขียน รูปโปรไฟล์ เวลาที่คอมเมนต์
- ตอบกลับคอมเมนต์ได้จากหน้าเว็บทันที (ผ่าน Graph API)
- อินเทอร์เฟซเดียว รองรับเดสก์ท็อปและมือถือ

## เตรียมความพร้อม
1. มี Facebook App ที่เปิดสิทธิ์ `pages_read_engagement`, `pages_manage_posts`, `pages_manage_metadata`, `pages_manage_engagement`
2. สร้าง **Page Access Token** ที่ไม่หมดอายุ (ผ่านระบบ User Token → Page Token)
3. จดค่าเหล่านี้ไว้
   - Page ID (ตัวเลข หรือชื่อเพจ)
   - Page Access Token

> แนะนำให้ทดสอบบนเพจทดสอบ (test page) ก่อน เพื่อหลีกเลี่ยงการตอบกลับผิดเพจ

## วิธีติดตั้งและใช้งาน
```bash
npm install
cp .env.example .env
# เติมค่าในไฟล์ .env
npm run dev  # โหมดพัฒนา พร้อม auto reload
# หรือ
npm start    # โหมด production
```

จากนั้นเปิด `http://localhost:3000` เพื่อใช้งานแดชบอร์ด

## ตัวแปรสภาพแวดล้อม
| ตัวแปร | คำอธิบาย |
| --- | --- |
| `FACEBOOK_PAGE_ID` | รหัสเพจหรือชื่อเพจ (เช่น `123456789` หรือ `mybrandth`) |
| `FACEBOOK_PAGE_ACCESS_TOKEN` | Page Access Token ที่มีสิทธิ์ตอบกลับโพสต์ |
| `FACEBOOK_GRAPH_VERSION` | (ไม่บังคับ) เวอร์ชัน Graph API ดีฟอลต์ `v19.0` |
| `PORT` | (ไม่บังคับ) พอร์ตของเว็บเซิร์ฟเวอร์ ดีฟอลต์ `3000` |

## สถาปัตยกรรมโดยย่อ
- `src/facebookClient.js` ห่อ Graph API เอาไว้ให้เรียกง่าย ๆ เช่น `getPagePosts`, `getPostComments`, `replyToComment`
- `src/server.js` ใช้ Express ให้บริการ API (`/api/posts`, `/api/posts/:id/comments`, `/api/comments/:id/replies`) และเสิร์ฟไฟล์หน้าเว็บในโฟลเดอร์ `public`
- `public/` มี `index.html`, `styles.css`, `app.js` สำหรับ UI ที่แสดงโพสต์/คอมเมนต์และส่งคำตอบกลับไปยัง backend

## ข้อควรทราบ
- แอประบบนี้ไม่เก็บข้อมูลไว้ถาวร ทุกครั้งที่เปิดจะยิงข้อมูลสดจาก Facebook
- การตอบกลับจะใช้สิทธิ์ของเพจโดยตรง ตรวจสอบข้อความก่อนส่งทุกครั้ง
- หาก Graph API limit หรือ token หมดอายุ ระบบจะแจ้งเตือนบนหน้าเว็บทันที

## การขยายต่อ
- เพิ่ม Webhook เพื่อรับแจ้งเตือนแบบเรียลไทม์แล้วรีเฟรช UI อัตโนมัติ
- เก็บโพสต์/คอมเมนต์ลงฐานข้อมูลเพื่อทำการค้นหาและติดแท็ก
- เพิ่มระบบมอบหมายงาน/สถานะการตอบกลับต่อคอมเมนต์
