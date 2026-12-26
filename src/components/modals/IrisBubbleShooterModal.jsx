import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  Sparkles,
  RefreshCw,
} from 'lucide-react';

// 5 Vibrant Pastel-Glossy Bubble Colors
const BUBBLE_COLORS = [
  { id: 0, main: '#f43f5e', light: '#fda4af', dark: '#9f1239', glow: 'rgba(244,63,94,0.4)' }, // Rose Pink
  { id: 1, main: '#0ea5e9', light: '#7dd3fc', dark: '#0369a1', glow: 'rgba(14,165,233,0.4)' }, // Sky Blue
  { id: 2, main: '#10b981', light: '#6ee7b7', dark: '#047857', glow: 'rgba(16,185,129,0.4)' }, // Mint Emerald
  { id: 3, main: '#f59e0b', light: '#fde047', dark: '#b45309', glow: 'rgba(245,158,11,0.4)' }, // Sunny Gold
  { id: 4, main: '#a855f7', light: '#d8b4fe', dark: '#6b21a8', glow: 'rgba(168,85,247,0.4)' }, // Lavender Purple
];

const CANVAS_W = 340;
const CANVAS_H = 470;
const COLS = 9;
const R = 18;
const ROW_H = R * 1.74;
const TOP_OFFSET = 24;
const SHOOTER_X = CANVAS_W / 2;
const SHOOTER_Y = CANVAS_H - 36;
const DANGER_Y = CANVAS_H - 78;

function createBubbleAudio() {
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
    playShoot() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    },
    playPop(combo = 1) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const base = 440 + Math.min(combo, 6) * 85;
      [0, 1, 2].forEach((i) => {
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(base + i * 110, now + i * 0.04);
        g.gain.setValueAtTime(0.16, now + i * 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.14);
        osc.connect(g);
        g.connect(c.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.16);
      });
    },
    playSnap() {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.05);
      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    },
  };
}

function cellToXY(row, col, parityOffset = 0) {
  const isOdd = (row + parityOffset) % 2 === 1;
  const x = R + 8 + col * (R * 2) + (isOdd ? R : 0);
  const y = TOP_OFFSET + row * ROW_H;
  return { x, y };
}

function maxColsForRow(row, parityOffset = 0) {
  return (row + parityOffset) % 2 === 1 ? COLS - 1 : COLS;
}

function getNeighbors(row, col, parityOffset = 0) {
  const isOdd = (row + parityOffset) % 2 === 1;
  const deltas = isOdd
    ? [
        [0, -1], [0, 1],
        [-1, 0], [-1, 1],
        [1, 0], [1, 1],
      ]
    : [
        [0, -1], [0, 1],
        [-1, -1], [-1, 0],
        [1, -1], [1, 0],
      ];
  return deltas
    .map(([dr, dc]) => [row + dr, col + dc])
    .filter(([nr, nc]) => nr >= 0 && nc >= 0 && nc < maxColsForRow(nr, parityOffset));
}

function randomColorIndex(grid) {
  const present = new Set();
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < (grid[r]?.length || 0); c++) {
      if (grid[r][c] !== null && grid[r][c] !== undefined) present.add(grid[r][c]);
    }
  }
  const pool = present.size > 0 ? Array.from(present) : [0, 1, 2, 3, 4];
  return pool[Math.floor(Math.random() * pool.length)];
}

function createInitialGrid() {
  const grid = [];
  for (let r = 0; r < 5; r++) {
    const len = maxColsForRow(r, 0);
    const row = [];
    for (let c = 0; c < len; c++) {
      row.push(Math.floor(Math.random() * BUBBLE_COLORS.length));
    }
    grid.push(row);
  }
  return grid;
}

function drawGlossyBubble(ctx, x, y, colorIdx, radius = R - 0.8) {
  const c = BUBBLE_COLORS[colorIdx] || BUBBLE_COLORS[0];
  const g = ctx.createRadialGradient(x - radius * 0.32, y - radius * 0.35, radius * 0.12, x, y, radius);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, c.light);
  g.addColorStop(0.68, c.main);
  g.addColorStop(1, c.dark);

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Glass specular highlight arc
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.3, y - radius * 0.35, radius * 0.28, radius * 0.15, -0.6, 0, Math.PI * 2);
  ctx.fill();
}

