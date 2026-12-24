import React, { useState, useEffect } from 'react';
import { Gift, Share2, Copy, Check, Trophy, Users, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { onSnapshot, query, where } from 'firebase/firestore';
import { getAppCollection, getAppDoc } from '../config/firebase';

export default function ReferralHubCard({ customerData, showToast }) {
  const [copiedRef, setCopiedRef] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [refConfig, setRefConfig] = useState({
    enabled: true,
    signupReferrerReward: 100,
    signupRefereeReward: 100,
    firstPurchaseReferrerReward: 200,
    milestones: [
      { count: 3, value: 300, label: 'คูปองส่วนลดพิเศษ ฿300' },
      { count: 5, value: 600, label: 'คูปองส่วนลด VIP ฿600' },
      { count: 10, value: 1500, label: 'คูปองทรีทเม้นต์/ส่วนลด ฿1,500' },
    ],
  });
  const [myReferrals, setMyReferrals] = useState([]);

  const cleanPhone = String(customerData?.cleanPhone || customerData?.computedPhone || customerData?.['เบอร์โทร'] || '').replace(/\D/g, '');
  const myRefCode = customerData?.referralCode || `REF-${cleanPhone.slice(-4) || 'IRIS'}`;
  const myShareLink = `https://iris-clinic-app.web.app/?ref=${encodeURIComponent(myRefCode)}`;

  useEffect(() => {
    const unsubCfg = onSnapshot(
      getAppDoc('config', 'referral'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data() || {};
          setRefConfig((prev) => ({
            ...prev,
            ...d,
            milestones: Array.isArray(d.milestones) && d.milestones.length > 0 ? d.milestones : prev.milestones,
          }));
        }
      },
      () => {}
    );

    let unsubRefs = () => {};
    if (cleanPhone) {
      const q = query(getAppCollection('referrals'), where('referrerPhone', '==', cleanPhone));
      unsubRefs = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
          setMyReferrals(list);
        },
        () => {}
      );
    }

    return () => {
      unsubCfg();
      unsubRefs();
    };
  }, [cleanPhone]);

  if (refConfig.enabled === false) return null;

  const shareText = `ชวนมาสวยที่ IRIS Queen Nature 🌿 สมัครสมาชิกผ่านลิงก์นี้รับทันทีคูปองส่วนลด ฿${refConfig.signupRefereeReward || 100}!\nรหัสแนะนำ: ${myRefCode}\n${myShareLink}`;

  const handleCopyRefLink = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedRef(true);
      showToast?.('คัดลอกลิงก์ชวนเพื่อนเรียบร้อยแล้ว! ส่งให้เพื่อนทาง LINE ได้เลย 🎉', 'success');
      setTimeout(() => setCopiedRef(false), 2500);
    } catch {
      showToast?.(`รหัสชวนเพื่อนของคุณคือ ${myRefCode}`, 'info');
    }
  };

  const handleNativeShareRef = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ชวนเพื่อนรับส่วนลด IRIS Queen Nature',
          text: `ชวนมาสวยที่ IRIS Queen Nature 🌿 สมัครสมาชิกผ่านลิงก์นี้รับทันทีคูปองส่วนลด ฿${refConfig.signupRefereeReward || 100}! (รหัส: ${myRefCode})`,
          url: myShareLink,
        });
        return;
      } catch {}
    }
    handleCopyRefLink();
  };

  const maxMilestone = Math.max(1, ...(refConfig.milestones || []).map((m) => Number(m.count || 0)));

  return (
    <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-[24px] p-5 shadow-sm border border-indigo-200/80 relative overflow-hidden space-y-4">
      <div className="absolute right-0 top-0 w-28 h-28 bg-indigo-400/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

      <div className="flex justify-between items-start gap-2 relative z-10">
        <div>
          <h3 className="text-sm font-black text-indigo-900 flex items-center gap-1.5">
            <Gift size={18} className="text-indigo-600 shrink-0" /> ชวนเพื่อนรับรางวัล 2 ต่อ + โบนัสพิเศษ
          </h3>
          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
            แชร์ลิงก์ให้เพื่อนสมัครสมาชิก <strong>รับคูปองเข้ากระเป๋าทันทีอัตโนมัติ</strong>
          </p>
        </div>
        <span className="bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full shrink-0 shadow-xs">
          ชวนแล้ว {myReferrals.length} คน
        </span>
      </div>

      {/* 2-Tier Reward Highlights */}
      <div className="grid grid-cols-2 gap-2 relative z-10">
        <div className="bg-white/95 border border-indigo-100 rounded-2xl p-3">
          <div className="text-[10px] font-black text-indigo-500 uppercase">ต่อที่ 1 • เพื่อนสมัคร</div>
          <div className="text-base font-black text-indigo-900 mt-0.5">฿{refConfig.signupReferrerReward || 100}</div>
          <div className="text-[10px] text-slate-500">ทั้งคุณและเพื่อนรับ ฿{refConfig.signupRefereeReward || 100}</div>
        </div>
        <div className="bg-white/95 border border-amber-200 rounded-2xl p-3">
          <div className="text-[10px] font-black text-amber-600 uppercase">ต่อที่ 2 • เพื่อนซื้อครั้งแรก</div>
          <div className="text-base font-black text-amber-700 mt-0.5">+฿{refConfig.firstPurchaseReferrerReward || 200}</div>
          <div className="text-[10px] text-slate-500">โบนัสเข้ากระเป๋าคุณเพิ่มอีก!</div>
        </div>
      </div>

      {/* Referral Code + QR / Copy / Share Buttons */}
      <div className="flex items-center gap-1.5 relative z-10">
        <div className="flex-1 min-w-0 bg-white border border-indigo-200 rounded-xl py-2.5 px-2.5 flex items-center justify-center border-dashed">
          <span className="font-mono font-black text-sm sm:text-base text-indigo-700 tracking-wider truncate">
            {myRefCode}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowQrModal(true)}
          className="bg-amber-50 border border-amber-300 text-amber-800 font-bold text-xs px-2.5 py-3 rounded-xl hover:bg-amber-100 active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
          title="แสดง QR Code ให้เพื่อนสแกน"
        >
          <QrCode size={15} />
          <span>QR</span>
        </button>
        <button
          type="button"
          onClick={handleCopyRefLink}
          className="bg-white border border-indigo-200 text-indigo-700 font-bold text-xs px-2.5 py-3 rounded-xl hover:bg-indigo-50 active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
        >
          {copiedRef ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          <span>{copiedRef ? 'แล้ว' : 'คัดลอก'}</span>
        </button>
        <button
          type="button"
          onClick={handleNativeShareRef}
          className="bg-indigo-600 text-white font-bold text-xs px-3 py-3 rounded-xl shadow-md hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Share2 size={14} /> แชร์
        </button>
      </div>

      {/* Milestone Bonus Progress */}
      {Array.isArray(refConfig.milestones) && refConfig.milestones.length > 0 && (
        <div className="bg-white/95 border border-purple-100 rounded-2xl p-3.5 space-y-2.5 relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-purple-900 flex items-center gap-1.5">
              <Trophy size={14} className="text-amber-500" /> โบนัสสะสมขั้นบันได
            </span>
            <span className="text-[10px] font-bold text-purple-600">
              {myReferrals.length} / {maxMilestone} คน
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {refConfig.milestones.map((m, idx) => {
              const target = Number(m.count || 0);
              const reached = myReferrals.length >= target;
              return (
                <div
                  key={idx}
                  className={`rounded-xl p-2 text-center border transition-all ${
                    reached
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                      : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  <div className="text-[10px] font-black">{reached ? '✅ ปลดล็อก' : `ครบ ${target} คน`}</div>
                  <div className="text-xs font-black mt-0.5 text-indigo-700">฿{m.value}</div>
                  <div className="text-[9px] truncate mt-0.5">{m.label || `ส่วนลด ฿${m.value}`}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Referral History List */}
      {myReferrals.length > 0 && (
        <div className="bg-white/95 border border-slate-100 rounded-2xl p-3 space-y-2 relative z-10">
          <div className="text-[11px] font-black text-slate-700 flex items-center gap-1.5">
            <Users size={13} className="text-indigo-500" /> เพื่อนที่คุณชวนสำเร็จ ({myReferrals.length})
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {myReferrals.map((r) => (
              <div key={r.id} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-50 last:border-0">
                <div className="min-w-0">
                  <div className="font-bold text-slate-800 truncate">{r.refereeName || 'สมาชิกใหม่'}</div>
                  <div className="text-[10px] text-slate-400">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString('th-TH', { day: '2-digit', month: 'short' }) : ''}
                  </div>
                </div>
                {r.firstPurchaseRewardIssued ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-black shrink-0">
                    รับครบ 2 ต่อแล้ว 🎉
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold shrink-0">
                    สมัครแล้ว • รอซื้อครั้งแรก
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 📱 QR Code Modal ให้เพื่อนสแกนสมัครรับส่วนลดทันที */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white w-full max-w-sm rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode size={20} className="text-amber-300" />
                <div>
                  <h4 className="text-sm font-black leading-tight">QR ชวนเพื่อนรับส่วนลด</h4>
                  <p className="text-[10px] text-white/80">IRIS Queen Nature</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 text-center space-y-4">
              <div className="inline-block p-4 bg-white rounded-3xl border-4 border-indigo-100 shadow-lg">
                <QRCodeSVG value={myShareLink} size={210} level="M" includeMargin />
              </div>

              <div>
                <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 font-mono font-black text-base text-indigo-700 tracking-widest">
                  {myRefCode}
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  ให้เพื่อนเปิดกล้องมือถือสแกน QR นี้เพื่อสมัครสมาชิก<br />
                  <strong className="text-indigo-700">รับคูปองส่วนลดทันที ฿{refConfig.signupRefereeReward || 100} ทั้งคุณและเพื่อน!</strong>
                </p>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyRefLink}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedRef ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copiedRef ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShareRef}
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Share2 size={14} /> แชร์ให้เพื่อน
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

