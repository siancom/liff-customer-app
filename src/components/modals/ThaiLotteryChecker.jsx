import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Ticket,
  Search,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Loader2,
  AlertCircle,
  Camera,
  ShieldCheck,
  ShieldAlert,
  Volume2,
  VolumeX,
  X,
  Tv,
  Radio,
} from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

// ==================== CASINO SLOT-MACHINE WEB AUDIO SFX ENGINE ====================
let _lottoAudioCtx = null;
let _noiseBuffer = null;

function getLottoAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_lottoAudioCtx) {
    _lottoAudioCtx = new Ctx();
  }
  if (_lottoAudioCtx.state === 'suspended') {
    _lottoAudioCtx.resume().catch(() => {});
  }
  return _lottoAudioCtx;
}

function getNoiseBuffer(ctx, durationSec = 0.6) {
  const neededLen = Math.floor(ctx.sampleRate * durationSec);
  if (_noiseBuffer && _noiseBuffer.sampleRate === ctx.sampleRate && _noiseBuffer.length >= neededLen) {
    return _noiseBuffer;
  }
  const buf = ctx.createBuffer(1, neededLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < neededLen; i++) data[i] = Math.random() * 2 - 1;
  _noiseBuffer = buf;
  return buf;
}

/** 🎆 Realistic Firework Rocket Launch Whistle -> Deep Sky BOOM -> Sparkle Crackles */
function playFireworkBurst(delaySec = 0, intensity = 1) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + delaySec;
    const noiseBuf = getNoiseBuffer(ctx, 0.7);

    // 1. Rocket launch "fwoooosh" whistle (0.00 -> 0.24s)
    const whooshSrc = ctx.createBufferSource();
    whooshSrc.buffer = noiseBuf;
    const whooshFilter = ctx.createBiquadFilter();
    whooshFilter.type = 'bandpass';
    whooshFilter.Q.setValueAtTime(5, now);
    whooshFilter.frequency.setValueAtTime(550, now);
    whooshFilter.frequency.exponentialRampToValueAtTime(2900, now + 0.22);
    const whooshGain = ctx.createGain();
    whooshGain.gain.setValueAtTime(0.001, now);
    whooshGain.gain.linearRampToValueAtTime(0.08 * intensity, now + 0.08);
    whooshGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    whooshSrc.connect(whooshFilter);
    whooshFilter.connect(whooshGain);
    whooshGain.connect(ctx.destination);
    whooshSrc.start(now);
    whooshSrc.stop(now + 0.25);

    // 2. Deep Sky Firework BOOM at +0.23s
    const boomAt = now + 0.23;
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(115, boomAt);
    subOsc.frequency.exponentialRampToValueAtTime(28, boomAt + 0.36);
    subGain.gain.setValueAtTime(0.32 * intensity, boomAt);
    subGain.gain.exponentialRampToValueAtTime(0.001, boomAt + 0.42);
    subOsc.connect(subGain);
    subGain.connect(ctx.destination);
    subOsc.start(boomAt);
    subOsc.stop(boomAt + 0.45);

    // Wide lowpass explosion blast noise
    const blastSrc = ctx.createBufferSource();
    blastSrc.buffer = noiseBuf;
    const blastFilter = ctx.createBiquadFilter();
    blastFilter.type = 'lowpass';
    blastFilter.frequency.setValueAtTime(1250, boomAt);
    blastFilter.frequency.exponentialRampToValueAtTime(140, boomAt + 0.48);
    const blastGain = ctx.createGain();
    blastGain.gain.setValueAtTime(0.28 * intensity, boomAt);
    blastGain.gain.exponentialRampToValueAtTime(0.001, boomAt + 0.52);
    blastSrc.connect(blastFilter);
    blastFilter.connect(blastGain);
    blastGain.connect(ctx.destination);
    blastSrc.start(boomAt);
    blastSrc.stop(boomAt + 0.55);

    // 3. Sparkling crackle pops ("เปรี๊ยะ-เปรี๊ยะ-แป๊ะ!") after burst
    const crackleCount = Math.round(10 * intensity);
    for (let i = 0; i < crackleCount; i++) {
      const ct = boomAt + 0.14 + Math.random() * 0.48;
      const cSrc = ctx.createBufferSource();
      cSrc.buffer = noiseBuf;
      const cFilter = ctx.createBiquadFilter();
      cFilter.type = 'highpass';
      cFilter.frequency.setValueAtTime(2400 + Math.random() * 2200, ct);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.065 * intensity, ct);
      cGain.gain.exponentialRampToValueAtTime(0.001, ct + 0.028);
      cSrc.connect(cFilter);
      cFilter.connect(cGain);
      cGain.connect(ctx.destination);
      cSrc.start(ct);
      cSrc.stop(ct + 0.032);
    }
  } catch {}
}

/** Mechanical slot reel ratchet click + rising suspense pulse */
function playSlotMechanicalTick(progress = 0) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // 1. Crisp mechanical ratchet click (filtered short noise)
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600 + progress * 1400, now);
    bp.Q.setValueAtTime(4.5, now);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.085, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.025);

    // 2. Subtle rising suspense synth blip
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    const freq = 260 + progress * 440;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.032);
    og.gain.setValueAtTime(0.045, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  } catch {}
}

/** Rising heartbeat suspense riser while reels are spinning */
function startSuspenseRiser(durationSec = 2.1) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx || ctx.state !== 'running') return () => {};
    const now = ctx.currentTime;

    // Rising tension sawtooth through lowpass sweep
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + durationSec);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + durationSec);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.055, now + durationSec * 0.88);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.05);

    // Accelerating dramatic bass drumroll thumps
    const thumpTimes = [];
    let t = 0.05;
    let step = 0.24;
    while (t < durationSec - 0.08) {
      thumpTimes.push(t);
      t += step;
      step = Math.max(0.085, step * 0.87);
    }
    thumpTimes.forEach((dt) => {
      const kOsc = ctx.createOscillator();
      const kGain = ctx.createGain();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(125, now + dt);
      kOsc.frequency.exponentialRampToValueAtTime(42, now + dt + 0.09);
      kGain.gain.setValueAtTime(0.11, now + dt);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + dt + 0.1);
      kOsc.connect(kGain);
      kGain.connect(ctx.destination);
      kOsc.start(now + dt);
      kOsc.stop(now + dt + 0.11);
    });

    return () => {
      try {
        gain.gain.cancelScheduledValues(ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        osc.stop(ctx.currentTime + 0.02);
      } catch {}
    };
  } catch {
    return () => {};
  }
}

/** Heavy physical reel SLAM + ascending bright casino chime */
function playReelSlamLock(reelIndex = 0) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // 1. Heavy mechanical stop thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(160, now);
    thud.frequency.exponentialRampToValueAtTime(48, now + 0.075);
    thudGain.gain.setValueAtTime(0.18, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.09);

    // 2. Ascending casino bell lock-in note (C5, D5, E5, G5, A5, C6)
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[reelIndex % scale.length];
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'triangle';
    bell.frequency.setValueAtTime(freq, now);
    bellGain.gain.setValueAtTime(0.14, now);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    bell.connect(bellGain);
    bellGain.connect(ctx.destination);
    bell.start(now);
    bell.stop(now + 0.24);
  } catch {}
}

/** 🎉 Natural Stadium Crowd Cheer & Applause Swell (clean, non-robotic) */
function playExcitedScreamCheer(winTier = 1) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + 0.04;
    const duration = winTier === 3 ? 4.0 : winTier === 2 ? 3.0 : 2.2;

    // Warm layered stadium crowd applause & cheering swell
    const noiseBuf = getNoiseBuffer(ctx, Math.min(4.2, duration));
    [
      { freq1: 1100, freq2: 1800, q: 0.9, vol: winTier === 3 ? 0.14 : 0.1 },
      { freq1: 2200, freq2: 3100, q: 1.4, vol: winTier === 3 ? 0.08 : 0.055 },
    ].forEach(({ freq1, freq2, q, vol }) => {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq1, now);
      filter.frequency.linearRampToValueAtTime(freq2, now + duration * 0.35);
      filter.frequency.linearRampToValueAtTime(freq1 * 0.9, now + duration);
      filter.Q.setValueAtTime(q, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.32);
      gain.gain.setValueAtTime(vol * 0.85, now + duration * 0.68);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + duration + 0.06);
    });
  } catch {}
}

/** 🗣️ Lifelike Emotional Thai Human Voice via Gemini 2.5 Flash TTS (with browser fallback) */
const LOTTERY_VOICE_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisLotteryVoice';
const _aiVoiceBlobCache = new Map();
let _currentVoiceAudio = null;

function stopCurrentVoiceAudio() {
  try {
    if (_currentVoiceAudio) {
      _currentVoiceAudio.pause();
      _currentVoiceAudio.currentTime = 0;
      _currentVoiceAudio = null;
    }
  } catch {}
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}

async function fetchLifelikeThaiVoiceUrl(text, mood = 'win') {
  const key = `${mood}:${text}`;
  if (_aiVoiceBlobCache.has(key)) return _aiVoiceBlobCache.get(key);
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 9000);
    const res = await fetch(LOTTERY_VOICE_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, mood }),
      signal: controller.signal,
    });
    clearTimeout(tid);
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.ok || !data?.audioBase64) return null;

    const binary = atob(data.audioBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
    const url = URL.createObjectURL(blob);
    _aiVoiceBlobCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

function playLifelikeVoiceFromPromise(urlPromise, fallbackText, { excited = false } = {}) {
  stopCurrentVoiceAudio();
  Promise.resolve(urlPromise).then((blobUrl) => {
    if (blobUrl) {
      try {
        const audio = new Audio(blobUrl);
        audio.volume = 1.0;
        _currentVoiceAudio = audio;
        audio.play().catch(() => {});
        return;
      } catch {}
    }
    // Fallback only if AI voice API was unavailable
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      const utter = new SpeechSynthesisUtterance(fallbackText);
      utter.lang = 'th-TH';
      utter.rate = excited ? 1.04 : 0.98;
      utter.pitch = excited ? 1.15 : 1.02;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const thaiVoice =
        voices.find((v) => /th/i.test(v.lang) && /kanya|premwadee|google|female/i.test(v.name)) ||
        voices.find((v) => /th/i.test(v.lang));
      if (thaiVoice) utter.voice = thaiVoice;
      window.speechSynthesis.speak(utter);
    } catch {}
  });
}

