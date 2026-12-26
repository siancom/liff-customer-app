import React, { useState, useMemo } from 'react';
import { X, Sparkles, RefreshCw, Share2, Check, Lock, Gift, Briefcase, Coins, Heart, Sun, Wand2, ChevronRight, RotateCcw, RotateCw } from 'lucide-react';
import { TAROT_DECK } from '../../data/tarotDeck';
import ThaiLotteryChecker from './ThaiLotteryChecker';

const QUICK_QUESTIONS = [
  'ช่วงนี้การเงินและโชคลาภจะเป็นอย่างไร?',
  'ความรักและเสน่ห์ของฉันเดือนนี้ปังไหม?',
  'การงานที่กำลังทำอยู่จะสำเร็จตามหวังไหม?',
  'ออร่าและดวงความงามของฉันช่วงนี้เป็นยังไง?',
];

const THREE_CARD_POSITIONS = ['อดีต / ที่มา', 'ปัจจุบัน / พลังตอนนี้', 'อนาคต / แนวโน้ม'];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function TarotReadingModal({
  isOpen,
  onClose,
  customerData,
  showToast,
  onOpenRegister,
  onNavigateShop,
}) {
  const isGuest = !customerData;
  const [mode, setMode] = useState('daily'); // 'daily' | 'three'
  const [question, setQuestion] = useState('');
  const [phase, setPhase] = useState('pick'); // 'pick' | 'loading' | 'result'
  const [deckSeed, setDeckSeed] = useState(() => Date.now());
  const [pickedIndices, setPickedIndices] = useState([]);
  const [aiReading, setAiReading] = useState(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [allowReversed, setAllowReversed] = useState(true);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isShuffling, setIsShuffling] = useState(false);

  const guestUsedTrial = useMemo(() => {
    try {
      return localStorage.getItem('iris_guest_tarot_used') === '1';
    } catch {
      return false;
    }
  }, [isOpen, phase]);

  // 22 ใบเต็มสำรับ Major Arcana เรียงเป็นวงกลม 360° พร้อมสุ่มสถานะหัวตั้ง/กลับหัว (~35%)
  const shuffledBoard = useMemo(() => {
    return shuffleArray(TAROT_DECK).map((c) => ({
      ...c,
      isReversed: allowReversed ? Math.random() < 0.35 : false,
    }));
  }, [deckSeed, allowReversed]);

  if (!isOpen) return null;

  const requiredPicks = mode === 'three' ? 3 : 1;
  const cleanPhone = String(customerData?.cleanPhone || customerData?.computedPhone || '').replace(/\D/g, '');
  const myRefCode = customerData?.referralCode || (cleanPhone ? `REF-${cleanPhone.slice(-4)}` : '');
  const shareUrl = myRefCode
    ? `https://iris-clinic-app.web.app/?ref=${encodeURIComponent(myRefCode)}`
    : 'https://iris-clinic-app.web.app';

  const handleReset = (nextMode = mode) => {
    setMode(nextMode);
    setPickedIndices([]);
    setAiReading(null);
    setPhase('pick');
    setIsShuffling(true);
    setWheelRotation((r) => r + 360);
    setTimeout(() => {
      setDeckSeed(Date.now());
      setIsShuffling(false);
    }, 360);
  };

  const handleSelectMode = (nextMode) => {
    if (nextMode === 'lottery') {
      setMode('lottery');
      return;
    }
    if (isGuest && nextMode === 'three') {
      showToast?.('สมัครสมาชิกฟรีเพื่อปลดล็อกเปิดไพ่เจาะลึก 3 ใบ + รับคูปองส่วนลดทันที! 🎁', 'info');
      return;
    }
    handleReset(nextMode);
  };

  const buildFallbackReading = (cards) => {
    const primary = cards[cards.length - 1] || cards[0];
    const isRev = Boolean(primary.isReversed);
    const revLabel = isRev ? ' (ไพ่กลับหัว • Reversed)' : ' (ไพ่หัวตั้ง • Upright)';
    return {
      headline: `${primary.symbol} ${primary.name}${revLabel} — ${primary.thaiName}`,
      overall:
        cards.length === 3
          ? `จากไพ่ทั้ง 3 ใบ (${cards.map((c) => `${c.name}${c.isReversed ? ' [กลับหัว]' : ''}`).join(' → ')}) แสดงให้เห็นพัฒนาการที่ชัดเจน: อดีตมีรากฐานจาก "${cards[0].isReversed ? cards[0].reversedKeywords : cards[0].keywords}" ปัจจุบันกำลังได้รับพลังของ ${cards[1].name}${cards[1].isReversed ? ' (กลับหัว)' : ''} และแนวโน้มอนาคตมุ่งสู่ ${cards[2].thaiName} ${cards[2].isReversed ? `— ${cards[2].reversedAdvice}` : 'ซึ่งเป็นจังหวะที่ดีมากในการเปิดรับสิ่งใหม่ๆ ค่ะ'}`
          : isRev
            ? `พลังงานของไพ่ ${primary.name} แบบกลับหัว (Reversed) เตือนอย่างอ่อนโยนในด้าน "${primary.reversedKeywords}" — ${primary.reversedAdvice}`
            : `พลังงานของไพ่ ${primary.name} (${primary.thaiName}) ส่งสัญญาณบวกในด้าน "${primary.keywords}" วันนี้เป็นวันที่ดีในการเชื่อมั่นในตัวเองและดูแลออร่าความงามให้เปล่งประกายค่ะ`,
      work: isRev ? `${primary.reversedAdvice} (ด้านการงานควรรอบคอบและไม่เร่งรีบเกินไปค่ะ)` : primary.work,
      money: isRev ? `การเงินควรวางแผนให้รัดกุม ระวังรายจ่ายจุกจิกและทบทวนก่อนตัดสินใจลงทุนค่ะ` : primary.money,
      love: isRev ? `ความรักควรสื่อสารกันด้วยความใจเย็นและอ่อนโยน อย่าเก็บความกังวลไว้คนเดียวค่ะ` : primary.love,
      beautyAura: isRev ? `ออร่าผิวช่วงนี้อาจล้าจากความเครียดหรือพักผ่อนไม่พอ แนะนำปลอบประโลมและเติมความชุ่มชื้นให้ผิวค่ะ` : primary.beautyAura,
      irisAdvice: primary.irisAdvice,
      luckyColor: primary.luckyColor,
      luckyNumber: primary.luckyNumber,
      affirmation: primary.affirmation,
    };
  };

  const runReading = async (cards) => {
    setPhase('loading');
    if (isGuest) {
      try {
        localStorage.setItem('iris_guest_tarot_used', '1');
      } catch {}
    }

    const payloadCards = cards.map((c, idx) => ({
      name: c.name,
      thaiName: c.thaiName,
      keywords: c.keywords,
      reversedKeywords: c.reversedKeywords,
      isReversed: Boolean(c.isReversed),
      position: mode === 'three' ? THREE_CARD_POSITIONS[idx] : 'ไพ่ประจำวัน',
    }));

    try {
      const res = await fetch(
        'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/aiTarotReading',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            question: question.trim(),
            cards: payloadCards,
            customerName: customerData?.['ชื่อ'] || customerData?.computedName || 'คุณลูกค้าคนพิเศษ',
          }),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok && data.reading) {
        setAiReading(data.reading);
      } else {
        setAiReading(buildFallbackReading(cards));
      }
    } catch {
      setAiReading(buildFallbackReading(cards));
    } finally {
      setPhase('result');
    }
  };

  const handleCardTap = (boardIdx) => {
    if (phase !== 'pick') return;
    if (isGuest && guestUsedTrial) {
      showToast?.('คุณใช้สิทธิ์ทดลองเปิดไพ่ฟรีแล้ว สมัครสมาชิกฟรีเพื่อดูต่อได้ไม่จำกัด! 🎁', 'info');
      return;
    }
    if (pickedIndices.includes(boardIdx)) return;

    const nextPicked = [...pickedIndices, boardIdx];
    setPickedIndices(nextPicked);

    if (nextPicked.length >= requiredPicks) {
      const chosenCards = nextPicked.map((i) => shuffledBoard[i]);
      setTimeout(() => runReading(chosenCards), 450);
    }
  };

  const chosenCards = pickedIndices.map((i) => shuffledBoard[i]).filter(Boolean);

  const handleShareResult = async () => {
    if (!aiReading || chosenCards.length === 0) return;
    const cardNames = chosenCards.map((c) => `${c.symbol} ${c.name}`).join(' • ');
    const text = `🔮 ผลเปิดไพ่ยิปซีเสริมออร่า IRIS Queen Nature\nไพ่ที่ได้: ${cardNames}\n✨ ${aiReading.headline}\n🎨 สีมงคล: ${aiReading.luckyColor} | 🔢 เลขมงคล: ${aiReading.luckyNumber}\n\nลองเปิดไพ่ยิปซี AI ฟรี + รับคูปองส่วนลดที่ IRIS:\n${shareUrl}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ผลเปิดไพ่ยิปซี IRIS Queen Nature', text, url: shareUrl });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      showToast?.('คัดลอกผลทำนายพร้อมลิงก์ชวนเพื่อนแล้ว! แชร์ลง LINE ได้เลย 🔮', 'success');
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      showToast?.('แชร์ผลทำนายสำเร็จ!', 'success');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[94vh] bg-gradient-to-b from-[#090e2c] via-[#111948] to-[#0b1030] text-white rounded-t-[32px] sm:rounded-[32px] border border-amber-400/30 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8 sm:zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Royal Header */}
        <div className="px-5 py-4 border-b border-amber-400/20 flex items-center justify-between shrink-0 bg-[#090e2c]/90">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-yellow-600 text-[#090e2c] flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-base font-black text-amber-200 leading-tight flex items-center gap-1.5">
                ไพ่ยิปซีเสริมออร่า IRIS
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 font-bold">
                  AI Tarot
                </span>
              </h2>
              <p className="text-[11px] text-indigo-200/80">
                {mode === 'lottery'
                  ? 'ตรวจผลสลากกินแบ่งรัฐบาลอ้างอิงจากสำนักงานสลากฯ (glo.or.th)'
                  : 'ตั้งจิตอธิษฐานแล้วเลือกไพ่ที่ดึงดูดใจคุณมากที่สุด'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 pt-3.5 pb-2 shrink-0">
          <div className="grid grid-cols-3 gap-1.5 bg-white/5 p-1 rounded-2xl border border-white/10">
            <button
              type="button"
              onClick={() => handleSelectMode('daily')}
              className={`py-2 px-2 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                mode === 'daily'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-[#090e2c] shadow-md'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              🔮 ไพ่ 1 ใบ
            </button>
            <button
              type="button"
              onClick={() => handleSelectMode('three')}
              className={`py-2 px-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 cursor-pointer ${
                mode === 'three'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-[#090e2c] shadow-md'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              {isGuest && <Lock size={11} />}
              <span>✨ ไพ่ 3 ใบ</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectMode('lottery')}
              className={`py-2 px-2 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                mode === 'lottery'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-[#090e2c] shadow-md'
                  : 'text-indigo-200 hover:text-white'
              }`}
            >
              🎫 ตรวจสลากฯ
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-4">
          {mode === 'lottery' ? (
            <ThaiLotteryChecker
              onSwitchToTarot={() => handleSelectMode('daily')}
              onNavigateShop={onNavigateShop}
              onClose={onClose}
            />
          ) : (
            <>
          {/* PHASE 1: PICK CARDS */}
          {phase === 'pick' && (
            <>
              {isGuest && guestUsedTrial ? (
                <div className="bg-gradient-to-br from-amber-500/20 to-purple-500/20 border border-amber-400/40 rounded-3xl p-6 text-center space-y-3 my-4">
                  <div className="text-4xl">🎁</div>
                  <h3 className="text-base font-black text-amber-200">
                    ปลดล็อกเปิดไพ่ยิปซี AI ไม่จำกัด!
                  </h3>
                  <p className="text-xs text-indigo-100/90 leading-relaxed">
                    คุณใช้สิทธิ์ทดลองเปิดไพ่สำหรับแขกครบ 1 ครั้งแล้ว<br />
                    สมัครสมาชิก IRIS ฟรีวันนี้ เพื่อเปิดไพ่ประจำวัน + ถามเจาะลึก 3 ใบ พร้อมรับคูปองส่วนลดและสิทธิพิเศษมากมาย!
                  </p>
                  {onOpenRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenRegister();
                      }}
                      className="w-full py-3.5 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-[#090e2c] font-black text-sm rounded-2xl shadow-lg active:scale-95 transition-all cursor-pointer"
                    >
                      ✨ สมัครสมาชิกฟรี (รับสิทธิ์เลย)
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Question input (optional) */}
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-amber-200/90">
                      คำถามที่อยากให้แม่หมอไอริส AI ช่วยดู (ไม่บังคับ)
                    </label>
                    <input
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="เช่น เดือนนี้จะมีโชคลาภหรือข่าวดีเรื่องงานไหม?"
                      className="w-full bg-white/10 border border-amber-300/25 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-indigo-200/50 focus:outline-none focus:border-amber-400"
                    />
                    <div className="flex gap-1.5 overflow-x-auto pb-1 hide-scrollbar">
                      {QUICK_QUESTIONS.map((q, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setQuestion(q)}
                          className="shrink-0 px-2.5 py-1 rounded-full bg-white/10 hover:bg-amber-400/20 border border-white/10 text-[10px] text-indigo-100 cursor-pointer transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Instruction, Reversed Toggle & Circular Wheel Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-black text-amber-300">
                      แตะเลือกไพ่จากวงกลม {pickedIndices.length} / {requiredPicks} ใบ
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (pickedIndices.length === 0) setAllowReversed((v) => !v);
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                          allowReversed
                            ? 'bg-purple-500/25 border-purple-300/60 text-purple-100'
                            : 'bg-white/5 border-white/15 text-indigo-300'
                        }`}
                        title="เปิด/ปิดการสุ่มไพ่กลับหัว (Reversed)"
                      >
                        🔄 ไพ่กลับหัว: {allowReversed ? 'เปิด' : 'ปิด'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReset(mode)}
                        className="text-[11px] font-bold text-indigo-200 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                      >
                        <RefreshCw size={12} className={isShuffling ? 'animate-spin' : ''} /> สับไพ่
                      </button>
                    </div>
                  </div>

                  {/* 🔮 360° REALISTIC CIRCULAR TAROT WHEEL (22 Major Arcana Cards) */}
                  <div className="relative flex flex-col items-center justify-center py-2 select-none">
                    <div className="relative w-[310px] h-[310px] sm:w-[330px] sm:h-[330px] flex items-center justify-center">
                      {/* Mystical outer glow ring */}
                      <div className="absolute inset-5 rounded-full border border-amber-400/25 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.12)_0%,rgba(15,23,66,0.35)_55%,transparent_75%)] pointer-events-none" />
                      <div className="absolute inset-16 rounded-full border border-dashed border-amber-300/25 pointer-events-none" />

                      {/* Center Medallion */}
                      <div className="relative z-10 w-24 h-24 rounded-full bg-gradient-to-b from-[#16215c] to-[#090e2c] border-2 border-amber-400/60 shadow-xl shadow-amber-500/15 flex flex-col items-center justify-center text-center px-2 pointer-events-none">
                        <span className="text-lg">🌙</span>
                        <span className="text-[10px] font-black text-amber-200 leading-tight mt-0.5">
                          ตั้งจิตอธิษฐาน
                        </span>
                        <span className="text-[9px] text-indigo-200/80">
                          เลือก {requiredPicks - pickedIndices.length} ใบ
                        </span>
                      </div>

                      {/* Rotating 22-Card Ring */}
                      <div
                        className="absolute inset-0 transition-transform duration-500 ease-out"
                        style={{ transform: `rotate(${wheelRotation}deg)` }}
                      >
                        {shuffledBoard.map((card, idx) => {
                          const angle = (360 / shuffledBoard.length) * idx;
                          const pickedOrder = pickedIndices.indexOf(idx);
                          const isPicked = pickedOrder !== -1;
                          const radius = isPicked ? 132 : 114;
                          return (
                            <button
                              key={`${deckSeed}-${idx}`}
                              type="button"
                              onClick={() => handleCardTap(idx)}
                              aria-label={`เลือกไพ่ใบที่ ${idx + 1}`}
                              style={{
                                position: 'absolute',
                                top: '50%',
                                left: '50%',
                                width: '44px',
                                height: '70px',
                                marginTop: '-35px',
                                marginLeft: '-22px',
                                transform: `rotate(${angle}deg) translateY(-${radius}px) ${isPicked ? 'scale(1.16)' : ''}`,
                                zIndex: isPicked ? 40 : idx + 1,
                              }}
                              className={`rounded-lg border transition-all duration-300 cursor-pointer overflow-hidden shadow-md ${
                                isPicked
                                  ? 'border-amber-300 ring-2 ring-amber-300 shadow-amber-400/50 bg-amber-100'
                                  : 'border-amber-400/55 bg-gradient-to-b from-[#1a286e] via-[#10194a] to-[#090e2c] hover:border-amber-200 hover:brightness-125'
                              }`}
                            >
                              {isPicked ? (
                                <div className="w-full h-full relative">
                                  <img
                                    src={card.image}
                                    alt={card.name}
                                    className={`w-full h-full object-cover ${card.isReversed ? 'rotate-180' : ''}`}
                                  />
                                  <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-amber-300 text-xs font-black">
                                    {pickedOrder + 1}
                                  </span>
                                </div>
                              ) : (
                                <div className="w-full h-full p-0.5 flex items-center justify-center">
                                  <div className="w-full h-full rounded-[5px] border border-amber-300/40 flex flex-col items-center justify-center bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.22),transparent_70%)]">
                                    <span className="text-amber-300 text-[11px] leading-none">✦</span>
                                    <span className="text-[6px] font-black tracking-widest text-amber-200/80 mt-0.5">IRIS</span>
                                  </div>
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Spin Left / Spin Right Controls */}
                    <div className="flex items-center gap-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setWheelRotation((r) => r - 45)}
                        className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/30 text-[11px] font-bold text-amber-200 flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      >
                        <RotateCcw size={12} /> หมุนซ้าย
                      </button>
                      <button
                        type="button"
                        onClick={() => setWheelRotation((r) => r + 45)}
                        className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/30 text-[11px] font-bold text-amber-200 flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      >
                        หมุนขวา <RotateCw size={12} />
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* PHASE 2: LOADING AI */}
          {phase === 'loading' && (
            <div className="py-14 text-center space-y-4">
              <div className="w-20 h-20 mx-auto rounded-full bg-amber-400/15 border-2 border-amber-300/60 flex items-center justify-center animate-pulse shadow-lg shadow-amber-500/20">
                <Wand2 size={32} className="text-amber-300 animate-bounce" />
              </div>
              <h3 className="text-base font-black text-amber-200">
                แม่หมอไอริส AI กำลังเปิดคำทำนายให้คุณ...
              </h3>
              <p className="text-xs text-indigo-200/80">
                กำลังอ่านพลังงานหน้าไพ่ {chosenCards.map((c) => c.name).join(' • ')}
              </p>
            </div>
          )}

          {/* PHASE 3: RESULT */}
          {phase === 'result' && aiReading && (
            <div className="space-y-4 pb-4 animate-in fade-in">
              {/* Revealed Real Rider-Waite Tarot Cards Row (with 180° Reversed support!) */}
              <div className={`grid ${chosenCards.length === 3 ? 'grid-cols-3' : 'grid-cols-1 max-w-[190px] mx-auto'} gap-2.5`}>
                {chosenCards.map((card, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border-2 p-2 text-center shadow-xl flex flex-col items-center ${
                      card.isReversed
                        ? 'border-purple-400/80 bg-gradient-to-b from-[#2b1754] via-[#171240] to-[#090e2c] shadow-purple-500/20'
                        : 'border-amber-300 bg-gradient-to-b from-[#1e2b6e] via-[#121b4d] to-[#090e2c] shadow-amber-500/15'
                    }`}
                  >
                    {chosenCards.length === 3 && (
                      <div className="text-[9px] font-black text-amber-300 uppercase mb-1">
                        {THREE_CARD_POSITIONS[idx]}
                      </div>
                    )}
                    <div className="w-full aspect-[2/3.35] rounded-xl overflow-hidden border border-amber-300/60 bg-[#0b1030] shadow-inner mb-2">
                      <img
                        src={card.image}
                        alt={card.name}
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          card.isReversed ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                    <span
                      className={`inline-flex items-center gap-0.5 text-[9px] font-black px-2 py-0.5 rounded-full mb-1 ${
                        card.isReversed
                          ? 'bg-purple-500/30 text-purple-200 border border-purple-300/50'
                          : 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                      }`}
                    >
                      {card.isReversed ? '🔄 กลับหัว (Reversed)' : '✨ หัวตั้ง (Upright)'}
                    </span>
                    <div className="text-[11px] font-black text-white leading-tight">{card.name}</div>
                    <div className="text-[9.5px] text-amber-200/90 mt-0.5 leading-snug line-clamp-2">{card.thaiName}</div>
                  </div>
                ))}
              </div>

              {/* Headline & Overall */}
              <div className="bg-white/10 border border-amber-300/30 rounded-2xl p-4 space-y-2">
                <h3 className="text-sm font-black text-amber-300 leading-snug">
                  {aiReading.headline}
                </h3>
                <p className="text-xs text-indigo-50/95 leading-relaxed">
                  {aiReading.overall}
                </p>
              </div>

              {/* Lucky Badges */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] text-indigo-200">🎨 สีมงคลเสริมดวง</div>
                  <div className="text-xs font-black text-amber-300 mt-0.5">{aiReading.luckyColor}</div>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] text-indigo-200">🔢 เลขมงคลนำโชค</div>
                  <div className="text-xs font-black text-amber-300 mt-0.5">{aiReading.luckyNumber}</div>
                </div>
              </div>

              {/* 4 Life & Beauty Aspects */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                  <div className="text-[11px] font-black text-sky-300 flex items-center gap-1.5 mb-1">
                    <Briefcase size={13} /> การงาน
                  </div>
                  <p className="text-[11px] text-indigo-100/90 leading-relaxed">{aiReading.work}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                  <div className="text-[11px] font-black text-amber-300 flex items-center gap-1.5 mb-1">
                    <Coins size={13} /> การเงิน &amp; โชคลาภ
                  </div>
                  <p className="text-[11px] text-indigo-100/90 leading-relaxed">{aiReading.money}</p>
                </div>
                <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                  <div className="text-[11px] font-black text-pink-300 flex items-center gap-1.5 mb-1">
                    <Heart size={13} /> ความรัก &amp; เสน่ห์
                  </div>
                  <p className="text-[11px] text-indigo-100/90 leading-relaxed">{aiReading.love}</p>
                </div>
                <div className="bg-white/5 border border-amber-400/25 rounded-2xl p-3">
                  <div className="text-[11px] font-black text-emerald-300 flex items-center gap-1.5 mb-1">
                    <Sun size={13} /> ออร่าผิว &amp; โหงวเฮ้ง
                  </div>
                  <p className="text-[11px] text-indigo-100/90 leading-relaxed">{aiReading.beautyAura}</p>
                </div>
              </div>

              {/* IRIS Beauty Soft-Sell Card */}
              <div className="bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-amber-500/15 border border-emerald-400/35 rounded-2xl p-3.5 space-y-2">
                <div className="text-xs font-black text-emerald-200 flex items-center gap-1.5">
                  🌿 เคล็ดลับเสริมออร่าจาก IRIS Queen Nature
                </div>
                <p className="text-[11px] text-emerald-50/95 leading-relaxed">
                  {aiReading.irisAdvice}
                </p>
                {onNavigateShop && !isGuest && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigateShop();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-black text-amber-300 hover:text-amber-200 cursor-pointer"
                  >
                    <span>ดูคอร์ส &amp; ผลิตภัณฑ์เสริมออร่า</span>
                    <ChevronRight size={13} />
                  </button>
                )}
              </div>

              {/* Daily Affirmation */}
              {aiReading.affirmation && (
                <div className="text-center px-3 py-2.5 rounded-xl bg-amber-400/10 border border-amber-300/20 text-[11px] italic text-amber-100">
                  “{aiReading.affirmation}”
                </div>
              )}

              {/* Guest Signup Conversion Banner */}
              {isGuest && onOpenRegister && (
                <div className="bg-gradient-to-r from-amber-400/25 to-purple-500/25 border border-amber-300/50 rounded-2xl p-3.5 text-center space-y-2">
                  <div className="text-xs font-black text-amber-200 flex items-center justify-center gap-1.5">
                    <Gift size={14} /> อยากเปิดไพ่เจาะลึก 3 ใบ + รับคูปองส่วนลดฟรีไหม?
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenRegister();
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-[#090e2c] font-black text-xs rounded-xl shadow-md active:scale-95 transition-all cursor-pointer"
                  >
                    ✨ สมัครสมาชิก IRIS ฟรีเลยตอนนี้
                  </button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleShareResult}
                  className="flex-1 py-3 bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-[#090e2c] font-black text-xs rounded-2xl shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  {copiedShare ? <Check size={15} /> : <Share2 size={15} />}
                  <span>{copiedShare ? 'คัดลอกแล้ว!' : 'แชร์ผลไพ่ชวนเพื่อน'}</span>
                </button>
                {!isGuest && (
                  <button
                    type="button"
                    onClick={() => handleReset(mode)}
                    className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                  >
                    <RefreshCw size={14} /> เปิดใหม่
                  </button>
                )}
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
