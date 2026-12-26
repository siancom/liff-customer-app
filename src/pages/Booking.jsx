import React, { useState } from 'react';
import { 
    CalendarPlus, 
    CalendarDays, 
    QrCode, 
    ChevronRight, 
    TicketCheck, 
    Ticket, 
    Eye, 
    EyeOff, 
    Sparkles, 
    ShoppingBag, 
    ArrowRight, 
    X, 
    ExternalLink, 
    Award,
    Zap,
    Layers,
    ShieldCheck,
    Flame,
    Tag,
    MapPin,
    Navigation,
    Car,
    LocateFixed,
    Loader2
} from 'lucide-react';
import { getFuzzyKey } from '../utils/helpers';
import BookingCountdown from '../components/BookingCountdown';
import { useShopDistance } from '../utils/shopDistance';

const COURSE_CATEGORY_BANNERS = [
    {
        id: 'facial',
        tab: 'courses',
        title: 'ทรีทเม้นท์ผิวหน้า',
        subtitle: '10 โปรแกรม (A - J)',
        badge: 'ยอดนิยมอันดับ 1',
        desc: 'นวดหน้าใส • ดูดสิว • RF • นาโนไวท์',
        priceTag: 'เริ่มต้น ฿399.-',
        gradient: 'from-[#ec4899] via-[#f43f5e] to-[#fb923c]',
        shadow: 'shadow-rose-500/25',
        code: 'A - J'
    },
    {
        id: 'acne_clear',
        tab: 'courses',
        title: 'เคลียร์สิว & สิวเสี้ยน',
        subtitle: 'สูตรจบปัญหาสิว',
        badge: 'ขายดีประจำคลินิก',
        desc: 'กดสิวทั่วหน้า • โอโซนร้อน • มาร์คคาเวียร์',
        priceTag: 'เริ่มต้น ฿349.-',
        gradient: 'from-[#0d9488] via-[#059669] to-[#06b6d4]',
        shadow: 'shadow-teal-500/25',
        code: 'ACNE CLEAR'
    },
    {
        id: 'machine',
        tab: 'single_courses',
        title: 'ลงเครื่องรายครั้ง (Add-on)',
        subtitle: 'เสริมการดูแลเฉพาะจุด',
        badge: 'ปรับจำนวนครั้งได้',
        desc: 'สกินสครับ • โอโซน • ไครโอ • เมโสผลักยา',
        priceTag: 'เริ่มต้น ฿100.- / ครั้ง',
        gradient: 'from-[#6366f1] via-[#7c3aed] to-[#8b5cf6]',
        shadow: 'shadow-indigo-500/25',
        code: 'MACHINE'
    },
    {
        id: 'acne_sets',
        tab: 'courses',
        title: 'รักษาสิว & ฝ้ากระ',
        subtitle: 'ฟื้นฟูผิวขั้นลึก',
        badge: 'ดูแลต่อเนื่อง 1 ปี',
        desc: 'Active Skin • ปรับสภาพผิว • เซ็ตสิว/ฝ้าลึก',
        priceTag: 'เริ่มต้น ฿1,999.-',
        gradient: 'from-[#d97706] via-[#ea580c] to-[#e11d48]',
        shadow: 'shadow-amber-500/25',
        code: 'INTENSIVE'
    },
    {
        id: 'ipl',
        tab: 'courses',
        title: 'IPL เลเซอร์กำจัดขน',
        subtitle: 'ผิวเนียนใสไร้ขน',
        badge: 'ไม่เจ็บ ปลอดภัย',
        desc: 'รักแร้ • หนวด • แขน • ขา เผยผิวเนียนใส',
        priceTag: 'เริ่มต้น ฿550.-',
        gradient: 'from-[#2563eb] via-[#4f46e5] to-[#3b82f6]',
        shadow: 'shadow-blue-500/25',
        code: 'IPL LASER'
    },
    {
        id: 'promo',
        tab: 'courses',
        title: 'โปรโมชั่นพิเศษสุดคุ้ม',
        subtitle: 'Hot Deals & 1 แถม 1',
        badge: 'ลดสูงสุด 50%',
        desc: 'โปรโมชั่น 1 แถม 1 • สิทธิพิเศษสมาชิก CRM',
        priceTag: 'ลดสูงสุด 50%',
        gradient: 'from-[#e11d48] via-[#be123c] to-[#9f1239]',
        shadow: 'shadow-red-500/25',
        code: 'HOT DEALS'
    }
];

