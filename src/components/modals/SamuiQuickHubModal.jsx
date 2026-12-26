import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Ship,
  Waves,
  PhoneCall,
  MapPin,
  ExternalLink,
  Clock,
  RefreshCw,
  ArrowLeftRight,
  AlertTriangle,
  Sparkles,
  Loader2,
} from 'lucide-react';

const MARINE_API_URL =
  'https://marine-api.open-meteo.com/v1/marine?latitude=9.5357&longitude=100.0417&hourly=wave_height,wave_period,sea_level_height_msl&current=wave_height,wave_period,sea_level_height_msl&timezone=Asia%2FBangkok&forecast_days=2';

const FERRY_OPERATORS = [
  {
    id: 'seatran',
    name: 'Seatran Ferry (ซีทรานเฟอร์รี่)',
    badge: 'ท่าเรือหน้าทอน ↔ ดอนสัก',
    duration: 'ประมาณ 1 ชม. 30 นาที',
    phone: '1381',
    phoneDisplay: '1381',
    website: 'https://www.seatranferry.com',
    accent: 'from-sky-500 to-blue-600',
    pillBg: 'bg-sky-50 text-sky-700 border-sky-200',
    fromSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    toSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
  },
  {
    id: 'raja',
    name: 'Raja Ferry (ราชาเฟอร์รี่)',
    badge: 'ท่าเรือลิปะน้อย ↔ ดอนสัก',
    duration: 'ประมาณ 1 ชม. 30 นาที',
    phone: '022768211',
    phoneDisplay: '02-276-8211',
    website: 'https://www.rajaferryport.com',
    accent: 'from-amber-500 to-orange-500',
    pillBg: 'bg-amber-50 text-amber-700 border-amber-200',
    fromSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
    toSamui: ['05:00', '06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'],
  },
  {
    id: 'lomprayah',
    name: 'Lomprayah (ลมพระยา เรือเร็ว)',
    badge: 'หน้าทอน / พระลาน ↔ พะงัน / เกาะเต่า / ชุมพร',
    duration: 'พะงัน 30 นาที • เกาะเต่า 1.45 ชม.',
    phone: '077427765',
    phoneDisplay: '077-427-765',
    website: 'https://www.lomprayah.com',
    accent: 'from-teal-500 to-emerald-600',
    pillBg: 'bg-teal-50 text-teal-700 border-teal-200',
    fromSamui: ['08:00', '11:15', '12:30', '16:30'],
    toSamui: ['07:00', '11:00', '13:00', '16:20'],
  },
];

const EMERGENCY_CONTACTS = [
  {
    name: 'เหตุด่วนเหตุร้าย (ตำรวจ)',
    phone: '191',
    sub: 'แจ้งเหตุ 24 ชม.',
    icon: '🚓',
    urgent: true,
  },
  {
    name: 'เจ็บป่วยฉุกเฉิน / รถพยาบาล',
    phone: '1669',
    sub: 'กู้ชีพฉุกเฉิน 24 ชม.',
    icon: '🚑',
    urgent: true,
  },
  {
    name: 'ตำรวจท่องเที่ยวเกาะสมุย',
    phone: '1155',
    sub: 'ช่วยเหลือคนไทย & ต่างชาติ 24 ชม.',
    icon: '👮',
    urgent: false,
  },
  {
    name: 'การไฟฟ้าส่วนภูมิภาคสมุย (PEA)',
    phone: '1129',
    sub: 'แจ้งไฟดับ / เหตุขัดข้อง 24 ชม.',
    icon: '⚡',
    urgent: false,
  },
];

const SAMUI_PLACES = [
  {
    name: 'โรงพยาบาลเกาะสมุย (หน้าทอน)',
    phone: '077913200',
    phoneDisplay: '077-913-200',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Koh+Samui+Hospital',
    icon: '🏥',
  },
  {
    name: 'โรงพยาบาลกรุงเทพสมุย (เฉวง)',
    phone: '077429500',
    phoneDisplay: '077-429-500',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Bangkok+Hospital+Samui',
    icon: '🏥',
  },
  {
    name: 'รพ.ไทยอินเตอร์เนชั่นแนล สมุย',
    phone: '077245721',
    phoneDisplay: '077-245-721',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Thai+International+Hospital+Samui',
    icon: '🏥',
  },
  {
    name: 'สนามบินนานาชาติสมุย (USM)',
    phone: '077428500',
    phoneDisplay: '077-428-500',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Samui+International+Airport',
    icon: '✈️',
  },
];

