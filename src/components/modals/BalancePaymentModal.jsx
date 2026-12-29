import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CreditCard, QrCode, Smartphone, Copy, CheckCircle, Upload, Lock, Loader2, ShieldCheck } from 'lucide-react';

const MOBILE_BANKS = [
  { id: 'mobile_banking_kbank', name: 'กสิกรไทย (K PLUS)', shortName: 'K PLUS', logo: '/banks/kbank.png' },
  { id: 'mobile_banking_scb', name: 'ไทยพาณิชย์ (SCB EASY)', shortName: 'SCB', logo: '/banks/scb.png' },
  { id: 'mobile_banking_ktb', name: 'กรุงไทย (Krungthai)', shortName: 'KTB', logo: '/banks/ktb.png' },
  { id: 'mobile_banking_bay', name: 'กรุงศรี (KMA)', shortName: 'KMA', logo: '/banks/bay.png' },
  { id: 'mobile_banking_bbl', name: 'กรุงเทพ (Bualuang)', shortName: 'BBL', logo: '/banks/bbl.png' },
];

const CLINIC_BANK_INFO = {
  bankName: 'ธนาคารกสิกรไทย (KBANK)',
  accountNo: '097-0-64324-9',
  accountName: 'ศูนย์ความงามไอริส (Iris Clinic)',
};

