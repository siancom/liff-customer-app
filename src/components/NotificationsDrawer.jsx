import React, { useMemo, useState } from 'react';
import { Bell, BellRing, CheckCheck, Package, Calendar, Gift, Sparkles, X, ChevronRight, Smartphone, CheckCircle2, Volume2, VolumeX } from 'lucide-react';

const CATEGORY_TABS = [
  { id: 'all', label: 'ทั้งหมด', icon: Bell },
  { id: 'order', label: 'คำสั่งซื้อ', icon: Package },
  { id: 'booking', label: 'นัดหมาย', icon: Calendar },
  { id: 'promo', label: 'โปรโมชั่น', icon: Gift },
];

const formatRelativeTime = (isoOrTs) => {
  if (!isoOrTs) return '';
  let d = null;
  if (typeof isoOrTs === 'string') {
    d = new Date(isoOrTs);
  } else if (isoOrTs?.toDate) {
    d = isoOrTs.toDate();
  } else if (isoOrTs?.seconds) {
    d = new Date(isoOrTs.seconds * 1000);
  }
  if (!d || Number.isNaN(d.getTime())) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (diffSec < 60) return 'เมื่อสักครู่';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} นาทีที่แล้ว`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} ชม. ที่แล้ว`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)} วันที่แล้ว`;
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const getCategoryMeta = (cat) => {
  switch (cat) {
    case 'order':
      return { bg: 'bg-orange-50', border: 'border-orange-200', badge: 'bg-orange-500 text-white', label: 'คำสั่งซื้อ', emoji: '📦' };
    case 'booking':
      return { bg: 'bg-teal-50', border: 'border-teal-200', badge: 'bg-teal-600 text-white', label: 'นัดหมาย', emoji: '📅' };
    case 'vip':
      return { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-500 text-white', label: 'สิทธิพิเศษ VIP', emoji: '👑' };
    default:
      return { bg: 'bg-rose-50', border: 'border-rose-200', badge: 'bg-rose-500 text-white', label: 'โปรโมชั่น', emoji: '🎁' };
  }
};

export default function NotificationsDrawer({
  isOpen,
  onClose,
  notifications = [],
  unreadCount = 0,
  onMarkRead,
  onMarkAllRead,
  onSelectNotification,
  pushStatus = 'default', // 'default' | 'granted' | 'denied' | 'unsupported' | 'ios-browser'
  pushEnabling = false,
  onEnablePush,
  soundEnabled = true,
  onToggleSound,
  onTestSound,
}) {
  const [activeCat, setActiveCat] = useState('all');

  const countsByCat = useMemo(() => {
    const map = { all: 0, order: 0, booking: 0, promo: 0 };
    notifications.forEach((n) => {
      if (!n.isRead) {
        map.all += 1;
        const c = n.category === 'vip' ? 'promo' : (n.category || 'promo');
        if (map[c] !== undefined) map[c] += 1;
      }
    });
    return map;
  }, [notifications]);

  const filtered = useMemo(() => {
    if (activeCat === 'all') return notifications;
    return notifications.filter((n) => {
      const c = n.category === 'vip' ? 'promo' : (n.category || 'promo');
      return c === activeCat;
    });
  }, [notifications, activeCat]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-xs flex justify-center items-end sm:items-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-md h-[92dvh] sm:h-[85dvh] bg-slate-50 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-200">
        {/* Header — Royal Navy & Gold */}
        <div className="bg-gradient-to-r from-[#090e2c] via-[#16215a] to-[#0f1b4c] text-white px-4 pt-4 pb-3 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-amber-300">
                <BellRing size={18} />
              </div>
              <div>
                <h2 className="text-base font-black leading-tight flex items-center gap-1.5">
                  การแจ้งเตือน
                  {unreadCount > 0 && (
                    <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      {unreadCount > 99 ? '99+' : unreadCount} ใหม่
                    </span>
                  )}
                </h2>
                <p className="text-[10px] text-amber-200/90 font-semibold">
                  อัปเดตออเดอร์ • นัดหมาย • โปรโมชั่น IRIS
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold flex items-center gap-1 transition-colors"
                >
                  <CheckCheck size={13} />
                  อ่านทั้งหมด
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
                aria-label="ปิด"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Category Filter Tabs (Shopee style) */}
          <div className="grid grid-cols-4 gap-1.5 mt-3">
            {CATEGORY_TABS.map((t) => {
              const Icon = t.icon;
              const isAct = activeCat === t.id;
              const badge = countsByCat[t.id] || 0;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveCat(t.id)}
                  className={`relative py-2 px-1 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1 transition-all ${
                    isAct
                      ? 'bg-amber-400 text-[#090e2c] shadow-md'
                      : 'bg-white/10 text-blue-100 hover:bg-white/20'
                  }`}
                >
                  <Icon size={12} />
                  <span>{t.label}</span>
                  {badge > 0 && (
                    <span
                      className={`min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black flex items-center justify-center ${
                        isAct ? 'bg-rose-600 text-white' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {badge > 9 ? '9+' : badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Push Notification Opt-in Banner */}
        {pushStatus !== 'granted' && pushStatus !== 'unsupported' && (
          <div className="mx-3 mt-3 p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 flex items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-[#090e2c] flex items-center justify-center shrink-0 mt-0.5">
                <Smartphone size={16} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-black text-slate-900">
                  {pushStatus === 'ios-browser'
                    ? 'เพิ่มแอพลงหน้าจอเพื่อรับแจ้งเตือนเด้ง'
                    : pushStatus === 'denied'
                    ? 'การแจ้งเตือนถูกปิดไว้ในเบราว์เซอร์'
                    : 'เปิดแจ้งเตือนเด้งหน้าจอมือถือแบบ Shopee'}
                </div>
                <div className="text-[10.5px] text-slate-600 leading-snug mt-0.5">
                  {pushStatus === 'ios-browser'
                    ? 'บน iPhone แตะปุ่มแชร์ ⎋ → "เพิ่มไปยังหน้าจอโฮม" แล้วเปิดแอพจากหน้าจอเพื่อรับแจ้งเตือนเด้งค่ะ'
                    : pushStatus === 'denied'
                    ? 'สามารถเปิดกลับได้ที่ตั้งค่าเบราว์เซอร์ > การแจ้งเตือน เพื่อไม่พลาดเลขพัสดุและโปรพิเศษ'
                    : 'ไม่พลาดสถานะพัสดุ เลขแทร็กกิ้ง คิวนัดหมาย และคูปองส่วนลด VIP'}
                </div>
              </div>
            </div>
            {pushStatus === 'default' && (
              <button
                type="button"
                disabled={pushEnabling}
                onClick={onEnablePush}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white text-[11px] font-black shadow-sm shrink-0 disabled:opacity-60"
              >
                {pushEnabling ? 'กำลังเปิด...' : 'เปิดแจ้งเตือน'}
              </button>
            )}
          </div>
        )}

        {pushStatus === 'granted' && (
          <div className="mx-3 mt-2.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 shrink-0">
            <CheckCircle2 size={14} className="shrink-0" />
            <span>เปิดรับการแจ้งเตือนหน้าจอมือถือเรียบร้อยแล้ว</span>
          </div>
        )}

        {/* 🔊 Cute "ไอริส~" Sound Control Bar */}
        <div className="mx-3 mt-2 px-3 py-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2 shrink-0 shadow-2xs">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex items-center gap-2 text-left min-w-0"
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                soundEnabled ? 'bg-[#0f1b4c] text-amber-300' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black text-slate-800 truncate">
                เสียงแจ้งเตือน &ldquo;ไอริส~&rdquo; {soundEnabled ? '(เปิดอยู่)' : '(ปิดอยู่)'}
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={onTestSound}
            className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[10.5px] font-black shrink-0 transition-colors"
          >
            ▶ ทดลองฟัง
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {filtered.length === 0 ? (
            <div className="py-16 text-center px-6">
              <div className="w-16 h-16 rounded-3xl bg-slate-200/70 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <Sparkles size={28} />
              </div>
              <p className="text-sm font-black text-slate-700">ยังไม่มีการแจ้งเตือนในหมวดนี้</p>
              <p className="text-xs text-slate-500 mt-1">
                เมื่อมีการอัปเดตออเดอร์ เลขพัสดุ นัดหมาย หรือโปรโมชั่นพิเศษ จะแจ้งเตือนที่นี่ทันทีค่ะ
              </p>
            </div>
          ) : (
            filtered.map((item) => {
              const meta = getCategoryMeta(item.category);
              const isUnread = !item.isRead;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onMarkRead?.(item);
                    onSelectNotification?.(item);
                  }}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                    isUnread
                      ? 'bg-white border-amber-300 shadow-sm ring-1 ring-amber-200/70'
                      : 'bg-white/75 border-slate-200/80 hover:bg-white'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl ${meta.bg} border ${meta.border} flex items-center justify-center text-xl shrink-0 relative`}
                  >
                    <span>{item.icon || meta.emoji}</span>
                    {isUnread && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-rose-500 ring-2 ring-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-full ${meta.badge}`}>
                        {meta.label}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                        {formatRelativeTime(item.createdAt || item.createdAtIso)}
                      </span>
                    </div>
                    <div className={`text-[13px] leading-snug mt-1 ${isUnread ? 'font-black text-slate-900' : 'font-bold text-slate-700'}`}>
                      {item.title}
                    </div>
                    <p className="text-[11.5px] text-slate-600 leading-relaxed mt-0.5 line-clamp-3">
                      {item.body}
                    </p>
                    {item.deepLink?.couponCode && (
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-[10.5px] font-black">
                        🎟️ โค้ด: {item.deepLink.couponCode}
                      </div>
                    )}
                  </div>
                  <ChevronRight size={16} className="text-slate-300 shrink-0 mt-1" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

