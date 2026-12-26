import React, { useCallback, useEffect, useRef, useState } from 'react';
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

// 🎵 Realistic Synthesized ASMR Audio Engine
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
      // Wet organic pop + crisp release click
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.13);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    },
    playPeelCrack() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.055);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.5);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400 + Math.random() * 900, now);
      bp.Q.setValueAtTime(2.2, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(now);
    },
    playSqueeze(p = 0.5) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110 + p * 180, now);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    },
    playFoam() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const len = Math.floor(c.sampleRate * 0.045);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.4;
      const src = c.createBufferSource();
      src.buffer = buf;
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(2800, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(c.destination);
      src.start(now);
    },
    playChime() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.06);
        g.gain.setValueAtTime(0.13, now + idx * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.25);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.27);
      });
    },
  };
}

const STAGES = [
  {
    id: 'cleanse',
    step: 1,
    title: 'โฟมล้างหน้าซูมรูขุมขน',
    icon: '🫧',
    hint: 'ถูฟองโฟมละเอียดวนให้ทั่วผิวเพื่อสลายคราบมันและสิ่งอุดตัน',
    accent: 'from-sky-400 to-cyan-500',
  },
  {
    id: 'peel',
    step: 2,
    title: 'ลอกแผ่นสิวเสี้ยนจมูก (ซูมใกล้)',
    icon: '🩹',
    hint: 'ลากนิ้วดึงแผ่นชาร์โคลขึ้นช้าๆ ดูหัวสิวเสี้ยน 36 ตอยืดหลุดจากรูขุมขน!',
    accent: 'from-slate-700 to-teal-600',
  },
  {
    id: 'pop',
    step: 3,
    title: 'กดสิวด้วยไม้กดสิวสเตนเลส',
    icon: '🎯',
    hint: 'กดค้างบนเม็ดสิวเพื่อบีบดันหัวสิวให้ค่อยๆ ยืดหลุดออกมาจน POP!',
    accent: 'from-rose-500 to-pink-500',
  },
  {
    id: 'serum',
    step: 4,
    title: 'ลงเซรั่ม Glass Skin ฉ่ำโกลว์',
    icon: '💎',
    hint: 'ลากนิ้วเกลี่ยเซรั่มไข่มุก IRIS ให้ผิวฉ่ำเงาโกลว์ 100%',
    accent: 'from-violet-500 to-fuchsia-500',
  },
];

const W = 340;
const H = 400;

// Pre-generate realistic organic skin micro-pores texture once onto an offscreen canvas
function buildSkinTextureCanvas() {
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const ctx = off.getContext('2d');

  // Rich natural 3D skin lighting gradient (macro nose/cheek contour)
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 18, W * 0.5, H * 0.5, W * 0.85);
  bg.addColorStop(0, '#fae0ce');
  bg.addColorStop(0.45, '#efc4aa');
  bg.addColorStop(0.8, '#dda687');
  bg.addColorStop(1, '#c78c6d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle organic micro-pores & fine skin grain
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 0.6 + Math.random() * 1.1;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(135,75,48,0.09)' : 'rgba(255,245,235,0.12)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft realistic nose bridge & nostril contour shading
  const bridgeLight = ctx.createLinearGradient(W * 0.38, 0, W * 0.62, 0);
  bridgeLight.addColorStop(0, 'rgba(155,95,65,0)');
  bridgeLight.addColorStop(0.5, 'rgba(255,245,238,0.28)');
  bridgeLight.addColorStop(1, 'rgba(155,95,65,0)');
  ctx.fillStyle = bridgeLight;
  ctx.fillRect(W * 0.36, 35, W * 0.28, H * 0.68);

  // Subtle nose wing creases (left & right)
  ctx.strokeStyle = 'rgba(145,86,58,0.26)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(W * 0.26, H * 0.66, 36, -0.5, 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W * 0.74, H * 0.66, 36, Math.PI - 0.9, Math.PI + 0.5);
  ctx.stroke();

  return off;
}

