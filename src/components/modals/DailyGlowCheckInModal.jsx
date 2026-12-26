import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Flame,
  CheckCircle2,
  Gift,
  Sparkles,
  Sun,
  ShoppingBag,
  Award,
  Calendar,
  Ticket,
  Check,
} from 'lucide-react';
import { getDoc, setDoc } from 'firebase/firestore';
import { getAppDoc } from '../../config/firebase';

const DAILY_HABITS = [
  { id: 'water', icon: '💧', label: 'ดื่มน้ำสะอาดครบ 8 แก้ว', sub: 'ช่วยให้ผิวชุ่มชื้น ลดความหมองคล้ำ' },
  { id: 'sunscreen', icon: '☀️', label: 'ทากันแดดป้องกัน UV', sub: 'ลดฝ้า กระ จุดด่างดำ และริ้วรอยก่อนวัย' },
  { id: 'cleanse', icon: '🧼', label: 'ล้างหน้าสะอาด & บำรุงผิว', sub: 'เคลียร์สิ่งสกปรกอุดตันก่อนนอน' },
  { id: 'sleep', icon: '🌙', label: 'นอนพักผ่อนให้เพียงพอ', sub: 'ซ่อมแซมเซลล์ผิวช่วง 22:00 – 02:00 น.' },
];

const MILESTONES = [
  {
    days: 3,
    code: 'GLOW3',
    title: 'ครบ 3 วันต่อเนื่อง',
    reward: 'รับเข็มกลัดผิวใส + โบนัสกำลังใจ',
    detail: 'เริ่มต้นนิสัยผิวสวยสำเร็จ! สะสมต่ออีก 4 วันเพื่อรับคูปอง ฿50',
    badge: '🌱 มือใหม่ผิวใส',
    color: 'from-emerald-400 to-teal-500',
  },
  {
    days: 7,
    code: 'GLOW7-50',
    title: 'ครบ 7 วันต่อเนื่อง',
    reward: 'คูปองส่วนลด ฿50',
    detail: 'แสดงหน้านี้ที่ศูนย์ความงามไอริส สมุย เมื่อซื้อสินค้า/บริการครบ ฿500',
    badge: '✨ ออร่าเริ่มมา',
    color: 'from-sky-400 to-indigo-500',
  },
  {
    days: 14,
    code: 'GLOW14-100',
    title: 'ครบ 14 วันต่อเนื่อง',
    reward: 'คูปองส่วนลด ฿100',
    detail: 'แสดงหน้านี้ที่ศูนย์ความงามไอริส สมุย เมื่อซื้อสินค้า/คอร์สครบ ฿1,000',
    badge: '💎 ผิวใสมีวินัย',
    color: 'from-purple-400 to-pink-500',
  },
  {
    days: 30,
    code: 'GLOW30-VIP',
    title: 'ครบ 30 วันต่อเนื่อง',
    reward: 'ส่วนลด ฿300 / ฟรีมาส์กหน้าใส',
    detail: 'สิทธิ์พิเศษ VIP ฉลองวินัยผิวสวยครบ 1 เดือนเต็ม ที่ศูนย์ความงามไอริส สมุย',
    badge: '👑 ราชินีผิวใส',
    color: 'from-amber-400 to-rose-500',
  },
];

