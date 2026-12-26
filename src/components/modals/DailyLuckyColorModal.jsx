import React, { useMemo, useState } from 'react';
import { X, Sparkles, Shirt, Heart, Briefcase, Coins, Ban, Palette, CalendarCheck, Calendar } from 'lucide-react';

// 0 = อาทิตย์, 1 = จันทร์, ..., 6 = เสาร์
const LUCKY_DAYS = [
  {
    dow: 0,
    dayName: 'วันอาทิตย์',
    short: 'อา',
    theme: 'from-rose-400 via-red-400 to-orange-400',
    work: [
      { name: 'สีแดง / ชมพู', hex: '#ef4444' },
      { name: 'สีส้มพีช', hex: '#fb923c' },
    ],
    money: [
      { name: 'สีเขียวเหนี่ยวทรัพย์', hex: '#10b981' },
      { name: 'สีดำ / เทาเข้ม', hex: '#334155' },
    ],
    love: [
      { name: 'สีชมพูพาสเทล', hex: '#f472b6' },
      { name: 'สีครีม / ขาวนวล', hex: '#fef3c7' },
    ],
    avoid: [{ name: 'สีฟ้า / น้ำเงิน', hex: '#2563eb' }],
    lipNail: 'ลิปโทนแดงอมส้ม / คอรัลใส • เล็บสีนู้ดพีชหรือแดงเชอร์รี่',
    beautyRitual: 'วันแห่งพลังออร่า! เหมาะทำทรีตเมนต์เติมความกระจ่างใสและทากันแดดเข้มข้นก่อนออกแดด',
    auspiciousNote: 'เหมาะเปิดตัวลุคใหม่ ถ่ายรูปโปรไฟล์ และนัดพบปะผู้ใหญ่',
  },
  {
    dow: 1,
    dayName: 'วันจันทร์',
    short: 'จ',
    theme: 'from-amber-400 via-yellow-400 to-lime-400',
    work: [
      { name: 'สีเขียวอ่อน / มินต์', hex: '#34d399' },
      { name: 'สีเหลืองนวล', hex: '#facc15' },
    ],
    money: [
      { name: 'สีม่วงลาเวนเดอร์', hex: '#a855f7' },
      { name: 'สีส้มทอง', hex: '#f59e0b' },
    ],
    love: [
      { name: 'สีฟ้าอ่อน / พาสเทล', hex: '#38bdf8' },
      { name: 'สีขาวไข่มุก', hex: '#f8fafc' },
    ],
    avoid: [{ name: 'สีแดงสด', hex: '#dc2626' }],
    lipNail: 'ลิปโทนชมพูกลีบกุหลาบ / นู้ดน้ำตาล • เล็บสีไข่มุกหรือลาเวนเดอร์',
    beautyRitual: 'วันเสริมเสน่ห์เมตตา เหมาะนวดหน้ายกกระชับ เติมความชุ่มชื้นให้ผิวดูอิ่มฟูรับสัปดาห์ใหม่',
    auspiciousNote: 'เหมาะเจรจาธุรกิจ ปิดการขาย และนัดคุยงานสำคัญ',
  },
  {
    dow: 2,
    dayName: 'วันอังคาร',
    short: 'อ',
    theme: 'from-pink-400 via-rose-400 to-fuchsia-400',
    work: [
      { name: 'สีม่วงพลัม', hex: '#9333ea' },
      { name: 'สีน้ำเงินกรมท่า', hex: '#1d4ed8' },
    ],
    money: [
      { name: 'สีส้มอิฐ / ทอง', hex: '#ea580c' },
      { name: 'สีเทาเมทัลลิก', hex: '#64748b' },
    ],
    love: [
      { name: 'สีชมพูโรสโกลด์', hex: '#ec4899' },
      { name: 'สีแดงเบอร์กันดี', hex: '#be123c' },
    ],
    avoid: [{ name: 'สีเหลือง / ขาวล้วน', hex: '#eab308' }],
    lipNail: 'ลิปโทนชมพูตุ่น / เบอร์รี่ • เล็บสีชมพูไซรัปหรือโรสโกลด์',
    beautyRitual: 'เหมาะผลัดเซลล์ผิวอ่อนโยนและมาส์กหน้าเติมน้ำที่บ้าน (คลินิกปิดทุกวันอังคารนะคะ)',
    auspiciousNote: 'เหมาะวางแผนงาน ลุยงานที่ต้องใช้ความมั่นใจและการตัดสินใจไว',
  },
  {
    dow: 3,
    dayName: 'วันพุธ',
    short: 'พ',
    theme: 'from-emerald-400 via-teal-400 to-cyan-400',
    work: [
      { name: 'สีส้ม / น้ำตาลคาราเมล', hex: '#d97706' },
      { name: 'สีเขียวใบไม้', hex: '#16a34a' },
    ],
    money: [
      { name: 'สีฟ้าคราม / น้ำเงิน', hex: '#0284c7' },
      { name: 'สีเทา / ดำ', hex: '#334155' },
    ],
    love: [
      { name: 'สีเหลืองครีม', hex: '#fde047' },
      { name: 'สีขาวบริสุทธิ์', hex: '#f1f5f9' },
    ],
    avoid: [{ name: 'สีชมพูสด', hex: '#ec4899' }],
    lipNail: 'ลิปโทนส้มพีช / นู้ดคาราเมล • เล็บสีเขียวมัทฉะหรือนู้ดใส',
    beautyRitual: 'วันดีสำหรับเคลียร์สิว ดีท็อกซ์ผิว และบำรุงลดความมันส่วนเกิน',
    auspiciousNote: 'เหมาะสื่อสาร ประสานงาน ส่งของ และเริ่มต้นดูแลผิวคอร์สใหม่',
  },
  {
    dow: 4,
    dayName: 'วันพฤหัสบดี',
    short: 'พฤ',
    theme: 'from-orange-400 via-amber-400 to-yellow-400',
    work: [
      { name: 'สีฟ้า / น้ำเงินสดใส', hex: '#0ea5e9' },
      { name: 'สีเขียวหยก', hex: '#059669' },
    ],
    money: [
      { name: 'สีแดง / ส้มทอง', hex: '#f97316' },
      { name: 'สีเหลืองทอง', hex: '#eab308' },
    ],
    love: [
      { name: 'สีเขียวพาสเทล', hex: '#4ade80' },
      { name: 'สีครีมเบจ', hex: '#f5e6c8' },
    ],
    avoid: [{ name: 'สีม่วงเข้ม / ดำล้วน', hex: '#581c87' }],
    lipNail: 'ลิปโทนส้มอมแดง / พีชละมุน • เล็บสีทองแชมเปญหรือนู้ดเบจ',
    beautyRitual: 'วันครูและวันมงคล เหมาะทำหัตถการบำรุงล้ำลึก ลงเครื่องฟื้นฟูผิวให้ดูอ่อนเยาว์',
    auspiciousNote: 'วันธงชัยด้านความรู้และการเริ่มต้นสิ่งดีๆ เหมาะจองคิวดูแลผิว',
  },
  {
    dow: 5,
    dayName: 'วันศุกร์',
    short: 'ศ',
    theme: 'from-sky-400 via-cyan-400 to-indigo-400',
    work: [
      { name: 'สีขาว / ครีม', hex: '#f8fafc' },
      { name: 'สีเหลืองอ่อน', hex: '#fef08a' },
    ],
    money: [
      { name: 'สีชมพู / แดงกุหลาบ', hex: '#f43f5e' },
      { name: 'สีเขียวเทอร์ควอยซ์', hex: '#14b8a6' },
    ],
    love: [
      { name: 'สีส้มพาสเทล', hex: '#fb923c' },
      { name: 'สีฟ้าสดใส', hex: '#38bdf8' },
    ],
    avoid: [{ name: 'สีเทาเข้ม / ดำสนิท', hex: '#1e293b' }],
    lipNail: 'ลิปโทนชมพูฉ่ำวาว / กลอสใส • เล็บสีฟ้าพาสเทลหรือชมพูมุก',
    beautyRitual: 'วันแห่งความรักและความงาม! เหมาะเติมออร่าหน้าใสก่อนออกเดทหรือเดินถนนคนเดินบ่อผุดคืนนี้',
    auspiciousNote: 'เหมาะนัดเดท ปาร์ตี้ พบปะลูกค้า และเสริมเสน่ห์ความประทับใจ',
  },
  {
    dow: 6,
    dayName: 'วันเสาร์',
    short: 'ส',
    theme: 'from-violet-400 via-purple-400 to-indigo-400',
    work: [
      { name: 'สีเทาเงิน / ดำ', hex: '#475569' },
      { name: 'สีน้ำตาลโกโก้', hex: '#78350f' },
    ],
    money: [
      { name: 'สีฟ้า / น้ำเงิน', hex: '#2563eb' },
      { name: 'สีแดงทับทิม', hex: '#e11d48' },
    ],
    love: [
      { name: 'สีชมพูอ่อน', hex: '#f9a8d4' },
      { name: 'สีม่วงอ่อน', hex: '#c084fc' },
    ],
    avoid: [{ name: 'สีเขียวสด', hex: '#16a34a' }],
    lipNail: 'ลิปโทนแดงเชอร์รี่ / ชมพูอมม่วง • เล็บสีนู้ดเทาหรือกลิตเตอร์เงิน',
    beautyRitual: 'วันพักผ่อนสุดสัปดาห์ เหมาะจัดเต็มคอร์สนวดผ่อนคลาย สปาผิวหน้าให้สดชื่น',
    auspiciousNote: 'เหมาะพักผ่อน ช้อปปิ้ง และดูแลตัวเองให้พร้อมสำหรับสัปดาห์ใหม่',
  },
];

