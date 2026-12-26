import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'iris_app_lang';
const AI_CACHE_KEY = 'iris_ai_en_cache_v1';
const AI_TRANSLATE_TEXTS_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/aiTranslateTexts';

// In-memory + localStorage cache for on-demand AI translations (shared across renders, 0ms on reload)
let aiTranslationCache = (() => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(AI_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
})();

function persistAiCache() {
  try {
    if (typeof window === 'undefined') return;
    const serialized = JSON.stringify(aiTranslationCache);
    if (serialized.length < 1_000_000) {
      window.localStorage.setItem(AI_CACHE_KEY, serialized);
    }
  } catch {
    // ignore quota errors
  }
}

const inflightTexts = new Set();
const failedTexts = new Set();

// 1) EXACT_MAP: Only translates when the ENTIRE trimmed text equals the key.
// Prevents short Thai words (like ปิด inside เปิด, เต็ม inside ดูเต็มใบ) from corrupting longer words.
const EXACT_MAP = new Map([
  ['ปิด', 'Close'],
  ['ว่าง', 'Available'],
  ['เต็ม', 'Full'],
  ['ฟรี', 'FREE'],
  ['เพิ่ม', 'Add'],
  ['ทั่วไป', 'Standard'],
  ['ปฏิทิน', 'Calendar'],
  ['แชร์', 'Share'],
  ['คัดลอก', 'Copy'],
  ['ลุ้นโชค', 'Lucky Draw'],
  ['ทั้งหมด', 'All'],
  ['บริการ', 'Service'],
  ['สินค้า', 'Products'],
  ['สาขา', 'Branch'],
  ['ยกเลิก', 'Cancel'],
  ['บันทึก', 'Save'],
  ['ยืนยัน', 'Confirm'],
  ['ถัดไป', 'Next'],
  ['ย้อนกลับ', 'Back'],
  ['แชท', 'Chat'],
  ['ตะกร้า', 'Cart'],
  ['คอร์ส', 'Courses'],
  ['แต้ม', 'Pts'],
  ['คู่มือ', 'Guide'],
  ['เปิดไพ่', 'Draw Card'],
  ['เปิดไพ่ ✨', 'Draw Card ✨'],
  ['สั่งเลย', 'Order Now'],
  ['เลือกดู', 'Explore'],
  ['เลือกโปร', 'Select Promo'],
  ['เลือกโปรแกรม', 'Choose Program'],
  ['เก็บคูปอง', 'Collect'],
  ['เก็บแล้ว', 'Collected'],
  ['ใช้โค้ด', 'Apply'],
  ['ดูทั้งหมด', 'View All'],
  ['ดูที่ผ่านมา', 'Past Bookings'],
  ['ประวัติวงเงิน', 'Credit History'],
  ['เพิ่มที่อยู่', 'Add Address'],
  ['บัตรสะสมยอด', 'Loyalty Card'],
  ['ดูบัตรสะสมยอด', 'View Loyalty Card'],
  ['ราคาพิเศษ', 'Special Price'],
  ['ถูกชัวร์', 'Best Price'],
  ['คลินิกโค้ดคุ้ม', 'Best Deals'],
  ['ร้านโค้ดคุ้ม', 'Best Value'],
  ['บทความ', 'Articles'],
  ['รีวิวหน้าใส', 'Skin Reviews'],
  ['โปรโมชั่น', 'Promotions'],
  ['ร้านค้า', 'Shop'],
  ['ช้อปปิ้ง', 'Shop'],
  ['จองคิว', 'Book'],
  ['คำสั่งซื้อ', 'Orders'],
  ['แลกรางวัล', 'Rewards'],
  ['โปรไฟล์', 'Profile'],
  ['จ่ายเงิน', 'Pay'],
  ['สิทธิพิเศษ', 'Privileges'],
  ['คอร์สของฉัน', 'My Courses'],
  ['คอร์สฉัน', 'Courses'],
  ['บัญชี/ยอดสะสม', 'Account'],
  ['อุปกรณ์อื่นๆ', 'Other Items'],
  ['วันที่', 'Date'],
  ['เวลา', 'Time'],
  ['น.', ''],
  ['เฉวง', 'Chaweng'],
  ['ละไม', 'Lamai'],
  ['หน้าทอน', 'Nathon'],
  ['วันนี้', 'Today'],
  ['พรุ่งนี้', 'Tomorrow'],
  ['วันหยุด', 'Closed'],
  ['ทำหน้า', 'Facial'],
  ['กดสิว', 'Acne Care'],
  ['ขัดผิว', 'Body Scrub'],
  ['นวดหน้า', 'Face Massage'],
  ['IPLรักแร้', 'Underarm IPL'],
  ['จี้ไฝ', 'Mole Removal'],
  ['ปรึกษา', 'Consult'],
  ['ใช้คอร์ส', 'Use Course'],
  ['ใช้คอส', 'Use Course'],
]);

