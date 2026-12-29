import React, { useState } from 'react';
import {
  MapPin,
  Navigation,
  Phone,
  Copy,
  Check,
  Car,
  Clock,
  X,
  ExternalLink,
  QrCode,
  ArrowLeft,
  MessageCircle,
  Star,
  LocateFixed,
  Loader2,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useShopDistance } from '../../utils/shopDistance';

export const SHOP_MAP_CONFIG = {
  nameTh: 'ศูนย์ความงามไอริส เกาะสมุย (เฉวง)',
  nameEn: 'IRIS Beauty Center Koh Samui (Chaweng)',
  addressTh: '1/51 หมู่ 6 ถ.ทวีราษฎร์ภักดี ต.บ่อผุด อ.เกาะสมุย จ.สุราษฎร์ธานี 84320',
  addressEn: '1/51 Moo 6, Thawi Rat Phakdi Rd., Bophut, Koh Samui, Surat Thani 84320',
  lat: 9.5356983,
  lng: 100.041699,
  phoneDisplay: '063-126-3471',
  phoneTel: '0631263471',
  hours: 'เปิดบริการ 11:00 – 21:00 น. (ปิดทุกวันอังคาร)',
  lineOaUrl: 'https://line.me/R/ti/p/@mfm3842n',
  googleMapsUrl: 'https://maps.app.goo.gl/zqLgeQW5pTrRngPC6',
  googleReviewUrl:
    'https://www.google.com/maps/place/%E0%B8%A8%E0%B8%B9%E0%B8%99%E0%B8%A2%E0%B9%8C%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%87%E0%B8%B2%E0%B8%A1%E0%B9%84%E0%B8%AD%E0%B8%A3%E0%B8%B4%E0%B8%AA%E0%B9%80%E0%B8%81%E0%B8%B2%E0%B8%B0%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%A2(%E0%B9%80%E0%B8%89%E0%B8%A7%E0%B8%87)/@9.5356983,100.041699,17z/data=!4m8!3m7!1s0x3054f1ea78c17ef7:0x7c171c82c96b0d49!8m2!3d9.5356983!4d100.041699!9m1!1b1!16s%2Fg%2F11h_d74rv9',
  appleMapsUrl:
    'https://maps.apple.com/?daddr=9.5356983,100.041699&q=%E0%B8%A8%E0%B8%B9%E0%B8%99%E0%B8%A2%E0%B9%8C%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%87%E0%B8%B2%E0%B8%A1%E0%B9%84%E0%B8%AD%E0%B8%A3%E0%B8%B4%E0%B8%AA%E0%B9%80%E0%B8%81%E0%B8%B2%E0%B8%B0%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%A2(%E0%B9%80%E0%B8%89%E0%B8%A7%E0%B8%87)',
  embedUrl:
    'https://www.google.com/maps?q=9.5356983,100.041699&z=17&output=embed',
};