const DAILY_TIPS = [
  'ทากันแดด 2 ข้อนิ้วทุกเช้า แม้ไม่ได้ออกแดดจัด เพราะรังสี UVA ทะลุกระจกได้',
  'ดื่มน้ำอุ่นหรือน้ำอุณหภูมิห้อง 1 แก้วทันทีหลังตื่นนอน ช่วยกระตุ้นการไหลเวียนเลือดให้ผิวดูเปล่งปลั่ง',
  'หลีกเลี่ยงการล้างหน้าด้วยน้ำร้อนจัด เพราะจะดึงความชุ่มชื้นออกจากผิวและกระตุ้นความมันส่วนเกิน',
  'เปลี่ยนปลอกหมอนทุกสัปดาห์ ช่วยลดการสะสมของแบคทีเรียและลดโอกาสเกิดสิวผดได้ดีมาก',
  'หลังออกกำลังกายหรือวิ่งกลางแจ้ง ควรซับเหงื่อเบาๆ แล้วล้างหน้าทันทีเพื่อป้องกันรูขุมขนอุดตัน',
  'ทามอยส์เจอไรเซอร์ภายใน 3 นาทีหลังล้างหน้า ขณะผิวยังหมาด จะช่วยล็อกความชุ่มชื้นได้ดียิ่งขึ้น',
  'หากต้องอยู่กลางแดดเกาะสมุยเกิน 2 ชั่วโมง แนะนำทากันแดดซ้ำเพื่อป้องกันฝ้าแดดสะสม',
];

function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(dateStr, delta) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return getTodayKey(dt);
}

function computeStreak(dates) {
  if (!Array.isArray(dates) || dates.length === 0) return { current: 0, best: 0 };
  const unique = Array.from(new Set(dates)).sort();
  const dateSet = new Set(unique);

  // Best streak
  let best = 0;
  let run = 0;
  let prev = null;
  for (const ds of unique) {
    if (prev && addDays(prev, 1) === ds) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prev = ds;
  }

  // Current active streak (includes today or yesterday)
  const today = getTodayKey();
  const yesterday = addDays(today, -1);
  let cursor = dateSet.has(today) ? today : dateSet.has(yesterday) ? yesterday : null;
  let current = 0;
  while (cursor && dateSet.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, best };
}

