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
} from 'lucide-react';

// 🎵 Synthesized ASMR Web Audio SFX (Pop, Peel Rip, Squeeze Pressure, Bubble, Sparkle)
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
      // Juicy double-harmonic pop
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.065);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.12);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.14);
    },
    playSqueezeTick(progress = 0.5) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 + progress * 220, now);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    },
    playPeelRip() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      // Filtered noise burst for realistic sticky strip peel ASMR
      const bufferSize = Math.floor(c.sampleRate * 0.06);
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.6));
      }
      const noise = c.createBufferSource();
      noise.buffer = buffer;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1200 + Math.random() * 700, now);
      filter.Q.setValueAtTime(1.8, now);
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      noise.start(now);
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
    id: 'peel',
    step: 2,
    title: 'ลอกแผ่นสิวเสี้ยนจมูก',
    toolIcon: '🩹',
    instruction: 'ลากนิ้วดึงแผ่นลอกสิวเสี้ยนขึ้นด้านบน ดูหัวสิวเสี้ยนหลุดติดแผ่นออกมา!',
    accent: 'from-teal-500 to-emerald-500',
  },
  {
    id: 'pop',
    step: 3,
    title: 'กดสิวด้วยไม้กดสิว',
    toolIcon: '🎯',
    instruction: 'กดค้างที่เม็ดสิวเพื่อบีบดันหัวสิวให้หลุดป๊อปออกมาทีละเม็ด!',
    accent: 'from-rose-500 to-pink-500',
  },
  {
    id: 'serum',
    step: 4,
    title: 'ลงเซรั่ม & ออร่า IRIS',
    toolIcon: '💎',
    instruction: 'ลากนิ้วเกลี่ยหยดเซรั่มบำรุงให้ผิวฉ่ำโกลว์ครบทุกจุด',
    accent: 'from-violet-500 to-fuchsia-500',
  },
];

// Nose blackhead plugs arranged across the nose bridge & wings (y: 186..226)
const NOSE_BLACKHEAD_PLUGS = [
  { id: 'nb1', x: 146, y: 222, len: 8 },
  { id: 'nb2', x: 154, y: 224, len: 10 },
  { id: 'nb3', x: 162, y: 224, len: 9 },
  { id: 'nb4', x: 170, y: 222, len: 8 },
  { id: 'nb5', x: 138, y: 218, len: 7 },
  { id: 'nb6', x: 181, y: 218, len: 7 },
  { id: 'nb7', x: 149, y: 214, len: 10 },
  { id: 'nb8', x: 158, y: 215, len: 11 },
  { id: 'nb9', x: 167, y: 214, len: 10 },
  { id: 'nb10', x: 142, y: 208, len: 8 },
  { id: 'nb11', x: 155, y: 206, len: 9 },
  { id: 'nb12', x: 166, y: 206, len: 9 },
  { id: 'nb13', x: 177, y: 208, len: 8 },
  { id: 'nb14', x: 154, y: 197, len: 8 },
  { id: 'nb15', x: 165, y: 197, len: 8 },
];

