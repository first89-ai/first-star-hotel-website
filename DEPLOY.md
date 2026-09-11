# วิธีเปิดใช้งาน FIRST STAR HOTEL

## A. ต่อฐานข้อมูล
1. สร้าง Project ใน Supabase
2. SQL Editor → รัน `supabase_schema.sql`
3. Storage → สร้าง bucket `payment-qr` แบบ Public
4. Storage → สร้าง bucket `payment-slips` แบบ Private
5. ตั้ง Storage Policies ตามคำแนะนำใน SQL

## B. ใส่กุญแจเว็บไซต์
เปิด `config.js`
ใส่:
- SUPABASE_URL = Project URL
- SUPABASE_ANON_KEY = Publishable/anon key

ห้ามใส่ service_role key

## C. Admin
เวอร์ชันนี้มีหน้า Admin และฐานข้อมูลกลางแล้ว แต่ก่อนเปิดให้บุคคลทั่วไปใช้งาน ต้องทำ Supabase Authentication และจำกัดสิทธิ์ Admin จริง
ไม่ควรใช้ URL `/admin.html` เป็นระบบรักษาความปลอดภัยเพียงอย่างเดียว

## D. QR
Admin อัปโหลด QR ใหม่ → URL ล่าสุดถูกบันทึกใน payment_settings → หน้าชำระเงินของลูกค้าจะอ่าน QR ล่าสุด
ระบบไม่สร้าง/ดัดแปลง QR

## E. สลิป
ลูกค้าเลือกไฟล์ → ระบบอัปโหลดไป `payment-slips` เมื่อเชื่อม Supabase
Admin กด “ดูสลิป” → ระบบสร้าง signed URL ชั่วคราว

## F. สิ่งที่ต้องทำก่อนใช้งานรับเงินจริง
- Admin Authentication + role/claim
- Storage RLS ที่เข้มงวด
- ป้องกัน spam/bot และ rate limit
- Real-time inventory / room availability
- Transaction/locking กันการจองห้องซ้ำ
- ตรวจสอบราคาและยอดชำระจาก backend ไม่ใช่ browser
- Audit log สำหรับการเปลี่ยนสถานะ/ข้อมูลการเงิน
- Backup และ monitoring
- HTTPS และ domain
- ทดสอบมือถือ/LINE/หลายผู้ใช้พร้อมกัน

ระบบนี้ไม่ควรยืนยัน “ห้องว่าง” หรือ “ได้รับเงินแล้ว” จากข้อมูลฝั่ง browser เพียงอย่างเดียว