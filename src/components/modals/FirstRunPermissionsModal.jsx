import React, { useState, useEffect } from 'react';
import { Bell, MapPin, Camera, Check, ShieldCheck, Loader2, Sparkles, X } from 'lucide-react';
import { calculateRoadDistanceKm } from '../../utils/shopDistance';

const STORAGE_KEY = 'iris_first_run_perms_v1';

export default function FirstRunPermissionsModal({
  isOpen,
  onClose,
  onEnablePush,
  pushPermission,
  showToast,
}) {
  const [status, setStatus] = useState({
    notifications: pushPermission === 'granted' ? 'granted' : 'idle',
    location: 'idle',
    camera: 'idle',
  });
  const [busyKey, setBusyKey] = useState(null);
  const [isRequestingAll, setIsRequestingAll] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (pushPermission === 'granted') {
      setStatus((prev) => ({ ...prev, notifications: 'granted' }));
    }
    if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
      navigator.permissions.query({ name: 'geolocation' }).then((r) => {
        if (r.state === 'granted') setStatus((prev) => ({ ...prev, location: 'granted' }));
      }).catch(() => {});
      navigator.permissions.query({ name: 'camera' }).then((r) => {
        if (r.state === 'granted') setStatus((prev) => ({ ...prev, camera: 'granted' }));
      }).catch(() => {});
    }
  }, [isOpen, pushPermission]);

  if (!isOpen) return null;

  const markSeenAndClose = () => {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch {}
    onClose?.();
  };

  const requestNotifications = async () => {
    if (status.notifications === 'granted') return true;
    setBusyKey('notifications');
    try {
      if (onEnablePush) {
        await onEnablePush();
      } else if (typeof Notification !== 'undefined' && Notification.requestPermission) {
        await Notification.requestPermission();
      }
      const granted =
        pushPermission === 'granted' ||
        (typeof Notification !== 'undefined' && Notification.permission === 'granted') ||
        Boolean(window.Capacitor?.isNativePlatform?.());
      setStatus((prev) => ({ ...prev, notifications: granted ? 'granted' : 'denied' }));
      return granted;
    } catch {
      setStatus((prev) => ({ ...prev, notifications: 'denied' }));
      return false;
    } finally {
      setBusyKey(null);
    }
  };

  const requestLocation = async () => {
    if (status.location === 'granted') return true;
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus((prev) => ({ ...prev, location: 'denied' }));
      return false;
    }
    setBusyKey('location');
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          try {
            const km = calculateRoadDistanceKm(pos.coords.latitude, pos.coords.longitude);
            sessionStorage.setItem('iris_shop_distance_v1', JSON.stringify({ km, ts: Date.now() }));
          } catch {}
          setStatus((prev) => ({ ...prev, location: 'granted' }));
          setBusyKey(null);
          resolve(true);
        },
        () => {
          setStatus((prev) => ({ ...prev, location: 'denied' }));
          setBusyKey(null);
          resolve(false);
        },
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 }
      );
    });
  };

  const requestCamera = async () => {
    if (status.camera === 'granted') return true;
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus((prev) => ({ ...prev, camera: 'denied' }));
      return false;
    }
    setBusyKey('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((t) => t.stop());
      setStatus((prev) => ({ ...prev, camera: 'granted' }));
      return true;
    } catch {
      setStatus((prev) => ({ ...prev, camera: 'denied' }));
      return false;
    } finally {
      setBusyKey(null);
    }
  };

  const handleRequestAll = async () => {
    if (isRequestingAll) return;
    setIsRequestingAll(true);
    try {
      if (status.notifications !== 'granted') await requestNotifications();
      if (status.location !== 'granted') await requestLocation();
      if (status.camera !== 'granted') await requestCamera();
      showToast?.('ตั้งค่าสิทธิ์การใช้งานเรียบร้อยแล้วค่ะ ✨');
      markSeenAndClose();
    } finally {
      setIsRequestingAll(false);
    }
  };

  const items = [
    {
      key: 'notifications',
      icon: Bell,
      iconBg: 'bg-amber-100 text-amber-600',
      title: 'การแจ้งเตือน (Push Notification)',
      desc: 'รับแจ้งเตือนคิวนัดหมาย โปรโมชั่น และคูปองส่วนลดทันที',
      action: requestNotifications,
    },
    {
      key: 'location',
      icon: MapPin,
      iconBg: 'bg-teal-100 text-teal-600',
      title: 'พิกัดตำแหน่ง (Location)',
      desc: 'คำนวณระยะทางและนำทางมาร้าน IRIS เกาะสมุยได้แม่นยำ',
      action: requestLocation,
    },
    {
      key: 'camera',
      icon: Camera,
      iconBg: 'bg-indigo-100 text-indigo-600',
      title: 'กล้องถ่ายรูป (Camera)',
      desc: 'ใช้สำหรับสแกนผิวด้วย AI และสแกน QR รับคูปอง',
      action: requestCamera,
    },
  ];

  const allGranted =
    status.notifications === 'granted' &&
    status.location === 'granted' &&
    status.camera === 'granted';

  return (
    <div
      className="fixed inset-0 z-[130] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={markSeenAndClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-[30px] sm:rounded-[30px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-br from-[#090e2c] via-[#14235e] to-[#0f1b4c] text-white px-5 py-5 relative">
          <button
            type="button"
            onClick={markSeenAndClose}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            aria-label="ปิด"
          >
            <X size={16} />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center mb-3">
            <ShieldCheck size={26} />
          </div>
          <h3 className="text-lg font-black leading-snug">ตั้งค่าการใช้งานแอพ IRIS</h3>
          <p className="text-xs text-slate-200/90 mt-1 leading-relaxed">
            อนุญาตสิทธิ์ที่จำเป็นเพียงครั้งเดียว เพื่อให้คุณใช้งานการนำทาง แจ้งเตือนคิว และสแกนผิว AI ได้ครบทุกฟังก์ชันค่ะ
          </p>
        </div>

        {/* Permission Rows */}
        <div className="p-5 space-y-3">
          {items.map((item) => {
            const Icon = item.icon;
            const st = status[item.key];
            const isBusy = busyKey === item.key;
            return (
              <div
                key={item.key}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                  st === 'granted'
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : 'bg-slate-50/80 border-slate-200/80'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 truncate">{item.title}</p>
                    <p className="text-[10.5px] text-slate-500 leading-snug mt-0.5">{item.desc}</p>
                  </div>
                </div>

                {st === 'granted' ? (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 shrink-0">
                    <Check size={12} /> เปิดแล้ว
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={isBusy || isRequestingAll}
                    onClick={item.action}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-[11px] font-bold shrink-0 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isBusy ? <Loader2 size={13} className="animate-spin" /> : 'เปิดสิทธิ์'}
                  </button>
                )}
              </div>
            );
          })}

          {/* Actions */}
          <div className="pt-2 space-y-2">
            {allGranted ? (
              <button
                type="button"
                onClick={markSeenAndClose}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Check size={18} /> เริ่มใช้งานแอพ IRIS เลย
              </button>
            ) : (
              <button
                type="button"
                disabled={isRequestingAll}
                onClick={handleRequestAll}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#090e2c] via-[#14235e] to-[#0f1b4c] hover:opacity-95 text-amber-300 font-black text-sm shadow-lg flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
              >
                {isRequestingAll ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                <span>{isRequestingAll ? 'กำลังขออนุญาตสิทธิ์...' : 'อนุญาตทั้งหมด (แนะนำ)'}</span>
              </button>
            )}

            <button
              type="button"
              disabled={isRequestingAll}
              onClick={markSeenAndClose}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer transition-colors"
            >
              ไว้ทีหลัง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