function getNextDeparture(times) {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (const t of times) {
    const [h, m] = t.split(':').map(Number);
    const depMin = h * 60 + m;
    if (depMin > nowMin) {
      const diff = depMin - nowMin;
      const hrs = Math.floor(diff / 60);
      const mins = diff % 60;
      return {
        time: t,
        tomorrow: false,
        countdown: hrs > 0 ? `อีก ${hrs} ชม. ${mins} นาที` : `อีก ${mins} นาที`,
      };
    }
  }
  return {
    time: times[0],
    tomorrow: true,
    countdown: 'พรุ่งนี้รอบแรก',
  };
}

function getWaveBadge(waveHeight) {
  if (waveHeight == null) return { label: 'กำลังโหลด...', cls: 'bg-slate-100 text-slate-600' };
  if (waveHeight < 0.6) {
    return { label: 'ทะเลเรียบ เหมาะวิ่งหาด & เล่นน้ำ', cls: 'bg-emerald-100 text-emerald-700' };
  }
  if (waveHeight < 1.25) {
    return { label: 'คลื่นเล็กน้อย-ปานกลาง เดินเรือปกติ', cls: 'bg-sky-100 text-sky-700' };
  }
  return { label: 'คลื่นลมค่อนข้างแรง ควรเช็กรอบเรือ', cls: 'bg-amber-100 text-amber-800' };
}