function createInitialGameState() {
  // Stage 1: oily patches
  const oils = [];
  for (let i = 0; i < 14; i++) {
    oils.push({
      x: 60 + (i % 4) * 72 + (Math.random() * 20 - 10),
      y: 70 + Math.floor(i / 4) * 76 + (Math.random() * 18 - 9),
      r: 32 + Math.random() * 10,
      alpha: 1,
    });
  }

  // Stage 2: 36 realistic nose blackhead pores
  const blackheads = [];
  const rows = [
    { y: 120, xs: [138, 158, 178, 198] },
    { y: 146, xs: [122, 142, 162, 182, 202, 218] },
    { y: 174, xs: [104, 126, 148, 170, 192, 214, 236] },
    { y: 204, xs: [94, 118, 142, 166, 190, 214, 238, 250] },
    { y: 234, xs: [102, 126, 150, 174, 198, 222, 240] },
    { y: 262, xs: [126, 152, 178, 204] },
  ];
  rows.forEach((row, rIdx) => {
    row.xs.forEach((x, cIdx) => {
      blackheads.push({
        id: `bh_${rIdx}_${cIdx}`,
        x: x + (Math.random() * 8 - 4),
        y: row.y + (Math.random() * 8 - 4),
        r: 2.6 + Math.random() * 1.4,
        plugLen: 12 + Math.random() * 11, // long realistic sebum filament!
        snapped: false,
      });
    });
  });

  // Stage 3: 5 detailed macro pimples
  const pimples = [
    { id: 'pm1', x: 96, y: 118, r: 22, squeeze: 0, popped: false, calm: 0 },
    { id: 'pm2', x: 244, y: 126, r: 20, squeeze: 0, popped: false, calm: 0 },
    { id: 'pm3', x: 170, y: 196, r: 25, squeeze: 0, popped: false, calm: 0 },
    { id: 'pm4', x: 108, y: 286, r: 21, squeeze: 0, popped: false, calm: 0 },
    { id: 'pm5', x: 232, y: 278, r: 22, squeeze: 0, popped: false, calm: 0 },
  ];

  // Stage 4: serum droplets
  const serums = [];
  for (let i = 0; i < 10; i++) {
    serums.push({
      x: 68 + (i % 3) * 102 + (Math.random() * 16 - 8),
      y: 82 + Math.floor(i / 3) * 86 + (Math.random() * 14 - 7),
      absorbed: false,
    });
  }

  return {
    oils,
    foamBubbles: [],
    blackheads,
    stripApplied: false,
    peelPct: 0, // 0..100
    pimples,
    activePimpleId: null,
    flyingPlugs: [],
    serums,
    sparkles: [],
    pointer: null,
    dragging: false,
  };
}

