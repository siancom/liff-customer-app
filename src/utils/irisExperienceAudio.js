// ✨ Expressive Luxury Spa Sound Effects + Lifelike Multilingual Gemini AI Voice
// For AI Skin Analysis & AI Tarot Card Reading (works reliably on iOS Safari, Capacitor & LINE LIFF)
const VOICE_TTS_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisLotteryVoice';

let _expCtx = null;
let _expSource = null;
let _expHtmlAudio = null;

function getExpCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_expCtx) _expCtx = new Ctx();
  if (_expCtx.state === 'suspended') _expCtx.resume().catch(() => {});
  return _expCtx;
}

export function unlockExperienceAudio() {
  try {
    const ctx = getExpCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {}
}

export function getExperienceLang() {
  try {
    const saved = window.localStorage.getItem('iris_app_lang');
    if (saved && saved.toLowerCase().startsWith('en')) return 'en';
  } catch {}
  return 'th';
}

export function stopExperienceVoice() {
  if (_expSource) {
    try {
      _expSource.stop();
    } catch {}
    _expSource = null;
  }
  if (_expHtmlAudio) {
    try {
      _expHtmlAudio.pause();
      _expHtmlAudio.currentTime = 0;
    } catch {}
    _expHtmlAudio = null;
  }
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  } catch {}
}

function playNotes(notes, type = 'sine', peakGain = 0.16) {
  try {
    const ctx = getExpCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    notes.forEach(({ freq, t = 0, dur = 0.25, gain = peakGain, oscType = type }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = oscType;
      osc.frequency.setValueAtTime(freq, now + t);
      g.gain.setValueAtTime(0.001, now + t);
      g.gain.linearRampToValueAtTime(gain, now + t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + dur + 0.04);
    });
  } catch {}
}

/** 🔬 Futuristic luxury spa scan sweep when starting AI Skin Analysis */
export function playSkinScanStartSfx() {
  unlockExperienceAudio();
  playNotes(
    [
      { freq: 523.25, t: 0, dur: 0.22, gain: 0.13 },
      { freq: 659.25, t: 0.11, dur: 0.22, gain: 0.14 },
      { freq: 783.99, t: 0.22, dur: 0.3, gain: 0.15 },
      { freq: 1046.5, t: 0.34, dur: 0.4, gain: 0.12 },
    ],
    'sine'
  );
}

/** ✨ Sparkling completion arpeggio when AI Skin Analysis finishes */
export function playSkinScanCompleteSfx() {
  playNotes(
    [
      { freq: 587.33, t: 0, dur: 0.25, gain: 0.16 }, // D5
      { freq: 739.99, t: 0.1, dur: 0.28, gain: 0.17 }, // F#5
      { freq: 880.0, t: 0.2, dur: 0.32, gain: 0.18 }, // A5
      { freq: 1174.66, t: 0.32, dur: 0.55, gain: 0.2 }, // D6
      { freq: 1479.98, t: 0.44, dur: 0.65, gain: 0.14, oscType: 'triangle' }, // F#6 shimmer
    ],
    'sine'
  );
}

/** 🔮 Ethereal mystical harp/crystal shimmer when shuffling Tarot deck */
export function playTarotShuffleSfx() {
  unlockExperienceAudio();
  const freqs = [392.0, 493.88, 587.33, 739.99, 880.0, 1174.66, 987.77];
  playNotes(
    freqs.map((freq, idx) => ({
      freq,
      t: idx * 0.055,
      dur: 0.32,
      gain: 0.11,
      oscType: idx % 2 === 0 ? 'sine' : 'triangle',
    }))
  );
}

/** ✨ Rising crystal chime when tapping a Tarot card (pick 1, 2, or 3) */
export function playTarotPickSfx(pickNumber = 1) {
  unlockExperienceAudio();
  const base = pickNumber === 1 ? 523.25 : pickNumber === 2 ? 659.25 : 783.99;
  playNotes(
    [
      { freq: base, t: 0, dur: 0.24, gain: 0.16, oscType: 'triangle' },
      { freq: base * 1.5, t: 0.09, dur: 0.38, gain: 0.14, oscType: 'sine' },
    ],
    'sine'
  );
}

/** 🌟 Magical celestial reveal chord when Tarot prediction appears */
export function playTarotRevealSfx() {
  playNotes(
    [
      { freq: 440.0, t: 0, dur: 0.5, gain: 0.12 },
      { freq: 554.37, t: 0.08, dur: 0.55, gain: 0.14 },
      { freq: 659.25, t: 0.16, dur: 0.6, gain: 0.15 },
      { freq: 880.0, t: 0.26, dur: 0.75, gain: 0.17 },
      { freq: 1108.73, t: 0.38, dur: 0.85, gain: 0.13, oscType: 'triangle' },
      { freq: 1318.51, t: 0.5, dur: 0.9, gain: 0.11, oscType: 'triangle' },
    ],
    'sine'
  );
}

function base64ToArrayBuffer(base64) {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function playWavBase64(base64, mimeType = 'audio/wav') {
  try {
    const ctx = getExpCtx();
    if (ctx) {
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      if (ctx.state === 'running') {
        const arr = base64ToArrayBuffer(base64);
        const audioBuf = await ctx.decodeAudioData(arr.slice(0));
        stopExperienceVoice();
        const src = ctx.createBufferSource();
        src.buffer = audioBuf;
        const g = ctx.createGain();
        g.gain.value = 1.1;
        src.connect(g);
        g.connect(ctx.destination);
        _expSource = src;
        return new Promise((resolve) => {
          src.onended = () => {
            if (_expSource === src) _expSource = null;
            resolve(true);
          };
          src.start(0);
        });
      }
    }
  } catch {}

  try {
    stopExperienceVoice();
    const arr = base64ToArrayBuffer(base64);
    const blob = new Blob([arr], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    const audio = new Audio(blobUrl);
    audio.volume = 1.0;
    audio.playsInline = true;
    audio.onended = () => URL.revokeObjectURL(blobUrl);
    _expHtmlAudio = audio;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

/** 🎙️ Speak expressive Gemini AI voice (skin_advisor | tarot_reader) respecting customer language */
export async function speakExperienceVoice({ text, mood = 'skin_advisor', lang } = {}) {
  const cleanText = String(text || '').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 300);
  if (!cleanText) return false;
  const activeLang = lang || getExperienceLang();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28000);
    const res = await fetch(VOICE_TTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, mood, lang: activeLang }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok && json.audioBase64) {
      const ok = await playWavBase64(json.audioBase64, json.mimeType || 'audio/wav');
      if (ok) return true;
    }
  } catch (err) {
    console.warn('Experience AI voice fallback:', err?.message || err);
  }

  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(cleanText);
      utter.lang = activeLang === 'en' ? 'en-US' : 'th-TH';
      utter.rate = 0.98;
      window.speechSynthesis.speak(utter);
    }
  } catch {}
  return false;
}

