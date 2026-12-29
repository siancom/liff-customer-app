import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Radio,
  Play,
  Pause,
  X,
  Volume2,
  VolumeX,
  SkipForward,
  Loader2,
  Waves,
  Headphones,
  ExternalLink,
  Search,
  MapPin,
} from 'lucide-react';

export const IRIS_RADIO_REGIONS = [
  { id: 'all', label: '🇹🇭 ทุกภาค' },
  { id: 'south', label: '🌴 ภาคใต้' },
  { id: 'north', label: '🏔️ ภาคเหนือ' },
  { id: 'isan', label: '🌾 ภาคอีสาน' },
  { id: 'central', label: '🏛️ ภาคกลาง' },
  { id: 'east', label: '🌊 ตะวันออก' },
  { id: 'bangkok', label: '🏙️ กรุงเทพฯ' },
];

export const IRIS_RADIO_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'local', label: '📡 ท้องถิ่น/สวท.' },
  { id: 'lukthung', label: '🎤 ลูกทุ่ง/หมอลำ' },
  { id: 'forlife', label: '🎸 เพื่อชีวิต/ใต้' },
  { id: 'thai', label: '🎵 ไทย/สากล' },
  { id: 'news', label: '🎙️ ข่าว/ทอล์ก' },
  { id: 'dhamma', label: '🙏 ธรรมะ' },
  { id: 'spa', label: '🌿 สปา' },
];

