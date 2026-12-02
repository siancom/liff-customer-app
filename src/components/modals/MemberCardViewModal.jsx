import React, { useState, useMemo } from 'react';
import { 
  X, CreditCard, RotateCw, CheckCircle, 
  Award, Sparkles, Phone, FileText, ShoppingBag, ShieldCheck
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { getFuzzyKey, parseNumber } from '../../utils/helpers';

// Helper to filter real product requisition strings
function isRealProductRequisition(prod) {
  if (!prod) return false;
  const p = String(prod).trim();
  if (p === '' || p === '0' || p === '-' || p === 'ไม่มี' || p === 'null' || p === 'undefined') return false;
  if (p.toLowerCase().includes('_images/') || /\.(jpg|jpeg|png|webp)$/i.test(p)) return false;
  const lower = p.toLowerCase();
  if (['เตรียมจัดส่ง', 'จัดส่งแล้ว', 'กำลังจัดส่ง', 'รอจัดส่ง', 'ส่งแล้ว', 'รับหน้าร้าน', 'สำเร็จ', 'เรียบร้อย', 'ยกเลิก'].includes(lower)) return false;
  return true;
}

export default function MemberCardViewModal({
  isOpen,
  customer,
  products = [],
  shopName = 'IrisCare Clinic',
  globalBranch = 'สาขาเฉวง',
  onClose
}) {
  // 'back' (default - ตารางสะสมยอดสินค้าตามคำขอ), 'front'
  const [activeSide, setActiveSide] = useState('back');
  const [isFlipped, setIsFlipped] = useState(true); // true = back, false = front

  // --- DATA EXTRACTION ---
  const custName = customer?.computedName || getFuzzyKey(customer, ["ชื่อลูกค้า", "ชื่อ", "name"]) || customer?.name || 'ลูกค้าทั่วไป';
  const custNickname = customer?.computedNickname || customer?.nickname || getFuzzyKey(customer, ["ชื่อเล่น", "nickname"]) || '';
  const custPhone = customer?.computedPhone || customer?.cleanPhone || customer?.phone || getFuzzyKey(customer, ["เบอร์โทร", "phone"]) || '-';
  const memberStatus = customer?.computedMemberStatus || customer?.memberStatus || 'ทั่วไป';
  const isVip = memberStatus.includes('VIP') || memberStatus.includes('บัตรทอง') || memberStatus.includes('สมาชิกพิเศษ') || Boolean(customer?.isApproved);
  const oldAmount = Number(customer?.oldAmount || parseNumber(getFuzzyKey(customer, ["ยอดสะสม", "ยอดยกมา", "ยอดสะสมเดิม"])) || 0);

  // Helper function to parse Thai/standard dates for sorting newest first
  const parseDateForSort = (dateStr) => {
    if (!dateStr || dateStr === 'ยอดยกมา' || dateStr === '-') return 0;
    try {
      const parts = String(dateStr).trim().split(/[/.-]/);
      if (parts.length === 3) {
        const d = parseInt(parts[0], 10) || 1;
        const m = parseInt(parts[1], 10) || 1;
        let y = parseInt(parts[2], 10) || 2024;
        if (y > 2500) y -= 543;
        return new Date(y, m - 1, d).getTime();
      }
    } catch (e) {}
    return 0;
  };

  // Extract base items from customer history
  const displayItems = useMemo(() => {
    if (!customer) return [];
    const items = [];

    // 1. Old balance brought forward (if any)
    if (oldAmount > 0) {
      items.push({
        id: 'old_amount_row',
        date: 'ยอดยกมา',
        name: 'ยอดสะสมสินค้าเดิมยกมา',
        amount: oldAmount,
        recorder: 'ระบบ',
        type: 'old_balance',
        isProduct: true
      });
    }

    const isUnpaidOrExcluded = (stStr) => {
      const s = String(stStr || '').trim().toLowerCase();
      return (
        s.includes('ยกเลิก') || s.includes('คืนเงิน') || s.includes('รอชำระ') ||
        s.includes('รอตรวจสอบ') || s.includes('รอดำเนินการ') || s.includes('ยังไม่ชำระ') ||
        s.includes('ค้างชำระ') || s.includes('ชำระที่สาขา') || s.includes('จ่ายหน้าคลินิก') ||
        s === 'pending' || s === 'unpaid'
      );
    };

    const rawHistories = customer.history || customer.myHistories || [];
    const activeHistories = rawHistories.filter(h => {
      if (!h) return false;
      if (h.isCancelled || h.isRefunded || h.isRefund || h.isCreditRefund || Boolean(h.transactionType)) return false;
      const st = String(h.status || getFuzzyKey(h, ["สถานะ", "col_7", "col_8", "col_9", "col_22"]) || '').trim();
      if (isUnpaidOrExcluded(st)) return false;
      const hType = String(getFuzzyKey(h, ["ประเภท", "col_4"]) || '').trim();
      if (hType.includes('คืนเงิน') || hType === 'รับเครดิต' || hType === 'รับโอนเครดิต' || hType === 'หักเครดิต' || hType.includes('เติมเครดิต') || hType.includes('จ่ายเงินคืน')) return false;
      const hItem = String(getFuzzyKey(h, ["สินค้า", "รายการ", "col_18", "col_23"]) || '').trim();
      if (hItem.includes('คืนเงิน') || hItem.includes('เติมเครดิต')) return false;
      return true;
    });

    activeHistories.forEach((h, idx) => {
      if (h._isCourse) return;
      // If already computed as product in customerUtils
      if (h._isProduct && h._itemAmount > 0) {
        const rawProduct = String(getFuzzyKey(h, ["สินค้า", "col_18", "รายการสินค้า", "รายการเบิก"]) || '').trim();
        const rawService = String(getFuzzyKey(h, ["รายการที่ทำ", "บริการ", "col_23", "รายการ"]) || '').trim();
        const validProd = isRealProductRequisition(rawProduct) ? rawProduct : '';
        const displayName = validProd || rawService || 'สินค้า';
        const dateStr = String(getFuzzyKey(h, ["วันที่", "col_1"]) || '-');
        
        let staff = String(
          h.staffName || 
          h.seller || 
          h.cashier || 
          h.employeeName || 
          getFuzzyKey(h, ["พนักงานให้บริการ", "ผู้บันทึก", "พนักงาน", "ผู้ให้บริการ"]) || 
          ''
        ).trim();
        if (!staff || staff.includes('.png') || staff.includes('.jpg') || staff.includes('.jpeg') || staff.includes('/') || staff.includes('http') || staff.length > 25) {
          staff = 'IRIS';
        }

        items.push({
          id: h.id || `h_${idx}`,
          date: dateStr,
          name: displayName,
          amount: h._itemAmount,
          recorder: staff || 'IRIS',
          type: 'product',
          isProduct: true,
          timestamp: parseDateForSort(dateStr)
        });
        return;
      }

      // Fallback extraction
      const type = String(getFuzzyKey(h, ["ประเภท", "col_4"]) || '').trim();
      const rawProduct = String(getFuzzyKey(h, ["สินค้า", "col_18", "รายการสินค้า", "รายการเบิก"]) || '').trim();
      const rawService = String(getFuzzyKey(h, ["รายการที่ทำ", "บริการ", "col_23", "รายการ"]) || '').trim();
      const rawAction = String(getFuzzyKey(h, ["รายการ", "col_23", "สินค้า", "col_18"]) || '').trim();
      let amt = parseNumber(getFuzzyKey(h, ["ยอดสินค้า", "ยอดจัดซื้อ", "ยอดเงิน", "ยอดเบิก", "ยอด", "col_19"]));
      if (amt <= 0 && (type.includes('ซื้อสินค้า') || type.includes('สะสมยอด') || type.includes('จัดซื้อ'))) {
        amt = parseNumber(getFuzzyKey(h, ["จำนวนเงินที่ชำระ", "ยอดโอน", "ยอดเงินสด", "col_28", "col_31"]));
      }
      const dateStr = String(getFuzzyKey(h, ["วันที่", "col_1"]) || '-');
      
      let staff = String(
        h.staffName || 
        h.seller || 
        h.cashier || 
        h.employeeName || 
        getFuzzyKey(h, ["พนักงานให้บริการ", "ผู้บันทึก", "พนักงาน", "ผู้ให้บริการ"]) || 
        ''
      ).trim();
      if (!staff || staff.includes('.png') || staff.includes('.jpg') || staff.includes('.jpeg') || staff.includes('/') || staff.includes('http') || staff.length > 25) {
        staff = 'IRIS';
      }

      const validProd = isRealProductRequisition(rawProduct) ? rawProduct : '';
      const displayName = validProd || rawService || rawAction || (amt > 0 ? 'สินค้า' : 'รายการ');
      const isDeductionOrSpent = type.includes('จ่ายเงินคืน') || h.isRefund === true;
      const isPureCoursePurchase = type.includes('ซื้อคอร์ส') || type.includes('ซื้อคอส') || type.includes('สั่งซื้อคอร์ส');
      const isCourseName =
        /^c\.\s*/i.test(displayName) ||
        displayName.includes('คอร์ส') || displayName.includes('คอส') || displayName.includes('เคลียร์สิว') ||
        displayName.includes('กดสิว') || displayName.includes('ทำหน้า') || displayName.includes('ทรีทเม้น');
      const hasRealLegacyProduct = validProd.length > 0 && !isCourseName;
      const isCourseRecord =
        h.isCourse === true ||
        isPureCoursePurchase ||
        (!hasRealLegacyProduct && (type.includes('คอร์ส') || type.includes('คอส') || type.includes('บริการ') || type.includes('จี้ไฝ') || isCourseName));
      if (isCourseRecord) return;
      const isLegacy = !h.courseId;

      const isProduct = amt > 0 && !isDeductionOrSpent && (
        isLegacy ||
        type.includes('สินค้า') ||
        type.includes('จัดซื้อ') ||
        validProd.length > 0 ||
        (products && products.some(p => {
          const pName = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "name"]) || '').trim();
          return pName && (displayName.includes(pName) || pName.includes(displayName));
        }))
      );

      if (isProduct || type === 'old_balance') {
        items.push({
          id: h.id || `h_${idx}`,
          date: dateStr,
          name: displayName,
          amount: amt,
          recorder: staff || 'IRIS',
          type: isProduct ? 'product' : 'other',
          isProduct: isProduct,
          timestamp: parseDateForSort(dateStr)
        });
      }
    });

    const oldBalanceItems = items.filter(i => i.type === 'old_balance');
    const normalItems = items.filter(i => i.type !== 'old_balance').sort((a, b) => b.timestamp - a.timestamp);

    return [...oldBalanceItems, ...normalItems];
  }, [customer, products, oldAmount]);

  // Calculate total
  const calculatedTotal = useMemo(() => {
    return displayItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  }, [displayItems]);

  const activeTotal = Math.max(Number(customer?.productAccumulatedAmount || 0), calculatedTotal);
  const tableItems = useMemo(() => {
    const gap = activeTotal - calculatedTotal;
    if (gap > 0) {
      return [
        ...displayItems,
        {
          id: 'course_product_set_row',
          date: 'ชุดคอร์ส',
          name: 'ชุดผลิตภัณฑ์ในคอร์สรักษา / เครดิตเบิกใช้',
          amount: gap,
          recorder: 'IRIS',
          type: 'product',
          isProduct: true,
        },
      ];
    }
    return displayItems;
  }, [displayItems, activeTotal, calculatedTotal]);
  const vipTarget = 5000;
  const progressPercent = Math.min(100, Math.round((activeTotal / vipTarget) * 100));
  const remainingToVip = Math.max(0, vipTarget - activeTotal);

  if (!isOpen || !customer) return null;

  // Toggle flip between front and back
  const handleToggleFlip = () => {
    setIsFlipped(prev => !prev);
    setActiveSide(prev => prev === 'front' ? 'back' : 'front');
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      
      {/* Modal Container */}
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 bg-slate-50/90 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-md shadow-teal-200 shrink-0">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm sm:text-base font-black text-slate-800 truncate">
                  บัตรสะสมยอด: {custName}
                </h3>
                {custNickname && (
                  <span className="text-[10px] font-bold text-teal-700 bg-teal-100/70 px-2 py-0.5 rounded-full border border-teal-200">
                    ({custNickname})
                  </span>
                )}
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${isVip ? 'bg-amber-400 text-amber-950 shadow-2xs' : 'bg-slate-200 text-slate-700'}`}>
                  {isVip ? '⭐ VIP Member' : 'สมาชิกทั่วไป'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
                <Phone size={11} className="text-slate-400" />
                <span className="font-mono">{custPhone}</span>
                <span className="text-slate-300">•</span>
                <span className="text-teal-700 font-bold">สะสมสินค้า ฿{activeTotal.toLocaleString()}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title="ปิดหน้าต่าง"
          >
            <X size={17} />
          </button>
        </div>

        {/* View Switcher Tabs */}
        <div className="bg-slate-100/80 px-4 py-2 flex items-center justify-between gap-2 border-b border-slate-200 shrink-0">
          <div className="flex items-center bg-white p-1 rounded-xl shadow-2xs border border-slate-200 text-xs font-bold gap-1">
            <button
              type="button"
              onClick={() => {
                setActiveSide('back');
                setIsFlipped(true);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
                activeSide === 'back' 
                  ? 'bg-teal-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <CheckCircle size={13} />
              <span>📋 หลังบัตร (ตารางสะสมยอด)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSide('front');
                setIsFlipped(false);
              }}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer text-xs ${
                activeSide === 'front' 
                  ? 'bg-teal-600 text-white shadow-xs' 
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <CreditCard size={13} />
              <span>💳 หน้าบัตรสมาชิก</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleFlip}
            className="text-[11px] font-bold text-teal-700 bg-white hover:bg-teal-50 border border-teal-200 px-2.5 py-1.5 rounded-xl shadow-2xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            title="คลิกเพื่อพลิกดูอีกด้าน"
          >
            <RotateCw size={12} className="text-teal-600" />
            <span>{isFlipped ? 'พลิกดูหน้าบัตร' : 'พลิกดูหลังบัตร'}</span>
          </button>
        </div>

        {/* Modal Body / Card Display Canvas */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-900/5 flex flex-col items-center justify-start min-h-[340px]">
          
          {/* Card Presentation Container */}
          <div className="w-full flex flex-col items-center gap-4">
            
            {/* SINGLE SIDE CARD VIEW (Responsive with click to flip) */}
            <div className="w-full flex flex-col items-center">
              
              {/* Notice click to flip */}
              <p className="text-[11px] text-slate-400 font-bold mb-2 flex items-center gap-1 select-none">
                <RotateCw size={12} className="text-teal-600" /> แตะที่ตัวบัตรเพื่อพลิกหน้า-หลังได้ทันที
              </p>

              {/* The Interactive Card */}
              <div 
                onClick={handleToggleFlip}
                className="w-full cursor-pointer transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
                title="คลิกเพื่อพลิกหน้า-หลัง"
              >
                {isFlipped ? (
                  <BackCardView 
                    displayItems={tableItems}
                    activeTotal={activeTotal}
                    vipTarget={vipTarget}
                  />
                ) : (
                  <FrontCardView 
                    customer={customer}
                    custName={custName}
                    custNickname={custNickname}
                    custPhone={custPhone}
                    memberStatus={memberStatus}
                    shopName={shopName}
                    globalBranch={globalBranch}
                    activeTotal={activeTotal}
                  />
                )}
              </div>
            </div>

            {/* VIP Progress & Terms Indicator Box */}
            <div className="w-full bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <Award size={15} className="text-amber-500" />
                  <span>ความคืบหน้าสะสมยอดซื้อสินค้า</span>
                </span>
                <span className="font-black text-teal-700">
                  ฿{activeTotal.toLocaleString()} / ฿{vipTarget.toLocaleString()} ({progressPercent}%)
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                <div 
                  className="h-full bg-gradient-to-r from-teal-500 via-emerald-500 to-amber-400 rounded-full transition-all duration-500 shadow-xs"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>

              <div className="flex justify-between items-center text-[10px] sm:text-[11px] text-slate-500 font-medium pt-0.5">
                <span>
                  {remainingToVip > 0 ? (
                    <span className="text-amber-700 font-bold">
                      ขาดอีก ฿{remainingToVip.toLocaleString()} ครบ ฿5,000 อัปเกรด VIP สิทธิประโยชน์ส่วนลดสูงสุด 25%
                    </span>
                  ) : (
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <Sparkles size={12} className="text-amber-500" /> ผ่านเกณฑ์สมาชิก VIP เรียบร้อยแล้ว (ส่วนลดสูงสุด 25% ตลอดชีพ)
                    </span>
                  )}
                </span>
                <span className="font-bold text-slate-400 shrink-0 ml-1">
                  {tableItems.length} รายการ
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <p className="text-[11px] text-slate-500 font-medium truncate">
            ข้อมูลอ้างอิงจากประวัติการซื้อสินค้าของลูกค้าในระบบ
          </p>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-sm active:scale-95 transition-all cursor-pointer"
          >
            ปิด
          </button>
        </div>

      </div>

    </div>
  );
}

// ==========================================
// 📋 BACK CARD VIEW (ตารางสะสมยอดซื้อสินค้า)
// Matches user uploaded image media_1795931729536_f7d50377.png exactly!
// ==========================================
function BackCardView({ displayItems = [], activeTotal = 0, vipTarget = 5000 }) {
  // Empty handwriting rows to simulate real card
  const blankRowsNeeded = Math.max(1, 5 - Math.min(displayItems.length, 4));

  return (
    <div className="w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 p-4 sm:p-5 flex flex-col justify-between select-none">
      
      {/* Top Header */}
      <div className="flex justify-between items-center border-b border-slate-100 pb-2.5 mb-2">
        <span className="text-xs sm:text-sm font-black uppercase text-teal-800 tracking-wide flex items-center gap-1.5">
          <CheckCircle size={16} className="text-teal-600" />
          <span>ตารางสะสมยอดซื้อสินค้า</span>
        </span>
        <span className="text-[11px] sm:text-xs font-bold text-slate-500">
          เป้าหมาย ฿{vipTarget.toLocaleString()} รับสิทธิ์ VIP
        </span>
      </div>

      {/* Table of Purchases */}
      <div className="my-1 max-h-[260px] overflow-y-auto">
        <table className="w-full table-fixed border-collapse text-[11px] sm:text-xs">
          <thead className="sticky top-0 bg-slate-50 z-10">
            <tr className="bg-slate-50 text-slate-700 font-black border-b border-slate-200">
              <th className="py-2 px-1.5 text-left w-[24%]">วันที่</th>
              <th className="py-2 px-1.5 text-left w-[46%]">รายการสินค้า</th>
              <th className="py-2 px-1.5 text-right w-[18%]">ยอดเงิน</th>
              <th className="py-2 px-1 text-center w-[12%]">ผู้ตรวจ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {displayItems.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-400 font-medium text-xs italic">
                  ยังไม่มีประวัติการซื้อสินค้า
                </td>
              </tr>
            ) : (
              displayItems.map((it, i) => (
                <tr key={it.id || i} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-1.5 px-1.5 font-mono text-slate-800 whitespace-nowrap text-[10px] sm:text-[11px]">{it.date}</td>
                  <td className="py-1.5 px-1.5 text-slate-900 font-bold truncate text-[11px] sm:text-xs" title={it.name}>
                    {it.name}
                  </td>
                  <td className="py-1.5 px-1.5 text-right font-black text-teal-800 whitespace-nowrap text-[11px] sm:text-xs">
                    ฿{Number(it.amount || 0).toLocaleString()}
                  </td>
                  <td className="py-1.5 px-1 text-center text-slate-400 font-mono text-[9px] sm:text-[10px]">
                    {it.recorder || 'IRIS'}
                  </td>
                </tr>
              ))
            )}

            {/* Empty handwriting dotted rows */}
            {Array.from({ length: blankRowsNeeded }).map((_, bIdx) => (
              <tr key={`blank_${bIdx}`} className="text-slate-300 border-b border-dashed border-slate-200 h-7">
                <td className="py-1 px-1.5 font-mono text-[10px]">.../.../...</td>
                <td className="py-1 px-1.5 text-[10px]">................................................</td>
                <td className="py-1 px-1.5 text-right text-[10px]">฿........</td>
                <td className="py-1 px-1 text-center text-[10px]">...</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Card Footer: Terms & Total */}
      <div className="pt-2.5 border-t border-slate-100 mt-2 flex justify-between items-center text-[10px] sm:text-xs text-slate-500 leading-snug">
        <p className="truncate max-w-[70%] text-slate-600 font-medium">
          สะสมยอดซื้อสินค้าครบ 5,000 บาท รับสิทธิ์อัปเกรดสมาชิก VIP ส่วนลดสูงสุด 25% ตลอดชีพ
        </p>
        <p className="font-black text-slate-900 shrink-0 text-xs sm:text-sm">
          รวม: ฿{activeTotal.toLocaleString()}
        </p>
      </div>

    </div>
  );
}

// ==========================================
// 💳 FRONT CARD VIEW (หน้าบัตรสมาชิกมรกต)
// Elegant Emerald VIP Member Card with Gold Chip and QR
// Matches user uploaded image media_1795938144826_a2ac8a98.jpg exactly!
// ==========================================
function FrontCardView({
  customer,
  custName,
  custNickname,
  custPhone,
  memberStatus,
  shopName,
  globalBranch,
  activeTotal = 0
}) {
  return (
    <div className="w-full aspect-[85.6/54] rounded-3xl shadow-xl overflow-hidden relative flex flex-col justify-between p-4 sm:p-5 bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950 text-white border border-teal-500/40 select-none">
      
      {/* Glow effects */}
      <div className="absolute top-0 right-0 w-44 h-44 bg-teal-500/15 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-400/15 rounded-full blur-xl pointer-events-none"></div>

      {/* Header: Shop Name & VIP Badge */}
      <div className="relative z-10 flex justify-between items-start">
        <div>
          <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-teal-300/80 block">
            MEMBER ACCUMULATION CARD
          </span>
          <h3 className="text-xs sm:text-base font-black tracking-wide text-white drop-shadow-sm leading-tight">
            {shopName}
          </h3>
        </div>
        <div className="flex items-center gap-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
          <Award size={11} className="fill-current text-slate-950" />
          <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-wider">{memberStatus}</span>
        </div>
      </div>

      {/* Middle: Gold Metallic Smart Chip & Customer Name */}
      <div className="relative z-10 my-auto flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[8px] sm:text-[9px] font-bold text-teal-200/70 uppercase">ชื่อสมาชิก</p>
          <h4 className="text-sm sm:text-lg font-black text-white tracking-wide truncate max-w-[240px] drop-shadow-sm">
            {custName} {custNickname ? `(${custNickname})` : ''}
          </h4>
          <p className="font-mono text-[11px] sm:text-xs font-bold text-teal-300 tracking-wider mt-0.5">{custPhone}</p>
        </div>

        {/* Simulated Metallic Gold Chip */}
        <div className="w-10 h-7 sm:w-12 sm:h-9 rounded-lg bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 border border-yellow-200/70 shadow-sm flex items-center justify-center shrink-0">
          <div className="w-7 h-5 sm:w-8 sm:h-6 border border-amber-800/40 rounded-xs flex flex-col justify-around py-0.5">
            <div className="w-full h-px bg-amber-800/30"></div>
            <div className="w-full h-px bg-amber-800/30"></div>
          </div>
        </div>
      </div>

      {/* Footer: Accumulated Amount + QR Code */}
      <div className="relative z-10 pt-1.5 border-t border-teal-500/30 flex items-end justify-between gap-2">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[8px] sm:text-[9px] font-bold text-teal-200/80 uppercase">
              ยอดสะสมสินค้า:
            </span>
            <span className="text-xs sm:text-base font-black text-amber-300 tracking-tight">
              ฿{activeTotal.toLocaleString()}
            </span>
          </div>
          <p className="text-[8px] sm:text-[9px] font-medium text-teal-200/60 truncate mt-0.5">
            {globalBranch} • สิทธิ์สะสม IRIS
          </p>
        </div>

        <div className="bg-white p-1 rounded-lg shadow-sm shrink-0">
          <QRCodeSVG value={custPhone} size={32} level="M" />
        </div>
      </div>

    </div>
  );
}