export default function DailyGlowCheckInModal({
  isOpen,
  onClose,
  customerData,
  showToast,
  onOpenWeather,
  onNavigateShop,
}) {
  const userKey = useMemo(() => {
    const raw =
      customerData?.cleanPhone ||
      customerData?.id ||
      customerData?.phone ||
      'guest';
    return String(raw).replace(/[^a-zA-Z0-9_-]/g, '_');
  }, [customerData]);

  const storageKey = `iris_daily_glow_v1_${userKey}`;
  const todayKey = getTodayKey();

  const [checkedDates, setCheckedDates] = useState([]);
  const [todayHabits, setTodayHabits] = useState([]);
  const [claimedCodes, setClaimedCodes] = useState([]);
  const [activeVoucher, setActiveVoucher] = useState(null);
  const [justCheckedIn, setJustCheckedIn] = useState(false);

  // Load from localStorage first, then sync with Firestore if logged in
  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || 'null');
      if (saved) {
        setCheckedDates(Array.isArray(saved.checkedDates) ? saved.checkedDates : []);
        setTodayHabits(saved.habitsByDate?.[todayKey] || []);
        setClaimedCodes(Array.isArray(saved.claimedCodes) ? saved.claimedCodes : []);
      } else {
        setCheckedDates([]);
        setTodayHabits([]);
        setClaimedCodes([]);
      }
    } catch {
      // ignore storage errors
    }

    if (userKey && userKey !== 'guest') {
      getDoc(getAppDoc('daily_glow_checkins', userKey))
        .then((snap) => {
          if (!snap.exists()) return;
          const remote = snap.data() || {};
          setCheckedDates((prev) => Array.from(new Set([...prev, ...(remote.checkedDates || [])])).sort());
          setClaimedCodes((prev) => Array.from(new Set([...prev, ...(remote.claimedCodes || [])])));
          if (Array.isArray(remote.habitsByDate?.[todayKey])) {
            setTodayHabits((prev) => Array.from(new Set([...prev, ...remote.habitsByDate[todayKey]])));
          }
        })
        .catch(() => {});
    }
  }, [isOpen, storageKey, userKey, todayKey]);

  const persistState = (nextDates, nextHabits, nextClaimed) => {
    const payload = {
      checkedDates: nextDates,
      habitsByDate: { [todayKey]: nextHabits },
      claimedCodes: nextClaimed,
      updatedAt: new Date().toISOString(),
      customerName: customerData?.name || customerData?.nickname || 'สมาชิก IRIS',
      customerPhone: customerData?.cleanPhone || customerData?.phone || '',
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // ignore
    }
    if (userKey && userKey !== 'guest') {
      setDoc(getAppDoc('daily_glow_checkins', userKey), payload, { merge: true }).catch(() => {});
    }
  };

  const isCheckedToday = checkedDates.includes(todayKey);
  const { current: currentStreak, best: bestStreak } = useMemo(
    () => computeStreak(checkedDates),
    [checkedDates]
  );

  // Last 7 days calendar strip (ending today)
  const last7Days = useMemo(() => {
    const dayNames = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
    return Array.from({ length: 7 }, (_, idx) => {
      const ds = addDays(todayKey, idx - 6);
      const [y, m, d] = ds.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return {
        dateKey: ds,
        dayLabel: dayNames[dt.getDay()],
        dayNum: d,
        isToday: ds === todayKey,
        checked: checkedDates.includes(ds),
      };
    });
  }, [todayKey, checkedDates]);

  const dailyTip = useMemo(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    return DAILY_TIPS[dayOfYear % DAILY_TIPS.length];
  }, []);

  if (!isOpen) return null;

  const toggleHabit = (habitId) => {
    const nextHabits = todayHabits.includes(habitId)
      ? todayHabits.filter((h) => h !== habitId)
      : [...todayHabits, habitId];
    setTodayHabits(nextHabits);
    persistState(checkedDates, nextHabits, claimedCodes);
  };

  const handleCheckInToday = () => {
    if (isCheckedToday) {
      if (showToast) showToast('วันนี้คุณเช็กอินผิวใสเรียบร้อยแล้ว ✨ เจอกันพรุ่งนี้นะคะ', 'success');
      return;
    }
    const nextDates = Array.from(new Set([...checkedDates, todayKey])).sort();
    setCheckedDates(nextDates);
    setJustCheckedIn(true);
    persistState(nextDates, todayHabits, claimedCodes);
    const { current } = computeStreak(nextDates);
    if (showToast) {
      showToast(`เช็กอินสำเร็จ! 🔥 สะสมต่อเนื่อง ${current} วันแล้วค่ะ`, 'success');
    }
    setTimeout(() => setJustCheckedIn(false), 2500);
  };

  const handleClaimMilestone = (m) => {
    if (currentStreak < m.days && bestStreak < m.days) {
      if (showToast) showToast(`สะสมเช็กอินให้ครบ ${m.days} วันต่อเนื่องเพื่อปลดล็อกรางวัลนี้ค่ะ`, 'error');
      return;
    }
    if (!claimedCodes.includes(m.code)) {
      const nextClaimed = [...claimedCodes, m.code];
      setClaimedCodes(nextClaimed);
      persistState(checkedDates, todayHabits, nextClaimed);
      if (showToast) showToast(`รับสิทธิ์ "${m.reward}" สำเร็จ!`, 'success');
    }
    setActiveVoucher(m);
  };

  const nextMilestone = MILESTONES.find((m) => currentStreak < m.days) || MILESTONES[MILESTONES.length - 1];
  const progressPct = Math.min(100, Math.round((currentStreak / nextMilestone.days) * 100));

  return (
    <div
      className="fixed inset-0 z-[105] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] bg-gradient-to-b from-[#fff5f7] via-[#fffaf5] to-[#f4fbf9] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-rose-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-400 via-pink-400 to-amber-400 px-5 pt-5 pb-4 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-white/90 uppercase tracking-wider mb-1">
            <Flame size={14} className="fill-amber-200 text-amber-200" />
            <span>IRIS Daily Glow Check-in</span>
          </div>
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            <span>เช็กอินผิวใสทุกวัน</span>
            <span className="text-xs bg-white/25 px-2.5 py-0.5 rounded-full font-black">
              🔥 {currentStreak} วันติด
            </span>
          </h2>
          <p className="text-xs text-white/90 mt-1">
            ดูแลผิวทุกวัน สะสมสถิติต่อเนื่อง แลกคูปองส่วนลดและทรีตเมนต์ฟรี!
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 space-y-4">
          {/* Streak Summary Card */}
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-rose-100">
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-rose-50/80 rounded-2xl p-2.5 text-center border border-rose-100">
                <p className="text-[10px] font-bold text-rose-500">ต่อเนื่องตอนนี้</p>
                <p className="text-xl font-black text-rose-600 mt-0.5">{currentStreak} วัน</p>
              </div>
              <div className="bg-amber-50/80 rounded-2xl p-2.5 text-center border border-amber-100">
                <p className="text-[10px] font-bold text-amber-600">สถิติสูงสุด</p>
                <p className="text-xl font-black text-amber-600 mt-0.5">{bestStreak} วัน</p>
              </div>
              <div className="bg-emerald-50/80 rounded-2xl p-2.5 text-center border border-emerald-100">
                <p className="text-[10px] font-bold text-emerald-600">เช็กอินรวม</p>
                <p className="text-xl font-black text-emerald-600 mt-0.5">{checkedDates.length} วัน</p>
              </div>
            </div>

            {/* 7-day Calendar Strip */}
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2 px-1">
              <span className="flex items-center gap-1">
                <Calendar size={12} className="text-rose-400" /> ปฏิทิน 7 วันล่าสุด
              </span>
              <span className="text-rose-500">
                เป้าหมายถัดไป: {nextMilestone.days} วัน ({progressPct}%)
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 mb-3">
              {last7Days.map((d) => (
                <div
                  key={d.dateKey}
                  className={`rounded-2xl py-2 flex flex-col items-center justify-center border transition-all ${
                    d.checked
                      ? 'bg-gradient-to-b from-rose-400 to-pink-500 text-white border-rose-400 shadow-xs'
                      : d.isToday
                      ? 'bg-rose-50 text-rose-600 border-rose-300 border-dashed'
                      : 'bg-slate-50 text-slate-400 border-slate-100'
                  }`}
                >
                  <span className="text-[9px] font-bold opacity-85">{d.dayLabel}</span>
                  <span className="text-xs font-black mt-0.5">
                    {d.checked ? <Check size={14} strokeWidth={3} /> : d.dayNum}
                  </span>
                </div>
              ))}
            </div>

            {/* Main Check-in Button */}
            <button
              type="button"
              onClick={handleCheckInToday}
              className={`w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-md ${
                isCheckedToday
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-none'
                  : 'bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white hover:brightness-105'
              }`}
            >
              {isCheckedToday ? (
                <>
                  <CheckCircle2 size={18} className="text-emerald-500" />
                  <span>{justCheckedIn ? '🎉 เช็กอินวันนี้สำเร็จแล้ว!' : 'วันนี้เช็กอินเรียบร้อยแล้ว ✨ เจอกันพรุ่งนี้'}</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>กดเช็กอินผิวใสวันนี้ (+1 วัน)</span>
                </>
              )}
            </button>
          </div>

          {/* Daily Skincare Habit Checklist */}
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-pink-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <span>📋 เช็กลิสต์ดูแลผิววันนี้</span>
              </h3>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-pink-50 text-pink-600 border border-pink-100">
                {todayHabits.length}/{DAILY_HABITS.length} ข้อ
              </span>
            </div>
            <div className="space-y-2">
              {DAILY_HABITS.map((habit) => {
                const done = todayHabits.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => toggleHabit(habit.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all active:scale-[0.99] ${
                      done
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-slate-50/70 border-slate-100 hover:border-pink-200'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-lg shrink-0">
                      {habit.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-black ${done ? 'text-emerald-800 line-through' : 'text-slate-800'}`}>
                        {habit.label}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{habit.sub}</p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        done ? 'bg-emerald-500 text-white' : 'bg-white border-2 border-slate-200'
                      }`}
                    >
                      {done && <Check size={14} strokeWidth={3} />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Milestones & Rewards */}
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-amber-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                <Gift size={15} className="text-rose-500" />
                <span>รางวัลสะสมเช็กอินต่อเนื่อง</span>
              </h3>
              <span className="text-[10px] font-bold text-slate-400">แตะเพื่อรับสิทธิ์</span>
            </div>
            <div className="space-y-2.5">
              {MILESTONES.map((m) => {
                const unlocked = currentStreak >= m.days || bestStreak >= m.days;
                const claimed = claimedCodes.includes(m.code);
                return (
                  <div
                    key={m.code}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${
                      unlocked
                        ? 'bg-gradient-to-r from-amber-50/80 to-rose-50/80 border-amber-200'
                        : 'bg-slate-50/70 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.color} text-white flex flex-col items-center justify-center shrink-0 shadow-xs ${
                          !unlocked ? 'opacity-45 grayscale' : ''
                        }`}
                      >
                        <span className="text-xs font-black leading-none">{m.days}</span>
                        <span className="text-[8px] font-bold">วัน</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-black text-slate-800 truncate">{m.reward}</p>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate">{m.badge} • {m.title}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleClaimMilestone(m)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 transition-all active:scale-95 ${
                        claimed
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : unlocked
                          ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-white shadow-xs'
                          : 'bg-slate-200/80 text-slate-500'
                      }`}
                    >
                      {claimed ? 'ดูคูปอง' : unlocked ? 'รับสิทธิ์' : `อีก ${Math.max(0, m.days - currentStreak)} วัน`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Voucher Popup Card */}
          {activeVoucher && (
            <div className="bg-gradient-to-br from-rose-500 via-pink-500 to-amber-500 rounded-3xl p-4 text-white shadow-lg relative">
              <button
                type="button"
                onClick={() => setActiveVoucher(null)}
                className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white/20 flex items-center justify-center"
              >
                <X size={14} />
              </button>
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-100 uppercase mb-1">
                <Ticket size={13} />
                <span>บัตรรับสิทธิ์สมาชิก IRIS สมุย</span>
              </div>
              <h4 className="text-base font-black">{activeVoucher.reward}</h4>
              <p className="text-[11px] text-white/90 mt-1">{activeVoucher.detail}</p>
              <div className="mt-3 bg-white/20 backdrop-blur-sm rounded-2xl px-3 py-2 flex items-center justify-between border border-white/30">
                <span className="text-[11px] font-bold">รหัสสิทธิ์:</span>
                <span className="font-mono text-sm font-black tracking-wider">{activeVoucher.code}</span>
              </div>
              <p className="text-[10px] text-white/85 mt-2">
                * แสดงหน้าจอนี้ให้พนักงานที่เคาน์เตอร์ศูนย์ความงามไอริส เกาะสมุย (เฉวง) ได้เลยค่ะ
              </p>
            </div>
          )}

          {/* Daily Skincare Tip + Quick Links */}
          <div className="bg-gradient-to-r from-teal-50 to-sky-50 rounded-3xl p-4 border border-teal-100">
            <div className="flex items-center gap-1.5 text-[11px] font-black text-teal-700 mb-1">
              <Award size={14} />
              <span>เคล็ดลับผิวใสประจำวันจาก IRIS</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{dailyTip}</p>
            <div className="flex gap-2 mt-3">
              {onOpenWeather && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWeather();
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-white border border-sky-200 text-sky-700 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <Sun size={13} /> เช็กค่า UV วันนี้
                </button>
              )}
              {onNavigateShop && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateShop();
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-teal-600 text-white text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <ShoppingBag size={13} /> ช้อปสกินแคร์
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

