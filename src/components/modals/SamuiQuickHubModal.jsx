import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Ship,
  Waves,
  PhoneCall,
  MapPin,
  ExternalLink,
  Clock,
  RefreshCw,
  ArrowLeftRight,
  AlertTriangle,
  Sparkles,
  Loader2,
  Plane,
  Car,
  Zap,
  Store,
  Sunrise,
  Sunset,
  Building2,
  Bus,
} from 'lucide-react';

const MARINE_API_URL =
  'https://marine-api.open-meteo.com/v1/marine?latitude=9.5357&longitude=100.0417&hourly=wave_height,wave_period,sea_level_height_msl&current=wave_height,wave_period,sea_level_height_msl&timezone=Asia%2FBangkok&forecast_days=2';

const SUN_API_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=9.5357&longitude=100.0417&daily=sunrise,sunset&timezone=Asia%2FBangkok&forecast_days=2';

const FERRY_OPERATORS = [
  {
    id: 'seatran',
    name: 'Seatran Ferry (ซีทรานเฟอร์รี่)',
    shortCode: 'ST',
    logo: 'https://www.google.com/s2/favicons?domain=seatranferry.com&sz=128',
    pierMapUrl: 'https://www.google.com/maps/search/?api=1&query=Seatran+Ferry+Pier+Nathon+Koh+Samui',
    badge: 'ท่าเรือหน้าทอน ↔ ดอนสัก',
    duration: 'ประมาณ 1 ชม. 30 นาที',
    fares: ['👤 คน ~210–230 ฿', '🚗 รถ 4 ล้อ ~670–730 ฿', '🛵 มอเตอร์ไซค์ ~270–300 ฿'],
    phone: '1381',
    phoneDisplay: '1381',
    website: 'https://www.seatranferry.com',
    accent: 'from-sky-500 to-blue-600',
    pillBg: 'bg-sky-50 text-sky-700 border-sky-200',
    fromSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    toSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
  },
  {
    id: 'raja',
    name: 'Raja Ferry (ราชาเฟอร์รี่)',
    shortCode: 'RJ',
    logo: 'https://www.google.com/s2/favicons?domain=rajaferryport.com&sz=128',
    pierMapUrl: 'https://www.google.com/maps/search/?api=1&query=Raja+Ferry+Pier+Lipa+Noi+Koh+Samui',
    badge: 'ท่าเรือลิปะน้อย ↔ ดอนสัก',
    duration: 'ประมาณ 1 ชม. 30 นาที',
    fares: ['👤 คน ~200–220 ฿', '🚗 รถ 4 ล้อ ~640–700 ฿', '🛵 มอเตอร์ไซค์ ~250–290 ฿'],
    phone: '022768211',
    phoneDisplay: '02-276-8211',
    website: 'https://www.rajaferryport.com',
    accent: 'from-amber-500 to-orange-500',
    pillBg: 'bg-amber-50 text-amber-700 border-amber-200',
    fromSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
    toSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
  },
  {
    id: 'seaway',
    name: 'Samui Seaway (ซีเวย์ เฟอร์รี่)',
    shortCode: 'SW',
    logo: 'https://www.google.com/s2/favicons?domain=samuiseaway.com&sz=128',
    pierMapUrl: 'https://www.google.com/maps/search/?api=1&query=Nathon+Pier+Koh+Samui',
    badge: 'ท่าเรือสะพานกลาง หน้าทอน ↔ แหลมทวด (ดอนสัก)',
    duration: 'ประมาณ 1 ชม. 30 นาที • เรือแอร์ทั้งลำ (คน & รถยนต์)',
    fares: ['👤 คน ~200–230 ฿', '🚗 รถ 4 ล้อ ~650–700 ฿', '🛵 มอเตอร์ไซค์ ~260–300 ฿'],
    phone: '0858170036',
    phoneDisplay: '085-817-0036',
    website: 'https://www.samuiseaway.com',
    accent: 'from-indigo-500 to-cyan-500',
    pillBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    fromSamui: ['05:00', '07:00', '09:00', '11:00', '13:00', '15:00', '17:00'],
    toSamui: ['05:00', '07:00', '09:00', '11:00', '13:00', '15:00', '17:00'],
    scheduleNote: 'Line: @samuiseaway • รอบเรือและราคาอาจปรับตามช่วงเวลา แนะนำกดเช็กสด',
  },
  {
    id: 'lahkprayah',
    name: 'เรือหลักพระยา / หลักสมุทร (Lahkprayah)',
    shortCode: 'LP',
    logo: 'https://www.google.com/s2/favicons?domain=lahkprayahferry.com&sz=128',
    pierMapUrl: 'https://www.google.com/maps/search/?api=1&query=Nathon+Pier+Koh+Samui',
    badge: 'ท่าเรือหน้าทอน ↔ ดอนสัก / เกาะพะงัน',
    duration: 'ดอนสัก–สมุย 45–50 นาที • เรือเร็วบรรทุกรถยนต์ & EV',
    fares: ['👤 ผู้โดยสารเริ่มต้น ~450 ฿', '🚗 รถยนต์/EV เช็กตามขนาดรถบนเว็บ'],
    phone: '0898730008',
    phoneDisplay: '089-873-0008',
    website: 'https://lahkprayahferry.com',
    accent: 'from-violet-500 to-fuchsia-500',
    pillBg: 'bg-violet-50 text-violet-700 border-violet-200',
    fromSamui: ['08:00', '11:00', '14:00', '17:00'],
    toSamui: ['07:00', '10:00', '13:00', '16:00'],
    scheduleNote: 'เรือคาตามารันความเร็วสูงในเครือลมพระยา • กดเช็กสด/จองตั๋วได้ทันที',
  },
  {
    id: 'lomprayah',
    name: 'Lomprayah (ลมพระยา เรือเร็ว)',
    shortCode: 'LM',
    logo: 'https://www.google.com/s2/favicons?domain=lomprayah.com&sz=128',
    pierMapUrl: 'https://www.google.com/maps/search/?api=1&query=Lomprayah+Pralarn+Pier+Koh+Samui',
    badge: 'หน้าทอน / พระลาน ↔ พะงัน / เกาะเต่า / ชุมพร',
    duration: 'พะงัน 30 นาที • เกาะเต่า 1.45 ชม.',
    fares: ['👤 พะงัน ~350–400 ฿', '👤 เกาะเต่า ~700–750 ฿', '👤 ชุมพร ~1,100–1,200 ฿'],
    phone: '077427765',
    phoneDisplay: '077-427-765',
    website: 'https://www.lomprayah.com',
    accent: 'from-teal-500 to-emerald-600',
    pillBg: 'bg-teal-50 text-teal-700 border-teal-200',
    fromSamui: ['08:00', '11:15', '12:30', '16:30'],
    toSamui: ['07:00', '11:00', '13:00', '16:20'],
  },
];