export const IRIS_RADIO_STATIONS = [
  // =========================================================
  // 🌴 ภาคใต้ (20 สถานี — Verified HTTPS 200 OK)
  // =========================================================
  {
    id: 'prd_samui',
    type: 'stream',
    region: 'south',
    province: 'เกาะสมุย',
    category: 'local',
    name: 'สวท.สมุย FM 96.75 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย เกาะสมุย ข่าวสารท้องถิ่น & เพลงเพราะ',
    badge: 'สมุย 🏝️',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/sni_fm96_75',
    color: 'from-teal-500 to-cyan-600',
  },
  {
    id: 'radio_samui',
    type: 'stream',
    region: 'south',
    province: 'เกาะสมุย',
    category: 'thai',
    name: 'Radio Samui Online (เกาะสมุย)',
    desc: 'คลื่นเกาะสมุย Chillout & Beach Lounge 24 ชม.',
    badge: 'สมุย 🌊',
    emoji: '🌊',
    logo: '',
    url: 'https://stream.mixadance.fm/radiosamui',
    color: 'from-cyan-400 to-sky-500',
  },
  {
    id: 'prd_surat',
    type: 'stream',
    region: 'south',
    province: 'สุราษฎร์ธานี',
    category: 'local',
    name: 'สวท.สุราษฎร์ธานี FM 89.75 MHz',
    desc: 'ข่าวสารจ.สุราษฎร์ธานี แจ้งเตือนสภาพอากาศ-เรือเฟอร์รี่ & สาระท้องถิ่น',
    badge: 'สุราษฎร์ฯ',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/sni_fm89_75',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'rak_paktai',
    type: 'stream',
    region: 'south',
    province: 'ปักษ์ใต้',
    category: 'forlife',
    name: 'รักษ์ปักษ์ใต้เรดิโอ',
    desc: 'ลูกทุ่งใต้ & เพื่อชีวิตปักษ์ใต้ สไตล์คนใต้แท้ๆ 24 ชม.',
    badge: 'ปักษ์ใต้ 🌴',
    emoji: '🎸',
    logo: '',
    url: 'https://radio10.plathong.net/7100/stream.mp3',
    color: 'from-emerald-500 to-green-600',
  },
  {
    id: 'banmai_935',
    type: 'stream',
    region: 'south',
    province: 'สงขลา',
    category: 'lukthung',
    name: 'FM 93.50 บ้านใหม่ เรดิโอ (สงขลา)',
    desc: 'สถานีลูกทุ่งยอดนิยมภาคใต้ เพลงเพราะตลอดวัน',
    badge: 'สงขลา 93.5',
    emoji: '🏡',
    logo: 'https://banmairadio.com/images/logo.png',
    url: 'https://radio10.plathong.net/7590/;stream.mp3',
    color: 'from-orange-400 to-amber-500',
  },
  {
    id: 'prd_songkhla',
    type: 'stream',
    region: 'south',
    province: 'สงขลา',
    category: 'local',
    name: 'สวท.สงขลา FM 90.5 MHz',
    desc: 'สถานีวิทยุท้องถิ่น จ.สงขลา-หาดใหญ่ ข่าวสารภาคใต้ตอนล่าง',
    badge: 'สงขลา',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/ska_fm90_5',
    color: 'from-sky-500 to-blue-600',
  },
  {
    id: 'prd_phuket',
    type: 'stream',
    region: 'south',
    province: 'ภูเก็ต',
    category: 'local',
    name: 'สวท.ภูเก็ต FM 96.75 MHz',
    desc: 'ข่าวสารท้องถิ่น จ.ภูเก็ต ท่องเที่ยวอันดามัน & เพลงฟังสบาย',
    badge: 'ภูเก็ต',
    emoji: '🏝️',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/pkt_fm96_75',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'phuket_live_895',
    type: 'stream',
    region: 'south',
    province: 'ภูเก็ต',
    category: 'local',
    name: 'Phuket LIVE 89.5 FM (ภูเก็ต)',
    desc: 'คลื่นฮิตแดนใต้ เพลงเพราะและข่าวสารฝั่งอันดามัน',
    badge: 'ภูเก็ต 89.5',
    emoji: '🎙️',
    logo: '',
    url: 'https://4118.radio4.thzhost.com/',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'phuket_delight_905',
    type: 'stream',
    region: 'south',
    province: 'ภูเก็ต',
    category: 'thai',
    name: '90.5 Delight FM (ภูเก็ต)',
    desc: 'คลื่นเพลงฮิตฟังเพลินยอดนิยมของชาวภูเก็ต',
    badge: 'ภูเก็ต 90.5',
    emoji: '🎶',
    logo: '',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8895',
    color: 'from-pink-500 to-rose-500',
  },
  {
    id: 'radio_red',
    type: 'stream',
    region: 'south',
    province: 'ภูเก็ต',
    category: 'thai',
    name: 'Radio Red Phuket (ฟีลเกาะ)',
    desc: 'เพลงสากลฮิต จังหวะสนุก เหมาะฟังตอนขับรถหรือวิ่ง',
    badge: 'ฟีลเกาะ 🔥',
    emoji: '🔥',
    logo: 'https://radioredphuket.com/wp-content/uploads/2025/01/logo-red.png.png',
    url: 'https://stream.chiliradio.app/radiored',
    color: 'from-orange-400 to-rose-500',
  },
  {
    id: 'phuket_global',
    type: 'stream',
    region: 'south',
    province: 'ภูเก็ต',
    category: 'thai',
    name: 'Phuket Global Radio (ทะเลใต้)',
    desc: 'เพลงเพราะสไตล์ Beach Lounge & Chillout ฟังสบายทั้งวัน',
    badge: 'ทะเลใต้ 🌴',
    emoji: '🌴',
    logo: 'https://phuketglobalradio.online/img/icon-512.png',
    url: 'https://radio.spectrummediasolutions.co.uk/listen/phuket_global_radio/radio.mp3',
    color: 'from-sky-500 to-teal-500',
  },
  {
    id: 'phuket_gold',
    type: 'stream',
    region: 'south',
    province: 'ภูเก็ต',
    category: 'thai',
    name: 'GOLD Radio Phuket',
    desc: 'เพลงสากลคลาสสิกฮิตตลอดกาล จากสถานีภูเก็ต',
    badge: 'คลาสสิก',
    emoji: '✨',
    logo: '',
    url: 'https://streaming.live365.com/a94344',
    color: 'from-amber-400 to-yellow-500',
  },
  {
    id: 'prd_krabi',
    type: 'stream',
    region: 'south',
    province: 'กระบี่',
    category: 'local',
    name: 'สวท.กระบี่ FM 98.5 MHz',
    desc: 'วิทยุท้องถิ่น จ.กระบี่ ข่าวสารอันดามันและเพลงไทย',
    badge: 'กระบี่',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/kbi_fm98_5',
    color: 'from-teal-500 to-emerald-600',
  },
  {
    id: 'prd_phangnga',
    type: 'stream',
    region: 'south',
    province: 'พังงา',
    category: 'local',
    name: 'สวท.พังงา FM 100.0 MHz',
    desc: 'สถานีวิทยุท้องถิ่น จ.พังงา ข่าวสารชุมชนและสาระน่ารู้',
    badge: 'พังงา',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/pna_fm100',
    color: 'from-emerald-500 to-cyan-600',
  },
  {
    id: 'prd_trang',
    type: 'stream',
    region: 'south',
    province: 'ตรัง',
    category: 'local',
    name: 'สวท.ตรัง FM 91.25 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.ตรัง',
    badge: 'ตรัง',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/trg_fm91_25',
    color: 'from-cyan-500 to-teal-600',
  },
  {
    id: 'prd_ranong',
    type: 'stream',
    region: 'south',
    province: 'ระนอง',
    category: 'local',
    name: 'สวท.ระนอง FM 107.25 MHz',
    desc: 'ข่าวสารท้องถิ่น จ.ระนอง เมืองฝนแปดแดดสี่ & เพลงเพราะ',
    badge: 'ระนอง',
    emoji: '🌧️',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/rng_fm107_25',
    color: 'from-sky-500 to-indigo-500',
  },
  {
    id: 'prd_satun',
    type: 'stream',
    region: 'south',
    province: 'สตูล',
    category: 'local',
    name: 'สวท.สตูล FM 95.5 MHz',
    desc: 'วิทยุท้องถิ่น จ.สตูล ข่าวสารและวัฒนธรรมแดนใต้',
    badge: 'สตูล',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/stn_fm95_5',
    color: 'from-teal-600 to-blue-600',
  },
  {
    id: 'patani_fm',
    type: 'stream',
    region: 'south',
    province: 'ปัตตานี',
    category: 'local',
    name: 'Patani FM (ปัตตานี)',
    desc: 'วิทยุท้องถิ่นปัตตานี วาไรตี้ สาระชุมชน และเพลงท้องถิ่น',
    badge: 'ปัตตานี',
    emoji: '🎙️',
    logo: 'https://patani.cc/assets/icon-512.png',
    url: 'https://radio.patani.cc/live',
    color: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'prd_yala',
    type: 'stream',
    region: 'south',
    province: 'ยะลา',
    category: 'local',
    name: 'สวท.ยะลา FM 92.0 MHz',
    desc: 'วิทยุท้องถิ่น จ.ยะลา ข่าวสารสามจังหวัดชายแดนใต้',
    badge: 'ยะลา',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/yla_fm92',
    color: 'from-green-500 to-emerald-600',
  },
  {
    id: 'prd_narathiwat',
    type: 'stream',
    region: 'south',
    province: 'นราธิวาส',
    category: 'local',
    name: 'สวท.นราธิวาส FM 98.25 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.นราธิวาส',
    badge: 'นราธิวาส',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/nwt_fm98_25',
    color: 'from-teal-500 to-green-600',
  },

  // =========================================================
  // 🏔️ ภาคเหนือ (13 สถานี — Verified HTTPS 200 OK)
  // =========================================================
  {
    id: 'prd_chiangmai',
    type: 'stream',
    region: 'north',
    province: 'เชียงใหม่',
    category: 'local',
    name: 'สวท.เชียงใหม่ FM 93.25 MHz',
    desc: 'ข่าวสารล้านนา จ.เชียงใหม่ พยากรณ์อากาศ และเพลงคำเมือง',
    badge: 'เชียงใหม่',
    emoji: '🏔️',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/cmi_fm93_25',
    color: 'from-violet-500 to-purple-600',
  },
  {
    id: 'mju_radio',
    type: 'stream',
    region: 'north',
    province: 'เชียงใหม่',
    category: 'local',
    name: 'MJU Radio FM 95.50 (ม.แม่โจ้ เชียงใหม่)',
    desc: 'สถานีวิทยุมหาวิทยาลัยแม่โจ้ สาระเกษตร-สุขภาพ & เพลงเพราะ',
    badge: 'แม่โจ้ 95.5',
    emoji: '🌿',
    logo: '',
    url: 'https://hp2.hostpleng.cloud/9000/stream',
    color: 'from-emerald-500 to-green-600',
  },
  {
    id: 'eingdoi_lukthung',
    type: 'stream',
    region: 'north',
    province: 'เชียงใหม่',
    category: 'lukthung',
    name: 'ลูกทุ่งอิงดอย ล้านนา (เชียงใหม่)',
    desc: 'ลูกทุ่ง-เพื่อชีวิต-คำเมือง คัดเพลงเพราะตลอด 24 ชม.',
    badge: 'ล้านนา 🌾',
    emoji: '🌾',
    logo: '',
    url: 'https://inter.lannaradio.com/radio/8000/radio.mp3',
    color: 'from-lime-500 to-emerald-500',
  },
  {
    id: 'jakkajee_radio',
    type: 'stream',
    region: 'north',
    province: 'เชียงใหม่',
    category: 'lukthung',
    name: 'จั๊กจี้ เรดิโอ ล้านนา (เชียงใหม่)',
    desc: 'รวมเพลงลูกทุ่งอารมณ์ดี ฟังเพลินไม่มีเบื่อจากเชียงใหม่',
    badge: 'สนุกสนาน',
    emoji: '😄',
    logo: '',
    url: 'https://inter.lannaradio.com/radio/8020/radio.mp3',
    color: 'from-yellow-500 to-amber-500',
  },
  {
    id: 'chili_classics',
    type: 'stream',
    region: 'north',
    province: 'เชียงใหม่',
    category: 'thai',
    name: 'Chili Classics (เชียงใหม่)',
    desc: 'เพลงสากลคลาสสิกอบอุ่น 70s-90s ฟังเพลินสไตล์คาเฟ่เชียงใหม่',
    badge: 'สากลชิลล์',
    emoji: '☕',
    logo: 'https://chiliradio.asia/wp-content/uploads/2021/01/apple-icon-120x120-1.png',
    url: 'https://stream.chiliradio.app/chiliclassics',
    color: 'from-violet-400 to-purple-500',
  },
  {
    id: 'prd_chiangrai',
    type: 'stream',
    region: 'north',
    province: 'เชียงราย',
    category: 'local',
    name: 'สวท.เชียงราย FM 95.75 MHz',
    desc: 'สถานีวิทยุท้องถิ่น จ.เชียงราย เหนือสุดแดนสยาม',
    badge: 'เชียงราย',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/cri_fm95_75',
    color: 'from-indigo-500 to-blue-600',
  },
  {
    id: 'vybe_lampang',
    type: 'stream',
    region: 'north',
    province: 'ลำปาง',
    category: 'local',
    name: 'VYBE 103.5 FM (ลำปาง)',
    desc: 'คลื่นฮิตวัยรุ่น-คนทำงาน เมืองรถม้า จ.ลำปาง',
    badge: 'ลำปาง 103.5',
    emoji: '🎵',
    logo: '',
    url: 'https://radio14.plathong.net/7154/;stream.mp3',
    color: 'from-fuchsia-500 to-pink-500',
  },
  {
    id: 'prd_lampang',
    type: 'stream',
    region: 'north',
    province: 'ลำปาง',
    category: 'local',
    name: 'สวท.ลำปาง FM 97.0 MHz',
    desc: 'ข่าวสารท้องถิ่น จ.ลำปาง และรายการเพลงไทย-คำเมือง',
    badge: 'ลำปาง',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/lpg_fm97',
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: 'prd_phrae',
    type: 'stream',
    region: 'north',
    province: 'แพร่',
    category: 'local',
    name: 'สวท.แพร่ FM 91.0 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.แพร่',
    badge: 'แพร่',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/pre_fm91',
    color: 'from-teal-500 to-sky-600',
  },
  {
    id: 'prd_nan',
    type: 'stream',
    region: 'north',
    province: 'น่าน',
    category: 'local',
    name: 'สวท.น่าน FM 94.75 MHz',
    desc: 'วิทยุท้องถิ่น จ.น่าน เมืองน่ารักกลางหุบเขา',
    badge: 'น่าน',
    emoji: '⛰️',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/nan_fm94_75',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'prd_maehongson',
    type: 'stream',
    region: 'north',
    province: 'แม่ฮ่องสอน',
    category: 'local',
    name: 'สวท.แม่ฮ่องสอน FM 104.0 MHz',
    desc: 'วิทยุท้องถิ่นเมืองสามหมอก จ.แม่ฮ่องสอน',
    badge: 'แม่ฮ่องสอน',
    emoji: '🌫️',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/msn_fm104',
    color: 'from-slate-500 to-indigo-600',
  },
  {
    id: 'prd_phitsanulok',
    type: 'stream',
    region: 'north',
    province: 'พิษณุโลก',
    category: 'local',
    name: 'สวท.พิษณุโลก FM 94.25 MHz',
    desc: 'ข่าวสารภาคเหนือตอนล่าง จ.พิษณุโลก & เพลงเพราะ',
    badge: 'พิษณุโลก',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/plk_fm94_25',
    color: 'from-purple-500 to-indigo-600',
  },
  {
    id: 'prd_sukhothai',
    type: 'stream',
    region: 'north',
    province: 'สุโขทัย',
    category: 'local',
    name: 'สวท.สุโขทัย FM 93.75 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.สุโขทัย',
    badge: 'สุโขทัย',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/sti_fm93_75',
    color: 'from-amber-500 to-rose-500',
  },

  // =========================================================
  // 🌾 ภาคอีสาน (11 สถานี — Verified HTTPS 200 OK)
  // =========================================================
  {
    id: 'molam_kantrum',
    type: 'stream',
    region: 'isan',
    province: 'อีสาน',
    category: 'lukthung',
    name: 'ลูกทุ่งหมอลำ กันตรึม 24 ชม.',
    desc: 'ลูกทุ่งหมอลำมันส์ๆ ฟังเพลิน ม่วนซื่นตลอดทั้งวัน',
    badge: 'หมอลำ 🎶',
    emoji: '🪕',
    logo: '',
    url: 'https://inter.lannaradio.com/radio/8040/radio.mp3',
    color: 'from-rose-500 to-orange-500',
  },
  {
    id: 'isan_enjoy',
    type: 'stream',
    region: 'isan',
    province: 'อีสาน',
    category: 'lukthung',
    name: 'Northeast Enjoy Music (อีสาน)',
    desc: 'คลื่นเพลงลูกทุ่งอีสานอินดี้ ม่วนๆ ฟังเพลินทั้งวัน',
    badge: 'อีสานอินดี้',
    emoji: '🎤',
    logo: '',
    url: 'https://radio10.plathong.net/7084/stream.mp3',
    color: 'from-orange-500 to-amber-500',
  },
  {
    id: 'prd_korat',
    type: 'stream',
    region: 'isan',
    province: 'นครราชสีมา',
    category: 'local',
    name: 'สวท.นครราชสีมา FM 105.25 MHz',
    desc: 'วิทยุท้องถิ่นเมืองย่าโม โคราช ข่าวสารภาคอีสาน & เพลงไทย',
    badge: 'โคราช',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/nma_fm105_25',
    color: 'from-orange-500 to-red-500',
  },
  {
    id: 'prd_buriram',
    type: 'stream',
    region: 'isan',
    province: 'บุรีรัมย์',
    category: 'local',
    name: 'สวท.บุรีรัมย์ FM 101.75 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.บุรีรัมย์',
    badge: 'บุรีรัมย์',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/brm_fm101_75',
    color: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'konsurin_radio',
    type: 'stream',
    region: 'isan',
    province: 'สุรินทร์',
    category: 'lukthung',
    name: 'คนสุรินทร์ เรดิโอ (สุรินทร์)',
    desc: 'วิทยุลูกทุ่ง-กันตรึม-เพื่อชีวิต ของพี่น้องชาวสุรินทร์',
    badge: 'สุรินทร์ 🐘',
    emoji: '🐘',
    logo: '',
    url: 'https://radio10.plathong.net/7230/stream.mp3',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'prd_surin',
    type: 'stream',
    region: 'isan',
    province: 'สุรินทร์',
    category: 'local',
    name: 'สวท.สุรินทร์ FM 97.5 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.สุรินทร์',
    badge: 'สุรินทร์',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/srn_fm97_5',
    color: 'from-yellow-500 to-orange-500',
  },
  {
    id: 'prd_sisaket',
    type: 'stream',
    region: 'isan',
    province: 'ศรีสะเกษ',
    category: 'local',
    name: 'สวท.ศรีสะเกษ FM 100.25 MHz',
    desc: 'วิทยุท้องถิ่น จ.ศรีสะเกษ ข่าวสารอีสานใต้',
    badge: 'ศรีสะเกษ',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/ssk_fm100_25',
    color: 'from-rose-500 to-pink-600',
  },
  {
    id: 'prd_sakonnakhon',
    type: 'stream',
    region: 'isan',
    province: 'สกลนคร',
    category: 'local',
    name: 'สวท.สกลนคร FM 91.25 MHz',
    desc: 'วิทยุท้องถิ่น จ.สกลนคร แดนธรรมะและวัฒนธรรมภูไท',
    badge: 'สกลนคร',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/snk_fm91_25',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'prd_nongkhai',
    type: 'stream',
    region: 'isan',
    province: 'หนองคาย',
    category: 'local',
    name: 'สวท.หนองคาย FM 90.5 MHz',
    desc: 'สถานีวิทยุท้องถิ่นริมโขง จ.หนองคาย',
    badge: 'หนองคาย',
    emoji: '🌊',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/nki_fm90_5',
    color: 'from-sky-500 to-blue-600',
  },
  {
    id: 'prd_loei',
    type: 'stream',
    region: 'isan',
    province: 'เลย',
    category: 'local',
    name: 'สวท.เลย FM 95.25 MHz',
    desc: 'วิทยุท้องถิ่นเมืองทะเลภูเขา จ.เลย',
    badge: 'เลย',
    emoji: '⛰️',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/lei_fm95_25',
    color: 'from-indigo-500 to-violet-600',
  },
  {
    id: 'mommaem_nkp',
    type: 'stream',
    region: 'isan',
    province: 'นครพนม',
    category: 'lukthung',
    name: 'หม่อมแม่ม เรดิโอ (นครพนม)',
    desc: 'คลื่นเพลงลูกทุ่ง-หมอลำ ริมฝั่งโขง จ.นครพนม',
    badge: 'นครพนม',
    emoji: '🎶',
    logo: '',
    url: 'https://radio.garden/api/ara/content/listen/JQQSk8M9/channel.mp3',
    color: 'from-pink-500 to-purple-600',
  },

  // =========================================================
  // 🏛️ ภาคกลาง & ตะวันตก (6 สถานี — Verified HTTPS 200 OK)
  // =========================================================
  {
    id: 'lopburi_1197',
    type: 'stream',
    region: 'central',
    province: 'ลพบุรี',
    category: 'local',
    name: 'วิทยุ มทบ.13 ลพบุรี AM 1197',
    desc: 'สถานีวิทยุท้องถิ่น จ.ลพบุรี ข่าวสาร-ลูกทุ่ง-เพื่อชีวิต',
    badge: 'ลพบุรี',
    emoji: '📻',
    logo: '',
    url: 'https://mdr13.ddns.net/radio/am1197',
    color: 'from-amber-600 to-orange-700',
  },
  {
    id: 'prd_phetchaburi',
    type: 'stream',
    region: 'central',
    province: 'เพชรบุรี',
    category: 'local',
    name: 'สวท.เพชรบุรี FM 95.75 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.เพชรบุรี',
    badge: 'เพชรบุรี',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/pbi_fm95_75',
    color: 'from-teal-500 to-cyan-600',
  },
  {
    id: 'huahin_radio',
    type: 'stream',
    region: 'central',
    province: 'หัวหิน',
    category: 'local',
    name: 'Hua Hin Radio (หัวหิน ประจวบฯ)',
    desc: 'คลื่นเพลงเพราะบรรยากาศทะเลหัวหิน ฟังสบายตลอดวัน',
    badge: 'หัวหิน 🏖️',
    emoji: '🏖️',
    logo: '',
    url: 'https://radio10.plathong.net/7008/stream.mp3',
    color: 'from-sky-400 to-cyan-500',
  },
  {
    id: 'surf_1025',
    type: 'stream',
    region: 'central',
    province: 'หัวหิน-ชะอำ',
    category: 'thai',
    name: 'Surf Radio 102.5 FM (หัวหิน-ชะอำ)',
    desc: 'คลื่นเพลงป๊อป-ร็อค-ฟังชิลล์ ยอดนิยมฝั่งชะอำ-หัวหิน',
    badge: 'ชะอำ 102.5',
    emoji: '🏄',
    logo: 'https://surf.radio/favicon.ico',
    url: 'https://stream.surf.radio/surf1025',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'viewpoint_9375',
    type: 'stream',
    region: 'central',
    province: 'ภาคกลาง',
    category: 'lukthung',
    name: 'Top Viewpoint Radio 93.75 FM',
    desc: 'คลื่นเพลงไทย-ลูกทุ่งฟังเพลิน ประจำภูมิภาคกลาง',
    badge: 'FM 93.75',
    emoji: '🎵',
    logo: '',
    url: 'https://radio9.plathong.net/7146/stream.mp3',
    color: 'from-purple-500 to-pink-500',
  },
  {
    id: 'watpa_saingam',
    type: 'stream',
    region: 'central',
    province: 'กำแพงเพชร',
    category: 'dhamma',
    name: 'ธรรมะวัดป่าไทรงาม FM 98.25 (กำแพงเพชร)',
    desc: 'ธรรมะสายวัดป่า ฟังสงบใจ ผ่อนคลาย 24 ชม.',
    badge: 'ธรรมะวัดป่า',
    emoji: '🌿',
    logo: '',
    url: 'https://radio10.plathong.net/7110/;stream.mp3',
    color: 'from-teal-500 to-emerald-600',
  },

  // =========================================================
  // 🌊 ภาคตะวันออก (6 สถานี — Verified HTTPS 200 OK)
  // =========================================================
  {
    id: 'prd_chonburi',
    type: 'stream',
    region: 'east',
    province: 'ชลบุรี',
    category: 'local',
    name: 'สวท.ชลบุรี FM 99.75 MHz',
    desc: 'ข่าวสารภาคตะวันออก จ.ชลบุรี-ศรีราชา-บางแสน',
    badge: 'ชลบุรี',
    emoji: '📡',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/cbi_fm99_75',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    id: 'prd_rayong',
    type: 'stream',
    region: 'east',
    province: 'ระยอง',
    category: 'local',
    name: 'สวท.ระยอง FM 91.75 MHz',
    desc: 'สถานีวิทยุกระจายเสียงแห่งประเทศไทย จ.ระยอง',
    badge: 'ระยอง',
    emoji: '📻',
    logo: '',
    url: 'https://radio-org-01-ott.prd.go.th/ryg_fm91_75',
    color: 'from-emerald-500 to-sky-600',
  },
  {
    id: 'city_pattaya',
    type: 'stream',
    region: 'east',
    province: 'พัทยา',
    category: 'local',
    name: 'City Radio Pattaya 90.25 FM',
    desc: 'คลื่นฮิตประจำเมืองพัทยา เพลงเพราะ & ข่าวท้องถิ่น',
    badge: 'พัทยา 90.25',
    emoji: '🌴',
    logo: 'https://www.cityradiopattaya.com/wp-content/uploads/2022/01/logo.png',
    url: 'https://media.onair.one:8200/stream/1/',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    id: 'sunshine_pattaya',
    type: 'stream',
    region: 'east',
    province: 'พัทยา',
    category: 'thai',
    name: 'Sunshine Radio Pattaya (พัทยา)',
    desc: 'คลื่นเพลงไทย-สากลยอดฮิตของชาวชลบุรีและพัทยา',
    badge: 'พัทยา ☀️',
    emoji: '☀️',
    logo: '',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8030',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'fabulous_103',
    type: 'stream',
    region: 'east',
    province: 'พัทยา',
    category: 'local',
    name: 'Fabulous 103 FM (พัทยา)',
    desc: 'ข่าวท้องถิ่นพัทยา พยากรณ์อากาศ และเพลงฮิตสากล',
    badge: 'พัทยา 103',
    emoji: '🌊',
    logo: '',
    url: 'https://fabulous.thailandstreaming.net/fabulous.mp3',
    color: 'from-indigo-500 to-purple-500',
  },
  {
    id: 'pattaya_people',
    type: 'stream',
    region: 'east',
    province: 'พัทยา',
    category: 'local',
    name: 'Pattaya People 88.25 FM',
    desc: 'วิทยุชุมชนพัทยา ข่าวสารและเพลงคลาสสิกฟังสบาย',
    badge: 'พัทยา 88.25',
    emoji: '📻',
    logo: '',
    url: 'https://ppmgradio.thailandstreaming.net/yes2day.mp3',
    color: 'from-sky-500 to-indigo-500',
  },

  // =========================================================
  // 🏙️ กรุงเทพฯ & ส่วนกลาง (23 สถานี — Verified HTTPS 200 OK)
  // =========================================================
  {
    id: 'cool_93',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'COOLfahrenheit 93',
    desc: 'เพลงไทยสตริงเพราะๆ ฟังสบายยอดนิยมอันดับ 1',
    badge: 'ฮิตสุด 🔥',
    emoji: '🎵',
    logo: 'https://www.google.com/s2/favicons?domain=coolism.net&sz=128',
    url: 'https://coolism-web3rd.cdn.byteark.com/stream/1/',
    color: 'from-sky-400 to-blue-500',
  },
  {
    id: 'fm91_bkk',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'news',
    name: 'สวพ.FM91 (จราจร & ข่าว กทม.)',
    desc: 'รายงานจราจร ข่าวด่วน ของหายได้คืน และเพลงเพราะ 24 ชม.',
    badge: 'FM 91 🚦',
    emoji: '🚦',
    logo: '',
    url: 'https://www.fm91bkk.com:8900/;stream.mp3',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'great_93',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'Great 93 FM',
    desc: 'เพลงไทย-สากลเพราะๆ ฟังเพลินต่อเนื่อง',
    badge: 'ฮิต 93',
    emoji: '🎶',
    logo: 'https://static.mytuner.mobi/media/tvos_radios/682/great-online-thailand.5a600f1b.png',
    url: 'https://radio.vpsthai.net/proxy/chydhnxz/stream/1/',
    color: 'from-blue-500 to-indigo-500',
  },
  {
    id: 'top_935',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: '93.5 Top Radio FM',
    desc: 'เพลงฮิตติดชาร์ต-ย้อนยุค ฟังเพลินตลอดวัน',
    badge: 'ไทยป๊อป',
    emoji: '📻',
    logo: '',
    url: 'https://a10.asurahosting.com:8250/radio.mp3',
    color: 'from-rose-400 to-pink-500',
  },
  {
    id: 'good_fm',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'Good FM Thailand',
    desc: 'เพลงเพราะอารมณ์ดี ฟังสบายได้ทุกเวลา',
    badge: 'ฟังสบาย',
    emoji: '🌸',
    logo: '',
    url: 'https://a.hostpleng.cloud/8062/live.mp3',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    id: 'mun_88',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'MUN Forward Xtra 88',
    desc: 'เพลงฮิตติดกระแส ฟังมันส์ 24 ชม.',
    badge: 'ฮิต 88',
    emoji: '🎧',
    logo: 'https://live.munforward.com/assets/img/head-logo-2-1.png',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8795',
    color: 'from-purple-500 to-fuchsia-500',
  },
  {
    id: 'mun_103',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'MUN Forward 103 FM',
    desc: 'คลื่นเพลงไทยสตริงเพราะๆ ต่อเนื่องไม่ขาดตอน',
    badge: 'FM 103',
    emoji: '🎶',
    logo: 'https://live.munforward.com/assets/img/head-logo-1.png',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8730',
    color: 'from-pink-500 to-rose-500',
  },
  {
    id: 'green_104',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: '104 Green FM (เพลงเพราะ 24 ชม.)',
    desc: 'รวมเพลงไทยฟังสบาย คลายเหนื่อยจากการทำงาน',
    badge: 'ฟังชิลล์',
    emoji: '💚',
    logo: '',
    url: 'https://radio14.plathong.net/7072/stream.mp3',
    color: 'from-green-400 to-emerald-500',
  },
  {
    id: 'req_lukthung',
    type: 'stream',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'lukthung',
    name: 'ลูกทุ่ง 24 ชม. (RequestRadio)',
    desc: 'เพลงลูกทุ่งฮิตติดหู ฟังเพลินทั้งวัน',
    badge: 'ลูกทุ่ง 🎤',
    emoji: '🎤',
    logo: 'https://requestradio.in.th/looktung/wp-content/uploads/2017/10/icon.png',
    url: 'https://ozone2.javmemory.com/Looktung.mp3',
    color: 'from-amber-400 to-yellow-500',
  },
  {
    id: 'sabaidee_radio',
    type: 'stream',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'lukthung',
    name: 'สบายดี เรดิโอ (ลูกทุ่ง-เพลงฮิต)',
    desc: 'คลื่นลูกทุ่งฟังสบาย เพลงฮิตโดนใจ 24 ชม.',
    badge: 'สบายดี 🌼',
    emoji: '🌼',
    logo: '',
    url: 'https://radio9.plathong.net/7264/stream.mp3',
    color: 'from-teal-400 to-emerald-500',
  },
  {
    id: 'keangun_radio',
    type: 'stream',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'lukthung',
    name: 'เขียนกันเรดิโอ (Keangun)',
    desc: 'คลื่นเพลงลูกทุ่ง-เพลงไทยสุดคลาสสิก',
    badge: 'คลาสสิก',
    emoji: '📻',
    logo: 'https://www.keangun.com/sites/default/files/logo_0_0.png',
    url: 'https://radio9.plathong.net/7054/;stream.mp3',
    color: 'from-amber-500 to-orange-600',
  },
  {
    id: 'phueanpleng',
    type: 'stream',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'lukthung',
    name: 'เพื่อนเพลงสเตชั่น',
    desc: 'คลื่นลูกทุ่ง-สตริง-เพื่อชีวิต เพื่อนคู่หูตลอดการเดินทาง',
    badge: 'เพื่อนเพลง',
    emoji: '🎶',
    logo: '',
    url: 'https://radio14.plathong.net/7060/stream.mp3',
    color: 'from-orange-400 to-rose-500',
  },
  {
    id: 'soraya_radio',
    type: 'stream',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'lukthung',
    name: 'โสรยา เรดิโอ (ลูกทุ่ง-เพลงฮิต)',
    desc: 'สถานีเพลงลูกทุ่งเพราะๆ ฟังเพลินได้ทุกช่วงเวลา',
    badge: 'ลูกทุ่ง',
    emoji: '🌸',
    logo: '',
    url: 'https://radio14.plathong.net/7146/stream.mp3',
    color: 'from-pink-400 to-fuchsia-500',
  },
  {
    id: 'req_forlife',
    type: 'stream',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'forlife',
    name: 'เพื่อชีวิต 24 ชม. (RequestRadio)',
    desc: 'รวมเพลงเพื่อชีวิตคลาสสิกและเพื่อชีวิตแดนใต้',
    badge: 'เพื่อชีวิต 🔥',
    emoji: '🪕',
    logo: 'https://requestradio.in.th/forlife/wp-content/uploads/2016/07/icon.png',
    url: 'https://ozone2.javmemory.com/Forlife.mp3',
    color: 'from-orange-500 to-amber-600',
  },
  {
    id: 'voice_navy',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'local',
    name: 'สถานีวิทยุเสียงจากทหารเรือ (ส.ทร.)',
    desc: 'ข่าวสาร กองทัพเรือ พยากรณ์คลื่นลมทะเล และเพลงเพราะ',
    badge: 'ส.ทร. ⚓',
    emoji: '⚓',
    logo: '',
    url: 'https://radio12.plathong.net/7346/stream.mp3',
    color: 'from-blue-600 to-slate-700',
  },
  {
    id: 'family_106',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'news',
    name: '106 Family News & Talk',
    desc: 'รายการทอล์ก สาระสุขภาพ ครอบครัว และข่าวเด่น',
    badge: 'ทอล์กสด 🎙️',
    emoji: '🎙️',
    logo: 'https://static.mytuner.mobi/media/tvos_radios/5vfxsvfwzgqm.png',
    url: 'https://radio11.plathong.net/7138/;stream.mp3',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    id: 'qfm_97',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'news',
    name: '97 QFM ข่าวสาร & สาระรอบโลก',
    desc: 'ทอล์กข่าวสาร สาระความรู้ และอัปเดตเรื่องน่าสนใจ',
    badge: 'สาระข่าว',
    emoji: '📰',
    logo: '',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8610',
    color: 'from-indigo-500 to-purple-600',
  },
  {
    id: 'thestandard_podcast',
    type: 'external',
    region: 'bangkok',
    province: 'ทั่วไทย',
    category: 'news',
    name: 'THE STANDARD Podcast (ทางการ)',
    desc: 'รวมพอดแคสต์ดัง The Secret Sauce, คำนี้ดี, R U OK',
    badge: 'Podcast 🎧',
    emoji: '🎧',
    logo: 'https://www.google.com/s2/favicons?domain=thestandard.co&sz=128',
    url: 'https://thestandard.co/podcast',
    color: 'from-slate-700 to-slate-900',
  },
  {
    id: 'bkk_fm',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'BKK.FM Pop & Beat (สายวิ่ง)',
    desc: 'จังหวะสนุกคึกคัก เหมาะสำหรับวิ่งเอาหน้า 🏃‍♀️',
    badge: 'สายวิ่ง 🏃',
    emoji: '⚡',
    logo: 'https://bkk.fm/images/favicons/favicon-32x32.png',
    url: 'https://rsas.bkk.fm/radio',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'friends_bkk',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'Friends Bangkok (Easy Listening)',
    desc: 'เพลงสากลฟังสบาย Smooth Pop สไตล์คาเฟ่หรู',
    badge: 'สากลสบายๆ',
    emoji: '☕',
    logo: 'https://www.friendsbangkok.com/directory_template_frontend/img/fav.png',
    url: 'https://c14.radioboss.fm:8369/stream',
    color: 'from-indigo-400 to-sky-500',
  },
  {
    id: 'bcr_lounge',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'Bangkok Community Lounge',
    desc: 'อินดี้ & คาเฟ่เลานจ์สุดโมเดิร์น',
    badge: 'คาเฟ่ ✨',
    emoji: '🎧',
    logo: 'https://unify-fm-bucket.s3.us-west-2.amazonaws.com/bangkok_community_radio_logo.jpg',
    url: 'https://bcr.radiocult.fm/stream',
    color: 'from-indigo-400 to-violet-500',
  },
  {
    id: 'love_93',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'Love Radio 93 FM',
    desc: 'เพลงรักหวานซึ้ง ฟังสบายตลอด 24 ชม.',
    badge: 'เพลงรัก 💕',
    emoji: '💕',
    logo: '',
    url: 'https://media.onair.one:8090/onair',
    color: 'from-rose-400 to-pink-500',
  },
  {
    id: 'beats_fm',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: 'BEATs FM Thailand',
    desc: 'เพลงฮิตจังหวะสนุก สดชื่นมีพลังตลอดวัน',
    badge: 'จังหวะมันส์',
    emoji: '🔥',
    logo: '',
    url: 'https://radio14.plathong.net/7208/;stream.mp3',
    color: 'from-fuchsia-500 to-purple-600',
  },
  {
    id: 'yes_106',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'thai',
    name: '106 Yes Radio',
    desc: 'รวมเพลงฮิตติดหู ฟังเพลินทั้งไทยและสากล',
    badge: 'FM 106',
    emoji: '🎵',
    logo: '',
    url: 'https://4096.radio2.thzhost.com/;stream',
    color: 'from-sky-500 to-blue-600',
  },

  // =========================================================
  // 🙏 ธรรมะ & พุทธวจน (Verified 200 OK + Official Link)
  // =========================================================
  {
    id: 'watnapp_official',
    type: 'external',
    region: 'central',
    province: 'ปทุมธานี',
    category: 'dhamma',
    name: 'วิทยุพุทธวจน วัดนาป่าพง (ทางการ)',
    desc: 'เปิดฟังพุทธวจน 24 ชม. จากเว็บไซต์ทางการวัดนาป่าพง',
    badge: 'พุทธวจน 🙏',
    emoji: '☸️',
    logo: 'https://www.google.com/s2/favicons?domain=watnapp.com&sz=128',
    url: 'https://watnapp.com/radio',
    color: 'from-amber-500 to-orange-500',
  },
  {
    id: 'ban_dhamma',
    type: 'stream',
    region: 'bangkok',
    province: 'กรุงเทพฯ',
    category: 'dhamma',
    name: 'บ้านธัมมะ (มูลนิธิศึกษาพระพุทธศาสนา)',
    desc: 'สนทนาธรรมและเผยแพร่พระธรรมคำสอน 24 ชม.',
    badge: 'ธรรมะสด 🙏',
    emoji: '🪷',
    logo: 'https://www.google.com/s2/favicons?domain=dhammahome.com&sz=128',
    url: 'https://radio10.plathong.net/7238/;stream.mp3',
    color: 'from-yellow-500 to-amber-500',
  },
  {
    id: 'sangkathan_dhamma',
    type: 'stream',
    region: 'central',
    province: 'นนทบุรี',
    category: 'dhamma',
    name: 'สังฆทานธรรม คลื่นขาวชาวพุทธ',
    desc: 'เสียงธรรมเทศนา สวดมนต์ และธรรมะกล่อมใจ',
    badge: 'คลื่นขาว',
    emoji: '🕯️',
    logo: '',
    url: 'https://cdn-th2.livestreaming.in.th/shoutcast/8615',
    color: 'from-amber-400 to-yellow-600',
  },

  // =========================================================
  // 🌿 สปา & ธรรมชาติเกาะสมุย (Built-in Web Audio, 100% Reliable)
  // =========================================================
  {
    id: 'spa_ocean',
    type: 'ambient',
    ambientKind: 'ocean',
    region: 'south',
    province: 'เกาะสมุย',
    category: 'spa',
    name: 'คลื่นทะเลหาดเฉวง สมุย',
    desc: 'เสียงคลื่นทะเลนุ่มๆ ผ่อนคลายสไตล์สปาเกาะสมุย',
    badge: 'สปา 🌊',
    emoji: '🌊',
    logo: '',
    color: 'from-cyan-400 to-teal-500',
  },
  {
    id: 'spa_aroma',
    type: 'ambient',
    ambientKind: 'spa',
    region: 'south',
    province: 'เกาะสมุย',
    category: 'spa',
    name: 'IRIS Spa Aroma 432Hz',
    desc: 'คลื่นเสียงบำบัดอโรม่านุ่มละมุน ลดความเครียด',
    badge: 'บำบัด 🌿',
    emoji: '🪷',
    logo: '',
    color: 'from-fuchsia-400 to-purple-500',
  },
  {
    id: 'spa_rain',
    type: 'ambient',
    ambientKind: 'rain',
    region: 'south',
    province: 'เกาะสมุย',
    category: 'spa',
    name: 'ฝนตกเบาๆ ผ่อนคลายก่อนนอน',
    desc: 'เสียงฝนพรำนุ่มๆ ช่วยพักสายตาและหลับสบาย',
    badge: 'หลับสบาย 🌙',
    emoji: '🌧️',
    logo: '',
    color: 'from-slate-400 to-indigo-500',
  },
];

