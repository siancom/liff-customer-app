import React, { useEffect, useMemo, useState } from 'react';
import { X, Gift, Sparkles, Clock, ShoppingBag, Calendar, Ticket, Copy, Check } from 'lucide-react';

const MYSTERY_DEALS = [
  {
    id: 'deal30',
    code: 'IRIS-FLASH30',
    title: 'ส่วนลดพิเศษ ฿30',
    subtitle: 'ใช้เป็นส่วนลดซื้อสกินแคร์หรือบริการหน้าร้านครบ ฿300',
    badge: 'ดีลลับประจำวัน',
    emoji: '🎁',
    color: 'from-rose-500 via-pink-500 to-amber-500',
    action: 'shop',
  },
  {
    id: 'deal50',
    code: 'IRIS-FLASH50',
    title: 'ส่วนลดพิเศษ ฿50',
    subtitle: 'ใช้ลดทันทีเมื่อซื้อผลิตภัณฑ์ IRIS ครบ ฿500 ภายในวันนี้',
    badge: 'โชคดีมาก!',
    emoji: '✨',
    color: 'from-purple-500 via-fuchsia-500 to-pink-500',
    action: 'shop',
  },
  {
    id: 'deal80',
    code: 'IRIS-GLOW80',
    title: 'ส่วนลดทรีตเมนต์ ฿80',
    subtitle: 'สำหรับจองคิวทำทรีตเมนต์ผิวหน้าทุกโปรแกรมภายใน 24 ชม.',
    badge: 'ดีลพิเศษเฉพาะแอป',
    emoji: '💆‍♀️',
    color: 'from-teal-500 via-emerald-500 to-cyan-500',
    action: 'booking',
  },
  {
    id: 'maskfree',
    code: 'IRIS-FREEMASK',
    title: 'ฟรี! มาส์กบำรุงหน้าใส 1 ครั้ง',
    subtitle: 'รับฟรีทันทีเมื่อจองคิวทำทรีตเมนต์หรือซื้อคอร์สภายใน 24 ชม.',
    badge: 'รางวัลแรร์!',
    emoji: '🌟',
    color: 'from-amber-500 via-orange-500 to-rose-500',
    action: 'booking',
  },
  {
    id: 'deal100',
    code: 'IRIS-VIP100',
    title: 'คูปองลับลด ฿100',
    subtitle: 'ใช้เป็นส่วนลดซื้อสินค้าหรือคอร์สครบ ฿1,000 ที่ศูนย์ความงามไอริส สมุย',
    badge: 'แจ็คพอตวันนี้!',
    emoji: '👑',
    color: 'from-indigo-500 via-purple-500 to-rose-500',
    action: 'shop',
  },
];

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function DailyMysteryDealModal({
  isOpen,
  onClose,
  customerData,
  showToast,
  onNavigateShop,
  onGoToBooking,
}) {
  const userKey = useMemo(() => {
    const raw = customerData?.cleanPhone || customerData?.id || 'guest';
    return String(raw).replace(/[^a-zA-Z0-9_-]/g, '_');
  }, [customerData]);

  const storageKey = `iris_mystery_deal_v1_${userKey}`;
  const todayKey = getTodayKey();

  const [openedDeal, setOpenedDeal] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [opening, setOpening] = useState(false);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || 'null');
      if (saved && saved.dateKey === todayKey && saved.deal) {
        setOpenedDeal(saved.deal);
        setExpiresAt(saved.expiresAt || null);
      } else {
        setOpenedDeal(null);
        setExpiresAt(null);
      }
    } catch {
      setOpenedDeal(null);
    }
  }, [isOpen, storageKey, todayKey]);

  useEffect(() => {
    if (!expiresAt) {
      setCountdown('');
      return;
    }
    const tick = () => {
      const diff = Math.max(0, expiresAt - Date.now());
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(
        `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (!isOpen) return null;

  const handleOpenBox = (boxIndex) => {
    if (opening || openedDeal) return;
    setOpening(true);
    setTimeout(() => {
      const seed = (Date.now() + boxIndex * 17) % MYSTERY_DEALS.length;
      const deal = MYSTERY_DEALS[seed];
      const exp = Date.now() + 24 * 60 * 60 * 1000;
      setOpenedDeal(deal);
      setExpiresAt(exp);
      setOpening(false);
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify({ dateKey: todayKey, deal, expiresAt: exp })
        );
      } catch {
        // ignore
      }
      if (showToast) showToast(`ยินดีด้วย! คุณได้รับ "${deal.title}" 🎉`, 'success');
    }, 650);
  };

  const handleCopyCode = () => {
    if (!openedDeal) return;
    navigator.clipboard?.writeText?.(openedDeal.code).catch(() => {});
    setCopied(true);
    if (showToast) showToast(`คัดลอกโค้ด ${openedDeal.code} แล้วค่ะ`, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-[105] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] bg-gradient-to-b from-[#fff5f8] via-[#fdf4ff] to-[#fffbeb] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-pink-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-500 px-5 pt-5 pb-4 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>
          <div className="flex items-center gap-2 text-[11px] font-bold text-amber-100 uppercase tracking-wider mb-1">
            <Gift size={14} />
            <span>IRIS Daily Mystery Deal</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">กล่องสุ่มดีลลับประจำวัน</h2>
          <p className="text-xs text-white/90 mt-1">
            เปิดกล่องสุ่มได้วันละ 1 ครั้ง ลุ้นส่วนลดพิเศษ &amp; ของแถมใช้ได้ใน 24 ชม.!
          </p>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-4">
          {!openedDeal ? (
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-pink-100 text-center space-y-4">
              <div>
                <span className="inline-block text-[10px] font-black px-3 py-1 rounded-full bg-pink-50 text-pink-600 border border-pink-200 mb-2">
                  ✨ วันนี้คุณมีสิทธิ์เปิด 1 กล่อง
                </span>
                <h3 className="text-base font-black text-slate-800">เลือกกล่องของขวัญที่ถูกใจได้เลยค่ะ</h3>
                <p className="text-xs text-slate-500 mt-1">
                  ทุกกล่องมีรางวัล! ลุ้นรับส่วนลดสูงสุด ฿100 หรือฟรีมาส์กหน้าใส
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 py-2">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={opening}
                    onClick={() => handleOpenBox(idx)}
                    className={`aspect-square rounded-3xl bg-gradient-to-br ${
                      idx === 0
                        ? 'from-rose-400 to-pink-500'
                        : idx === 1
                        ? 'from-amber-400 to-orange-500'
                        : 'from-purple-400 to-fuchsia-500'
                    } text-white shadow-md flex flex-col items-center justify-center gap-1.5 hover:scale-105 active:scale-95 transition-all ${
                      opening ? 'animate-bounce opacity-80' : ''
                    }`}
                  >
                    <span className="text-4xl drop-shadow-sm">🎁</span>
                    <span className="text-[10px] font-black bg-white/25 px-2 py-0.5 rounded-full">
                      กล่อง {idx + 1}
                    </span>
                  </button>
                ))}
              </div>

              <p className="text-[10px] text-slate-400">
                * รีเซ็ตสิทธิ์สุ่มใหม่ทุกเที่ยงคืน แวะมาเปิดรับดีลลับได้ทุกวันนะคะ
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`bg-gradient-to-br ${openedDeal.color} rounded-3xl p-5 text-white shadow-lg text-center relative overflow-hidden`}>
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl" />
                <span className="inline-flex items-center gap-1 text-[10px] font-black bg-white/25 px-3 py-1 rounded-full mb-2">
                  <Sparkles size={11} /> {openedDeal.badge}
                </span>
                <div className="text-5xl my-1">{openedDeal.emoji}</div>
                <h3 className="text-2xl font-black tracking-tight">{openedDeal.title}</h3>
                <p className="text-xs text-white/95 mt-1 leading-relaxed">{openedDeal.subtitle}</p>

                <div className="mt-4 bg-white/20 backdrop-blur-md rounded-2xl p-3 border border-white/30 flex items-center justify-between gap-2">
                  <div className="text-left">
                    <p className="text-[9px] text-white/80 font-bold uppercase flex items-center gap-1">
                      <Ticket size={10} /> รหัสดีลลับวันนี้
                    </p>
                    <p className="font-mono text-base font-black tracking-wider">{openedDeal.code}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 rounded-xl bg-white text-slate-800 text-[11px] font-black flex items-center gap-1 active:scale-95"
                  >
                    {copied ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                    {copied ? 'คัดลอกแล้ว' : 'คัดลอก'}
                  </button>
                </div>

                {countdown && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-black bg-black/20 px-3 py-1 rounded-full">
                    <Clock size={12} /> ใช้สิทธิ์ได้อีก {countdown} ชม.
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {onNavigateShop && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateShop();
                    }}
                    className="py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <ShoppingBag size={14} /> ช้อปสกินแคร์เลย
                  </button>
                )}
                {onGoToBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToBooking();
                    }}
                    className="py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Calendar size={14} /> จองคิวใช้สิทธิ์
                  </button>
                )}
              </div>

              <p className="text-center text-[10px] text-slate-500">
                แสดงหน้าจอนี้ให้พนักงานที่เคาน์เตอร์ศูนย์ความงามไอริส เกาะสมุย (เฉวง) หรือแจ้งโค้ดทางแชทได้เลยค่ะ
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

