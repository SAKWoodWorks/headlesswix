# SAK WoodWorks

เว็บไซต์ขายปลีกและขายส่งไม้สน ไม้สัก และวัสดุไม้สำหรับงานโครงการ พัฒนาด้วย **Astro, React และ Wix Headless** โดย Astro สร้างหน้าเว็บแบบ Static และ React เชื่อมระบบสมาชิก ตะกร้า และการสั่งซื้อกับ Wix

> โปรเจกต์นี้อยู่ระหว่างเตรียมย้ายเว็บไซต์ [www.sakwoodworks.com](https://www.sakwoodworks.com/) เว็บทดสอบบน Cloudflare Pages จะ deploy จาก `main` อัตโนมัติและตั้ง `noindex` โดเมนหลักยังใช้ Wix

## เริ่มพัฒนาบนเครื่อง

ใช้ Node.js 22.23.4 ขึ้นไป และ npm 9.6.5 ขึ้นไป

```bash
git clone https://github.com/SAKWoodWorks/headlesswix.git
cd headlesswix
npm ci --legacy-peer-deps
npm run dev
```

เปิด [localhost:4321](http://localhost:4321/) หรือพอร์ตที่ Terminal แสดง ใช้ `--legacy-peer-deps` เพราะแพ็กเกจ Wix บางตัวระบุ React เวอร์ชันที่ต่างจากโปรเจกต์

หน้าเว็บและแคตตาล็อกเปิดดูได้จากข้อมูลที่เก็บไว้ในโปรเจกต์ ฟีเจอร์ที่เรียก Wix โดยตรงต้องเชื่อมต่ออินเทอร์เน็ต

## จุดที่ใช้แก้ไขบ่อย

| ต้องการแก้ | ไฟล์ |
|---|---|
| ลำดับเนื้อหาหน้าแรก | [index.astro](src/pages/index.astro) |
| ภาพเคลื่อนไหว รถไฟ เรือ และจุดเลือกสินค้า | [prototype-source.html](src/home/prototype-source.html) |
| เมนูหลัก สมาชิก ตะกร้า และภาษา | [NavigationLinks](src/components/NavigationLinks.astro) · [HeaderActions](src/components/HeaderActions.astro) |
| ที่อยู่สาขา เบอร์โทร อีเมล และลิงก์ติดต่อ | [contact.ts](src/data/contact.ts) |
| ปุ่มติดต่อลอยและหน้าที่แสดงปุ่ม | [QuickContact](src/components/QuickContact.astro) · [SiteFooter](src/components/SiteFooter.astro) |
| แคตตาล็อกขายส่ง | [WholesaleCatalog](src/components/WholesaleCatalog.astro) |
| โปรโมชั่นและผลงานลูกค้า | [HomePromotions](src/components/HomePromotions.astro) · [CustomerProjects](src/components/CustomerProjects.astro) |
| คำแปลไทย อังกฤษ และรัสเซีย | [public/i18n](public/i18n/) |
| รูปภาพและ CSS | [public/story](public/story/) |
| SEO และการส่งต่อ URL เดิม | [site-metadata.mjs](scripts/site-metadata.mjs) · [seo-routes.mjs](scripts/seo-routes.mjs) |

## ข้อมูลจาก Wix

| ส่วนของเว็บ | วิธีอัปเดต |
|---|---|
| รายการสินค้าและรายละเอียด | ใช้ `products.json` และ `product-details.json` ใน [src/data](src/data/) เมื่อแก้สินค้าใน Wix ให้ดึงข้อมูลทั้งสองไฟล์ใหม่แล้ว Build |
| ราคาและสต็อกในส่วนสั่งซื้อ | ตรวจผ่าน Wix Stores เมื่อลูกค้าเปิดหน้าสินค้า |
| ราคาไม้สนขายส่ง | อ่านคอลเลกชัน `PineRetailEN` ตอน Build เมื่อมี `WIX_CMS_READ_KEY` หากไม่ได้ตั้งค่าจะใช้ `pine-retail-en.json` |
| ไม้สักและบทความ | ใช้ `teak-cms.json` และ `blog.json` ต้องอัปเดตไฟล์และ Build ใหม่ |
| โปรโมชั่น | อ่าน `HomepagePromotions` จาก Wix CMS เมื่อเปิดหน้าแรก หากไม่มีรายการที่ใช้งานอยู่ จะแสดงตัวอย่างเฉพาะบน localhost |

ดู [คู่มือจัดการโปรโมชั่น](PROMOTIONS.md) และ [รายละเอียดแหล่งข้อมูล](DEVELOPMENT.md) โดยแยกไซต์ข้อมูลที่ตั้งใน [src/wix/config.ts](src/wix/config.ts) ออกจากไซต์พัฒนาที่ระบุใน [wix.config.json](wix.config.json)

เก็บ `WIX_CMS_READ_KEY` ในตัวแปรสภาพแวดล้อมของเครื่องที่ Build หรือในระบบจัดการ Secrets ของ CI ห้ามใส่คีย์ลับในไฟล์ที่ Commit หรือในตัวแปรที่ขึ้นต้นด้วย `PUBLIC_`

## Build และตรวจสอบ

```bash
npm run build
node scripts/check-seo.mjs
npm run preview:seo
```

ผลลัพธ์อยู่ใน `dist/` เปิด URL ที่ Terminal แสดงเพื่อลองลิงก์เก่า เช่น `/post/6-meter-timber` คำสั่ง `preview:seo` จำลอง HTTP 301 ส่วน `npm run preview` ใช้ดูเว็บ Static ทั่วไป

ตรวจ [คู่มือ SEO](SEO.md) ก่อนเผยแพร่ โดยเฉพาะ URL เดิมที่ยังไม่มีหน้าทดแทน และการตั้งค่า Redirect บนโฮสต์จริง

## ทดสอบบน DigitalOcean Droplet

ใช้ Python 3 เพิ่มเติมสำหรับสร้างแพ็กเกจ

```bash
npm run package:droplet
```

คำสั่งนี้ Build เว็บ ตรวจ SEO และสร้าง `sak-stage.tar.gz` พร้อมไฟล์ SHA-256 ใน `.astro/droplet/` จากนั้นทำตาม [คู่มือ Ubuntu และ Nginx](DROPLET.md) เพื่อทดสอบผ่าน SSH ที่พอร์ต 18431 โดยแยกจากเว็บไซต์เดิมบนเครื่องเดียวกัน