// 2) PHRASE_MAP: Safe multi-word / specific phrases replaced longest-first inside text nodes.
const PHRASE_MAP = [
  // Branding, Header & Desktop Footer
  ['ศูนย์ความงามและจำหน่ายผลิตภัณฑ์ดูแลผิวสมุนไพรธรรมชาติ เกาะสมุย บริการสั่งซื้อออนไลน์และจองคิวทรีทเม้นต์อย่างเป็นทางการ', 'Natural Herbal Skincare & Beauty Center Koh Samui — Official Online Store & Treatment Booking'],
  ['ศูนย์ความงามไอริสเกาะสมุย (สาขาเฉวง)', 'IRIS Beauty Center Koh Samui (Chaweng)'],
  ['ศูนย์ความงามไอริสเกาะสมุย', 'IRIS Beauty Center Koh Samui'],
  ['IRIS Queen Nature • ร้านค้าออนไลน์ & จองคิวทรีทเม้นต์', 'IRIS Queen Nature • Online Shop & Treatment Booking'],
  ['1/51 หมู่6 ถ.ทวีราษฎร์ภักดี ต.บ่อผุด อ.เกาะสมุย จ.สุราษฎร์ธานี 84320', '1/51 Moo 6, Thaweerat Phakdee Rd., Bophut, Koh Samui, Surat Thani 84320'],
  ['ตั้งค่าการใช้งานแอพ IRIS', 'IRIS App Permissions Setup'],
  ['อนุญาตสิทธิ์ที่จำเป็นเพียงครั้งเดียว เพื่อให้คุณใช้งานการนำทาง แจ้งเตือนคิว และสแกนผิว AI ได้ครบทุกฟังก์ชันค่ะ', 'Allow permissions once to unlock store navigation, booking alerts, and AI skin analysis.'],
  ['การแจ้งเตือน (Push Notification)', 'Push Notifications'],
  ['รับแจ้งเตือนคิวนัดหมาย โปรโมชั่น และคูปองส่วนลดทันที', 'Get instant booking reminders, promos & coupons'],
  ['พิกัดตำแหน่ง (Location)', 'Location Services'],
  ['คำนวณระยะทางและนำทางมาร้าน IRIS เกาะสมุยได้แม่นยำ', 'Calculate distance & directions to IRIS Samui'],
  ['กล้องถ่ายรูป (Camera)', 'Camera Access'],
  ['ใช้สำหรับสแกนผิวด้วย AI และสแกน QR รับคูปอง', 'For AI skin analysis & QR coupon scanning'],
  ['อนุญาตทั้งหมด (แนะนำ)', 'Allow All (Recommended)'],
  ['เริ่มใช้งานแอพ IRIS เลย', 'Start Using IRIS App'],
  ['เปิดสิทธิ์', 'Allow'],
  ['เปิดแล้ว', 'Allowed'],
  ['ไว้ทีหลัง', 'Maybe Later'],
  ['เช็คระยะทางและเวลาเดินทางจากจุดที่คุณอยู่', 'Check distance & drive time from you'],
  ['เช็คระยะทางจากคุณ', 'Check distance from you'],
  ['เช็คระยะทาง', 'Check Distance'],
  ['อัปเดตตำแหน่ง', 'Update Location'],
  ['กำลังคำนวณระยะทางจากตำแหน่งคุณ...', 'Calculating distance from you...'],
  ['กำลังคำนวณระยะทางจากคุณ...', 'Calculating distance...'],
  ['ห่างจากคุณ ', 'Away from you: '],
  [' กม. • ~', ' km • ~'],
  [' ม. • ~', ' m • ~'],
  [' นาที', ' min'],
  ['เปิดบริการ 11:00 – 21:00 น. (ปิดทุกวันอังคาร)', 'Open 11:00 AM – 9:00 PM (Closed Tuesdays)'],
  ['เปิด 11:00–21:00 (ปิดวันอังคาร)', 'Open 11:00–21:00 (Closed Tue)'],
  ['เปิดบริการทุกวัน 10:00 – 20:00 น.', 'Open 11:00 AM – 9:00 PM (Closed Tuesdays)'],
  ['เขียนรีวิว 5 ดาวบน Google Maps', 'Write a 5-Star Google Maps Review'],
  ['ประทับใจบริการ? เขียนรีวิวให้เราบน Google Maps', 'Loved our service? Review us on Google Maps'],
  ['รีวิวเลย', 'Review Now'],
  ['เปิดบริการทุกวัน', 'Open Daily'],
  ['ข้อมูลการสั่งซื้อ & นโยบาย (DBD / PDPA)', 'Ordering Info & Policies (DBD / PDPA)'],
  ['เกี่ยวกับเรา • วิธีสั่งซื้อ • ช่องทางติดต่อ', 'About Us • How to Order • Contact'],
  ['เกี่ยวกับเรา & วิธีสั่งซื้อ', 'About & How to Order'],
  ['ข้อกำหนดและเงื่อนไขการใช้บริการ', 'Terms & Conditions of Service'],
  ['ข้อกำหนดและเงื่อนไข', 'Terms & Conditions'],
  ['นโยบายการจัดส่งและการคืนสินค้า', 'Shipping & Return Policy'],
  ['การจัดส่ง & คืนสินค้า', 'Shipping & Returns'],
  ['นโยบายการใช้คุกกี้', 'Cookie Policy'],
  ['คำชี้แจงผลิตภัณฑ์และบริการ', 'Product & Service Disclaimer'],
  ['นโยบายความเป็นส่วนตัว', 'Privacy Policy'],
  ['นโยบาย PDPA', 'PDPA Privacy'],
  ['ความน่าเชื่อถือ & ความปลอดภัย', 'Trust & Security'],
  ['พาณิชย์อิเล็กทรอนิกส์ (DBD Registered Ready)', 'Registered E-Commerce (DBD Ready)'],
  ['เข้ารหัสความปลอดภัย SSL/HTTPS 100%', '100% SSL/HTTPS Encrypted Security'],
  ['คุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. PDPA พ.ศ. 2562', 'Personal Data Protected under Thailand PDPA B.E. 2562'],
  ['สงวนลิขสิทธิ์', 'All Rights Reserved'],
  ['เวลาทำการ:', 'Hours:'],
  ['อีเมล (DPO):', 'Email (DPO):'],
  ['ที่อยู่:', 'Address:'],
  ['โทร:', 'Tel:'],

  // Auth / Login / Header Controls
  ['เข้าสู่ระบบ / สมาชิก', 'Sign In / Member'],
  ['เข้าสู่ระบบด้วยเบอร์โทร', 'Sign In with Phone'],
  ['เข้าสู่ระบบสมาชิก', 'Member Sign In'],
  ['สมัครสมาชิกใหม่', 'Register New Member'],
  ['เปลี่ยนเบอร์ / ออก', 'Switch / Logout'],
  ['กรอกเบอร์รับส่วนลด VIP', 'Enter phone for VIP perks'],
  ['สมาชิก Iris?', 'IRIS Member?'],
  ['ช้อปต่อแบบทั่วไป', 'Continue as Guest'],
  ['ส่งรหัส OTP', 'Send OTP'],
  ['รับรหัส OTP ยืนยันตัวตน', 'Send Verification OTP'],
  ['ยืนยันตัวตนสมาชิกด้วย OTP ก่อนจอง', 'Verify Member OTP Before Booking'],
  ['ลงทะเบียนประวัติลูกค้าก่อนจองคิว', 'Register Profile Before Booking'],
  ['หรือเข้าสู่ระบบด่วนด้วย', 'Or continue quickly with'],
  ['ดำเนินการต่อด้วย Google (Gmail)', 'Continue with Google (Gmail)'],
  ['กำลังเชื่อมต่อ Google...', 'Connecting to Google...'],
  ['ดำเนินการต่อด้วย Apple', 'Continue with Apple'],
  ['กำลังเชื่อมต่อ Apple...', 'Connecting to Apple...'],
  ['ช้อปและจองคิวได้ทันที • ยืนยันเบอร์โทรภายหลังเพื่อดูคอร์สเดิมของคุณ', 'Shop & book immediately • Verify phone later to view existing courses'],
  ['ยืนยันเบอร์โทรเพื่อดูคอร์สของคุณ', 'Verify Phone to View Your Courses'],
  ['เพื่อความปลอดภัยของข้อมูลส่วนตัวตามกฎหมาย PDPA กรุณายืนยันเบอร์โทรศัพท์ด้วยรหัส OTP 6 หลัก เพื่อเชื่อมต่อคอร์สคงเหลือ ประวัติการใช้บริการ และสิทธิ์สมาชิก VIP เดิมของคุณ', 'For your personal data security (PDPA), please verify your phone number with a 6-digit OTP to link your remaining courses, treatment history, and VIP status.'],
  ['ยืนยันเบอร์โทรด้วย OTP', 'Verify Phone via OTP'],
  ['คุณยังสามารถช้อปสินค้า จองคิวใหม่ เก็บคูปอง และดูไพ่ยิปซี AI ได้ตามปกติค่ะ', 'You can still shop, book new appointments, collect coupons, and try AI Tarot anytime.'],
  ['สวัสดีค่ะ, คุณ', 'Hello, '],
  ['👑 คุณ', '👑 '],
  ['แชทกับแอดมิน', 'Chat with Admin'],
  ['แชทกับร้าน', 'Chat with Us'],
  ['การแจ้งเตือน', 'Notifications'],

  // Navigation
  ['ร้านค้า & คอร์ส', 'Shop & Courses'],
  ['จองคิวทรีทเม้นต์', 'Book Treatment'],
  ['สิทธิพิเศษ & คูปอง', 'Privileges & Coupons'],
  ['บัญชี / VIP', 'Account / VIP'],
  ['บัญชี/ยอดสะสม', 'Account'],
  ['คอร์สของฉัน', 'My Courses'],
  ['ตะกร้าสินค้า', 'Shopping Cart'],

  // Home — AI Skin, Tarot, Hot Promo, Reviews/Articles, Active Courses
  ['สแกนใบหน้า รู้สภาพผิว 8 ด้าน + แนะนำแผนดูแล', 'Scan face for 8 skin metrics + personalized care plan'],
  ['เก็บประวัติ เทียบ Before/After ก่อน-หลังได้', 'Save history & compare Before/After progress'],
  ['วิเคราะห์ผิวด้วย AI', 'AI Skin Analysis'],
  ['เริ่มสแกนฟรี', 'Start Free Scan'],
  ['ประวัติผิวของฉัน', 'My Skin History'],
  ['ประวัติการสแกน', 'Scan History'],
  ['AI TAROT • ฟรีทุกวัน', 'AI TAROT • FREE Daily'],
  ['ไพ่ยิปซีเสริมออร่า IRIS AI', 'IRIS AI Aura Gypsy Tarot'],
  ['ดูไพ่ยิปซีเสริมออร่า IRIS', 'IRIS AI Aura Gypsy Tarot'],
  ['เปิดไพ่ประจำวัน 1 ใบ หรือถามเจาะลึก 3 ใบ พร้อมสีมงคล & เคล็ดลับผิวใส', 'Draw 1 daily card or 3-card deep reading with lucky colors & glow tips'],
  ['เปิดไพ่ประจำวัน 1 ใบ / ถามเจาะลึก 3 ใบ + แชร์ชวนเพื่อน', '1-card daily or 3-card reading + share with friends'],
  ['โปรแรงจำกัดเวลา', 'Limited-Time Hot Deal'],
  ['คอร์สโปรโมชั่นพิเศษสุดคุ้ม', 'Special Value Spa Course Promos'],
  ['คลิกเพื่อเลือกซื้อคอร์สโปรโมชั่น 1 แถม 1 และราคาพิเศษในร้านค้า', 'Tap to shop Buy-1-Get-1 courses & special prices in Shop'],
  ['รีวิวผิวหน้า', 'Facial Reviews'],
  ['รีวิวครีม', 'Skincare Reviews'],
  ['อ่านบทความ', 'Read Article'],
  ['ทีมผู้เชี่ยวชาญ ศูนย์ความงามไอริส', 'IRIS Beauty Specialist Team'],
  ['ทีมผู้เชี่ยวชาญ Iris Clinic', 'IRIS Clinic Specialist Team'],
  ['โครงสร้างผิวหน้า', 'Skin Structure'],
  ['สมุนไพรดูแลผิว', 'Herbal Skincare'],
  ['เกราะป้องกันผิว', 'Skin Barrier'],
  ['ผลิตภัณฑ์ไอริส', 'IRIS Products'],
  ['คอร์สที่ใช้งานได้', 'Active Courses'],
  ['ไม่มีคอร์สที่ใช้งานได้', 'No Active Courses'],
  ['ดูเหมือนว่าคุณจะใช้คอร์สครบหมดแล้ว', 'Looks like you have completed all your courses'],
  ['สอบถามโปรโมชั่นใหม่ๆ ได้ที่เคาน์เตอร์', 'Ask at the counter for our latest promotions'],
  ['ดูบัตรสะสมยอดสินค้า (หน้าบัตร / หลังบัตร)', 'View Product Loyalty Card (Front / Back)'],
  ['ดูบัตรสะสมยอด (หน้าบัตร / หลังบัตร)', 'View Loyalty Card (Front / Back)'],
  ['ดูบัตรสะสมยอด (ตารางสะสมยอดสินค้า)', 'View Product Loyalty Card'],
  ['รายครั้ง (', 'Single Session ('],

  // Shop — Sub-tabs, CRM Banner, Thaimart, Coupons, Products
  ['คอร์สแพ็กเกจ', 'Course Packages'],
  ['คอร์สรายครั้ง', 'Single Treatments'],
  ['ผิวหน้า (A-J)', 'Facials (A-J)'],
  ['เคลียร์สิว', 'Acne Clear'],
  ['ลงเครื่อง', 'Device Add-on'],
  ['รักษาสิว/ฝ้า', 'Acne & Melasma'],
  ['บำรุงฟื้นฟู', 'Skin Recovery'],
  ['IPL กำจัดขน', 'IPL Hair Removal'],
  ['สิทธิพิเศษ CRM • ถึง 31 ธ.ค. 69', 'CRM PRIVILEGES • Valid until 31 Dec 2026'],
  ['ชวนใช้ระบบจองคิว & สะสมแต้ม', 'Book Online & Earn Reward Points'],
  ['จองง่าย สะดวก ได้ส่วนลดทันที ไม่ต้องรอคิว', 'Easy booking, instant discounts, no waiting in line'],
  ['ซื้อคอร์สออนไลน์: ลดทันที 20%*', 'Online Courses: Instant 20% Off*'],
  ['Walk-in หน้าร้าน: ลด 10%*', 'Walk-in Counter: 10% Off*'],
  ['เก็บโค้ดลด 20% ซื้อคอร์ส', 'Claim 20% Course Voucher'],
  ['เก็บโค้ดจอง 10%', 'Claim 10% Booking Voucher'],
  ['ทุกบริการสะสมคะแนน แลกรับของรางวัล & คอร์สฟรี', 'Every visit earns points for rewards & FREE courses'],
  ['ดูคอร์สลด 20%', 'View 20% Off Courses'],
  ['ดูโปสเตอร์เต็ม', 'View Full Poster'],
  ['แตะดูเต็มใบ', 'Tap to Zoom'],
  ['ดูเต็มใบ', 'View Full'],
  ['ส่งฟรีทุกชิ้น', 'FREE Shipping Every Item'],
  ['สั่งซื้อผ่านไทยมาร์ท ส่งฟรีทุกราคา!', 'Order via Thaimart — FREE Shipping No Minimum!'],
  ['ช็อปปิ้งง่ายๆ ไม่มีขั้นต่ำ จัดส่งตรงถึงบ้านคุณ', 'Easy shopping, no minimum spend, delivered to your door'],
  ['ส่งฟรีเมื่อสั่งเกิน ฿300 • เก็บเงินปลายทางได้', 'Free Shipping over ฿300 • COD Available'],
  ['ของแท้ 100% ส่งตรงจากคลินิก • สะสมแต้ม & รับส่วนลดสมาชิก VIP ทันที', '100% Authentic • Earn Points & Instant VIP Discounts'],
  ['ส่งฟรีเมื่อเกิน ฿300', 'Free Shipping ฿300+'],
  ['COD เก็บปลายทางได้', 'COD Available'],
  ['เก็บปลายทาง ฟรี COD!', 'Cash on Delivery (Free COD!)'],
  ['เก็บเงินปลายทาง', 'Cash on Delivery (COD)'],
  ['ส่งฟรี COD', 'Free COD Shipping'],
  ['เก็บปลายทาง', 'COD'],
  ['ส่งฟรี', 'Free Shipping'],
  ['ขั้นต่ำ ฿', 'Min. ฿'],
  ['แสดงรายการทั้งหมดแล้ว', 'All items displayed'],
  ['รวม 10 โปรแกรม (A - J)', 'All 10 Programs (A - J)'],
  ['ยอดนิยมอันดับ 1', '#1 Bestseller'],
  ['โปรแกรมทรีทเม้นท์ผิวหน้า (Facial Treatment A-J)', 'Facial Treatment Program (A – J)'],
  ['เลือกโปรแกรม A-J • เลือก 1/5/10 ครั้ง • เริ่มต้นเพียง ฿399.-', 'Choose A–J • 1 / 5 / 10 Sessions • Starting ฿399'],
  ['โปรโมชั่นพิเศษ (แนะนำ)', 'Featured Promotions'],
  ['โปรโมชั่นพิเศษสุดคุ้ม', 'Special Value Promotions'],
  ['รับทันที', 'Get Instant'],
  ['โค้ดลด ', 'Code Off '],
  ['เก็บโค้ดส่วนลด', 'Collect Discount Coupons'],
  ['เลือกโค้ดส่วนลด / คูปอง CRM', 'Select Coupon / CRM Voucher'],
  ['กรอกโค้ดส่วนลด หรือ CRM20', 'Enter promo code or CRM20'],
  ['คูปองในกระเป๋าของคุณ', 'Your Saved Coupons'],
  ['เก็บ & ใช้', 'Claim & Use'],
  ['สินค้าทั้งหมด', 'All Products'],
  ['คอร์สบริการ', 'Spa Courses'],
  ['ค้นหาสินค้า...', 'Search products...'],
  ['เพิ่มลงตะกร้า', 'Add to Cart'],
  ['ซื้อเลย/ใช้โค้ด', 'Checkout / Apply Code'],
  ['ซื้อเลย', 'Buy Now'],
  ['ข้อมูลสินค้า', 'Product Specs'],
  ['รายละเอียดสินค้า', 'Description'],
  ['เลข อย.', 'Thai FDA No.'],
  ['แบรนด์', 'Brand'],
  ['ปริมาณสุทธิ', 'Net Volume'],
  ['ที่อยู่จัดส่งสินค้า', 'Shipping Address'],
  ['วางข้อความที่อยู่ด่วน (แยกช่องอัตโนมัติ)', 'Smart-Paste Address (Auto-Fill)'],
  ['ชื่อ-นามสกุลผู้รับ', 'Recipient Name'],
  ['เบอร์โทรศัพท์ผู้รับ', 'Phone Number'],
  ['บ้านเลขที่ / หมู่ / หมู่บ้าน / อาคาร / ซอย / ถนน', 'House No. / Street / Building'],
  ['ตำบล / แขวง', 'Sub-district'],
  ['อำเภอ / เขต', 'District'],
  ['จังหวัด', 'Province'],
  ['รหัสไปรษณีย์', 'Postal Code'],
  ['บันทึกที่อยู่จัดส่ง', 'Save Shipping Address'],
  ['หมายเหตุถึงร้านค้า (ถ้ามี)', 'Note to Store (Optional)'],
  ['เลือกวิธีชำระเงิน', 'Payment Method'],
  ['โอนผ่านธนาคาร', 'Bank Transfer'],
  ['เลือกแอปเพื่อเปิดธนาคาร', 'Choose Banking App'],
  ['ยอดรวมสินค้า', 'Subtotal'],
  ['ยอดชำระสุทธิ', 'Total Payment'],
  ['สั่งซื้อเลย', 'Place Order'],
  ['ค่าจัดส่ง', 'Shipping'],

  // Booking Page & Booking Modal
  ['เช็คตารางเวลาว่างแบบเรียลไทม์ และจองนัดหมายทันที', 'Check real-time availability & book your appointment instantly'],
  ['จองคิวบริการ / ตรวจดูคิวว่าง', 'Book Service / Check Live Slots'],
  ['จองคิว / ตรวจสอบคิวว่าง', 'Book / Check Availability'],
  ['เลือกซื้อคอร์สตามหมวดหมู่ (สิทธิพิเศษ CRM)', 'Shop Courses by Category (CRM Privileges)'],
  ['ทรีทเม้นท์ผิวหน้า', 'Facial Treatments'],
  ['10 โปรแกรม (A - J)', '10 Programs (A – J)'],
  ['นวดหน้าใส • ดูดสิว • RF • นาโนไวท์', 'Glow Massage • Extraction • RF • Nano White'],
  ['ขายดีประจำคลินิก', 'Clinic Bestseller'],
  ['เคลียร์สิว & สิวเสี้ยน', 'Acne & Blackhead Clear'],
  ['สูตรจบปัญหาสิว', 'Complete Acne Solution'],
  ['กดสิวทั่วหน้า • โอโซนร้อน • มาร์คคาเวียร์', 'Full Extraction • Warm Ozone • Caviar Mask'],
  ['ปรับจำนวนครั้งได้', 'Flexible Sessions'],
  ['ลงเครื่องรายครั้ง (Add-on)', 'Device Add-on Sessions'],
  ['เสริมการดูแลเฉพาะจุด', 'Targeted Skin Boosters'],
  ['สกินสครับ • โอโซน • ไครโอ • เมโสผลักยา', 'Skin Scrub • Ozone • Cryo • Meso Infusion'],
  ['ดูแลต่อเนื่อง 1 ปี', '1-Year Care Plan'],
  ['รักษาสิว & ฝ้ากระ', 'Acne & Melasma Care'],
  ['ฟื้นฟูผิวขั้นลึก', 'Deep Skin Restoration'],
  ['Active Skin • ปรับสภาพผิว • เซ็ตสิว/ฝ้าลึก', 'Active Skin • Rebalancing • Deep Acne/Melasma Set'],
  ['ไม่เจ็บ ปลอดภัย', 'Painless & Safe'],
  ['IPL เลเซอร์กำจัดขน', 'IPL Laser Hair Removal'],
  ['ผิวเนียนใสไร้ขน', 'Smooth Hair-Free Skin'],
  ['รักแร้ • หนวด • แขน • ขา เผยผิวเนียนใส', 'Underarm • Upper Lip • Arms • Legs'],
  ['ลดสูงสุด 50%', 'Up to 50% Off'],
  ['โปรโมชั่น 1 แถม 1 • สิทธิพิเศษสมาชิก CRM', 'Buy 1 Get 1 • CRM Member Exclusives'],
  ['เริ่มต้น ฿', 'From ฿'],
  [' / ครั้ง', ' / session'],
  ['ตั๋วนัดหมาย (E-Ticket)', 'Appointment E-Tickets'],
  ['ยกเลิกโดยลูกค้า', 'Cancelled by Customer'],
  ['หรือเลือกจากคอร์สที่มีอยู่', 'Or Choose from Your Existing Courses'],
  ['ไม่มีคอร์สคงเหลือให้จอง', 'No Remaining Courses to Book'],
  ['เลือกซื้อคอร์สใหม่เพื่อจองคิว', 'Shop New Courses to Book'],
  ['คลิกเพื่อดู E-Ticket / เลื่อนจอง / ยกเลิกคิว', 'Tap to View E-Ticket / Reschedule / Cancel'],
  ['แสดง E-Ticket นี้ให้พนักงานเมื่อมาถึงสาขา', 'Show this E-Ticket to staff upon arrival'],
  ['E-Ticket นัดหมาย', 'Appointment E-Ticket'],
  ['เลื่อนคิวนัดหมาย', 'Reschedule Appointment'],
  ['เลือกสาขาที่ต้องการจอง', 'Select Branch'],
  ['จำนวนผู้เข้ารับบริการ', 'Number of Guests'],
  ['จำนวนผู้รับบริการ', 'Number of Guests'],
  ['เลือกได้ 1 - 3 ท่าน', 'Up to 1 – 3 guests'],
  ['วันที่ต้องการจอง', 'Select Date'],
  ['บริการที่ต้องการ', 'Select Service'],
  ['เวลา (เลือกรอบเวลาที่ว่าง)', 'Time (Pick an available slot)'],
  ['เวลารวม:', 'Total duration:'],
  ['ยืนยันการจองคิว', 'Confirm Booking'],
  ['ยืนยันการจองแล้ว', 'Booking Confirmed'],
  ['หมายเลขการจอง', 'Booking ID'],
  ['เวลานัดหมาย', 'Appointment'],
  ['วัน-เวลา', 'Date & Time'],
  ['ต้องการยกเลิกคิวนี้ใช่หรือไม่?', 'Cancel this appointment?'],
  ['ยืนยันยกเลิกคิว', 'Confirm Cancel'],
  ['ไม่, กลับไป', 'No, Go Back'],
  ['ยกเลิกคิวแล้ว', 'Booking Cancelled'],
  ['ยกเลิกคิว', 'Cancel Booking'],
  ['เลื่อนคิว', 'Reschedule'],
  ['สาเหตุการยกเลิก', 'Cancellation Reason'],
  ['เปิดรับเพิ่ม', 'Extra Slot'],
  ['จองเพิ่มได้', 'Bookable'],
  ['สาขาเฉวง', 'Chaweng Branch'],
  ['1 ท่าน', '1 Guest'],
  ['2 ท่าน', '2 Guests'],
  ['3 ท่าน', '3 Guests'],
  ['เช่น ทำหน้า, กดสิว', 'e.g. Facial, Acne Care'],
  ['นาที', 'min'],
  ['ชม.', 'hr'],

  // Thai short months & weekdays
  ['ม.ค.', 'Jan'], ['ก.พ.', 'Feb'], ['มี.ค.', 'Mar'], ['เม.ย.', 'Apr'],
  ['พ.ค.', 'May'], ['มิ.ย.', 'Jun'], ['ก.ค.', 'Jul'], ['ส.ค.', 'Aug'],
  ['ก.ย.', 'Sep'], ['ต.ค.', 'Oct'], ['พ.ย.', 'Nov'], ['ธ.ค.', 'Dec'],
  ['จันทร์', 'Mon'], ['อังคาร', 'Tue'], ['พฤหัส', 'Thu'], ['อาทิตย์', 'Sun'],
  ['พุธ', 'Wed'], ['ศุกร์', 'Fri'], ['เสาร์', 'Sat'],

  // Privileges, Points & Rewards
  ['สิทธิพิเศษ & ของรางวัล', 'Privileges & Rewards'],
  ['คู่มือการสะสมแต้ม', 'Points Guide'],
  ['คะแนนสะสม (Iris Points)', 'Iris Points Balance'],
  ['สถานะสมาชิก', 'Membership Tier'],
  ['คะแนนหมดอายุ', 'Points Expiry'],
  ['ประวัติคะแนน', 'Points History'],
  ['แบนเนอร์โปรโมชั่น & สิทธิพิเศษ', 'Promotions & Privileges Banners'],
  ['ดูคู่มือสะสมแต้ม', 'View Points Guide'],
  ['คู่มือสมาชิก', 'Member Guide'],
  ['100 ฿ = 1 แต้ม', '฿100 = 1 Point'],
  ['สะสมคะแนนแลกรางวัล', 'Earn Points & Redeem'],
  ['แตะเพื่อดูรายละเอียดและวิธีแลกคูปอง / คอร์สฟรี', 'Tap for details on redeeming vouchers & FREE courses'],
  ['ทุก 100 บาท = 1 แต้ม • รับคะแนน 2 เท่าวันเลขเบิ้ล & ตลอดเดือนเกิด แตะเพื่ออ่านวิธีสะสมและแลกรับของรางวัล', 'Every ฿100 = 1 Pt • 2x points on double-digit days & birthday month. Tap for full guide.'],
  ['คูปองส่วนลดสำหรับคุณ', 'Discount Coupons for You'],
  ['สแกนรับคูปอง', 'Scan Coupon QR'],
  ['Gift Voucher ของฉัน (คิวอาร์โค้ด)', 'My Gift Vouchers (QR Code)'],
  ['ไม่มี Gift Voucher หรือ E-Coupon ในขณะนี้', 'No Gift Vouchers or E-Coupons right now'],
  ['ของรางวัลน่าแลก', 'Featured Rewards'],
  ['อัปเกรดระดับสมาชิก', 'Upgrade Membership Tier'],
  ['สะสมสินค้าอีก ฿', 'Spend ฿'],
  ['เพื่อเลื่อนเป็น VIP', 'more to reach VIP'],

  // Account, VIP, Referral, History & PDPA
  ['บัญชีสะสมยอด', 'Spending & VIP Account'],
  ['สะสมสินค้า (VIP)', 'Products Spent (VIP)'],
  ['สะสมคอร์ส', 'Courses Spent'],
  ['รวมทั้งหมด', 'Total Spent'],
  ['สิทธิ์สมาชิก VIP (เป้าหมายสะสมสินค้า ฿5,000)', 'VIP Membership Goal (฿5,000 Products)'],
  ['แตะเพื่อดูบัตรสะสมยอด', 'Tap to View Loyalty Card'],
  ['ขาดอีก ฿', 'Need ฿'],
  ['วงเงินเครดิตคงเหลือ', 'Credit Wallet Balance'],
  ['กระเป๋าเครดิตคงเหลือ', 'Credit Wallet Balance'],
  ['ชำระด้วยเครดิต', 'Pay with Credit'],
  ['เติมเครดิต', 'Top Up'],
  ['ยังไม่ได้บันทึกที่อยู่สำหรับจัดส่งสินค้า', 'No shipping address saved yet'],
  ['+ เพิ่มที่อยู่จัดส่งมาตรฐาน', '+ Add Default Shipping Address'],
  ['ประวัติคำสั่งซื้อ', 'Order History'],
  ['ดูรายการสั่งซื้อและการจัดส่งทั้งหมด', 'View all orders & parcel tracking'],
  ['คำสั่งซื้อของฉัน', 'My Orders'],
  ['ดูประวัติทั้งหมด', 'View All'],
  ['ที่ต้องชำระ', 'To Pay'],
  ['ที่ต้องจัดส่ง', 'To Ship'],
  ['ที่ต้องได้รับ', 'To Receive'],
  ['สำเร็จแล้ว', 'Completed'],
  ['ชวนเพื่อนรับรางวัล 2 ต่อ + โบนัสพิเศษ', 'Refer a Friend: 2-Tier Rewards + Bonus'],
  ['ชวนเพื่อนรับรางวัล', 'Refer a Friend & Earn'],
  ['แชร์ลิงก์ให้เพื่อนสมัครสมาชิก', 'Share your link with friends to sign up'],
  ['รับคูปองเข้ากระเป๋าทันทีอัตโนมัติ', 'Instant vouchers credited automatically'],
  ['ต่อที่ 1 • เพื่อนสมัคร', 'Tier 1 • Friend Signs Up'],
  ['ทั้งคุณและเพื่อนรับ ฿', 'Both receive ฿'],
  ['ต่อที่ 2 • เพื่อนซื้อครั้งแรก', 'Tier 2 • Friend First Purchase'],
  ['โบนัสเข้ากระเป๋าคุณเพิ่มอีก!', 'Extra bonus credited to you!'],
  ['แสดง QR Code ให้เพื่อนสแกน', 'Show QR Code for friend to scan'],
  ['โบนัสสะสมขั้นบันได', 'Milestone Bonus Rewards'],
  ['คูปองส่วนลดพิเศษ ฿300', 'Special ฿300 Coupon'],
  ['คูปองส่วนลด VIP ฿600', 'VIP ฿600 Coupon'],
  ['คูปองทรีทเม้นต์/ส่วนลด ฿1,500', '฿1,500 Treatment/Discount Coupon'],
  ['ประวัติการสะสมยอด', 'Spending History'],
  ['ไม่มีรายการในหมวดนี้', 'No records in this category'],
  ['ศูนย์ช่วยเหลือลูกค้า วิธีใช้งานแอป นโยบาย และติดต่อแอดมิน', 'Help Center — App Guide, Policies & Contact Admin'],
  ['ขอลบบัญชีและข้อมูลส่วนตัว ยกเลิกการเชื่อมต่อบัญชีตามสิทธิ์ PDPA', 'Request Account & Data Deletion (PDPA Rights)'],
  ['ติดต่อเรา', 'Contact Us'],
  ['ออกจากระบบ', 'Sign Out'],
];

