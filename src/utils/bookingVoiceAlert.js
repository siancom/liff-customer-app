// 🔔 Customer App Booking Confirmation Chime + Lifelike Thai Gemini AI Voice
const VOICE_TTS_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisLotteryVoice';

let _custAudioCtx = null;
let _custActiveAudio = null;

function getCustAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!_custAudioCtx) _custAudioCtx = new Ctx();
  if (_custAudioCtx.state === 'suspended') _custAudioCtx.resume().catch(() => {});
  return _custAudioCtx;
}

export function playCustomerBookingChime() {
  try {
    const ctx = getCustAudioCtx();
    if (!ctx) return;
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
      gain.gain.linearRampToValueAtTime(0.22, now + t + 0.025);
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

function formatSpokenDate(dateStr) {
  if (!dateStr) return '';
  const m = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const day = Number(m[3]);
    const monthIdx = Number(m[2]) - 1;
    if (day >= 1 && monthIdx >= 0 && monthIdx < 12) {
      return `วันที่ ${day} ${THAI_MONTHS_SPOKEN[monthIdx]}`;
    }
  }
  return '';
}

function formatSpokenTime(timeStr) {
  if (!timeStr) return '';
  const m = String(timeStr).match(/(\d{1,2}):(\d{2})/);
  if (!m) return `เวลา ${timeStr}`;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  return mm > 0 ? `เวลา ${hh} นาฬิกา ${mm} นาที` : `เวลา ${hh} นาฬิกา`;
}

export async function speakCustomerBookingConfirmation(ticket, kind = 'new') {
  playCustomerBookingChime();

  const name = String(ticket?.customerName || '').trim();
  const branch = String(ticket?.branch || '').replace(/^สาขา/, '').trim();
  const datePart = formatSpokenDate(ticket?.date);
  const timePart = formatSpokenTime(ticket?.time);

  const speechText =
    kind === 'reschedule'
      ? `เลื่อนเวลานัดหมายเรียบร้อยแล้วค่ะ ${name ? `คุณ${name}` : ''} เปลี่ยนเป็น ${datePart} ${timePart} ${branch ? `สาขา${branch}` : ''} แล้วพบกันที่ไอริสคลินิกนะคะ`.replace(/\s+/g, ' ').trim()
      : `จองคิวสำเร็จแล้วค่ะ ขอบคุณ${name ? `คุณ${name}` : 'ค่ะ'} นัดหมาย ${datePart} ${timePart} ${branch ? `สาขา${branch}` : ''} แล้วพบกันที่ไอริสคลินิกนะคะ`.replace(/\s+/g, ' ').trim();

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch(VOICE_TTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: speechText, mood: 'booking_customer' }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const json = await res.json().catch(() => ({}));
    if (res.ok && json.ok && json.audioBase64) {
      if (_custActiveAudio) {
        try {
          _custActiveAudio.pause();
        } catch {}
      }
      const audio = new Audio(`data:${json.mimeType || 'audio/wav'};base64,${json.audioBase64}`);
      audio.volume = 1.0;
      _custActiveAudio = audio;
      await audio.play();
      return true;
    }
  } catch (err) {
    console.warn('Customer booking AI voice skipped:', err?.message || err);
  }
  return false;
}
