import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  ShoppingBag,
  CalendarDays,
  ScanFace,
  Compass,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  X,
  Crown,
} from 'lucide-react';

const ONBOARDING_SLIDES = [
  {
    id: 'vip-shop',
    badgeTh: 'ยินดีต้อนรับสู่ IRIS VIP',
    badgeEn: 'WELCOME TO IRIS VIP',
    titleTh: 'ช้อปสกินแคร์แท้ & เช็กคอร์ส VIP',
    titleEn: 'Shop Skincare & Track VIP Courses',
    descTh:
      'สั่งซื้อครีมไอริสแท้ส่งด่วนเกาะสมุย พร้อมตรวจสอบจำนวนครั้งคอร์สคงเหลือ แต้มสะสม และสิทธิพิเศษสมาชิกได้ทุกที่ทุกเวลา',
    descEn:
      'Order authentic IRIS skincare with express Koh Samui delivery, track remaining facial sessions, VIP points, and exclusive rewards anytime.',
    accentFrom: '#D4AF37',
    accentTo: '#F59E0B',
    bgGlow: 'rgba(212,175,55,0.28)',
    icon: ShoppingBag,
    chipsTh: ['ครีมแท้ส่งด่วนสมุย', 'เช็กคอร์สคงเหลือ', 'สะสมแต้ม VIP'],
    chipsEn: ['Express Delivery', 'Live Course Balance', 'VIP Rewards'],
  },
  {
    id: 'smart-booking',
    badgeTh: 'จองคิวอัจฉริยะ 1 แตะ',
    badgeEn: '1-TAP SMART BOOKING',
    titleTh: 'จองคิวทำหน้าง่ายๆ พร้อมบัตร E-Ticket',
    titleEn: 'Instant Booking & Digital E-Ticket',
    descTh:
      'ดูตารางคิวว่างแบบเรียลไทม์ เลือกสาขา วัน–เวลา และบริการได้ทันที รับบัตรคิว QR พร้อมเสียง AI แจ้งเตือนยืนยันนัดหมาย',
    descEn:
      'View live room availability, pick your branch, date, and treatment in seconds, and receive an instant QR E-Ticket with voice confirmation.',
    accentFrom: '#38BDF8',
    accentTo: '#2563EB',
    bgGlow: 'rgba(56,189,248,0.26)',
    icon: CalendarDays,
    chipsTh: ['ดูคิวว่างสด 24 ชม.', 'บัตรคิว QR อัตโนมัติ', 'เสียง AI ยืนยันคิว'],
    chipsEn: ['24/7 Live Slots', 'Instant QR Ticket', 'AI Voice Confirm'],
  },
  {
    id: 'ai-beauty',
    badgeTh: 'เทคโนโลยีความงาม AI',
    badgeEn: 'NEXT-GEN BEAUTY AI',
    titleTh: 'AI วิเคราะห์ผิวหน้า & วิดีโอคอลปรึกษา',
    titleEn: 'AI Skin Analysis & Video Consult',
    descTh:
      'สแกนวิเคราะห์สภาพผิวด้วย AI พร้อมเสียงผู้เชี่ยวชาญแนะนำสกินแคร์เฉพาะคุณ ดูไพ่ทาโรต์ ทำนายไฝ และวิดีโอคอลปรึกษาร้านได้ทันที',
    descEn:
      'Scan your skin with AI for personalized skincare advice, enjoy Tarot & Facial Mole Fortune, or start a live HD Video Consultation from home.',
    accentFrom: '#F472B6',
    accentTo: '#9333EA',
    bgGlow: 'rgba(244,114,182,0.26)',
    icon: ScanFace,
    chipsTh: ['AI สแกนผิวพร้อมเสียง', 'วิดีโอคอลปรึกษาผิว', 'ดูไพ่ & ทำนายไฝ'],
    chipsEn: ['AI Skin Scan + Voice', 'HD Video Consult', 'Tarot & Mole AI'],
  },
  {
    id: 'samui-hub',
    badgeTh: 'คู่ใจคนเกาะสมุย',
    badgeEn: 'KOH SAMUI LIFESTYLE HUB',
    titleTh: 'ครบทุกไลฟ์สไตล์สมุยในแอปเดียว',
    titleEn: 'All-in-One Koh Samui Lifestyle',
    descTh:
      'เช็กพยากรณ์อากาศ–แจ้งเตือนค่า UV, ตารางเรือข้ามฟาก, รอบหนังเมเจอร์สมุย, วิทยุ 80+ สถานี, ทีวีสด และมินิเกมสะสมแต้ม',
    descEn:
      'Check live Samui weather & UV alerts, ferry timetables, Major Cineplex showtimes, 80+ Thai radio stations, live TV, and reward mini-games.',
    accentFrom: '#34D399',
    accentTo: '#0D9488',
    bgGlow: 'rgba(52,211,153,0.26)',
    icon: Compass,
    chipsTh: ['อากาศ & แจ้งเตือน UV', 'เรือสมุย & รอบหนัง', 'วิทยุ 80+ & ทีวีสด'],
    chipsEn: ['Weather & UV Alerts', 'Ferries & Cinema', '80+ Radio & Live TV'],
  },
];

