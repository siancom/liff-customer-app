import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Calendar,
  Trophy,
  CheckCircle2,
  Heart,
} from 'lucide-react';

// 🎵 Synthesized ASMR Web Audio SFX (zero external files, instant 0ms response)
function createAsmrAudio() {
  let ctx = null;
  const getCtx = () => {
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };

  return {
    playPop() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.08);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    },
    playSuction() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    },
    playBubble() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      const base = 420 + Math.random() * 260;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    },
    playSparkle() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        gain.gain.setValueAtTime(0.14, now + i * 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.3);
      });
    },
  };
}

const STAGES = [
  {
    id: 'cleanse',
    step: 1,
    title: 'ล้างหน้าฟองนุ่ม',
    toolIcon: '🫧',
    instruction: 'ลากนิ้วถูฟองสบู่เช็ดคราบมันและฝุ่นให้สะอาดทั่วใบหน้า',
    accent: 'from-sky-400 to-cyan-500',
  },
  {
    id: 'vacuum',
    step: 2,
    title: 'ดูดสิวเสี้ยนจมูก',
    toolIcon: '💨',
    instruction: 'ลากหัวเครื่องดูดสิวเสี้ยนไปบนจุดดำที่จมูกและแก้ม',
    accent: 'from-teal-400 to-emerald-500',
  },
  {
    id: 'pop',
    step: 3,
    title: 'กดสิวเคลียร์ผิว',
    toolIcon: '✨',
    instruction: 'แตะจุดสิวที่สุกแล้วทีละเม็ดเพื่อเคลียร์ออกอย่างอ่อนโยน',
    accent: 'from-rose-400 to-pink-500',
  },
  {
    id: 'serum',
    step: 4,
    title: 'ลงเซรั่ม & ออร่า IRIS',
    toolIcon: '💎',
    instruction: 'ลากนิ้วเกลี่ยหยดเซรั่มบำรุงให้ผิวฉ่ำโกลว์ครบทุกจุด',
    accent: 'from-violet-400 to-fuchsia-500',
  },
];

function generateInitialSpots() {
  // Coordinates are in 0..320 (width) x 0..380 (height) SVG face coordinate space
  const dirt = [
    { id: 'd1', x: 115, y: 125, r: 22, hp: 1 },
    { id: 'd2', x: 160, y: 112, r: 24, hp: 1 },
    { id: 'd3', x: 205, y: 125, r: 22, hp: 1 },
    { id: 'd4', x: 96, y: 215, r: 24, hp: 1 },
    { id: 'd5', x: 224, y: 215, r: 24, hp: 1 },
    { id: 'd6', x: 160, y: 292, r: 20, hp: 1 },
    { id: 'd7', x: 122, y: 255, r: 20, hp: 1 },
    { id: 'd8', x: 198, y: 255, r: 20, hp: 1 },
  ];

  const blackheads = [
    { id: 'b1', x: 147, y: 206 },
    { id: 'b2', x: 155, y: 212 },
    { id: 'b3', x: 164, y: 210 },
    { id: 'b4', x: 172, y: 206 },
    { id: 'b5', x: 151, y: 220 },
    { id: 'b6', x: 160, y: 223 },
    { id: 'b7', x: 169, y: 220 },
    { id: 'b8', x: 130, y: 218 },
    { id: 'b9', x: 190, y: 218 },
    { id: 'b10', x: 158, y: 197 },
    { id: 'b11', x: 163, y: 201 },
    { id: 'b12', x: 140, y: 225 },
    { id: 'b13', x: 180, y: 225 },
  ];

  const pimples = [
    { id: 'p1', x: 108, y: 132, size: 11, stage: 2 },
    { id: 'p2', x: 206, y: 138, size: 10, stage: 2 },
    { id: 'p3', x: 98, y: 226, size: 12, stage: 2 },
    { id: 'p4', x: 222, y: 222, size: 11, stage: 2 },
    { id: 'p5', x: 118, y: 266, size: 10, stage: 2 },
    { id: 'p6', x: 162, y: 300, size: 11, stage: 2 },
    { id: 'p7', x: 202, y: 264, size: 10, stage: 2 },
  ];

  const serumZones = [
    { id: 's1', x: 160, y: 120 },
    { id: 's2', x: 106, y: 222 },
    { id: 's3', x: 214, y: 222 },
    { id: 's4', x: 160, y: 212 },
    { id: 's5', x: 160, y: 292 },
    { id: 's6', x: 124, y: 264 },
    { id: 's7', x: 196, y: 264 },
  ];

  return { dirt, blackheads, pimples, serumZones };
}

