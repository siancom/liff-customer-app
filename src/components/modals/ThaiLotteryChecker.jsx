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
} from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

// ==================== WEB AUDIO LOTTERY SFX ENGINE ====================
let _lottoAudioCtx = null;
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

function playSlotTick(pitchIndex = 0) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520 + (pitchIndex % 6) * 48, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.032);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);
  } catch {}
}

function playReelLock(reelIndex = 0) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const baseFreq = 587.33 + reelIndex * 55; // ascending bright chime
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.09);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  } catch {}
}

function playWinFanfare(isJackpot = false) {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + 0.02;

    // Bright celebratory fanfare notes (C5 E5 G5 C6 ... + extra golden shimmer for jackpot)
    const notes = isJackpot
      ? [
          { f: 523.25, t: 0.0, d: 0.14, v: 0.16, type: 'triangle' },
          { f: 659.25, t: 0.11, d: 0.14, v: 0.16, type: 'triangle' },
          { f: 783.99, t: 0.22, d: 0.14, v: 0.17, type: 'triangle' },
          { f: 1046.5, t: 0.34, d: 0.28, v: 0.2, type: 'triangle' },
          { f: 783.99, t: 0.56, d: 0.12, v: 0.15, type: 'triangle' },
          { f: 1046.5, t: 0.68, d: 0.45, v: 0.22, type: 'triangle' },
          { f: 1318.5, t: 0.72, d: 0.45, v: 0.16, type: 'sine' },
          { f: 1567.98, t: 0.78, d: 0.5, v: 0.14, type: 'sine' },
        ]
      : [
          { f: 523.25, t: 0.0, d: 0.13, v: 0.15, type: 'triangle' },
          { f: 659.25, t: 0.11, d: 0.13, v: 0.15, type: 'triangle' },
          { f: 783.99, t: 0.22, d: 0.15, v: 0.16, type: 'triangle' },
          { f: 1046.5, t: 0.35, d: 0.36, v: 0.19, type: 'sine' },
          { f: 1318.5, t: 0.42, d: 0.34, v: 0.12, type: 'sine' },
        ];

    notes.forEach(({ f, t, d, v, type }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(v, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });

    // Coin shower dings
    const coinCount = isJackpot ? 9 : 4;
    for (let i = 0; i < coinCount; i++) {
      const t = (isJackpot ? 0.55 : 0.38) + i * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1950 + (i % 3) * 320, now + t);
      osc.frequency.exponentialRampToValueAtTime(2800 + (i % 2) * 300, now + t + 0.09);
      gain.gain.setValueAtTime(0.075, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.13);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + 0.15);
    }
  } catch {}
}