function StationLogo({ station, size = 'md', pulse = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => {
    setImgFailed(false);
  }, [station?.logo]);

  const sizeClass =
    size === 'lg'
      ? 'w-14 h-14 text-2xl rounded-2xl'
      : size === 'sm'
      ? 'w-9 h-9 text-base rounded-xl'
      : 'w-11 h-11 text-lg rounded-2xl';

  if (station?.logo && !imgFailed) {
    return (
      <div
        className={`${sizeClass} bg-white border border-purple-100 p-1 flex items-center justify-center shrink-0 shadow-xs overflow-hidden ${
          pulse ? 'ring-2 ring-rose-300' : ''
        }`}
      >
        <img
          src={station.logo}
          alt={station.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain rounded-lg"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} bg-gradient-to-br ${
        station?.color || 'from-purple-400 to-pink-400'
      } text-white flex items-center justify-center shrink-0 shadow-xs ${pulse ? 'animate-pulse' : ''}`}
    >
      {station?.emoji || '🎧'}
    </div>
  );
}

function startAmbientSynth(kind, volume = 0.6) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});

  const master = ctx.createGain();
  master.gain.value = Math.max(0.05, Math.min(1, volume)) * 0.35;
  master.connect(ctx.destination);

  const nodes = [];

  if (kind === 'ocean' || kind === 'rain') {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 2.5;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'ocean' ? 'lowpass' : 'bandpass';
    filter.frequency.value = kind === 'ocean' ? 420 : 1200;
    filter.Q.value = kind === 'ocean' ? 0.7 : 0.6;

    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.65;

    if (kind === 'ocean') {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 0.35;
      lfo.connect(lfoGain);
      lfoGain.connect(waveGain.gain);
      lfo.start();
      nodes.push(lfo);
    }

    noise.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(master);
    noise.start();
    nodes.push(noise);
  } else {
    const freqs = [216, 324, 432, 648];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = idx === 0 ? 0.28 : 0.14 / (idx + 1);

      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.frequency.value = 0.1 + idx * 0.05;
      lfoG.gain.value = g.gain.value * 0.4;
      lfo.connect(lfoG);
      lfoG.connect(g.gain);
      lfo.start();

      osc.connect(g);
      g.connect(master);
      osc.start();
      nodes.push(osc, lfo);
    });
  }

  return {
    setVolume: (v) => {
      master.gain.setTargetAtTime(Math.max(0, Math.min(1, v)) * 0.35, ctx.currentTime, 0.08);
    },
    stop: () => {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {}
      });
      ctx.close().catch(() => {});
    },
  };
}

export default function IrisRadioPlayer({ isOpen, onClose, onOpen }) {
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStation, setActiveStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [errorMsg, setErrorMsg] = useState('');

  const audioRef = useRef(null);
  const synthRef = useRef(null);

  const stopAllAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    if (synthRef.current) {
      synthRef.current.stop();
      synthRef.current = null;
    }
    setIsPlaying(false);
    setIsBuffering(false);
  };

  useEffect(() => {
    return () => stopAllAudio();
  }, []);

  useEffect(() => {
    const effectiveVol = muted ? 0 : volume;
    if (audioRef.current) audioRef.current.volume = effectiveVol;
    if (synthRef.current) synthRef.current.setVolume(effectiveVol);
  }, [volume, muted]);

  const playStation = async (station) => {
    if (!station) return;
    if (station.type === 'external' && station.url) {
      window.open(station.url, '_blank', 'noopener,noreferrer');
      return;
    }
    setErrorMsg('');
    stopAllAudio();
    setActiveStation(station);

    if (station.type === 'ambient') {
      try {
        const synth = startAmbientSynth(station.ambientKind, muted ? 0 : volume);
        synthRef.current = synth;
        setIsPlaying(true);
      } catch {
        setErrorMsg('อุปกรณ์ไม่รองรับเสียงสังเคราะห์');
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    setIsBuffering(true);
    try {
      audio.src = station.url;
      audio.volume = muted ? 0 : volume;
      await audio.play();
      setIsPlaying(true);
      setIsBuffering(false);
    } catch {
      setIsBuffering(false);
      setIsPlaying(false);
      setErrorMsg('เชื่อมต่อสถานีนี้ไม่สำเร็จ ลองเปลี่ยนช่องอื่นดูนะคะ 📻');
    }
  };

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return IRIS_RADIO_STATIONS.filter((s) => {
      if (selectedRegion !== 'all' && s.region !== selectedRegion) return false;
      if (selectedCategory !== 'all' && s.category !== selectedCategory) return false;
      if (q) {
        const hay = `${s.name} ${s.desc} ${s.province || ''} ${s.badge || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedRegion, selectedCategory, searchQuery]);

  const regionCounts = useMemo(() => {
    const counts = { all: IRIS_RADIO_STATIONS.length };
    IRIS_RADIO_STATIONS.forEach((s) => {
      counts[s.region] = (counts[s.region] || 0) + 1;
    });
    return counts;
  }, []);

  const handleTogglePlay = async () => {
    if (!activeStation) {
      const firstPlayable = filteredStations.find((s) => s.type !== 'external') || IRIS_RADIO_STATIONS[0];
      playStation(firstPlayable);
      return;
    }
    if (isPlaying) {
      if (activeStation.type === 'ambient') {
        if (synthRef.current) {
          synthRef.current.stop();
          synthRef.current = null;
        }
        setIsPlaying(false);
      } else if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    } else {
      playStation(activeStation);
    }
  };

  const handleNextStation = () => {
    const pool = filteredStations.filter((s) => s.type !== 'external');
    const playable = pool.length > 0 ? pool : IRIS_RADIO_STATIONS.filter((s) => s.type !== 'external');
    if (!activeStation) {
      playStation(playable[0]);
      return;
    }
    const idx = playable.findIndex((s) => s.id === activeStation.id);
    const next = playable[(idx + 1) % playable.length];
    playStation(next);
  };

  const handleCloseCompletely = () => {
    stopAllAudio();
    setActiveStation(null);
  };

  return (
    <>
      <audio
        ref={audioRef}
        playsInline
        onPlaying={() => {
          setIsBuffering(false);
          setIsPlaying(true);
        }}
        onWaiting={() => setIsBuffering(true)}
        onError={() => {
          setIsBuffering(false);
          setIsPlaying(false);
          setErrorMsg('สัญญาณสถานีขัดข้องชั่วคราว ลองแตะเปลี่ยนช่องถัดไปนะคะ');
        }}
        className="hidden"
      />

      {/* Persistent Floating Mini Player */}
      {activeStation && !isOpen && (
        <div className="fixed bottom-[82px] left-1/2 -translate-x-1/2 z-[85] w-[calc(100%-24px)] max-w-md animate-in slide-in-from-bottom-4">
          <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-purple-200 shadow-xl shadow-purple-200/50 px-3 py-2 flex items-center gap-2.5">
            <button type="button" onClick={onOpen} className="cursor-pointer shrink-0">
              <StationLogo station={activeStation} size="sm" pulse={isPlaying} />
            </button>
            <button type="button" onClick={onOpen} className="flex-1 min-w-0 text-left cursor-pointer">
              <div className="text-xs font-black text-slate-900 truncate flex items-center gap-1.5">
                {isPlaying && (
                  <span className="inline-flex items-end gap-[2px] h-3 shrink-0">
                    <span className="w-[2.5px] h-2 bg-rose-500 rounded-full animate-bounce" />
                    <span className="w-[2.5px] h-3 bg-purple-500 rounded-full animate-pulse" />
                    <span className="w-[2.5px] h-1.5 bg-teal-500 rounded-full animate-bounce" />
                  </span>
                )}
                <span className="truncate">{activeStation.name}</span>
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {isBuffering ? 'กำลังเชื่อมต่อสัญญาณ...' : isPlaying ? 'กำลังเล่น • แตะเพื่อเปลี่ยนช่อง' : 'หยุดชั่วคราว'}
              </div>
            </button>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleTogglePlay}
                className="w-8 h-8 rounded-full bg-gradient-to-r from-rose-400 to-purple-500 text-white flex items-center justify-center shadow-xs cursor-pointer"
                aria-label={isPlaying ? 'หยุด' : 'เล่น'}
              >
                {isBuffering ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isPlaying ? (
                  <Pause size={14} className="fill-current" />
                ) : (
                  <Play size={14} className="fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleNextStation}
                className="w-8 h-8 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-700 flex items-center justify-center cursor-pointer"
                title="ช่องถัดไป"
              >
                <SkipForward size={14} />
              </button>
              <button
                type="button"
                onClick={handleCloseCompletely}
                className="w-7 h-7 rounded-full hover:bg-slate-100 text-slate-400 flex items-center justify-center cursor-pointer"
                title="ปิดวิทยุ"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Modern Pastel Radio & Regional Local Stations Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[125] bg-slate-900/45 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
          onClick={onClose}
        >
          <div
            className="w-full sm:max-w-lg max-h-[92vh] bg-gradient-to-b from-[#fff9fc] via-[#f6f3ff] to-[#eefaf7] text-slate-800 rounded-t-[32px] sm:rounded-[32px] border border-purple-200/80 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-3.5 border-b border-purple-100 bg-white/85 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 via-purple-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-purple-200">
                  <Headphones size={20} />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900 leading-tight flex items-center gap-1.5">
                    IRIS Radio ทั่วไทย
                    <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-black">
                      {IRIS_RADIO_STATIONS.length} สถานี
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    วิทยุท้องถิ่นเลือกภาคได้ • ใต้ เหนือ อีสาน กลาง ตะวันออก กทม.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-purple-50 hover:bg-purple-100 flex items-center justify-center text-slate-600 cursor-pointer"
                title="พับเก็บเป็นแถบเล็ก (เพลงเล่นต่อ)"
              >
                <X size={18} />
              </button>
            </div>

            {/* Now Playing Card */}
            <div className="px-4 pt-3 shrink-0">
              <div className="rounded-3xl bg-white border border-purple-100 p-3.5 shadow-sm space-y-2.5">
                <div className="flex items-center gap-3">
                  <StationLogo station={activeStation} size="lg" pulse={isPlaying} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-purple-600 flex items-center gap-1">
                      <Radio size={12} />
                      {isBuffering ? 'กำลังเชื่อมต่อ...' : isPlaying ? 'กำลังออกอากาศสด' : 'เลือกช่องที่ต้องการฟัง'}
                      {activeStation?.province && (
                        <span className="ml-1 text-[10px] font-bold text-slate-500">• 📍 {activeStation.province}</span>
                      )}
                    </div>
                    <div className="text-sm font-black text-slate-900 truncate">
                      {activeStation?.name || 'แตะเลือกสถานีหรือเลือกภาคด้านล่าง'}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {activeStation?.desc || 'เปิดฟังคลอแล้วพับจอไปวิ่งหรือช้อปต่อได้ทันที'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="w-11 h-11 rounded-2xl bg-gradient-to-r from-rose-400 via-pink-500 to-purple-500 text-white flex items-center justify-center shadow-md shadow-pink-200 shrink-0 cursor-pointer active:scale-95 transition-transform"
                  >
                    {isBuffering ? (
                      <Loader2 size={19} className="animate-spin" />
                    ) : isPlaying ? (
                      <Pause size={19} className="fill-current" />
                    ) : (
                      <Play size={19} className="fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                {/* Volume Control */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="text-slate-500 hover:text-purple-700 cursor-pointer"
                  >
                    {muted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    className="flex-1 accent-purple-500 h-1.5 bg-purple-100 rounded-lg cursor-pointer"
                  />
                  {activeStation && (
                    <button
                      type="button"
                      onClick={onClose}
                      className="text-[10.5px] font-black text-purple-600 bg-purple-50 hover:bg-purple-100 px-2.5 py-1 rounded-full cursor-pointer"
                    >
                      พับฟังต่อ ↘
                    </button>
                  )}
                </div>

                {errorMsg && (
                  <div className="text-[11px] font-bold text-rose-600 bg-rose-50 rounded-xl px-3 py-1.5">
                    {errorMsg}
                  </div>
                )}
              </div>
            </div>

            {/* Region Selector Row (เลือกภาค) */}
            <div className="px-4 pt-2.5 shrink-0 space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {IRIS_RADIO_REGIONS.map((reg) => {
                  const count = regionCounts[reg.id] || 0;
                  const active = selectedRegion === reg.id;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => setSelectedRegion(reg.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-black whitespace-nowrap cursor-pointer transition-all flex items-center gap-1 ${
                        active
                          ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-sm'
                          : 'bg-white border border-teal-100 text-slate-700 hover:bg-teal-50'
                      }`}
                    >
                      <span>{reg.label}</span>
                      <span
                        className={`text-[9.5px] px-1.5 py-0.2 rounded-full ${
                          active ? 'bg-white/25 text-white' : 'bg-teal-50 text-teal-700'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Category Pills + Quick Search */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {IRIS_RADIO_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xs'
                        : 'bg-white/90 border border-purple-100 text-slate-600 hover:bg-purple-50'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อสถานี หรือจังหวัด เช่น สมุย, สุราษฎร์, เชียงใหม่, โคราช..."
                  className="w-full pl-8 pr-8 py-1.5 rounded-xl bg-white border border-purple-100 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-purple-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Station List */}
            <div className="flex-1 overflow-y-auto px-4 py-2.5 space-y-2 pb-6">
              {filteredStations.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 bg-white/80 rounded-2xl border border-purple-100">
                  ไม่พบสถานีที่ตรงกับตัวกรอง ลองเลือก “🇹🇭 ทุกภาค” หรือล้างคำค้นหานะคะ
                </div>
              ) : (
                filteredStations.map((st) => {
                  const isCurrent = activeStation?.id === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => playStation(st)}
                      className={`w-full text-left rounded-2xl p-3 border transition-all flex items-center gap-3 cursor-pointer ${
                        isCurrent
                          ? 'bg-purple-50 border-purple-300 shadow-sm'
                          : 'bg-white/95 hover:bg-white border-purple-100/80'
                      }`}
                    >
                      <StationLogo station={st} size="md" pulse={isCurrent && isPlaying} />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-black text-slate-900 flex items-center gap-1.5 flex-wrap">
                          <span className="truncate">{st.name}</span>
                          <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-purple-100/80 text-purple-700 shrink-0">
                            {st.badge}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
                          {st.province && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-teal-700 shrink-0">
                              <MapPin size={10} />
                              {st.province} •
                            </span>
                          )}
                          <span className="truncate">{st.desc}</span>
                        </div>
                      </div>
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          isCurrent && isPlaying
                            ? 'bg-rose-500 text-white'
                            : 'bg-purple-50 text-purple-600'
                        }`}
                      >
                        {st.type === 'external' ? (
                          <ExternalLink size={14} />
                        ) : isCurrent && isBuffering ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isCurrent && isPlaying ? (
                          <Waves size={14} className="animate-pulse" />
                        ) : (
                          <Play size={14} className="fill-current ml-0.5" />
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
