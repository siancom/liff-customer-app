import React, { useEffect, useState } from 'react';
import {
  X,
  Sun,
  CloudRain,
  Wind,
  Droplets,
  MapPin,
  RefreshCw,
  Sparkles,
  ShoppingBag,
  Loader2,
  Umbrella,
  Navigation,
} from 'lucide-react';

const SAMUI_COORDS = { lat: 9.5357, lon: 100.0417, label: 'เกาะสมุย (เฉวง)' };

const THAI_DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

export function mapWmoWeather(code) {
  const c = Number(code);
  if (c === 0) return { emoji: '☀️', label: 'ท้องฟ้าแจ่มใส', rain: false };
  if (c <= 2) return { emoji: '⛅', label: 'มีเมฆบางส่วน', rain: false };
  if (c === 3) return { emoji: '☁️', label: 'มีเมฆมาก', rain: false };
  if (c <= 48) return { emoji: '🌫️', label: 'มีหมอก', rain: false };
  if (c <= 57) return { emoji: '🌦️', label: 'ฝนปรอยๆ', rain: true };
  if (c <= 67) return { emoji: '🌧️', label: 'ฝนตก', rain: true };
  if (c <= 82) return { emoji: '⛈️', label: 'ฝนฟ้าคะนอง', rain: true };
  return { emoji: '🌩️', label: 'พายุฝนฟ้าคะนอง', rain: true };
}

function getUvAdvice(uv) {
  const u = Number(uv || 0);
  if (u >= 8) {
    return {
      level: 'สูงมาก (อันตรายต่อผิว)',
      color: 'bg-rose-100 text-rose-700 border-rose-200',
      skinTip: 'รังสี UV แรงมาก! แนะนำทากันแดด SPF50+ PA++++ ให้ทั่วหน้าและลำคอ และทาซ้ำทุก 2 ชม. หากออกแดดค่ะ 🧴',
    };
  }
  if (u >= 6) {
    return {
      level: 'สูง',
      color: 'bg-orange-100 text-orange-700 border-orange-200',
      skinTip: 'แดดค่อนข้างแรง ควรทากันแดดก่อนออกบ้าน 15 นาที และบำรุงเติมความชุ่มชื้นหลังออกแดดนะคะ ✨',
    };
  }
  if (u >= 3) {
    return {
      level: 'ปานกลาง',
      color: 'bg-amber-100 text-amber-800 border-amber-200',
      skinTip: 'UV ปานกลาง ทากันแดดบางๆ ป้องกันฝ้า กระ และริ้วรอยก่อนวัยได้เลยค่ะ 🌿',
    };
  }
  return {
    level: 'ต่ำ (สบายผิว)',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    skinTip: 'ช่วงนี้แสงแดดอ่อนโยน เหมาะกับการออกไปเดินเล่นหรือวิ่งเอาหน้าสุดๆ ค่ะ 🏃‍♀️',
  };
}

export async function fetchOpenMeteo(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index` +
    `&hourly=temperature_2m,precipitation_probability,weather_code,uv_index` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max` +
    `&timezone=Asia%2FBangkok&forecast_days=6`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('ไม่สามารถโหลดข้อมูลอากาศได้');
  return res.json();
}