// 3) Dynamic regex replacements for numbered Thai phrases
const REGEX_REPLACEMENTS = [
  [/ชวนแล้ว\s*(\d+)\s*คน/g, '$1 Invited'],
  [/ครบ\s*(\d+)\s*คน/g, '$1 Friends'],
  [/อ่าน\s*(\d+)\s*นาที/g, '$1 min read'],
  [/อ่าน\s*(\d+)\s*min/g, '$1 min read'],
  [/สินค้า\s*(\d+)\s*รายการ/g, 'Products ($1)'],
  [/คอร์ส\s*\((\d+)\)/g, 'Courses ($1)'],
  [/มี\s*(\d+)\s*โปรโมชั่น/g, '$1 Promos'],
  [/ลด\s*(\d+%)/g, '$1 Off'],
  [/\+(\d+)\s*แต้ม/g, '+$1 Pts'],
  [/อีก\s*(\d+)\s*วัน/g, 'In $1 days'],
  [/อีก\s*(\d+)\s*ชั่วโมง/g, 'In $1 hrs'],
];

const SORTED_PHRASES = [...PHRASE_MAP].sort((a, b) => b[0].length - a[0].length);
const THAI_REGEX = /[\u0E00-\u0E7F]/;

function translateText(text) {
  if (!text || !THAI_REGEX.test(text)) return text;
  const trimmed = text.trim();
  // 1) Check permanent AI cache first (exact trimmed match)
  if (aiTranslationCache[trimmed]) {
    return text.replace(trimmed, aiTranslationCache[trimmed]);
  }
  // 2) Check curated static exact map
  if (EXACT_MAP.has(trimmed)) {
    return text.replace(trimmed, EXACT_MAP.get(trimmed));
  }
  // 3) Apply curated static phrase & regex rules
  let out = text;
  for (let i = 0; i < SORTED_PHRASES.length; i++) {
    const [th, en] = SORTED_PHRASES[i];
    if (out.includes(th)) {
      out = out.split(th).join(en);
    }
  }
  for (let i = 0; i < REGEX_REPLACEMENTS.length; i++) {
    const [re, rep] = REGEX_REPLACEMENTS[i];
    out = out.replace(re, rep);
  }
  return out;
}

