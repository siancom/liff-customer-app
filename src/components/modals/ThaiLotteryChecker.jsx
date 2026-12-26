import React, { useEffect, useMemo, useState } from 'react';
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
} from 'lucide-react';

const LOTTERY_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/getThaiLottery';

const THAI_MONTHS = [
  'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
  'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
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
  // Generate 6 recent 1st & 16th draw dates prior to latestIso
  const base = latestIso ? new Date(`${latestIso}T12:00:00`) : new Date();
  const list = [{ key: 'latest', label: latestIso ? `งวดล่าสุด (${formatThaiDrawDate(latestIso)})` : 'งวดล่าสุด' }];
  const seen = new Set([latestIso || '']);
  let curY = base.getFullYear();
  let curM = base.getMonth() + 1; // 1..12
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
    if (!lotteryData?.prizes) return;
    const validTickets = ticketInputs.map((t) => t.replace(/\D/g, '')).filter((t) => t.length === 6);
    if (validTickets.length === 0) return;
    const results = validTickets.map((t) => checkTicketAgainstPrizes(t, lotteryData.prizes));
    setCheckResults(results);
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
          className="flex-1 bg-white/10 border border-amber-400/30 rounded-xl px-3 py-2 text-xs font-bold text-amber-100 focus:outline-none focus:border-amber-300"
        >
          {drawOptions.map((opt) => (
            <option key={opt.key} value={opt.key} className="bg-[#090e2c] text-white">
              {opt.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            const opt = drawOptions.find((o) => o.key === selectedDrawKey) || { key: 'latest' };
            fetchDraw(opt, true);
          }}
          className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
          title="อัปเดตผลสลากล่าสุด"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> รีเฟรช
        </button>
      </div>

      {/* Multi-Ticket Checker Card */}
      <form
        onSubmit={handleCheckNow}
        className="rounded-2xl bg-gradient-to-br from-amber-400/15 via-indigo-900/50 to-purple-900/40 border border-amber-400/35 p-4 space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket size={17} className="text-amber-300" />
            <span className="text-xs font-black text-amber-200">ตรวจสลากกินแบ่งรัฐบาล (6 หลัก)</span>
          </div>
          {ticketInputs.length < 10 && (
            <button
              type="button"
              onClick={handleAddTicketRow}
              className="text-[11px] font-bold text-amber-300 hover:text-amber-200 flex items-center gap-0.5 cursor-pointer"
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
                  className="w-full bg-[#090e2c]/80 border border-amber-300/30 focus:border-amber-300 rounded-xl px-3.5 py-2.5 text-base font-black tracking-[0.25em] text-amber-200 placeholder:tracking-normal placeholder:font-medium placeholder:text-xs placeholder:text-indigo-300/60 focus:outline-none"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-indigo-300/70">
                  {val.length}/6
                </span>
              </div>
              {ticketInputs.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveTicketRow(idx)}
                  className="w-9 h-9 rounded-xl bg-white/10 hover:bg-rose-500/30 text-rose-300 flex items-center justify-center shrink-0 cursor-pointer"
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
          disabled={loading || !prizes || ticketInputs.every((t) => t.length < 6)}
          className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:brightness-105 text-[#090e2c] font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-40 cursor-pointer"
        >
          <Search size={16} /> ตรวจรางวัลทันที
        </button>

        {/* Check Results */}
        {checkResults && (
          <div className="pt-2 border-t border-white/10 space-y-2.5 animate-in fade-in">
            {grandTotalWin > 0 ? (
              <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 p-3 text-center space-y-1.5">
                <div className="text-sm font-black text-emerald-300">
                  🎉 ยินดีด้วยค่ะ! คุณถูกรางวัลรวม ฿{grandTotalWin.toLocaleString()}!
                </div>
                <p className="text-[11px] text-emerald-100/90">
                  เฮงรับทรัพย์แล้ว แวะมาเติมออร่าความสวยฉลองที่ IRIS เกาะสมุยกันนะคะ ✨
                </p>
                {onNavigateShop && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      onNavigateShop();
                    }}
                    className="mt-1 px-4 py-1.5 rounded-full bg-amber-400 text-[#090e2c] text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag size={13} /> ช้อปฉลองรับทรัพย์
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-white/5 border border-white/15 p-3 text-center space-y-1.5">
                <div className="text-xs font-black text-indigo-100">
                  💖 ยังไม่ถูกรางวัลในงวดนี้ ไม่เป็นไรนะคะ งวดหน้าเอาใหม่!
                </div>
                <button
                  type="button"
                  onClick={onSwitchToTarot}
                  className="px-3.5 py-1.5 rounded-full bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-200 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles size={12} /> ลองเปิดไพ่ยิปซีเช็กโชคลาภงวดหน้า
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              {checkResults.map((r, i) => (
                <div
                  key={`${r.ticket}-${i}`}
                  className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 ${
                    r.wins.length > 0
                      ? 'bg-emerald-500/15 border-emerald-400/40'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div>
                    <div className="text-sm font-black tracking-widest text-white">{r.ticket}</div>
                    {r.wins.length > 0 ? (
                      <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 size={12} /> {r.wins.map((w) => w.title).join(' + ')}
                      </div>
                    ) : (
                      <div className="text-[10.5px] text-indigo-300/80">ไม่ถูกรางวัล</div>
                    )}
                  </div>
                  {r.totalPrize > 0 && (
                    <span className="text-xs font-black text-amber-300 shrink-0">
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
        <div className="py-10 text-center space-y-2 text-indigo-200">
          <Loader2 size={26} className="animate-spin mx-auto text-amber-300" />
          <div className="text-xs font-bold">กำลังดึงผลสลากจากสำนักงานสลากกินแบ่งรัฐบาล...</div>
        </div>
      ) : errorMsg ? (
        <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 p-4 text-center space-y-2">
          <AlertCircle size={22} className="text-rose-300 mx-auto" />
          <div className="text-xs font-bold text-rose-200">{errorMsg}</div>
        </div>
      ) : prizes ? (
        <div className="space-y-3">
          {/* Header Date */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-amber-200">
              ผลสลากงวดวันที่ {formatThaiDrawDate(lotteryData.date)}
            </span>
            {lotteryData.pdfUrl && (
              <a
                href={lotteryData.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[10.5px] font-bold text-sky-300 hover:underline flex items-center gap-1"
              >
                ใบตรวจทางการ (PDF) <ExternalLink size={10} />
              </a>
            )}
          </div>

          {/* 1st Prize */}
          <div className="rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-amber-500/20 border border-amber-400/40 p-4 text-center">
            <div className="text-[11px] font-bold text-amber-200">
              🏆 รางวัลที่ 1 (รางวัลละ ฿{Number(prizes.first?.price || 6000000).toLocaleString()})
            </div>
            <div className="text-3xl font-black tracking-[0.2em] text-amber-300 mt-1 drop-shadow">
              {prizes.first?.numbers?.[0] || '------'}
            </div>
          </div>

          {/* 3-Digit Front / Back & 2-Digit */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5 text-center">
              <div className="text-[10px] font-bold text-indigo-200">เลขหน้า 3 ตัว</div>
              <div className="text-sm font-black text-white mt-1 space-x-1.5">
                {(prizes.last3f?.numbers || []).map((n) => (
                  <span key={n} className="inline-block tracking-wider">{n}</span>
                ))}
              </div>
              <div className="text-[9.5px] text-amber-300/80 mt-0.5">฿4,000</div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-2.5 text-center">
              <div className="text-[10px] font-bold text-indigo-200">เลขท้าย 3 ตัว</div>
              <div className="text-sm font-black text-white mt-1 space-x-1.5">
                {(prizes.last3b?.numbers || []).map((n) => (
                  <span key={n} className="inline-block tracking-wider">{n}</span>
                ))}
              </div>
              <div className="text-[9.5px] text-amber-300/80 mt-0.5">฿4,000</div>
            </div>

            <div className="rounded-2xl bg-amber-400/15 border border-amber-400/35 p-2.5 text-center">
              <div className="text-[10px] font-bold text-amber-200">เลขท้าย 2 ตัว</div>
              <div className="text-xl font-black text-amber-300 mt-0.5 tracking-widest">
                {prizes.last2?.numbers?.[0] || '--'}
              </div>
              <div className="text-[9.5px] text-amber-200/80">฿2,000</div>
            </div>
          </div>

          {/* Expandable Near-1st & Prizes 2–5 */}
          <button
            type="button"
            onClick={() => setShowMorePrizes((v) => !v)}
            className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-indigo-200 flex items-center justify-center gap-1.5 cursor-pointer"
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
                  <div key={p.key} className="rounded-2xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-black text-amber-200">
                      <span>{p.title} ({p.numbers.length} รางวัล)</span>
                      <span>฿{Number(p.price || 0).toLocaleString()}</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {p.numbers.map((num, idx) => (
                        <div
                          key={`${num}-${idx}`}
                          className="text-center py-1 rounded-lg bg-[#090e2c]/70 border border-white/5 text-xs font-bold tracking-wider text-indigo-100"
                        >
                          {num}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Official Disclaimer (App Store / Play Store Compliant) */}
          <p className="text-[10px] text-center text-indigo-300/70 leading-relaxed pt-1">
            ข้อมูลอ้างอิงจากสำนักงานสลากกินแบ่งรัฐบาล (glo.or.th) เพื่อความสะดวกในการตรวจสอบเท่านั้น
            กรุณาตรวจสอบกับใบตรวจรางวัลทางการอีกครั้ง
          </p>
        </div>
      ) : null}
    </div>
  );
}
