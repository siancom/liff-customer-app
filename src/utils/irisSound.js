// 🔔 Cute branded "ติ๊ง~ติ้ง✨ ไอริส!" Notification Sound Player
// Combines a sparkling Web Audio chime + Thai voice "/sounds/iris-notif.m4a"

const SOUND_PREF_KEY = 'iris_notif_sound_enabled_v1';
let sharedAudioCtx = null;
let sharedVoiceEl = null;
let audioUnlocked = false;
let lastSoundPlayedAt = 0;

export function isIrisSoundEnabled() {
  try {
    const val = localStorage.getItem(SOUND_PREF_KEY);
    return val === null ? true : val === '1';
  } catch {
    return true;
  }
}

export function setIrisSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore
  }
}

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  return sharedAudioCtx;
}

function getVoiceAudio() {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  if (!sharedVoiceEl) {
    sharedVoiceEl = new Audio('/sounds/iris-notif.m4a?v=shopee2');
    sharedVoiceEl.preload = 'auto';
    sharedVoiceEl.volume = 1.0;
  }
  return sharedVoiceEl;
}

// Call once on first user touch/click so iOS Safari & Chrome allow future notification sounds
export function unlockIrisAudio() {
  if (audioUnlocked || typeof window === 'undefined') return;
  audioUnlocked = true;
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const voice = getVoiceAudio();
    if (voice) {
      voice.load();
    }
  } catch {
    // ignore
  }
}

function playSparkleChime() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const notes = [
      { freq: 1046.5, start: 0.0, dur: 0.22, gain: 0.14 },  // C6
      { freq: 1567.98, start: 0.09, dur: 0.30, gain: 0.16 }, // G6
      { freq: 2093.0, start: 0.18, dur: 0.35, gain: 0.10 },  // C7 shimmer
    ];
    notes.forEach(({ freq, start, dur, gain }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(gain, now + start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur + 0.02);
    });
  } catch {
    // ignore audio context errors
  }
}

export function playIrisNotificationSound({ force = false } = {}) {
  if (!force && !isIrisSoundEnabled()) return;
  if (typeof window === 'undefined') return;

  // กันเสียงดังเบิ้ลซ้อนกันภายใน 2.5 วินาที (ยกเว้นตอนกดปุ่ม "ทดลองฟัง")
  const now = Date.now();
  if (!force && now - lastSoundPlayedAt < 2500) return;
  lastSoundPlayedAt = now;

  // Play the snappy Shopee-style pop chime + bright bubbly "ไอริส!" jingle directly
  try {
    const voice = getVoiceAudio();
    if (voice) {
      voice.currentTime = 0;
      const p = voice.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playSparkleChime());
      }
      return;
    }
  } catch {
    // fallback below
  }
  playSparkleChime();
}