export default function SamuiWeatherModal({ isOpen, onClose, onNavigateShop, onOpenRunCampaign }) {
  const [coords, setCoords] = useState(SAMUI_COORDS);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadWeather = async (target = coords) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchOpenMeteo(target.lat, target.lon);
      setWeather(data);
    } catch (err) {
      setErrorMsg(err?.message || 'ไม่สามารถดึงข้อมูลพยากรณ์อากาศได้ชั่วคราว');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    loadWeather(coords);
  }, [isOpen, coords.lat, coords.lon]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('อุปกรณ์นี้ไม่รองรับ GPS');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setCoords({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          label: 'ตำแหน่งปัจจุบันของคุณ',
        });
      },
      () => {
        setLocating(false);
        setErrorMsg('ไม่สามารถอ่านพิกัด GPS ได้ แสดงสภาพอากาศเกาะสมุยแทนค่ะ');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  if (!isOpen) return null;

  const cur = weather?.current;
  const curWmo = mapWmoWeather(cur?.weather_code ?? 1);
  const uvVal = Number(cur?.uv_index ?? 0);
  const uvInfo = getUvAdvice(uvVal);

  // Next 6 hours slice
  const nextHours = (() => {
    if (!weather?.hourly?.time) return [];
    const nowMs = Date.now();
    const out = [];
    for (let i = 0; i < weather.hourly.time.length && out.length < 6; i++) {
      const t = weather.hourly.time[i];
      const ms = new Date(t).getTime();
      if (ms >= nowMs - 30 * 60 * 1000) {
        out.push({
          hourLabel: t.slice(11, 16),
          temp: Math.round(weather.hourly.temperature_2m[i]),
          rainProb: Number(weather.hourly.precipitation_probability[i] || 0),
          wmo: mapWmoWeather(weather.hourly.weather_code[i]),
        });
      }
    }
    return out;
  })();

  // Next 5 days
  const dailyList = (() => {
    if (!weather?.daily?.time) return [];
    return weather.daily.time.slice(0, 5).map((d, i) => {
      const dt = new Date(`${d}T12:00:00`);
      return {
        date: d,
        dayName: i === 0 ? 'วันนี้' : THAI_DAYS[dt.getDay()],
        min: Math.round(weather.daily.temperature_2m_min[i]),
        max: Math.round(weather.daily.temperature_2m_max[i]),
        rainProb: Number(weather.daily.precipitation_probability_max[i] || 0),
        uvMax: Number(weather.daily.uv_index_max[i] || 0),
        wmo: mapWmoWeather(weather.daily.weather_code[i]),
      };
    });
  })();

  const maxRainNext3h = Math.max(...nextHours.slice(0, 3).map((h) => h.rainProb), 0);
  const goodToRun = !curWmo.rain && maxRainNext3h < 50 && Number(cur?.temperature_2m || 30) <= 34;

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-900/45 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[93vh] bg-gradient-to-b from-[#f0f9ff] via-[#f7f4ff] to-[#fff7fa] text-slate-800 rounded-t-[32px] sm:rounded-[32px] border border-sky-200/80 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-sky-100 bg-white/85 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-400 to-teal-400 text-white flex items-center justify-center text-xl shadow-md shadow-sky-200">
              {curWmo.emoji}
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900 leading-tight">
                พยากรณ์อากาศ &amp; ดัชนี UV
              </h2>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin size={11} className="text-sky-500" /> {coords.label}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-sky-50 hover:bg-sky-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4 pb-6">
          {/* Location Switcher */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCoords(SAMUI_COORDS)}
              className={`flex-1 py-2 px-3 rounded-2xl text-xs font-black border cursor-pointer transition-all ${
                coords.label === SAMUI_COORDS.label
                  ? 'bg-sky-500 text-white border-sky-500 shadow-xs'
                  : 'bg-white text-slate-600 border-sky-100 hover:bg-sky-50'
              }`}
            >
              🏝️ เกาะสมุย (เฉวง)
            </button>
            <button
              type="button"
              disabled={locating}
              onClick={handleUseMyLocation}
              className={`flex-1 py-2 px-3 rounded-2xl text-xs font-black border flex items-center justify-center gap-1 cursor-pointer transition-all ${
                coords.label !== SAMUI_COORDS.label
                  ? 'bg-teal-500 text-white border-teal-500 shadow-xs'
                  : 'bg-white text-slate-600 border-sky-100 hover:bg-sky-50'
              }`}
            >
              {locating ? <Loader2 size={13} className="animate-spin" /> : <Navigation size={13} />}
              พิกัดของฉัน
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => loadWeather(coords)}
              className="w-9 h-9 rounded-2xl bg-white border border-sky-100 text-sky-600 flex items-center justify-center shrink-0 cursor-pointer"
              title="รีเฟรช"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-bold text-rose-600 text-center">
              {errorMsg}
            </div>
          )}

          {loading && !weather ? (
            <div className="py-12 text-center space-y-2 text-sky-600">
              <Loader2 size={28} className="animate-spin mx-auto" />
              <div className="text-xs font-bold">กำลังโหลดสภาพอากาศล่าสุด...</div>
            </div>
          ) : cur ? (
            <>
              {/* Hero Current Weather Card */}
              <div className="rounded-3xl bg-gradient-to-br from-sky-400 via-cyan-500 to-teal-500 text-white p-5 shadow-lg shadow-sky-200/70 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-sky-100">{curWmo.label}</div>
                    <div className="text-5xl font-black tracking-tight mt-0.5">
                      {Math.round(cur.temperature_2m)}°C
                    </div>
                    <div className="text-[11px] text-sky-100 mt-0.5">
                      รู้สึกเหมือน {Math.round(cur.apparent_temperature)}°C
                    </div>
                  </div>
                  <div className="text-6xl drop-shadow">{curWmo.emoji}</div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="rounded-2xl bg-white/15 backdrop-blur-xs p-2.5 text-center">
                    <Droplets size={14} className="mx-auto mb-0.5 text-sky-100" />
                    <div className="text-xs font-black">{cur.relative_humidity_2m}%</div>
                    <div className="text-[9.5px] text-sky-100">ความชื้น</div>
                  </div>
                  <div className="rounded-2xl bg-white/15 backdrop-blur-xs p-2.5 text-center">
                    <Wind size={14} className="mx-auto mb-0.5 text-sky-100" />
                    <div className="text-xs font-black">{Math.round(cur.wind_speed_10m)} กม./ชม.</div>
                    <div className="text-[9.5px] text-sky-100">ความเร็วลม</div>
                  </div>
                  <div className="rounded-2xl bg-white/15 backdrop-blur-xs p-2.5 text-center">
                    <Sun size={14} className="mx-auto mb-0.5 text-amber-200" />
                    <div className="text-xs font-black">UV {uvVal.toFixed(1)}</div>
                    <div className="text-[9.5px] text-sky-100">ดัชนีรังสี</div>
                  </div>
                </div>
              </div>

              {/* IRIS UV Skin Advisor & Running Readiness */}
              <div className="grid grid-cols-1 gap-2.5">
                <div className="rounded-3xl bg-white border border-purple-100 p-4 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-purple-900 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-amber-500" /> คำแนะนำดูแลผิวตามค่า UV
                    </span>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${uvInfo.color}`}>
                      UV {uvVal.toFixed(1)} • {uvInfo.level}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 leading-relaxed">{uvInfo.skinTip}</p>
                  {onNavigateShop && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onNavigateShop();
                      }}
                      className="text-[11px] font-black text-purple-600 hover:text-purple-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <ShoppingBag size={12} /> ดูครีมกันแดด &amp; บำรุงผิว IRIS →
                    </button>
                  )}
                </div>

                {/* Running Suitability Banner */}
                <div
                  className={`rounded-3xl p-3.5 border flex items-center justify-between gap-3 ${
                    goodToRun
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className={`text-xs font-black ${goodToRun ? 'text-emerald-800' : 'text-amber-800'}`}>
                      {goodToRun ? '🏃‍♀️ อากาศดี เหมาะออกไปวิ่งเอาหน้า!' : '☔ มีโอกาสฝนตก / อากาศร้อน'}
                    </div>
                    <div className="text-[10.5px] text-slate-600 mt-0.5">
                      {goodToRun
                        ? `โอกาสฝนตก 3 ชม. ข้างหน้าเพียง ${maxRainNext3h}%`
                        : `โอกาสฝนตก ${maxRainNext3h}% แนะนำพกร่มหรือวิ่งในร่มนะคะ`}
                    </div>
                  </div>
                  {onOpenRunCampaign && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onOpenRunCampaign();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-black shrink-0 cursor-pointer"
                    >
                      วิ่งเอาหน้า 🏃
                    </button>
                  )}
                </div>
              </div>

              {/* Next 6 Hours Forecast */}
              {nextHours.length > 0 && (
                <div className="rounded-3xl bg-white border border-sky-100 p-4 space-y-2.5 shadow-2xs">
                  <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <CloudRain size={14} className="text-sky-500" /> พยากรณ์รายชั่วโมง (6 ชม. ข้างหน้า)
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {nextHours.map((h) => (
                      <div key={h.hourLabel} className="rounded-2xl bg-sky-50/70 border border-sky-100 py-2 px-1 text-center">
                        <div className="text-[9.5px] font-bold text-slate-500">{h.hourLabel}</div>
                        <div className="text-lg my-0.5">{h.wmo.emoji}</div>
                        <div className="text-xs font-black text-slate-800">{h.temp}°</div>
                        <div className="text-[9px] font-bold text-sky-600 mt-0.5">💧{h.rainProb}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5-Day Forecast */}
              {dailyList.length > 0 && (
                <div className="rounded-3xl bg-white border border-sky-100 p-4 space-y-2 shadow-2xs">
                  <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    <Umbrella size={14} className="text-purple-500" /> พยากรณ์ล่วงหน้า 5 วัน
                  </div>
                  <div className="divide-y divide-slate-100">
                    {dailyList.map((d) => (
                      <div key={d.date} className="py-2 flex items-center justify-between text-xs">
                        <span className="w-12 font-black text-slate-700">{d.dayName}</span>
                        <span className="flex items-center gap-1.5 text-slate-600 flex-1">
                          <span className="text-base">{d.wmo.emoji}</span>
                          <span className="text-[11px] truncate">{d.wmo.label}</span>
                        </span>
                        <span className="text-[10.5px] font-bold text-sky-600 w-12 text-right">
                          💧 {d.rainProb}%
                        </span>
                        <span className="w-16 text-right font-black text-slate-800">
                          {d.min}° / {d.max}°
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