const originalTextMap = new WeakMap();
const originalAttrMap = new WeakMap();

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA']);

function shouldSkipElement(el) {
  if (!el) return true;
  if (SKIP_TAGS.has(el.tagName)) return true;
  if (el.closest && el.closest('[data-no-translate="true"]')) return true;
  return false;
}

function translateAttr(el, attrName, lang) {
  let map = originalAttrMap.get(el);
  if (!map) {
    map = {};
    originalAttrMap.set(el, map);
  }
  if (lang === 'en') {
    if (!(attrName in map)) {
      const val = el.getAttribute(attrName) || '';
      if (!THAI_REGEX.test(val)) return;
      map[attrName] = val;
    }
    const nextVal = translateText(map[attrName]);
    if (el.getAttribute(attrName) !== nextVal) {
      el.setAttribute(attrName, nextVal);
    }
  } else if (attrName in map) {
    if (el.getAttribute(attrName) !== map[attrName]) {
      el.setAttribute(attrName, map[attrName]);
    }
  }
}

function applyTranslationToTree(root, lang, missingCollector = null) {
  if (!root || typeof document === 'undefined') return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (shouldSkipElement(parent)) continue;

    if (lang === 'en') {
      const current = node.nodeValue || '';
      if (!originalTextMap.has(node)) {
        if (!THAI_REGEX.test(current)) continue;
        originalTextMap.set(node, current);
      }
      const orig = originalTextMap.get(node);
      const translated = translateText(orig);
      if (translated !== node.nodeValue) {
        node.nodeValue = translated;
      }
      // If Thai characters STILL remain after static rules, queue for on-demand AI translation
      if (missingCollector && THAI_REGEX.test(translated)) {
        const key = orig.trim();
        if (
          key.length > 0 &&
          key.length <= 600 &&
          !aiTranslationCache[key] &&
          !inflightTexts.has(key) &&
          !failedTexts.has(key)
        ) {
          missingCollector.add(key);
        }
      }
    } else if (originalTextMap.has(node)) {
      const orig = originalTextMap.get(node);
      if (node.nodeValue !== orig) {
        node.nodeValue = orig;
      }
    }
  }

  // Translate placeholders, titles, and aria-labels
  const attrEls = root.querySelectorAll
    ? root.querySelectorAll('[placeholder], [title], [aria-label]')
    : [];
  attrEls.forEach((el) => {
    if (shouldSkipElement(el)) return;
    if (el.hasAttribute('placeholder')) translateAttr(el, 'placeholder', lang);
    if (el.hasAttribute('title')) translateAttr(el, 'title', lang);
    if (el.hasAttribute('aria-label')) translateAttr(el, 'aria-label', lang);
  });
}