export default function ShopLocationModal({ isOpen, onClose, onOpenWriteReview, initialDriverCard = false }) {
  const [driverMode, setDriverMode] = useState(initialDriverCard);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const { info: distanceInfo, loading: distanceLoading, denied: distanceDenied, requestDistance } = useShopDistance({ autoIfGranted: true });

  if (!isOpen) return null;

  const handleCopyAddress = async () => {
    const text = `${SHOP_MAP_CONFIG.nameTh}\n${SHOP_MAP_CONFIG.addressTh}\nGoogle Maps: ${SHOP_MAP_CONFIG.googleMapsUrl}\nโทร: ${SHOP_MAP_CONFIG.phoneDisplay}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  if (driverMode) {
    return (
      <div
        className="fixed inset-0 z-[120] bg-[#090e2c] text-white flex flex-col justify-between p-5 sm:p-8 animate-in fade-in"
        data-no-translate="true"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setDriverMode(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
          >
            <ArrowLeft size={16} /> กลับหน้าแผนที่ / Back
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>
        </div>

        <div className="my-auto max-w-lg mx-auto w-full bg-white text-slate-900 rounded-[30px] p-6 sm:p-8 shadow-2xl border-4 border-amber-400 space-y-5 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black tracking-wide">
            <Car size={16} /> กรุณาไปส่งที่ / PLEASE TAKE ME TO
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black text-[#090e2c] leading-snug">
              {SHOP_MAP_CONFIG.nameTh}
            </h2>
            <p className="text-base sm:text-lg font-bold text-slate-700 leading-relaxed">
              {SHOP_MAP_CONFIG.addressTh}
            </p>
            <p className="text-xs font-medium text-slate-500">
              {SHOP_MAP_CONFIG.nameEn} • {SHOP_MAP_CONFIG.addressEn}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-200 space-y-2">
            <p className="text-xs font-bold text-emerald-800">
              หากคนขับไม่แน่ใจเส้นทาง กดโทรถามทางสาขาได้ทันที:
            </p>
            <a
              href={`tel:${SHOP_MAP_CONFIG.phoneTel}`}
              className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg flex items-center justify-center gap-2 shadow-md active:scale-95 transition-all"
            >
              <Phone size={20} /> {SHOP_MAP_CONFIG.phoneDisplay}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={SHOP_MAP_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 px-3 rounded-xl bg-[#090e2c] text-amber-300 font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            >
              <Navigation size={15} /> เปิด Google Maps
            </a>
            <button
              type="button"
              onClick={handleCopyAddress}
              className="py-3 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
            >
              {copied ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
              {copied ? 'คัดลอกแล้ว!' : 'คัดลอกใส่ Grab'}
            </button>
          </div>
        </div>

        <p className="text-center text-[11px] text-white/60">
          ยื่นหน้าจอนี้ให้คนขับแท็กซี่หรือรถสองแถวดูได้เลยค่ะ • Show this screen to your driver
        </p>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[115] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-t-[30px] sm:rounded-[30px] overflow-hidden shadow-2xl max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#090e2c] via-[#14235e] to-[#0f1b4c] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
              <MapPin size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base leading-tight truncate">แผนที่ & การเดินทางมาร้าน</h3>
              <p className="text-[11px] text-amber-200/90 truncate">{SHOP_MAP_CONFIG.nameTh}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white shrink-0 cursor-pointer"
            aria-label="ปิด"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* 📍 Live Distance & ETA Bar */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-teal-50/90 border border-teal-200/80">
            <div className="flex items-center gap-2 min-w-0">
              <LocateFixed size={16} className="text-teal-600 shrink-0" />
              {distanceLoading ? (
                <span className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
                  <Loader2 size={13} className="animate-spin" /> กำลังคำนวณระยะทางจากตำแหน่งคุณ...
                </span>
              ) : distanceInfo ? (
                <span className="text-xs font-black text-teal-900 truncate">
                  {distanceInfo.label}
                </span>
              ) : (
                <span className="text-xs font-bold text-teal-800 truncate">
                  {distanceDenied ? 'ไม่สามารถเข้าถึงตำแหน่ง GPS ได้' : 'เช็คระยะทางและเวลาเดินทางจากจุดที่คุณอยู่'}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={requestDistance}
              disabled={distanceLoading}
              className="px-2.5 py-1 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-[11px] shrink-0 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
            >
              {distanceInfo ? 'อัปเดต' : 'เช็คระยะทาง'}
            </button>
          </div>

          {/* Interactive Google Map */}
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100 h-52 sm:h-60">
            <iframe
              title="IRIS Samui Google Maps"
              src={SHOP_MAP_CONFIG.embedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <a
              href={SHOP_MAP_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white text-slate-900 font-bold text-[11px] shadow-md border border-slate-200 flex items-center gap-1"
            >
              <ExternalLink size={12} className="text-teal-600" /> เปิดแผนที่ใหญ่
            </a>
          </div>

          {/* Primary 1-Tap Navigation Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={SHOP_MAP_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3.5 px-4 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <Navigation size={16} /> นำทาง Google Maps
            </a>
            <a
              href={SHOP_MAP_CONFIG.appleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3.5 px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <MapPin size={16} className="text-amber-300" /> นำทาง Apple Maps
            </a>
          </div>

          {/* Taxi / Grab Driver Card CTA */}
          <button
            type="button"
            onClick={() => setDriverMode(true)}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-[#090e2c] font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
          >
            <Car size={18} />
            <span>การ์ดยื่นให้คนขับแท็กซี่ดู (Show to Driver)</span>
          </button>

          {/* ⭐ In-App Review + Google Maps Review CTA */}
          {onOpenWriteReview ? (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onOpenWriteReview();
              }}
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-amber-50 text-slate-900 border-2 border-amber-300 font-black text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Star size={16} className="fill-amber-400 text-amber-500" />
              <span>เขียนรีวิว 5 ดาว (ลงแอพ + Google Maps)</span>
            </button>
          ) : (
            <a
              href={SHOP_MAP_CONFIG.googleReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-amber-50 text-slate-900 border-2 border-amber-300 font-black text-xs sm:text-sm shadow-xs flex items-center justify-center gap-2 active:scale-[0.99] transition-all"
            >
              <span className="inline-flex items-center text-amber-500">
                <Star size={16} className="fill-amber-400 text-amber-500" />
              </span>
              <span>เขียนรีวิว 5 ดาวบน Google Maps</span>
              <ExternalLink size={13} className="text-slate-400" />
            </a>
          )}

          {/* Address, Hours & Parking Info */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin size={15} className="text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-black text-slate-900">{SHOP_MAP_CONFIG.nameTh}</p>
                <p className="text-slate-600 mt-0.5 leading-relaxed">{SHOP_MAP_CONFIG.addressTh}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-slate-700">
              <Clock size={15} className="text-indigo-500 shrink-0" />
              <span className="font-bold">{SHOP_MAP_CONFIG.hours}</span>
            </div>
          </div>

          {/* Quick Utility Row: Copy Address, Call, QR */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleCopyAddress}
              className="py-2.5 px-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-[11px] flex flex-col items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} className="text-indigo-600" />}
              <span>{copied ? 'คัดลอกแล้ว' : 'คัดลอกใส่ Grab'}</span>
            </button>
            <a
              href={`tel:${SHOP_MAP_CONFIG.phoneTel}`}
              className="py-2.5 px-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold text-[11px] flex flex-col items-center justify-center gap-1 active:scale-95 transition-all"
            >
              <Phone size={16} className="text-emerald-600" />
              <span>โทรถามทาง</span>
            </a>
            <button
              type="button"
              onClick={() => setShowQr((v) => !v)}
              className={`py-2.5 px-2 rounded-xl border font-bold text-[11px] flex flex-col items-center justify-center gap-1 active:scale-95 transition-all cursor-pointer ${
                showQr
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <QrCode size={16} className="text-amber-600" />
              <span>QR แผนที่</span>
            </button>
          </div>

          {showQr && (
            <div className="p-4 rounded-2xl bg-white border-2 border-dashed border-indigo-200 flex flex-col items-center text-center gap-2 animate-in fade-in">
              <div className="p-2.5 bg-white rounded-xl border border-slate-100 shadow-xs">
                <QRCodeSVG value={SHOP_MAP_CONFIG.googleMapsUrl} size={132} level="M" />
              </div>
              <p className="text-xs font-black text-slate-800">สแกนเพื่อเปิดนำทาง Google Maps</p>
              <p className="text-[10px] text-slate-500">แชร์ให้เพื่อนหรือสแกนจากมือถืออีกเครื่องได้เลยค่ะ</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