export default function SamuiQuickHubModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('ferry'); // 'ferry' | 'tide' | 'emergency'
  const [direction, setDirection] = useState('fromSamui'); // 'fromSamui' | 'toSamui'
  const [marineData, setMarineData] = useState(null);
  const [loadingMarine, setLoadingMarine] = useState(false);
  const [marineError, setMarineError] = useState('');

  const fetchMarine = async () => {
    setLoadingMarine(true);
    setMarineError('');
    try {
      const res = await fetch(MARINE_API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      setMarineData(json);
    } catch (err) {
      setMarineError('ไม่สามารถดึงข้อมูลคลื่นและระดับน้ำทะเลได้ในขณะนี้');
    } finally {
      setLoadingMarine(false);
    }
  };

  useEffect(() => {
    if (isOpen && !marineData && !loadingMarine) {
      fetchMarine();
    }
  }, [isOpen]);

  const todayTideSummary = useMemo(() => {
    if (!marineData?.hourly?.time || !marineData?.hourly?.sea_level_height_msl) return null;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentHour = now.getHours();

    const hours = [];
    for (let i = 0; i < marineData.hourly.time.length; i++) {
      const ts = marineData.hourly.time[i];
      if (!ts.startsWith(todayStr)) continue;
      const hr = parseInt(ts.slice(11, 13), 10);
      const level = marineData.hourly.sea_level_height_msl[i];
      const wave = marineData.hourly.wave_height?.[i];
      hours.push({ hour: hr, label: `${String(hr).padStart(2, '0')}:00`, level, wave, isNow: hr === currentHour });
    }
    if (hours.length === 0) return null;

    let high = hours[0];
    let low = hours[0];
    for (const h of hours) {
      if (h.level > high.level) high = h;
      if (h.level < low.level) low = h;
    }
    const minVal = low.level;
    const maxVal = high.level;
    const span = Math.max(0.05, maxVal - minVal);

    return { hours, high, low, minVal, span };
  }, [marineData]);

  if (!isOpen) return null;

  const currentWave = marineData?.current?.wave_height;
  const currentPeriod = marineData?.current?.wave_period;
  const currentSeaLevel = marineData?.current?.sea_level_height_msl;
  const waveBadge = getWaveBadge(currentWave);

  return (
    <div
      className="fixed inset-0 z-[105] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] bg-gradient-to-b from-[#eefaff] via-[#f6fbff] to-[#fffaf2] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-cyan-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-500 via-sky-500 to-teal-500 px-5 pt-5 pb-4 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-cyan-100 uppercase tracking-wider mb-1">
            <Ship size={14} />
            <span>Samui Local Quick Hub</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">คู่มือคนสมุย (Samui Hub)</h2>
          <p className="text-xs text-white/90 mt-1">
            เช็กรอบเรือเฟอร์รี่ • น้ำขึ้น-น้ำลง &amp; คลื่นทะเล • เบอร์ฉุกเฉินบนเกาะ
          </p>

          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1.5 mt-3.5 bg-white/20 backdrop-blur-md p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveTab('ferry')}
              className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'ferry' ? 'bg-white text-sky-700 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Ship size={13} /> รอบเรือ
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tide')}
              className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'tide' ? 'bg-white text-teal-700 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <Waves size={13} /> น้ำขึ้น-ลง
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('emergency')}
              className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1 ${
                activeTab === 'emergency' ? 'bg-white text-rose-600 shadow-xs' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              <PhoneCall size={13} /> ฉุกเฉิน
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 space-y-3.5">
          {/* TAB 1: FERRY TIMETABLE */}
          {activeTab === 'ferry' && (
            <>
              <div className="bg-white rounded-2xl p-2 border border-sky-100 shadow-xs flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDirection('fromSamui')}
                  className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-black transition-all ${
                    direction === 'fromSamui'
                      ? 'bg-sky-500 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-sky-50'
                  }`}
                >
                  🏝️ ออกจากสมุย → ฝั่ง
                </button>
                <ArrowLeftRight size={14} className="text-sky-400 shrink-0" />
                <button
                  type="button"
                  onClick={() => setDirection('toSamui')}
                  className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-black transition-all ${
                    direction === 'toSamui'
                      ? 'bg-teal-500 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-teal-50'
                  }`}
                >
                  🚢 จากฝั่ง → เกาะสมุย
                </button>
              </div>

              {FERRY_OPERATORS.map((op) => {
                const times = op[direction];
                const next = getNextDeparture(times);
                return (
                  <div
                    key={op.id}
                    className="bg-white rounded-3xl p-4 shadow-sm border border-slate-100 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-black text-slate-800">{op.name}</h3>
                        <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                          {op.badge} • {op.duration}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] font-black px-2.5 py-1 rounded-full border shrink-0 ${op.pillBg}`}
                      >
                        <Clock size={10} className="inline mr-1 -mt-0.5" />
                        รอบถัดไป {next.time}
                      </span>
                    </div>

                    <div className="bg-slate-50 rounded-2xl px-3 py-2 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500 font-bold">
                        {next.tomorrow ? 'หมดรอบวันนี้แล้ว' : 'เรือออกรอบถัดไป'}
                      </span>
                      <span className="font-black text-sky-700">
                        {next.time} น. ({next.countdown})
                      </span>
                    </div>

                    {/* All times chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {times.map((t) => {
                        const isNext = !next.tomorrow && t === next.time;
                        return (
                          <span
                            key={t}
                            className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${
                              isNext
                                ? 'bg-sky-500 text-white border-sky-500 shadow-xs'
                                : 'bg-white text-slate-600 border-slate-200'
                            }`}
                          >
                            {t}
                          </span>
                        );
                      })}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <a
                        href={`tel:${op.phone}`}
                        className="flex-1 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <PhoneCall size={13} /> โทร {op.phoneDisplay}
                      </a>
                      <a
                        href={op.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex-1 py-2 rounded-xl bg-gradient-to-r ${op.accent} text-white text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95 shadow-xs`}
                      >
                        <ExternalLink size={13} /> จองตั๋ว / เช็กสด
                      </a>
                    </div>
                  </div>
                );
              })}

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2 text-[11px] text-amber-800">
                <AlertTriangle size={15} className="shrink-0 mt-0.5 text-amber-500" />
                <p>
                  ตารางเวลาข้างต้นเป็นรอบมาตรฐาน อาจมีการปรับเปลี่ยนตามสภาพอากาศหรือเทศกาล แนะนำกดปุ่ม <b>จองตั๋ว / เช็กสด</b> หรือโทรยืนยันก่อนเดินทางค่ะ
                </p>
              </div>
            </>
          )}

          {/* TAB 2: TIDE & MARINE */}
          {activeTab === 'tide' && (
            <>
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-cyan-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-800">🌊 สภาพทะเลเกาะสมุย (สด)</h3>
                    <p className="text-[10px] text-slate-400">พิกัดหาดเฉวง • อัปเดตจาก Open-Meteo Marine</p>
                  </div>
                  <button
                    type="button"
                    onClick={fetchMarine}
                    disabled={loadingMarine}
                    className="w-8 h-8 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center hover:bg-cyan-100 active:scale-95"
                    aria-label="รีเฟรช"
                  >
                    <RefreshCw size={14} className={loadingMarine ? 'animate-spin' : ''} />
                  </button>
                </div>

                {loadingMarine && !marineData ? (
                  <div className="py-10 flex flex-col items-center justify-center text-cyan-600 gap-2">
                    <Loader2 size={24} className="animate-spin" />
                    <span className="text-xs font-bold">กำลังโหลดข้อมูลคลื่นและระดับน้ำ...</span>
                  </div>
                ) : marineError ? (
                  <div className="py-6 text-center text-xs text-rose-500 font-bold">{marineError}</div>
                ) : (
                  <>
                    <div className="mb-3">
                      <span className={`inline-block text-[11px] font-black px-3 py-1 rounded-full ${waveBadge.cls}`}>
                        {waveBadge.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-4">
                      <div className="bg-cyan-50/80 rounded-2xl p-2.5 text-center border border-cyan-100">
                        <p className="text-[10px] font-bold text-cyan-700">ความสูงคลื่น</p>
                        <p className="text-lg font-black text-cyan-900 mt-0.5">
                          {currentWave != null ? `${currentWave.toFixed(2)} ม.` : '-'}
                        </p>
                      </div>
                      <div className="bg-sky-50/80 rounded-2xl p-2.5 text-center border border-sky-100">
                        <p className="text-[10px] font-bold text-sky-700">ระดับน้ำ (MSL)</p>
                        <p className="text-lg font-black text-sky-900 mt-0.5">
                          {currentSeaLevel != null ? `${currentSeaLevel >= 0 ? '+' : ''}${currentSeaLevel.toFixed(2)} ม.` : '-'}
                        </p>
                      </div>
                      <div className="bg-teal-50/80 rounded-2xl p-2.5 text-center border border-teal-100">
                        <p className="text-[10px] font-bold text-teal-700">คาบคลื่น</p>
                        <p className="text-lg font-black text-teal-900 mt-0.5">
                          {currentPeriod != null ? `${currentPeriod.toFixed(1)} วิ` : '-'}
                        </p>
                      </div>
                    </div>

                    {todayTideSummary && (
                      <>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          <div className="bg-gradient-to-br from-sky-50 to-blue-50 border border-sky-200 rounded-2xl p-3">
                            <p className="text-[10px] font-bold text-sky-600">⬆️ น้ำขึ้นสูงสุดวันนี้</p>
                            <p className="text-base font-black text-sky-900 mt-0.5">
                              {todayTideSummary.high.label} น.
                            </p>
                            <p className="text-[10px] text-sky-700">
                              ระดับ {todayTideSummary.high.level >= 0 ? '+' : ''}
                              {todayTideSummary.high.level.toFixed(2)} ม.
                            </p>
                          </div>
                          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-3">
                            <p className="text-[10px] font-bold text-amber-600">⬇️ น้ำลงต่ำสุดวันนี้</p>
                            <p className="text-base font-black text-amber-900 mt-0.5">
                              {todayTideSummary.low.label} น.
                            </p>
                            <p className="text-[10px] text-amber-700">
                              เหมาะวิ่งหาด • {todayTideSummary.low.level >= 0 ? '+' : ''}
                              {todayTideSummary.low.level.toFixed(2)} ม.
                            </p>
                          </div>
                        </div>

                        {/* 24-Hour Mini Bar Chart */}
                        <div>
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-2">
                            <span>กราฟระดับน้ำทะเลวันนี้ (00:00 – 23:00 น.)</span>
                            <span className="text-cyan-600">แท่งสีเข้ม = ชั่วโมงปัจจุบัน</span>
                          </div>
                          <div className="h-24 bg-slate-50 rounded-2xl p-2.5 flex items-end gap-0.5 border border-slate-100">
                            {todayTideSummary.hours.map((h) => {
                              const pct = Math.max(
                                15,
                                Math.round(((h.level - todayTideSummary.minVal) / todayTideSummary.span) * 100)
                              );
                              return (
                                <div
                                  key={h.hour}
                                  className="flex-1 flex flex-col items-center justify-end h-full group"
                                  title={`${h.label} น. : ${h.level.toFixed(2)} ม.`}
                                >
                                  <div
                                    style={{ height: `${pct}%` }}
                                    className={`w-full rounded-t-md transition-all ${
                                      h.isNow
                                        ? 'bg-gradient-to-t from-cyan-600 to-sky-400 shadow-xs'
                                        : 'bg-cyan-200/90'
                                    }`}
                                  />
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[9px] font-bold text-slate-400 px-1 mt-1">
                            <span>00:00</span>
                            <span>06:00</span>
                            <span>12:00</span>
                            <span>18:00</span>
                            <span>23:00</span>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {/* TAB 3: EMERGENCY & ESSENTIALS */}
          {activeTab === 'emergency' && (
            <>
              {/* Featured IRIS Clinic Samui Card */}
              <div className="bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 rounded-3xl p-4 text-white shadow-md">
                <div className="flex items-center gap-1.5 text-[10px] font-black text-teal-100 uppercase mb-1">
                  <Sparkles size={12} />
                  <span>ศูนย์ความงามไอริส เกาะสมุย (เฉวง)</span>
                </div>
                <h3 className="text-sm font-black">เปิดบริการ 11:00 – 21:00 น. (ปิดทุกวันอังคาร)</h3>
                <p className="text-[11px] text-white/90 mt-0.5">
                  กดนำทางมาร้าน หรือโทรสอบถามเส้นทางได้ทันทีค่ะ
                </p>
                <div className="flex gap-2 mt-3">
                  <a
                    href="https://maps.app.goo.gl/zqLgeQW5pTrRngPC6?g_st=ic"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 rounded-xl bg-white text-teal-700 text-[11px] font-black flex items-center justify-center gap-1.5 active:scale-95 shadow-xs"
                  >
                    <MapPin size={13} /> นำทาง Google Maps
                  </a>
                </div>
              </div>

              {/* Emergency Hotlines */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-rose-100 space-y-2.5">
                <h3 className="text-xs font-black text-rose-700">🚨 สายด่วนฉุกเฉิน (กดโทรออกทันที)</h3>
                <div className="grid grid-cols-2 gap-2">
                  {EMERGENCY_CONTACTS.map((c) => (
                    <a
                      key={c.phone}
                      href={`tel:${c.phone}`}
                      className={`p-3 rounded-2xl border flex flex-col justify-between active:scale-95 transition-all ${
                        c.urgent
                          ? 'bg-rose-50/80 border-rose-200 hover:bg-rose-100/70'
                          : 'bg-slate-50 border-slate-200 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg">{c.icon}</span>
                        <span
                          className={`text-sm font-black ${
                            c.urgent ? 'text-rose-600' : 'text-slate-800'
                          }`}
                        >
                          {c.phone}
                        </span>
                      </div>
                      <p className="text-[11px] font-black text-slate-800 mt-1.5 leading-snug">{c.name}</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">{c.sub}</p>
                    </a>
                  ))}
                </div>
              </div>

              {/* Hospitals & Airport */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-sky-100 space-y-2.5">
                <h3 className="text-xs font-black text-slate-800">🏥 โรงพยาบาล &amp; จุดสำคัญบนเกาะสมุย</h3>
                {SAMUI_PLACES.map((p) => (
                  <div
                    key={p.name}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-lg shrink-0">{p.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-slate-800 truncate">{p.name}</p>
                        <p className="text-[10px] text-slate-500">{p.phoneDisplay}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${p.phone}`}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 active:scale-95"
                      >
                        <PhoneCall size={11} /> โทร
                      </a>
                      <a
                        href={p.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-sky-100 text-sky-700 text-[10px] font-black flex items-center gap-1 active:scale-95"
                      >
                        <MapPin size={11} /> แผนที่
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