export default function IrisFacialSpaGameModal({ isOpen, onClose, onGoToBooking, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createAsmrAudio();

  const [muted, setMuted] = useState(false);
  const [stageIdx, setStageIdx] = useState(0); // 0..3, 4 = completed
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(window.localStorage.getItem('iris_spa_game_best_v1') || 0);
    } catch {
      return 0;
    }
  });
  const [startTime, setStartTime] = useState(Date.now());
  const [elapsedSec, setElapsedSec] = useState(0);

  const initial = useMemo(() => generateInitialSpots(), []);
  const [dirtList, setDirtList] = useState(initial.dirt);
  const [blackheads, setBlackheads] = useState(initial.blackheads);
  const [pimples, setPimples] = useState(initial.pimples);
  const [serumZones, setSerumZones] = useState(initial.serumZones);

  const [particles, setParticles] = useState([]);
  const [toolPos, setToolPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef(null);
  const lastSoundRef = useRef(0);

  const resetGame = useCallback(() => {
    const fresh = generateInitialSpots();
    setDirtList(fresh.dirt);
    setBlackheads(fresh.blackheads);
    setPimples(fresh.pimples);
    setSerumZones(fresh.serumZones);
    setParticles([]);
    setStageIdx(0);
    setScore(0);
    setStartTime(Date.now());
    setElapsedSec(0);
    setToolPos(null);
  }, []);

  useEffect(() => {
    if (isOpen) {
      resetGame();
    }
  }, [isOpen, resetGame]);

  // Spawn cute burst particles
  const spawnBurst = useCallback((x, y, emoji = '✨') => {
    const id = `${Date.now()}_${Math.random()}`;
    setParticles((prev) => [...prev.slice(-18), { id, x, y, emoji }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 650);
  }, []);

  // Auto-advance stages when cleared
  useEffect(() => {
    if (!isOpen) return;
    if (stageIdx === 0 && dirtList.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      setScore((s) => s + 150);
      setStageIdx(1);
    } else if (stageIdx === 1 && blackheads.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      setScore((s) => s + 200);
      setStageIdx(2);
    } else if (stageIdx === 2 && pimples.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      setScore((s) => s + 250);
      setStageIdx(3);
    } else if (stageIdx === 3 && serumZones.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      const secs = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      setElapsedSec(secs);
      const speedBonus = Math.max(50, 400 - secs * 6);
      setScore((prev) => {
        const finalScore = prev + 300 + speedBonus;
        if (finalScore > bestScore) {
          setBestScore(finalScore);
          try {
            window.localStorage.setItem('iris_spa_game_best_v1', String(finalScore));
          } catch {}
        }
        return finalScore;
      });
      setStageIdx(4);
      if (showToast) showToast('✨ ทำหน้าใสครบ 4 ขั้นตอนแล้ว! ผิวฉ่ำโกลว์ 100%', 'success');
    }
  }, [isOpen, stageIdx, dirtList.length, blackheads.length, pimples.length, serumZones.length, muted, startTime, bestScore, showToast]);

  if (!isOpen) return null;

  const currentStage = STAGES[stageIdx] || null;
  const isCompleted = stageIdx === 4;

  // Progress calculation
  const stageProgress = (() => {
    if (stageIdx === 0) return Math.round(((initial.dirt.length - dirtList.length) / initial.dirt.length) * 100);
    if (stageIdx === 1) return Math.round(((initial.blackheads.length - blackheads.length) / initial.blackheads.length) * 100);
    if (stageIdx === 2) return Math.round(((initial.pimples.length - pimples.length) / initial.pimples.length) * 100);
    if (stageIdx === 3) return Math.round(((initial.serumZones.length - serumZones.length) / initial.serumZones.length) * 100);
    return 100;
  })();

  const getSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 320;
    const y = ((clientY - rect.top) / rect.height) * 380;
    return { x, y };
  };

  const applyToolAt = (x, y) => {
    setToolPos({ x, y });
    const now = Date.now();

    if (stageIdx === 0) {
      // Foam cleanse: rub over dirt spots
      setDirtList((prev) => {
        let hit = false;
        const next = prev.filter((d) => {
          const dist = Math.hypot(d.x - x, d.y - y);
          if (dist < d.r + 18) {
            hit = true;
            spawnBurst(d.x, d.y, '🫧');
            return false;
          }
          return true;
        });
        if (hit) {
          setScore((s) => s + 25);
          if (!muted && now - lastSoundRef.current > 80) {
            sfxRef.current.playBubble();
            lastSoundRef.current = now;
          }
        }
        return next;
      });
    } else if (stageIdx === 1) {
      // Blackhead vacuum: glide over blackhead dots
      setBlackheads((prev) => {
        let hit = false;
        const next = prev.filter((b) => {
          const dist = Math.hypot(b.x - x, b.y - y);
          if (dist < 22) {
            hit = true;
            spawnBurst(b.x, b.y, '💨');
            return false;
          }
          return true;
        });
        if (hit) {
          setScore((s) => s + 30);
          if (!muted && now - lastSoundRef.current > 70) {
            sfxRef.current.playSuction();
            lastSoundRef.current = now;
          }
        }
        return next;
      });
    } else if (stageIdx === 3) {
      // Serum & Glow: glide over glow zones
      setSerumZones((prev) => {
        let hit = false;
        const next = prev.filter((z) => {
          const dist = Math.hypot(z.x - x, z.y - y);
          if (dist < 28) {
            hit = true;
            spawnBurst(z.x, z.y, '✨');
            return false;
          }
          return true;
        });
        if (hit) {
          setScore((s) => s + 40);
          if (!muted && now - lastSoundRef.current > 90) {
            sfxRef.current.playBubble();
            lastSoundRef.current = now;
          }
        }
        return next;
      });
    }
  };

  const handlePopPimple = (p) => {
    if (stageIdx !== 2) return;
    if (!muted) sfxRef.current.playPop();
    spawnBurst(p.x, p.y, '💖');
    setScore((s) => s + 50);
    setPimples((prev) => prev.filter((item) => item.id !== p.id));
  };

  const handlePointerDown = (e) => {
    if (isCompleted) return;
    setIsDragging(true);
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (pt) applyToolAt(pt.x, pt.y);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || isCompleted) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (pt) applyToolAt(pt.x, pt.y);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setToolPos(null);
  };

  // Skin radiance level grows across stages
  const glowLevel = stageIdx >= 4 ? 1 : stageIdx === 3 ? 0.65 : stageIdx === 2 ? 0.4 : stageIdx === 1 ? 0.2 : 0;

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[94vh] bg-gradient-to-b from-[#fff1f6] via-[#fff9fb] to-[#eefdf8] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-pink-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-500 via-rose-400 to-fuchsia-500 px-5 pt-4 pb-3.5 text-white shrink-0 relative">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-pink-100 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> IRIS ASMR Facial Spa Game
              </div>
              <h2 className="text-lg font-black leading-tight">สปาหน้าใส กดสิว &amp; ดูดสิวเสี้ยน</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
                title={muted ? 'เปิดเสียง ASMR' : 'ปิดเสียง'}
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
                title="เริ่มเล่นใหม่"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
                aria-label="ปิด"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Score & Step Pills */}
          <div className="flex items-center justify-between mt-2.5 text-[11px] font-black">
            <div className="flex items-center gap-1.5">
              <span className="bg-white/25 px-2.5 py-0.5 rounded-full">คะแนน: {score.toLocaleString()}</span>
              <span className="bg-amber-300/90 text-amber-950 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Trophy size={10} /> สูงสุด {bestScore.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1">
              {STAGES.map((st, idx) => (
                <span
                  key={st.id}
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-all ${
                    idx < stageIdx
                      ? 'bg-emerald-400 text-white'
                      : idx === stageIdx
                      ? 'bg-white text-pink-600 scale-110 shadow-xs'
                      : 'bg-white/20 text-white/70'
                  }`}
                >
                  {idx < stageIdx ? '✓' : st.toolIcon}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Instruction & Progress Bar */}
        {!isCompleted && currentStage && (
          <div className="px-4 py-2.5 bg-white/90 border-b border-pink-100 shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-slate-800 mb-1">
              <span className="flex items-center gap-1.5">
                <span className="text-base">{currentStage.toolIcon}</span>
                <span>
                  ขั้นที่ {currentStage.step}/4: {currentStage.title}
                </span>
              </span>
              <span className="text-pink-600">{stageProgress}%</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-1.5">{currentStage.instruction}</p>
            <div className="w-full h-2 rounded-full bg-pink-100 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${currentStage.accent} transition-all duration-300`}
                style={{ width: `${stageProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Interactive Facial Canvas Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[310px] aspect-[320/380] rounded-[32px] bg-gradient-to-b from-[#ffe4ee] via-[#fff5f8] to-[#e9fbf6] border-2 border-pink-200/80 shadow-inner overflow-hidden touch-none select-none">
            <svg
              ref={svgRef}
              viewBox="0 0 320 380"
              className="w-full h-full cursor-pointer"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <defs>
                <radialGradient id="faceSkin" cx="50%" cy="42%" r="55%">
                  <stop offset="0%" stopColor={glowLevel > 0.6 ? '#fff0e6' : '#f7d9c4'} />
                  <stop offset="70%" stopColor={glowLevel > 0.6 ? '#ffdcc8' : '#ebc0a6'} />
                  <stop offset="100%" stopColor={glowLevel > 0.6 ? '#f5c5ab' : '#dfa88a'} />
                </radialGradient>
                <radialGradient id="cheekBlush" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ff7aa2" stopOpacity={0.35 + glowLevel * 0.25} />
                  <stop offset="100%" stopColor="#ff7aa2" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="spaHeadband" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#5eead4" />
                  <stop offset="50%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#14b8a6" />
                </linearGradient>
                <filter id="softGlow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft Spa Pillow Background */}
              <ellipse cx="160" cy="200" rx="145" ry="165" fill="#ffffff" fillOpacity="0.55" />

              {/* Hair behind head */}
              <path
                d="M52 175 C42 75, 110 38, 160 38 C210 38, 278 75, 268 175 C272 250, 250 325, 225 345 L95 345 C70 325, 48 250, 52 175 Z"
                fill="#4a312c"
              />

              {/* Neck & Shoulders */}
              <rect x="130" y="305" width="60" height="55" rx="20" fill="#e8bda3" />
              <path d="M55 380 C70 338, 115 330, 160 330 C205 330, 250 338, 265 380 Z" fill="#99f6e4" />

              {/* Ears */}
              <ellipse cx="64" cy="202" rx="14" ry="24" fill="#ebc0a6" />
              <ellipse cx="256" cy="202" rx="14" ry="24" fill="#ebc0a6" />

              {/* Face Contour */}
              <path
                d="M68 165 C68 95, 108 68, 160 68 C212 68, 252 95, 252 165 C252 248, 218 326, 160 330 C102 326, 68 248, 68 165 Z"
                fill="url(#faceSkin)"
              />

              {/* Cute Spa Headband + Bow */}
              <path
                d="M62 128 C78 65, 115 52, 160 52 C205 52, 242 65, 258 128 C232 94, 198 86, 160 86 C122 86, 88 94, 62 128 Z"
                fill="url(#spaHeadband)"
              />
              <ellipse cx="144" cy="56" rx="18" ry="12" fill="#2dd4bf" transform="rotate(-18 144 56)" />
              <ellipse cx="176" cy="56" rx="18" ry="12" fill="#2dd4bf" transform="rotate(18 176 56)" />
              <circle cx="160" cy="58" r="8" fill="#0d9488" />

              {/* Cheeks Blush */}
              <circle cx="106" cy="222" r="32" fill="url(#cheekBlush)" />
              <circle cx="214" cy="222" r="32" fill="url(#cheekBlush)" />

              {/* Eyebrows */}
              <path d="M96 154 Q114 145 134 152" stroke="#5b3a29" strokeWidth="4" strokeLinecap="round" fill="none" />
              <path d="M186 152 Q206 145 224 154" stroke="#5b3a29" strokeWidth="4" strokeLinecap="round" fill="none" />

              {/* Relaxed Closed Spa Eyes (Open happy eyes when completed!) */}
              {isCompleted ? (
                <>
                  <path d="M98 182 Q115 168 132 182" stroke="#3b261d" strokeWidth="4" strokeLinecap="round" fill="none" />
                  <path d="M188 182 Q205 168 222 182" stroke="#3b261d" strokeWidth="4" strokeLinecap="round" fill="none" />
                </>
              ) : (
                <>
                  <path d="M98 178 Q115 190 132 178" stroke="#3b261d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                  <path d="M188 178 Q205 190 222 178" stroke="#3b261d" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                </>
              )}

              {/* Cute Nose */}
              <path d="M153 214 Q160 222 167 214" stroke="#c98e70" strokeWidth="2.8" strokeLinecap="round" fill="none" />

              {/* Lips (Smiling big when completed!) */}
              {isCompleted ? (
                <path d="M134 260 Q160 282 186 260 Q160 268 134 260 Z" fill="#f43f5e" />
              ) : (
                <path d="M140 264 Q160 274 180 264" stroke="#e16d7e" strokeWidth="4" strokeLinecap="round" fill="none" />
              )}

              {/* ✨ Radiant Glow Highlights when Serum/Completed */}
              {glowLevel >= 0.65 && (
                <g filter="url(#softGlow)" opacity={glowLevel}>
                  <ellipse cx="102" cy="212" rx="12" ry="6" fill="#ffffff" fillOpacity="0.65" transform="rotate(-15 102 212)" />
                  <ellipse cx="218" cy="212" rx="12" ry="6" fill="#ffffff" fillOpacity="0.65" transform="rotate(15 218 212)" />
                  <ellipse cx="160" cy="112" rx="22" ry="7" fill="#ffffff" fillOpacity="0.45" />
                </g>
              )}

              {/* STAGE 1: Oil & Dust patches */}
              {dirtList.map((d) => (
                <g key={d.id} opacity="0.65">
                  <circle cx={d.x} cy={d.y} r={d.r} fill="#a88463" fillOpacity="0.42" />
                  <circle cx={d.x - 5} cy={d.y - 4} r={d.r * 0.45} fill="#8c6d4f" fillOpacity="0.35" />
                </g>
              ))}

              {/* STAGE 2: Blackheads (visible from Stage 1 onward, clearable in Stage 2) */}
              {blackheads.map((b) => (
                <g key={b.id}>
                  <circle
                    cx={b.x}
                    cy={b.y}
                    r={stageIdx === 1 ? 3.8 : 2.8}
                    fill="#332620"
                    stroke={stageIdx === 1 ? '#fef08a' : 'none'}
                    strokeWidth={stageIdx === 1 ? 1.2 : 0}
                  />
                </g>
              ))}

              {/* STAGE 3: Pimples (tappable in Stage 3!) */}
              {pimples.map((p) => (
                <g
                  key={p.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePopPimple(p);
                  }}
                  className={stageIdx === 2 ? 'cursor-pointer' : ''}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={p.size + (stageIdx === 2 ? 4 : 0)}
                    fill="#fb7185"
                    fillOpacity="0.35"
                  />
                  <circle cx={p.x} cy={p.y} r={p.size * 0.72} fill="#f43f5e" />
                  <circle cx={p.x - 1.5} cy={p.y - 1.5} r={p.size * 0.34} fill="#fef9c3" />
                  {stageIdx === 2 && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.size + 6}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                  )}
                </g>
              ))}

              {/* STAGE 4: Serum Drop Targets */}
              {stageIdx === 3 &&
                serumZones.map((z) => (
                  <g key={z.id}>
                    <circle cx={z.x} cy={z.y} r="15" fill="#c084fc" fillOpacity="0.28" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="4 3" />
                    <text x={z.x} y={z.y + 5} textAnchor="middle" fontSize="14">
                      💧
                    </text>
                  </g>
                ))}

              {/* Floating Burst Particles */}
              {particles.map((pt) => (
                <text key={pt.id} x={pt.x} y={pt.y} textAnchor="middle" fontSize="20" className="animate-ping">
                  {pt.emoji}
                </text>
              ))}

              {/* Active Tool Cursor */}
              {toolPos && currentStage && (
                <g transform={`translate(${toolPos.x}, ${toolPos.y})`} pointerEvents="none">
                  <circle r="22" fill="#ffffff" fillOpacity="0.45" stroke="#f43f5e" strokeWidth="2" />
                  <text y="6" textAnchor="middle" fontSize="20">
                    {currentStage.toolIcon}
                  </text>
                </g>
              )}

              {/* Completed Sparkles */}
              {isCompleted && (
                <g fontSize="22">
                  <text x="58" y="96">✨</text>
                  <text x="242" y="102">✨</text>
                  <text x="48" y="255">💖</text>
                  <text x="252" y="248">💎</text>
                </g>
              )}
            </svg>
          </div>

          {/* Completion Reward Card */}
          {isCompleted && (
            <div className="w-full mt-4 bg-white rounded-3xl p-4 shadow-md border border-pink-200 text-center space-y-3 animate-in zoom-in-95">
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-[11px] font-black px-3 py-1 rounded-full">
                <CheckCircle2 size={13} /> ผิวใสฉ่ำโกลว์ 100% ({elapsedSec} วินาที)
              </div>
              <h3 className="text-base font-black text-slate-800">
                🎉 ยอดเยี่ยม! ได้คะแนน {score.toLocaleString()} แต้ม
              </h3>
              <p className="text-xs text-slate-500">
                อยากเคลียร์สิวเสี้ยน กดสิวแบบไม่ช้ำ และเติมออร่าหน้าใสของจริง แวะมาให้พี่ๆ ที่ศูนย์ความงามไอริส เกาะสมุย ดูแลได้นะคะ 💖
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetGame}
                  className="flex-1 py-2.5 rounded-2xl bg-pink-50 text-pink-600 border border-pink-200 text-xs font-black flex items-center justify-center gap-1.5 active:scale-95"
                >
                  <RotateCcw size={14} /> เล่นอีกรอบ
                </button>
                {onGoToBooking && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToBooking();
                    }}
                    className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                  >
                    <Calendar size={14} /> จองทำหน้าจริง
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