const SAMUI_BEACH_SPOTS = [
  { name: 'หาดซิลเวอร์บีช (Crystal Bay)', zone: 'ละไม-เฉวงน้อย', bestTime: 'น้ำใสแจ๋วช่วงเช้า 08:00–11:00', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Crystal+Bay+Silver+Beach+Koh+Samui' },
  { name: 'หาดลิปะน้อย (จุดชมพระอาทิตย์ตก)', zone: 'ฝั่งตะวันตก', bestTime: 'ชมพระอาทิตย์ตกสวยที่สุด 17:30–18:30', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Lipa+Noi+Beach+Koh+Samui' },
  { name: 'หินตา หินยาย (จุดชมวิวทะเล)', zone: 'ละไม', bestTime: 'เช็กอินทะเล-ของฝากกาละแมสมุย', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Hin+Ta+Hin+Yai+Koh+Samui' },
  { name: 'วัดพระใหญ่เกาะฟาน (Big Buddha)', zone: 'บางรักษ์', bestTime: 'ไหว้พระขอพร ใกล้สนามบิน & บ่อผุด', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Big+Buddha+Temple+Koh+Samui' },
  { name: 'หาดเชิงมน (สงบ น้ำตื้น)', zone: 'เชิงมน', bestTime: 'เหมาะพาครอบครัวเล่นน้ำ พักผ่อน', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Choeng+Mon+Beach+Koh+Samui' },
];

const TRAFFIC_ZONES = [
  { label: 'หาดเฉวง / เซ็นทรัล', url: 'https://www.google.com/maps/@9.5326,100.0604,15z/data=!5m1!1e1' },
  { label: 'บ่อผุด / ฟิชเชอร์แมน', url: 'https://www.google.com/maps/@9.5588,100.0322,15z/data=!5m1!1e1' },
  { label: 'หาดละไม', url: 'https://www.google.com/maps/@9.4648,100.0434,15z/data=!5m1!1e1' },
  { label: 'ตลาดแม่น้ำ', url: 'https://www.google.com/maps/@9.5724,99.9927,15z/data=!5m1!1e1' },
  { label: 'ท่าเรือหน้าทอน', url: 'https://www.google.com/maps/@9.5359,99.9351,15z/data=!5m1!1e1' },
  { label: 'ท่าเรือลิปะน้อย', url: 'https://www.google.com/maps/@9.4832,99.9315,15z/data=!5m1!1e1' },
];

const VAN_AND_BUS_SERVICES = [
  {
    id: 'chaweng_nathon_van',
    name: '🚐 คิวรถตู้ เฉวง ↔ หน้าทอน (บนเกาะสมุย)',
    badge: 'ท่าเรือหน้าทอน ↔ แม่น้ำ ↔ บ่อผุด ↔ สนามบิน ↔ พรุเฉวง/เซ็นทรัล',
    desc: 'รถตู้แอร์ประจำทางรับ-ส่งตามรอบเรือเฟอร์รี่ สะดวกต่อรถเข้าเฉวงหรือมาร้านไอริส สมุย',
    fares: ['👤 ร่วมโดยสาร ~150–200 ฿/คน', '🚐 เหมาคัน ~400–600 ฿'],
    phone: '077424100',
    phoneDisplay: 'สหกรณ์รถสมุย 077-424-100',
    altPhone: '0806939079',
    altPhoneDisplay: 'คิวรถตู้ 080-693-9079',
    website: 'https://www.google.com/maps/search/?api=1&query=Nathon+Pier+Koh+Samui',
    websiteLabel: 'ดูจุดขึ้นรถ ท่าเรือหน้าทอน',
    accent: 'from-rose-500 to-pink-500',
  },
  {
    id: 'phantip',
    name: 'พันทิพย์ 1970 (รถตู้/รถบัส + เรือ)',
    badge: 'สมุย ↔ สนามบินสุราษฎร์ฯ / รถไฟพุนพิน / ภูเก็ต / กระบี่',
    desc: 'รถตู้และรถบัสเชื่อมต่อท่าเรือดอนสักทุกไฟลท์บินและขบวนรถไฟ',
    fares: ['👤 สนามบินสุราษฎร์ฯ ~450–550 ฿', '👤 รถไฟพุนพิน ~400–500 ฿'],
    phone: '077421221',
    phoneDisplay: 'สมุย 077-421-221',
    altPhone: '077272230',
    altPhoneDisplay: 'สุราษฎร์ฯ 077-272-230',
    website: 'https://www.phantiptravel.com',
    accent: 'from-orange-500 to-amber-500',
  },
  {
    id: 'sombattour',
    name: 'สมบัติทัวร์ (รถทัวร์ กรุงเทพฯ ↔ สมุย)',
    badge: 'บขส.เกาะสมุย (หน้าทอน) ↔ สายใต้ใหม่ / หมอชิต 2',
    desc: 'รถปรับอากาศ VIP ข้ามเรือเฟอร์รี่ตรงถึงสถานีขนส่งเกาะสมุย',
    fares: ['👤 รถ VIP ~850–1,100 ฿ (รวมค่าเรือ)'],
    phone: '077420792',
    phoneDisplay: 'สถานีสมุย 077-420-792',
    altPhone: '1215',
    altPhoneDisplay: 'Call Center 1215',
    website: 'https://www.sombattour.com',
    accent: 'from-amber-500 to-yellow-500',
  },
  {
    id: 'bks999',
    name: 'บขส. 999 (รถทัวร์ กรุงเทพฯ ↔ สมุย)',
    badge: 'บขส.เกาะสมุย (หน้าทอน) ↔ สายใต้ใหม่ / หมอชิต 2',
    desc: 'รถโดยสารประจำทาง บขส. ออกทุกวัน เช็กรอบและจองตั๋วออนไลน์ได้',
    fares: ['👤 รถทัวร์ บขส. ~750–980 ฿ (รวมค่าเรือ)'],
    phone: '1490',
    phoneDisplay: 'โทร บขส. 1490',
    website: 'https://tcl99web.transport.co.th',
    accent: 'from-sky-500 to-indigo-500',
  },
  {
    id: 'interprovince_van',
    name: 'คิวรถตู้ข้ามจังหวัด (หาดใหญ่ / ภูเก็ต / กระบี่ / นครศรีฯ)',
    badge: 'ตั๋วร่วม เรือเฟอร์รี่ + รถตู้/มินิบัสเชื่อมฝั่ง',
    desc: 'เช็กตารางเวลาและเปรียบเทียบคิวรถตู้ทุกเจ้าจากเกาะสมุยไปภาคใต้',
    fares: ['👤 กระบี่ ~550–750 ฿', '👤 ภูเก็ต ~650–900 ฿', '👤 หาดใหญ่ ~600–800 ฿'],
    phone: '074255333',
    phoneDisplay: 'คิวรถตู้หาดใหญ่ 074-255-333',
    website: 'https://12go.asia/th/travel/koh-samui',
    accent: 'from-emerald-500 to-teal-500',
  },
];

// days: 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
const WALKING_STREETS = [
  {
    id: 'bophut',
    name: 'ถนนคนเดินบ่อผุด (Fisherman’s Village)',
    days: [1, 3, 5],
    dayLabel: 'จันทร์ • พุธ • ศุกร์ (ศุกร์ใหญ่สุด)',
    time: '17:00 – 22:30 น.',
    desc: 'ของกิน เสื้อผ้า บาร์ริมทะเล บรรยากาศดีมาก',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Fishermans+Village+Bophut+Koh+Samui',
  },
  {
    id: 'maenam',
    name: 'ถนนคนเดินแม่น้ำ (Maenam Walking Street)',
    days: [4],
    dayLabel: 'ทุกวันพฤหัสบดี',
    time: '17:00 – 22:00 น.',
    desc: 'สตรีทฟู้ดราคาคนท้องถิ่น เดินชิลไม่แออัด',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Maenam+Walking+Street+Koh+Samui',
  },
  {
    id: 'nathon',
    name: 'ถนนคนเดินหน้าทอน (Nathon Night Market)',
    days: [6],
    dayLabel: 'ทุกวันเสาร์',
    time: '17:00 – 22:00 น.',
    desc: 'อาหารพื้นบ้าน ของกินริมทะเล ดูพระอาทิตย์ตก',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Nathon+Night+Food+Market+Koh+Samui',
  },
  {
    id: 'lamai',
    name: 'ถนนคนเดินละไม (Lamai Walking Street)',
    days: [0],
    dayLabel: 'ทุกวันอาทิตย์',
    time: '17:00 – 22:30 น.',
    desc: 'ตลาดใหญ่ฝั่งละไม อาหารทะเล เสื้อผ้า ของฝาก',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Lamai+Sunday+Night+Market+Koh+Samui',
  },
  {
    id: 'chaweng',
    name: 'ตลาดกลางคืนเฉวง & เซ็นทรัลสมุย',
    days: [0, 1, 2, 3, 4, 5, 6],
    dayLabel: 'เปิดทุกวัน',
    time: '17:00 – 23:00 น.',
    desc: 'ฟู้ดคอร์ทกลางแจ้ง ใกล้ศูนย์ความงามไอริส สมุย',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chaweng+Night+Market+Koh+Samui',
  },
];

const EV_AND_GAS_STATIONS = [
  {
    name: 'เซ็นทรัลสมุย (Central Samui EV)',
    type: 'ev',
    zone: 'เฉวง',
    desc: 'จุดชาร์จ EV หลายหัวชาร์จ + ที่จอดรถในร่ม',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Central+Samui+EV+Charging',
  },
  {
    name: 'ปตท. เฉวง (EV Station PluZ + น้ำมัน)',
    type: 'both',
    zone: 'เฉวง',
    desc: 'Fast Charge DC + ปั๊มน้ำมัน 24 ชม. & 7-Eleven',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=PTT+Station+Chaweng+Koh+Samui',
  },
  {
    name: 'ปตท. บ่อผุด (EV Station PluZ + น้ำมัน)',
    type: 'both',
    zone: 'บ่อผุด',
    desc: 'Fast Charge + ปั๊มน้ำมัน 24 ชม. ถนนรอบเกาะ',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=PTT+Station+Bophut+Koh+Samui',
  },
  {
    name: 'โลตัส เกาะสมุย (บ่อผุด EV Charger)',
    type: 'ev',
    zone: 'บ่อผุด',
    desc: 'จุดชาร์จ EV ลานจอดรถโลตัสสมุย',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Lotus+Koh+Samui+EV+Charging',
  },
  {
    name: 'ปตท. ละไม (EV Station PluZ + น้ำมัน)',
    type: 'both',
    zone: 'ละไม',
    desc: 'Fast Charge + ปั๊มน้ำมัน 24 ชม. โซนหาดละไม',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=PTT+Station+Lamai+Koh+Samui',
  },
  {
    name: 'ปตท. แม่น้ำ (EV Station PluZ + น้ำมัน)',
    type: 'both',
    zone: 'แม่น้ำ',
    desc: 'ชาร์จไว + ปั๊มน้ำมัน 24 ชม. โซนแม่น้ำ',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=PTT+Station+Maenam+Koh+Samui',
  },
  {
    name: 'ปตท. หน้าทอน / PEA VOLTA สมุย',
    type: 'both',
    zone: 'หน้าทอน',
    desc: 'ใกล้ท่าเรือซีทราน สะดวกเติมไฟก่อนขึ้นเรือ',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=PEA+VOLTA+Koh+Samui',
  },
];

const EMERGENCY_CONTACTS = [
  { name: 'เหตุด่วนเหตุร้าย (ตำรวจ)', phone: '191', sub: 'แจ้งเหตุ 24 ชม.', icon: '🚓', urgent: true },
  { name: 'เจ็บป่วยฉุกเฉิน / รถพยาบาล', phone: '1669', sub: 'กู้ชีพฉุกเฉิน 24 ชม.', icon: '🚑', urgent: true },
  { name: 'ตำรวจท่องเที่ยวเกาะสมุย', phone: '1155', sub: 'ช่วยเหลือ 24 ชม.', icon: '👮', urgent: false },
  { name: 'การไฟฟ้าส่วนภูมิภาค (PEA)', phone: '1129', sub: 'แจ้งไฟดับ 24 ชม.', icon: '⚡', urgent: false },
];

const LOCAL_AGENCIES = [
  {
    name: 'กู้ภัยกุศลสงเคราะห์เกาะสมุย',
    phone: '077421444',
    phoneDisplay: '077-421-444',
    sub: 'ช่วยเหลืออุบัติเหตุ/จับสัตว์มีพิษ 24 ชม.',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Samui+Rescue+Foundation',
    icon: '🚨',
  },
  {
    name: 'การประปาส่วนภูมิภาคสมุย (PWA)',
    phone: '1662',
    phoneDisplay: '1662 / 077-420-027',
    sub: 'แจ้งน้ำไม่ไหล / ท่อแตกบนเกาะสมุย',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Provincial+Waterworks+Authority+Koh+Samui',
    icon: '💧',
  },
  {
    name: 'เทศบาลนครเกาะสมุย',
    phone: '077421421',
    phoneDisplay: '077-421-421',
    sub: 'แจ้งเหตุน้ำท่วมขัง / ดับเพลิง / งานเทศบาล',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Koh+Samui+Municipality',
    icon: '🏛️',
  },
  {
    name: 'ตม.เกาะสมุย (Samui Immigration)',
    phone: '077423440',
    phoneDisplay: '077-423-440',
    sub: 'ต่อวีซ่า / รายงานตัว 90 วัน (หน้าทอน)',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Samui+Immigration+Office',
    icon: '🛂',
  },
];

const SAMUI_PLACES = [
  {
    name: 'โรงพยาบาลเกาะสมุย (หน้าทอน)',
    phone: '077913200',
    phoneDisplay: '077-913-200',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Koh+Samui+Hospital',
    icon: '🏥',
  },
  {
    name: 'โรงพยาบาลกรุงเทพสมุย (เฉวง)',
    phone: '077429500',
    phoneDisplay: '077-429-500',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bangkok+Hospital+Samui',
    icon: '🏥',
  },
  {
    name: 'รพ.ไทยอินเตอร์เนชั่นแนล สมุย',
    phone: '077245721',
    phoneDisplay: '077-245-721',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Thai+International+Hospital+Samui',
    icon: '🏥',
  },
  {
    name: 'สนามบินนานาชาติสมุย (USM)',
    phone: '077428500',
    phoneDisplay: '077-428-500',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Samui+International+Airport',
    icon: '✈️',
  },
];

function getNextDeparture(times) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (const t of times) {
    const [h, m] = t.split(':').map(Number);
    const depMin = h * 60 + m;
    if (depMin > nowMin) {
      const diff = depMin - nowMin;
      const hrs = Math.floor(diff / 60);
      const mins = diff % 60;
      return {
        time: t,
        tomorrow: false,
        countdown: hrs > 0 ? `อีก ${hrs} ชม. ${mins} นาที` : `อีก ${mins} นาที`,
      };
    }
  }
  return { time: times[0], tomorrow: true, countdown: 'พรุ่งนี้รอบแรก' };
}

function getWaveBadge(waveHeight) {
  if (waveHeight == null) return { label: 'กำลังโหลด...', cls: 'bg-slate-100 text-slate-600' };
  if (waveHeight < 0.6) {
    return { label: 'ทะเลเรียบ เหมาะวิ่งหาด & เล่นน้ำ', cls: 'bg-emerald-100 text-emerald-700' };
  }
  if (waveHeight < 1.25) {
    return { label: 'คลื่นเล็กน้อย-ปานกลาง เดินเรือปกติ', cls: 'bg-sky-100 text-sky-700' };
  }
  return { label: 'คลื่นลมค่อนข้างแรง ควรเช็กรอบเรือ', cls: 'bg-amber-100 text-amber-800' };
}

function formatClock(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return '-';
  const idx = isoStr.indexOf('T');
  return idx >= 0 ? isoStr.slice(idx + 1, idx + 6) : isoStr;
}

export default function SamuiQuickHubModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('travel'); // 'travel' | 'tide' | 'lifestyle' | 'emergency'
  const [travelSubTab, setTravelSubTab] = useState('ferry'); // 'ferry' | 'van' | 'flight'
  const [direction, setDirection] = useState('fromSamui');
  const [stationFilter, setStationFilter] = useState('all'); // 'all' | 'ev' | 'gas'
  const [fxRates, setFxRates] = useState(null);
  const [fxAmount, setFxAmount] = useState('1000');
  const [fxCurrency, setFxCurrency] = useState('USD');

  useEffect(() => {
    if (!isOpen || fxRates) return;
    fetch('https://open.er-api.com/v6/latest/THB')
      .then((r) => r.json())
      .then((d) => {
        if (d?.rates) setFxRates(d.rates);
      })
      .catch(() => {});
  }, [isOpen, fxRates]);
  const [marineData, setMarineData] = useState(null);
  const [sunData, setSunData] = useState(null);
  const [loadingMarine, setLoadingMarine] = useState(false);
  const [marineError, setMarineError] = useState('');

  const fetchMarineAndSun = async () => {
    setLoadingMarine(true);
    setMarineError('');
    try {
      const [marineRes, sunRes] = await Promise.all([
        fetch(MARINE_API_URL),
        fetch(SUN_API_URL).catch(() => null),
      ]);
      if (!marineRes.ok) throw new Error(`HTTP ${marineRes.status}`);
      const marineJson = await marineRes.json();
      setMarineData(marineJson);
      if (sunRes && sunRes.ok) {
        const sunJson = await sunRes.json();
        setSunData(sunJson);
      }
    } catch {
      setMarineError('ไม่สามารถดึงข้อมูลคลื่นและระดับน้ำทะเลได้ในขณะนี้');
    } finally {
      setLoadingMarine(false);
    }
  };

  useEffect(() => {
    if (isOpen && !marineData && !loadingMarine) {
      fetchMarineAndSun();
    }
  }, [isOpen]);

  const todayDow = new Date().getDay();
  const thaiDayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

  const sortedMarkets = useMemo(() => {
    return [...WALKING_STREETS].sort((a, b) => {
      const aToday = a.days.includes(todayDow) ? 1 : 0;
      const bToday = b.days.includes(todayDow) ? 1 : 0;
      return bToday - aToday;
    });
  }, [todayDow]);

  const filteredStations = useMemo(() => {
    if (stationFilter === 'ev') return EV_AND_GAS_STATIONS.filter((s) => s.type === 'ev' || s.type === 'both');
    if (stationFilter === 'gas') return EV_AND_GAS_STATIONS.filter((s) => s.type === 'both');
    return EV_AND_GAS_STATIONS;
  }, [stationFilter]);

  const todayTideSummary = useMemo(() => {
    if (!marineData?.hourly?.time || !marineData?.hourly?.sea_level_height_msl) return null;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentHour = now.getHours();

    const hours = [];
    for (let i = 0; i < marineData.hourly.time.length; i++) {
      const ts = marineData.hourly.time[i];
      if (!ts.startsWith(todayStr)) continue;
      const hr = parseInt(ts.slice(11, 13), 10);
      const level = marineData.hourly.sea_level_height_msl[i];
      const wave = marineData.hourly.wave_height?.[i];
      hours.push({ hour: hr, label: `${String(hr).padStart(2, '0')}:00`, level, wave, isNow: hr === currentHour });
    }
    if (hours.length === 0) return null;

    let high = hours[0];
    let low = hours[0];
    for (const h of hours) {
      if (h.level > high.level) high = h;
      if (h.level < low.level) low = h;
    }
    const minVal = low.level;
    const maxVal = high.level;
    const span = Math.max(0.05, maxVal - minVal);

    return { hours, high, low, minVal, span };
  }, [marineData]);

  if (!isOpen) return null;

  const currentWave = marineData?.current?.wave_height;
  const currentPeriod = marineData?.current?.wave_period;
  const currentSeaLevel = marineData?.current?.sea_level_height_msl;
  const waveBadge = getWaveBadge(currentWave);
  const sunriseToday = formatClock(sunData?.daily?.sunrise?.[0]);
  const sunsetToday = formatClock(sunData?.daily?.sunset?.[0]);

  return (
    <div
      className="fixed inset-0 z-[105] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] bg-gradient-to-b from-[#eefaff] via-[#f6fbff] to-[#fffaf2] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-cyan-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-500 via-sky-500 to-teal-500 px-5 pt-5 pb-4 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-cyan-100 uppercase tracking-wider mb-1">
            <Ship size={14} />
            <span>Samui Local Quick Hub</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">คู่มือคนสมุย (Samui Hub)</h2>
          <p className="text-xs text-white/90 mt-1">
            เรือ • เที่ยวบิน • รถติด • น้ำขึ้น-ลง • ตลาดคืนนี้ • จุดชาร์จ EV • ฉุกเฉิน
          </p>

          {/* 4 Tabs */}
          <div className="grid grid-cols-4 gap-1 mt-3.5 bg-white/20 backdrop-blur-md p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('travel')}
              className={`py-2 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'travel' ? 'bg-white text-sky-700 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Ship size={12} /> เดินทาง
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tide')}
              className={`py-2 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'tide' ? 'bg-white text-teal-700 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Waves size={12} /> ทะเล
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lifestyle')}
              className={`py-2 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'lifestyle' ? 'bg-white text-amber-600 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Store size={12} /> ตลาด/EV
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('emergency')}
              className={`py-2 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'emergency' ? 'bg-white text-rose-600 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <PhoneCall size={12} /> ฉุกเฉิน
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 space-y-3.5">
          {/* TAB 1: TRAVEL (FERRY + VANS/BUSES + FLIGHTS & TRAFFIC) */}
          {activeTab === 'travel' && (
            <>
              {/* Travel Sub-tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-white rounded-2xl p-1.5 border border-sky-100 shadow-xs">
                <button
                  type="button"
                  onClick={() => setTravelSubTab('ferry')}
                  className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 ${
                    travelSubTab === 'ferry' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  <Ship size={12} /> เรือ (5 เจ้า)
                </button>
                <button
                  type="button"
                  onClick={() => setTravelSubTab('van')}
                  className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 ${
                    travelSubTab === 'van' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 hover:bg-amber-50'
                  }`}
                >
                  <Bus size={12} /> รถตู้/รถทัวร์
                </button>
                <button
                  type="button"
                  onClick={() => setTravelSubTab('flight')}
                  className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 ${
                    travelSubTab === 'flight' ? 'bg-indigo-500 text-white shadow-xs' : 'text-slate-600 hover:bg-indigo-50'
                  }`}
                >
                  <Plane size={12} /> บิน/รถติด
                </button>
              </div>

              {travelSubTab === 'ferry' && (
                <>
                  <div className="bg-white rounded-2xl p-2 border border-sky-100 shadow-xs flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDirection('fromSamui')}
                      className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-black transition-all ${
                        direction === 'fromSamui' ? 'bg-sky-500 text-white shadow-xs' : 'text-slate-600 hover:bg-sky-50'
                      }`}
                    >
                      🏝️ ออกจากสมุย → ฝั่ง
                    </button>
                    <ArrowLeftRight size={14} className="text-sky-400 shrink-0" />
                    <button
                      type="button"
                      onClick={() => setDirection('toSamui')}
                      className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-black transition-all ${
                        direction === 'toSamui' ? 'bg-teal-500 text-white shadow-xs' : 'text-slate-600 hover:bg-teal-50'
                      }`}
                    >
                      🚢 จากฝั่ง → เกาะสมุย
                    </button>
                  </div>

                  {FERRY_OPERATORS.map((op) => {
                    const times = op[direction];
                    const next = getNextDeparture(times);
                    return (
                      <div key={op.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3">
                        <div className="flex items-start justify-between gap-2.5">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${op.accent} p-[1.5px] shrink-0 shadow-xs`}>
                              <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center overflow-hidden relative">
                                <span className="text-[11px] font-black text-slate-700">{op.shortCode}</span>
                                {op.logo && (
                                  <img
                                    src={op.logo}
                                    alt={op.name}
                                    className="absolute inset-0 w-full h-full object-contain p-1.5 bg-white"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                  />
                                )}
                              </div>
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-sm font-black text-slate-800 leading-snug">{op.name}</h3>
                              <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                                {op.badge} • {op.duration}
                              </p>
                            </div>
                          </div>
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full border shrink-0 ${op.pillBg}`}>
                            <Clock size={10} className="inline mr-1 -mt-0.5" />
                            {next.time}
                          </span>
                        </div>

                        <div className="bg-slate-50 rounded-2xl px-3 py-2 flex items-center justify-between text-[11px]">
                          <span className="text-slate-500 font-bold">
                            {next.tomorrow ? 'หมดรอบวันนี้แล้ว' : 'เรือออกรอบถัดไป'}
                          </span>
                          <span className="font-black text-sky-700">
                            {next.time} น. ({next.countdown})
                          </span>
                        </div>

                        {op.fares && (
                          <div className="flex flex-wrap gap-1.5">
                            {op.fares.map((fare) => (
                              <span
                                key={fare}
                                className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                              >
                                {fare}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-1.5">
                          {times.map((t) => {
                            const isNext = !next.tomorrow && t === next.time;
                            return (
                              <span
                                key={t}
                                className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${
                                  isNext
                                    ? 'bg-sky-500 text-white border-sky-500 shadow-xs'
                                    : 'bg-white text-slate-600 border-slate-200'
                                }`}
                              >
                                {t}
                              </span>
                            );
                          })}
                        </div>
                        {op.scheduleNote && (
                          <p className="text-[10px] text-slate-500">{op.scheduleNote}</p>
                        )}

                        <div className="flex gap-1.5 pt-1">
                          <a
                            href={`tel:${op.phone}`}
                            className="flex-1 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black flex items-center justify-center gap-1 active:scale-95"
                          >
                            <PhoneCall size={12} /> {op.phoneDisplay}
                          </a>
                          {op.pierMapUrl && (
                            <a
                              href={op.pierMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-[11px] font-black flex items-center justify-center gap-1 active:scale-95 shrink-0"
                            >
                              <MapPin size={12} /> ท่าเรือ
                            </a>
                          )}
                          <a
                            href={op.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex-1 py-2 rounded-xl bg-gradient-to-r ${op.accent} text-white text-[11px] font-black flex items-center justify-center gap-1 active:scale-95 shadow-xs`}
                          >
                            <ExternalLink size={12} /> จอง / เช็กสด
                          </a>
                        </div>
                      </div>
                    );
                  })}

                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2 text-[11px] text-amber-800">
                    <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-500" />
                    <p>
                      ตารางเรือเป็นรอบมาตรฐาน อาจมีการปรับเปลี่ยนตามสภาพอากาศหรือเทศกาล แนะนำกด <b>จองตั๋ว / เช็กสด</b> หรือโทรยืนยันก่อนเดินทางค่ะ
                    </p>
                  </div>
                </>
              )}

              {travelSubTab === 'van' && (
                <>
                  {/* Samui Bus Terminal Card */}
                  <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-3xl p-4 border border-amber-200 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-xs font-black text-amber-900">🚉 สถานีขนส่งผู้โดยสารเกาะสมุย (บขส.)</h3>
                      <p className="text-[10px] text-slate-600 mt-0.5">
                        ซอย รพ.เกาะสมุย (หน้าทอน) • จุดขึ้น-ลงรถทัวร์ กรุงเทพฯ และรถตู้ข้ามจังหวัด
                      </p>
                    </div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Koh+Samui+Bus+Terminal+Nathon"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-amber-500 text-white text-[10px] font-black flex items-center gap-1 shrink-0 active:scale-95 shadow-xs"
                    >
                      <MapPin size={12} /> แผนที่
                    </a>
                  </div>

                  {VAN_AND_BUS_SERVICES.map((svc) => (
                    <div key={svc.id} className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-2.5">
                      <div>
                        <h3 className="text-sm font-black text-slate-800">{svc.name}</h3>
                        <p className="text-[11px] font-bold text-amber-700 mt-0.5">{svc.badge}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{svc.desc}</p>
                      </div>
                      {svc.fares && (
                        <div className="flex flex-wrap gap-1.5">
                          {svc.fares.map((fare) => (
                            <span
                              key={fare}
                              className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200"
                            >
                              {fare}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={`tel:${svc.phone}`}
                          className="flex-1 min-w-[130px] py-2 px-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black flex items-center justify-center gap-1 active:scale-95"
                        >
                          <PhoneCall size={12} /> {svc.phoneDisplay}
                        </a>
                        {svc.altPhone && (
                          <a
                            href={`tel:${svc.altPhone}`}
                            className="flex-1 min-w-[130px] py-2 px-2.5 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-black flex items-center justify-center gap-1 active:scale-95"
                          >
                            <PhoneCall size={12} /> {svc.altPhoneDisplay}
                          </a>
                        )}
                        <a
                          href={svc.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`w-full py-2 rounded-xl bg-gradient-to-r ${svc.accent} text-white text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95 shadow-xs`}
                        >
                          <ExternalLink size={13} /> {svc.websiteLabel || 'เช็กคิวรถ & จองตั๋วออนไลน์'}
                        </a>
                      </div>
                    </div>
                  ))}

                  {/* Local Island Transport (Songthaew & Ride-hailing) */}
                  <div className="bg-white rounded-3xl p-4 shadow-sm border border-teal-100 space-y-2.5">
                    <h3 className="text-xs font-black text-teal-900">🚕 การเดินทางบนเกาะสมุย (สองแถว &amp; เรียกรถ)</h3>
                    <div className="bg-teal-50/70 rounded-2xl p-3 border border-teal-100 text-[11px] text-slate-700 space-y-1">
                      <p className="font-black text-teal-800">🚐 รถสองแถวรอบเกาะ (ถนน 4169)</p>
                      <p>วิ่งรอบเกาะ เฉวง • บ่อผุด • แม่น้ำ • หน้าทอน • ละไม เวลาประมาณ 06:00 – 19:00 น. โบกขึ้นได้ตลอดเส้นทาง (ค่าโดยสารเริ่มต้น ~50–100 บาท ตามระยะทาง)</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href="https://www.grab.com/th/transport/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-emerald-500 text-white text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        🚗 เรียก Grab สมุย
                      </a>
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=Taxi+Service+Koh+Samui"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <MapPin size={12} /> จุดจอดแท็กซี่ใกล้ฉัน
                      </a>
                    </div>
                  </div>
                </>
              )}

              {travelSubTab === 'flight' && (
                <>
                  {/* Live Flights USM Card */}
                  <div className="bg-white rounded-3xl p-4 shadow-sm border border-indigo-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black text-indigo-900 flex items-center gap-1.5">
                        <Plane size={15} className="text-indigo-500" /> เช็กเที่ยวบินสนามบินสมุย (USM)
                      </h3>
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">LIVE</span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      เช็กสถานะไฟลท์ขาเข้า-ขาออกแบบเรียลไทม์ สำหรับรับ-ส่งเพื่อนหรือเตรียมเช็กอิน
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href="https://www.flightradar24.com/data/airports/usm/arrivals"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        🛬 ไฟลท์ขาเข้าสด
                      </a>
                      <a
                        href="https://www.flightradar24.com/data/airports/usm/departures"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        🛫 ไฟลท์ขาออกสด
                      </a>
                    </div>
                    <div className="flex gap-2">
                      <a
                        href="tel:1771"
                        className="flex-1 py-2 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-black flex items-center justify-center gap-1 active:scale-95"
                      >
                        <PhoneCall size={12} /> Bangkok Airways 1771
                      </a>
                      <a
                        href="tel:077428500"
                        className="flex-1 py-2 rounded-xl bg-slate-50 text-slate-700 border border-slate-200 text-[10px] font-black flex items-center justify-center gap-1 active:scale-95"
                      >
                        <PhoneCall size={12} /> สนามบิน 077-428-500
                      </a>
                    </div>
                  </div>

                  {/* Live Traffic Zones Card */}
                  <div className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 space-y-2.5">
                    <h3 className="text-xs font-black text-emerald-900 flex items-center gap-1.5">
                      <Car size={15} className="text-emerald-500" /> เช็กสภาพจราจรสดรอบเกาะ (ถนน 4169)
                    </h3>
                    <p className="text-[10px] text-slate-500">แตะโซนที่ต้องการเพื่อเปิดแผนที่จราจรสด Google Maps ทันที</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {TRAFFIC_ZONES.map((z) => (
                        <a
                          key={z.label}
                          href={z.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 px-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200 text-emerald-800 text-[11px] font-black flex items-center justify-between active:scale-95"
                        >
                          <span className="truncate">{z.label}</span>
                          <ExternalLink size={11} className="shrink-0 ml-1" />
                        </a>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* TAB 2: TIDE, MARINE & SUNRISE/SUNSET */}
          {activeTab === 'tide' && (
            <>
              {/* Sunrise & Sunset Card */}
              <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-3xl p-4 shadow-sm border border-amber-200">
                <div className="flex items-center justify-between mb-2.5">
                  <h3 className="text-xs font-black text-amber-900">🌅 เวลาพระอาทิตย์ขึ้น–ตก เกาะสมุยวันนี้</h3>
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">สดรายวัน</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white/90 rounded-2xl p-3 border border-amber-100">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-600">
                      <Sunrise size={14} /> พระอาทิตย์ขึ้น
                    </div>
                    <p className="text-lg font-black text-slate-800 mt-0.5">{sunriseToday} น.</p>
                    <p className="text-[9px] text-slate-500">เหมาะวิ่งรับแดดเช้า หาดเฉวง/บ่อผุด</p>
                  </div>
                  <div className="bg-white/90 rounded-2xl p-3 border border-rose-100">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-rose-500">
                      <Sunset size={14} /> พระอาทิตย์ตก
                    </div>
                    <p className="text-lg font-black text-slate-800 mt-0.5">{sunsetToday} น.</p>
                    <p className="text-[9px] text-slate-500">จุดชมสวย: หน้าทอน • ลิปะน้อย • บางรัก</p>
                  </div>
                </div>
              </div>

              {/* Marine & Tide Card */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-cyan-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-800">🌊 สภาพทะเล &amp; น้ำขึ้น-น้ำลง (สด)</h3>
                    <p className="text-[10px] text-slate-400">พิกัดหาดเฉวง • อัปเดตจาก Open-Meteo Marine</p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchMarineAndSun}
                    disabled={loadingMarine}
                    className="w-8 h-8 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center hover:bg-cyan-100 active:scale-95"
                    aria-label="รีเฟรช"
                  >
                    <RefreshCw size={14} className={loadingMarine ? 'animate-spin' : ''} />
                  </button>
                </div>

                {loadingMarine && !marineData ? (
                  <div className="py-10 flex flex-col items-center justify-center text-cyan-600 gap-2">
                    <Loader2 size={24} className="animate-spin" />
                    <span className="text-xs font-bold">กำลังโหลดข้อมูลคลื่นและระดับน้ำ...</span>
                  </div>
                ) : marineError ? (
                  <div className="py-6 text-center text-xs text-rose-500 font-bold">{marineError}</div>
                ) : (
                  <>
                    <div className="mb-3">
                      <span className={`inline-block text-[11px] font-black px-3 py-1 rounded-full ${waveBadge.cls}`}>
                        {waveBadge.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="bg-cyan-50/80 rounded-2xl p-2.5 text-center border border-cyan-100">
                        <p className="text-[10px] font-bold text-cyan-700">ความสูงคลื่น</p>
                        <p className="text-lg font-black text-cyan-900 mt-0.5">
                          {currentWave != null ? `${currentWave.toFixed(2)} ม.` : '-'}
                        </p>
                      </div>
                      <div className="bg-sky-50/80 rounded-2xl p-2.5 text-center border border-sky-100">
                        <p className="text-[10px] font-bold text-sky-700">ระดับน้ำ (MSL)</p>
                        <p className="text-lg font-black text-sky-900 mt-0.5">
                          {currentSeaLevel != null ? `${currentSeaLevel >= 0 ? '+' : ''}${currentSeaLevel.toFixed(2)} ม.` : '-'}
                        </p>
                      </div>
                      <div className="bg-teal-50/80 rounded-2xl p-2.5 text-center border border-teal-100">
                        <p className="text-[10px] font-bold text-teal-700">คาบคลื่น</p>
                        <p className="text-lg font-black text-teal-900 mt-0.5">
                          {currentPeriod != null ? `${currentPeriod.toFixed(1)} วิ` : '-'}
                        </p>
                      </div>
                    </div>

                    {todayTideSummary && (
                      <>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          <div className="bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-200 rounded-2xl p-3">
                            <p className="text-[10px] font-bold text-sky-600">⬆️ น้ำขึ้นสูงสุดวันนี้</p>
                            <p className="text-base font-black text-sky-900 mt-0.5">{todayTideSummary.high.label} น.</p>
                            <p className="text-[10px] text-sky-700">
                              ระดับ {todayTideSummary.high.level >= 0 ? '+' : ''}
                              {todayTideSummary.high.level.toFixed(2)} ม.
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-3">
                            <p className="text-[10px] font-bold text-amber-600">⬇️ น้ำลงต่ำสุดวันนี้</p>
                            <p className="text-base font-black text-amber-900 mt-0.5">{todayTideSummary.low.label} น.</p>
                            <p className="text-[10px] text-amber-700">
                              เหมาะวิ่งหาด • {todayTideSummary.low.level >= 0 ? '+' : ''}
                              {todayTideSummary.low.level.toFixed(2)} ม.
                            </p>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-2">
                            <span>กราฟระดับน้ำทะเลวันนี้ (00:00 – 23:00 น.)</span>
                            <span className="text-cyan-600">แท่งสีเข้ม = ชั่วโมงปัจจุบัน</span>
                          </div>
                          <div className="h-24 bg-slate-50 rounded-2xl p-2.5 flex items-end gap-0.5 border border-slate-100">
                            {todayTideSummary.hours.map((h) => {
                              const pct = Math.max(
                                15,
                                Math.round(((h.level - todayTideSummary.minVal) / todayTideSummary.span) * 100)
                              );
                              return (
                                <div
                                  key={h.hour}
                                  className="flex-1 flex flex-col items-center justify-end h-full"
                                  title={`${h.label} น. : ${h.level.toFixed(2)} ม.`}
                                >
                                  <div
                                    style={{ height: `${pct}%` }}
                                    className={`w-full rounded-t-md transition-all ${
                                      h.isNow ? 'bg-gradient-to-t from-cyan-600 to-sky-400 shadow-xs' : 'bg-cyan-200/90'
                                    }`}
                                  />
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[9px] font-bold text-slate-400 px-1 mt-1">
                            <span>00:00</span>
                            <span>06:00</span>
                            <span>12:00</span>
                            <span>18:00</span>
                            <span>23:00</span>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {/* TAB 3: WALKING STREETS & EV CHARGERS */}
          {activeTab === 'lifestyle' && (
            <>
              {/* Walking Streets */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-amber-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Store size={15} className="text-amber-500" /> ถนนคนเดิน &amp; ตลาดนัดเกาะสมุย
                  </h3>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    วัน{thaiDayNames[todayDow]}
                  </span>
                </div>
                <div className="space-y-2">
                  {sortedMarkets.map((m) => {
                    const isTonight = m.days.includes(todayDow);
                    return (
                      <div
                        key={m.id}
                        className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 ${
                          isTonight
                            ? 'bg-gradient-to-r from-amber-50/90 to-rose-50/70 border-amber-300'
                            : 'bg-slate-50/80 border-slate-100'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-black text-slate-800">{m.name}</p>
                            {isTonight && (
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
                                คืนนี้เปิด!
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] font-bold text-amber-700 mt-0.5">
                            {m.dayLabel} • {m.time}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">{m.desc}</p>
                        </div>
                        <a
                          href={m.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-2 rounded-xl bg-amber-500 text-white text-[10px] font-black flex items-center gap-1 shrink-0 active:scale-95 shadow-xs"
                        >
                          <MapPin size={11} /> แผนที่
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* EV Chargers & Gas Stations */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-emerald-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Zap size={15} className="text-emerald-500" /> จุดชาร์จรถไฟฟ้า EV &amp; ปั๊มน้ำมัน
                  </h3>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=EV+charging+station+Koh+Samui"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-black text-emerald-600 underline"
                  >
                    หาใกล้ฉัน →
                  </a>
                </div>

                <div className="flex gap-1.5">
                  {[
                    { id: 'all', label: 'ทั้งหมด' },
                    { id: 'ev', label: '⚡ EV Charger' },
                    { id: 'gas', label: '⛽ ปั๊ม 24 ชม.' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStationFilter(f.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-black border transition-all ${
                        stationFilter === f.id
                          ? 'bg-emerald-500 text-white border-emerald-500'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  {filteredStations.map((st) => (
                    <div
                      key={st.name}
                      className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700 shrink-0">
                            {st.zone}
                          </span>
                          <p className="text-xs font-black text-slate-800 truncate">{st.name}</p>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate">{st.desc}</p>
                      </div>
                      <a
                        href={st.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <MapPin size={11} /> นำทาง
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              {/* ⚡ ประกาศดับไฟ กฟภ. สมุย + น้ำประปา + ราคาน้ำมันวันนี้ */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-sky-100 space-y-2.5">
                <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  ⚡ ไฟฟ้าดับ • ประปาสมุย • ราคาน้ำมันวันนี้
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="https://www.facebook.com/search/top?q=%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%84%E0%B8%9F%E0%B8%9F%E0%B9%89%E0%B8%B2%E0%B8%AA%E0%B9%88%E0%B8%A7%E0%B8%99%E0%B8%A0%E0%B8%B9%E0%B8%A1%E0%B8%B4%E0%B8%A0%E0%B8%B2%E0%B8%84%E0%B9%80%E0%B8%81%E0%B8%B2%E0%B8%B0%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%A2"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-2xl bg-purple-50 border border-purple-200 text-purple-900 space-y-1 active:scale-95 transition-transform"
                  >
                    <div className="text-xs font-black">⚡ เช็กประกาศดับไฟ</div>
                    <div className="text-[10px] text-purple-700">กฟภ. เกาะสมุย (PEA)</div>
                  </a>
                  <a
                    href="tel:1129"
                    className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1 active:scale-95 transition-transform"
                  >
                    <div className="text-xs font-black">📞 แจ้งไฟดับ 1129</div>
                    <div className="text-[10px] text-amber-700">หรือ กฟภ.สมุย 077-421-017</div>
                  </a>
                  <a
                    href="tel:1662"
                    className="p-3 rounded-2xl bg-cyan-50 border border-cyan-200 text-cyan-900 space-y-1 active:scale-95 transition-transform"
                  >
                    <div className="text-xs font-black">💧 แจ้งน้ำไม่ไหล 1662</div>
                    <div className="text-[10px] text-cyan-700">กปภ.เกาะสมุย 077-421-289</div>
                  </a>
                  <a
                    href="https://www.pttor.com/th/oil_price"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1 active:scale-95 transition-transform"
                  >
                    <div className="text-xs font-black">⛽ ราคาน้ำมันวันนี้</div>
                    <div className="text-[10px] text-emerald-700">ปตท. (บนเกาะ +~0.70 ฿/ลิตร)</div>
                  </a>
                </div>
              </div>

              {/* 💱 แปลงค่าเงินสดเกาะสมุย (Live Exchange Rate) */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-black text-slate-800">💱 แปลงค่าเงินสด (เรตวันนี้)</h3>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Money+Exchange+Chaweng+Koh+Samui"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[10px] font-black text-indigo-600 underline"
                  >
                    หาร้านแลกเงินใกล้ฉัน →
                  </a>
                </div>
                <div className="flex gap-2 items-center">
                  <div className="flex-1 relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400">฿</span>
                    <input
                      type="number"
                      value={fxAmount}
                      onChange={(e) => setFxAmount(e.target.value)}
                      className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-black text-slate-800 outline-none"
                      placeholder="1000"
                    />
                  </div>
                  <select
                    value={fxCurrency}
                    onChange={(e) => setFxCurrency(e.target.value)}
                    className="px-2.5 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-black text-indigo-800 outline-none"
                  >
                    {['USD', 'EUR', 'GBP', 'AUD', 'CNY', 'JPY', 'SGD', 'MYR'].map((cur) => (
                      <option key={cur} value={cur}>{cur}</option>
                    ))}
                  </select>
                </div>
                {fxRates && fxRates[fxCurrency] ? (
                  <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 px-3.5 py-2.5 flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-bold">
                      ฿{(Number(fxAmount) || 0).toLocaleString()} ≈
                    </span>
                    <span className="font-black text-indigo-700 text-sm">
                      {((Number(fxAmount) || 0) * fxRates[fxCurrency]).toLocaleString(undefined, { maximumFractionDigits: 2 })} {fxCurrency}
                    </span>
                  </div>
                ) : (
                  <div className="text-[10px] text-slate-400">กำลังโหลดอัตราแลกเปลี่ยนล่าสุด...</div>
                )}
              </div>

              {/* 🏖️ จุดเช็กอิน ชายหาด & วัดดังบนเกาะสมุย */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-teal-100 space-y-2.5">
                <h3 className="text-xs font-black text-slate-800">🏖️ ชายหาด &amp; จุดเช็กอินยอดฮิตเกาะสมุย</h3>
                <div className="space-y-2">
                  {SAMUI_BEACH_SPOTS.map((spot) => (
                    <div
                      key={spot.name}
                      className="p-2.5 rounded-2xl bg-teal-50/50 border border-teal-100 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-teal-100 text-teal-800 shrink-0">
                            {spot.zone}
                          </span>
                          <p className="text-xs font-black text-slate-800 truncate">{spot.name}</p>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 truncate">{spot.bestTime}</p>
                      </div>
                      <a
                        href={spot.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-teal-600 text-white text-[10px] font-black flex items-center gap-1 shrink-0 active:scale-95"
                      >
                        <MapPin size={11} /> นำทาง
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 4: EMERGENCY, LOCAL AGENCIES & HOSPITALS */}
          {activeTab === 'emergency' && (
            <>
              {/* Featured IRIS Clinic Samui Card */}
              <div className="bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 rounded-3xl p-4 text-white shadow-md">
                <div className="flex items-center gap-1.5 text-[10px] font-black text-teal-100 uppercase mb-1">
                  <Sparkles size={12} />
                  <span>ศูนย์ความงามไอริส เกาะสมุย (เฉวง)</span>
                </div>
                <h3 className="text-sm font-black">เปิดบริการ 11:00 – 21:00 น. (ปิดทุกวันอังคาร)</h3>
                <p className="text-[11px] text-white/90 mt-0.5">กดนำทางมาร้าน หรือเช็กเส้นทางได้ทันทีค่ะ</p>
                <div className="flex gap-2 mt-3">
                  <a
                    href="https://maps.app.goo.gl/zqLgeQW5pTrRngPC6?g_st=ic"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 rounded-xl bg-white text-teal-700 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95 shadow-xs"
                  >
                    <MapPin size={13} /> นำทาง Google Maps
                  </a>
                </div>
              </div>

              {/* Emergency Hotlines */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-rose-100 space-y-2.5">
                <h3 className="text-xs font-black text-rose-700">🚨 สายด่วนฉุกเฉิน (กดโทรออกทันที)</h3>
                <div className="grid grid-cols-2 gap-2">
                  {EMERGENCY_CONTACTS.map((c) => (
                    <a
                      key={c.phone}
                      href={`tel:${c.phone}`}
                      className={`p-3 rounded-2xl border flex flex-col justify-between active:scale-95 transition-all ${
                        c.urgent
                          ? 'bg-rose-50/80 border-rose-200 hover:bg-rose-100/70'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg">{c.icon}</span>
                        <span className={`text-sm font-black ${c.urgent ? 'text-rose-600' : 'text-slate-800'}`}>
                          {c.phone}
                        </span>
                      </div>
                      <p className="text-[11px] font-black text-slate-800 mt-1.5 leading-snug">{c.name}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">{c.sub}</p>
                    </a>
                  ))}
                </div>
              </div>

              {/* Local Agencies */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-amber-100 space-y-2.5">
                <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Building2 size={14} className="text-amber-500" /> หน่วยงานท้องถิ่นสมุย (น้ำ-ไฟ-กู้ภัย-ตม.)
                </h3>
                {LOCAL_AGENCIES.map((a) => (
                  <div
                    key={a.name}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{a.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-800 truncate">{a.name}</p>
                        <p className="text-[10px] text-slate-500 truncate">{a.sub}</p>
                        <p className="text-[10px] font-bold text-emerald-700">{a.phoneDisplay}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${a.phone}`}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 active:scale-95"
                      >
                        <PhoneCall size={11} /> โทร
                      </a>
                      <a
                        href={a.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-sky-100 text-sky-700 text-[10px] font-black flex items-center gap-1 active:scale-95"
                      >
                        <MapPin size={11} /> แผนที่
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Hospitals & Airport */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-sky-100 space-y-2.5">
                <h3 className="text-xs font-black text-slate-800">🏥 โรงพยาบาล &amp; สนามบินเกาะสมุย</h3>
                {SAMUI_PLACES.map((p) => (
                  <div
                    key={p.name}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{p.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-800 truncate">{p.name}</p>
                        <p className="text-[10px] text-slate-500">{p.phoneDisplay}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${p.phone}`}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 active:scale-95"
                      >
                        <PhoneCall size={11} /> โทร
                      </a>
                      <a
                        href={p.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-sky-100 text-sky-700 text-[10px] font-black flex items-center gap-1 active:scale-95"
                      >
                        <MapPin size={11} /> แผนที่
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