const Booking = ({
    openBookingModal,
    myBookings,
    setGeneratedTicket,
    setBookingStep,
    setBookingCourse,
    setIsBookingModalOpen,
    setShowCancelConfirm,
    setBookingError,
    activeCourses,
    onNavigateToCategory,
    customerData,
    handleCollectCoupon,
    MOCK_COUPONS,
    onOpenLocation
}) => {
    const [showPastTickets, setShowPastTickets] = useState(false);
    const { info: distanceInfo, loading: distanceLoading, requestDistance } = useShopDistance({ autoIfGranted: true });

    const todayStr = new Date().toLocaleDateString('en-CA'); // Gets YYYY-MM-DD
    const visibleBookings = myBookings.filter(bk => {
        if (showPastTickets) return true;
        if (!bk.date) return true;
        
        try {
           const bkDateStr = new Date(bk.date).toLocaleDateString('en-CA');
           return bkDateStr >= todayStr;
        } catch (e) {
           return true;
        }
    });

    const getStatusTheme = (stRaw) => {
        const st = String(stRaw || '').trim();
        if (st === 'รอการยืนยัน' || st === 'รอเข้ารับบริการ') {
            return { border: 'border-amber-200 shadow-amber-100/50', bar: 'bg-amber-400', badge: 'bg-amber-50 text-amber-700 border-amber-200', text: 'text-amber-600', qr: 'text-amber-500' };
        }
        if (st === 'ยืนยันแล้ว') {
            return { border: 'border-blue-200 shadow-blue-100/50', bar: 'bg-blue-400', badge: 'bg-blue-50 text-blue-700 border-blue-200', text: 'text-blue-600', qr: 'text-blue-500' };
        }
        if (st === 'กำลังใช้บริการ') {
            return { border: 'border-purple-300 shadow-purple-100/50 ring-2 ring-purple-50', bar: 'bg-purple-500', badge: 'bg-purple-50 text-purple-700 border-purple-200', text: 'text-purple-600', qr: 'text-purple-500' };
        }
        if (st === 'เสร็จสิ้น') {
            return { border: 'border-emerald-200 shadow-emerald-100/50', bar: 'bg-emerald-400', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'text-emerald-600', qr: 'text-emerald-500' };
        }
        if (st.includes('ยกเลิก')) {
            return { border: 'border-gray-200 opacity-75', bar: 'bg-gray-300', badge: 'bg-gray-50 text-gray-500 border-gray-200', text: 'text-gray-500 line-through', qr: 'text-gray-300' };
        }
        return { border: 'border-indigo-100', bar: 'bg-indigo-400', badge: 'bg-indigo-50 text-indigo-700 border-indigo-100', text: 'text-indigo-600', qr: 'text-indigo-500' };
    };

    return (
        <div className="space-y-5 animate-in fade-in duration-300">
            {/* 1. ปุ่ม จองคิวบริการ / ตรวจดูคิวว่าง */}
            <div>
                <button onClick={() => openBookingModal()} className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white p-4 rounded-[24px] shadow-lg shadow-blue-500/30 flex items-center justify-between hover:opacity-90 active:scale-95 transition-all border border-blue-400">
                    <div className="flex items-center">
                    <div className="bg-white/20 p-2.5 rounded-xl mr-3"><CalendarPlus size={24} /></div>
                    <div className="text-left">
                        <p className="font-black text-base leading-tight">จองคิวบริการ / ตรวจดูคิวว่าง</p>
                        <p className="text-[10px] font-medium opacity-90 tracking-wide mt-0.5">เช็คตารางเวลาว่างแบบเรียลไทม์ และจองนัดหมายทันที</p>
                    </div>
                    </div>
                    <ChevronRight size={24} className="opacity-70" />
                </button>

                {/* 📍 แถบนำทางมาร้านแบบ 1-Tap + คำนวณระยะทางจริงจากตำแหน่งลูกค้า */}
                <div className="mt-3 p-3.5 rounded-[22px] bg-white border border-teal-100 shadow-sm space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-600 flex items-center justify-center shrink-0">
                                <MapPin size={20} />
                            </div>
                            <div className="min-w-0">
                                <p className="font-black text-xs text-slate-900 truncate">ศูนย์ความงามไอริส เกาะสมุย (เฉวง)</p>
                                <p className="text-[10px] text-slate-500 truncate">1/51 ม.6 ถ.ทวีราษฎร์ภักดี ต.บ่อผุด • เปิด 11:00–21:00 (ปิดวันอังคาร)</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 sm:flex items-center gap-1.5 shrink-0">
                            <a
                                href="https://maps.app.goo.gl/zqLgeQW5pTrRngPC6"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-xs active:scale-95 transition-all"
                            >
                                <Navigation size={13} /> นำทาง
                            </a>
                            <button
                                type="button"
                                onClick={() => onOpenLocation && onOpenLocation()}
                                className="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-[11px] flex items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
                            >
                                <Car size={13} /> แผนที่/แท็กซี่
                            </button>
                        </div>
                    </div>

                    {/* ระยะห่างระหว่างร้านกับลูกค้า */}
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        {distanceLoading ? (
                            <span className="text-[11px] font-bold text-teal-700 flex items-center gap-1.5">
                                <Loader2 size={12} className="animate-spin" /> กำลังคำนวณระยะทางจากคุณ...
                            </span>
                        ) : distanceInfo ? (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-teal-700 bg-teal-50 border border-teal-200/80 px-2.5 py-1 rounded-full">
                                <LocateFixed size={12} className="text-teal-600 shrink-0" />
                                <span>{distanceInfo.label}</span>
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={requestDistance}
                                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 hover:text-teal-800 bg-teal-50/80 hover:bg-teal-100/80 border border-teal-200/70 px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                            >
                                <LocateFixed size={12} className="text-teal-600 shrink-0" />
                                <span>เช็คระยะทางจากคุณ</span>
                            </button>
                        )}
                        {distanceInfo && (
                            <button
                                type="button"
                                onClick={requestDistance}
                                className="text-[10px] font-bold text-slate-400 hover:text-teal-600 cursor-pointer"
                            >
                                อัปเดตตำแหน่ง
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* 🌟 3. HORIZONTAL CATEGORY BANNERS (แบนเนอร์แนวนอนเลือกซื้อคอร์สแต่ละประเภท) 🌟 */}
            <div>
                <div className="flex items-center justify-between mb-2.5 px-0.5">
                    <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                        <Sparkles size={16} className="text-pink-500 fill-pink-500" />
                        เลือกซื้อคอร์สตามหมวดหมู่ (สิทธิพิเศษ CRM)
                    </h3>
                    {onNavigateToCategory && (
                        <button
                            type="button"
                            onClick={() => onNavigateToCategory('all', 'courses')}
                            className="text-xs font-bold text-pink-600 hover:text-pink-700 flex items-center gap-0.5"
                        >
                            ดูทั้งหมด <ChevronRight size={14} />
                        </button>
                    )}
                </div>

                {/* Horizontal Snap Scroll Container */}
                <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2 snap-x px-0.5">
                    {COURSE_CATEGORY_BANNERS.map((cat) => (
                        <div
                            key={cat.id}
                            onClick={() => onNavigateToCategory && onNavigateToCategory(cat.id, cat.tab)}
                            className={`snap-start shrink-0 w-[240px] sm:w-[260px] rounded-[22px] p-4 text-white relative overflow-hidden shadow-lg ${cat.shadow} cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all bg-gradient-to-br ${cat.gradient} flex flex-col justify-between`}
                        >
                            {/* Watermark Code */}
                            <div className="absolute -bottom-3 -right-2 text-[56px] font-black text-white/10 pointer-events-none select-none tracking-tighter uppercase leading-none">
                                {cat.code}
                            </div>

                            <div className="relative z-10">
                                <div className="flex items-center justify-between gap-1 mb-2">
                                    <span className="bg-white/20 backdrop-blur-xs text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                                        {cat.badge}
                                    </span>
                                    <span className="text-[10px] text-white/90 font-mono font-bold bg-black/15 px-2 py-0.5 rounded-md">
                                        {cat.code}
                                    </span>
                                </div>

                                <h4 className="text-base font-black leading-tight text-white drop-shadow-xs">
                                    {cat.title}
                                </h4>
                                <p className="text-[11px] text-white/90 font-semibold mt-0.5">
                                    {cat.subtitle}
                                </p>
                                <p className="text-[10px] text-white/75 font-medium leading-relaxed mt-1 line-clamp-1">
                                    {cat.desc}
                                </p>
                            </div>

                            <div className="mt-3.5 pt-2 border-t border-white/20 flex items-end justify-between relative z-10">
                                <div>
                                    <span className="text-[9px] text-white/80 block font-medium">ราคาพิเศษ</span>
                                    <span className="text-sm font-black text-white">{cat.priceTag}</span>
                                </div>
                                <div className="bg-white text-slate-900 rounded-xl px-2.5 py-1 text-[11px] font-black flex items-center gap-1 shadow-xs hover:bg-slate-100">
                                    <span>เลือกดู</span>
                                    <ArrowRight size={11} strokeWidth={3} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 4. ตั๋วนัดหมาย (E-Ticket) */}
            <div>
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-sm font-black text-gray-800 flex items-center">
                        <CalendarDays size={18} className="mr-2 text-indigo-500"/> ตั๋วนัดหมาย (E-Ticket)
                    </h2>
                    <button 
                        onClick={() => setShowPastTickets(!showPastTickets)}
                        className="flex items-center text-[10px] font-bold text-gray-500 hover:text-indigo-600 bg-white px-2 py-1 rounded-full border shadow-sm transition-colors"
                    >
                        {showPastTickets ? <><EyeOff size={12} className="mr-1"/> ซ่อนที่ผ่านมา</> : <><Eye size={12} className="mr-1"/> ดูที่ผ่านมา</>}
                    </button>
                </div>
                
                {visibleBookings.length > 0 ? (
                    <div className="space-y-3">
                    {visibleBookings.map((bk, i) => {
                        const theme = getStatusTheme(bk.status);
                        return (
                        <div 
                            key={i} 
                            onClick={() => { setGeneratedTicket(bk); setBookingStep(2); setBookingCourse(null); setIsBookingModalOpen(true); setShowCancelConfirm(false); setBookingError(''); }}
                            className={`bg-white rounded-2xl border cursor-pointer hover:shadow-md transition-all ${theme.border} shadow-sm overflow-hidden flex flex-col relative`}
                        >
                            <div className="flex relative">
                                <div className={`w-3 ${theme.bar}`}></div>
                                <div className="p-4 flex-1">
                                <div className="flex justify-between items-start mb-2 gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded-md border ${theme.badge}`}>{bk.status === 'รอเข้ารับบริการ' ? 'รอการยืนยัน' : bk.status}</span>
                                        {Number(bk.guestsCount || bk.pax || 1) > 1 && (
                                            <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-1">
                                                👥 {bk.guestsCount || bk.pax} ท่าน
                                            </span>
                                        )}
                                        <BookingCountdown booking={bk} />
                                    </div>
                                    <span className="font-mono text-[10px] text-gray-400 font-bold shrink-0">{bk.ticketNo}</span>
                                </div>
                                <h4 className={`font-black text-sm mb-2 ${theme.text}`}>{bk.courseName}</h4>
                                <div className="grid grid-cols-2 gap-2 text-xs items-end">
                                    <div className="pb-0.5"><p className="text-gray-400 font-bold text-[9px] uppercase">วันที่</p><p className="font-bold text-gray-800">{new Date(bk.date).toLocaleDateString('th-TH')}</p></div>
                                    <div><p className="text-gray-400 font-bold text-[9px] uppercase mb-0.5">เวลา</p><p className={`text-xl sm:text-2xl font-black tracking-tight leading-none ${theme.text.split(' ')[0]}`}>{bk.time} <span className="text-[10px] font-bold opacity-70 tracking-normal">น.</span></p></div>
                                </div>
                                </div>
                                <div className="w-12 bg-gray-50 flex items-center justify-center border-l border-gray-100 border-dashed">
                                <QrCode size={20} className={theme.qr} />
                                </div>
                            </div>
                            {(bk.status === 'รอเข้ารับบริการ' || bk.status === 'รอการยืนยัน' || bk.status === 'ยืนยันแล้ว') && (
                                <div className={`${bk.status === 'ยืนยันแล้ว' ? 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100' : 'bg-amber-50 text-amber-600 border-amber-100 hover:bg-amber-100'} cursor-pointer transition-colors text-[10px] font-bold py-2 text-center border-t flex items-center justify-center rounded-b-2xl -mt-2 pt-3`}>
                                คลิกเพื่อดู E-Ticket / เลื่อนจอง / ยกเลิกคิว <ChevronRight size={12} className="ml-1" />
                                </div>
                            )}
                        </div>
                        );
                    })}
                    </div>
                ) : (
                    <div className="bg-white p-6 rounded-[24px] border border-gray-100 text-center shadow-sm">
                    <TicketCheck size={32} className="mx-auto text-gray-200 mb-2" />
                    <p className="text-xs text-gray-500 font-bold">ท่านยังไม่มีตั๋วนัดหมายบริการ</p>
                    </div>
                )}
            </div>

            {/* 5. หรือเลือกจากคอร์สที่มีอยู่ */}
            <div>
                <h2 className="text-sm font-black text-gray-800 flex items-center mb-3">
                    <Ticket size={18} className="mr-2 text-teal-500"/> หรือเลือกจากคอร์สที่มีอยู่
                </h2>
                {activeCourses.length > 0 ? (
                    <div className="space-y-3">
                    {activeCourses.map((course, idx) => (
                        <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-center hover:border-teal-300 transition-colors cursor-pointer" onClick={() => openBookingModal(course)}>
                            <div className="pr-4">
                                <h4 className="font-black text-sm text-gray-800 line-clamp-1">{getFuzzyKey(course, "ชื่อคอส")}</h4>
                                <p className="text-[10px] text-teal-600 font-bold mt-1">คงเหลือ {course.remaining} ครั้ง</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center shrink-0">
                                <CalendarPlus size={16} className="text-teal-600" />
                            </div>
                        </div>
                    ))}
                    </div>
                ) : (
                    <div className="bg-white p-5 rounded-2xl border border-gray-100 text-center shadow-sm">
                        <p className="text-xs text-gray-500 font-bold">ไม่มีคอร์สคงเหลือให้จอง</p>
                        {onNavigateToCategory && (
                            <button
                                type="button"
                                onClick={() => onNavigateToCategory('facial', 'courses')}
                                className="mt-2.5 px-4 py-2 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 font-bold text-xs inline-flex items-center gap-1 transition-colors"
                            >
                                <Sparkles size={13} /> เลือกซื้อคอร์สใหม่เพื่อจองคิว
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Booking;