/** 🎰💥 MEGA SLOT-BREAK JACKPOT / WIN EXPLOSION (Tiered by Prize: 1=Normal, 2=Big, 3=Mega Jackpot) */
function playWinFanfare(winTier = 1) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const isJackpot = winTier >= 2;
    const isMega = winTier >= 3;
    const now = ctx.currentTime + 0.02;

    // Trigger excited scream & crowd cheer right alongside the fanfare!
    playExcitedScreamCheer(winTier);

    // 1. Classic Casino Bell / Siren Ring burst
    const bellRings = isMega ? 16 : isJackpot ? 11 : 6;
    for (let i = 0; i < bellRings; i++) {
      const t = i * 0.078;
      const b1 = ctx.createOscillator();
      const b2 = ctx.createOscillator();
      const bg = ctx.createGain();
      b1.type = 'square';
      b2.type = 'triangle';
      b1.frequency.setValueAtTime(isJackpot ? 1760 : 1318.5, now + t);
      b2.frequency.setValueAtTime(isJackpot ? 2349.3 : 1760, now + t);
      bg.gain.setValueAtTime(0.065, now + t);
      bg.gain.exponentialRampToValueAtTime(0.001, now + t + 0.07);
      b1.connect(bg);
      b2.connect(bg);
      bg.connect(ctx.destination);
      b1.start(now + t);
      b2.start(now + t);
      b1.stop(now + t + 0.075);
      b2.stop(now + t + 0.075);
    }

    // 2. Explosive Triumphant Brass/Organ Slot-Break Fanfare (with Encore for Big/Mega Wins)
    const fanfare = isJackpot
      ? [
          { f: 523.25, t: 0.02, d: 0.14, v: 0.2 },
          { f: 659.25, t: 0.13, d: 0.14, v: 0.2 },
          { f: 783.99, t: 0.24, d: 0.14, v: 0.21 },
          { f: 1046.5, t: 0.36, d: 0.34, v: 0.24 },
          { f: 783.99, t: 0.64, d: 0.12, v: 0.19 },
          { f: 1046.5, t: 0.76, d: 0.85, v: 0.25 },
          { f: 1318.5, t: 0.78, d: 0.85, v: 0.19 },
          { f: 1567.98, t: 0.82, d: 0.85, v: 0.17 },
          { f: 2093.0, t: 0.86, d: 0.85, v: 0.12 },
          ...(isMega
            ? [
                // Grand Encore Fanfare!
                { f: 587.33, t: 2.2, d: 0.14, v: 0.18 },
                { f: 739.99, t: 2.32, d: 0.14, v: 0.18 },
                { f: 880.0, t: 2.44, d: 0.14, v: 0.2 },
                { f: 1174.66, t: 2.58, d: 0.95, v: 0.24 },
                { f: 1479.98, t: 2.62, d: 0.95, v: 0.18 },
              ]
            : []),
        ]
      : [
          { f: 523.25, t: 0.02, d: 0.12, v: 0.18 },
          { f: 659.25, t: 0.13, d: 0.12, v: 0.18 },
          { f: 783.99, t: 0.24, d: 0.14, v: 0.19 },
          { f: 1046.5, t: 0.38, d: 0.55, v: 0.22 },
          { f: 1318.5, t: 0.42, d: 0.52, v: 0.15 },
          { f: 1567.98, t: 0.46, d: 0.48, v: 0.12 },
        ];

    fanfare.forEach(({ f, t, d, v }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(v, now + t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.03);
    });

    // 3. Cascading Metallic Gold Coins Pouring into Slot Tray (2x Extended!)
    const coinCount = isMega ? 48 : isJackpot ? 34 : 22;
    const coinStart = isJackpot ? 0.42 : 0.34;
    for (let i = 0; i < coinCount; i++) {
      const t = coinStart + i * (isMega ? 0.088 : 0.095) + Math.random() * 0.025;
      const baseF = 2400 + (i % 5) * 340 + Math.random() * 180;
      const c1 = ctx.createOscillator();
      const c2 = ctx.createOscillator();
      const cg = ctx.createGain();
      c1.type = 'sine';
      c2.type = 'triangle';
      c1.frequency.setValueAtTime(baseF, now + t);
      c1.frequency.exponentialRampToValueAtTime(baseF * 1.42, now + t + 0.055);
      c2.frequency.setValueAtTime(baseF * 2.1, now + t);
      cg.gain.setValueAtTime(0.082, now + t);
      cg.gain.exponentialRampToValueAtTime(0.001, now + t + 0.12);
      c1.connect(cg);
      c2.connect(cg);
      cg.connect(ctx.destination);
      c1.start(now + t);
      c2.start(now + t);
      c1.stop(now + t + 0.13);
      c2.stop(now + t + 0.13);
    }
  } catch {}
}

/** 😅 Playful Game-Show Miss Sound ("thud" + womp-womp-woooomp) */
function playMissSound() {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + 0.02;

    // Soft dramatic buzzer thud
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(150, now);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    tg.gain.setValueAtTime(0.18, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(tg);
    tg.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.17);

    // Classic descending trombone "womp-womp-woooomp"
    const steps = [
      { f1: 392.0, f2: 369.99, t: 0.08, d: 0.22, v: 0.15 },
      { f1: 369.99, f2: 349.23, t: 0.32, d: 0.22, v: 0.15 },
      { f1: 349.23, f2: 261.63, t: 0.56, d: 0.58, v: 0.17 },
    ];
    steps.forEach(({ f1, f2, t, d, v }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f1, now + t);
      osc.frequency.exponentialRampToValueAtTime(f2, now + t + d);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1050, now + t);
      filter.frequency.exponentialRampToValueAtTime(380, now + t + d);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(v, now + t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.03);
    });
  } catch {}
}

// ==================== FULL-SCREEN FIREWORKS + RIBBONS & CONFETTI CANVAS ====================
function LotteryCelebrationOverlay({ active, winTier = 1, soundEnabled, onBoomPulse, onDone }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const isBig = winTier >= 2;
    const isMega = winTier >= 3;
    let cancelled = false;
    let rafId = 0;
    const timers = [];

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const W = () => window.innerWidth;
    const H = () => window.innerHeight;

    const palette = [
      '#FF2E93', // hot pink
      '#FFD700', // bright gold
      '#00E5FF', // electric cyan
      '#FF6B00', // fiery orange
      '#A855F7', // vivid purple
      '#10B981', // emerald
      '#FFF3A1', // champagne sparkle
      '#F43F5E', // rose red
    ];

    const rockets = [];
    const sparks = [];
    const ribbons = [];
    const flashes = [];

    const spawnFireworkBurst = (x, y, colorA, colorB, count = 72) => {
      flashes.push({ x, y, r: 10, maxR: isMega ? 165 : 135, alpha: 0.58, color: colorA });
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        const speed = (2.4 + Math.random() * 6.6) * (isMega ? 1.25 : isBig ? 1.12 : 1.0);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? '#FFF9C4' : i % 2 === 0 ? colorA : colorB,
          size: 2 + Math.random() * 2.8,
          alpha: 1,
          decay: 0.0095 + Math.random() * 0.011,
          twinkle: Math.random() > 0.4,
          trail: [],
        });
      }
      onBoomPulse?.();
    };

    const launchRocket = (delayMs, targetXRatio, targetYRatio, intensity = 1) => {
      const tid = setTimeout(() => {
        if (cancelled) return;
        const startX = W() * (0.18 + Math.random() * 0.64);
        const startY = H() + 10;
        const tx = W() * targetXRatio;
        const ty = H() * targetYRatio;
        const colorA = palette[Math.floor(Math.random() * palette.length)];
        const colorB = palette[Math.floor(Math.random() * palette.length)];
        const travelFrames = 14 + Math.floor(Math.random() * 6);
        rockets.push({
          x: startX,
          y: startY,
          vx: (tx - startX) / travelFrames,
          vy: (ty - startY) / travelFrames,
          framesLeft: travelFrames,
          colorA,
          colorB,
          intensity,
          trail: [],
        });
        if (soundEnabled) {
          playFireworkBurst(0, intensity);
        }
      }, delayMs);
      timers.push(tid);
    };

    const spawnRibbonWave = (count) => {
      for (let i = 0; i < count; i++) {
        const fromSide = i < count * 0.45;
        const leftSide = i % 2 === 0;
        const isStreamer = i % 3 === 0;
        ribbons.push({
          x: fromSide ? (leftSide ? -10 : W() + 10) : Math.random() * W(),
          y: fromSide ? H() * (0.52 + Math.random() * 0.28) : -20 - Math.random() * H() * 0.65,
          vx: fromSide
            ? (leftSide ? 1 : -1) * (4.5 + Math.random() * 7.8)
            : (Math.random() - 0.5) * 2.6,
          vy: fromSide ? -(7.8 + Math.random() * 8.8) : 1.5 + Math.random() * 3.2,
          w: isStreamer ? 5 + Math.random() * 4 : 7 + Math.random() * 6,
          h: isStreamer ? 20 + Math.random() * 18 : 7 + Math.random() * 8,
          color: palette[i % palette.length],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 0.08 + Math.random() * 0.12,
          swayPhase: Math.random() * Math.PI * 2,
          isStreamer,
          alpha: 1,
        });
      }
    };

    // Tiered 2x Longer Firework Schedules!
    const launchSchedule = isMega
      ? [
          // Wave 1 (0–2.5s)
          [0, 0.22, 0.24, 1.15],
          [160, 0.78, 0.22, 1.15],
          [380, 0.5, 0.18, 1.3],
          [740, 0.28, 0.3, 1.05],
          [1020, 0.72, 0.28, 1.05],
          [1450, 0.42, 0.2, 1.2],
          [1800, 0.62, 0.24, 1.2],
          [2250, 0.2, 0.26, 1.1],
          // Wave 2 (2.7–6.5s)
          [2700, 0.8, 0.24, 1.15],
          [3150, 0.5, 0.17, 1.3],
          [3650, 0.3, 0.25, 1.1],
          [4100, 0.7, 0.25, 1.1],
          [4600, 0.45, 0.2, 1.2],
          [5100, 0.6, 0.22, 1.2],
          [5650, 0.25, 0.28, 1.1],
          [6200, 0.75, 0.26, 1.15],
          // Wave 3 (6.8–9.8s)
          [6800, 0.5, 0.18, 1.25],
          [7400, 0.32, 0.24, 1.15],
          [8000, 0.68, 0.24, 1.15],
          [8600, 0.5, 0.2, 1.25],
          // Grand Finale 5-rocket simultaneous barrage! (9.3–10.2s)
          [9300, 0.18, 0.26, 1.25],
          [9450, 0.35, 0.2, 1.25],
          [9600, 0.5, 0.16, 1.4],
          [9750, 0.65, 0.2, 1.25],
          [9900, 0.82, 0.26, 1.25],
        ]
      : isBig
        ? [
            [0, 0.25, 0.24, 1.1],
            [200, 0.75, 0.22, 1.1],
            [480, 0.5, 0.18, 1.25],
            [920, 0.22, 0.28, 1.05],
            [1300, 0.78, 0.26, 1.05],
            [1800, 0.42, 0.2, 1.15],
            [2300, 0.62, 0.24, 1.15],
            [2900, 0.28, 0.25, 1.1],
            [3500, 0.72, 0.23, 1.1],
            [4150, 0.5, 0.18, 1.25],
            [4850, 0.32, 0.26, 1.1],
            [5550, 0.68, 0.26, 1.1],
            [6300, 0.5, 0.2, 1.2],
            // Finale trio
            [7100, 0.26, 0.24, 1.2],
            [7300, 0.74, 0.24, 1.2],
            [7550, 0.5, 0.17, 1.3],
          ]
        : [
            [0, 0.3, 0.25, 1.0],
            [240, 0.72, 0.22, 1.0],
            [620, 0.5, 0.19, 1.15],
            [1150, 0.24, 0.28, 0.95],
            [1620, 0.76, 0.26, 0.95],
            [2250, 0.45, 0.2, 1.1],
            [2950, 0.65, 0.24, 1.05],
            [3700, 0.3, 0.25, 1.0],
            [4450, 0.7, 0.23, 1.05],
            [5250, 0.5, 0.18, 1.2],
          ];
    launchSchedule.forEach(([d, xr, yr, inten]) => launchRocket(d, xr, yr, inten));

    // Multiple Ribbon & Confetti Cannon Waves!
    spawnRibbonWave(isMega ? 150 : isBig ? 130 : 105);
    timers.push(setTimeout(() => { if (!cancelled) spawnRibbonWave(isMega ? 130 : isBig ? 110 : 95); }, 2800));
    if (isBig) {
      timers.push(setTimeout(() => { if (!cancelled) spawnRibbonWave(isMega ? 130 : 95); }, 5800));
    }
    if (isMega) {
      timers.push(setTimeout(() => { if (!cancelled) spawnRibbonWave(120); }, 8800));
    }

    const startTime = performance.now();
    const maxDurationMs = isMega ? 14200 : isBig ? 11400 : 9200;

    const frame = (now) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, W(), H());

      // 1. Radial firework light flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.r += (f.maxR - f.r) * 0.24;
        f.alpha *= 0.84;
        if (f.alpha < 0.015) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, `rgba(255,255,255,${f.alpha})`);
        grad.addColorStop(0.45, `${f.color}55`);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Rising Firework Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.fillStyle = `rgba(255, 226, 122, ${(t + 1) / r.trail.length})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0) {
          spawnFireworkBurst(r.x, r.y, r.colorA, r.colorB, Math.round(70 * r.intensity));
          rockets.splice(i, 1);
        }
      }

      // 3. Firework Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 5) s.trail.shift();
        s.vx *= 0.965;
        s.vy = s.vy * 0.965 + 0.085; // gravity
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= s.decay;
        if (s.alpha <= 0.02) {
          sparks.splice(i, 1);
          continue;
        }
        const flicker = s.twinkle && Math.random() > 0.65 ? 0.35 : 1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha * flicker);
        if (s.trail.length > 1) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.size * 0.7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t++) ctx.lineTo(s.trail[t].x, s.trail[t].y);
          ctx.stroke();
        }
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. 3D Fluttering Ribbons & Confetti Shower
      const fadeStart = maxDurationMs - 1100;
      for (let i = ribbons.length - 1; i >= 0; i--) {
        const p = ribbons[i];
        p.vx *= 0.985;
        p.vy = Math.min(4.2, p.vy + 0.14);
        p.swayPhase += 0.07;
        p.x += p.vx + Math.sin(p.swayPhase) * 1.1;
        p.y += p.vy;
        p.rot += p.vRot;
        p.tilt += p.vTilt;
        if (elapsed > fadeStart) {
          p.alpha = Math.max(0, 1 - (elapsed - fadeStart) / 1100);
        }
        if (p.y > H() + 40 || p.alpha <= 0.01) {
          ribbons.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const scaleY = Math.cos(p.tilt);
        ctx.scale(1, Math.abs(scaleY) < 0.18 ? 0.18 : scaleY);
        ctx.fillStyle = p.color;
        if (p.isStreamer) {
          // Wavy ribbon streamer
          ctx.beginPath();
          ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 3);
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      if (elapsed < maxDurationMs || rockets.length > 0 || sparks.length > 0 || ribbons.length > 0) {
        rafId = requestAnimationFrame(frame);
      } else {
        onDone?.();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      timers.forEach((t) => clearTimeout(t));
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, winTier]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[120] pointer-events-none w-full h-full"
    />
  );
}

// ==================== REAL VERTICAL-SCROLLING CASINO SLOT REELS ====================
const REEL_STRIP = Array.from({ length: 50 }, (_, i) => String(i % 10));

function SlotReel({
  digit,
  reelIndex,
  totalReels,
  spinKey,
  cellHeight,
  widthClass,
  textClass,
  durationMs,
  accent = 'purple',
  highlightMode = 'none', // 'none' | 'win' | 'nearmiss'
  onLock,
}) {
  const stripRef = useRef(null);
  const [locked, setLocked] = useState(false);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const isNumeric = /\d/.test(digit);
    if (!isNumeric) {
      setLocked(true);
      return undefined;
    }

    let rafId = 0;
    let cancelled = false;
    setLocked(false);
    setFlash(false);

    const targetDigit = Number(digit);
    const startIdx = (reelIndex * 3 + Math.floor(Math.random() * 7)) % 10;
    // Spin 3 to 4 full revolutions before landing on targetDigit
    const revolutions = 3 + (reelIndex % 2);
    const targetIdx = revolutions * 10 + targetDigit;
    const startY = -startIdx * cellHeight;
    const endY = -targetIdx * cellHeight;
    const totalDist = endY - startY;
    const startTime = performance.now();

    // Smooth deceleration with realistic mechanical overshoot-bounce at the end
    const easeOutSlot = (t) => {
      if (t >= 1) return 1;
      const c1 = 1.15;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    let prevY = startY;
    const animate = (now) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = easeOutSlot(t);
      const curY = startY + totalDist * eased;
      const speedPx = Math.abs(curY - prevY);
      prevY = curY;

      if (stripRef.current) {
        stripRef.current.style.transform = `translate3d(0, ${curY.toFixed(2)}px, 0)`;
        // Motion blur proportional to vertical spin velocity
        const blurPx = t < 0.86 ? Math.min(1.8, speedPx * 0.055) : 0;
        stripRef.current.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      }

      if (t < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        if (stripRef.current) {
          stripRef.current.style.transform = `translate3d(0, ${endY}px, 0)`;
          stripRef.current.style.filter = 'none';
        }
        setLocked(true);
        setFlash(true);
        onLock?.(reelIndex);
        setTimeout(() => {
          if (!cancelled) setFlash(false);
        }, 320);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digit, spinKey, cellHeight, durationMs]);

  const accentStyle =
    accent === 'rose'
      ? locked
        ? 'bg-white/95 text-rose-600'
        : 'bg-rose-50/75 text-rose-500'
      : accent === 'slate'
        ? locked
          ? 'bg-white/95 text-slate-800'
          : 'bg-slate-50/80 text-purple-600'
        : locked
          ? 'bg-white/95 text-purple-900'
          : 'bg-purple-50/80 text-purple-700';

  const glowColor =
    accent === 'rose'
      ? 'rgba(244, 63, 94, 0.22)'
      : accent === 'slate'
        ? 'rgba(139, 92, 246, 0.16)'
        : 'rgba(245, 158, 11, 0.24)';

  if (!/\d/.test(digit)) {
    return (
      <span
        className={`inline-flex items-center justify-center font-black border border-white/80 rounded-xl select-none ${widthClass} ${textClass} ${accentStyle}`}
        style={{ height: `${cellHeight}px`, boxShadow: `0 2px 10px ${glowColor}` }}
      >
        {digit}
      </span>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-white/90 select-none transition-all duration-200 ${widthClass} ${accentStyle} ${
        flash ? 'scale-[1.06]' : 'scale-100'
      } ${
        locked && highlightMode === 'nearmiss'
          ? 'iris-nearmiss-digit-blink'
          : locked && highlightMode === 'win'
            ? 'iris-digit-blink'
            : ''
      }`}
      style={{
        height: `${cellHeight}px`,
        boxShadow:
          locked && (highlightMode === 'nearmiss' || highlightMode === 'win')
            ? undefined
            : flash
              ? '0 0 18px rgba(250, 204, 21, 0.75), 0 0 8px rgba(168, 85, 247, 0.35), inset 0 1px 2px rgba(255,255,255,0.95)'
              : locked
                ? `0 3px 12px ${glowColor}, 0 0 0 1px rgba(255,255,255,0.7), inset 0 1px 2px rgba(255,255,255,0.95)`
                : 'inset 0 6px 10px rgba(15,23,42,0.12), inset 0 -6px 10px rgba(15,23,42,0.12)',
      }}
    >
      {/* Top & bottom 3D curved drum vignette */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-3 z-10"
        style={{ background: 'linear-gradient(to bottom, rgba(15,23,42,0.18), transparent)' }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-3 z-10"
        style={{ background: 'linear-gradient(to top, rgba(15,23,42,0.18), transparent)' }}
      />
      {/* Glossy glass reflection bar */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[20%] h-[24%] z-10"
        style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.45), rgba(255,255,255,0.0))' }}
      />

      {/* Continuous vertical scrolling digit cylinder */}
      <div ref={stripRef} className="will-change-transform">
        {REEL_STRIP.map((num, i) => (
          <div
            key={i}
            className={`flex items-center justify-center font-black leading-none ${textClass}`}
            style={{ height: `${cellHeight}px` }}
          >
            {num}
          </div>
        ))}
      </div>
    </div>
  );
}