export default function IrisOnboardingModal({ isOpen, onClose, onStartTour }) {
  const [idx, setIdx] = useState(0);
  const touchStartX = useRef(null);

  if (!isOpen || typeof document === 'undefined') return null;

  const isEn = (() => {
    try {
      return String(window.localStorage.getItem('iris_app_lang') || '').toLowerCase().startsWith('en');
    } catch {
      return false;
    }
  })();

  const slide = ONBOARDING_SLIDES[idx] || ONBOARDING_SLIDES[0];
  const IconComp = slide.icon;
  const isLast = idx === ONBOARDING_SLIDES.length - 1;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = (e.changedTouches?.[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (dx < -45 && idx < ONBOARDING_SLIDES.length - 1) setIdx((p) => p + 1);
    else if (dx > 45 && idx > 0) setIdx((p) => p - 1);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[340] flex items-center justify-center p-4 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-300"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="relative w-full max-w-md rounded-[32px] overflow-hidden border border-amber-300/35 shadow-[0_24px_80px_rgba(0,0,0,0.75)] flex flex-col text-white"
        style={{
          background: 'linear-gradient(165deg, #0D1938 0%, #091229 55%, #070E20 100%)',
        }}
      >
        {/* Dynamic Ambient Top Glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-64 rounded-full blur-3xl pointer-events-none transition-all duration-500"
          style={{ background: slide.bgGlow }}
        />

        {/* Top Bar: Brand + Skip */}
        <div className="relative z-10 px-5 pt-5 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/pwa-512.png"
              alt="IRIS"
              className="w-8 h-8 rounded-xl border border-amber-300/60 shadow-md object-cover"
            />
            <div>
              <div className="text-[11px] font-black tracking-[0.14em] text-amber-200 leading-none">
                IRIS QUEEN NATURE
              </div>
              <div className="text-[9.5px] text-slate-400 font-semibold mt-0.5">
                {idx + 1} / {ONBOARDING_SLIDES.length}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-slate-200 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{isEn ? 'Skip' : 'ข้าม'}</span>
            <X size={13} />
          </button>
        </div>

        {/* Hero Visual Card */}
        <div className="relative z-10 px-6 pt-5 pb-4 flex flex-col items-center text-center">
          <div
            className="relative w-28 h-28 rounded-[30px] flex items-center justify-center mb-5 shadow-2xl border border-white/25 transition-all duration-500"
            style={{
              background: `linear-gradient(135deg, ${slide.accentFrom} 0%, ${slide.accentTo} 100%)`,
              boxShadow: `0 18px 45px ${slide.bgGlow}`,
            }}
          >
            <IconComp size={50} strokeWidth={1.8} className="text-white drop-shadow-md" />
            <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#091229] border border-amber-300/70 flex items-center justify-center shadow-lg">
              <Crown size={15} className="text-amber-300" />
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/40 text-amber-200 text-[10px] font-black tracking-wider uppercase mb-3">
            <Sparkles size={11} />
            {isEn ? slide.badgeEn : slide.badgeTh}
          </span>

          <h2 className="text-xl sm:text-2xl font-black text-white leading-snug tracking-tight mb-2.5">
            {isEn ? slide.titleEn : slide.titleTh}
          </h2>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
            {isEn ? slide.descEn : slide.descTh}
          </p>

          {/* Feature Highlight Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 mt-4">
            {(isEn ? slide.chipsEn : slide.chipsTh).map((chip, cIdx) => (
              <span
                key={cIdx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 border border-white/15 text-[10.5px] font-bold text-slate-100"
              >
                <CheckCircle2 size={11} className="text-amber-300 shrink-0" />
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* Step Dots */}
        <div className="relative z-10 flex items-center justify-center gap-2 py-3">
          {ONBOARDING_SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                i === idx
                  ? 'w-7 bg-gradient-to-r from-amber-300 to-yellow-500 shadow-[0_0_10px_rgba(245,158,11,0.6)]'
                  : 'w-2 bg-white/25 hover:bg-white/40'
              }`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="relative z-10 px-6 pb-6 pt-2 space-y-2.5">
          {!isLast ? (
            <div className="flex items-center gap-2.5">
              {idx > 0 && (
                <button
                  type="button"
                  onClick={() => setIdx((p) => Math.max(0, p - 1))}
                  className="px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-slate-200 font-bold text-sm flex items-center justify-center gap-1 transition-all cursor-pointer active:scale-95"
                >
                  <ChevronLeft size={16} />
                  {isEn ? 'Back' : 'ย้อนกลับ'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIdx((p) => Math.min(ONBOARDING_SLIDES.length - 1, p + 1))}
                className="flex-1 py-3.5 rounded-2xl font-black text-sm text-slate-950 flex items-center justify-center gap-1.5 shadow-lg transition-all cursor-pointer active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #F8E6A0 0%, #D4AF37 60%, #E5B942 100%)',
                }}
              >
                <span>{isEn ? 'Next' : 'ถัดไป'}</span>
                <ChevronRight size={17} />
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  if (typeof onStartTour === 'function') onStartTour();
                  else onClose();
                }}
                className="w-full py-3.5 rounded-2xl font-black text-sm text-slate-950 flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(212,175,55,0.4)] transition-all cursor-pointer active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #F8E6A0 0%, #D4AF37 60%, #E5B942 100%)',
                }}
              >
                <Sparkles size={16} />
                <span>{isEn ? 'Start Interactive Tour' : 'เริ่มทัวร์สอนใช้งานแอป (5 ขั้นตอน)'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-slate-200 font-bold text-xs transition-all cursor-pointer"
              >
                {isEn ? 'Go Straight to App' : 'เข้าสู่แอปทันที'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
