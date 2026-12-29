// 🔔 Customer App Booking Confirmation Chime + Multilingual Lifelike Gemini AI Voice (TH / EN)
// Uses Web Audio API (AudioContext + decodeAudioData) as primary playback so iOS/LINE LIFF
// never drops the voice confirmation after async fetch.
const VOICE_TTS_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisLotteryVoice';

let _custAudioCtx = null;
let _custActiveAudio = null;
let _custActiveSource = null;

function getCustAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_custAudioCtx) _custAudioCtx = new Ctx();
  if (_custAudioCtx.state === 'suspended') _custAudioCtx.resume().catch(() => {});
  return _custAudioCtx;
}

function getActiveCustomerLang(explicitLang) {
  if (explicitLang) return String(explicitLang).toLowerCase().startsWith('en') ? 'en' : 'th';
  try {
    const saved = window.localStorage.getItem('iris_app_lang');
    if (saved) return saved.toLowerCase().startsWith('en') ? 'en' : 'th';
  } catch {}
  return 'th';
}

export function playCustomerBookingChime() {
  try {
    const ctx = getCustAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    const notes = [
      { freq: 659.25, t: 0, dur: 0.2 }, // E5
      { freq: 880.0, t: 0.16, dur: 0.24 }, // A5
      { freq: 1318.5, t: 0.32, dur: 0.45 }, // E6
    ];
    notes.forEach(({ freq, t, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.24, now + t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + dur + 0.04);
    });
  } catch {}
}

const THAI_MONTHS_SPOKEN = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
];

const EN_MONTHS_SPOKEN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function translateBranchForEn(branchRaw) {
  const clean = String(branchRaw || '').replace(/^สาขา/, '').trim();
  if (!clean) return '';
  if (clean.includes('เฉวง') || clean.toLowerCase().includes('chaweng')) return 'Chaweng branch';
  if (clean.includes('ละไม') || clean.toLowerCase().includes('lamai')) return 'Lamai branch';
  if (clean.includes('หน้าทอน') || clean.toLowerCase().includes('nathon')) return 'Nathon branch';
  return `${clean} branch`;
}

function formatSpokenDate(dateStr, lang = 'th') {
  if (!dateStr) return '';
  const m = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const day = Number(m[3]);
    const monthIdx = Number(m[2]) - 1;
    if (day >= 1 && monthIdx >= 0 && monthIdx < 12) {
      if (lang === 'en') {
        return `on ${EN_MONTHS_SPOKEN[monthIdx]} ${day}`;
      }
      return `วันที่ ${day} ${THAI_MONTHS_SPOKEN[monthIdx]}`;
    }
  }
  return '';
}

function formatSpokenTime(timeStr, lang = 'th') {
  if (!timeStr) return '';
  const m = String(timeStr).match(/(\d{1,2}):(\d{2})/);
  if (!m) return lang === 'en' ? `at ${timeStr}` : `เวลา ${timeStr}`;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (lang === 'en') {
    const period = hh >= 12 ? 'PM' : 'AM';
    const hour12 = hh % 12 || 12;
    const minStr = mm > 0 ? `:${String(mm).padStart(2, '0')}` : '';
    return `at ${hour12}${minStr} ${period}`;
  }
  return mm > 0 ? `เวลา ${hh} นาฬิกา ${mm} นาที` : `เวลา ${hh} นาฬิกา`;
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

async function playCustomerWavBase64(base64, mimeType = 'audio/wav') {
  // 1) Primary: Web Audio API (already unlocked by booking button tap!)
  try {
    const ctx = getCustAudioCtx();
    if (ctx) {
      if (ctx.state === 'suspended') await ctx.resume().catch(() => {});
      if (ctx.state === 'running') {
        const arrayBuf = base64ToArrayBuffer(base64);
        const audioBuffer = await ctx.decodeAudioData(arrayBuf.slice(0));
        if (_custActiveSource) {
          try { _custActiveSource.stop(); } catch {}
          _custActiveSource = null;
        }
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        _custActiveSource = source;
        source.start(0);
        return true;
      }
    }
  } catch {}

  // 2) Fallback: HTMLAudioElement
  try {
    if (_custActiveAudio) {
      try { _custActiveAudio.pause(); } catch {}
    }
    const audio = new Audio(`data:${mimeType};base64,${base64}`);
    audio.volume = 1.0;
    audio.playsInline = true;
    _custActiveAudio = audio;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

function fallbackBrowserSpeak(text, lang = 'th') {
  try {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'en' ? 'en-US' : 'th-TH';
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  } catch {}
}

export async function speakCustomerBookingConfirmation(ticket, kind = 'new', explicitLang) {
  // Play chime synchronously inside the tap gesture to keep AudioContext unlocked
  playCustomerBookingChime();

  const lang = getActiveCustomerLang(explicitLang);
  const name = String(ticket?.customerName || '').trim();
  const datePart = formatSpokenDate(ticket?.date, lang);
  const timePart = formatSpokenTime(ticket?.time, lang);

  let speechText = '';
  if (lang === 'en') {
    const branchEn = translateBranchForEn(ticket?.branch);
    const branchPhrase = branchEn ? ` at our ${branchEn}` : '';
    const namePhrase = name ? `, ${name}` : '';
    speechText =
      kind === 'reschedule'
        ? `Your appointment has been rescheduled! Thank you${namePhrase}. Your new appointment is ${datePart} ${timePart}${branchPhrase}. We look forward to seeing you at IRIS Clinic Koh Samui!`
        : `Your appointment is confirmed! Thank you${namePhrase}. We look forward to welcoming you ${datePart} ${timePart}${branchPhrase}, IRIS Clinic Koh Samui.`;
  } else {
    const branch = String(ticket?.branch || '').replace(/^สาขา/, '').trim();
    speechText =
      kind === 'reschedule'
        ? `เลื่อนเวลานัดหมายเรียบร้อยแล้วค่ะ ${name ? `คุณ${name}` : ''} เปลี่ยนเป็น ${datePart} ${timePart} ${branch ? `สาขา${branch}` : ''} แล้วพบกันที่ไอริสคลินิกนะคะ`
        : `จองคิวสำเร็จแล้วค่ะ ขอบคุณ${name ? `คุณ${name}` : 'ค่ะ'} นัดหมาย ${datePart} ${timePart} ${branch ? `สาขา${branch}` : ''} แล้วพบกันที่ไอริสคลินิกนะคะ`;
  }
  speechText = speechText.replace(/\s+/g, ' ').trim();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const res = await fetch(VOICE_TTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: speechText, mood: 'booking_customer', lang }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok && json.audioBase64) {
      const played = await playCustomerWavBase64(json.audioBase64, json.mimeType || 'audio/wav');
      if (played) return true;
    }
  } catch (err) {
    console.warn('Customer booking AI voice fallback to browser TTS:', err?.message || err);
  }

  fallbackBrowserSpeak(speechText, lang);
  return false;
}