function SlotDigits({
  value = '',
  spinKey = 0,
  size = 'lg', // 'lg' | 'md' | 'sm'
  soundEnabled = true,
  playAudio = false,
  baseDelayMs = 620,
  stepDelayMs = 240,
  accent = 'purple', // 'purple' | 'rose' | 'slate'
  isWinner = false,
  isNearMiss = false,
  nearMissIndices = null, // Set<number> of specific digit positions to blink
}) {
  const targetDigits = String(value || '').split('');
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  // Compute staggered lock durations (last 2 reels stretch slightly longer for dramatic suspense!)
  const reelDurations = useMemo(
    () =>
      targetDigits.map((_, idx) => {
        const suspenseBonus = idx >= targetDigits.length - 2 && targetDigits.length >= 6 ? (idx - (targetDigits.length - 3)) * 120 : 0;
        return baseDelayMs + idx * stepDelayMs + suspenseBonus;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, baseDelayMs, stepDelayMs]
  );

  const totalDurationMs = reelDurations.length ? reelDurations[reelDurations.length - 1] : 1200;

  // Synchronized suspense audio (ratchet ticks + rising drumroll tension)
  useEffect(() => {
    if (!playAudio || !soundEnabledRef.current || !targetDigits.length) return undefined;
    const stopRiser = startSuspenseRiser(totalDurationMs / 1000);
    const startTime = performance.now();
    const tickInterval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      if (elapsed >= totalDurationMs - 60) {
        clearInterval(tickInterval);
        return;
      }
      if (soundEnabledRef.current) {
        playSlotMechanicalTick(Math.min(1, elapsed / totalDurationMs));
      }
    }, 68);

    return () => {
      clearInterval(tickInterval);
      stopRiser();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, spinKey, playAudio, totalDurationMs]);

  const handleReelLock = useCallback(
    (reelIdx) => {
      if (playAudio && soundEnabledRef.current) {
        playReelSlamLock(reelIdx);
      }
    },
    [playAudio]
  );

  const dims =
    size === 'lg'
      ? { cellHeight: 52, widthClass: 'w-10 sm:w-11', textClass: 'text-2xl sm:text-3xl' }
      : size === 'md'
        ? { cellHeight: 40, widthClass: 'w-8', textClass: 'text-xl' }
        : { cellHeight: 30, widthClass: 'w-6', textClass: 'text-sm' };

  return (
    <div
      className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 py-1.5 rounded-2xl transition-all ${
        isWinner
          ? 'iris-win-flash bg-gradient-to-r from-amber-100/80 via-emerald-100/80 to-amber-100/80'
          : isNearMiss
            ? 'iris-nearmiss-glow bg-gradient-to-r from-amber-100/70 via-rose-100/70 to-purple-100/70'
            : 'bg-white/45 backdrop-blur-xs'
      }`}
      style={
        !isWinner && !isNearMiss
          ? {
              boxShadow:
                '0 4px 18px rgba(139, 92, 246, 0.08), inset 0 1px 3px rgba(255,255,255,0.9)',
            }
          : undefined
      }
    >
      {targetDigits.map((digit, idx) => (
        <SlotReel
          key={`${idx}-${spinKey}`}
          digit={digit}
          reelIndex={idx}
          totalReels={targetDigits.length}
          spinKey={spinKey}
          cellHeight={dims.cellHeight}
          widthClass={dims.widthClass}
          textClass={dims.textClass}
          durationMs={reelDurations[idx] || 1000}
          accent={accent}
          highlightMode={
            isWinner
              ? 'win'
              : isNearMiss && (!nearMissIndices || nearMissIndices.size === 0 || nearMissIndices.has(idx))
                ? 'nearmiss'
                : 'none'
          }
          onLock={handleReelLock}
        />
      ))}
    </div>
  );
}

const LOTTERY_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/getThaiLottery';

const THAI_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
];

const GENUINE_CHECKLIST = [
  { title: 'ลายน้ำนกวายุภักษ์', desc: 'ส่องกับแสงสว่างต้องเห็นลายน้ำรูปนกวายุภักษ์ชัดเจนในเนื้อกระดาษ' },
  { title: 'เส้นไหมเรืองแสงในเนื้อกระดาษ', desc: 'เห็นเส้นไหมสีในเนื้อกระดาษ (ส่องไฟ UV/แบล็กไลต์จะเรืองแสง)' },
  { title: 'ตัวอักษรภาษาอังกฤษใต้ตัวเลข', desc: 'ใต้ตัวเลข 6 หลักต้องมีตัวอักษรภาษาอังกฤษกำกับตรงกันทุกหลัก ป้องกันการขูดแก้' },
  { title: 'เนื้อกระดาษเฉพาะของกองสลาก', desc: 'กระดาษบางเหนียว สีเหลืองอ่อน ไม่เรียบมันเหมือนกระดาษพิมพ์ทั่วไป' },
  { title: 'เลขในบาร์โค้ด 2D ตรงกับหน้าใบ', desc: 'สแกนบาร์โค้ดด้านซ้ายล่างแล้วเลข 6 หลัก + ปี/งวด/ชุด ต้องตรงกับที่พิมพ์บนใบทุกตัว' },
];

function formatThaiDrawDate(isoDate) {
  if (!isoDate) return 'งวดล่าสุด';
  const parts = String(isoDate).split('-');
  if (parts.length !== 3) return isoDate;
  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const d = Number(parts[2]);
  if (!y || !m || !d) return isoDate;
  return `${d} ${THAI_MONTHS[m - 1] || m} ${y + 543}`;
}

function buildPastDrawOptions(latestIso) {
  const base = latestIso ? new Date(`${latestIso}T12:00:00`) : new Date();
  const list = [{ key: 'latest', label: latestIso ? `งวดล่าสุด (${formatThaiDrawDate(latestIso)})` : 'งวดล่าสุด' }];
  const seen = new Set([latestIso || '']);
  let curY = base.getFullYear();
  let curM = base.getMonth() + 1;
  let curD = base.getDate() >= 16 ? 16 : 1;

  for (let i = 0; i < 10 && list.length < 7; i++) {
    const iso = `${curY}-${String(curM).padStart(2, '0')}-${String(curD).padStart(2, '0')}`;
    if (!seen.has(iso)) {
      seen.add(iso);
      list.push({
        key: iso,
        date: String(curD).padStart(2, '0'),
        month: String(curM).padStart(2, '0'),
        year: String(curY),
        label: `งวด ${formatThaiDrawDate(iso)}`,
      });
    }
    if (curD === 16) {
      curD = 1;
    } else {
      curD = 16;
      curM -= 1;
      if (curM < 1) {
        curM = 12;
        curY -= 1;
      }
    }
  }
  return list;
}

/**
 * Parse Thai Government Lottery 2D DataMatrix barcode
 * Standard formats:
 * - "69-48-01-605203" (YY-PP-SS-NNNNNN)
 * - "694801605203" (12 digits: YY PP SS NNNNNN)
 * - "69-48-01-605203..." with extra digits
 */
function parseGloBarcode(rawText) {
  const raw = String(rawText || '').trim();
  const dashed = raw.match(/^(\d{2})-(\d{2})-(\d{2})-(\d{6})/);
  if (dashed) {
    return {
      isStandardGlo: true,
      raw,
      beYear: `25${dashed[1]}`,
      period: dashed[2],
      setNo: dashed[3],
      ticket6: dashed[4],
    };
  }
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 12 && digits.length <= 16) {
    const yy = digits.slice(0, 2);
    const pp = digits.slice(2, 4);
    const ss = digits.slice(4, 6);
    const num6 = digits.slice(-6);
    const yyNum = Number(yy);
    const ppNum = Number(pp);
    const plausible = yyNum >= 60 && yyNum <= 80 && ppNum >= 1 && ppNum <= 50;
    return {
      isStandardGlo: plausible,
      raw,
      beYear: `25${yy}`,
      period: pp,
      setNo: ss,
      ticket6: num6,
    };
  }
  const any6 = raw.match(/\b(\d{6})\b/);
  return {
    isStandardGlo: false,
    raw,
    beYear: '',
    period: '',
    setNo: '',
    ticket6: any6 ? any6[1] : '',
  };
}

function findNearMisses(ticket6, prizes, winKeysSet = new Set()) {
  const num = String(ticket6 || '').replace(/\D/g, '');
  if (num.length !== 6 || !prizes) return [];

  const nearList = [];
  const sortDigits = (s) => s.split('').sort().join('');
  const getMatchedPositions = (a, b) => {
    const pos = [];
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) pos.push(i);
    return pos;
  };

  // 1. Near 1st Prize (within ±15 OR >= 4 matching digits in same position)
  const firstNum = prizes.first?.numbers?.[0];
  if (firstNum && !winKeysSet.has('first') && !winKeysSet.has('near1')) {
    const diff = Math.abs(Number(num) - Number(firstNum));
    const matchedPos = getMatchedPositions(num, firstNum);
    if (diff <= 15) {
      nearList.push({
        key: 'first',
        prizeNum: firstNum,
        reason: `เฉียดรางวัลที่ 1 แค่ ${diff} แต้ม!`,
        badge: '🤏 เฉียดนิดเดียว!',
        prizeIndices: matchedPos.length > 0 ? matchedPos : [0, 1, 2, 3, 4, 5],
        ticketIndices: matchedPos.length > 0 ? matchedPos : [0, 1, 2, 3, 4, 5],
      });
    } else if (matchedPos.length >= 4) {
      nearList.push({
        key: 'first',
        prizeNum: firstNum,
        reason: `ตรงรางวัลที่ 1 ตั้ง ${matchedPos.length}/6 หลัก!`,
        badge: `✨ ตรง ${matchedPos.length} หลัก!`,
        prizeIndices: matchedPos,
        ticketIndices: matchedPos,
      });
    }
  }

  // 2. Near Last 2 Digits (±1..2 OR reversed 2 digits!)
  const last2Prize = prizes.last2?.numbers?.[0];
  const myLast2 = num.slice(-2);
  if (last2Prize && !winKeysSet.has('last2')) {
    const diff2 = Math.abs(Number(myLast2) - Number(last2Prize));
    const isReversed2 = myLast2[0] === last2Prize[1] && myLast2[1] === last2Prize[0] && myLast2 !== last2Prize;
    if (isReversed2) {
      nearList.push({
        key: 'last2',
        prizeNum: last2Prize,
        reason: `เลขท้าย 2 ตัวออกเลขกลับ! (ของคุณ ${myLast2} • ออก ${last2Prize})`,
        badge: '🔄 เลขกลับ!',
        prizeIndices: [0, 1],
        ticketIndices: [4, 5],
      });
    } else if (diff2 > 0 && diff2 <= 2) {
      const m2 = getMatchedPositions(myLast2, last2Prize);
      nearList.push({
        key: 'last2',
        prizeNum: last2Prize,
        reason: `เลขท้าย 2 ตัวเฉียดแค่ ${diff2} แต้ม! (ของคุณ ${myLast2} • ออก ${last2Prize})`,
        badge: `🤏 เฉียด ±${diff2}!`,
        prizeIndices: m2.length > 0 ? m2 : [0, 1],
        ticketIndices: m2.length > 0 ? m2.map((i) => i + 4) : [4, 5],
      });
    }
  }

  // 3. Near Front 3 Digits (permuted/โต๊ด OR ±1..2 OR 2/3 digits in same pos)
  const myFront3 = num.slice(0, 3);
  if (!winKeysSet.has('last3f')) {
    for (const p3 of prizes.last3f?.numbers || []) {
      const diff3 = Math.abs(Number(myFront3) - Number(p3));
      const isPerm = sortDigits(myFront3) === sortDigits(p3) && myFront3 !== p3;
      const m3 = getMatchedPositions(myFront3, p3);
      if (isPerm) {
        nearList.push({
          key: 'last3f',
          prizeNum: p3,
          reason: `เลขหน้า 3 ตัวออกโต๊ด! (ของคุณ ${myFront3} • ออก ${p3})`,
          badge: '🔄 โต๊ด!',
          prizeIndices: [0, 1, 2],
          ticketIndices: [0, 1, 2],
        });
        break;
      } else if (diff3 > 0 && diff3 <= 2) {
        nearList.push({
          key: 'last3f',
          prizeNum: p3,
          reason: `เลขหน้า 3 ตัวเฉียดแค่ ${diff3} แต้ม! (ของคุณ ${myFront3} • ออก ${p3})`,
          badge: `🤏 เฉียด ±${diff3}!`,
          prizeIndices: m3.length > 0 ? m3 : [0, 1, 2],
          ticketIndices: m3.length > 0 ? m3 : [0, 1, 2],
        });
        break;
      } else if (m3.length === 2) {
        nearList.push({
          key: 'last3f',
          prizeNum: p3,
          reason: `เลขหน้า 3 ตัวตรง 2 หลัก! (ของคุณ ${myFront3} • ออก ${p3})`,
          badge: '✨ ตรง 2/3 หลัก!',
          prizeIndices: m3,
          ticketIndices: m3,
        });
        break;
      }
    }
  }

  // 4. Near Back 3 Digits (permuted/โต๊ด OR ±1..2 OR 2/3 digits in same pos)
  const myBack3 = num.slice(-3);
  if (!winKeysSet.has('last3b')) {
    for (const p3 of prizes.last3b?.numbers || []) {
      const diff3 = Math.abs(Number(myBack3) - Number(p3));
      const isPerm = sortDigits(myBack3) === sortDigits(p3) && myBack3 !== p3;
      const m3 = getMatchedPositions(myBack3, p3);
      if (isPerm) {
        nearList.push({
          key: 'last3b',
          prizeNum: p3,
          reason: `เลขท้าย 3 ตัวออกโต๊ด! (ของคุณ ${myBack3} • ออก ${p3})`,
          badge: '🔄 โต๊ด!',
          prizeIndices: [0, 1, 2],
          ticketIndices: [3, 4, 5],
        });
        break;
      } else if (diff3 > 0 && diff3 <= 2) {
        nearList.push({
          key: 'last3b',
          prizeNum: p3,
          reason: `เลขท้าย 3 ตัวเฉียดแค่ ${diff3} แต้ม! (ของคุณ ${myBack3} • ออก ${p3})`,
          badge: `🤏 เฉียด ±${diff3}!`,
          prizeIndices: m3.length > 0 ? m3 : [0, 1, 2],
          ticketIndices: m3.length > 0 ? m3.map((i) => i + 3) : [3, 4, 5],
        });
        break;
      } else if (m3.length === 2) {
        nearList.push({
          key: 'last3b',
          prizeNum: p3,
          reason: `เลขท้าย 3 ตัวตรง 2 หลัก! (ของคุณ ${myBack3} • ออก ${p3})`,
          badge: '✨ ตรง 2/3 หลัก!',
          prizeIndices: m3,
          ticketIndices: m3.map((i) => i + 3),
        });
        break;
      }
    }
  }

  return nearList;
}

function checkTicketAgainstPrizes(ticket6, prizes) {
  const num = String(ticket6 || '').replace(/\D/g, '');
  if (num.length !== 6 || !prizes) return { ticket: num, wins: [], nearMisses: [], totalPrize: 0 };

  const wins = [];
  const addIfMatch = (prizeKey, prizeObj, candidate) => {
    if (!prizeObj || !Array.isArray(prizeObj.numbers)) return;
    if (prizeObj.numbers.includes(candidate)) {
      wins.push({
        key: prizeKey,
        title: prizeObj.title,
        price: Number(prizeObj.price || 0),
        matchedNum: candidate,
      });
    }
  };

  addIfMatch('first', prizes.first, num);
  addIfMatch('near1', prizes.near1, num);
  addIfMatch('second', prizes.second, num);
  addIfMatch('third', prizes.third, num);
  addIfMatch('fourth', prizes.fourth, num);
  addIfMatch('fifth', prizes.fifth, num);
  addIfMatch('last3f', prizes.last3f, num.slice(0, 3));
  addIfMatch('last3b', prizes.last3b, num.slice(-3));
  addIfMatch('last2', prizes.last2, num.slice(-2));

  const totalPrize = wins.reduce((sum, w) => sum + w.price, 0);
  const winKeysSet = new Set(wins.map((w) => w.key));
  const nearMisses = findNearMisses(num, prizes, winKeysSet);
  return { ticket: num, wins, nearMisses, totalPrize };
}

const LOTTERY_LIVE_CHANNELS = [
  {
    id: 'glo',
    name: 'สำนักงานสลากฯ (GLO)',
    badge: 'ทางการ',
    embedUrl: 'https://www.youtube.com/embed/live_stream?channel=UCd9z4eJ3kK0g1i9Z-4k0M9Q&autoplay=1',
    watchUrl: 'https://www.youtube.com/@glo_official/live',
    webUrl: 'https://www.glo.or.th',
  },
  {
    id: 'thairath',
    name: 'ไทยรัฐทีวี 32',
    badge: 'HD สด',
    embedUrl: 'https://www.youtube.com/embed/live_stream?channel=UCrFDdD-EE05N7gjwZho2wqw&autoplay=1',
    watchUrl: 'https://www.youtube.com/@thairathonline/live',
  },
  {
    id: 'amarin',
    name: 'อมรินทร์ทีวี 34',
    badge: 'HD สด',
    embedUrl: 'https://www.youtube.com/embed/live_stream?channel=UCzMoibQRslh_1bTuW0L5bgA&autoplay=1',
    watchUrl: 'https://www.youtube.com/@AMARINTVHD/live',
  },
  {
    id: 'thaipbs',
    name: 'Thai PBS ช่อง 3',
    badge: 'HD สด',
    embedUrl: 'https://www.youtube.com/embed/live_stream?channel=UC5_72v844_K28gK8S9P-n9Q&autoplay=1',
    watchUrl: 'https://www.youtube.com/@ThaiPBS/live',
  },
];

function getThailandDrawLiveStatus() {
  try {
    const now = new Date();
    const bkkStr = now.toLocaleString('en-US', { timeZone: 'Asia/Bangkok' });
    const bkk = new Date(bkkStr);
    const day = bkk.getDate();
    const month = bkk.getMonth() + 1;
    const hour = bkk.getHours();
    const minute = bkk.getMinutes();
    const minutesOfDay = hour * 60 + minute;

    const isDrawDay =
      day === 1 ||
      day === 16 ||
      (month === 1 && day === 17) ||
      (month === 5 && day === 2) ||
      (month === 12 && day === 30);

    const isLiveNow = isDrawDay && minutesOfDay >= 14 * 60 && minutesOfDay <= 16 * 60 + 15;

    const nextDraw = new Date(bkk);
    if (day < 16 && !(day === 1 && minutesOfDay <= 16 * 60 + 15)) {
      nextDraw.setDate(16);
    } else if (day === 1 && minutesOfDay <= 16 * 60 + 15) {
      nextDraw.setDate(1);
    } else if (day === 16 && minutesOfDay <= 16 * 60 + 15) {
      nextDraw.setDate(16);
    } else {
      nextDraw.setMonth(nextDraw.getMonth() + 1, 1);
    }
    const thaiMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const nextLabel = `${nextDraw.getDate()} ${thaiMonthsShort[nextDraw.getMonth()]} ${nextDraw.getFullYear() + 543}`;
    const diffMs = new Date(nextDraw.getFullYear(), nextDraw.getMonth(), nextDraw.getDate(), 14, 30) - bkk;
    const daysLeft = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

    return { isDrawDay, isLiveNow, nextLabel, daysLeft };
  } catch {
    return { isDrawDay: false, isLiveNow: false, nextLabel: 'งวดวันที่ 1 / 16', daysLeft: 0 };
  }
}

export default function ThaiLotteryChecker({ onSwitchToTarot, onNavigateShop, onClose }) {
  const [livePanelOpen, setLivePanelOpen] = useState(() => getThailandDrawLiveStatus().isDrawDay);
  const [selectedLiveChannel, setSelectedLiveChannel] = useState('thairath');
  const liveStatus = useMemo(() => getThailandDrawLiveStatus(), []);
  const activeLiveChannelObj = useMemo(
    () => LOTTERY_LIVE_CHANNELS.find((c) => c.id === selectedLiveChannel) || LOTTERY_LIVE_CHANNELS[0],
    [selectedLiveChannel]
  );
  const [lotteryData, setLotteryData] = useState(null);
  const [latestDateIso, setLatestDateIso] = useState('');
  const [selectedDrawKey, setSelectedDrawKey] = useState('latest');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Multi-ticket input support
  const [ticketInputs, setTicketInputs] = useState(['']);
  const [checkResults, setCheckResults] = useState(null);
  const [showMorePrizes, setShowMorePrizes] = useState(false);

  // Slot-machine animation & sound SFX states
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [drawSpinKey, setDrawSpinKey] = useState(0);
  const [isSpinningCheck, setIsSpinningCheck] = useState(false);
  const [spinningTicketNum, setSpinningTicketNum] = useState('');
  const [checkSpinKey, setCheckSpinKey] = useState(0);
  const [celebrationState, setCelebrationState] = useState({ active: false, winTier: 1, key: 0 });
  const [screenShake, setScreenShake] = useState(false);

  const triggerShake = useCallback((durationMs = 520) => {
    setScreenShake(false);
    requestAnimationFrame(() => {
      setScreenShake(true);
      setTimeout(() => setScreenShake(false), durationMs);
    });
  }, []);

  // 2D Barcode Scanner & Anti-Tamper Check state
  const [showScanWarning, setShowScanWarning] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerError, setScannerError] = useState('');
  const [scannedVerify, setScannedVerify] = useState(null); // { isStandardGlo, raw, beYear, period, setNo, ticket6 }
  const [showGenuineGuide, setShowGenuineGuide] = useState(false);

  const scannerInstanceRef = useRef(null);
  const checkTimerRef = useRef(null);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;
  const prizesRef = useRef(null);
  prizesRef.current = lotteryData?.prizes || null;

  // Unlock Web Audio on first user interaction so slot ticks work on mobile
  useEffect(() => {
    const unlock = () => {
      if (soundEnabledRef.current) getLottoAudioCtx();
    };
    window.addEventListener('pointerdown', unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
      stopCurrentVoiceAudio();
    };
  }, []);

  const runAnimatedCheck = useCallback((validTickets, currentPrizes) => {
    if (!validTickets.length || !currentPrizes) return;
    if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
    if (soundEnabledRef.current) getLottoAudioCtx();

    const results = validTickets.map((t) => checkTicketAgainstPrizes(t, currentPrizes));
    const totalWin = results.reduce((s, r) => s + r.totalPrize, 0);
    const winTier = totalWin >= 1000000 ? 3 : totalWin >= 80000 ? 2 : totalWin > 0 ? 1 : 0;
    const hasNear = results.some((r) => (r.nearMisses || []).length > 0);
    const allWinTitles = [...new Set(results.flatMap((r) => r.wins.map((w) => w.title)))].join(' และ ');

    const voiceMood =
      winTier === 3 ? 'mega' : winTier === 2 ? 'big' : winTier === 1 ? 'win' : hasNear ? 'nearmiss' : 'miss';
    const voiceLine =
      winTier === 3
        ? `กรี๊ดดดด! แจ็คพอตแตกแล้วค่ะ! ยินดีด้วยนะคะ คุณถูก${allWinTitles} รับเงินรางวัลรวม ${totalWin.toLocaleString()} บาท เฮงสุดๆ ไปเลยค่ะ!`
        : winTier === 2
          ? `ว้าว กรี๊ดดด! ยินดีด้วยนะคะ คุณถูก${allWinTitles} รับเงินรางวัลรวม ${totalWin.toLocaleString()} บาท ปังมากเลยค่ะ!`
          : winTier === 1
            ? `เย้! ยินดีด้วยนะคะ คุณถูก${allWinTitles} รับเงินรางวัลรวม ${totalWin.toLocaleString()} บาท เฮงรับทรัพย์แล้วค่ะ!`
            : hasNear
              ? 'โอ๊ย เสียดายจังค่ะ ยังไม่ถูกรางวัลในงวดนี้ แต่ดวงกำลังมาเลยนะคะ เฉียดนิดเดียวเอง งวดหน้าปังแน่นอนค่ะ!'
              : 'ยังไม่ถูกรางวัลในงวดนี้ ไม่เป็นไรนะคะ เป็นกำลังใจให้ งวดหน้าเฮงๆ รับทรัพย์แน่นอนค่ะ!';

    // Pre-fetch lifelike Gemini AI voice IN PARALLEL while the 6 slot reels are spinning!
    stopCurrentVoiceAudio();
    const voiceUrlPromise = soundEnabledRef.current
      ? fetchLifelikeThaiVoiceUrl(voiceLine, voiceMood)
      : Promise.resolve(null);

    setCheckResults(null);
    setSpinningTicketNum(validTickets[0]);
    setCheckSpinKey((k) => k + 1);
    setIsSpinningCheck(true);

    // Reveal verdict right after the 6 vertical slot reels finish locking in
    checkTimerRef.current = setTimeout(() => {
      setIsSpinningCheck(false);
      setCheckResults(results);
      if (totalWin > 0) {
        // Auto-expand secondary prizes section if any matched win is in near1 or 2nd-5th prizes
        const hasSecondaryWin = results.some((r) =>
          r.wins.some((w) => ['near1', 'second', 'third', 'fourth', 'fifth'].includes(w.key))
        );
        if (hasSecondaryWin) setShowMorePrizes(true);
        setCelebrationState((prev) => ({ active: true, winTier, key: prev.key + 1 }));
        triggerShake(winTier === 3 ? 1100 : winTier === 2 ? 850 : 620);
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(
              winTier === 3
                ? [140, 40, 220, 40, 300, 50, 240, 50, 300]
                : winTier === 2
                  ? [120, 45, 200, 45, 260, 60, 160]
                  : [100, 40, 160, 40, 140]
            );
          } catch {}
        }
        if (soundEnabledRef.current) {
          playWinFanfare(winTier);
          setTimeout(() => {
            if (soundEnabledRef.current) {
              playLifelikeVoiceFromPromise(voiceUrlPromise, voiceLine, { excited: true });
            }
          }, 420);
        }
      } else if (soundEnabledRef.current) {
        playMissSound();
        setTimeout(() => {
          if (soundEnabledRef.current) {
            playLifelikeVoiceFromPromise(voiceUrlPromise, voiceLine, { excited: false });
          }
        }, 520);
      }
    }, 2280);
  }, [triggerShake]);

  const drawOptions = useMemo(() => buildPastDrawOptions(latestDateIso), [latestDateIso]);

  const fetchDraw = async (drawOpt = { key: 'latest' }, forceRefresh = false) => {
    setLoading(true);
    setErrorMsg('');
    setCheckResults(null);
    try {
      const params = new URLSearchParams();
      if (drawOpt.key !== 'latest' && drawOpt.date && drawOpt.month && drawOpt.year) {
        params.set('date', drawOpt.date);
        params.set('month', drawOpt.month);
        params.set('year', drawOpt.year);
      }
      if (forceRefresh) params.set('refresh', '1');
      const url = params.toString() ? `${LOTTERY_API_URL}?${params.toString()}` : LOTTERY_API_URL;
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.prizes) {
        throw new Error(data.error || 'ไม่พบข้อมูลผลสลากงวดนี้ (อาจตรงวันหยุดนักขัตฤกษ์ที่เลื่อนวันออก)');
      }
      setLotteryData(data);
      setDrawSpinKey((k) => k + 1);
      if (drawOpt.key === 'latest' && data.date) {
        setLatestDateIso(data.date);
      }
    } catch (err) {
      setErrorMsg(err?.message || 'ไม่สามารถดึงข้อมูลผลสลากได้ชั่วคราว');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDraw({ key: 'latest' }, false);
  }, []);

  const stopScanner = async () => {
    if (scannerInstanceRef.current) {
      try {
        await scannerInstanceRef.current.stop();
      } catch {}
      try {
        scannerInstanceRef.current.clear();
      } catch {}
      scannerInstanceRef.current = null;
    }
    setScannerOpen(false);
  };

  useEffect(() => {
    if (!scannerOpen) return undefined;
    let cancelled = false;
    setScannerError('');

    const startTimer = setTimeout(async () => {
      if (cancelled) return;
      try {
        const html5Qr = new Html5Qrcode('iris-lotto-scanner-box', {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.DATA_MATRIX,
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
          ],
          verbose: false,
        });
        scannerInstanceRef.current = html5Qr;
        await html5Qr.start(
          { facingMode: 'environment' },
          { fps: 12, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            const parsed = parseGloBarcode(decodedText);
            setScannedVerify(parsed);
            stopScanner();
            if (parsed.ticket6) {
              setTicketInputs((prev) => {
                const filled = prev.filter((x) => x.length > 0 && x !== parsed.ticket6);
                return [parsed.ticket6, ...filled].slice(0, 10);
              });
              if (prizesRef.current) {
                runAnimatedCheck([parsed.ticket6], prizesRef.current);
              }
            }
          },
          () => {}
        );
      } catch (err) {
        if (!cancelled) {
          setScannerError('ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตการใช้กล้องแล้วลองใหม่อีกครั้งค่ะ');
        }
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      if (scannerInstanceRef.current) {
        scannerInstanceRef.current.stop().catch(() => {});
        scannerInstanceRef.current = null;
      }
    };
  }, [scannerOpen]);

  const handleSelectDraw = (key) => {
    setSelectedDrawKey(key);
    const opt = drawOptions.find((o) => o.key === key) || { key: 'latest' };
    fetchDraw(opt, false);
  };

  const handleTicketChange = (idx, val) => {
    const clean = String(val || '').replace(/\D/g, '').slice(0, 6);
    setTicketInputs((prev) => prev.map((v, i) => (i === idx ? clean : v)));
    setCheckResults(null);
  };

  const handleAddTicketRow = () => {
    if (ticketInputs.length >= 10) return;
    setTicketInputs((prev) => [...prev, '']);
  };

  const handleRemoveTicketRow = (idx) => {
    if (ticketInputs.length <= 1) {
      setTicketInputs(['']);
      setCheckResults(null);
      return;
    }
    setTicketInputs((prev) => prev.filter((_, i) => i !== idx));
    setCheckResults(null);
  };

  const handleCheckNow = (e) => {
    e?.preventDefault?.();
    if (!lotteryData?.prizes || isSpinningCheck) return;
    const validTickets = ticketInputs.map((t) => t.replace(/\D/g, '')).filter((t) => t.length === 6);
    if (validTickets.length === 0) return;
    runAnimatedCheck(validTickets, lotteryData.prizes);
  };

  const grandTotalWin = useMemo(
    () => (checkResults ? checkResults.reduce((s, r) => s + r.totalPrize, 0) : 0),
    [checkResults]
  );

  // Lookup sets of exact winning numbers AND near-miss numbers per prize category
  const { winningMatches, nearMissMatches, allNearMissNotes } = useMemo(() => {
    const winMap = {
      first: new Set(),
      near1: new Set(),
      second: new Set(),
      third: new Set(),
      fourth: new Set(),
      fifth: new Set(),
      last3f: new Set(),
      last3b: new Set(),
      last2: new Set(),
    };
    const nearMap = {
      first: new Map(), // prizeNum -> { badge, indices: Set<number> }
      last3f: new Map(),
      last3b: new Map(),
      last2: new Map(),
    };
    const notes = [];
    if (checkResults) {
      checkResults.forEach((r) => {
        (r.wins || []).forEach((w) => {
          if (w.key && winMap[w.key] && w.matchedNum) {
            winMap[w.key].add(w.matchedNum);
          }
        });
        (r.nearMisses || []).forEach((nm) => {
          if (nm.key && nearMap[nm.key] && nm.prizeNum && !winMap[nm.key].has(nm.prizeNum)) {
            const existing = nearMap[nm.key].get(nm.prizeNum);
            const idxSet = existing ? new Set(existing.indices) : new Set();
            (nm.prizeIndices || []).forEach((i) => idxSet.add(i));
            nearMap[nm.key].set(nm.prizeNum, { badge: nm.badge, indices: idxSet });
          }
          if (nm.reason) notes.push(nm.reason);
        });
      });
    }
    return {
      winningMatches: winMap,
      nearMissMatches: nearMap,
      allNearMissNotes: [...new Set(notes)].slice(0, 3),
    };
  }, [checkResults]);

  const prizes = lotteryData?.prizes;

  return (
    <>
      <style>{`
        @keyframes irisLottoShake {
          0%, 100% { transform: translate3d(0, 0, 0) rotate(0deg); }
          10% { transform: translate3d(-6px, -4px, 0) rotate(-0.8deg); }
          20% { transform: translate3d(7px, 3px, 0) rotate(0.8deg); }
          30% { transform: translate3d(-7px, 4px, 0) rotate(-0.7deg); }
          40% { transform: translate3d(6px, -4px, 0) rotate(0.7deg); }
          50% { transform: translate3d(-5px, 3px, 0) rotate(-0.5deg); }
          60% { transform: translate3d(5px, -2px, 0) rotate(0.5deg); }
          70% { transform: translate3d(-3px, 2px, 0) rotate(-0.3deg); }
          80% { transform: translate3d(3px, -1px, 0) rotate(0.2deg); }
        }
        .iris-lotto-shake {
          animation: irisLottoShake 0.48s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }
        @keyframes irisWinFlash {
          0%, 100% {
            box-shadow: 0 0 18px 4px rgba(16, 185, 129, 0.35), 0 0 32px 6px rgba(250, 204, 21, 0.45);
            transform: scale(1);
            filter: brightness(1);
          }
          50% {
            box-shadow: 0 0 28px 10px rgba(250, 204, 21, 0.55), 0 0 42px 12px rgba(16, 185, 129, 0.48);
            transform: scale(1.035);
            filter: brightness(1.08);
          }
        }
        .iris-win-flash {
          animation: irisWinFlash 0.72s ease-in-out infinite;
        }
        @keyframes irisNearMissGlow {
          0%, 100% {
            box-shadow: 0 0 14px 3px rgba(251, 146, 60, 0.28), 0 0 24px 4px rgba(244, 114, 182, 0.22);
            transform: scale(1);
          }
          50% {
            box-shadow: 0 0 24px 8px rgba(251, 146, 60, 0.50), 0 0 34px 8px rgba(192, 132, 252, 0.35);
            transform: scale(1.025);
          }
        }
        .iris-nearmiss-glow {
          animation: irisNearMissGlow 0.95s ease-in-out infinite;
        }
        @keyframes irisDigitBlink {
          0%, 100% {
            background-color: rgba(254, 240, 138, 0.95);
            color: #065f46;
            box-shadow: 0 0 14px 2px rgba(250, 204, 21, 0.75);
            transform: scale(1.04);
          }
          50% {
            background-color: rgba(16, 185, 129, 0.92);
            color: #ffffff;
            box-shadow: 0 0 18px 4px rgba(16, 185, 129, 0.7);
            transform: scale(1);
          }
        }
        .iris-digit-blink {
          animation: irisDigitBlink 0.62s ease-in-out infinite;
        }
        @keyframes irisNearMissDigitBlink {
          0%, 100% {
            background-color: rgba(255, 237, 213, 0.96);
            color: #c2410c;
            box-shadow: 0 0 14px 3px rgba(251, 146, 60, 0.65);
            transform: scale(1.05);
          }
          50% {
            background-color: rgba(251, 146, 60, 0.92);
            color: #ffffff;
            box-shadow: 0 0 18px 5px rgba(244, 114, 182, 0.55);
            transform: scale(1);
          }
        }
        .iris-nearmiss-digit-blink {
          animation: irisNearMissDigitBlink 0.72s ease-in-out infinite;
        }
      `}</style>

      {/* Full-Screen 60fps Fireworks + Fluttering Ribbons & Confetti Overlay */}
      <LotteryCelebrationOverlay
        key={celebrationState.key}
        active={celebrationState.active}
        winTier={celebrationState.winTier}
        soundEnabled={soundEnabled}
        onBoomPulse={() => triggerShake(320)}
        onDone={() => setCelebrationState((prev) => ({ ...prev, active: false }))}
      />

      <div className={`space-y-4 pb-6 ${screenShake ? 'iris-lotto-shake' : ''}`}>
      {/* 📺 ถ่ายทอดสดวันหวยออก (Live Draw Broadcast Section) */}
      <div
        className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${
          liveStatus.isLiveNow
            ? 'bg-gradient-to-br from-rose-950 via-red-950 to-slate-950 border-rose-400/60 text-white'
            : liveStatus.isDrawDay
              ? 'bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 border-amber-400/50 text-white'
              : 'bg-gradient-to-r from-[#121738] via-[#1c2356] to-[#171c42] border-indigo-400/35 text-white'
        }`}
      >
        <button
          type="button"
          onClick={() => setLivePanelOpen((v) => !v)}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                liveStatus.isLiveNow
                  ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/40'
                  : 'bg-amber-400/20 text-amber-300 border border-amber-300/30'
              }`}
            >
              {liveStatus.isLiveNow ? <Radio size={18} /> : <Tv size={18} />}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black flex items-center gap-1.5 flex-wrap">
                <span>
                  {liveStatus.isLiveNow
                    ? '🔴 กำลังถ่ายทอดสดออกรางวัล!'
                    : liveStatus.isDrawDay
                      ? '🎉 วันนี้วันหวยออก! ดูถ่ายทอดสด'
                      : '📺 ถ่ายทอดสดวันหวยออก (14:30 น.)'}
                </span>
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                    liveStatus.isLiveNow
                      ? 'bg-rose-500 text-white'
                      : 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  }`}
                >
                  {liveStatus.isLiveNow
                    ? 'LIVE NOW'
                    : liveStatus.isDrawDay
                      ? 'วันนี้ 14:30 น.'
                      : `งวดถัดไป ${liveStatus.nextLabel}`}
                </span>
              </div>
              <p className="text-[10px] text-indigo-100/80 mt-0.5 truncate">
                รับชมสดจากสำนักงานสลากฯ • ไทยรัฐทีวี 32 • อมรินทร์ 34 • Thai PBS
              </p>
            </div>
          </div>
          <span className="text-[10px] font-black px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 shrink-0 flex items-center gap-1">
            {livePanelOpen ? 'ซ่อนจอ' : 'เปิดดูสด'}
            {livePanelOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </span>
        </button>

        {livePanelOpen && (
          <div className="px-3.5 pb-3.5 space-y-2.5 border-t border-white/10 pt-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {LOTTERY_LIVE_CHANNELS.map((ch) => {
                const active = ch.id === selectedLiveChannel;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setSelectedLiveChannel(ch.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black shrink-0 border transition-all cursor-pointer flex items-center gap-1 ${
                      active
                        ? 'bg-gradient-to-r from-amber-300 to-yellow-400 text-[#121738] border-amber-200 shadow-xs'
                        : 'bg-white/10 text-indigo-100 border-white/15 hover:bg-white/15'
                    }`}
                  >
                    <span>{ch.name}</span>
                    <span className={`text-[8px] px-1 rounded ${active ? 'bg-[#121738]/15 text-[#121738]' : 'bg-white/10 text-amber-200'}`}>
                      {ch.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-white/15 shadow-inner">
              <iframe
                key={activeLiveChannelObj.id}
                src={activeLiveChannelObj.embedUrl}
                title={`ถ่ายทอดสดหวยออก - ${activeLiveChannelObj.name}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <div className="flex items-center justify-between gap-2 flex-wrap text-[10px]">
              <span className="text-indigo-200/85">
                {liveStatus.isLiveNow
                  ? 'กำลังออกอากาศสด หากภาพไม่ขึ้นกดปุ่มเปิดใน YouTube ด้านขวา'
                  : 'ถ่ายทอดสดทุกวันที่ 1 และ 16 เวลา 14:30 – 16:00 น.'}
              </span>
              <div className="flex items-center gap-1.5">
                <a
                  href={activeLiveChannelObj.watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black inline-flex items-center gap-1"
                >
                  เปิดใน YouTube <ExternalLink size={11} />
                </a>
                <a
                  href="https://www.glo.or.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-amber-200 border border-white/15 font-black inline-flex items-center gap-1"
                >
                  เว็บกองสลากฯ <ExternalLink size={11} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Draw Selector & Refresh Bar */}
      <div className="flex items-center gap-2">
        <select
          value={selectedDrawKey}
          onChange={(e) => handleSelectDraw(e.target.value)}
          className="flex-1 bg-white border border-purple-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-2xs focus:outline-none focus:border-purple-400"
        >
          {drawOptions.map((opt) => (
            <option key={opt.key} value={opt.key}>
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            setSoundEnabled(next);
            if (next) {
              getLottoAudioCtx();
              playReelSlamLock(3);
            }
          }}
          className={`px-3 py-2.5 rounded-2xl border text-xs font-bold flex items-center justify-center shadow-2xs cursor-pointer transition-colors ${
            soundEnabled
              ? 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
              : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'
          }`}
          title={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
          aria-label={soundEnabled ? 'ปิดเสียงเอฟเฟกต์' : 'เปิดเสียงเอฟเฟกต์'}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            if (soundEnabled) getLottoAudioCtx();
            const opt = drawOptions.find((o) => o.key === selectedDrawKey) || { key: 'latest' };
            fetchDraw(opt, true);
          }}
          className="px-3.5 py-2.5 rounded-2xl bg-white hover:bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold flex items-center gap-1 shadow-2xs cursor-pointer disabled:opacity-50"
          title="อัปเดตผลสลากล่าสุด"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> รีเฟรช
        </button>
      </div>

      {/* 📷 Scan 2D Barcode & Anti-Tamper Quick Bar */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setScannedVerify(null);
            setShowScanWarning(true);
          }}
          className="py-3 px-3 rounded-2xl bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:brightness-105 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-200 cursor-pointer active:scale-[0.98] transition-all"
        >
          <Camera size={15} /> สแกนสลาก 2D
        </button>
        <button
          type="button"
          onClick={() => setShowGenuineGuide((v) => !v)}
          className={`py-3 px-3 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 border shadow-2xs cursor-pointer transition-all ${
            showGenuineGuide
              ? 'bg-emerald-100 border-emerald-300 text-emerald-800'
              : 'bg-white hover:bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          <ShieldCheck size={15} /> เช็กสลากแท้ 5 จุด
        </button>
      </div>

      {/* Pre-Scan Warning Modal / Card */}
      {showScanWarning && !scannerOpen && (
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 space-y-3 shadow-sm animate-in fade-in">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 text-amber-800 font-black text-xs">
              <ShieldAlert size={17} className="text-amber-600 shrink-0" />
              <span>คำแนะนำก่อนสแกนบาร์โค้ดสลากฯ</span>
            </div>
            <button type="button" onClick={() => setShowScanWarning(false)} className="text-amber-600 cursor-pointer">
              <X size={16} />
            </button>
          </div>
          <ul className="text-[11px] text-amber-900/90 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>ส่องกล้องไปที่ <strong>บาร์โค้ด 2 มิติ (สี่เหลี่ยมเล็กมุมซ้ายล่าง)</strong> บนใบสลาก ระบบจะอ่านเลข 6 หลักและตรวจรางวัลให้ทันที</li>
            <li>ช่วยตรวจสอบความตรงกันของเลขในบาร์โค้ดกับเลขบนใบ (ช่วยจับโป๊ะสลากตัดแปะแก้ตัวเลขเบื้องต้น)</li>
            <li><strong>ข้อจำกัด:</strong> แอปไม่สามารถตรวจลายน้ำ/หมึก UV หรือเชื่อมฐานข้อมูล Serial กองสลากได้ 100% กรุณาตรวจสอบจุดสังเกตสลากแท้ด้วยตาเปล่าควบคู่เสมอค่ะ</li>
          </ul>
          <button
            type="button"
            onClick={() => {
              setShowScanWarning(false);
              setScannerOpen(true);
            }}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Camera size={14} /> รับทราบและเปิดกล้องสแกนเลย
          </button>
        </div>
      )}

      {/* Live Camera 2D Barcode Scanner */}
      {scannerOpen && (
        <div className="rounded-3xl bg-white border border-purple-200 p-3.5 space-y-2.5 shadow-md animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-purple-800 flex items-center gap-1.5">
              <Camera size={14} /> ส่องไปที่บาร์โค้ด 2 มิติมุมซ้ายล่างของใบสลาก
            </span>
            <button
              type="button"
              onClick={stopScanner}
              className="px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[11px] font-black cursor-pointer"
            >
              ปิดกล้อง
            </button>
          </div>
          <div id="iris-lotto-scanner-box" className="w-full overflow-hidden rounded-2xl bg-slate-900 min-h-[240px]" />
          {scannerError && (
            <div className="text-xs font-bold text-rose-600 text-center bg-rose-50 rounded-xl p-2">
              {scannerError}
            </div>
          )}
        </div>
      )}

      {/* Scanned 2D Barcode Anti-Tamper Result Card */}
      {scannedVerify && (
        <div
          className={`rounded-3xl p-4 border space-y-2 shadow-sm animate-in fade-in ${
            scannedVerify.isStandardGlo
              ? 'bg-emerald-50/90 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              {scannedVerify.isStandardGlo ? (
                <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
              ) : (
                <ShieldAlert size={18} className="text-rose-600 shrink-0" />
              )}
              <div className="text-xs font-black text-slate-800">
                {scannedVerify.isStandardGlo
                  ? 'ผ่านเกณฑ์โครงสร้างบาร์โค้ด 2D กองสลากเบื้องต้น'
                  : '⚠️ รูปแบบบาร์โค้ดไม่ตรงมาตรฐานกองสลาก!'}
              </div>
            </div>
            <button type="button" onClick={() => setScannedVerify(null)} className="text-slate-400 cursor-pointer">
              <X size={15} />
            </button>
          </div>

          {scannedVerify.ticket6 ? (
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 text-center space-y-1">
              <div className="text-[10.5px] font-bold text-slate-500">เลข 6 หลักที่อ่านได้จากบาร์โค้ด 2D</div>
              <div className="text-2xl font-black tracking-[0.25em] text-purple-700">
                {scannedVerify.ticket6}
              </div>
              {scannedVerify.beYear && (
                <div className="text-[11px] font-bold text-slate-600">
                  พ.ศ. {scannedVerify.beYear} • งวดที่ {scannedVerify.period} • ชุดที่ {scannedVerify.setNo}
                </div>
              )}
              <div className="text-[10.5px] font-bold text-amber-700 bg-amber-50 rounded-xl px-2.5 py-1.5 mt-1">
                🔎 กรุณาเทียบเลขด้านบนกับเลขบนใบสลาก หากไม่ตรงกันแม้แต่ตัวเดียว = สลากถูกตัดแปะ/ปลอมแปลง!
              </div>
            </div>
          ) : (
            <div className="text-xs text-rose-700 font-bold">
              ข้อมูลที่อ่านได้ ({scannedVerify.raw}) ไม่ใช่รหัสสลากกินแบ่งรัฐบาลไทย
            </div>
          )}
        </div>
      )}

      {/* 5-Point Genuine Lottery Checklist */}
      {showGenuineGuide && (
        <div className="rounded-3xl bg-white border border-emerald-200 p-4 space-y-2.5 shadow-sm animate-in fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
              <ShieldCheck size={15} /> วิธีเช็กสลากกินแบ่งรัฐบาลแท้ 5 จุด
            </span>
            <button type="button" onClick={() => setShowGenuineGuide(false)} className="text-slate-400 cursor-pointer">
              <X size={15} />
            </button>
          </div>
          <div className="space-y-2">
            {GENUINE_CHECKLIST.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 bg-emerald-50/60 rounded-2xl p-2.5 border border-emerald-100">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div>
                  <div className="text-xs font-black text-slate-800">{item.title}</div>
                  <div className="text-[10.5px] text-slate-600 leading-snug">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Multi-Ticket Checker Card */}
      <form
        onSubmit={handleCheckNow}
        className="rounded-3xl bg-white/95 border border-purple-100 p-4 space-y-3 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket size={17} className="text-purple-600" />
            <span className="text-xs font-black text-slate-800">พิมพ์เลข 6 หลักเพื่อตรวจรางวัล</span>
          </div>
          {ticketInputs.length < 10 && (
            <button
              type="button"
              onClick={handleAddTicketRow}
              className="text-[11px] font-black text-purple-600 hover:text-purple-800 flex items-center gap-0.5 cursor-pointer"
            >
              <Plus size={13} /> เพิ่มใบ
            </button>
          )}
        </div>

        <div className="space-y-2">
          {ticketInputs.map((val, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="flex-1 relative">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={val}
                  onChange={(e) => handleTicketChange(idx, e.target.value)}
                  placeholder={`กรอกเลข 6 หลัก ใบที่ ${idx + 1} เช่น 605203`}
                  className="w-full bg-purple-50/60 border border-purple-200 focus:border-purple-400 focus:bg-white rounded-2xl px-3.5 py-2.5 text-base font-black tracking-[0.25em] text-slate-900 placeholder:tracking-normal placeholder:font-medium placeholder:text-xs placeholder:text-slate-400 focus:outline-none transition-colors"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-purple-400">
                  {val.length}/6
                </span>
              </div>
              {ticketInputs.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveTicketRow(idx)}
                  className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-500 flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="ลบแถว"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || isSpinningCheck || !prizes || ticketInputs.every((t) => t.length < 6)}
          className="w-full py-3 rounded-2xl bg-gradient-to-r from-rose-400 via-pink-500 to-purple-500 hover:brightness-105 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-pink-200 disabled:opacity-50 cursor-pointer active:scale-[0.98] transition-all"
        >
          {isSpinningCheck ? (
            <>
              <Loader2 size={16} className="animate-spin" /> กำลังหมุนลุ้นผลรางวัล...
            </>
          ) : (
            <>
              <Search size={16} /> ตรวจรางวัลทันที
            </>
          )}
        </button>

        {/* Slot-Machine Checking Suspense Reveal */}
        {isSpinningCheck && (
          <div className="pt-2.5 border-t border-purple-100 animate-in fade-in">
            <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-purple-50 to-pink-50 border border-purple-200 p-4 text-center space-y-2.5 shadow-inner">
              <div className="text-xs font-black text-purple-700 animate-pulse">
                🎰 กำลังลุ้นตรวจเลขสลากของคุณ...
              </div>
              <SlotDigits
                value={spinningTicketNum}
                spinKey={checkSpinKey}
                size="lg"
                soundEnabled={soundEnabled}
                playAudio={true}
                baseDelayMs={650}
                stepDelayMs={255}
                accent="purple"
              />
            </div>
          </div>
        )}

        {/* Check Results */}
        {!isSpinningCheck && checkResults && (
          <div className="pt-2.5 border-t border-purple-100 space-y-2.5 animate-in fade-in zoom-in-95 duration-200">
            {grandTotalWin > 0 ? (
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-50 via-amber-50/70 to-teal-50 border-2 border-emerald-300 p-4 text-center space-y-1.5 shadow-md shadow-emerald-100">
                <div className="text-base font-black text-emerald-700 animate-bounce">
                  {grandTotalWin >= 100000 ? '🏆✨ แจ็คพอตแตก!!' : '🎉 ยินดีด้วยค่ะ!'} คุณถูกรางวัลรวม ฿{grandTotalWin.toLocaleString()}!
                </div>
                <p className="text-[11px] text-emerald-800/85 font-medium">
                  เฮงรับทรัพย์แล้ว แวะมาเติมออร่าความสวยฉลองที่ IRIS เกาะสมุยกันนะคะ ✨
                </p>
                {onNavigateShop && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onNavigateShop();
                    }}
                    className="mt-1 px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <ShoppingBag size={13} /> ช้อปฉลองรับทรัพย์
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-gradient-to-r from-purple-50/90 to-rose-50/70 border border-purple-100 p-3.5 text-center space-y-2 shadow-2xs">
                <div className="text-xs font-black text-slate-700">
                  😅 เสียดายจัง! ยังไม่ถูกรางวัลในงวดนี้ ไม่เป็นไรนะคะ งวดหน้าเอาใหม่! 💖
                </div>
                {allNearMissNotes.length > 0 && (
                  <div className="rounded-xl bg-amber-50/90 px-3 py-2 space-y-1 text-[11px] font-bold text-amber-800 shadow-[0_0_16px_rgba(251,146,60,0.22)]">
                    <div className="text-[10.5px] font-black text-orange-600 animate-pulse">
                      🔥 ดวงกำลังมา! เฉียดรางวัลนิดเดียวเองค่ะ:
                    </div>
                    {allNearMissNotes.map((note, idx) => (
                      <div key={idx}>• {note}</div>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={onSwitchToTarot}
                  className="px-3.5 py-1.5 rounded-full bg-white hover:bg-purple-100 border border-purple-200 text-purple-700 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                >
                  <Sparkles size={12} /> ลองเปิดไพ่ยิปซีเช็กโชคลาภงวดหน้า
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              {checkResults.map((r, i) => {
                const winKeys = new Set((r.wins || []).map((w) => w.key));
                const fullMatch =
                  winKeys.has('first') ||
                  winKeys.has('near1') ||
                  winKeys.has('second') ||
                  winKeys.has('third') ||
                  winKeys.has('fourth') ||
                  winKeys.has('fifth');
                const front3Match = winKeys.has('last3f');
                const back3Match = winKeys.has('last3b');
                const back2Match = winKeys.has('last2');
                const nearTicketIndices = new Set(
                  (r.nearMisses || []).flatMap((nm) => nm.ticketIndices || [])
                );

                return (
                  <div
                    key={`${r.ticket}-${i}`}
                    className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                      r.wins.length > 0
                        ? 'bg-emerald-50 border-emerald-300 shadow-sm shadow-emerald-100'
                        : nearTicketIndices.size > 0
                          ? 'bg-amber-50/70 border-amber-200/80 shadow-2xs'
                          : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1">
                        {r.ticket.split('').map((ch, dIdx) => {
                          const isDigitMatched =
                            fullMatch ||
                            (front3Match && dIdx < 3) ||
                            (back3Match && dIdx >= 3) ||
                            (back2Match && dIdx >= 4);
                          const isDigitNear = !isDigitMatched && nearTicketIndices.has(dIdx);
                          return (
                            <span
                              key={dIdx}
                              className={`inline-flex items-center justify-center w-6 h-7 rounded-lg text-sm font-black transition-all ${
                                isDigitMatched
                                  ? 'iris-digit-blink'
                                  : isDigitNear
                                    ? 'iris-nearmiss-digit-blink'
                                    : 'text-slate-700'
                              }`}
                            >
                              {ch}
                            </span>
                          );
                        })}
                      </div>
                      {r.wins.length > 0 ? (
                        <div className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 mt-1">
                          <CheckCircle2 size={12} /> {r.wins.map((w) => w.title).join(' + ')}
                        </div>
                      ) : (
                        <div className="text-[10.5px] text-slate-500 mt-0.5">ไม่ถูกรางวัล</div>
                      )}
                    </div>
                    {r.totalPrize > 0 && (
                      <span className="text-xs font-black text-emerald-700 shrink-0 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full animate-pulse">
                        +฿{r.totalPrize.toLocaleString()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </form>

      {/* Official Draw Summary */}
      {loading ? (
        <div className="py-10 text-center space-y-2 text-purple-700">
          <Loader2 size={26} className="animate-spin mx-auto text-purple-500" />
          <div className="text-xs font-bold">กำลังดึงผลสลากจากสำนักงานสลากกินแบ่งรัฐบาล...</div>
        </div>
      ) : errorMsg ? (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-4 text-center space-y-2">
          <AlertCircle size={22} className="text-rose-500 mx-auto" />
          <div className="text-xs font-bold text-rose-700">{errorMsg}</div>
        </div>
      ) : prizes ? (
        <div className="space-y-3">
          {/* Header Date */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-slate-800">
              ผลสลากงวดวันที่ {formatThaiDrawDate(lotteryData.date)}
            </span>
            {lotteryData.pdfUrl && (
              <a
                href={lotteryData.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10.5px] font-bold text-purple-600 hover:underline flex items-center gap-1"
              >
                ใบตรวจทางการ (PDF) <ExternalLink size={10} />
              </a>
            )}
          </div>

          {/* 1st Prize (Slot-Machine Reveal on Open + Soft Diffused Glow on Win/Near-Miss) */}
          <div
            className={`rounded-3xl p-4 text-center space-y-2 transition-all ${
              winningMatches.first.has(prizes.first?.numbers?.[0])
                ? 'bg-gradient-to-r from-amber-50 via-emerald-50 to-amber-50 shadow-[0_0_28px_rgba(16,185,129,0.28)]'
                : nearMissMatches.first.has(prizes.first?.numbers?.[0])
                  ? 'bg-gradient-to-r from-amber-50 via-orange-50/70 to-rose-50 shadow-[0_0_24px_rgba(251,146,60,0.28)]'
                  : 'bg-gradient-to-r from-amber-50/80 via-rose-50/60 to-purple-50/80 shadow-[0_4px_20px_rgba(139,92,246,0.08)]'
            }`}
          >
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-amber-800">
                🏆 รางวัลที่ 1 (รางวัลละ ฿{Number(prizes.first?.price || 6000000).toLocaleString()})
              </span>
              {winningMatches.first.has(prizes.first?.numbers?.[0]) ? (
                <span className="text-[10px] font-black bg-emerald-600 text-white rounded-full px-2.5 py-0.5 animate-bounce shadow-sm">
                  ✨ ถูกรางวัลนี้!
                </span>
              ) : nearMissMatches.first.has(prizes.first?.numbers?.[0]) ? (
                <span className="text-[10px] font-black bg-orange-500 text-white rounded-full px-2.5 py-0.5 animate-pulse shadow-sm">
                  {nearMissMatches.first.get(prizes.first?.numbers?.[0])?.badge}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) getLottoAudioCtx();
                  setDrawSpinKey((k) => k + 1);
                }}
                className="text-[10px] font-black text-purple-600 hover:text-purple-800 bg-white/80 rounded-full px-2.5 py-0.5 cursor-pointer shadow-2xs"
                title="หมุนตัวเลขอีกครั้ง"
              >
                🎰 หมุนซ้ำ
              </button>
            </div>
            <div className="pt-0.5">
              <SlotDigits
                value={prizes.first?.numbers?.[0] || '------'}
                spinKey={drawSpinKey}
                size="lg"
                soundEnabled={soundEnabled}
                playAudio={true}
                baseDelayMs={650}
                stepDelayMs={245}
                accent="purple"
                isWinner={winningMatches.first.has(prizes.first?.numbers?.[0])}
                isNearMiss={nearMissMatches.first.has(prizes.first?.numbers?.[0])}
                nearMissIndices={nearMissMatches.first.get(prizes.first?.numbers?.[0])?.indices || null}
              />
            </div>
          </div>

          {/* 3-Digit Front / Back & 2-Digit (Slot-Machine Reveal + Soft Diffused Glow on Win/Near-Miss) */}
          <div className="grid grid-cols-3 gap-2">
            <div
              className={`rounded-2xl p-2.5 text-center transition-all ${
                winningMatches.last3f.size > 0
                  ? 'bg-emerald-50/90 shadow-[0_0_22px_rgba(16,185,129,0.28)]'
                  : nearMissMatches.last3f.size > 0
                    ? 'bg-amber-50/75 shadow-[0_0_20px_rgba(251,146,60,0.26)]'
                    : 'bg-white/95 shadow-[0_4px_16px_rgba(139,92,246,0.07)]'
              }`}
            >
              <div className="text-[10px] font-bold text-slate-500">เลขหน้า 3 ตัว</div>
              {winningMatches.last3f.size > 0 ? (
                <div className="text-[9px] font-black text-emerald-700 animate-pulse mt-0.5">✨ ถูกรางวัล!</div>
              ) : nearMissMatches.last3f.size > 0 ? (
                <div className="text-[9px] font-black text-orange-600 animate-pulse mt-0.5">
                  {Array.from(nearMissMatches.last3f.values())[0]?.badge}
                </div>
              ) : null}
              <div className="mt-1.5 flex flex-col items-center gap-1.5">
                {(prizes.last3f?.numbers || []).map((n, i) => (
                  <SlotDigits
                    key={`${n}-${i}`}
                    value={n}
                    spinKey={drawSpinKey}
                    size="sm"
                    soundEnabled={soundEnabled}
                    playAudio={false}
                    baseDelayMs={420 + i * 180}
                    stepDelayMs={110}
                    accent="slate"
                    isWinner={winningMatches.last3f.has(n)}
                    isNearMiss={nearMissMatches.last3f.has(n)}
                    nearMissIndices={nearMissMatches.last3f.get(n)?.indices || null}
                  />
                ))}
              </div>
              <div className="text-[9.5px] text-purple-600 font-bold mt-1">฿4,000</div>
            </div>

            <div
              className={`rounded-2xl p-2.5 text-center transition-all ${
                winningMatches.last3b.size > 0
                  ? 'bg-emerald-50/90 shadow-[0_0_22px_rgba(16,185,129,0.28)]'
                  : nearMissMatches.last3b.size > 0
                    ? 'bg-amber-50/75 shadow-[0_0_20px_rgba(251,146,60,0.26)]'
                    : 'bg-white/95 shadow-[0_4px_16px_rgba(139,92,246,0.07)]'
              }`}
            >
              <div className="text-[10px] font-bold text-slate-500">เลขท้าย 3 ตัว</div>
              {winningMatches.last3b.size > 0 ? (
                <div className="text-[9px] font-black text-emerald-700 animate-pulse mt-0.5">✨ ถูกรางวัล!</div>
              ) : nearMissMatches.last3b.size > 0 ? (
                <div className="text-[9px] font-black text-orange-600 animate-pulse mt-0.5">
                  {Array.from(nearMissMatches.last3b.values())[0]?.badge}
                </div>
              ) : null}
              <div className="mt-1.5 flex flex-col items-center gap-1.5">
                {(prizes.last3b?.numbers || []).map((n, i) => (
                  <SlotDigits
                    key={`${n}-${i}`}
                    value={n}
                    spinKey={drawSpinKey}
                    size="sm"
                    soundEnabled={soundEnabled}
                    playAudio={false}
                    baseDelayMs={520 + i * 180}
                    stepDelayMs={110}
                    accent="slate"
                    isWinner={winningMatches.last3b.has(n)}
                    isNearMiss={nearMissMatches.last3b.has(n)}
                    nearMissIndices={nearMissMatches.last3b.get(n)?.indices || null}
                  />
                ))}
              </div>
              <div className="text-[9.5px] text-purple-600 font-bold mt-1">฿4,000</div>
            </div>

            <div
              className={`rounded-2xl p-2.5 text-center flex flex-col justify-between transition-all ${
                winningMatches.last2.size > 0
                  ? 'bg-gradient-to-b from-amber-50 to-emerald-50 shadow-[0_0_22px_rgba(16,185,129,0.28)]'
                  : nearMissMatches.last2.size > 0
                    ? 'bg-gradient-to-b from-amber-50/85 to-rose-50/85 shadow-[0_0_20px_rgba(251,146,60,0.26)]'
                    : 'bg-gradient-to-b from-rose-50/85 to-pink-50/85 shadow-[0_4px_16px_rgba(244,63,94,0.08)]'
              }`}
            >
              <div>
                <div className="text-[10px] font-bold text-rose-700">เลขท้าย 2 ตัว</div>
                {winningMatches.last2.size > 0 ? (
                  <div className="text-[9px] font-black text-emerald-700 animate-pulse mt-0.5">✨ ถูกรางวัล!</div>
                ) : nearMissMatches.last2.size > 0 ? (
                  <div className="text-[9px] font-black text-orange-600 animate-pulse mt-0.5">
                    {Array.from(nearMissMatches.last2.values())[0]?.badge}
                  </div>
                ) : null}
              </div>
              <div className="my-1.5 flex items-center justify-center">
                <SlotDigits
                  value={prizes.last2?.numbers?.[0] || '--'}
                  spinKey={drawSpinKey}
                  size="md"
                  soundEnabled={soundEnabled}
                  playAudio={false}
                  baseDelayMs={680}
                  stepDelayMs={160}
                  accent="rose"
                  isWinner={winningMatches.last2.has(prizes.last2?.numbers?.[0])}
                  isNearMiss={nearMissMatches.last2.has(prizes.last2?.numbers?.[0])}
                  nearMissIndices={nearMissMatches.last2.get(prizes.last2?.numbers?.[0])?.indices || null}
                />
              </div>
              <div className="text-[9.5px] text-rose-600 font-bold">฿2,000</div>
            </div>
          </div>

          {/* Expandable Near-1st & Prizes 2–5 */}
          <button
            type="button"
            onClick={() => setShowMorePrizes((v) => !v)}
            className="w-full py-2.5 px-3 rounded-2xl bg-white hover:bg-purple-50 border border-purple-100 text-xs font-bold text-purple-700 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
          >
            {showMorePrizes ? (
              <>
                ซ่อนรางวัลข้างเคียง และรางวัลที่ 2–5 <ChevronUp size={14} />
              </>
            ) : (
              <>
                ดูรางวัลข้างเคียง และรางวัลที่ 2–5 ทั้งหมด <ChevronDown size={14} />
              </>
            )}
          </button>

          {showMorePrizes && (
            <div className="space-y-2.5 animate-in fade-in">
              {[prizes.near1, prizes.second, prizes.third, prizes.fourth, prizes.fifth]
                .filter((p) => p && p.numbers?.length > 0)
                .map((p) => (
                  <div key={p.key} className="rounded-2xl bg-white border border-purple-100 p-3 space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-[11px] font-black text-purple-800">
                      <span>{p.title} ({p.numbers.length} รางวัล)</span>
                      <span>฿{Number(p.price || 0).toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {p.numbers.map((num, idx) => {
                        const isMatchedSecondary =
                          winningMatches.near1.has(num) ||
                          winningMatches.second.has(num) ||
                          winningMatches.third.has(num) ||
                          winningMatches.fourth.has(num) ||
                          winningMatches.fifth.has(num);
                        return (
                          <div
                            key={`${num}-${idx}`}
                            className={`text-center py-1 rounded-xl text-xs tracking-wider ${
                              isMatchedSecondary
                                ? 'iris-digit-blink font-black border-2 border-emerald-500'
                                : 'bg-purple-50/70 border border-purple-100/80 font-bold text-slate-700'
                            }`}
                          >
                            {num}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Official Disclaimer */}
          <p className="text-[10px] text-center text-slate-500 leading-relaxed pt-1">
            ข้อมูลอ้างอิงจากสำนักงานสลากกินแบ่งรัฐบาล (glo.or.th) เพื่อความสะดวกในการตรวจสอบเท่านั้น
            กรุณาตรวจสอบกับใบตรวจรางวัลทางการอีกครั้ง
          </p>
        </div>
      ) : null}
    </div>
    </>
  );
}
