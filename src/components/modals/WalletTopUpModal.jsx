import React, { useState } from 'react';
import { X, ArrowDownToLine, Banknote, Upload, CheckCircle, Copy, Loader2, Smartphone, QrCode, ShieldCheck } from 'lucide-react';
import { getFuzzyKey } from '../../utils/helpers';
import { addDoc } from 'firebase/firestore';

const MOBILE_BANKS = [
  { id: 'mobile_banking_kbank', name: 'กสิกรไทย (K PLUS)', shortName: 'K PLUS', color: 'bg-[#138f2d] text-white', logo: '/banks/kbank.png' },
  { id: 'mobile_banking_scb', name: 'ไทยพาณิชย์ (SCB EASY)', shortName: 'SCB', color: 'bg-[#4e2e7f] text-white', logo: '/banks/scb.png' },
  { id: 'mobile_banking_ktb', name: 'กรุงไทย (Krungthai)', shortName: 'KTB', color: 'bg-[#00a3e0] text-white', logo: '/banks/ktb.png' },
  { id: 'mobile_banking_bay', name: 'กรุงศรี (KMA)', shortName: 'KMA', color: 'bg-[#fec43b] text-[#4e4e4e]', logo: '/banks/bay.png' },
  { id: 'mobile_banking_bbl', name: 'กรุงเทพ (Bualuang)', shortName: 'BBL', color: 'bg-[#1e4598] text-white', logo: '/banks/bbl.png' },
];

const CLINIC_BANK_INFO = {
  bankName: 'ธนาคารกสิกรไทย (KBANK)',
  accountNo: '097-0-64324-9',
  accountName: 'ศูนย์ความงามไอริส (Iris Clinic)',
};

const LIFF_TOPUP_RETURN_URI = 'https://liff.line.me/1657901378-jqDBnplK?page=profile&topupSuccess=1';

