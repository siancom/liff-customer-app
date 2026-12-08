import React, { useState } from 'react';
import { X, CreditCard, Calendar, CheckCircle2, Clock, AlertTriangle, Upload, Loader2, Copy, Check } from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';

const formatThDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
};

const getTodayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function MyInstallmentsModal({
  isOpen,
  onClose,
  contracts = [],
  bnplSummary = {},
  bankInfo = { bankName: 'กสิกรไทย (KBANK)', accountNo: '097-0-64324-9', accountName: 'ศูนย์ความงามไอริส (Iris Clinic)' },
}) {
  const [payingTarget, setPayingTarget] = useState(null); // { contract, inst }
  const [slipBase64, setSlipBase64] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedAcc, setCopiedAcc] = useState(false);

  if (!isOpen) return null;
  const todayIso = getTodayIso();

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX = 700;
        let w = img.width;
        let h = img.height;
        if (w > h && w > MAX) {
          h *= MAX / w;
          w = MAX;
        } else if (h >= w && h > MAX) {
          w *= MAX / h;
          h = MAX;
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        setSlipBase64(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitSlip = async () => {
    if (!payingTarget || !slipBase64) return;
    setSubmitting(true);
    try {
      const { contract, inst } = payingTarget;
      const nowIso = new Date().toISOString();
      const nextList = (contract.installments || []).map((it) =>
        it.no === inst.no
          ? { ...it, status: 'pending_verify', slipImage: slipBase64, slipUploadedAt: nowIso }
          : it
      );
      await updateDoc(doc(db, 'store_installments', contract.id), {
        installments: nextList,
        updatedAt: nowIso,
      });
      setPayingTarget(null);
      setSlipBase64('');
      alert('ส่งสลิปชำระค่างวดเรียบร้อยแล้ว รอแอดมินตรวจสอบและอนุมัตินะคะ 💚');
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-gray-900/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-gray-50 w-full sm:max-w-md max-h-[92vh] rounded-t-[32px] sm:rounded-[32px] flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <CreditCard size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">ตารางแบ่งจ่ายกับร้าน</h3>
              <p className="text-[11px] font-bold text-indigo-600">
                สิทธิ์ {bnplSummary.tierLabel || 'สมาชิก'} • วงเงิน ฿{Number(bnplSummary.creditLimit || 0).toLocaleString()}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Credit Summary Banner */}
          <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-4 space-y-2 shadow-md">
            <div className="flex justify-between items-center text-xs text-indigo-100 font-bold">
              <span>วงเงินแบ่งจ่ายคงเหลือ</span>
              <span>วงเงินทั้งหมด ฿{Number(bnplSummary.creditLimit || 0).toLocaleString()}</span>
            </div>
            <div className="text-3xl font-black">฿{Number(bnplSummary.availableLimit || 0).toLocaleString()}</div>
            <div className="text-[11px] text-indigo-100">
              ยอดค้างชำระปัจจุบัน: <b>฿{Number(bnplSummary.usedCredit || 0).toLocaleString()}</b>
              {bnplSummary.hasOverdue && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-rose-500 text-white font-black text-[10px]">
                  มีงวดเกินกำหนด
                </span>
              )}
            </div>
          </div>

          {payingTarget ? (
            <div className="bg-white rounded-2xl border border-indigo-200 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-sm text-gray-900">
                  ชำระงวดที่ {payingTarget.inst.no} (#{payingTarget.contract.orderNo})
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setPayingTarget(null);
                    setSlipBase64('');
                  }}
                  className="text-xs font-bold text-gray-400"
                >
                  ย้อนกลับ
                </button>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-100 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-indigo-700 font-bold">ยอดชำระงวดนี้</span>
                  <span className="text-lg font-black text-indigo-900">
                    ฿{Number(payingTarget.inst.amount || 0).toLocaleString()}
                  </span>
                </div>
                <div className="text-[11px] text-gray-600 pt-1 border-t border-indigo-100 flex items-center justify-between">
                  <span>
                    {bankInfo.bankName} • <b className="font-mono">{bankInfo.accountNo}</b>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(bankInfo.accountNo.replace(/\D/g, ''));
                      setCopiedAcc(true);
                      setTimeout(() => setCopiedAcc(false), 1800);
                    }}
                    className="px-2 py-0.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold inline-flex items-center gap-1"
                  >
                    {copiedAcc ? <Check size={11} /> : <Copy size={11} />}
                    {copiedAcc ? 'คัดลอกแล้ว' : 'คัดลอก'}
                  </button>
                </div>
              </div>

              <label className="block border-2 border-dashed border-indigo-200 rounded-2xl p-4 text-center cursor-pointer hover:bg-indigo-50/40">
                <Upload size={22} className="mx-auto text-indigo-500 mb-1" />
                <div className="text-xs font-black text-gray-800">
                  {slipBase64 ? 'เปลี่ยนรูปสลิปโอนเงิน' : 'แตะเพื่อแนบรูปสลิปโอนเงิน'}
                </div>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>

              {slipBase64 && (
                <img
                  src={slipBase64}
                  alt="Slip Preview"
                  className="w-36 mx-auto rounded-xl border border-gray-200 shadow-xs"
                />
              )}

              <button
                type="button"
                disabled={!slipBase64 || submitting}
                onClick={handleSubmitSlip}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white font-black text-sm flex items-center justify-center gap-2"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                ยืนยันส่งสลิปงวดที่ {payingTarget.inst.no}
              </button>
            </div>
          ) : contracts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center space-y-2">
              <CreditCard size={34} className="mx-auto text-gray-300" />
              <div className="text-sm font-bold text-gray-600">ยังไม่มีรายการแบ่งจ่าย</div>
              <p className="text-xs text-gray-400">
                สามารถเลือกวิธีชำระเงิน &ldquo;แบ่งจ่ายกับร้าน 0%&rdquo; ได้ในหน้าตะกร้าสินค้าค่ะ
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {contracts.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl border border-gray-200 p-4 space-y-3 shadow-2xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono font-black text-xs text-gray-900">#{c.orderNo}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">{c.itemsSummary}</div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                        c.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-700'
                          : c.status === 'cancelled'
                            ? 'bg-gray-200 text-gray-600'
                            : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      {c.status === 'completed' ? 'ปิดยอดแล้ว' : c.status === 'cancelled' ? 'ยกเลิก' : `ผ่อน ${c.termsCount} งวด`}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {(c.installments || []).map((inst) => {
                      const isOverdue = inst.status === 'unpaid' && inst.dueDate && inst.dueDate < todayIso && c.status !== 'cancelled';
                      return (
                        <div
                          key={inst.no}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                            inst.status === 'paid'
                              ? 'bg-emerald-50/70 border-emerald-200'
                              : inst.status === 'pending_verify'
                                ? 'bg-amber-50 border-amber-200'
                                : isOverdue
                                  ? 'bg-rose-50 border-rose-200'
                                  : 'bg-gray-50 border-gray-200'
                          }`}
                        >
                          <div>
                            <div className="font-black text-gray-800">
                              งวดที่ {inst.no} • ฿{Number(inst.amount || 0).toLocaleString()}
                            </div>
                            <div className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                              <Calendar size={10} /> ครบกำหนด {formatThDate(inst.dueDate)}
                            </div>
                          </div>

                          {inst.status === 'paid' ? (
                            <span className="text-[10px] font-black text-emerald-700 flex items-center gap-0.5">
                              <CheckCircle2 size={12} /> ชำระแล้ว
                            </span>
                          ) : inst.status === 'pending_verify' ? (
                            <span className="text-[10px] font-black text-amber-700 flex items-center gap-0.5">
                              <Clock size={12} /> รอตรวจสอบ
                            </span>
                          ) : c.status !== 'cancelled' ? (
                            <button
                              type="button"
                              onClick={() => setPayingTarget({ contract: c, inst })}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-black text-white ${
                                isOverdue ? 'bg-rose-600' : 'bg-indigo-600'
                              }`}
                            >
                              {isOverdue ? 'จ่ายด่วน' : 'จ่ายงวดนี้'}
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

