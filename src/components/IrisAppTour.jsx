import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Sparkles, X, Check } from 'lucide-react';

const TOUR_STEPS = [
  {
    targetId: 'nav-home',
    navTab: 'home',
    emoji: '🎟️',
    titleTh: 'คอร์สของฉัน & นัดหมาย',
    titleEn: 'My Courses & Appointments',
    descTh: 'เช็กจำนวนครั้งคอร์สคงเหลือ ประวัติการทำหน้า และคิวที่จองไว้ทั้งหมดได้จากหน้านี้',
    descEn: 'Check remaining facial sessions, treatment history, and all upcoming appointments here.',
  },
  {
    targetId: 'nav-shop',
    navTab: 'shop',
    emoji: '🛍️',
    titleTh: 'ร้านค้าสกินแคร์ไอริส',
    titleEn: 'IRIS Skincare Shop',
    descTh: 'ช้อปครีมและเซรั่มแท้จากศูนย์ความงามไอริส ดูโปรโมชั่นพิเศษ และสั่งส่งด่วนในเกาะสมุย',
    descEn: 'Shop authentic IRIS skincare, exclusive promotions, and express Koh Samui delivery.',
  },
  {
    targetId: 'nav-booking',
    navTab: 'booking',
    emoji: '📅',
    titleTh: 'ปุ่มจองคิว 1 แตะ (ตรงกลาง)',
    titleEn: '1-Tap Booking Button',
    descTh: 'แตะปุ่มสีน้ำเงินตรงกลางได้จากทุกหน้า เพื่อเช็กตารางคิวว่างและจองคิวทำหน้าทันที',
    descEn: 'Tap the center blue button from any screen to check live availability and book instantly.',
  },
  {
    targetId: 'nav-privileges',
    navTab: 'privileges',
    emoji: '🎁',
    titleTh: 'สิทธิพิเศษ & ฟีเจอร์คนสมุย',
    titleEn: 'Privileges & Samui Lifestyle',
    descTh: 'ศูนย์รวม AI วิเคราะห์ผิวหน้า, ดูไพ่ทาโรต์, ทำนายไฝ, อากาศ/UV สมุย, วิทยุ–ทีวี–รอบหนัง และเกมสะสมแต้ม',
    descEn: 'Explore AI Skin Analysis, Tarot, Mole Fortune, Samui Weather/UV, Radio/TV/Cinema & mini-games.',
  },
  {
    targetId: 'nav-profile',
    navTab: 'profile',
    emoji: '👑',
    titleTh: 'บัญชี VIP & คู่มือใช้งาน',
    titleEn: 'VIP Account & Guide',
    descTh: 'ดูบัตรสมาชิก QR, ยอดสะสม, ที่อยู่จัดส่ง และสามารถกดเปิดดูคู่มือแนะนำแอปซ้ำได้ทุกเมื่อ',
    descEn: 'View your VIP QR card, total points, shipping addresses, and replay this guide anytime.',
  },
];

export default function IrisAppTour({ isOpen, onClose, onNavigateTab }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState(null);

  const isEn = (() => {
    try {
      return String(window.localStorage.getItem('iris_app_lang') || '').toLowerCase().startsWith('en');
    } catch {
      return false;
    }
  })();

  const step = TOUR_STEPS[stepIndex] || TOUR_STEPS[0];

  const measureTarget = useCallback(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const el = document.querySelector(`[data-tour-id="${step.targetId}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        setRect({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
        });
        return;
      }
    }
    setRect(null);
  }, [isOpen, step.targetId]);

  useEffect(() => {
    if (!isOpen) {
      setStepIndex(0);
      return;
    }
    if (typeof onNavigateTab === 'function' && step.navTab) {
      onNavigateTab(step.navTab);
    }
    const t = setTimeout(measureTarget, 80);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, stepIndex, step.navTab, measureTarget, onNavigateTab]);

  if (!isOpen || typeof document === 'undefined') return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;
  const pad = 8;

  // Position tooltip above the target if target is in the lower half of the screen
  const isTargetLower = rect ? rect.top > window.innerHeight * 0.52 : false;

  return createPortal(
    <div className="fixed inset-0 z-[350] pointer-events-auto animate-in fade-in duration-200">
      {/* Backdrop */}
      {!rect ? (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs" onClick={onClose} />
      ) : (
        <div
          className="fixed rounded-2xl pointer-events-none transition-all duration-300 ease-out"
          style={{
            top: Math.max(4, rect.top - pad),
            left: Math.max(4, rect.left - pad),
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.78), 0 0 0 3px #F5D061, 0 0 28px rgba(245, 208, 97, 0.75)',
          }}
        />
      )}

      {/* Click-blocker outside tooltip */}
      <div className="fixed inset-0" onClick={(e) => e.stopPropagation()} />

      {/* Floating Luxury Coach-Mark Card */}
      <div
        className="fixed left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-sm rounded-3xl p-5 text-white border border-amber-300/45 shadow-[0_20px_60px_rgba(0,0,0,0.7)] transition-all duration-300"
        style={{
          background: 'linear-gradient(160deg, #0F1D40 0%, #09132B 100%)',
          ...(rect
            ? isTargetLower
              ? { bottom: Math.max(96, window.innerHeight - rect.top + 22) }
              : { top: Math.min(window.innerHeight - 250, rect.top + rect.height + 22) }
            : { top: '50%', transform: 'translate(-50%, -50%)' }),
        }}
      >
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/15 border border-amber-300/40 flex items-center justify-center text-xl shrink-0">
              {step.emoji}
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                {isEn ? `Step ${stepIndex + 1} of ${TOUR_STEPS.length}` : `ขั้นตอนที่ ${stepIndex + 1} จาก ${TOUR_STEPS.length}`}
              </span>
              <h3 className="text-base font-black text-white leading-tight mt-0.5">
                {isEn ? step.titleEn : step.titleTh}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close tour"
          >
            <X size={15} />
          </button>
        </div>

        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-4">
          {isEn ? step.descEn : step.descTh}
        </p>

        {/* Progress Dots */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((s, i) => (
              <span
                key={s.targetId}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === stepIndex ? 'w-5 bg-amber-300' : i < stepIndex ? 'w-2 bg-amber-300/50' : 'w-1.5 bg-white/20'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((p) => Math.max(0, p - 1))}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft size={14} />
                {isEn ? 'Back' : 'ก่อนหน้า'}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onClose();
                else setStepIndex((p) => p + 1);
              }}
              className="px-4 py-2 rounded-xl text-xs font-black text-slate-950 flex items-center gap-1 shadow-md cursor-pointer active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #F8E6A0 0%, #D4AF37 70%)',
              }}
            >
              {isLast ? (
                <>
                  <Check size={14} />
                  <span>{isEn ? 'Done!' : 'เริ่มใช้งานเลย!'}</span>
                </>
              ) : (
                <>
                  <span>{isEn ? 'Next' : 'ถัดไป'}</span>
                  <ChevronRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Subtle Pointer Hint */}
        {rect && isTargetLower && (
          <div className="mt-2.5 pt-2 border-t border-white/10 text-[10px] text-amber-200/80 flex items-center justify-center gap-1 font-semibold">
            <Sparkles size={11} />
            <span>{isEn ? 'Highlighted button below' : 'ดูปุ่มที่ส่องสว่างด้านล่างนี้'}</span>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