export default function DailyLuckyColorModal({ isOpen, onClose, onGoToBooking }) {
  const todayDow = new Date().getDay();
  const [selectedDow, setSelectedDow] = useState(todayDow);

  const dayInfo = useMemo(
    () => LUCKY_DAYS.find((d) => d.dow === selectedDow) || LUCKY_DAYS[0],
    [selectedDow]
  );

  if (!isOpen) return null;

  const isToday = selectedDow === todayDow;

  return (
    <div
      className="fixed inset-0 z-[105] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] bg-gradient-to-b from-[#fdf4ff] via-[#fff9f5] to-[#f5f3ff] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-purple-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`bg-gradient-to-r ${dayInfo.theme} px-5 pt-5 pb-4 text-white relative shrink-0`}>
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-white/90 uppercase tracking-wider mb-1">
            <Shirt size={14} />
            <span>IRIS Daily Lucky Color &amp; Beauty Guide</span>
          </div>
          <h2 className="text-xl font-black tracking-tight flex items-center gap-2">
            <span>สีเสื้อมงคล {dayInfo.dayName}</span>
            {isToday && (
              <span className="text-[10px] bg-white/25 px-2.5 py-0.5 rounded-full font-black">วันนี้</span>
            )}
          </h2>
          <p className="text-xs text-white/90 mt-1">
            เช็กสีมงคลก่อนแต่งตัว • สีลิป/สีเล็บเสริมออร่า • ฤกษ์สวยประจำวัน
          </p>

          {/* Day Selector */}
          <div className="grid grid-cols-7 gap-1 mt-3.5 bg-white/20 backdrop-blur-md p-1 rounded-2xl">
            {LUCKY_DAYS.map((d) => (
              <button
                key={d.dow}
                type="button"
                onClick={() => setSelectedDow(d.dow)}
                className={`py-1.5 rounded-xl text-[11px] font-black transition-all ${
                  selectedDow === d.dow
                    ? 'bg-white text-slate-800 shadow-xs'
                    : 'text-white/90 hover:bg-white/15'
                }`}
              >
                {d.short}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 space-y-3.5">
          {/* 4 Color Categories */}
          <div className="grid grid-cols-1 gap-2.5">
            {[
              { title: 'การงานราบรื่น ผู้ใหญ่เอ็นดู', icon: <Briefcase size={14} className="text-sky-600" />, items: dayInfo.work, bg: 'bg-sky-50/70 border-sky-100' },
              { title: 'การเงิน โชคลาภ เหนี่ยวทรัพย์', icon: <Coins size={14} className="text-emerald-600" />, items: dayInfo.money, bg: 'bg-emerald-50/70 border-emerald-100' },
              { title: 'เสน่ห์ เมตตามหานิยม ความรัก', icon: <Heart size={14} className="text-rose-500" />, items: dayInfo.love, bg: 'bg-rose-50/70 border-rose-100' },
              { title: 'สีกาลกิณี (ควรเลี่ยงวันนี้)', icon: <Ban size={14} className="text-slate-500" />, items: dayInfo.avoid, bg: 'bg-slate-100/80 border-slate-200' },
            ].map((cat) => (
              <div key={cat.title} className={`rounded-2xl p-3.5 border ${cat.bg}`}>
                <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 mb-2">
                  {cat.icon}
                  <span>{cat.title}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {cat.items.map((c) => (
                    <div
                      key={c.name}
                      className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200/80 shadow-2xs"
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-slate-200 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="text-[11px] font-black text-slate-700">{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Lip & Nail Aura */}
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-pink-100">
            <h3 className="text-xs font-black text-pink-700 flex items-center gap-1.5 mb-1.5">
              <Palette size={14} /> สีลิป &amp; สีเล็บเสริมออร่าวันนี้
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">{dayInfo.lipNail}</p>
          </div>

          {/* Beauty Ritual & Auspicious Day */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-3xl p-4 border border-purple-100 space-y-2.5">
            <div>
              <h3 className="text-xs font-black text-purple-800 flex items-center gap-1.5 mb-1">
                <Sparkles size={14} className="text-purple-500" /> ฤกษ์สวย &amp; คำแนะนำดูแลผิว
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed">{dayInfo.beautyRitual}</p>
            </div>
            <div className="pt-2 border-t border-purple-100/80">
              <p className="text-[11px] font-bold text-purple-700 flex items-center gap-1.5">
                <CalendarCheck size={13} /> {dayInfo.auspiciousNote}
              </p>
            </div>
            {onGoToBooking && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToBooking();
                }}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
              >
                <Calendar size={14} /> จองคิวเสริมออร่าที่ IRIS สมุย
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

