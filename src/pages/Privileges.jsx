import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Gift, Sparkles, Star, Heart, ArrowRight, ChevronRight, Loader2, Ticket, CheckCircle2, QrCode, Camera, Clock, X, Radio, Tv, Gamepad2, ShieldAlert, Film } from 'lucide-react';
import { parseThaiDate, getFuzzyKey } from '../utils/helpers';
import { QRCodeSVG } from 'qrcode.react';
import Gamification from './Gamification';
import PointsArticleModal from '../components/modals/PointsArticleModal';
import IrisMovieShowtimesModal from '../components/modals/IrisMovieShowtimesModal';
import LuxuryPrivilegeIcon from '../components/ui/LuxuryPrivilegeIcon';
import { fetchOpenMeteo, mapWmoWeather, buildWeatherAlerts } from '../components/modals/SamuiWeatherModal';

export default function Privileges({ customerData, parseNumber, handleRedeemReward, MOCK_COUPONS, marketingPromotions, handleCollectCoupon, dbLuckyPrizes, dbRedeemTiers, showToast, handleRequestVIPUpgrade, onOpenTarot, onOpenRunCampaign, onOpenMoleFortune, onOpenRadio, onOpenWeather, onOpenTvVideo, onOpenDailyGlow, onOpenSamuiHub, onOpenLuckyColor, onOpenMysteryDeal, onOpenGlowDiary, onOpenAiChat, onOpenSpaGame, onOpenBubbleGame, onOpenAcneGame, pointsEnabled = true, gamificationEnabled = true, couponsEnabled = true }) {
  const tier = customerData?.memberStatus || 'Member';
  const [activeSubTab, setActiveSubTab] = useState('rewards');
  const [isPointsArticleOpen, setIsPointsArticleOpen] = useState(false);
  const [showGamesHub, setShowGamesHub] = useState(false);
  const [showMediaHub, setShowMediaHub] = useState(false);
  const [showMovieModal, setShowMovieModal] = useState(false);
  const [liveWeatherSummary, setLiveWeatherSummary] = useState(null);

  // Fetch live Samui weather + UV alert summary for the Weather Banner (15-min sessionStorage cache)
  useEffect(() => {
    if (!onOpenWeather) return;
    let cancelled = false;
    const CACHE_KEY = 'iris_samui_weather_banner_v1';
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - (parsed.ts || 0) < 15 * 60 * 1000 && parsed.data) {
          setLiveWeatherSummary(parsed.data);
          return;
        }
      }
    } catch {}
    fetchOpenMeteo(9.5357, 100.0417)
      .then((data) => {
        if (cancelled || !data?.current) return;
        const wmo = mapWmoWeather(data.current.weather_code ?? 1);
        const alerts = buildWeatherAlerts(data);
        const summary = {
          temp: Math.round(data.current.temperature_2m),
          emoji: wmo.emoji,
          label: wmo.label,
          uv: Number(data.current.uv_index ?? 0),
          alerts,
        };
        setLiveWeatherSummary(summary);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: summary }));
        } catch {}
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [onOpenWeather]);

  const hasAnyGame = Boolean(onOpenSpaGame || onOpenBubbleGame || onOpenAcneGame);
  const enabledGameCount = [onOpenSpaGame, onOpenBubbleGame, onOpenAcneGame].filter(Boolean).length;
  const hasAnyMedia = Boolean(onOpenRadio || onOpenTvVideo);

  // Calculate birthday month
  const birthdayVal = customerData ? (getFuzzyKey(customerData, ["วันเกิด", "birthday"]) || '') : '';
  let birthMonth = null;
  if (birthdayVal) {
     const birthDateObj = new Date(birthdayVal);
     if (!isNaN(birthDateObj.getTime())) {
        birthMonth = birthDateObj.getMonth();
     } else {
        const parts = String(birthdayVal).split(/[-/]/);
        if (parts.length >= 3) {
           birthMonth = parseInt(parts[1], 10) - 1;
        }
     }
  }

  // Calculate points history & total dynamic points
  let totalEarnedPoints = 0;
  const pointsHistory = [];
  const historyList = customerData?.history || [];
  historyList.forEach((h, index) => {
      const type = String(getFuzzyKey(h, ["ประเภท", "col_4"]) || '');
      const amt = parseNumber(getFuzzyKey(h, ["ยอดสินค้า", "ยอดจัดซื้อ", "ยอดเงิน", "ยอด", "col_19"])) || 0;
      const dateStr = String(getFuzzyKey(h, ["วันที่", "col_3", "col_1"]) || '').trim();
      
      const isSpend = type.includes('เบิก') || type.includes('จ่าย') || type.includes('หัก') || type.includes('ถอน');
      if (amt > 0 && !isSpend) {
          let basePoints = Math.floor(amt / 100);
          if (basePoints > 0) {
              let multiplier = 1;
              const badges = [];
              
              const parsedDate = parseThaiDate(dateStr);
              if (parsedDate) {
                  const day = parsedDate.getDate();
                  const month = parsedDate.getMonth();
                  
                  if (day === (month + 1)) {
                      multiplier = 2;
                      badges.push(`วันเลขเบิ้ล (${day}/${month + 1})`);
                  }
                  
                  if (birthMonth !== null && month === birthMonth) {
                      multiplier = 2;
                      badges.push(`โปรเดือนเกิด`);
                  }
              }
              
              const pointsEarned = basePoints * multiplier;
              totalEarnedPoints += pointsEarned;
              pointsHistory.push({
                  id: `earn-${index}`,
                  date: dateStr,
                  title: `ได้รับคะแนนจากการซื้อสินค้า/บริการ`,
                  desc: type || 'ชำระเงินหน้าร้าน',
                  points: pointsEarned,
                  type: 'earn',
                  amount: amt,
                  badges: badges,
                  timestamp: parsedDate ? parsedDate.getTime() : 0
              });
          }
      }
  });

  // Fallback to lifetime spend if no history matched but there is spent balance
  if (totalEarnedPoints === 0 && (parseNumber(customerData?.realAccumulatedAmount) || 0) > 0) {
      totalEarnedPoints = Math.floor((parseNumber(customerData?.realAccumulatedAmount) || 0) / 100);
  }

  const points = totalEarnedPoints - parseNumber(customerData?.redeemedPoints || 0);

  const redeemedRewardsList = customerData?.redeemedRewards || [];
  redeemedRewardsList.forEach((item, index) => {
      pointsHistory.push({
          id: `redeem-${item.id || index}`,
          date: item.redeemedAt ? new Date(item.redeemedAt).toLocaleDateString('th-TH') : '-',
          title: `แลกรับของรางวัล: ${item.name}`,
          desc: item.isUsed ? 'ใช้สิทธิ์เรียบร้อยแล้ว' : 'ยังไม่ได้ใช้สิทธิ์',
          points: -item.points,
          type: 'redeem',
          amount: null,
          badges: [],
          timestamp: item.redeemedAt ? new Date(item.redeemedAt).getTime() : 0
      });
  });

  pointsHistory.sort((a, b) => b.timestamp - a.timestamp);
  const [redeemingId, setRedeemingId] = useState(null);
  const [alertMsg, setAlertMsg] = useState({ show: false, msg: '', type: '' });
  const [showQRVoucher, setShowQRVoucher] = useState(null);

  const activePromos = marketingPromotions?.filter(p => p.isActive !== false) || [];

  const rewards = (dbRedeemTiers || []).filter(r => r.isActive !== false);

  const doRedeem = async (reward) => {
      setRedeemingId(reward.id);
      const res = await handleRedeemReward(reward);
      if(res.success) {
          setAlertMsg({ show: true, msg: 'แลกของรางวัลสำเร็จ!', type: 'success' });
      } else {
          setAlertMsg({ show: true, msg: res.msg || 'เกิดข้อผิดพลาด', type: 'error' });
      }
      setRedeemingId(null);
      setTimeout(() => setAlertMsg({ show: false, msg: '', type: '' }), 3000);
  };

  const redeemedList = customerData?.redeemedRewards || [];
  const collectedCoupons = customerData?.collectedCoupons || [];
  
  const generalCoupons = (MOCK_COUPONS || []).filter(c => !c.isPersonal && !c.isBatch && c.isActive !== false);
  const personalVouchers = (MOCK_COUPONS || []).filter(c => c.isPersonal && c.customerPhone === customerData?.cleanPhone);

  const handleScanCode = async () => {
    if (window.liff && window.liff.isLoggedIn() && window.liff.scanCodeV2) {
      try {
        const result = await window.liff.scanCodeV2();
        if (result && result.value) {
            handleScanResult(result.value);
        }
      } catch (e) {
        if (showToast) showToast("เกิดข้อผิดพลาดในการเปิดกล้อง หรือไม่ได้ใช้งานผ่านแอป LINE", "error");
      }
    } else {
        const code = window.prompt("จำลองการสแกน (นอกแอป LINE) กรุณากรอกรหัสคูปอง:");
        if (code) handleScanResult(code);
    }
  };

  const handleScanResult = (val) => {
      try {
          const data = JSON.parse(val);
          if (data.type === 'voucher' && data.code) {
             handleCollectCoupon(data.code);
          } else {
             handleCollectCoupon(val);
          }
      } catch(e) {
          handleCollectCoupon(val);
      }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-10">

      {alertMsg.show && (
         <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full shadow-lg text-xs font-bold flex items-center animate-in slide-in-from-top-4 ${alertMsg.type === 'success' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
            {alertMsg.type === 'success' ? <CheckCircle2 size={16} className="mr-2"/> : null} {alertMsg.msg}
         </div>
      )}

      {/* Header Profile Summary */}
      <div className="bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 rounded-[32px] p-6 text-white shadow-lg relative overflow-hidden -mx-4 -mt-6 rounded-t-none">
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
        <div className="relative z-10">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[11px] uppercase tracking-widest font-bold text-teal-100">สิทธิพิเศษ &amp; คูปอง</h2>
              {pointsEnabled && (
                <button 
                  type="button"
                  onClick={() => setIsPointsArticleOpen(true)}
                  className="bg-white/20 hover:bg-white/30 text-white text-[10px] font-black px-2.5 py-1 rounded-full border border-white/30 backdrop-blur-md flex items-center gap-1 active:scale-95 transition-all cursor-pointer shadow-xs"
                >
                  <Sparkles size={11} className="text-yellow-300 fill-yellow-300" />
                  <span>คู่มือการสะสมแต้ม</span>
                </button>
              )}
            </div>
            {pointsEnabled ? (
              <>
                <p className="text-3xl font-black mb-2 flex items-center">
                    {points.toLocaleString()} <Star size={24} className="ml-2 text-yellow-300 fill-yellow-300 drop-shadow-sm" />
                </p>
                <p className="text-sm font-bold opacity-90 mb-4">คะแนนสะสม (Iris Points)</p>
              </>
            ) : (
              <p className="text-xl font-black mb-3">สิทธิพิเศษสำหรับสมาชิก IRIS</p>
            )}

            <div className="flex gap-2">
                <div className="bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20 flex-1 text-center">
                    <p className="text-[10px] text-teal-100 font-bold mb-1">สถานะสมาชิก</p>
                    <p className="text-sm font-black">{tier}</p>
                </div>
                {pointsEnabled && (
                  <div className="bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20 flex-1 text-center">
                      <p className="text-[10px] text-teal-100 font-bold mb-1">คะแนนหมดอายุ</p>
                      <p className="text-sm font-black text-white/80">-</p>
                  </div>
                )}
            </div>
        </div>
      </div>

      <div className="px-4 -mt-4 relative z-20 mb-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-2 flex gap-1">
              <button onClick={() => setActiveSubTab('rewards')} className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all flex justify-center items-center gap-1.5 ${activeSubTab === 'rewards' ? 'bg-teal-100 text-teal-700' : 'text-slate-400 hover:text-slate-600'}`}>
                  <Gift size={14} /> สิทธิพิเศษ
              </button>
              {pointsEnabled && (
                <button onClick={() => setActiveSubTab('pointsHistory')} className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all flex justify-center items-center gap-1.5 ${activeSubTab === 'pointsHistory' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-400 hover:text-slate-600'}`}>
                    <Clock size={14} /> ประวัติคะแนน
                </button>
              )}
              {gamificationEnabled && (
                <button onClick={() => setActiveSubTab('gamification')} className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all flex justify-center items-center gap-1.5 ${activeSubTab === 'gamification' ? 'bg-purple-100 text-purple-700' : 'text-slate-400 hover:text-slate-600'}`}>
                    <Sparkles size={14} /> ลุ้นโชค
                </button>
              )}
          </div>
      </div>

      {pointsEnabled && activeSubTab === 'pointsHistory' && (
          <div className="space-y-4 animate-in fade-in duration-300 px-1 pb-10">
              <div className="bg-gradient-to-r from-indigo-500 via-indigo-600 to-purple-600 rounded-3xl p-5 text-white shadow-lg relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-24 h-24 bg-white/10 rounded-full blur-xl -mr-6 -mt-6"></div>
                  <div className="relative z-10 flex justify-between items-center">
                      <div>
                          <h4 className="font-bold text-indigo-100 text-xs mb-1 uppercase tracking-wider">คะแนนสะสมทั้งหมด</h4>
                          <span className="text-3xl font-black tracking-tight flex items-center gap-1.5">
                              {points.toLocaleString()} <Star size={24} className="fill-yellow-300 text-yellow-300 drop-shadow-sm" />
                          </span>
                      </div>
                      <div className="text-right bg-white/20 backdrop-blur-sm border border-white/20 px-3.5 py-2 rounded-2xl">
                          <p className="text-[9px] text-indigo-100 font-bold mb-0.5">เดือนเกิดของคุณ</p>
                          <p className="text-xs font-black">
                              {(() => {
                                  if (birthMonth === null) return 'ไม่ได้ระบุ';
                                  const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
                                  return months[birthMonth];
                              })()}
                          </p>
                      </div>
                  </div>
                  <div className="mt-4 border-t border-white/10 pt-3 flex justify-between text-[9px] text-indigo-100/90 font-bold">
                      <span>ยอดแต้มที่เคยสะสมรวม: {totalEarnedPoints.toLocaleString()} แต้ม</span>
                      <span>แลกรับไปแล้ว: {parseNumber(customerData?.redeemedPoints).toLocaleString()} แต้ม</span>
                  </div>
              </div>

              <div className="space-y-3">
                  {pointsHistory.length > 0 ? (
                      pointsHistory.map((item) => {
                          const isEarn = item.type === 'earn';
                          return (
                              <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 flex items-center justify-between transition-all hover:shadow-md">
                                  <div className="flex-1 min-w-0 pr-3">
                                      <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                          <h4 className="font-bold text-slate-800 text-xs truncate leading-snug">{item.title}</h4>
                                          {item.badges.map(badge => (
                                              <span key={badge} className="bg-amber-100 text-amber-700 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-amber-200">
                                                  {badge}
                                              </span>
                                          ))}
                                      </div>
                                      <p className="text-[10px] text-slate-400 font-medium mb-0.5">{item.desc}</p>
                                      <p className="text-[9px] text-slate-400 font-mono">วันที่: {item.date}</p>
                                  </div>
                                  <div className="text-right shrink-0">
                                      <span className={`font-black text-base flex items-center justify-end gap-0.5 ${isEarn ? 'text-emerald-600' : 'text-rose-600'}`}>
                                          {isEarn ? '+' : ''}{item.points.toLocaleString()} <Star size={12} className={isEarn ? 'fill-emerald-100 text-emerald-600' : 'fill-rose-100 text-rose-600'} />
                                      </span>
                                      {isEarn && item.amount > 0 && (
                                          <p className="text-[8px] text-slate-400 font-bold mt-0.5">ยอดซื้อ ฿{item.amount.toLocaleString()}</p>
                                      )}
                                  </div>
                              </div>
                          );
                      })
                  ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-2xl border border-gray-100">
                          <Star size={32} className="mx-auto text-gray-300 mb-2 opacity-50"/>
                          <p className="text-xs text-gray-400 font-bold">ยังไม่มีประวัติการสะสมคะแนน</p>
                      </div>
                  )}
              </div>
          </div>
      )}

      {gamificationEnabled && activeSubTab === 'gamification' && (
          <Gamification 
              customerData={customerData} 
              dbLuckyPrizes={dbLuckyPrizes}
              showToast={showToast}
              onGoToRewards={() => setActiveSubTab('rewards')}
          />
      )}

      {(activeSubTab === 'rewards' || (!gamificationEnabled && activeSubTab === 'gamification') || (!pointsEnabled && activeSubTab === 'pointsHistory')) && (
      <>
      {/* Promos Banner Carousel */}
      <div className="mb-6 mt-4">
         <div className="flex items-center justify-between mb-3 px-1">
           <h3 className="text-sm font-black text-gray-800 flex items-center">
               <Sparkles size={18} className="mr-2 text-teal-600"/> แบนเนอร์โปรโมชั่น & สิทธิพิเศษ
           </h3>
           <button 
             type="button"
             onClick={() => setIsPointsArticleOpen(true)}
             className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
           >
             <span>ดูคู่มือสะสมแต้ม</span>
             <ChevronRight size={14} />
           </button>
         </div>
         <div className="flex overflow-x-auto pb-3 gap-3.5 scrollbar-hide px-1 snap-x">
             {(() => {
                 const pointsGuideBanner = {
                     id: 'points-guide-article-banner',
                     title: 'คู่มือการสะสมคะแนน & แลกรางวัล (Iris Points Guide)',
                     desc: 'ทุก 100 บาท = 1 แต้ม • รับคะแนน 2 เท่าวันเลขเบิ้ล & ตลอดเดือนเกิด แตะเพื่ออ่านวิธีสะสมและแลกรับของรางวัล',
                     badge: 'คู่มือสมาชิก',
                     isPointsArticle: true,
                     isCustomBanner: true
                 };
                 const displayBanners = [pointsGuideBanner, ...(activePromos || []).filter(p => p.id !== 'points-guide-article-banner')];
                 
                 return displayBanners.map(promo => (
                     <div 
                         key={promo.id} 
                         onClick={() => {
                             if (promo.isPointsArticle || promo.id === 'points-guide-article-banner') {
                                 setIsPointsArticleOpen(true);
                             }
                         }}
                         className="w-[280px] sm:w-[320px] shrink-0 bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden relative group snap-start transition-all hover:shadow-md cursor-pointer active:scale-[0.98]"
                     >
                         <div className="h-36 w-full overflow-hidden relative bg-slate-100">
                             {promo.isPointsArticle ? (
                                 <div className="w-full h-full bg-gradient-to-br from-teal-500 via-teal-600 to-indigo-700 p-4 text-white flex flex-col justify-between relative overflow-hidden">
                                     <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-xl -mr-8 -mt-8 pointer-events-none" />
                                     <div className="flex items-center justify-between relative z-10">
                                         <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-0.5 rounded-full border border-white/30 flex items-center gap-1">
                                             <Sparkles size={10} className="text-yellow-300 fill-yellow-300" /> คู่มือสมาชิก
                                         </span>
                                         <span className="text-[10px] bg-yellow-400 text-yellow-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                                             100 ฿ = 1 แต้ม
                                         </span>
                                     </div>
                                     <div className="relative z-10">
                                         <div className="text-base font-black leading-tight text-white flex items-center gap-1.5">
                                             <span>สะสมคะแนนแลกรางวัล</span>
                                             <Star size={16} className="fill-yellow-300 text-yellow-300" />
                                         </div>
                                         <p className="text-[11px] text-teal-100 mt-1 line-clamp-1">แตะเพื่อดูรายละเอียดและวิธีแลกคูปอง / คอร์สฟรี</p>
                                     </div>
                                 </div>
                             ) : (
                                 <img src={promo.image} alt={promo.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                             )}
                             {promo.badge && !promo.isPointsArticle && (
                                 <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-teal-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-white/60 shadow-sm flex items-center gap-1">
                                     <Sparkles size={11} className="text-teal-600" />
                                     {promo.badge}
                                 </div>
                             )}
                         </div>
                         <div className="p-3.5">
                             <h4 className="font-black text-gray-900 text-sm mb-1 line-clamp-1 flex items-center justify-between">
                                 <span>{promo.title}</span>
                                 {promo.isPointsArticle && <ChevronRight size={16} className="text-teal-600 shrink-0" />}
                             </h4>
                             {promo.desc && (
                                 <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{promo.desc}</p>
                             )}
                         </div>
                     </div>
                 ));
             })()}
         </div>
      </div>
      {/* ✨ แบนเนอร์น้องไอริส AI แชต & ค้นหาสินค้าจากรูป 24 ชม. */}
      {onOpenAiChat && (
        <div
          onClick={onOpenAiChat}
          className="bg-white/95 border border-purple-200/70 rounded-[24px] p-4 text-slate-800 shadow-[0_6px_22px_rgba(55,32,94,0.07)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition-all mt-4 mb-2"
        >
          <div className="flex items-center gap-3 min-w-0">
            <LuxuryPrivilegeIcon name="ai" />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <span>น้องไอริส AI แชต &amp; ค้นหาจากรูป</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-black">24 ชม.</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                ปรึกษาผิวฟรี • ถ่ายรูป/ส่งรูปครีมให้น้องไอริสช่วยหาสินค้าในร้านทันที
              </p>
            </div>
          </div>
          <span className="bg-gradient-to-r from-[#1E1438] to-[#3B2266] text-amber-200 border border-amber-300/30 text-[11px] font-bold px-3 py-2 rounded-xl shrink-0 shadow-xs inline-flex items-center gap-0.5">
            แชต AI <ChevronRight size={13} />
          </span>
        </div>
      )}

      {/* 🎮 ศูนย์รวมมินิเกมคลายเครียด IRIS Games (ยุบรวมทุกเกมไว้ในแบนเนอร์เดียว) */}
      {hasAnyGame && (
        <div
          onClick={() => setShowGamesHub(true)}
          className="relative overflow-hidden rounded-[26px] border border-pink-300/45 shadow-[0_12px_30px_rgba(88,28,70,0.28)] cursor-pointer active:scale-[0.985] transition-all mt-3 mb-2.5 min-h-[126px] flex items-center bg-[#23102b]"
        >
          <img
            src="/banner-games-hub.jpg"
            alt="ศูนย์รวมมินิเกมคลายเครียด IRIS Games"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1d0c24]/95 via-[#30133a]/80 to-[#30133a]/15" />
          <div className="relative z-10 w-full p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 max-w-[74%]">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-pink-400/25 text-pink-100 border border-pink-300/40 backdrop-blur-sm">
                  🎮 รวม {enabledGameCount} เกมฮิต 3D
                </span>
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/40 backdrop-blur-sm">
                  เล่นฟรี ASMR
                </span>
              </div>
              <div className="text-[15px] font-black text-pink-50 leading-tight drop-shadow-sm">
                โซนเกมคลายเครียด IRIS Games
              </div>
              <p className="text-[11px] text-pink-100/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                ลอกสิวเสี้ยน 3 มิติ • กดสิวคลินิก 3D • ยิงลูกโป่งสี Bubble Pop 60 FPS
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-gradient-to-r from-pink-300 via-rose-200 to-amber-200 text-[#260c2e] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                เลือกเกมเล่นเลย <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* เช็กอินผิวใสทุกวัน (Glow Streak) */}
      {onOpenDailyGlow && (
        <div
          onClick={onOpenDailyGlow}
          className="bg-white/95 border border-amber-200/70 rounded-[24px] p-4 text-slate-800 shadow-[0_6px_22px_rgba(107,54,32,0.06)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition-all mt-4 mb-2"
        >
          <div className="flex items-center gap-3 min-w-0">
            <LuxuryPrivilegeIcon name="dailyGlow" />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <span>เช็กอินผิวใสทุกวัน (Glow Streak)</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 font-black">รับคูปอง</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                เช็กอินดื่มน้ำ-ทากันแดด สะสมครบ 7/14/30 วัน แลกส่วนลดฟรี!
              </p>
            </div>
          </div>
          <span className="bg-gradient-to-r from-[#331B12] to-[#6B3620] text-amber-200 border border-amber-300/30 text-[11px] font-bold px-3 py-2 rounded-xl shrink-0 shadow-xs inline-flex items-center gap-0.5">
            เช็กอิน <ChevronRight size={13} />
          </span>
        </div>
      )}

      {/* กล่องสุ่มดีลลับประจำวัน */}
      {onOpenMysteryDeal && (
        <div
          onClick={onOpenMysteryDeal}
          className="bg-white/95 border border-purple-200/70 rounded-[24px] p-4 text-slate-800 shadow-[0_6px_22px_rgba(88,32,100,0.06)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition-all mt-2.5 mb-2"
        >
          <div className="flex items-center gap-3 min-w-0">
            <LuxuryPrivilegeIcon name="mystery" />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <span>กล่องสุ่มดีลลับประจำวัน</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200/70 font-black">วันละ 1 ครั้ง</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                เปิดกล่องลุ้นส่วนลด ฿30–฿100 หรือฟรีมาส์กหน้าใส ใช้ได้ใน 24 ชม.
              </p>
            </div>
          </div>
          <span className="bg-gradient-to-r from-[#281330] to-[#582064] text-amber-200 border border-amber-300/30 text-[11px] font-bold px-3 py-2 rounded-xl shrink-0 shadow-xs inline-flex items-center gap-0.5">
            เปิดกล่อง <ChevronRight size={13} />
          </span>
        </div>
      )}

      {/* สีเสื้อมงคล & ฤกษ์สวยประจำวัน */}
      {onOpenLuckyColor && (
        <div
          onClick={onOpenLuckyColor}
          className="bg-white/95 border border-purple-200/70 rounded-[24px] p-4 text-slate-800 shadow-[0_6px_22px_rgba(74,46,117,0.06)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition-all mt-2.5 mb-2"
        >
          <div className="flex items-center gap-3 min-w-0">
            <LuxuryPrivilegeIcon name="luckyColor" />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <span>สีเสื้อมงคล &amp; ฤกษ์สวยประจำวัน</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200/70 font-black">อัปเดตทุกวัน</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                สีมงคลการงาน-การเงิน-เสน่ห์ • สีกาลกิณี • สีลิป/สีเล็บเสริมดวง
              </p>
            </div>
          </div>
          <span className="bg-gradient-to-r from-[#22173A] to-[#4A2E75] text-amber-200 border border-amber-300/30 text-[11px] font-bold px-3 py-2 rounded-xl shrink-0 shadow-xs inline-flex items-center gap-0.5">
            ดูสีวันนี้ <ChevronRight size={13} />
          </span>
        </div>
      )}

      {/* ไดอารี่ผิวใส 30 วัน (Glow Diary) */}
      {onOpenGlowDiary && (
        <div
          onClick={onOpenGlowDiary}
          className="bg-white/95 border border-teal-200/70 rounded-[24px] p-4 text-slate-800 shadow-[0_6px_22px_rgba(23,82,76,0.06)] flex items-center justify-between gap-3 cursor-pointer active:scale-[0.98] transition-all mt-2.5 mb-2"
        >
          <div className="flex items-center gap-3 min-w-0">
            <LuxuryPrivilegeIcon name="diary" />
            <div className="min-w-0">
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <span>ไดอารี่ผิวใส 30 วัน (Glow Diary)</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200/70 font-black">ส่วนตัว</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                เก็บภาพผิวหน้าส่วนตัว + เลื่อนแถบเทียบ Before–After ดูความใสเอง
              </p>
            </div>
          </div>
          <span className="bg-gradient-to-r from-[#0D2927] to-[#17524C] text-amber-100 border border-teal-300/30 text-[11px] font-bold px-3 py-2 rounded-xl shrink-0 shadow-xs inline-flex items-center gap-0.5">
            บันทึกผิว <ChevronRight size={13} />
          </span>
        </div>
      )}

      {/* ไพ่ยิปซี AI & ตรวจสลากฯ (Luxury Artwork Banner) */}
      {onOpenTarot && (
        <div
          onClick={onOpenTarot}
          className="relative overflow-hidden rounded-[26px] border border-amber-300/45 shadow-[0_12px_30px_rgba(15,23,66,0.35)] cursor-pointer active:scale-[0.985] transition-all mt-4 mb-2.5 min-h-[126px] flex items-center bg-[#090e2c]"
        >
          <img
            src="/banner-tarot-lottery.jpg"
            alt="ไพ่ยิปซี AI และตรวจสลากฯ"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070b24]/95 via-[#0e1647]/80 to-[#0e1647]/15" />
          <div className="relative z-10 w-full p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 max-w-[70%]">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/40 backdrop-blur-sm">
                  ✨ ฟรี • LIVE หวยออก
                </span>
              </div>
              <div className="text-[15px] font-black text-amber-100 leading-tight drop-shadow-sm">
                ไพ่ยิปซี AI &amp; ตรวจสลากฯ
              </div>
              <p className="text-[11px] text-indigo-100/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                เปิดไพ่ 1–3 ใบ • ดูถ่ายทอดสดวันหวยออก • ตรวจผลสลากฯ แบบสล็อตพร้อมเสียงพากย์
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-[#090e2c] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                เปิดไพ่ / ตรวจหวย <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ทำนายไฝบนใบหน้า & โหงวเฮ้ง (Luxury Artwork Banner) */}
      {onOpenMoleFortune && (
        <div
          onClick={onOpenMoleFortune}
          className="relative overflow-hidden rounded-[26px] border border-rose-300/40 shadow-[0_12px_30px_rgba(66,18,52,0.32)] cursor-pointer active:scale-[0.985] transition-all mt-2.5 mb-2.5 min-h-[122px] flex items-center bg-[#230c20]"
        >
          <img
            src="/banner-mole-fortune.jpg"
            alt="ทำนายไฝบนใบหน้าและโหงวเฮ้ง"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#210b1f]/95 via-[#2e102b]/80 to-[#2e102b]/15" />
          <div className="relative z-10 w-full p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 max-w-[70%]">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-300/20 text-amber-200 border border-amber-300/40 backdrop-blur-sm">
                  ✨ ใหม่ • โหงวเฮ้ง 18 จุด
                </span>
              </div>
              <div className="text-[15px] font-black text-amber-100 leading-tight drop-shadow-sm">
                ทำนายไฝบนใบหน้า
              </div>
              <p className="text-[11px] text-rose-100/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                แตะตำแหน่งไฝบนหน้า เช็กไฝมงคลเสริมดวง vs ไฝควรจี้ออกเปิดโหงวเฮ้ง
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-gradient-to-r from-amber-200 via-rose-200 to-amber-300 text-[#260b22] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                ทำนายไฝเลย <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* แคมเปญวิ่งเอาหน้า (Run for Glow — Luxury Artwork Banner) */}
      {onOpenRunCampaign && (
        <div
          onClick={onOpenRunCampaign}
          className="relative overflow-hidden rounded-[26px] border border-emerald-300/45 shadow-[0_12px_30px_rgba(6,78,59,0.32)] cursor-pointer active:scale-[0.985] transition-all mt-2.5 mb-3 min-h-[126px] flex items-center bg-[#062426]"
        >
          <img
            src="/banner-run-for-glow.jpg"
            alt="แคมเปญวิ่งเอาหน้า Run for Glow"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#051b24]/95 via-[#083038]/78 to-[#083038]/12" />
          <div className="relative z-10 w-full p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 max-w-[70%]">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/40 backdrop-blur-sm">
                  🏃‍♀️ ฟรี • แลกทำหน้าใส
                </span>
              </div>
              <div className="text-[15px] font-black text-emerald-100 leading-tight drop-shadow-sm">
                แคมเปญวิ่งเอาหน้า (Run for Glow)
              </div>
              <p className="text-[11px] text-emerald-50/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                วิ่งจับ GPS สด / ส่งรูปผลวิ่ง สะสม กม. แลกทำหน้าใสฟรีที่ IRIS เกาะสมุย!
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 text-[#051b24] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                ร่วมวิ่งสะสม กม. <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 📻📺 ศูนย์ความบันเทิง IRIS Radio & ทีวีสด (ยุบรวมวิทยุ + ทีวีไว้ในแบนเนอร์เดียว) */}
      {hasAnyMedia && (
        <div
          onClick={() => setShowMediaHub(true)}
          className="relative overflow-hidden rounded-[26px] border border-purple-300/45 shadow-[0_12px_30px_rgba(30,22,68,0.34)] cursor-pointer active:scale-[0.985] transition-all mt-3 mb-2.5 min-h-[126px] flex items-center bg-[#120e2b]"
        >
          <img
            src="/banner-media-hub.jpg"
            alt="วิทยุทั่วไทยและทีวีสด IRIS Radio & TV"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0a24]/95 via-[#1c1347]/80 to-[#1c1347]/15" />
          <div className="relative z-10 w-full p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 max-w-[74%]">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-500/80 text-white border border-rose-300/50 backdrop-blur-sm">
                  ● LIVE 24 ชม.
                </span>
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/40 backdrop-blur-sm">
                  วิทยุ 80+ • ทีวี HD • รอบหนัง
                </span>
              </div>
              <div className="text-[15px] font-black text-amber-100 leading-tight drop-shadow-sm">
                วิทยุ • ทีวีสด • เช็ครอบหนัง (IRIS Media)
              </div>
              <p className="text-[11px] text-indigo-100/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                ฟังวิทยุท้องถิ่นทุกภาค • ดูทีวีดิจิทัลสด • เช็ครอบหนังเมเจอร์สมุย &amp; ทั่วไทยวันนี้
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-gradient-to-r from-amber-300 via-yellow-200 to-rose-200 text-[#140e30] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                วิทยุ / ทีวี / รอบหนัง <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ☀️⛈️ พยากรณ์อากาศ & แจ้งเตือน UV สด (Luxury Artwork Banner + Live UV & Weather Alerts) */}
      {onOpenWeather && (
        <div
          onClick={onOpenWeather}
          className="relative overflow-hidden rounded-[26px] border border-sky-300/50 shadow-[0_12px_30px_rgba(12,55,95,0.32)] cursor-pointer active:scale-[0.985] transition-all mt-2.5 mb-2.5 min-h-[136px] flex items-center bg-[#092842]"
        >
          <img
            src="/banner-weather-uv.jpg"
            alt="พยากรณ์อากาศและแจ้งเตือน UV เกาะสมุย"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071f36]/95 via-[#0c3354]/82 to-[#0c3354]/20" />
          <div className="relative z-10 w-full p-4 space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-sky-400/25 text-sky-100 border border-sky-300/40 backdrop-blur-sm">
                  📍 สมุย / GPS
                </span>
                {liveWeatherSummary ? (
                  <span
                    className={`text-[9.5px] font-black px-2 py-0.5 rounded-full border backdrop-blur-sm ${
                      liveWeatherSummary.alerts?.[0]?.badgeDark || 'bg-amber-400/90 text-amber-950 border-amber-200'
                    }`}
                  >
                    ☀️ UV {liveWeatherSummary.uv.toFixed(1)} • {liveWeatherSummary.emoji} {liveWeatherSummary.temp}°C
                  </span>
                ) : (
                  <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-amber-400/90 text-amber-950 border border-amber-200/60">
                    ☀️ แจ้งเตือน UV &amp; อากาศสด
                  </span>
                )}
              </div>
            </div>

            <div className="max-w-[78%]">
              <div className="text-[15px] font-black text-white leading-tight drop-shadow-sm">
                พยากรณ์อากาศ &amp; แจ้งเตือน UV
              </div>
              {liveWeatherSummary?.alerts?.length > 0 ? (
                <div className="mt-1.5 space-y-1">
                  {liveWeatherSummary.alerts.slice(0, 2).map((al) => (
                    <div
                      key={al.id}
                      className={`text-[10.5px] font-bold px-2.5 py-1 rounded-xl border backdrop-blur-md inline-flex items-center gap-1.5 max-w-full ${
                        al.severity === 'danger'
                          ? 'bg-rose-500/85 text-white border-rose-300/60'
                          : al.severity === 'warn'
                          ? 'bg-orange-500/85 text-white border-orange-300/60'
                          : 'bg-white/15 text-sky-50 border-white/25'
                      }`}
                    >
                      <span>{al.icon}</span>
                      <span className="truncate">{al.title}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-sky-100/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                  แจ้งเตือนค่า UV ทากันแดด • เตือนฝนตก ลมแรง และพยากรณ์ล่วงหน้า 5 วัน
                </p>
              )}
            </div>

            <div>
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-200 text-[#072038] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                ดูแจ้งเตือนอากาศ &amp; UV <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* คู่มือคนสมุย (Samui Hub — Luxury Artwork Banner) */}
      {onOpenSamuiHub && (
        <div
          onClick={onOpenSamuiHub}
          className="relative overflow-hidden rounded-[26px] border border-cyan-300/45 shadow-[0_12px_30px_rgba(11,37,48,0.34)] cursor-pointer active:scale-[0.985] transition-all mt-3 mb-2.5 min-h-[128px] flex items-center bg-[#08222e]"
        >
          <img
            src="/banner-samui-hub.jpg"
            alt="คู่มือคนสมุย Samui Hub"
            className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#061b26]/95 via-[#0a2f40]/80 to-[#0a2f40]/15" />
          <div className="relative z-10 w-full p-4 flex items-center justify-between gap-3">
            <div className="min-w-0 max-w-[72%]">
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-cyan-300/20 text-cyan-200 border border-cyan-300/40 backdrop-blur-sm">
                  ⛴️ LIVE • ครบจบเรื่องเกาะสมุย
                </span>
              </div>
              <div className="text-[15px] font-black text-cyan-50 leading-tight drop-shadow-sm">
                คู่มือคนสมุย (Samui Hub)
              </div>
              <p className="text-[11px] text-cyan-100/90 mt-1 leading-snug line-clamp-2 drop-shadow-xs">
                รอบเรือ 5 เจ้า • รถตู้ • ไฟลท์บิน • ไฟดับ กฟภ. • น้ำมัน • แลกเงิน • ตลาดคืนนี้
              </p>
              <span className="mt-2.5 inline-flex items-center gap-1 bg-gradient-to-r from-cyan-300 via-teal-200 to-amber-200 text-[#061b26] text-[11px] font-black px-3.5 py-1.5 rounded-xl shadow-md">
                เปิดคู่มือสมุย <ChevronRight size={13} />
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Coupons Section */}
      {couponsEnabled && (
      <div>
         <div className="flex justify-between items-center mb-3 px-1 mt-6">
             <h3 className="text-sm font-black text-gray-800 flex items-center">
                 <Ticket size={18} className="mr-2 text-teal-600"/> คูปองส่วนลดสำหรับคุณ
             </h3>
             <button onClick={handleScanCode} className="bg-teal-50 text-teal-600 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 active:scale-95 transition-transform border border-teal-100 shadow-sm">
                 <Camera size={14} /> สแกนรับคูปอง
             </button>
         </div>
         <div className="space-y-3 px-1">
            {generalCoupons.length > 0 ? (
                generalCoupons.map(coupon => {
                    const isCollected = collectedCoupons.includes(coupon.code);
                    const isSpins = coupon.type === 'gamification_spins';
                    return (
                        <div key={coupon.code} className={`flex items-center rounded-[20px] p-3 shadow-sm border ${isCollected ? 'bg-gray-50 border-gray-100 opacity-70' : isSpins ? 'bg-white border-purple-100' : 'bg-white border-teal-100'}`}>
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black mr-3 shrink-0 ${isSpins ? 'bg-purple-50 text-purple-600' : 'bg-teal-50 text-teal-600'}`}>
                                {isSpins ? <Sparkles size={20}/> : coupon.type === 'percent' ? '%' : coupon.type === 'free_item' ? <Gift size={20}/> : '฿'}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-gray-900 text-xs mb-0.5">{coupon.code}</h4>
                                <p className="text-[10px] text-gray-500">{coupon.desc}</p>
                            </div>
                            <button 
                                disabled={isCollected}
                                onClick={() => handleCollectCoupon(coupon.code)}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${isCollected ? 'bg-gray-200 text-gray-400' : isSpins ? 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95 shadow-sm' : 'bg-teal-600 text-white hover:bg-teal-700 active:scale-95 shadow-sm'}`}
                            >
                                {isCollected ? 'เก็บแล้ว' : isSpins ? 'กดรับสิทธิ์' : 'เก็บคูปอง'}
                            </button>
                        </div>
                    );
                })
            ) : (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-center text-gray-400 text-xs">
                    ยังไม่มีคูปองส่วนลดในขณะนี้
                </div>
            )}
         </div>
      </div>
      )}
      
      {/* Vouchers Section */}
      <div>
         <h3 className="text-sm font-black text-gray-800 flex items-center mb-3 px-1 mt-6">
             <Gift size={18} className="mr-2 text-fuchsia-500"/> Gift Voucher ของฉัน (คิวอาร์โค้ด)
         </h3>
         <div className="space-y-3 px-1">
            {personalVouchers.length > 0 ? (
                personalVouchers.map(coupon => {
                    const isUsed = coupon.isUsed;
                    return (
                        <div key={coupon.code} className={`flex items-center rounded-[20px] p-3 shadow-sm border ${isUsed ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-white border-fuchsia-200'}`}>
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black mr-3 shrink-0 ${isUsed ? 'bg-gray-200 text-gray-400' : 'bg-fuchsia-50 text-fuchsia-600'}`}>
                                {coupon.type === 'percent' ? '%' : coupon.type === 'free_item' ? <Gift size={20}/> : '฿'}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-gray-900 text-xs mb-0.5">{coupon.code}</h4>
                                <p className="text-[10px] text-gray-500">{coupon.desc}</p>
                            </div>
                            <button 
                                disabled={isUsed}
                                onClick={() => setShowQRVoucher({ type: 'voucher', code: coupon.code })}
                                className={`px-3 py-1.5 flex items-center gap-1 rounded-lg text-[10px] font-bold transition-all ${isUsed ? 'bg-gray-200 text-gray-400' : 'bg-fuchsia-600 text-white hover:bg-fuchsia-700 active:scale-95 shadow-sm'}`}
                            >
                                {isUsed ? 'ใช้แล้ว' : <><QrCode size={12}/> สแกนใช้สิทธิ์</>}
                            </button>
                        </div>
                    );
                })
            ) : (
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 text-center text-gray-400 text-xs">
                    ไม่มี Gift Voucher หรือ E-Coupon ในขณะนี้
                </div>
            )}
         </div>
      </div>



      {/* Rewards Catalog */}
      <div>
         <div className="flex justify-between items-center mb-4 px-1">
             <h3 className="text-sm font-black text-gray-800 flex items-center">
                 <Gift size={18} className="mr-2 text-teal-600"/> ของรางวัลน่าแลก
             </h3>
         </div>

         <div className="grid grid-cols-2 gap-3 px-1">
             {rewards.map(reward => {
                 const canRedeem = points >= reward.points;
                 const isRedeeming = redeemingId === reward.id;
                 return (
                 <div key={reward.id} className={`bg-white rounded-[20px] shadow-sm border p-3 flex flex-col relative group ${!canRedeem ? 'border-gray-100 opacity-80' : 'border-teal-100'}`}>
                     <div className={`h-28 rounded-xl overflow-hidden mb-3 bg-gradient-to-br ${reward.grad || 'from-teal-400 to-teal-500'} flex items-center justify-center relative`}>
                         <span className={`text-5xl drop-shadow-md transition-transform duration-300 ${canRedeem ? 'group-hover:scale-110' : 'grayscale'}`}>{reward.emoji || '🎁'}</span>
                     </div>
                     <h4 className="font-bold text-gray-800 text-xs mb-1 line-clamp-2 min-h-[32px] leading-tight">{reward.name}</h4>
                     {reward.desc && <p className="text-[10px] text-gray-500 mb-2 line-clamp-1">{reward.desc}</p>}
                     
                     <div className="mt-auto">
                        <div className={`flex items-center font-black text-sm mb-2 ${canRedeem ? 'text-teal-600' : 'text-gray-400'}`}>
                           <Star size={14} className={`${canRedeem ? 'fill-teal-600 text-teal-600' : 'fill-gray-400 text-gray-400'} mr-1`} />
                           {reward.points.toLocaleString()}
                        </div>
                        <button 
                            disabled={!canRedeem || isRedeeming}
                            onClick={() => doRedeem(reward)}
                            className={`w-full py-2 rounded-xl text-[10px] font-bold transition-all border flex items-center justify-center ${canRedeem ? 'border-teal-200 text-teal-600 hover:bg-teal-50 active:scale-95' : 'border-gray-200 text-gray-400 bg-gray-50'}`}
                        >
                            {isRedeeming ? <Loader2 size={14} className="animate-spin text-teal-600" /> : 'แลกรางวัล'}
                        </button>
                     </div>
                 </div>
             )})}
         </div>
      </div>
      
      {/* Redeemed History */}
      {redeemedList.length > 0 && (
          <div>
             <h3 className="text-sm font-black text-gray-800 flex items-center mb-3 px-1 mt-6">
                 <Gift size={18} className="mr-2 text-indigo-500"/> ของรางวัลที่แลกแล้ว
             </h3>
             <div className="space-y-3 px-1">
                  {redeemedList.map(item => {
                      const isUsed = item.isUsed;
                      return (
                          <div key={item.id} className={`flex items-center rounded-[20px] p-4 shadow-sm border ${isUsed ? 'bg-gray-50 border-gray-100 opacity-70' : 'bg-white border-indigo-100'}`}>
                              <div className="flex-1 min-w-0 pr-3">
                                  <h4 className="font-bold text-gray-900 text-xs mb-1 truncate">{item.name}</h4>
                                  <p className="text-[9px] text-gray-500 font-mono">แลกเมื่อ: {new Date(item.redeemedAt).toLocaleDateString('th-TH')}</p>
                              </div>
                              <div className="text-right shrink-0">
                                 {isUsed ? (
                                    <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">
                                        ใช้สิทธิ์แล้ว
                                    </span>
                                 ) : (
                                    <button 
                                        onClick={() => setShowQRVoucher({ 
                                            type: 'reward', 
                                            code: item.id, 
                                            customerId: customerData.id, 
                                            name: item.name 
                                        })}
                                        className="px-3 py-1.5 flex items-center gap-1 rounded-lg text-[10px] font-bold bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-sm"
                                    >
                                        <QrCode size={12}/> สแกนใช้สิทธิ์
                                    </button>
                                 )}
                              </div>
                          </div>
                      );
                  })}
             </div>
          </div>
      )}

      <button 
          onClick={() => {
              if (handleRequestVIPUpgrade) {
                  handleRequestVIPUpgrade();
              }
          }}
          className="w-full text-left bg-gradient-to-r from-teal-50 to-teal-100/50 rounded-[24px] p-5 shadow-sm border border-teal-100 flex items-center justify-between mb-4 mt-8 group hover:shadow-md transition-shadow active:scale-95"
      >
          <div>
              <h4 className="font-black text-teal-700 text-sm mb-1 flex items-center"><Heart size={16} className="mr-1.5 text-teal-600" /> อัปเกรดระดับสมาชิก</h4>
              <p className="text-[10px] text-teal-600/80">
                {customerData?.isApproved
                  ? '🎉 คุณได้รับสิทธิ์สมาชิก VIP แล้ว (ส่วนลดสูงสุด 25% ตลอดชีพ)'
                  : `สะสมสินค้าอีก ฿${Math.max(0, 5000 - (customerData?.productAccumulatedAmount || 0)).toLocaleString()} เพื่อเลื่อนเป็น VIP`}
              </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-teal-600 shadow-sm border border-teal-100 group-hover:scale-110 transition-transform">
              <ArrowRight size={18} />
          </div>
      </button>
      </>
      )}

      {/* QR Code Modal (Portaled above Bottom Nav) */}
      {showQRVoucher && typeof document !== 'undefined' && createPortal(
         <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setShowQRVoucher(null)}>
            <div className="bg-white rounded-3xl p-6 w-full max-w-sm flex flex-col items-center shadow-2xl relative" onClick={e => e.stopPropagation()}>
               <div className="absolute -top-12 bg-white/20 p-2 rounded-full backdrop-blur-md" onClick={() => setShowQRVoucher(null)}>
                  <div className="bg-white text-gray-800 rounded-full p-2 cursor-pointer shadow-lg hover:bg-gray-100">
                     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                  </div>
               </div>
               
               <div className="text-center mb-6">
                  <h3 className="font-black text-xl text-gray-900">แสกนเพื่อใช้สิทธิ์</h3>
                  <p className="text-sm text-gray-500 mt-1">แสดงคิวอาร์โค้ดนี้ให้พนักงานหน้าเคาน์เตอร์</p>
               </div>
               
               <div className="bg-white p-4 rounded-2xl shadow-inner border border-gray-100">
                  <QRCodeSVG 
                     value={JSON.stringify(showQRVoucher)} 
                     size={220} 
                     level="H"
                     includeMargin={false}
                  />
               </div>
               
               <div className="mt-6 text-center w-full px-4">
                  <p className="text-xs font-bold text-gray-400 mb-1">
                     {showQRVoucher.type === 'reward' ? 'ชื่อของรางวัลที่แลก' : 'รหัสอ้างอิง'}
                  </p>
                  <p className={`font-black text-fuchsia-600 ${showQRVoucher.type === 'reward' ? 'text-sm line-clamp-2' : 'text-lg tracking-widest'}`}>
                     {showQRVoucher.type === 'reward' ? showQRVoucher.name : showQRVoucher.code}
                  </p>
               </div>
            </div>
         </div>,
         document.body
      )}

      {/* 🎮 Games Hub Modal (ศูนย์รวมเกมคลายเครียด IRIS — Portaled above Bottom Nav) */}
      {showGamesHub && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[200] bg-slate-950/65 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
          onClick={() => setShowGamesHub(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto bg-gradient-to-b from-[#fff8fb] via-[#fbf5ff] to-white rounded-t-[32px] sm:rounded-[32px] border border-pink-200/80 shadow-2xl animate-in slide-in-from-bottom-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-28 overflow-hidden bg-[#23102b]">
              <img src="/banner-games-hub.jpg" alt="IRIS Games" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1f0c28]/95 via-[#1f0c28]/55 to-transparent" />
              <button
                type="button"
                onClick={() => setShowGamesHub(false)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-[10px] font-black text-pink-200 flex items-center gap-1">
                  <Gamepad2 size={12} /> IRIS ARCADE • เล่นฟรีคลายเครียด
                </div>
                <h3 className="text-base font-black text-white">เลือกเกมที่อยากเล่นเลย!</h3>
              </div>
            </div>

            <div className="p-4 space-y-2.5 pb-[max(28px,env(safe-area-inset-bottom))]">
              {onOpenSpaGame && (
                <button
                  type="button"
                  onClick={() => {
                    setShowGamesHub(false);
                    onOpenSpaGame();
                  }}
                  className="w-full text-left bg-white hover:bg-rose-50/70 border border-rose-200/80 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LuxuryPrivilegeIcon name="spa" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <span>ลอกสิวเสี้ยน 3 มิติสมจริง</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-black">3D ASMR</span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 mt-0.5">
                      แผ่นลอกชาร์โคล 3D • สิวเสี้ยน 135 ตอ + ขนอ่อน 68 เส้น หมุนส่อง 360°
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-rose-500 shrink-0" />
                </button>
              )}

              {onOpenAcneGame && (
                <button
                  type="button"
                  onClick={() => {
                    setShowGamesHub(false);
                    onOpenAcneGame();
                  }}
                  className="w-full text-left bg-white hover:bg-rose-50/70 border border-rose-200/80 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LuxuryPrivilegeIcon name="acne" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <span>เกมกดสิวสมจริง 3D (4 ประเภทสิว)</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pink-100 text-pink-700 font-black">3D คลินิก</span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 mt-0.5">
                      สิวหัวดำ • หัวปิด • หัวหนอง • อักเสบไม่มีหัว เลือกเครื่องมือให้ถูกหลัก!
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-pink-600 shrink-0" />
                </button>
              )}

              {onOpenBubbleGame && (
                <button
                  type="button"
                  onClick={() => {
                    setShowGamesHub(false);
                    onOpenBubbleGame();
                  }}
                  className="w-full text-left bg-white hover:bg-purple-50/70 border border-purple-200/80 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <LuxuryPrivilegeIcon name="bubble" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                      <span>เกมยิงลูกโป่งสี (Bubble Pop)</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-black">60 FPS</span>
                    </div>
                    <p className="text-[10.5px] text-slate-500 mt-0.5">
                      เล็งชิ่งกำแพงยิงลูกโป่งสีเดียวกัน 3 ลูกระเบิดคอมโบทำลายสถิติ!
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-purple-600 shrink-0" />
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* 📻📺 Radio & Live TV Hub Modal (ศูนย์ความบันเทิง IRIS Media — Portaled above Bottom Nav) */}
      {showMediaHub && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-[200] bg-slate-950/65 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
          onClick={() => setShowMediaHub(false)}
        >
          <div
            className="w-full sm:max-w-md max-h-[88vh] overflow-y-auto bg-gradient-to-b from-[#f8f6ff] via-[#f5f3ff] to-white rounded-t-[32px] sm:rounded-[32px] border border-purple-200/80 shadow-2xl animate-in slide-in-from-bottom-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-28 overflow-hidden bg-[#120e2b]">
              <img src="/banner-media-hub.jpg" alt="IRIS Radio & TV" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#100b26]/95 via-[#100b26]/55 to-transparent" />
              <button
                type="button"
                onClick={() => setShowMediaHub(false)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
              <div className="absolute bottom-3 left-4 right-4">
                <div className="text-[10px] font-black text-amber-300 flex items-center gap-1">
                  ● IRIS MEDIA HUB • LIVE 24 ชม.
                </div>
                <h3 className="text-base font-black text-white">เลือกฟังวิทยุ ดูทีวี หรือ เช็ครอบหนัง</h3>
              </div>
            </div>

            <div className="p-4 space-y-2.5 pb-[max(28px,env(safe-area-inset-bottom))]">
              {onOpenRadio && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMediaHub(false);
                    onOpenRadio();
                  }}
                  className="w-full text-left bg-white hover:bg-purple-50/70 border border-purple-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 via-purple-500 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Radio size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <span>วิทยุทั่วไทย IRIS Radio</span>
                      <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 font-black">80+ สถานี</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      เลือกได้ทุกภาค (ใต้/เหนือ/อีสาน/กลาง/ตะวันออก/กทม.) • สวท.สมุย • ลูกทุ่ง • ธรรมะ • สปา
                    </p>
                  </div>
                  <ChevronRight size={17} className="text-purple-600 shrink-0" />
                </button>
              )}

              {onOpenTvVideo && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMediaHub(false);
                    onOpenTvVideo();
                  }}
                  className="w-full text-left bg-white hover:bg-rose-50/70 border border-rose-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 via-pink-500 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Tv size={22} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <span>ทีวีสด &amp; ค้นหาคลิป (IRIS TV)</span>
                      <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-black">HD LIVE</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      ทีวีดิจิทัลไทยสดทุกช่องดัง + ค้นหาดูคลิป YouTube ในแอปได้ทันที
                    </p>
                  </div>
                  <ChevronRight size={17} className="text-rose-600 shrink-0" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowMediaHub(false);
                  setShowMovieModal(true);
                }}
                className="w-full text-left bg-white hover:bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-center gap-3.5 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Film size={22} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                    <span>เช็ครอบหนังวันนี้ (Major สมุย)</span>
                    <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-black">รอบสด 🎬</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    เช็ครอบฉาย เมเจอร์ เซ็นทรัล สมุย • โลตัส สมุย • สุราษฎร์ฯ • ภูเก็ต • กทม. พร้อมกดจองตั๋วทันที
                  </p>
                </div>
                <ChevronRight size={17} className="text-amber-600 shrink-0" />
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* 🎬 Live Movie Showtimes Modal */}
      <IrisMovieShowtimesModal
        isOpen={showMovieModal}
        onClose={() => setShowMovieModal(false)}
      />

      {/* Points & Rewards Comprehensive Article Modal */}
      <PointsArticleModal 
        isOpen={isPointsArticleOpen} 
        onClose={() => setIsPointsArticleOpen(false)}
        onGoToPrivileges={() => {
          setIsPointsArticleOpen(false);
          setActiveSubTab('rewards');
        }}
      />

    </div>
  );
}