function playMissSound() {
  try {
    const ctx = getLottoAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + 0.02;

    // Playful game-show "wah-wah-waaaah" descending tones
    const steps = [
      { f1: 370, f2: 349.23, t: 0.0, d: 0.22, v: 0.13 },
      { f1: 349.23, f2: 329.63, t: 0.24, d: 0.22, v: 0.13 },
      { f1: 329.63, f2: 261.63, t: 0.48, d: 0.52, v: 0.15 },
    ];
    steps.forEach(({ f1, f2, t, d, v }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f1, now + t);
      osc.frequency.exponentialRampToValueAtTime(f2, now + t + d);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(950, now + t);
      filter.frequency.exponentialRampToValueAtTime(420, now + t + d);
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

// ==================== SLOT-MACHINE DIGIT REELS ====================
function SlotDigits({
  value = '',
  spinKey = 0,
  size = 'lg', // 'lg' | 'md' | 'sm'
  soundEnabled = true,
  playAudio = false,
  baseDelayMs = 260,
  stepDelayMs = 155,
  accent = 'purple', // 'purple' | 'rose' | 'slate'
}) {
  const targetDigits = String(value || '').split('');
  const [displayDigits, setDisplayDigits] = useState(targetDigits);
  const [lockedCount, setLockedCount] = useState(0);

  useEffect(() => {
    if (!targetDigits.length) return undefined;
    let cancelled = false;
    setLockedCount(0);

    const startTime = performance.now();
    let tickCounter = 0;
    let lastLocked = 0;

    const timer = setInterval(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      let newLocked = 0;
      const next = targetDigits.map((ch, idx) => {
        if (!/\d/.test(ch)) {
          newLocked += 1;
          return ch;
        }
        const lockAt = baseDelayMs + idx * stepDelayMs;
        if (elapsed >= lockAt) {
          newLocked += 1;
          return ch;
        }
        return String((Math.floor(Math.random() * 10) + tickCounter + idx) % 10);
      });

      setDisplayDigits(next);
      setLockedCount(newLocked);

      if (playAudio && soundEnabled) {
        if (newLocked > lastLocked) {
          playReelLock(newLocked - 1);
        } else if (tickCounter % 2 === 0) {
          playSlotTick(tickCounter);
        }
      }
      lastLocked = newLocked;
      tickCounter += 1;

      if (newLocked >= targetDigits.length) {
        clearInterval(timer);
      }
    }, 52);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, spinKey]);

  const sizeClass =
    size === 'lg'
      ? 'w-10 h-12 sm:w-11 sm:h-14 text-2xl sm:text-3xl rounded-xl'
      : size === 'md'
        ? 'w-8 h-10 text-xl rounded-xl'
        : 'w-6 h-8 text-sm rounded-lg';

  const colorMap = {
    purple: {
      spinning: 'bg-purple-100/90 border-purple-300 text-purple-600',
      locked: 'bg-white border-amber-300 text-purple-800 shadow-sm shadow-amber-200/70',
    },
    rose: {
      spinning: 'bg-rose-100/90 border-rose-300 text-rose-500',
      locked: 'bg-white border-rose-300 text-rose-600 shadow-sm shadow-rose-100',
    },
    slate: {
      spinning: 'bg-slate-100 border-purple-200 text-purple-500',
      locked: 'bg-white border-purple-200 text-slate-800 shadow-2xs',
    },
  };
  const palette = colorMap[accent] || colorMap.purple;

  return (
    <div className="inline-flex items-center justify-center gap-1 sm:gap-1.5">
      {displayDigits.map((digit, idx) => {
        const isLocked = idx < lockedCount;
        return (
          <span
            key={idx}
            className={`relative inline-flex items-center justify-center font-black border overflow-hidden select-none transition-all duration-150 ${sizeClass} ${
              isLocked ? `${palette.locked} scale-100` : `${palette.spinning} scale-[0.97]`
            }`}
            style={{
              boxShadow: isLocked
                ? 'inset 0 2px 3px rgba(255,255,255,0.9), inset 0 -2px 4px rgba(139,92,246,0.08), 0 2px 6px rgba(168,85,247,0.12)'
                : 'inset 0 4px 6px rgba(15,23,42,0.10), inset 0 -4px 6px rgba(15,23,42,0.10)',
            }}
          >
            <span
              className={`inline-block transition-transform duration-150 ${
                isLocked ? 'translate-y-0 blur-0' : 'animate-pulse blur-[0.4px]'
              }`}
            >
              {digit}
            </span>
          </span>
        );
      })}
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

function checkTicketAgainstPrizes(ticket6, prizes) {
  const num = String(ticket6 || '').replace(/\D/g, '');
  if (num.length !== 6 || !prizes) return { ticket: num, wins: [], totalPrize: 0 };

  const wins = [];
  const addIfMatch = (prizeObj, checkFn) => {
    if (!prizeObj || !Array.isArray(prizeObj.numbers)) return;
    if (checkFn(prizeObj.numbers)) {
      wins.push({
        title: prizeObj.title,
        price: Number(prizeObj.price || 0),
      });
    }
  };

  addIfMatch(prizes.first, (arr) => arr.includes(num));
  addIfMatch(prizes.near1, (arr) => arr.includes(num));
  addIfMatch(prizes.second, (arr) => arr.includes(num));
  addIfMatch(prizes.third, (arr) => arr.includes(num));
  addIfMatch(prizes.fourth, (arr) => arr.includes(num));
  addIfMatch(prizes.fifth, (arr) => arr.includes(num));
  addIfMatch(prizes.last3f, (arr) => arr.includes(num.slice(0, 3)));
  addIfMatch(prizes.last3b, (arr) => arr.includes(num.slice(-3)));
  addIfMatch(prizes.last2, (arr) => arr.includes(num.slice(-2)));

  const totalPrize = wins.reduce((sum, w) => sum + w.price, 0);
  return { ticket: num, wins, totalPrize };
}

export default function ThaiLotteryChecker({ onSwitchToTarot, onNavigateShop, onClose }) {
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
    };
  }, []);

  const runAnimatedCheck = useCallback((validTickets, currentPrizes) => {
    if (!validTickets.length || !currentPrizes) return;
    if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
    if (soundEnabledRef.current) getLottoAudioCtx();

    const results = validTickets.map((t) => checkTicketAgainstPrizes(t, currentPrizes));
    const totalWin = results.reduce((s, r) => s + r.totalPrize, 0);

    setCheckResults(null);
    setSpinningTicketNum(validTickets[0]);
    setCheckSpinKey((k) => k + 1);
    setIsSpinningCheck(true);

    // Reveal verdict right after the 6 slot reels finish locking in
    checkTimerRef.current = setTimeout(() => {
      setIsSpinningCheck(false);
      setCheckResults(results);
      if (soundEnabledRef.current) {
        if (totalWin > 0) {
          playWinFanfare(totalWin >= 100000);
        } else {
          playMissSound();
        }
      }
    }, 1320);
  }, []);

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

  const prizes = lotteryData?.prizes;

  return (
    <div className="space-y-4 pb-6">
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
              playReelLock(2);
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
                baseDelayMs={260}
                stepDelayMs={160}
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
              <div className="rounded-2xl bg-gradient-to-r from-purple-50/90 to-rose-50/70 border border-purple-200/80 p-3.5 text-center space-y-1.5">
                <div className="text-xs font-black text-slate-700">
                  😅 เสียดายจัง! ยังไม่ถูกรางวัลในงวดนี้ ไม่เป็นไรนะคะ งวดหน้าเอาใหม่! 💖
                </div>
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
              {checkResults.map((r, i) => (
                <div
                  key={`${r.ticket}-${i}`}
                  className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                    r.wins.length > 0
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div>
                    <div className="text-sm font-black tracking-widest text-slate-800">{r.ticket}</div>
                    {r.wins.length > 0 ? (
                      <div className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 size={12} /> {r.wins.map((w) => w.title).join(' + ')}
                      </div>
                    ) : (
                      <div className="text-[10.5px] text-slate-500">ไม่ถูกรางวัล</div>
                    )}
                  </div>
                  {r.totalPrize > 0 && (
                    <span className="text-xs font-black text-emerald-700 shrink-0">
                      +฿{r.totalPrize.toLocaleString()}
                    </span>
                  )}
                </div>
              ))}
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

          {/* 1st Prize (Slot-Machine Reveal on Open) */}
          <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-rose-50 to-purple-50 border border-amber-200 p-4 text-center shadow-2xs space-y-2">
            <div className="flex items-center justify-center gap-2">
              <span className="text-[11px] font-bold text-amber-800">
                🏆 รางวัลที่ 1 (รางวัลละ ฿{Number(prizes.first?.price || 6000000).toLocaleString()})
              </span>
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) getLottoAudioCtx();
                  setDrawSpinKey((k) => k + 1);
                }}
                className="text-[10px] font-black text-purple-600 hover:text-purple-800 bg-white/80 border border-purple-200 rounded-full px-2 py-0.5 cursor-pointer"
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
                baseDelayMs={220}
                stepDelayMs={150}
                accent="purple"
              />
            </div>
          </div>

          {/* 3-Digit Front / Back & 2-Digit (Slot-Machine Reveal) */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-white border border-purple-100 p-2.5 text-center shadow-2xs">
              <div className="text-[10px] font-bold text-slate-500">เลขหน้า 3 ตัว</div>
              <div className="mt-1.5 flex flex-col items-center gap-1">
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
                  />
                ))}
              </div>
              <div className="text-[9.5px] text-purple-600 font-bold mt-1">฿4,000</div>
            </div>

            <div className="rounded-2xl bg-white border border-purple-100 p-2.5 text-center shadow-2xs">
              <div className="text-[10px] font-bold text-slate-500">เลขท้าย 3 ตัว</div>
              <div className="mt-1.5 flex flex-col items-center gap-1">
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
                  />
                ))}
              </div>
              <div className="text-[9.5px] text-purple-600 font-bold mt-1">฿4,000</div>
            </div>

            <div className="rounded-2xl bg-gradient-to-b from-rose-50 to-pink-50 border border-rose-200 p-2.5 text-center shadow-2xs flex flex-col justify-between">
              <div className="text-[10px] font-bold text-rose-700">เลขท้าย 2 ตัว</div>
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
                      {p.numbers.map((num, idx) => (
                        <div
                          key={`${num}-${idx}`}
                          className="text-center py-1 rounded-xl bg-purple-50/70 border border-purple-100/80 text-xs font-bold tracking-wider text-slate-700"
                        >
                          {num}
                        </div>
                      ))}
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
  );
}
