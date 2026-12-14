# ParcelScope
แดชบอร์ดภาษาไทยสำหรับพัสดุจำลองภาคอีสาน รุ่น logistics-mock-1

![ภาพรวม](overview.png)

## เริ่มใช้งาน
ใช้ Node.js 24 ขึ้นไป (ทดสอบบน Windows ด้วย Node 26.15.0) เตรียมชุดข้อมูลเดิมทั้งโฟลเดอร์ใน practice-data/competition_round2_logistics โดยไฟล์ CSV ต้นฉบับ บันทึก และ CSV ที่ทำความสะอาดแล้วไม่ได้เก็บใน Git

```powershell
npm.cmd ci
npm.cmd run verify
npm.cmd run dev
```

เปิด http://localhost:3000 หลังติดตั้งแล้วใช้งานผ่านเซิร์ฟเวอร์ในเครื่องได้โดยไม่ต้องต่อบริการภายนอก

## ตรวจรุ่น Production
หยุด dev ก่อน แล้วรันทีละคำสั่ง

```powershell
npm.cmd run lint
npm.cmd run build
npm.cmd run check
npm.cmd start -- -p 3100 -H 127.0.0.1
```

เปิด http://127.0.0.1:3100 แล้วใช้ Terminal อีกหน้ารัน npm.cmd run browser บนเครื่องที่มี Microsoft Edge

## โครงสร้าง
- app/[[...path]]/page.tsx สร้างหน้าแบบ static ด้วย Next.js App Router ทั้ง /, /delivery, /insights, /explorer, /quality และ /verification
- app/dashboard.tsx และ state.tsx จัดการเมนูและตัวกรองร่วม การโหลดหน้าใหม่จะคืนค่าเริ่มต้น
- app/data.ts คำนวณและตรวจตัวเลขร่วมกับ verify.mjs
- app/charts.tsx ใช้ Recharts ส่วน app/reports.tsx ใช้ TanStack Table ในหน้าสำรวจ
- app/style.css ใช้ Tailwind CSS และ app/ui/button.tsx เป็นปุ่มตามรูปแบบ shadcn/ui ที่ปรับให้เข้ากับธีม
- DATA_FLOW.md อธิบายสูตรและ TEST_REPORT.md บันทึกผล

เมื่อนำขึ้นระบบภายหลังใช้ Next.js build มาตรฐานและ npm start สำหรับ Node container ให้รวมไฟล์ข้อมูลที่ใช้ตอน build เท่านั้น ห้ามคัดลอกโฟลเดอร์ข้อมูลลง public

## เตรียม Vercel
ใช้โฟลเดอร์ที่มี package.json เป็น Root Directory เลือก Next.js ใช้ npm ci และ npm run build ตาม package-lock.json ใช้ Output Directory เริ่มต้น ไม่ต้องใช้ API key หรือฐานข้อมูล เก็บ app/, next.config.mjs, postcss.config.mjs, tsconfig.json และไฟล์ข้อมูล 7 รายการตาม DATA_FLOW.md ไว้ตอน build

รัน npm.cmd run verify ในเครื่องที่มีชุดข้อมูลครบก่อนส่งงาน แยกจาก build ซึ่งไม่ต้องใช้ข้อมูลดิบ ตรวจ .gitignore ก่อนเพิ่มไฟล์เข้า Git และ .vercelignore สำหรับการส่งผ่าน CLI ทั้งสองไฟล์ไม่ลบสิ่งที่เคยถูกติดตามไว้

รอบ Final ใช้พอร์ต 3101 แทน 3100 หากต้องการทำซ้ำให้รัน npm.cmd start -- -p 3101 -H 127.0.0.1 และใน PowerShell อีกหน้าตั้ง $env:TEST_PORT='3101' ก่อน npm.cmd run browser