export default function IrisFacialSpaGameModal({ isOpen, onClose, onGoToBooking, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createAsmrAudio();

  const [muted, setMuted] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(window.localStorage.getItem('iris_spa_game_best_v2') || 0);
    } catch {
      return 0;
    }
  });
  const [stripReadyUI, setStripReadyUI] = useState(false);
  const [peeledCountUI, setPeeledCountUI] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const canvasRef = useRef(null);
  const skinTexRef = useRef(null);
  const gameRef = useRef(createInitialGameState());
  const stageRef = useRef(0);
  const mutedRef = useRef(false);
  const startTimeRef = useRef(Date.now());
  const lastSoundRef = useRef(0);
  const lastPeelSoundRef = useRef(0);

  useEffect(() => {
    stageRef.current = stageIdx;
  }, [stageIdx]);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const resetGame = useCallback(() => {
    gameRef.current = createInitialGameState();
    stageRef.current = 0;
    setStageIdx(0);
    setProgressPct(0);
    setScore(0);
    setStripReadyUI(false);
    setPeeledCountUI(0);
    startTimeRef.current = Date.now();
    setElapsedSec(0);
    lastPeelSoundRef.current = 0;
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (!skinTexRef.current) skinTexRef.current = buildSkinTextureCanvas();
      resetGame();
    }
  }, [isOpen, resetGame]);

  // 60 FPS Realistic Macro Render + Physics Loop
  useEffect(() => {
    if (!isOpen) return;
    let rafId = null;

    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const ctx = canvas.getContext('2d');
      const g = gameRef.current;
      const st = stageRef.current;

      // 1. Base Realistic Macro Skin Texture
      ctx.clearRect(0, 0, W, H);
      if (skinTexRef.current) {
        ctx.drawImage(skinTexRef.current, 0, 0);
      }

      // Warm rosy radiance overlay as skin gets cleaner
      const glowAlpha = st >= 4 ? 0.24 : st === 3 ? 0.14 : st === 2 ? 0.08 : 0;
      if (glowAlpha > 0) {
        const rad = ctx.createRadialGradient(W * 0.5, H * 0.42, 15, W * 0.5, H * 0.5, W * 0.72);
        rad.addColorStop(0, `rgba(255,248,242,${glowAlpha})`);
        rad.addColorStop(1, 'rgba(255,220,230,0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, W, H);
      }

      // 2. STAGE 1: Oily film & Glossy Soap Foam
      if (st === 0) {
        g.oils.forEach((o) => {
          if (o.alpha <= 0.04) return;
          const og = ctx.createRadialGradient(o.x, o.y, 4, o.x, o.y, o.r);
          og.addColorStop(0, `rgba(148,108,68,${0.48 * o.alpha})`);
          og.addColorStop(0.65, `rgba(176,136,92,${0.25 * o.alpha})`);
          og.addColorStop(1, 'rgba(176,136,92,0)');
          ctx.fillStyle = og;
          ctx.beginPath();
          ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Glossy 3D foam bubbles
        for (let i = g.foamBubbles.length - 1; i >= 0; i--) {
          const b = g.foamBubbles[i];
          b.life -= 0.018;
          b.y -= 0.25;
          if (b.life <= 0) {
            g.foamBubbles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.min(0.92, b.life);
          const bg = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, 1, b.x, b.y, b.r);
          bg.addColorStop(0, '#ffffff');
          bg.addColorStop(0.75, '#f0f9ff');
          bg.addColorStop(1, 'rgba(186,230,253,0.45)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 3. STAGE 2: PHOTOREALISTIC MACRO CHARCOAL NOSE STRIP PEEL-OFF
      if (st === 1) {
        const stripTop = 92;
        const stripBottom = 292;
        const peelLineY = stripBottom - (g.peelPct / 100) * (stripBottom - stripTop + 14);

        // Draw all 36 realistic pore craters & blackheads
        g.blackheads.forEach((bh) => {
          const isUncovered = g.stripApplied && bh.y >= peelLineY;
          if (isUncovered) {
            // Freshly emptied clean pore! Soft indented highlight
            ctx.fillStyle = 'rgba(165,105,78,0.22)';
            ctx.beginPath();
            ctx.arc(bh.x, bh.y, bh.r * 0.75, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.45)';
            ctx.beginPath();
            ctx.arc(bh.x - 0.7, bh.y - 0.7, bh.r * 0.35, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Shaded crater rim + dark oxidized blackhead plug inside
            ctx.fillStyle = 'rgba(120,66,42,0.42)';
            ctx.beginPath();
            ctx.arc(bh.x, bh.y, bh.r + 1.4, 0, Math.PI * 2);
            ctx.fill();
            const pg = ctx.createRadialGradient(bh.x - 0.6, bh.y - 0.6, 0.3, bh.x, bh.y, bh.r);
            pg.addColorStop(0, '#574238');
            pg.addColorStop(0.6, '#261b17');
            pg.addColorStop(1, '#0f0a08');
            ctx.fillStyle = pg;
            ctx.beginPath();
            ctx.arc(bh.x, bh.y, bh.r, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        const drawStripPath = () => {
          ctx.beginPath();
          ctx.moveTo(74, 256);
          ctx.quadraticCurveTo(84, 126, 170, 96);
          ctx.quadraticCurveTo(256, 126, 266, 256);
          ctx.quadraticCurveTo(222, 294, 170, 286);
          ctx.quadraticCurveTo(118, 294, 74, 256);
          ctx.closePath();
        };

        if (!g.stripApplied) {
          // Dotted outline invite to apply charcoal strip
          ctx.save();
          drawStripPath();
          ctx.fillStyle = 'rgba(15,23,42,0.16)';
          ctx.fill();
          ctx.setLineDash([7, 5]);
          ctx.strokeStyle = '#0f766e';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('แตะเพื่อแปะแผ่นลอกสิวเสี้ยนชาร์โคล 🩹', W / 2, 198);
          ctx.restore();
        } else if (g.peelPct < 100) {
          // A. Remaining stuck part of strip (clipped above peelLineY)
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, W, Math.max(0, peelLineY));
          ctx.clip();
          drawStripPath();
          const sg = ctx.createLinearGradient(0, stripTop, 0, stripBottom);
          sg.addColorStop(0, '#1e293b');
          sg.addColorStop(0.5, '#0f172a');
          sg.addColorStop(1, '#1e293b');
          ctx.fillStyle = sg;
          ctx.fill();
          // Subtle matte fabric grain on charcoal strip
          ctx.strokeStyle = 'rgba(255,255,255,0.08)';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();

          // B. Elastic stretching sebum filaments RIGHT AT THE PEEL LINE (within 18px of peelLineY!)
          g.blackheads.forEach((bh) => {
            const distPast = bh.y - peelLineY;
            if (distPast > -4 && distPast < 24) {
              const stretch = Math.max(0, Math.min(1, (distPast + 4) / 22));
              const tipY = bh.y - stretch * (bh.plugLen + 14);
              // Glossy stretched sebum filament pulling out of pore!
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 2.6 - stretch * 0.7;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(bh.x, bh.y);
              ctx.lineTo(bh.x, tipY);
              ctx.stroke();
              // Dark tip attached to underside
              ctx.fillStyle = '#1e293b';
              ctx.beginPath();
              ctx.arc(bh.x, tipY, 1.8, 0, Math.PI * 2);
              ctx.fill();
            }
          });

          // C. 3D Curling Peeled Underside Flap with Soft Cast Shadow!
          if (g.peelPct > 1) {
            const flapH = Math.min(115, g.peelPct * 1.15);
            const curlTopY = peelLineY - flapH;

            // Cast shadow onto the strip/skin
            ctx.save();
            ctx.fillStyle = 'rgba(15,23,42,0.32)';
            ctx.beginPath();
            ctx.ellipse(W / 2, peelLineY + 5, 88, 9, 0, 0, Math.PI * 2);
            ctx.fill();

            // Rolled charcoal sticky underside
            const ug = ctx.createLinearGradient(0, curlTopY, 0, peelLineY);
            ug.addColorStop(0, '#334155');
            ug.addColorStop(0.55, '#1e293b');
            ug.addColorStop(1, '#090d16');
            ctx.fillStyle = ug;
            ctx.beginPath();
            ctx.moveTo(78, peelLineY);
            ctx.quadraticCurveTo(W / 2, peelLineY + 6, 262, peelLineY);
            ctx.lineTo(252, curlTopY + 12);
            ctx.quadraticCurveTo(W / 2, curlTopY - 8, 88, curlTopY + 12);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(148,163,184,0.35)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Forest of REALISTIC PULLED-OUT BLACKHEAD PLUGS standing upright on the peeled strip!!
            g.blackheads.forEach((bh) => {
              const distPast = bh.y - peelLineY;
              if (distPast >= 10) {
                const mappedY = peelLineY - Math.min(flapH - 12, distPast * 0.72);
                const len = bh.plugLen;
                // Tapered 3D sebum root (creamy yellow-white)
                const lg = ctx.createLinearGradient(bh.x, mappedY, bh.x, mappedY - len);
                lg.addColorStop(0, '#fef9c3');
                lg.addColorStop(0.7, '#fde047');
                lg.addColorStop(1, '#334155');
                ctx.strokeStyle = lg;
                ctx.lineWidth = 2.8;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(bh.x, mappedY);
                ctx.lineTo(bh.x + (bh.x - W / 2) * 0.04, mappedY - len);
                ctx.stroke();
                // Glossy highlight dot on root
                ctx.fillStyle = 'rgba(255,255,255,0.8)';
                ctx.beginPath();
                ctx.arc(bh.x - 0.6, mappedY - len * 0.35, 0.9, 0, Math.PI * 2);
                ctx.fill();
              }
            });
            ctx.restore();
          }

          // Floating drag handle pill
          ctx.save();
          const pillY = Math.min(H - 26, peelLineY + 26);
          ctx.fillStyle = '#0d9488';
          ctx.beginPath();
          ctx.roundRect(W / 2 - 64, pillY - 13, 128, 26, 13);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('⬆️ ลากขึ้นช้าๆ เพื่อลอก', W / 2, pillY + 4);
          ctx.restore();
        }
      }

      // 4. STAGE 3: PHOTOREALISTIC MACRO SQUEEZE-TO-POP PIMPLES
      if (st === 2) {
        // Advance active squeezing smoothly at 60fps
        if (g.activePimpleId) {
          const pm = g.pimples.find((p) => p.id === g.activePimpleId && !p.popped);
          if (pm) {
            pm.squeeze = Math.min(1, pm.squeeze + 0.028);
            const now = Date.now();
            if (!mutedRef.current && now - lastSoundRef.current > 120) {
              sfxRef.current.playSqueeze(pm.squeeze);
              lastSoundRef.current = now;
            }
            if (pm.squeeze >= 1) {
              pm.popped = true;
              g.activePimpleId = null;
              if (!mutedRef.current) sfxRef.current.playPop();
              if (navigator.vibrate) navigator.vibrate(40);
              setScore((s) => s + 100);
              // Launch glossy extruded sebum plug flying out!
              g.flyingPlugs.push({
                x: pm.x,
                y: pm.y - 14,
                vx: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.6),
                vy: -4.8 - Math.random() * 2,
                life: 1,
              });
              for (let k = 0; k < 6; k++) {
                g.sparkles.push({
                  x: pm.x + (Math.random() * 28 - 14),
                  y: pm.y + (Math.random() * 28 - 14),
                  life: 1,
                });
              }
              const cleared = g.pimples.filter((x) => x.popped).length;
              setProgressPct(Math.round((cleared / g.pimples.length) * 100));
              if (cleared === g.pimples.length) {
                if (!mutedRef.current) sfxRef.current.playChime();
                setScore((s) => s + 250);
                setTimeout(() => {
                  setStageIdx(3);
                  setProgressPct(0);
                }, 650);
              }
            }
          }
        }

        // Draw each realistic 3D macro pimple
        g.pimples.forEach((pm) => {
          if (pm.popped) {
            pm.calm = Math.min(1, pm.calm + 0.025);
            // Calming down into smooth clean pore
            const redFade = 1 - pm.calm;
            if (redFade > 0.05) {
              const cg = ctx.createRadialGradient(pm.x, pm.y, 1, pm.x, pm.y, pm.r * 0.9);
              cg.addColorStop(0, `rgba(244,63,94,${0.28 * redFade})`);
              cg.addColorStop(1, 'rgba(244,63,94,0)');
              ctx.fillStyle = cg;
              ctx.beginPath();
              ctx.arc(pm.x, pm.y, pm.r * 0.9, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, 2, 0, Math.PI * 2);
            ctx.fill();
            return;
          }

          const sq = pm.squeeze;
          // Skin inflammation base (swells & reddens under squeeze pressure)
          const ig = ctx.createRadialGradient(pm.x, pm.y, 2, pm.x, pm.y, pm.r * (1.25 + sq * 0.2));
          ig.addColorStop(0, `rgba(225,29,72,${0.62 + sq * 0.25})`);
          ig.addColorStop(0.55, `rgba(244,63,94,${0.35 + sq * 0.2})`);
          ig.addColorStop(1, 'rgba(244,63,94,0)');
          ctx.fillStyle = ig;
          ctx.beginPath();
          ctx.arc(pm.x, pm.y, pm.r * (1.25 + sq * 0.2), 0, Math.PI * 2);
          ctx.fill();

          // 3D Raised Skin Dome
          const dg = ctx.createRadialGradient(pm.x - 4, pm.y - 5, 2, pm.x, pm.y, pm.r * 0.72);
          dg.addColorStop(0, '#fda4af');
          dg.addColorStop(0.55, '#e11d48');
          dg.addColorStop(1, '#9f1239');
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.arc(pm.x, pm.y, pm.r * (0.72 - sq * 0.14), 0, Math.PI * 2);
          ctx.fill();

          // Glossy Sebum Filament / Whitehead Core extruding UPWARD as you hold!
          const extrudeH = 5 + sq * 22;
          const coreW = 4.5 + sq * 2.2;
          const coreG = ctx.createLinearGradient(pm.x - coreW, pm.y, pm.x + coreW, pm.y);
          coreG.addColorStop(0, '#fef08a');
          coreG.addColorStop(0.45, '#fffbeb');
          coreG.addColorStop(1, '#eab308');
          ctx.fillStyle = coreG;
          ctx.beginPath();
          ctx.ellipse(pm.x, pm.y - extrudeH * 0.55, coreW, extrudeH * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();

          // Specular wet sheen on dome
          ctx.fillStyle = 'rgba(255,255,255,0.75)';
          ctx.beginPath();
          ctx.ellipse(pm.x - 2.5, pm.y - extrudeH * 0.7, 1.8, 3.2, -0.3, 0, Math.PI * 2);
          ctx.fill();

          // Metallic Stainless-Steel Comedone Extractor Ring & Handle when squeezing!
          if (sq > 0) {
            ctx.save();
            // Cast shadow on skin
            ctx.strokeStyle = 'rgba(15,23,42,0.35)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(pm.x + 2, pm.y + 3, pm.r * 0.78, 0, Math.PI * 2);
            ctx.stroke();

            // Chrome ring
            const mg = ctx.createLinearGradient(pm.x - 20, pm.y - 20, pm.x + 20, pm.y + 20);
            mg.addColorStop(0, '#f8fafc');
            mg.addColorStop(0.5, '#94a3b8');
            mg.addColorStop(1, '#475569');
            ctx.strokeStyle = mg;
            ctx.lineWidth = 3.6;
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, pm.r * 0.78, 0, Math.PI * 2);
            ctx.stroke();

            // Handle shaft
            ctx.beginPath();
            ctx.moveTo(pm.x + pm.r * 0.6, pm.y + pm.r * 0.5);
            ctx.lineTo(pm.x + 56, pm.y + 44);
            ctx.lineWidth = 6;
            ctx.lineCap = 'round';
            ctx.stroke();

            // Pressure progress arc
            ctx.strokeStyle = '#fb7185';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, pm.r + 6, -Math.PI / 2, -Math.PI / 2 + sq * Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          } else {
            // Subtle target pulse ring
            ctx.strokeStyle = 'rgba(255,255,255,0.75)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(pm.x, pm.y, pm.r + 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        });

        // Popped sebum plugs flying with gravity!
        for (let i = g.flyingPlugs.length - 1; i >= 0; i--) {
          const fp = g.flyingPlugs[i];
          fp.x += fp.vx;
          fp.y += fp.vy;
          fp.vy += 0.28;
          fp.life -= 0.025;
          if (fp.life <= 0) {
            g.flyingPlugs.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = fp.life;
          ctx.fillStyle = '#fef08a';
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(fp.x, fp.y, 4.5, 8.5, fp.vx * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e11d48';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('POP!', fp.x, fp.y - 12);
          ctx.restore();
        }
      }

      // 5. STAGE 4: GLASS-SKIN SERUM DROPLETS
      if (st === 3) {
        g.serums.forEach((s) => {
          if (s.absorbed) {
            // Wet glossy glass-skin specular sheen
            const sg = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 28);
            sg.addColorStop(0, 'rgba(255,255,255,0.52)');
            sg.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.arc(s.x, s.y, 28, 0, Math.PI * 2);
            ctx.fill();
            return;
          }
          // 3D glossy golden-pearl serum drop
          const dg = ctx.createRadialGradient(s.x - 4, s.y - 5, 1, s.x, s.y, 13);
          dg.addColorStop(0, '#ffffff');
          dg.addColorStop(0.45, '#f5d0fe');
          dg.addColorStop(1, '#c084fc');
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.arc(s.x, s.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.arc(s.x - 4, s.y - 4, 3, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // 6. Sparkle particles
      for (let i = g.sparkles.length - 1; i >= 0; i--) {
        const sp = g.sparkles[i];
        sp.y -= 0.7;
        sp.life -= 0.03;
        if (sp.life <= 0) {
          g.sparkles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✨', sp.x, sp.y);
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  if (!isOpen) return null;

  const getCanvasPoint = (clientX, clientY) => {
    const c = canvasRef.current;
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * W,
      y: ((clientY - r.top) / r.height) * H,
    };
  };

  const handleInteraction = (x, y) => {
    const g = gameRef.current;
    const st = stageRef.current;
    const now = Date.now();

    if (st === 0) {
      // Spawn soap foam & dissolve oil patches
      g.foamBubbles.push({ x: x + (Math.random() * 14 - 7), y: y + (Math.random() * 14 - 7), r: 6 + Math.random() * 9, life: 1 });
      let changed = false;
      g.oils.forEach((o) => {
        if (o.alpha > 0 && Math.hypot(o.x - x, o.y - y) < o.r + 16) {
          o.alpha = Math.max(0, o.alpha - 0.14);
          changed = true;
        }
      });
      if (changed) {
        if (!mutedRef.current && now - lastSoundRef.current > 95) {
          sfxRef.current.playFoam();
          lastSoundRef.current = now;
        }
        const cleaned = g.oils.reduce((acc, o) => acc + (1 - o.alpha), 0) / g.oils.length;
        const pct = Math.min(100, Math.round(cleaned * 100));
        setProgressPct(pct);
        if (pct >= 96) {
          if (!mutedRef.current) sfxRef.current.playChime();
          setScore((s) => s + 200);
          setStageIdx(1);
          setProgressPct(0);
        }
      }
    } else if (st === 1 && g.stripApplied) {
      // Drag upward from y=292 to y=88 to peel the charcoal nose strip!
      const raw = ((292 - y) / (292 - 88)) * 100;
      const nextPct = Math.max(g.peelPct, Math.min(100, raw));
      if (nextPct > g.peelPct) {
        g.peelPct = nextPct;
        const rounded = Math.round(nextPct);
        setProgressPct(rounded);
        const peelLineY = 292 - (nextPct / 100) * (292 - 92 + 14);
        const peeledCnt = g.blackheads.filter((b) => b.y >= peelLineY).length;
        setPeeledCountUI(peeledCnt);

        if (nextPct - lastPeelSoundRef.current >= 7) {
          lastPeelSoundRef.current = nextPct;
          if (!mutedRef.current) sfxRef.current.playPeelCrack();
          if (navigator.vibrate) navigator.vibrate(14);
          setScore((s) => s + 18);
        }
        if (nextPct >= 99) {
          g.peelPct = 100;
          setProgressPct(100);
          if (!mutedRef.current) sfxRef.current.playChime();
          setScore((s) => s + 350);
          if (showToast) showToast('🩹 ลอกสิวเสี้ยนหลุดหมด 36 ตอ! จมูกเนียนใสมาก ✨', 'success');
          setTimeout(() => {
            setStageIdx(2);
            setProgressPct(0);
          }, 700);
        }
      }
    } else if (st === 3) {
      let absorbedAny = false;
      g.serums.forEach((s) => {
        if (!s.absorbed && Math.hypot(s.x - x, s.y - y) < 30) {
          s.absorbed = true;
          absorbedAny = true;
          g.sparkles.push({ x: s.x, y: s.y, life: 1 });
        }
      });
      if (absorbedAny) {
        if (!mutedRef.current) sfxRef.current.playFoam();
        setScore((s) => s + 45);
        const doneCnt = g.serums.filter((s) => s.absorbed).length;
        const pct = Math.round((doneCnt / g.serums.length) * 100);
        setProgressPct(pct);
        if (doneCnt === g.serums.length) {
          if (!mutedRef.current) sfxRef.current.playChime();
          const secs = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
          setElapsedSec(secs);
          const bonus = Math.max(60, 500 - secs * 6);
          setScore((prev) => {
            const total = prev + 400 + bonus;
            if (total > bestScore) {
              setBestScore(total);
              try {
                window.localStorage.setItem('iris_spa_game_best_v2', String(total));
              } catch {}
            }
            return total;
          });
          setStageIdx(4);
          if (showToast) showToast('✨ เสร็จครบ 4 ขั้นตอน! ผิว Glass Skin ฉ่ำโกลว์ 100%', 'success');
        }
      }
    }
  };

  const onPointerDown = (e) => {
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;
    const g = gameRef.current;
    const st = stageRef.current;
    g.dragging = true;
    g.pointer = pt;

    if (st === 1 && !g.stripApplied) {
      g.stripApplied = true;
      setStripReadyUI(true);
      if (!mutedRef.current) sfxRef.current.playFoam();
      return;
    }

    if (st === 2) {
      // Find pimple under pointer to start holding/squeezing!
      const hit = g.pimples.find((p) => !p.popped && Math.hypot(p.x - pt.x, p.y - pt.y) < p.r + 16);
      if (hit) {
        g.activePimpleId = hit.id;
      }
      return;
    }

    handleInteraction(pt.x, pt.y);
  };

  const onPointerMove = (e) => {
    const g = gameRef.current;
    if (!g.dragging) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;
    g.pointer = pt;
    if (stageRef.current !== 2) {
      handleInteraction(pt.x, pt.y);
    }
  };

  const onPointerUp = () => {
    const g = gameRef.current;
    g.dragging = false;
    g.pointer = null;
    if (g.activePimpleId) {
      // Slightly relax if released early
      g.activePimpleId = null;
    }
  };

  const currentStage = STAGES[stageIdx] || null;
  const isCompleted = stageIdx === 4;

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[94vh] bg-gradient-to-b from-[#fff1f6] via-[#fff9fb] to-[#eefdf8] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-pink-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 px-5 pt-4 pb-3.5 text-white shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-pink-100 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> IRIS Macro ASMR Skin Spa
              </div>
              <h2 className="text-lg font-black leading-tight">ซูมลอกสิวเสี้ยน &amp; กดสิวสมจริง</h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button
                type="button"
                onClick={resetGame}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center active:scale-95"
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
                  {idx < stageIdx ? '✓' : st.icon}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Step Hint & Progress */}
        {!isCompleted && currentStage && (
          <div className="px-4 py-2.5 bg-white/95 border-b border-pink-100 shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-slate-800 mb-1">
              <span className="flex items-center gap-1.5">
                <span className="text-base">{currentStage.icon}</span>
                <span>
                  ขั้นที่ {currentStage.step}/4: {currentStage.title}
                </span>
              </span>
              <span className="text-pink-600">{progressPct}%</span>
            </div>
            <p className="text-[11px] text-slate-500 mb-1.5">
              {stageIdx === 1 && !stripReadyUI
                ? 'แตะที่จมูกเพื่อแปะแผ่นลอกสิวเสี้ยนชาร์โคลลงบนรูขุมขน!'
                : stageIdx === 1 && stripReadyUI
                ? `ลากนิ้วดึงขึ้นช้าๆ! ลอกสิวเสี้ยนหลุดแล้ว ${peeledCountUI}/36 ตอ`
                : currentStage.hint}
            </p>
            <div className="w-full h-2 rounded-full bg-pink-100 overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${currentStage.accent} transition-all duration-100`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Macro Skin Canvas */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[330px] aspect-[340/400] rounded-[30px] overflow-hidden shadow-xl border-2 border-pink-200 bg-[#e8bda3] touch-none select-none">
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
              className="w-full h-full block cursor-pointer"
            />
            {!isCompleted && (
              <div className="absolute top-2.5 left-2.5 bg-black/45 backdrop-blur-xs text-white text-[10px] font-black px-2.5 py-1 rounded-full pointer-events-none">
                🔬 Macro Skin View 60fps
              </div>
            )}
          </div>

          {isCompleted && (
            <div className="w-full mt-4 bg-white rounded-3xl p-4 shadow-md border border-pink-200 text-center space-y-3 animate-in zoom-in-95">
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-[11px] font-black px-3 py-1 rounded-full">
                <CheckCircle2 size={13} /> ผิว Glass Skin ฉ่ำโกลว์ 100% ({elapsedSec} วินาที)
              </div>
              <h3 className="text-base font-black text-slate-800">
                🎉 ยอดเยี่ยม! ได้คะแนน {score.toLocaleString()} แต้ม
              </h3>
              <p className="text-xs text-slate-500">
                อยากเคลียร์สิวเสี้ยน กดสิวแบบไม่ช้ำ และเติมผิวฉ่ำโกลว์ของจริง แวะมาให้ทีมผู้เชี่ยวชาญที่ศูนย์ความงามไอริส เกาะสมุย ดูแลนะคะ 💖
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