function generateInitialSpots() {
  const dirt = [
    { id: 'd1', x: 115, y: 125, r: 22 },
    { id: 'd2', x: 160, y: 112, r: 24 },
    { id: 'd3', x: 205, y: 125, r: 22 },
    { id: 'd4', x: 96, y: 215, r: 24 },
    { id: 'd5', x: 224, y: 215, r: 24 },
    { id: 'd6', x: 160, y: 292, r: 20 },
    { id: 'd7', x: 122, y: 255, r: 20 },
    { id: 'd8', x: 198, y: 255, r: 20 },
  ];

  const pimples = [
    { id: 'p1', x: 108, y: 132, size: 12 },
    { id: 'p2', x: 206, y: 138, size: 11 },
    { id: 'p3', x: 98, y: 226, size: 13 },
    { id: 'p4', x: 222, y: 222, size: 12 },
    { id: 'p5', x: 118, y: 268, size: 11 },
    { id: 'p6', x: 162, y: 300, size: 12 },
    { id: 'p7', x: 202, y: 266, size: 11 },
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

  return { dirt, pimples, serumZones };
}

export default function IrisFacialSpaGameModal({ isOpen, onClose, onGoToBooking, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createAsmrAudio();

  const [muted, setMuted] = useState(false);
  const [stageIdx, setStageIdx] = useState(0); // 0=cleanse, 1=peel strip, 2=squeeze pop, 3=serum, 4=done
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
  const [pimples, setPimples] = useState(initial.pimples);
  const [serumZones, setSerumZones] = useState(initial.serumZones);

  // Stage 2: Nose Strip Peel State (0 = not peeled, 100 = completely peeled off!)
  const [stripApplied, setStripApplied] = useState(false);
  const [peelProgress, setPeelProgress] = useState(0); // 0..100
  const [peelingActive, setPeelingActive] = useState(false);
  const lastPeelSoundPctRef = useRef(0);

  // Stage 3: Squeeze-to-Pop Pimple State
  const [squeezingId, setSqueezingId] = useState(null);
  const [squeezePct, setSqueezePct] = useState(0); // 0..100
  const [flyingPlugs, setFlyingPlugs] = useState([]);
  const squeezeTimerRef = useRef(null);

  const [particles, setParticles] = useState([]);
  const [toolPos, setToolPos] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef(null);
  const lastSoundRef = useRef(0);

  const stopSqueezing = useCallback(() => {
    if (squeezeTimerRef.current) {
      clearInterval(squeezeTimerRef.current);
      squeezeTimerRef.current = null;
    }
    setSqueezingId(null);
    setSqueezePct(0);
  }, []);

  const resetGame = useCallback(() => {
    stopSqueezing();
    const fresh = generateInitialSpots();
    setDirtList(fresh.dirt);
    setPimples(fresh.pimples);
    setSerumZones(fresh.serumZones);
    setStripApplied(false);
    setPeelProgress(0);
    setPeelingActive(false);
    lastPeelSoundPctRef.current = 0;
    setFlyingPlugs([]);
    setParticles([]);
    setStageIdx(0);
    setScore(0);
    setStartTime(Date.now());
    setElapsedSec(0);
    setToolPos(null);
  }, [stopSqueezing]);

  useEffect(() => {
    if (isOpen) resetGame();
    return () => stopSqueezing();
  }, [isOpen, resetGame, stopSqueezing]);

  const spawnBurst = useCallback((x, y, emoji = '✨') => {
    const id = `${Date.now()}_${Math.random()}`;
    setParticles((prev) => [...prev.slice(-18), { id, x, y, emoji }]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 650);
  }, []);

  // Auto-advance stages
  useEffect(() => {
    if (!isOpen) return;
    if (stageIdx === 0 && dirtList.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      setScore((s) => s + 150);
      setStageIdx(1);
    } else if (stageIdx === 1 && peelProgress >= 100) {
      if (!muted) sfxRef.current.playSparkle();
      setScore((s) => s + 300);
      if (showToast) showToast('🩹 ลอกสิวเสี้ยนหลุดหมด 15 ตอ! จมูกเนียนกริบ ✨', 'success');
      const t = setTimeout(() => setStageIdx(2), 550);
      return () => clearTimeout(t);
    } else if (stageIdx === 2 && pimples.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      setScore((s) => s + 300);
      setStageIdx(3);
    } else if (stageIdx === 3 && serumZones.length === 0) {
      if (!muted) sfxRef.current.playSparkle();
      const secs = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      setElapsedSec(secs);
      const speedBonus = Math.max(50, 450 - secs * 6);
      setScore((prev) => {
        const finalScore = prev + 350 + speedBonus;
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
  }, [isOpen, stageIdx, dirtList.length, peelProgress, pimples.length, serumZones.length, muted, startTime, bestScore, showToast]);

  if (!isOpen) return null;

  const currentStage = STAGES[stageIdx] || null;
  const isCompleted = stageIdx === 4;

  const stageProgress = (() => {
    if (stageIdx === 0) return Math.round(((initial.dirt.length - dirtList.length) / initial.dirt.length) * 100);
    if (stageIdx === 1) return Math.min(100, Math.round(peelProgress));
    if (stageIdx === 2) return Math.round(((initial.pimples.length - pimples.length) / initial.pimples.length) * 100);
    if (stageIdx === 3) return Math.round(((initial.serumZones.length - serumZones.length) / initial.serumZones.length) * 100);
    return 100;
  })();

  const getSvgCoords = (clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 320,
      y: ((clientY - rect.top) / rect.height) * 380,
    };
  };

  // Start holding/squeezing a pimple -> pushes core out -> POP!
  const startSqueezePimple = (p) => {
    if (stageIdx !== 2) return;
    stopSqueezing();
    setSqueezingId(p.id);
    setSqueezePct(15);
    if (!muted) sfxRef.current.playSqueezeTick(0.2);

    let pct = 15;
    squeezeTimerRef.current = setInterval(() => {
      pct += 14;
      if (pct >= 100) {
        clearInterval(squeezeTimerRef.current);
        squeezeTimerRef.current = null;
        setSqueezingId(null);
        setSqueezePct(0);

        // POP!!
        if (!muted) sfxRef.current.playPop();
        if (navigator.vibrate) navigator.vibrate(35);
        spawnBurst(p.x, p.y, '✨');

        // Animated popped sebum plug flying out
        const plugId = `plug_${Date.now()}_${Math.random()}`;
        const dx = (Math.random() > 0.5 ? 1 : -1) * (18 + Math.random() * 18);
        setFlyingPlugs((prev) => [...prev, { id: plugId, x: p.x, y: p.y, dx }]);
        setTimeout(() => {
          setFlyingPlugs((prev) => prev.filter((fp) => fp.id !== plugId));
        }, 550);

        setScore((s) => s + 60);
        setPimples((prev) => prev.filter((item) => item.id !== p.id));
      } else {
        setSqueezePct(pct);
        if (!muted && pct % 28 === 1) sfxRef.current.playSqueezeTick(pct / 100);
      }
    }, 55);
  };

  const applyToolAt = (x, y) => {
    setToolPos({ x, y });
    const now = Date.now();

    if (stageIdx === 0) {
      setDirtList((prev) => {
        let hit = false;
        const next = prev.filter((d) => {
          if (Math.hypot(d.x - x, d.y - y) < d.r + 18) {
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
    } else if (stageIdx === 1 && stripApplied && peelingActive) {
      // Drag upward from y=232 to y=162 to peel the nose strip off!
      const rawPct = ((232 - y) / (232 - 160)) * 100;
      const clamped = Math.max(peelProgress, Math.min(100, rawPct));
      if (clamped > peelProgress) {
        setPeelProgress(clamped);
        if (clamped - lastPeelSoundPctRef.current >= 9) {
          lastPeelSoundPctRef.current = clamped;
          if (!muted) sfxRef.current.playPeelRip();
          if (navigator.vibrate) navigator.vibrate(12);
          setScore((s) => s + 15);
        }
      }
    } else if (stageIdx === 3) {
      setSerumZones((prev) => {
        let hit = false;
        const next = prev.filter((z) => {
          if (Math.hypot(z.x - x, z.y - y) < 28) {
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

  const handlePointerDown = (e) => {
    if (isCompleted) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (!pt) return;
    setIsDragging(true);
    if (stageIdx === 1) {
      if (!stripApplied) {
        setStripApplied(true);
        if (!muted) sfxRef.current.playBubble();
        return;
      }
      setPeelingActive(true);
    }
    applyToolAt(pt.x, pt.y);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || isCompleted) return;
    const pt = getSvgCoords(e.clientX, e.clientY);
    if (pt) applyToolAt(pt.x, pt.y);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    setPeelingActive(false);
    setToolPos(null);
    stopSqueezing();
  };

  const glowLevel = stageIdx >= 4 ? 1 : stageIdx === 3 ? 0.65 : stageIdx === 2 ? 0.45 : stageIdx === 1 ? 0.25 : 0;

  // Compute nose strip peel line Y coordinate (bottom y=232 peels UP to y=184)
  const peelLineY = 232 - (peelProgress / 100) * 52;
  const peeledPlugsCount = NOSE_BLACKHEAD_PLUGS.filter((nb) => nb.y >= peelLineY).length;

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
              <h2 className="text-lg font-black leading-tight">สปาหน้าใส ลอกสิวเสี้ยน &amp; กดสิว</h2>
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
            <p className="text-[11px] text-slate-500 mb-1.5">
              {stageIdx === 1 && !stripApplied
                ? 'แตะที่จมูก 1 ครั้งเพื่อแปะแผ่นลอกสิวเสี้ยนชาร์โคล!'
                : stageIdx === 1 && stripApplied
                ? `ลากนิ้วจากปลายจมูกขึ้นด้านบนเพื่อลอกแผ่นออก! (หลุดแล้ว ${peeledPlugsCount}/${NOSE_BLACKHEAD_PLUGS.length} ตอ)`
                : currentStage.instruction}
            </p>
            <div className="w-full h-2 rounded-full bg-pink-100 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${currentStage.accent} transition-all duration-150`}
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
                <linearGradient id="charcoalStrip" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#1e293b" />
                  <stop offset="100%" stopColor="#334155" />
                </linearGradient>
                <linearGradient id="peeledUnderside" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#475569" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
                <clipPath id="stripRemainingClip">
                  <rect x="120" y="180" width="80" height={Math.max(0, peelLineY - 180)} />
                </clipPath>
                <filter id="softGlow">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft Spa Pillow */}
              <ellipse cx="160" cy="200" rx="145" ry="165" fill="#ffffff" fillOpacity="0.55" />

              {/* Hair */}
              <path
                d="M52 175 C42 75, 110 38, 160 38 C210 38, 278 75, 268 175 C272 250, 250 325, 225 345 L95 345 C70 325, 48 250, 52 175 Z"
                fill="#4a312c"
              />

              {/* Neck & Spa Towel */}
              <rect x="130" y="305" width="60" height="55" rx="20" fill="#e8bda3" />
              <path d="M55 380 C70 338, 115 330, 160 330 C205 330, 250 338, 265 380 Z" fill="#99f6e4" />

              {/* Ears */}
              <ellipse cx="64" cy="202" rx="14" ry="24" fill="#ebc0a6" />
              <ellipse cx="256" cy="202" rx="14" ry="24" fill="#ebc0a6" />

              {/* Face */}
              <path
                d="M68 165 C68 95, 108 68, 160 68 C212 68, 252 95, 252 165 C252 248, 218 326, 160 330 C102 326, 68 248, 68 165 Z"
                fill="url(#faceSkin)"
              />

              {/* Spa Headband + Bow */}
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

              {/* Eyes */}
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

              {/* Nose Bridge & Wings */}
              <path d="M148 214 Q160 226 172 214" stroke="#c98e70" strokeWidth="2.8" strokeLinecap="round" fill="none" />

              {/* Lips */}
              {isCompleted ? (
                <path d="M134 260 Q160 282 186 260 Q160 268 134 260 Z" fill="#f43f5e" />
              ) : (
                <path d="M140 264 Q160 274 180 264" stroke="#e16d7e" strokeWidth="4" strokeLinecap="round" fill="none" />
              )}

              {/* Radiant Glow Highlights */}
              {glowLevel >= 0.65 && (
                <g filter="url(#softGlow)" opacity={glowLevel}>
                  <ellipse cx="102" cy="212" rx="12" ry="6" fill="#ffffff" fillOpacity="0.65" transform="rotate(-15 102 212)" />
                  <ellipse cx="218" cy="212" rx="12" ry="6" fill="#ffffff" fillOpacity="0.65" transform="rotate(15 218 212)" />
                  <ellipse cx="160" cy="112" rx="22" ry="7" fill="#ffffff" fillOpacity="0.45" />
                </g>
              )}

              {/* STAGE 1: Oil & Dust */}
              {dirtList.map((d) => (
                <g key={d.id} opacity="0.65">
                  <circle cx={d.x} cy={d.y} r={d.r} fill="#a88463" fillOpacity="0.42" />
                  <circle cx={d.x - 5} cy={d.y - 4} r={d.r * 0.45} fill="#8c6d4f" fillOpacity="0.35" />
                </g>
              ))}

              {/* Blackheads still inside nose pores (vanish as the strip peels past them!) */}
              {stageIdx <= 1 &&
                NOSE_BLACKHEAD_PLUGS.map((nb) => {
                  const isPeeled = stripApplied && nb.y >= peelLineY;
                  if (isPeeled) {
                    // Clean freshly-cleared glowing pore!
                    return <circle key={nb.id} cx={nb.x} cy={nb.y} r="1.3" fill="#ffffff" fillOpacity="0.55" />;
                  }
                  return <circle key={nb.id} cx={nb.x} cy={nb.y} r="2.7" fill="#271c19" />;
                })}

              {/* STAGE 2: REAL PEEL-OFF CHARCOAL NOSE STRIP */}
              {stageIdx === 1 && !stripApplied && (
                <g>
                  <path
                    d="M126 218 Q134 190 160 186 Q186 190 194 218 Q180 232 160 230 Q140 232 126 218 Z"
                    fill="#14b8a6"
                    fillOpacity="0.22"
                    stroke="#0d9488"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <text x="160" y="213" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f766e">
                    แตะแปะแผ่นลอก 🩹
                  </text>
                </g>
              )}

              {stageIdx === 1 && stripApplied && peelProgress < 100 && (
                <g>
                  {/* Remaining flat part of charcoal strip still stuck on nose */}
                  <path
                    d="M126 218 Q134 190 160 186 Q186 190 194 218 Q180 232 160 230 Q140 232 126 218 Z"
                    fill="url(#charcoalStrip)"
                    fillOpacity="0.93"
                    clipPath="url(#stripRemainingClip)"
                  />

                  {/* Curled-up peeled underside flap folding UPWARD as user drags up! */}
                  {peelProgress > 2 && (
                    <g>
                      <path
                        d={`M128 ${peelLineY} Q160 ${peelLineY - (peelProgress * 0.65)} 192 ${peelLineY} L188 ${peelLineY - Math.min(46, peelProgress * 0.48)} Q160 ${peelLineY - Math.min(54, peelProgress * 0.56)} 132 ${peelLineY - Math.min(46, peelProgress * 0.48)} Z`}
                        fill="url(#peeledUnderside)"
                        stroke="#94a3b8"
                        strokeWidth="1.2"
                      />
                      {/* Satisfying pulled-out sebum/blackhead plugs sticking UP on the peeled underside!! */}
                      {NOSE_BLACKHEAD_PLUGS.filter((nb) => nb.y >= peelLineY).map((nb) => {
                        const offsetFromLine = Math.min(36, (nb.y - peelLineY) * 0.72);
                        const plugBaseY = peelLineY - offsetFromLine - 2;
                        return (
                          <g key={`plug_${nb.id}`}>
                            {/* Cream-yellow sebum root */}
                            <line
                              x1={nb.x}
                              y1={plugBaseY}
                              x2={nb.x}
                              y2={plugBaseY - nb.len}
                              stroke="#fef08a"
                              strokeWidth="2.6"
                              strokeLinecap="round"
                            />
                            {/* Dark oxidized blackhead tip */}
                            <circle cx={nb.x} cy={plugBaseY - nb.len} r="1.6" fill="#1e293b" />
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* Drag-up arrow hint handle */}
                  <g transform={`translate(160, ${peelLineY + 12})`}>
                    <rect x="-44" y="-10" width="88" height="20" rx="10" fill="#0d9488" />
                    <text y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff">
                      ⬆️ ลากขึ้นเพื่อลอก
                    </text>
                  </g>
                </g>
              )}

              {/* STAGE 3: REAL HOLD-TO-SQUEEZE PIMPLES */}
              {pimples.map((p) => {
                const isSqueezing = squeezingId === p.id;
                const sq = isSqueezing ? squeezePct / 100 : 0;
                return (
                  <g
                    key={p.id}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      startSqueezePimple(p);
                    }}
                    onPointerUp={(e) => {
                      e.stopPropagation();
                      stopSqueezing();
                    }}
                    onPointerLeave={stopSqueezing}
                    className={stageIdx === 2 ? 'cursor-pointer' : ''}
                  >
                    {/* Redness halo swells when squeezed */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.size + (stageIdx === 2 ? 5 : 0) + sq * 5}
                      fill="#fb7185"
                      fillOpacity={0.32 + sq * 0.25}
                    />
                    {/* Swollen pimple bump */}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={p.size * (0.76 - sq * 0.12)}
                      fill="#f43f5e"
                    />
                    {/* Creamy whitehead core emerging UPWARD as you squeeze! */}
                    <ellipse
                      cx={p.x}
                      cy={p.y - sq * 8}
                      rx={p.size * (0.34 + sq * 0.14)}
                      ry={p.size * (0.34 + sq * 0.55)}
                      fill="#fef9c3"
                      stroke="#fde047"
                      strokeWidth="0.8"
                    />

                    {/* Comedone Extractor Metal Loop + Progress Ring while holding */}
                    {stageIdx === 2 && (
                      <>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={p.size + 7}
                          fill="none"
                          stroke={isSqueezing ? '#e11d48' : '#ffffff'}
                          strokeWidth={isSqueezing ? 3 : 1.5}
                          strokeDasharray={isSqueezing ? `${sq * 120} 120` : '3 3'}
                        />
                        {isSqueezing && (
                          <g transform={`translate(${p.x}, ${p.y})`}>
                            <circle r={p.size + 4} fill="none" stroke="#94a3b8" strokeWidth="2.5" />
                            <line x1={p.size + 4} y1="0" x2={p.size + 28} y2="18" stroke="#64748b" strokeWidth="3.5" strokeLinecap="round" />
                          </g>
                        )}
                      </>
                    )}
                  </g>
                );
              })}

              {/* Popped Sebum Plugs Flying Out! */}
              {flyingPlugs.map((fp) => (
                <g key={fp.id} transform={`translate(${fp.x + fp.dx}, ${fp.y - 26})`}>
                  <ellipse rx="4" ry="7" fill="#fef08a" stroke="#facc15" strokeWidth="1" />
                  <text y="-10" textAnchor="middle" fontSize="13" fontWeight="900" fill="#e11d48">
                    POP!
                  </text>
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

              {/* Active Tool Cursor (for Stage 1 & 4) */}
              {toolPos && (stageIdx === 0 || stageIdx === 3) && currentStage && (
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
                อยากลอกสิวเสี้ยน กดสิวแบบไม่ช้ำ และเติมออร่าหน้าใสของจริง แวะมาให้พี่ๆ ที่ศูนย์ความงามไอริส เกาะสมุย ดูแลได้นะคะ 💖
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