export default function BalancePaymentModal({
  shopModal,
  setShopModal,
  parseNumber,
  paymentMethod,
  setPaymentMethod,
  showToast,
  slipImage,
  handleSlipChange,
  handleBalancePaymentSubmit,
  isSubmittingOrder,
}) {
  const maxAmount = Math.max(0, parseNumber(shopModal?.price || 0));
  const [payMode, setPayMode] = useState('full'); // 'full' | 'partial'
  const [customAmount, setCustomAmount] = useState('');
  const [selectedMobileBank, setSelectedMobileBank] = useState('mobile_banking_kbank');

  useEffect(() => {
    if (shopModal) {
      setPayMode('full');
      setCustomAmount(String(Math.round(maxAmount) || ''));
      if (paymentMethod !== 'mobile_banking' && paymentMethod !== 'transfer') {
        setPaymentMethod?.('mobile_banking');
      }
    }
  }, [shopModal, maxAmount]);

  if (!shopModal) return null;

  const activeMethod = paymentMethod === 'transfer' ? 'transfer' : 'mobile_banking';
  const effectivePayAmount =
    payMode === 'full'
      ? maxAmount
      : Math.min(maxAmount, Math.max(0, parseNumber(customAmount)));
  const remainingAfterPay = Math.max(0, maxAmount - effectivePayAmount);

  return (
    <div
      className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm z-[130] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in"
      onClick={() => !isSubmittingOrder && setShopModal(null)}
    >
      <div
        className="bg-gray-50 w-full sm:max-w-md rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col overflow-hidden animate-in slide-in-from-bottom-full sm:zoom-in-95 max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-rose-600 to-red-500 p-4 relative shrink-0 flex justify-between items-center">
          <h2 className="text-base font-black text-white flex items-center">
            <AlertCircle size={18} className="mr-2" /> ชำระยอดค้างชำระ
          </h2>
          <button
            type="button"
            disabled={isSubmittingOrder}
            onClick={() => setShopModal(null)}
            className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          {/* Debt Item Summary + Full/Partial Amount Selector */}
          <div className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-100 space-y-3">
            <div>
              <p className="text-[11px] text-gray-500 font-bold mb-0.5">
                {shopModal.debtTargetType === 'order' ? 'รายการออเดอร์ค้างชำระ' : 'รายการคอร์สค้างชำระ'}
              </p>
              <p className="text-[15px] font-black text-gray-900 leading-snug">{shopModal.name}</p>
              {shopModal.desc && (
                <p className="text-[11px] text-gray-400 font-mono mt-0.5">{shopModal.desc}</p>
              )}
            </div>

            <div className="flex justify-between items-end border-t border-gray-100 pt-3">
              <span className="text-xs font-bold text-gray-600">ยอดค้างชำระทั้งหมด</span>
              <span className="text-xl font-black text-rose-600 leading-none">
                ฿{maxAmount.toLocaleString()}
              </span>
            </div>

            {/* Full vs Partial Toggle */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPayMode('full')}
                className={`py-2 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  payMode === 'full'
                    ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-2xs'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                ชำระเต็มจำนวน
              </button>
              <button
                type="button"
                onClick={() => {
                  setPayMode('partial');
                  if (!customAmount || parseNumber(customAmount) >= maxAmount) {
                    setCustomAmount(String(Math.min(maxAmount, Math.max(100, Math.round(maxAmount / 2)))));
                  }
                }}
                className={`py-2 px-3 rounded-xl text-xs font-black border transition-all cursor-pointer ${
                  payMode === 'partial'
                    ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-2xs'
                    : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                }`}
              >
                ทยอยจ่ายบางส่วน
              </button>
            </div>

            {payMode === 'partial' && (
              <div className="bg-rose-50/60 border border-rose-200 rounded-2xl p-3 space-y-2">
                <label className="block text-[11px] font-black text-rose-800">
                  ระบุจำนวนเงินที่ต้องการชำระครั้งนี้ (บาท)
                </label>
                <input
                  type="number"
                  min={20}
                  max={maxAmount}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder={`สูงสุด ฿${maxAmount.toLocaleString()}`}
                  className="w-full bg-white border border-rose-300 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-base font-black text-gray-900 outline-none"
                />
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-gray-600">ยอดชำระครั้งนี้: <strong className="text-rose-700">฿{effectivePayAmount.toLocaleString()}</strong></span>
                  <span className="text-gray-500">ค้างคงเหลือ: ฿{remainingAfterPay.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method Box (เฉพาะ แอปธนาคาร หรือ โอนปกติเท่านั้น) */}
          <div className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-[13px] font-black text-gray-800 flex items-center">
              <CreditCard size={17} className="mr-2 text-indigo-600" /> เลือกวิธีชำระเงิน
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('mobile_banking')}
                className={`p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  activeMethod === 'mobile_banking'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-emerald-300'
                }`}
              >
                <Smartphone size={22} className={activeMethod === 'mobile_banking' ? 'text-emerald-600' : 'text-gray-400'} />
                <span className="text-xs font-black">แอปธนาคาร (ทันที)</span>
                <span className="text-[9px] font-bold text-emerald-600">K PLUS / SCB / KTB</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('transfer')}
                className={`p-3.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  activeMethod === 'transfer'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-800 shadow-xs'
                    : 'bg-white border-gray-200 text-gray-500 hover:border-indigo-300'
                }`}
              >
                <QrCode size={22} className={activeMethod === 'transfer' ? 'text-indigo-600' : 'text-gray-400'} />
                <span className="text-xs font-black">โอนปกติ + สลิป</span>
                <span className="text-[9px] font-bold text-indigo-600">กสิกรไทย • แนบสลิป</span>
              </button>
            </div>

            {activeMethod === 'mobile_banking' && (
              <div className="space-y-2 animate-in fade-in">
                <div className="text-[11px] font-black text-gray-700 flex items-center justify-between">
                  <span>เลือกแอปธนาคารบนมือถือ</span>
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    <ShieldCheck size={12} /> ปลอดภัย Omise
                  </span>
                </div>
                <div className="space-y-1.5">
                  {MOBILE_BANKS.map((bank) => {
                    const selected = selectedMobileBank === bank.id;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedMobileBank(bank.id)}
                        className={`w-full p-2.5 rounded-xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                          selected
                            ? 'bg-emerald-50/70 border-emerald-500 shadow-2xs'
                            : 'bg-white border-gray-100 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <img
                            src={bank.logo}
                            alt={bank.shortName}
                            className="w-7 h-7 rounded-lg object-contain bg-white border border-gray-100 p-0.5"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          <span className="text-xs font-black text-gray-800">{bank.name}</span>
                        </div>
                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            selected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-gray-300'
                          }`}
                        >
                          {selected && <CheckCircle size={12} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeMethod === 'transfer' && (
              <div className="space-y-3 animate-in fade-in">
                <div className="bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white p-4 rounded-2xl border border-emerald-200 text-center space-y-1.5">
                  <p className="text-[11px] font-bold text-emerald-700">{CLINIC_BANK_INFO.bankName}</p>
                  <p className="text-2xl font-mono font-black text-emerald-900 tracking-wider">
                    {CLINIC_BANK_INFO.accountNo}
                  </p>
                  <p className="text-xs font-bold text-slate-700">{CLINIC_BANK_INFO.accountName}</p>
                  <p className="text-xs font-black text-rose-600 pt-1">
                    ยอดโอนครั้งนี้: ฿{effectivePayAmount.toLocaleString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(CLINIC_BANK_INFO.accountNo.replace(/-/g, ''));
                      showToast?.('คัดลอกเลขบัญชีธนาคารแล้วค่ะ');
                    }}
                    className="mt-2 text-[11px] text-emerald-700 font-black inline-flex items-center justify-center bg-white px-4 py-2 rounded-xl border border-emerald-300 shadow-2xs hover:bg-emerald-50 active:scale-95 transition-all cursor-pointer"
                  >
                    <Copy size={13} className="mr-1.5" /> คัดลอกเลขบัญชี
                  </button>
                </div>

                <div className="border-2 border-dashed border-gray-200 rounded-2xl p-5 text-center hover:bg-gray-50 hover:border-indigo-300 transition-colors relative cursor-pointer bg-white">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSlipChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {slipImage ? (
                    <div className="flex flex-col items-center">
                      <div className="w-24 h-32 rounded-xl overflow-hidden border border-gray-200 mb-2.5 shadow-sm">
                        <img src={slipImage} alt="slip" className="w-full h-full object-cover" />
                      </div>
                      <p className="text-[11px] font-bold text-teal-600 flex items-center bg-teal-50 px-3 py-1.5 rounded-lg">
                        <CheckCircle size={14} className="mr-1.5" /> แนบสลิปแล้ว (แตะเปลี่ยนรูป)
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="w-11 h-11 bg-indigo-50 rounded-full flex items-center justify-center mb-2">
                        <Upload size={19} className="text-indigo-500" />
                      </div>
                      <p className="text-xs font-black text-gray-800 mb-0.5">แนบรูปสลิปโอนเงิน *</p>
                      <p className="text-[10px] font-medium text-gray-400">รองรับ JPG, PNG • แอดมินตรวจสอบแล้วตัดยอดค้างทันที</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleBalancePaymentSubmit(effectivePayAmount, selectedMobileBank)}
              disabled={isSubmittingOrder || effectivePayAmount < 20 || (activeMethod === 'transfer' && !slipImage)}
              className="w-full bg-gradient-to-r from-rose-600 to-red-500 hover:brightness-105 text-white py-3.5 rounded-2xl font-black text-sm shadow-lg shadow-rose-500/30 active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer disabled:opacity-45"
            >
              {isSubmittingOrder ? (
                <Loader2 size={18} className="animate-spin mr-2" />
              ) : activeMethod === 'mobile_banking' ? (
                <Smartphone size={16} className="mr-2" />
              ) : (
                <Lock size={15} className="mr-2" />
              )}
              {isSubmittingOrder
                ? 'กำลังดำเนินการ...'
                : activeMethod === 'mobile_banking'
                  ? `เปิดแอปธนาคารชำระ ฿${effectivePayAmount.toLocaleString()}`
                  : `แจ้งโอนยอดค้าง ฿${effectivePayAmount.toLocaleString()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