export default function IrisBubbleShooterModal({ isOpen, onClose, showToast }) {
  const sfxRef = useRef(null);
  if (!sfxRef.current) sfxRef.current = createBubbleAudio();

  const canvasRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => {
    try {
      return Number(window.localStorage.getItem('iris_bubble_best_v1') || 0);
    } catch {
      return 0;
    }
  });
  const [comboUI, setComboUI] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [shotsLeftToDrop, setShotsLeftToDrop] = useState(6);

  const mutedRef = useRef(false);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const stateRef = useRef(null);

  const initGame = useCallback(() => {
    const grid = createInitialGrid();
    stateRef.current = {
      grid,
      parityOffset: 0,
      currentColor: randomColorIndex(grid),
      nextColor: randomColorIndex(grid),
      aimAngle: -Math.PI / 2,
      bullet: null, // { x, y, vx, vy, color }
      falling: [], // detached bubbles falling with gravity
      particles: [],
      floatingTexts: [],
      shotsSincePop: 0,
      combo: 0,
      score: 0,
      over: false,
      aiming: false,
    };
    setScore(0);
    setComboUI(0);
    setGameOver(false);
    setShotsLeftToDrop(6);
  }, []);

  useEffect(() => {
    if (isOpen) initGame();
  }, [isOpen, initGame]);

  const swapBubble = () => {
    const st = stateRef.current;
    if (!st || st.bullet || st.over) return;
    const tmp = st.currentColor;
    st.currentColor = st.nextColor;
    st.nextColor = tmp;
    if (!mutedRef.current) sfxRef.current.playSnap();
  };

  // Main 60 FPS Game Loop
  useEffect(() => {
    if (!isOpen) return;
    let rafId = null;

    const addScore = (pts, textX, textY, label) => {
      const st = stateRef.current;
      st.score += pts;
      setScore(st.score);
      setBestScore((prev) => {
        const nb = Math.max(prev, st.score);
        try { window.localStorage.setItem('iris_bubble_best_v1', String(nb)); } catch {}
        return nb;
      });
      if (label) {
        st.floatingTexts.push({ x: textX, y: textY, text: label, life: 1 });
      }
    };

    const spawnPopParticles = (x, y, colorIdx) => {
      const st = stateRef.current;
      const c = BUBBLE_COLORS[colorIdx] || BUBBLE_COLORS[0];
      for (let i = 0; i < 7; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.4 + Math.random() * 2.8;
        st.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2.5 + Math.random() * 3,
          color: i % 2 === 0 ? c.light : c.main,
          life: 1,
        });
      }
    };

    const checkGameOver = (st) => {
      for (let r = 0; r < st.grid.length; r++) {
        for (let c = 0; c < (st.grid[r]?.length || 0); c++) {
          if (st.grid[r][c] !== null && st.grid[r][c] !== undefined) {
            const { y } = cellToXY(r, c, st.parityOffset);
            if (y + R >= DANGER_Y) {
              st.over = true;
              setGameOver(true);
              return true;
            }
          }
        }
      }
      return false;
    };

    const snapBullet = (st) => {
      const b = st.bullet;
      st.bullet = null;
      if (!b) return;

      // Find nearest empty hex grid cell
      let bestR = 0;
      let bestC = 0;
      let bestDist = Infinity;
      const maxSearchRows = Math.max(st.grid.length + 2, 14);
      for (let r = 0; r < maxSearchRows; r++) {
        const cols = maxColsForRow(r, st.parityOffset);
        for (let c = 0; c < cols; c++) {
          if (st.grid[r]?.[c] !== null && st.grid[r]?.[c] !== undefined) continue;
          const pos = cellToXY(r, c, st.parityOffset);
          const d = Math.hypot(pos.x - b.x, pos.y - b.y);
          if (d < bestDist) {
            bestDist = d;
            bestR = r;
            bestC = c;
          }
        }
      }

      while (st.grid.length <= bestR) {
        st.grid.push(Array(maxColsForRow(st.grid.length, st.parityOffset)).fill(null));
      }
      st.grid[bestR][bestC] = b.color;

      // BFS to find connected same-color cluster
      const visited = new Set([`${bestR},${bestC}`]);
      const queue = [[bestR, bestC]];
      const cluster = [[bestR, bestC]];
      while (queue.length > 0) {
        const [cr, cc] = queue.shift();
        for (const [nr, nc] of getNeighbors(cr, cc, st.parityOffset)) {
          const key = `${nr},${nc}`;
          if (visited.has(key)) continue;
          if (st.grid[nr]?.[nc] === b.color) {
            visited.add(key);
            queue.push([nr, nc]);
            cluster.push([nr, nc]);
          }
        }
      }

      if (cluster.length >= 3) {
        st.combo += 1;
        st.shotsSincePop = 0;
        setComboUI(st.combo);
        setShotsLeftToDrop(6);
        if (!mutedRef.current) sfxRef.current.playPop(st.combo);
        if (navigator.vibrate) navigator.vibrate(25);

        let cx = 0;
        let cy = 0;
        cluster.forEach(([r, c]) => {
          const pos = cellToXY(r, c, st.parityOffset);
          cx += pos.x;
          cy += pos.y;
          spawnPopParticles(pos.x, pos.y, st.grid[r][c]);
          st.grid[r][c] = null;
        });
        cx /= cluster.length;
        cy /= cluster.length;

        // Find floating bubbles not connected to top row (row 0)
        const anchored = new Set();
        const aq = [];
        for (let c = 0; c < (st.grid[0]?.length || 0); c++) {
          if (st.grid[0][c] !== null && st.grid[0][c] !== undefined) {
            anchored.add(`0,${c}`);
            aq.push([0, c]);
          }
        }
        while (aq.length > 0) {
          const [cr, cc] = aq.shift();
          for (const [nr, nc] of getNeighbors(cr, cc, st.parityOffset)) {
            const k = `${nr},${nc}`;
            if (anchored.has(k)) continue;
            if (st.grid[nr]?.[nc] !== null && st.grid[nr]?.[nc] !== undefined) {
              anchored.add(k);
              aq.push([nr, nc]);
            }
          }
        }

        let droppedCount = 0;
        for (let r = 0; r < st.grid.length; r++) {
          for (let c = 0; c < (st.grid[r]?.length || 0); c++) {
            if (st.grid[r][c] !== null && st.grid[r][c] !== undefined && !anchored.has(`${r},${c}`)) {
              const pos = cellToXY(r, c, st.parityOffset);
              st.falling.push({
                x: pos.x,
                y: pos.y,
                vx: (Math.random() - 0.5) * 2.2,
                vy: -2.2 - Math.random() * 1.5,
                color: st.grid[r][c],
              });
              st.grid[r][c] = null;
              droppedCount++;
            }
          }
        }

        const earned = (cluster.length * 20 + droppedCount * 40) * Math.min(st.combo, 5);
        addScore(earned, cx, cy, st.combo > 1 ? `+${earned} COMBO x${st.combo}!` : `+${earned}`);

        // Check board cleared -> spawn fresh celebratory wave!
        const hasAny = st.grid.some((row) => row.some((v) => v !== null && v !== undefined));
        if (!hasAny) {
          addScore(500, CANVAS_W / 2, CANVAS_H / 2 - 40, '🎉 CLEAR +500!');
          if (showToast) showToast('🎉 เคลียร์ลูกโป่งหมดด่าน! +500 แต้ม ขึ้นด่านต่อไป!', 'success');
          st.grid = createInitialGrid();
          st.parityOffset = 0;
        }
      } else {
        st.combo = 0;
        setComboUI(0);
        if (!mutedRef.current) sfxRef.current.playSnap();
        st.shotsSincePop += 1;
        const left = 6 - st.shotsSincePop;
        setShotsLeftToDrop(left > 0 ? left : 6);
        if (st.shotsSincePop >= 6) {
          st.shotsSincePop = 0;
          st.parityOffset = (st.parityOffset + 1) % 2;
          const newRowLen = maxColsForRow(0, st.parityOffset);
          const newRow = Array.from({ length: newRowLen }, () => Math.floor(Math.random() * BUBBLE_COLORS.length));
          st.grid.unshift(newRow);
        }
      }

      st.currentColor = st.nextColor;
      st.nextColor = randomColorIndex(st.grid);
      checkGameOver(st);
    };

    const tick = () => {
      const canvas = canvasRef.current;
      const st = stateRef.current;
      if (!canvas || !st) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const ctx = canvas.getContext('2d');

      // Soft pastel twilight sky background
      const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
      bg.addColorStop(0, '#fdf2f8');
      bg.addColorStop(0.55, '#f5f3ff');
      bg.addColorStop(1, '#ecfeff');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Danger line
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(244,63,94,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(10, DANGER_Y);
      ctx.lineTo(CANVAS_W - 10, DANGER_Y);
      ctx.stroke();
      ctx.restore();

      // Update active bullet with wall bounces + collision
      if (st.bullet && !st.over) {
        const b = st.bullet;
        const steps = 3;
        let collided = false;
        for (let s = 0; s < steps; s++) {
          b.x += b.vx / steps;
          b.y += b.vy / steps;
          if (b.x <= R + 4) {
            b.x = R + 4;
            b.vx = Math.abs(b.vx);
          } else if (b.x >= CANVAS_W - R - 4) {
            b.x = CANVAS_W - R - 4;
            b.vx = -Math.abs(b.vx);
          }
          if (b.y <= TOP_OFFSET) {
            collided = true;
            break;
          }
          // Check collision with any grid bubble
          for (let r = 0; r < st.grid.length && !collided; r++) {
            for (let c = 0; c < (st.grid[r]?.length || 0); c++) {
              if (st.grid[r][c] === null || st.grid[r][c] === undefined) continue;
              const pos = cellToXY(r, c, st.parityOffset);
              if (Math.hypot(pos.x - b.x, pos.y - b.y) <= R * 1.86) {
                collided = true;
                break;
              }
            }
          }
          if (collided) break;
        }
        if (collided) snapBullet(st);
      }

      // Draw grid bubbles
      for (let r = 0; r < st.grid.length; r++) {
        for (let c = 0; c < (st.grid[r]?.length || 0); c++) {
          const colIdx = st.grid[r][c];
          if (colIdx === null || colIdx === undefined) continue;
          const pos = cellToXY(r, c, st.parityOffset);
          drawGlossyBubble(ctx, pos.x, pos.y, colIdx);
        }
      }

      // Dotted Laser Aim Line (with bank-shot reflection!)
      if (!st.bullet && !st.over) {
        ctx.save();
        let ax = SHOOTER_X;
        let ay = SHOOTER_Y;
        let dx = Math.cos(st.aimAngle);
        let dy = Math.sin(st.aimAngle);
        const col = BUBBLE_COLORS[st.currentColor];
        ctx.fillStyle = col.main;
        for (let i = 1; i <= 24; i++) {
          ax += dx * 13;
          ay += dy * 13;
          if (ax < R + 4) {
            ax = R + 4 + (R + 4 - ax);
            dx = -dx;
          } else if (ax > CANVAS_W - R - 4) {
            ax = CANVAS_W - R - 4 - (ax - (CANVAS_W - R - 4));
            dx = -dx;
          }
          if (ay < TOP_OFFSET) break;
          ctx.globalAlpha = Math.max(0.15, 0.8 - i * 0.025);
          ctx.beginPath();
          ctx.arc(ax, ay, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw flying bullet
      if (st.bullet) {
        drawGlossyBubble(ctx, st.bullet.x, st.bullet.y, st.bullet.color);
      }

      // Draw shooter cannon base + current & next bubble
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(SHOOTER_X, SHOOTER_Y, R + 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f9a8d4';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (!st.bullet && !st.over) {
        drawGlossyBubble(ctx, SHOOTER_X, SHOOTER_Y, st.currentColor);
      }

      // Next bubble mini preview (bottom-left of shooter)
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ถัดไป', SHOOTER_X - 58, SHOOTER_Y + 24);
      drawGlossyBubble(ctx, SHOOTER_X - 58, SHOOTER_Y + 2, st.nextColor, 12);

      // Update & draw falling detached bubbles
      for (let i = st.falling.length - 1; i >= 0; i--) {
        const fb = st.falling[i];
        fb.x += fb.vx;
        fb.y += fb.vy;
        fb.vy += 0.35;
        drawGlossyBubble(ctx, fb.x, fb.y, fb.color);
        if (fb.y > CANVAS_H + 30) st.falling.splice(i, 1);
      }

      // Update & draw pop particles
      for (let i = st.particles.length - 1; i >= 0; i--) {
        const p = st.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.life -= 0.032;
        if (p.life <= 0) {
          st.particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating score texts
      for (let i = st.floatingTexts.length - 1; i >= 0; i--) {
        const ft = st.floatingTexts[i];
        ft.y -= 0.9;
        ft.life -= 0.022;
        if (ft.life <= 0) {
          st.floatingTexts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = ft.life;
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#be123c';
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, showToast]);

  if (!isOpen) return null;

  const updateAimFromEvent = (e) => {
    const canvas = canvasRef.current;
    const st = stateRef.current;
    if (!canvas || !st || st.over) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((e.clientY - rect.top) / rect.height) * CANVAS_H;
    let angle = Math.atan2(y - SHOOTER_Y, x - SHOOTER_X);
    // Clamp upward shooting angle between -168° and -12°
    if (angle > -0.22) angle = -0.22;
    if (angle < -Math.PI + 0.22) angle = -Math.PI + 0.22;
    st.aimAngle = angle;
  };

  const shootBubble = () => {
    const st = stateRef.current;
    if (!st || st.bullet || st.over) return;
    const speed = 13.5;
    st.bullet = {
      x: SHOOTER_X,
      y: SHOOTER_Y,
      vx: Math.cos(st.aimAngle) * speed,
      vy: Math.sin(st.aimAngle) * speed,
      color: st.currentColor,
    };
    if (!mutedRef.current) sfxRef.current.playShoot();
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[94vh] bg-gradient-to-b from-[#fff1f6] via-[#f5f3ff] to-[#ecfeff] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-pink-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-500 via-purple-500 to-sky-500 px-5 pt-4 pb-3 text-white shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-black text-pink-100 uppercase tracking-wider flex items-center gap-1">
                <Sparkles size={11} /> IRIS Arcade • 60 FPS
              </div>
              <h2 className="text-lg font-black leading-tight">🎈 เกมยิงลูกโป่งสี (Bubble Pop)</h2>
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
                onClick={initGame}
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
              <span className="bg-amber-300 text-amber-950 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Trophy size={10} /> สูงสุด {bestScore.toLocaleString()}
              </span>
            </div>
            {comboUI > 1 ? (
              <span className="bg-rose-400 text-white px-2.5 py-0.5 rounded-full animate-bounce">
                🔥 COMBO x{comboUI}
              </span>
            ) : (
              <span className="text-[10px] text-white/90">แถวใหม่ในอีก {shotsLeftToDrop} นัด</span>
            )}
          </div>
        </div>

        {/* Game Canvas */}
        <div className="flex-1 overflow-y-auto p-3.5 flex flex-col items-center justify-center">
          <div className="relative w-full max-w-[340px] aspect-[340/470] rounded-[26px] overflow-hidden shadow-lg border-2 border-purple-200 bg-white touch-none select-none">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={(e) => {
                if (stateRef.current) stateRef.current.aiming = true;
                updateAimFromEvent(e);
              }}
              onPointerMove={(e) => {
                if (stateRef.current?.aiming) updateAimFromEvent(e);
              }}
              onPointerUp={(e) => {
                if (stateRef.current?.aiming) {
                  updateAimFromEvent(e);
                  stateRef.current.aiming = false;
                  shootBubble();
                }
              }}
              className="w-full h-full block cursor-crosshair"
            />

            {/* Swap Color Floating Button */}
            {!gameOver && (
              <button
                type="button"
                onClick={swapBubble}
                className="absolute bottom-3 right-3 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-purple-700 border border-purple-200 shadow-sm text-[11px] font-black flex items-center gap-1 active:scale-95"
              >
                <RefreshCw size={12} /> สลับสี
              </button>
            )}

            {/* Game Over Overlay */}
            {gameOver && (
              <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-5 animate-in fade-in">
                <div className="bg-white rounded-3xl p-5 text-center space-y-3 w-full max-w-[260px] shadow-2xl">
                  <div className="text-4xl">🎈</div>
                  <h3 className="text-lg font-black text-slate-800">จบเกมแล้ว!</h3>
                  <p className="text-sm font-black text-purple-600">
                    คะแนนของคุณ: {score.toLocaleString()} แต้ม
                  </p>
                  <p className="text-[11px] text-slate-500">สถิติสูงสุด: {bestScore.toLocaleString()} แต้ม</p>
                  <button
                    type="button"
                    onClick={initGame}
                    className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-purple-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                  >
                    <RotateCcw size={14} /> เล่นใหม่อีกรอบ
                  </button>
                </div>
              </div>
            )}
          </div>
          <p className="text-[10px] text-slate-500 mt-2 text-center">
            ลากนิ้วเล็งทิศทาง (ชิ่งกำแพงได้!) แล้วปล่อยนิ้วเพื่อยิงลูกโป่งสีเดียวกัน 3 ลูกขึ้นไป 🎈
          </p>
        </div>
      </div>
    </div>
  );
}