const LanguageContext = createContext({
  lang: 'th',
  isEn: false,
  setLang: () => {},
  toggleLang: () => {},
  t: (th, en) => th,
});

function detectInitialLang() {
  if (typeof window === 'undefined') return 'th';
  try {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    if (urlLang === 'en' || urlLang === 'th') {
      localStorage.setItem(STORAGE_KEY, urlLang);
      return urlLang;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'th') return saved;
  } catch {
    // ignore storage errors
  }
  return 'th';
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(detectInitialLang);

  const setLang = useCallback((next) => {
    const normalized = next === 'en' ? 'en' : 'th';
    setLangState(normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // ignore
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'th' ? 'en' : 'th');
  }, [lang, setLang]);

  const t = useCallback(
    (thText, enText) => {
      if (lang === 'en') return enText || translateText(thText);
      return thText;
    },
    [lang]
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = lang;

    const root = document.getElementById('root') || document.body;
    let scheduled = false;
    let aiDebounceTimer = null;
    let disposed = false;

    const flushMissingToAi = async (batch) => {
      if (disposed || !batch.length) return;
      const chunk = batch.slice(0, 40);
      chunk.forEach((t) => inflightTexts.add(t));
      try {
        const resp = await fetch(AI_TRANSLATE_TEXTS_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ texts: chunk }),
        });
        const data = await resp.json();
        if (data?.ok && data?.map && typeof data.map === 'object') {
          let updated = false;
          for (const [k, v] of Object.entries(data.map)) {
            if (v && typeof v === 'string') {
              aiTranslationCache[k] = v;
              updated = true;
            }
          }
          if (updated) {
            persistAiCache();
            if (!disposed) {
              applyTranslationToTree(root, 'en', null);
            }
          }
        }
        // Mark any untranslated items as failed for this session so we don't loop
        chunk.forEach((t) => {
          if (!aiTranslationCache[t]) failedTexts.add(t);
        });
      } catch (err) {
        console.warn('On-demand AI translate skipped:', err?.message || err);
      } finally {
        chunk.forEach((t) => inflightTexts.delete(t));
      }
    };

    const runTranslate = () => {
      scheduled = false;
      const missing = lang === 'en' ? new Set() : null;
      applyTranslationToTree(root, lang, missing);
      if (lang === 'en' && missing && missing.size > 0) {
        if (aiDebounceTimer) clearTimeout(aiDebounceTimer);
        const toSend = Array.from(missing);
        aiDebounceTimer = setTimeout(() => {
          flushMissingToAi(toSend);
        }, 350);
      }
    };

    runTranslate();

    if (lang !== 'en') return;

    const observer = new MutationObserver(() => {
      if (!scheduled) {
        scheduled = true;
        window.requestAnimationFrame(runTranslate);
      }
    });
    observer.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      disposed = true;
      if (aiDebounceTimer) clearTimeout(aiDebounceTimer);
      observer.disconnect();
    };
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, isEn: lang === 'en', setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageToggle({ compact = false, className = '' }) {
  const { lang, setLang } = useLanguage();
  return (
    <div
      data-no-translate="true"
      className={`inline-flex items-center rounded-full bg-white/15 border border-amber-300/40 p-0.5 select-none ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang('th')}
        className={`${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'} rounded-full font-black transition-all cursor-pointer ${
          lang === 'th'
            ? 'bg-amber-400 text-[#090e2c] shadow-xs'
            : 'text-slate-200 hover:text-white'
        }`}
      >
        TH
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`${compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'} rounded-full font-black transition-all cursor-pointer ${
          lang === 'en'
            ? 'bg-amber-400 text-[#090e2c] shadow-xs'
            : 'text-slate-200 hover:text-white'
        }`}
      >
        EN
      </button>
    </div>
  );
}
