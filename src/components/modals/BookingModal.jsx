import React, { useMemo } from 'react';
import { CalendarPlus, AlertCircle, X, CalendarDays, Loader2, CheckCircle, QrCode, Sparkles, Droplets, Zap, Crosshair, MessageCircle, Package, Clock, XCircle, MapPin, Users, ShieldCheck, CalendarX, UserPlus, Navigation, Car } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import BookingCountdown from '../BookingCountdown';
import { getFuzzyKey } from '../../utils/helpers';
import { DEFAULT_BOOKING_CONFIG, calculateBookingDuration } from '../../utils/bookingConfig';

export default function BookingModal({
    isBookingModalOpen,
    closeBookingModal,
    bookingStep,
    bookingCourse,
    bookingForm,
    setBookingForm,
    handleBookingSubmit,
    handleRescheduleSubmit,
    bookingError,
    availableBranches,
    bookingDateList,
    formatShortDate,
    getLocalDateString,
    storeHolidays = [],
    timeSlots,
    bookedTimeRanges,
    timeToMins,
    isSubmittingBooking,
    generatedTicket,
    setGeneratedTicket,
    setBookingStep,
    setBookingCourse,
    setIsBookingModalOpen,
    setShowCancelConfirm,
    setBookingError,
    showCancelConfirm,
    isActionLoading,
    handleCancelBooking,
    openReschedule,
    customerData,
    bookingConfig = DEFAULT_BOOKING_CONFIG,
    dbCustomersRaw = [],
    allFutureBookings = [],
    onRequireMemberOtp,
    onOpenPhoneVerify,
    onOpenLocation,
    onOpenRegistration,
    onOpenLogin
}) {
    const isGuestUser = !customerData || Boolean(customerData?.isGuest);
    const verifiedCustomerPhone = String(
        (!isGuestUser && customerData?.phoneVerified !== false
            ? (customerData?.cleanPhone || customerData?.phone || getFuzzyKey(customerData, 'เบอร์โทร') || '')
            : '')
    ).replace(/\D/g, '');
    const hasVerifiedPhone = verifiedCustomerPhone.length >= 9;
    const isUnverifiedSocialUser = !isGuestUser && !hasVerifiedPhone;

    const cleanGuestPhone = String(bookingForm.guestPhone || '').replace(/\D/g, '');
    const matchedMember = useMemo(() => {
        if (hasVerifiedPhone || cleanGuestPhone.length < 9) return null;
        return (dbCustomersRaw || []).find(c => {
            const p = String(getFuzzyKey(c, "เบอร์โทร") || '').replace(/\D/g, '');
            return p && (p === cleanGuestPhone || (cleanGuestPhone.length >= 9 && p.endsWith(cleanGuestPhone.slice(-9))));
        });
    }, [hasVerifiedPhone, cleanGuestPhone, dbCustomersRaw]);

    const currentServiceName = useMemo(() => {
        return bookingCourse ? (getFuzzyKey(bookingCourse, "ชื่อคอส") || 'ใช้คอส') : (bookingForm.serviceName || '');
    }, [bookingCourse, bookingForm.serviceName]);

    const totalDuration = useMemo(() => {
        return calculateBookingDuration(currentServiceName, bookingForm.guestsCount, bookingConfig);
    }, [currentServiceName, bookingForm.guestsCount, bookingConfig]);

    const isDateHoliday = (targetDateStr, targetBranch = bookingForm.branch) => {
        if (!targetDateStr) return false;
        return storeHolidays.some(h => {
            if (!h) return false;
            const matchesDate = h.date === targetDateStr || h.id === targetDateStr || String(h.id || '').startsWith(`${targetDateStr}_`) || String(h.id || '').startsWith(targetDateStr);
            if (!matchesDate) return false;

            const hBranches = Array.isArray(h.branches) && h.branches.length > 0 
                ? h.branches 
                : (h.branch ? [h.branch] : ['all']);

            if (hBranches.includes('all') || !targetBranch) return true;

            const cleanTarget = String(targetBranch).replace(/^สาขา/, '').trim().toLowerCase();
            return hBranches.some(b => {
                if (b === 'all') return true;
                const cleanB = String(b).replace(/^สาขา/, '').trim().toLowerCase();
                return cleanB === cleanTarget;
            });
        });
    };
    const getStatusUI = (status) => {
        const s = status || '';
        switch(s) {
            case 'รอการยืนยัน':
            case 'รอเข้ารับบริการ':
                return {
                    bgGradient: 'from-amber-50 to-white',
                    border: 'border-amber-100',
                    topBar: 'bg-amber-500',
                    iconWrapper: 'border-amber-50',
                    iconColor: 'text-amber-500',
                    Icon: Clock,
                    title: 'รอการยืนยัน'
                };
            case 'ยืนยันแล้ว':
            case 'รอรับบริการ':
                return { 
                    bgGradient: 'from-teal-50 to-white', 
                    border: 'border-teal-100', 
                    topBar: 'bg-teal-500', 
                    iconWrapper: 'border-teal-50', 
                    iconColor: 'text-teal-500', 
                    Icon: CheckCircle, 
                    title: 'ยืนยันการจองแล้ว' 
                };
            case 'กำลังให้บริการ': 
            case 'กำลังใช้บริการ':
                return { 
                    bgGradient: 'from-blue-50 to-white', 
                    border: 'border-blue-100', 
                    topBar: 'bg-blue-500', 
                    iconWrapper: 'border-blue-50', 
                    iconColor: 'text-blue-500', 
                    Icon: Clock, 
                    title: 'กำลังให้บริการ' 
                };
            case 'เสร็จสิ้น': 
            case 'ให้บริการเสร็จสิ้น':
                return { 
                    bgGradient: 'from-emerald-50 to-white', 
                    border: 'border-emerald-100', 
                    topBar: 'bg-emerald-500', 
                    iconWrapper: 'border-emerald-50', 
                    iconColor: 'text-emerald-500', 
                    Icon: CheckCircle, 
                    title: 'ให้บริการเสร็จสิ้น' 
                };
            case 'ยกเลิก':
            case 'ยกเลิกโดยลูกค้า':
            case 'ยกเลิกฉุกเฉิน':
                return { 
                    bgGradient: 'from-rose-50 to-white', 
                    border: 'border-rose-100', 
                    topBar: 'bg-rose-500', 
                    iconWrapper: 'border-rose-50', 
                    iconColor: 'text-rose-500', 
                    Icon: XCircle, 
                    title: 'ยกเลิกคิวแล้ว' 
                };
            case 'ไม่มาตามนัด':
                return { 
                    bgGradient: 'from-slate-50 to-white', 
                    border: 'border-slate-100', 
                    topBar: 'bg-slate-500', 
                    iconWrapper: 'border-slate-50', 
                    iconColor: 'text-slate-500', 
                    Icon: XCircle, 
                    title: 'ไม่มาตามนัด' 
                };
            default:
                return { 
                    bgGradient: 'from-teal-50 to-white', 
                    border: 'border-teal-100', 
                    topBar: 'bg-teal-500', 
                    iconWrapper: 'border-teal-50', 
                    iconColor: 'text-teal-500', 
                    Icon: CheckCircle, 
                    title: 'จองคิวสำเร็จ!' 
                };
        }
    };

    if (!isBookingModalOpen) return null;

    return (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md z-[100] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in duration-200">
           <div className="bg-white w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl relative flex flex-col">
              <button onClick={closeBookingModal} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors z-20"><X size={20} /></button>

              <h2 className="text-xl font-black text-gray-900 mb-4 flex items-center">
                 <CalendarPlus size={24} className="mr-2 text-teal-600"/>
                 {bookingStep === 1 ? 'จองคิว / ตรวจสอบคิวว่าง' : bookingStep === 2 ? 'E-Ticket นัดหมาย' : 'เลื่อนคิวนัดหมาย'}
              </h2>

              {/* STEP 1 & 3: FORM */}
              {(bookingStep === 1 || bookingStep === 3) && (
                 <form onSubmit={bookingStep === 1 ? handleBookingSubmit : handleRescheduleSubmit} className="space-y-5">
                    {bookingError && (
                        <div className="bg-red-50 text-red-600 text-[11px] font-bold p-3 rounded-xl border border-red-100 flex items-start">
                           <AlertCircle size={14} className="mr-1.5 shrink-0 mt-0.5"/> {bookingError}
                        </div>
                    )}

                    {/* สาขา (Global / Interactive) */}
                    <div className="mb-4">
                        <label className="flex items-center text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">
                            <MapPin size={14} className="mr-1 text-teal-500" />
                            เลือกสาขาที่ต้องการจอง
                        </label>
                        <div className="flex gap-2">
                            {availableBranches?.map(b => (
                                <button 
                                    key={b} 
                                    type="button" 
                                    onClick={() => {
                                        setBookingForm({...bookingForm, branch: b});
                                        // Update the default branch in local storage to keep it consistent with the user's latest choice
                                        localStorage.setItem('defaultBranch', b);
                                    }}
                                    className={`flex-1 py-3.5 rounded-2xl text-[13px] font-bold transition-all border-2 ${
                                        bookingForm.branch === b 
                                            ? 'bg-teal-500 border-teal-600 text-white shadow-md shadow-teal-500/20' 
                                            : 'bg-white border-gray-100 text-gray-600 hover:border-teal-300 hover:text-teal-600'
                                    }`}
                                >
                                    {b.replace('สาขา', '')}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* จำนวนผู้เข้ารับบริการ (1 - 3 ท่าน) */}
                    <div className="mb-4">
                        <div className="flex items-center justify-between mb-2 ml-1">
                            <label className="flex items-center text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                <Users size={14} className="mr-1 text-teal-500" />
                                จำนวนผู้เข้ารับบริการ
                            </label>
                            <span className="text-[10px] text-teal-600 font-bold bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                                เลือกได้ 1 - 3 ท่าน
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {[1, 2, 3].map((num) => {
                                const isSelected = Number(bookingForm.guestsCount || 1) === num;
                                return (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setBookingForm({ ...bookingForm, guestsCount: num })}
                                        className={`py-3 rounded-2xl text-[13px] font-black transition-all border-2 flex items-center justify-center gap-1.5 active:scale-95 ${
                                            isSelected
                                                ? 'bg-teal-500 border-teal-600 text-white shadow-md shadow-teal-500/20 scale-[1.02]'
                                                : 'bg-white border-gray-100 text-gray-600 hover:border-teal-300 hover:text-teal-600'
                                        }`}
                                    >
                                        <Users size={15} />
                                        <span>{num} ท่าน</span>
                                    </button>
                                );
                            })}
                        </div>
                        {Number(bookingForm.guestsCount || 1) > 1 && (
                            <p className="text-[11px] text-teal-700 bg-teal-50/80 p-2.5 rounded-xl border border-teal-200/80 mt-2 font-medium flex items-center gap-1.5">
                                <span>💡</span> จองพร้อมกัน {bookingForm.guestsCount} ท่าน (ทางคลินิกจะจัดเตรียมเตียงและผู้ให้บริการ {bookingForm.guestsCount} ท่านไว้รองรับ)
                            </p>
                        )}
                    </div>

                    {/* ข้อมูลลูกค้า (Guest / บัญชีที่ยังไม่ยืนยันเบอร์ / ต้องลงทะเบียนก่อน) */}
                    {!hasVerifiedPhone && (
                        isGuestUser && bookingConfig?.requireRegistrationBeforeBooking ? (
                            <div className="space-y-3 mb-4 p-5 bg-gradient-to-br from-rose-50/90 to-pink-50 border-2 border-rose-200 rounded-3xl shadow-sm text-center animate-in fade-in">
                                <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-1 shadow-xs">
                                    <UserPlus size={24} />
                                </div>
                                <h4 className="text-sm font-black text-rose-900">
                                    กรุณาลงทะเบียนประวัติลูกค้าก่อนจองคิว
                                </h4>
                                <p className="text-xs text-rose-700 leading-relaxed max-w-xs mx-auto">
                                    ทางคลินิกเปิดรับการจองคิวเฉพาะลูกค้าที่ลงทะเบียนแล้วเท่านั้น เพื่อความต่อเนื่องในการดูแลและบันทึกประวัติบริการ
                                </p>
                                <div className="pt-2 flex flex-col gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            closeBookingModal();
                                            onOpenRegistration && onOpenRegistration();
                                        }}
                                        className="w-full py-3 px-4 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-md shadow-teal-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                                    >
                                        <UserPlus size={16} />
                                        <span>ลงทะเบียนลูกค้าใหม่ทันที</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            closeBookingModal();
                                            onOpenLogin && onOpenLogin();
                                        }}
                                        className="w-full py-2.5 px-4 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-bold text-xs rounded-xl active:scale-95 transition-all flex items-center justify-center gap-1.5"
                                    >
                                        <span>เข้าสู่ระบบสมาชิก (กรณีเคยลงทะเบียนแล้ว)</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3 mb-4 p-4 sm:p-5 bg-gradient-to-br from-amber-50/60 to-orange-50/80 border-2 border-amber-200/80 rounded-3xl shadow-sm">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                    <p className="text-[11px] font-bold text-amber-800 uppercase tracking-wider ml-1 flex items-center gap-1.5">
                                        <Users size={14} className="text-amber-600" />
                                        {isUnverifiedSocialUser
                                            ? 'กรุณาระบุเบอร์โทรศัพท์ติดต่อ (จำเป็นสำหรับการจอง)'
                                            : 'ข้อมูลผู้จอง (กรุณาระบุชื่อและเบอร์โทร)'}
                                    </p>
                                </div>
                                {isGuestUser ? (
                                    <div>
                                        <input
                                            type="text"
                                            required
                                            placeholder="ชื่อผู้จอง"
                                            value={bookingForm.guestName || ''}
                                            onChange={e => setBookingForm({...bookingForm, guestName: e.target.value})}
                                            className="w-full px-4 py-3 border-2 border-white bg-white rounded-xl outline-none focus:border-teal-400 transition-all font-medium text-gray-800 text-sm shadow-sm"
                                        />
                                    </div>
                                ) : (
                                    <div className="px-3.5 py-2.5 bg-white/80 border border-amber-200/70 rounded-xl flex items-center justify-between gap-2 text-xs">
                                        <span className="text-gray-500 font-medium">ชื่อผู้จอง</span>
                                        <span className="font-bold text-gray-800 truncate">
                                            {getFuzzyKey(customerData, "ชื่อ") || customerData?.name || bookingForm.guestName || 'สมาชิก'}
                                        </span>
                                    </div>
                                )}
                                <div>
                                    <input
                                        type="tel"
                                        inputMode="tel"
                                        required
                                        placeholder="เบอร์โทรศัพท์ติดต่อ 10 หลัก (เช่น 0812345678)"
                                        value={bookingForm.guestPhone || ''}
                                        onChange={e => setBookingForm({...bookingForm, guestPhone: e.target.value})}
                                        className={`w-full px-4 py-3 border-2 bg-white rounded-xl outline-none transition-all font-medium text-gray-800 text-sm shadow-sm ${
                                            matchedMember ? 'border-amber-400 ring-2 ring-amber-200' : 'border-white focus:border-teal-400'
                                        }`}
                                    />
                                    <p className="text-[10px] text-amber-800/80 mt-1.5 ml-1 font-medium">
                                        * จำเป็นต้องระบุเบอร์โทรศัพท์เพื่อให้สาขายืนยันคิวและติดต่อกลับได้ค่ะ
                                    </p>
                                </div>
                                {isUnverifiedSocialUser && !matchedMember && onOpenPhoneVerify && (
                                    <button
                                        type="button"
                                        onClick={onOpenPhoneVerify}
                                        className="w-full py-2 px-3 bg-white hover:bg-amber-50 text-amber-800 border border-amber-300 rounded-xl font-bold text-[11px] transition-all flex items-center justify-center gap-1.5"
                                    >
                                        <ShieldCheck size={14} className="text-amber-600" />
                                        <span>หรือยืนยันเบอร์โทรด้วย OTP เพื่อผูกคอร์สและสิทธิ์ VIP ทันที</span>
                                    </button>
                                )}

                                {/* 🚨 แจ้งเตือนและบังคับยืนยันสมาชิกทันทีเมื่อพบเบอร์ในระบบ */}
                                {matchedMember && (
                                    <div className="mt-2 p-3.5 bg-white border-2 border-amber-300 rounded-2xl shadow-sm space-y-2.5 animate-in fade-in">
                                        <div className="flex items-start gap-2.5">
                                            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl shrink-0 mt-0.5">
                                                <ShieldCheck size={20} />
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-amber-900 leading-tight">
                                                    เบอร์นี้เป็นสมาชิก Iris Clinic แล้ว!
                                                </p>
                                                <p className="text-[11px] font-medium text-gray-600 mt-0.5 leading-snug">
                                                    ตรวจพบข้อมูลของคุณ <b>{getFuzzyKey(matchedMember, "ชื่อ") || 'สมาชิก'}</b> ในระบบ เพื่อความปลอดภัย ป้องกันการจองซ้ำซ้อน และเพื่อใช้สิทธิ์คอร์สของคุณ กรุณายืนยันตัวตนด้วยรหัส OTP ก่อนทำการจอง
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => onRequireMemberOtp && onRequireMemberOtp(cleanGuestPhone)}
                                            className="w-full py-2.5 px-4 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-teal-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                                        >
                                            <ShieldCheck size={16} />
                                            <span>ยืนยันตัวตนสมาชิกด้วย OTP ทันที</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )
                    )}

                    {/* วันที่ Banner */}
                    <div>
                       <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2 ml-1">วันที่ต้องการจอง</label>
                       <div className="flex gap-2 overflow-x-auto hide-scrollbar snap-x pb-2 items-center">
                           {bookingDateList.map((d, i) => {
                               const shortDate = formatShortDate(d);
                               const isSelected = bookingForm.date === shortDate.fullValue;
                               const isHoliday = isDateHoliday(shortDate.fullValue);

                               return (
                                   <button 
                                      key={i} 
                                      type="button" 
                                      disabled={isHoliday}
                                      onClick={() => setBookingForm({...bookingForm, date: shortDate.fullValue, time: ''})} 
                                      className={`snap-start shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-2xl border-2 transition-all ${
                                          isHoliday 
                                              ? 'bg-rose-50 border-rose-200 text-rose-300 cursor-not-allowed opacity-60' 
                                              : isSelected 
                                                  ? 'bg-teal-500 border-teal-600 text-white shadow-md scale-105' 
                                                  : 'bg-white border-gray-100 text-gray-600 hover:border-teal-300'
                                      }`}
                                   >
                                       <span className="text-[10px] font-bold opacity-90">{i === 0 ? 'วันนี้' : i === 1 ? 'พรุ่งนี้' : shortDate.dayName}</span>
                                       <span className={`text-2xl font-black ${isHoliday ? 'text-rose-300' : ''}`}>{shortDate.dateNum}</span>
                                       <span className="text-[10px] font-medium">{shortDate.monthName}</span>
                                       {isHoliday && <span className="text-[9px] font-bold text-rose-500 bg-rose-100 px-1 rounded mt-0.5">วันหยุด</span>}
                                   </button>
                               )
                           })}
                           {/* Calendar Picker Fallback */}
                           <div className="snap-start shrink-0 relative flex flex-col items-center justify-center w-16 h-20 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100 transition-all">
                               <input type="date" value={bookingForm.date} min={getLocalDateString(new Date())} onChange={e => setBookingForm({...bookingForm, date: e.target.value, time: ''})} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                               <CalendarDays size={20} className="mb-1" />
                               <span className="text-[9px] font-bold mt-1">ปฏิทิน</span>
                           </div>
                       </div>
                    </div>

                    {/* บริการ */}
                    {!bookingCourse && bookingStep === 1 && (
                       <div>
                          <div className="flex items-center justify-between mb-2 ml-1">
                             <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider">บริการที่ต้องการ</label>
                             {bookingForm.serviceName && (
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200 animate-in fade-in">
                                   <Clock size={12} className="text-teal-600" />
                                   เวลารวม: {totalDuration} นาที {totalDuration >= 60 && `(${Math.floor(totalDuration / 60)} ชม.${totalDuration % 60 > 0 ? ` ${totalDuration % 60} น.` : ''})`}
                                </span>
                             )}
                          </div>
                          <div className="grid grid-cols-3 gap-2 mb-3">
                             {[
                                { text: 'ทำหน้า', icon: Sparkles },
                                { text: 'กดสิว', icon: Droplets },
                                { text: 'IPLรักแร้', icon: Zap },
                                { text: 'จี้ไฝ', icon: Crosshair },
                                { text: 'ปรึกษา', icon: MessageCircle },
                                { text: 'ใช้คอส', icon: Package }
                             ].map(svc => {
                                 const currentServices = (bookingForm.serviceName || '').split(',').map(s => s.trim()).filter(Boolean);
                                 const isSelected = currentServices.includes(svc.text);
                                 return (
                                     <button
                                         key={svc.text}
                                         type="button"
                                         onClick={() => {
                                             let newServices;
                                             if (isSelected) {
                                                 newServices = currentServices.filter(s => s !== svc.text);
                                             } else {
                                                 newServices = [...currentServices, svc.text];
                                             }
                                             setBookingForm({...bookingForm, serviceName: newServices.join(', ')});
                                         }}
                                         className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-2xl border text-[11px] font-black transition-all active:scale-95 ${isSelected ? 'bg-gradient-to-br from-teal-500 to-emerald-500 text-white border-teal-500 shadow-md shadow-teal-500/30' : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-700'}`}
                                     >
                                         <svc.icon size={20} className={isSelected ? 'text-white' : 'text-teal-500'} />
                                         {svc.text}
                                     </button>
                                 );
                             })}
                          </div>
                          <input
                             type="text"
                             value={bookingForm.serviceName}
                             onChange={e => setBookingForm({...bookingForm, serviceName: e.target.value})}
                             placeholder="เช่น ทำหน้า, กดสิว"
                             className="w-full px-4 py-3 border-2 border-gray-100 bg-gray-50/50 rounded-2xl outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-400/10 transition-all font-medium text-gray-800"
                          />
                       </div>
                    )}

                    {/* แสดงระยะเวลาเมื่อจองจากคอร์สเดิม */}
                    {bookingCourse && (
                       <div className="flex items-center justify-between p-3 bg-teal-50/60 rounded-2xl border border-teal-200/80 mb-2">
                          <span className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
                             <Clock size={14} className="text-teal-600" /> ระยะเวลาบริการโดยประมาณ
                          </span>
                          <span className="text-xs font-black text-teal-700 font-mono">
                             {totalDuration} นาที {totalDuration >= 60 && `(${Math.floor(totalDuration / 60)} ชม.${totalDuration % 60 > 0 ? ` ${totalDuration % 60} น.` : ''})`}
                          </span>
                       </div>
                    )}

                    {/* เวลา */}
                    <div>
                       <div className="flex items-center justify-between mb-2 ml-1">
                          <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">เวลา (เลือกรอบเวลาที่ว่าง)</label>
                          {!isDateHoliday(bookingForm.date) && (
                          <div className="flex items-center gap-2 text-[10px]">
                             <span className="flex items-center gap-1 font-semibold text-teal-600">
                                <span className="w-2 h-2 rounded-full bg-teal-500 inline-block"></span> ว่าง
                             </span>
                             <span className="flex items-center gap-1 font-semibold text-emerald-600">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span> เปิดรับเพิ่ม
                             </span>
                             <span className="flex items-center gap-1 font-semibold text-blue-600">
                                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span> จองเพิ่มได้
                             </span>
                             <span className="flex items-center gap-1 font-semibold text-gray-400">
                                <span className="w-2 h-2 rounded-full bg-gray-300 inline-block"></span> เต็ม
                             </span>
                          </div>
                          )}
                       </div>
                       {isDateHoliday(bookingForm.date) ? (
                          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700 animate-in fade-in my-1 shadow-sm">
                             <CalendarX className="shrink-0 w-8 h-8 text-rose-500" />
                             <div>
                                <div className="font-bold text-sm">วันที่เลือกเป็นวันหยุดคลินิก (ปิดทำการ)</div>
                                <div className="text-xs text-rose-600 mt-0.5">
                                   {bookingForm.branch ? `${bookingForm.branch} ` : ""}ปิดให้บริการในวันที่คุณเลือก กรุณาเลือกวันอื่นค่ะ
                                </div>
                             </div>
                          </div>
                       ) : (
                       <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto pr-1">
                          {timeSlots.map(time => {
                              const slotStart = timeToMins(time);
                              
                              // คำนวณความจุสล็อต (Capacity): ค่าตั้งต้น + โควต้าพิเศษที่พนักงานกดเปิดรับเพิ่ม
                              const baseCapacity = Number(bookingConfig?.maxConcurrentBookings || 2);
                              const currentBranch = bookingForm.branch || 'สาขาเฉวง';
                              const cleanBranch = currentBranch.replace(/^สาขา/, '').trim();
                              const overrideKey1 = `${bookingForm.date}_${currentBranch}_${time}`;
                              const overrideKey2 = `${bookingForm.date}_${cleanBranch}_${time}`;
                              const extraCapacity = Number(bookingConfig?.extraSlotOverrides?.[overrideKey1] || bookingConfig?.extraSlotOverrides?.[overrideKey2] || 0);
                              const totalCapacity = baseCapacity + extraCapacity;

                              // นับจำนวนคิวที่จองซ้อนในช่วงเวลานี้
                              const overlappingBookings = bookedTimeRanges.filter(b => Math.max(slotStart, b.start) < Math.min(slotStart + totalDuration, b.end));
                              const isSlotFull = overlappingBookings.length >= totalCapacity;

                              let isPast = false;
                              if (bookingForm.date === getLocalDateString(new Date())) {
                                  const now = new Date();
                                  const currentMins = now.getHours() * 60 + now.getMinutes();
                                  isPast = slotStart < currentMins + 30;
                              }

                              // ตรวจสอบว่าลูกค้ารายนี้มีคิวเดิมในรอบนี้อยู่แล้วหรือไม่
                              const currentCustomerPhone = hasVerifiedPhone ? verifiedCustomerPhone : cleanGuestPhone;
                              const myBookingInThisSlot = currentCustomerPhone.length >= 9 && (allFutureBookings || []).find(b => {
                                  const bp = String(b.cleanPhone || b.customerPhone || b.phone || '').replace(/\D/g, '');
                                  const isSame = bp && (bp === currentCustomerPhone || (currentCustomerPhone.length >= 9 && bp.endsWith(currentCustomerPhone.slice(-9))));
                                  const isNotCancelled = !['ยกเลิก', 'ยกเลิกโดยลูกค้า', 'ยกเลิกฉุกเฉิน', 'ไม่มาตามนัด'].includes(b.status);
                                  if (!isSame || !isNotCancelled || b.date !== bookingForm.date) return false;
                                  const bStart = timeToMins(b.time);
                                  const bEnd = bStart + Number(b.duration || 60);
                                  return Math.max(slotStart, bStart) < Math.min(slotStart + totalDuration, bEnd);
                              });

                              // หากลูกค้ามีคิวอยู่แล้ว แต่คลินิกอนุญาตให้จองคิวเพิ่มได้ (ความยืดหยุ่น) หรือมีโควต้าว่าง ให้สามารถกดจองได้
                              const allowMultiple = bookingConfig?.allowCustomerMultipleBookings !== false;
                              const disabled = isPast || (isSlotFull && !extraCapacity);

                              return (
                                  <button
                                      key={time}
                                      type="button"
                                      disabled={disabled}
                                      onClick={() => setBookingForm({...bookingForm, time})}
                                      className={`py-2 px-1 rounded-xl border-2 transition-all flex flex-col items-center justify-center ${
                                          bookingForm.time === time
                                              ? 'bg-teal-500 border-teal-600 text-white shadow-md scale-[1.02]'
                                              : myBookingInThisSlot
                                                  ? 'bg-blue-50/80 border-blue-300 text-blue-900 hover:border-blue-500'
                                                  : extraCapacity > 0
                                                      ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900 hover:border-emerald-500'
                                                      : disabled
                                                          ? 'bg-gray-50 border-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                                                          : 'bg-white border-teal-100 text-gray-800 hover:border-teal-400 hover:shadow-sm'
                                      }`}
                                  >
                                      <span className="text-xs font-mono font-black">{time}</span>
                                      <span className={`text-[8px] font-bold mt-0.5 tracking-tight ${
                                          bookingForm.time === time
                                              ? 'text-teal-100'
                                              : myBookingInThisSlot
                                                  ? 'text-blue-600 font-black'
                                                  : extraCapacity > 0
                                                      ? 'text-emerald-700 font-black'
                                                      : disabled
                                                          ? 'text-gray-400'
                                                          : 'text-teal-600'
                                      }`}>
                                          {myBookingInThisSlot ? 'จองเพิ่มได้' : disabled ? (isPast ? 'เลยเวลา' : 'เต็ม') : extraCapacity > 0 ? 'เปิดรับเพิ่ม' : 'ว่าง'}
                                      </span>
                                  </button>
                              );
                          })}
                       </div>
                       )}

                       {/* แสดงข้อความแจ้งเตือนเมื่อเลือกรอบเวลาที่ตนเองเคยจองไว้แล้ว เพื่อยืนยันการจองเพิ่มอย่างยืดหยุ่น */}
                       {(() => {
                          if (!bookingForm.time) return null;
                          const currentCustomerPhone = hasVerifiedPhone ? verifiedCustomerPhone : cleanGuestPhone;
                          const slotStart = timeToMins(bookingForm.time);
                          const myBooking = currentCustomerPhone.length >= 9 && (allFutureBookings || []).find(b => {
                              const bp = String(b.cleanPhone || b.customerPhone || b.phone || '').replace(/\D/g, '');
                              const isSame = bp && (bp === currentCustomerPhone || (currentCustomerPhone.length >= 9 && bp.endsWith(currentCustomerPhone.slice(-9))));
                              const isNotCancelled = !['ยกเลิก', 'ยกเลิกโดยลูกค้า', 'ยกเลิกฉุกเฉิน', 'ไม่มาตามนัด'].includes(b.status);
                              if (!isSame || !isNotCancelled || b.date !== bookingForm.date) return false;
                              const bStart = timeToMins(b.time);
                              const bEnd = bStart + Number(b.duration || 60);
                              return Math.max(slotStart, bStart) < Math.min(slotStart + totalDuration, bEnd);
                          });

                          if (!myBooking) return null;

                          return (
                              <div className="mt-2.5 p-3 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-between text-xs text-blue-900 animate-in fade-in">
                                  <div className="flex items-center gap-2">
                                      <span className="text-base">💡</span>
                                      <div>
                                          <p className="font-bold">คุณมีนัดหมายรอบเวลานี้อยู่แล้ว ({myBooking.serviceName || myBooking.courseName || 'บริการ'})</p>
                                          <p className="text-[11px] text-blue-700">สามารถกดจองคิวเพิ่มอีก 1 คิวได้ทันที เพื่อความสะดวกและยืดหยุ่น</p>
                                      </div>
                                  </div>
                                  <span className="px-2.5 py-1 bg-blue-600 text-white rounded-lg text-[10px] font-black shrink-0">
                                      จองคิวเพิ่ม
                                  </span>
                              </div>
                          );
                       })()}
                    </div>

                    <div className="pt-2">
                       {matchedMember ? (
                          <button
                             type="button"
                             onClick={() => onRequireMemberOtp && onRequireMemberOtp(cleanGuestPhone)}
                             className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-amber-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 text-base"
                          >
                             <ShieldCheck size={20} />
                             ยืนยันตัวตนสมาชิกด้วย OTP ก่อนจอง
                          </button>
                       ) : (isGuestUser && bookingConfig?.requireRegistrationBeforeBooking) ? (
                          <button
                             type="button"
                             onClick={() => {
                                closeBookingModal();
                                onOpenRegistration && onOpenRegistration();
                             }}
                             className="w-full bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 text-base"
                          >
                             <UserPlus size={20} />
                             ลงทะเบียนประวัติลูกค้าก่อนจองคิว
                          </button>
                       ) : (
                          <button
                             type="submit"
                             disabled={isSubmittingBooking}
                             className="w-full bg-teal-500 hover:bg-teal-600 text-white font-black py-4 rounded-2xl shadow-lg shadow-teal-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 text-base"
                          >
                             {isSubmittingBooking ? <Loader2 size={20} className="animate-spin" /> : <CalendarPlus size={20} />}
                             ยืนยันการจองคิว
                          </button>
                       )}
                    </div>
                 </form>
              )}

              {/* STEP 2: TICKET VIEW */}
              {bookingStep === 2 && generatedTicket && (() => {
                 const statusUI = getStatusUI(generatedTicket.status);
                 return (
                 <div className="space-y-4 animate-in zoom-in-95">
                     <div className={`bg-gradient-to-b ${statusUI.bgGradient} p-5 rounded-2xl border ${statusUI.border} text-center relative overflow-hidden`}>
                         <div className={`absolute top-0 left-0 w-full h-2 ${statusUI.topBar}`}></div>
                         <div className={`mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm border ${statusUI.iconWrapper} mb-3`}>
                             <statusUI.Icon size={32} className={statusUI.iconColor} />
                         </div>
                         <h3 className="font-black text-lg text-gray-900 mb-1">{statusUI.title}</h3>
                         <p className="text-[11px] text-gray-500 mb-4">แสดง E-Ticket นี้ให้พนักงานเมื่อมาถึงสาขา</p>

                         <div className={`bg-white p-4 rounded-xl border border-dashed ${statusUI.border} mb-4 text-left space-y-2 relative`}>
                             <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                 <span className="text-[10px] text-gray-500 font-bold">หมายเลขการจอง</span>
                                 <span className={`text-sm font-mono font-black ${statusUI.iconColor}`}>{generatedTicket.ticketNo}</span>
                             </div>
                             <div className="flex justify-between items-center pb-1">
                                 <span className="text-[10px] text-gray-500 font-bold">บริการ</span>
                                 <span className="text-xs font-black text-gray-800 line-clamp-1 text-right ml-4">{generatedTicket.courseName}</span>
                             </div>
                             <div className="flex justify-between items-center pb-1">
                                 <span className="text-[10px] text-gray-500 font-bold">สาขา</span>
                                 <span className="text-xs font-bold text-gray-800">{generatedTicket.branch}</span>
                             </div>
                             <div className="flex justify-between items-center pb-1">
                                 <span className="text-[10px] text-gray-500 font-bold">จำนวนผู้รับบริการ</span>
                                 <span className="text-xs font-black text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 flex items-center gap-1">
                                     <Users size={12} /> {Number(generatedTicket.guestsCount || generatedTicket.pax || 1)} ท่าน
                                 </span>
                             </div>
                             <div className="flex justify-between items-center">
                                 <span className="text-[10px] text-gray-500 font-bold">วัน-เวลา</span>
                                 <span className="text-xs font-black text-indigo-600">
                                     {new Date(generatedTicket.date).toLocaleDateString('th-TH')} <span className="mx-1">เวลา</span> {generatedTicket.time} น.
                                 </span>
                             </div>
                             <div className="flex justify-between items-center pt-2 mt-1 border-t border-gray-100">
                                 <span className="text-[10px] text-gray-500 font-bold">เวลานัดหมาย</span>
                                 <BookingCountdown booking={generatedTicket} />
                             </div>
                             {generatedTicket.status === 'ยกเลิกฉุกเฉิน' && generatedTicket.cancelReason && (
                                 <div className="flex justify-between items-center pt-2 mt-2 border-t border-rose-100">
                                     <span className="text-[10px] text-rose-500 font-bold">สาเหตุการยกเลิก</span>
                                     <span className="text-[11px] font-black text-rose-600 text-right ml-4 line-clamp-2">{generatedTicket.cancelReason}</span>
                                 </div>
                             )}
                         </div>

                         <div className="mx-auto bg-white p-2 rounded-xl inline-block border border-gray-100 shadow-sm">
                             <QRCodeSVG value={generatedTicket.ticketNo} size={100} level="H" />
                         </div>

                         {/* 📍 ปุ่มนำทางมาร้านบนตั๋วจองคิว (E-Ticket) */}
                         <div className="mt-4 grid grid-cols-2 gap-2">
                             <a
                                 href="https://maps.app.goo.gl/zqLgeQW5pTrRngPC6"
                                 target="_blank"
                                 rel="noopener noreferrer"
                                 className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-black text-[11px] shadow-sm flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                             >
                                 <Navigation size={13} /> นำทาง Google Maps
                             </a>
                             <button
                                 type="button"
                                 onClick={() => {
                                     if (onOpenLocation) {
                                         closeBookingModal();
                                         onOpenLocation();
                                     } else {
                                         window.open('https://maps.app.goo.gl/zqLgeQW5pTrRngPC6', '_blank', 'noopener,noreferrer');
                                     }
                                 }}
                                 className="py-2.5 px-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 font-black text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                             >
                                 <Car size={13} /> แผนที่ / การ์ดแท็กซี่
                             </button>
                         </div>
                     </div>

                     {/* Action Buttons */}
                     {(!generatedTicket.status || !['ยกเลิก', 'ยกเลิกโดยลูกค้า', 'ยกเลิกฉุกเฉิน', 'เสร็จสิ้น', 'ให้บริการเสร็จสิ้น', 'ไม่มาตามนัด', 'กำลังให้บริการ', 'กำลังใช้บริการ'].includes(generatedTicket.status)) && (
                     <div className="grid grid-cols-2 gap-3 mt-4">
                         {showCancelConfirm ? (
                             <div className="col-span-2 bg-red-50 border border-red-200 p-3 rounded-xl flex flex-col items-center">
                                 <p className="text-[11px] font-bold text-red-700 mb-2">ต้องการยกเลิกคิวนี้ใช่หรือไม่?</p>
                                 <div className="flex gap-2 w-full">
                                     <button onClick={() => setShowCancelConfirm(false)} className="flex-1 py-2 bg-white text-gray-600 border border-gray-200 rounded-lg text-[10px] font-bold">ไม่, กลับไป</button>
                                     <button onClick={handleCancelBooking} disabled={isActionLoading} className="flex-1 py-2 bg-red-500 text-white rounded-lg text-[10px] font-bold flex justify-center items-center">
                                         {isActionLoading ? <Loader2 size={12} className="animate-spin" /> : 'ยืนยันยกเลิกคิว'}
                                     </button>
                                 </div>
                             </div>
                         ) : (
                             <>
                                <button onClick={() => setShowCancelConfirm(true)} className="py-3 bg-red-50 text-red-600 rounded-xl font-bold text-xs hover:bg-red-100 transition-colors border border-red-100">ยกเลิกคิว</button>
                                <button onClick={openReschedule} className="py-3 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs hover:bg-indigo-100 transition-colors border border-indigo-100">เลื่อนคิว</button>
                             </>
                         )}
                     </div>
                     )}
                 </div>
                 );
              })()}
           </div>
        </div>
    );
}