export default function WalletTopUpModal({
  isOpen,
  setIsOpen,
  customerData,
  selectedBranch = 'เฉวง',
  showToast,
  isActionLoading,
  setIsActionLoading,
  getAppCollection,
  onTopUpSuccess,
}) {
  const [amount, setAmount] = useState('');
  const [topUpMethod, setTopUpMethod] = useState('mobile_banking'); // 'mobile_banking' | 'slip_transfer'
  const [mobileBank, setMobileBank] = useState('mobile_banking_kbank');
  const [slipImage, setSlipImage] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const predefinedAmounts = [500, 1000, 3000, 5000, 10000];

  const handleSlipChange = (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setSlipImage(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleTopUpSubmit = async (e) => {
    e?.preventDefault?.();
    setErrorMsg('');
    const topUpAmount = parseFloat(amount);

    if (!topUpAmount || topUpAmount < 20) {
      setErrorMsg('กรุณาระบุจำนวนเงินที่ต้องการเติมอย่างน้อย ฿20 ค่ะ');
      return;
    }

    const custName = getFuzzyKey(customerData, 'ชื่อ') || customerData?.name || 'ลูกค้า';
    const custPhone = getFuzzyKey(customerData, 'เบอร์โทร') || customerData?.cleanPhone || '';
    const cleanBranch = String(selectedBranch || 'เฉวง').replace(/^สาขา/, '').trim() || 'เฉวง';

    // 1. เติมเงินผ่านแอปธนาคาร (Omise Mobile Banking: K PLUS / SCB / KTB / BAY / BBL)
    if (topUpMethod === 'mobile_banking') {
      if (!mobileBank) {
        setErrorMsg('กรุณาเลือกแอปธนาคารที่ต้องการใช้ชำระเงินค่ะ');
        return;
      }
      try {
        setIsActionLoading(true);
        const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: '',
            sourceType: mobileBank,
            amount: topUpAmount,
            description: `Wallet Top-up (${custName})`,
            returnUri: LIFF_TOPUP_RETURN_URI,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || (data.status !== 'successful' && data.status !== 'pending')) {
          throw new Error(data.message || data.error || 'ไม่สามารถเชื่อมต่อแอปธนาคารได้ชั่วคราว กรุณาลองวิธีโอนแนบสลิปแทนค่ะ');
        }

        const orderNo = `TU${Date.now().toString().slice(-6)}`;
        const selectedBankObj = MOBILE_BANKS.find((b) => b.id === mobileBank);
        const orderData = {
          orderNo,
          customerName: custName,
          customerPhone: custPhone,
          cleanPhone: String(custPhone).replace(/\D/g, ''),
          lineUid: customerData?.lineUid || '',
          itemType: 'topup',
          itemName: `เติมเครดิตผ่าน${selectedBankObj?.name || 'แอปธนาคาร'}`,
          originalPrice: topUpAmount,
          discountAmount: 0,
          itemPrice: topUpAmount,
          price: topUpAmount,
          totalPrice: topUpAmount,
          paymentMethod: mobileBank,
          omiseChargeId: data.id || '',
          status: data.status === 'successful' ? 'ชำระเงินแล้ว' : 'รอตรวจสอบ',
          slipImage: '',
          createdAt: new Date().toISOString(),
          source: 'Wallet_TopUp',
          branch: cleanBranch,
          customer_note: `เติมเครดิตผ่านแอปธนาคาร (${selectedBankObj?.shortName || mobileBank})`,
        };

        await addDoc(getAppCollection('orders'), orderData);

        if (data.authorize_uri) {
          showToast?.(`กำลังเปิดแอป ${selectedBankObj?.shortName || 'ธนาคาร'} เพื่อชำระยอด ฿${topUpAmount.toLocaleString()}...`);
          window.location.href = data.authorize_uri;
          return;
        }

        showToast?.(`✅ เติมเครดิต ฿${topUpAmount.toLocaleString()} สำเร็จแล้ว!`);
        setIsOpen(false);
        setAmount('');
      } catch (err) {
        setErrorMsg(err?.message || 'ไม่สามารถเชื่อมต่อแอปธนาคารได้ชั่วคราว');
      } finally {
        setIsActionLoading(false);
      }
      return;
    }

    // 2. โอนเข้าบัญชีธนาคาร + แนบสลิป
    if (!slipImage) {
      setErrorMsg('กรุณาแนบรูปสลิปการโอนเงินก่อนยืนยันค่ะ');
      return;
    }

    try {
      setIsActionLoading(true);
      const orderNo = `TU${Date.now().toString().slice(-6)}`;
      const orderData = {
        orderNo,
        customerName: custName,
        customerPhone: custPhone,
        cleanPhone: String(custPhone).replace(/\D/g, ''),
        lineUid: customerData?.lineUid || '',
        itemType: 'topup',
        itemName: 'เติมเครดิต (Wallet Top-up)',
        originalPrice: topUpAmount,
        discountAmount: 0,
        itemPrice: topUpAmount,
        price: topUpAmount,
        totalPrice: topUpAmount,
        paymentMethod: 'transfer',
        status: 'รอตรวจสอบ',
        slipImage,
        shippingAddress: '',
        createdAt: new Date().toISOString(),
        source: 'Wallet_TopUp',
        branch: cleanBranch,
        customer_note: 'เติมเครดิตเข้าบัญชี (โอนแนบสลิป)',
      };

      await addDoc(getAppCollection('orders'), orderData);

      if (onTopUpSuccess) {
        onTopUpSuccess({
          type: 'topup',
          amount: topUpAmount,
          refNo: orderNo,
          date: new Date().toLocaleDateString('th-TH'),
          time: new Date().toLocaleTimeString('th-TH', { hour12: false, hour: '2-digit', minute: '2-digit' }),
          detail: `แจ้งเติมเครดิต (${cleanBranch}) — รอแอดมินตรวจสอบสลิป`,
          status: 'pending',
          customerName: custName,
        });
      }

      showToast?.('ส่งคำขอเติมเครดิตเรียบร้อยแล้ว รอแอดมินตรวจสอบสลิปค่ะ');
      setIsOpen(false);
      setAmount('');
      setSlipImage(null);
    } catch (err) {
      setErrorMsg('เกิดข้อผิดพลาด: ' + (err?.message || err));
    } finally {
      setIsActionLoading(false);
    }
  };

  if (!isOpen) return null;

  const currentAmount = parseFloat(amount) || 0;

  return (
    <div
      className="fixed inset-0 bg-gray-900/90 backdrop-blur-md z-[130] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in duration-200"
      onClick={() => !isActionLoading && setIsOpen(false)}
    >
      <div
        className="bg-gray-50 w-full sm:max-w-md h-[92vh] sm:h-auto max-h-[92vh] overflow-hidden rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col animate-in slide-in-from-bottom-full sm:zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white p-5 border-b border-gray-100 flex justify-between items-center shrink-0">
          <h2 className="text-lg font-black text-gray-900 flex items-center">
            <ArrowDownToLine size={20} className="mr-2 text-teal-600" /> เติมเครดิต (Top-up)
          </h2>
          <button
            type="button"
            disabled={isActionLoading}
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto hide-scrollbar p-5 pb-8 space-y-4">
          {/* Amount Input */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <label className="block text-[11px] font-black text-gray-800 mb-3 flex items-center">
              <Banknote size={14} className="mr-1.5 text-teal-500" /> ระบุจำนวนเงินที่ต้องการเติม
            </label>
            <div className="relative mb-3">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-black text-lg">฿</span>
              <input
                type="number"
                min={20}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="0.00"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-xl font-black text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {predefinedAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setAmount(amt.toString());
                    setErrorMsg('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                    amount === amt.toString()
                      ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-teal-300'
                  }`}
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Top-Up Method Switcher */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setTopUpMethod('mobile_banking');
                setErrorMsg('');
              }}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                topUpMethod === 'mobile_banking'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800 shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-emerald-300'
              }`}
            >
              <Smartphone size={20} className={topUpMethod === 'mobile_banking' ? 'text-emerald-600' : 'text-gray-400'} />
              <span className="text-xs font-black">แอปธนาคาร (ทันที)</span>
              <span className="text-[9px] text-emerald-600 font-bold">K PLUS / SCB / KTB</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTopUpMethod('slip_transfer');
                setErrorMsg('');
              }}
              className={`p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                topUpMethod === 'slip_transfer'
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-800 shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-indigo-300'
              }`}
            >
              <QrCode size={20} className={topUpMethod === 'slip_transfer' ? 'text-indigo-600' : 'text-gray-400'} />
              <span className="text-xs font-black">โอนบัญชี + แนบสลิป</span>
              <span className="text-[9px] text-indigo-600 font-bold">กสิกรไทย • ตรวจสลิป</span>
            </button>
          </div>

          {/* Mode 1: Mobile Banking App Picker */}
          {topUpMethod === 'mobile_banking' && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-2.5 animate-in fade-in">
              <div className="text-xs font-black text-gray-800 flex items-center justify-between">
                <span>เลือกแอปธนาคารบนมือถือของคุณ</span>
                <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                  <ShieldCheck size={12} /> ปลอดภัย Omise
                </span>
              </div>
              <div className="space-y-2">
                {MOBILE_BANKS.map((bank) => {
                  const selected = mobileBank === bank.id;
                  return (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => setMobileBank(bank.id)}
                      className={`w-full p-3 rounded-xl border-2 flex items-center justify-between transition-all cursor-pointer ${
                        selected
                          ? 'bg-emerald-50/70 border-emerald-500 shadow-2xs'
                          : 'bg-white border-gray-100 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={bank.logo}
                          alt={bank.shortName}
                          className="w-8 h-8 rounded-lg object-contain bg-white border border-gray-100 p-0.5"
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
              <p className="text-[10px] text-gray-500 leading-relaxed pt-1">
                เมื่อกดยืนยัน ระบบจะเด้งเปิดแอปธนาคารที่เลือกเพื่อยืนยันยอด <strong>฿{currentAmount.toLocaleString()}</strong> และพากลับเข้าแอป IRIS อัตโนมัติค่ะ
              </p>
            </div>
          )}

          {/* Mode 2: Manual Bank Transfer + Slip */}
          {topUpMethod === 'slip_transfer' && (
            <div className="space-y-3 animate-in fade-in">
              <div className="bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white p-5 rounded-2xl border border-emerald-200 text-center space-y-1.5">
                <p className="text-[11px] font-bold text-emerald-700">{CLINIC_BANK_INFO.bankName}</p>
                <p className="text-2xl font-mono font-black text-emerald-900 tracking-wider">
                  {CLINIC_BANK_INFO.accountNo}
                </p>
                <p className="text-xs font-bold text-slate-700">{CLINIC_BANK_INFO.accountName}</p>
                {currentAmount > 0 && (
                  <p className="text-xs font-black text-teal-700 pt-1">
                    ยอดโอน: ฿{currentAmount.toLocaleString()}
                  </p>
                )}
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

              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-5 text-center hover:bg-gray-50 transition-colors relative cursor-pointer bg-white">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSlipChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                {slipImage ? (
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-28 rounded-lg overflow-hidden border border-gray-200 mb-2.5 shadow-sm">
                      <img src={slipImage} alt="slip" className="w-full h-full object-cover" />
                    </div>
                    <p className="text-xs font-bold text-teal-600 flex items-center">
                      <CheckCircle size={14} className="mr-1" /> แนบสลิปแล้ว (แตะเพื่อเปลี่ยน)
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-11 h-11 bg-gray-50 rounded-full flex items-center justify-center mb-2 border border-gray-100 shadow-sm">
                      <Upload size={19} className="text-gray-400" />
                    </div>
                    <p className="text-xs font-bold text-gray-700 mb-0.5">แนบรูปสลิปโอนเงิน</p>
                    <p className="text-[10px] text-gray-500">เพื่อยืนยันการเติมเครดิต</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              ⚠️ {errorMsg}
            </div>
          )}
        </div>

        <div className="bg-white border-t border-gray-100 p-4 pb-safe shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.03)]">
          <button
            type="button"
            onClick={handleTopUpSubmit}
            disabled={isActionLoading || currentAmount < 20 || (topUpMethod === 'slip_transfer' && !slipImage)}
            className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-lg active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer ${
              isActionLoading || currentAmount < 20 || (topUpMethod === 'slip_transfer' && !slipImage)
                ? 'bg-gray-300 text-gray-500 shadow-none cursor-not-allowed'
                : 'bg-gradient-to-r from-teal-500 to-emerald-500 text-white shadow-teal-500/30 hover:opacity-95'
            }`}
          >
            {isActionLoading ? (
              <Loader2 size={18} className="animate-spin mr-2" />
            ) : topUpMethod === 'mobile_banking' ? (
              <Smartphone size={18} className="mr-2" />
            ) : (
              <ArrowDownToLine size={18} className="mr-2" />
            )}
            {isActionLoading
              ? 'กำลังดำเนินการ...'
              : topUpMethod === 'mobile_banking'
                ? `เปิดแอปธนาคารเติม ฿${currentAmount.toLocaleString()}`
                : `แจ้งโอนเงินและเติมเครดิต ฿${currentAmount.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
}
