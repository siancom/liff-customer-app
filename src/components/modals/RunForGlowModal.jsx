import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Square,
  Upload,
  Trophy,
  Gift,
  MapPin,
  Clock,
  Flame,
  Gauge,
  CheckCircle2,
  AlertTriangle,
  Share2,
  Check,
  Loader2,
  Calendar,
  Camera,
  Sparkles,
  Award,
  ShieldAlert,
  Moon,
  Sun,
  Newspaper,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

const RUNNING_NEWS_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisRunningNews';

const SAMUI_SIGNATURE_RACES = [
  {
    id: 'samui_half',
    name: 'Bangkok Airways Samui Half Marathon',
    tag: 'งานใหญ่ประจำปีเกาะสมุย',
    distance: '21K • 10K • 5K',
    location: 'พรุเฉวง เกาะสมุย',
    desc: 'งานวิ่งมาราธอนไฮไลท์ของเกาะสมุย เส้นทางเลียบทะเลเฉวง-พรุเฉวง',
    url: 'https://www.runlah.com/search?q=สมุย',
    badgeColor: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
  },
  {
    id: 'samui_neon',
    name: 'Samui Neon Run / Beach Fun Run',
    tag: 'วิ่งกลางคืน & Fun Run',
    distance: '5K • 10K',
    location: 'หาดเฉวง / ฟิชเชอร์แมน บ่อผุด',
    desc: 'งานวิ่งสีสันริมหาดและงานวิ่งการกุศลบนเกาะสมุย จัดตลอดปี',
    url: 'https://www.facebook.com/search/top?q=%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%A7%E0%B8%B4%E0%B9%88%E0%B8%87%E0%B9%80%E0%B8%81%E0%B8%B2%E0%B8%B0%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%A2',
    badgeColor: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/35',
  },
  {
    id: 'samui_trail',
    name: 'Samui Trail / Surat Thani Trail & Marathon',
    tag: 'สายเทรล & วิ่งข้ามเกาะ',
    distance: '10K • 25K • 50K',
    location: 'เกาะสมุย / เกาะพะงัน / สุราษฎร์ธานี',
    desc: 'เส้นทางธรรมชาติภูเขา-น้ำตกสมุย และงานวิ่งใหญ่จังหวัดสุราษฎร์ธานี',
    url: 'https://race.thai.run/search?q=%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%A2',
    badgeColor: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  },
];

const SAMUI_POPULAR_ROUTES = [
  { name: 'สวนสาธารณะพรุเฉวง (รอบสระ)', dist: '3.3 กม./รอบ', tip: 'ยอดฮิตอันดับ 1 ของคนสมุย ทางเรียบ ไฟสว่าง วิ่งได้ทั้งเช้า-เย็น', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chaweng+Lake+Koh+Samui' },
  { name: 'หาดเฉวง (Chaweng Beach Run)', dist: '4–6 กม.', tip: 'วิ่งรับลมทะเลยามเช้า 05:30–07:00 ทรายแน่น อากาศสดชื่น', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Chaweng+Beach+Koh+Samui' },
  { name: 'บ่อผุด – ฟิชเชอร์แมนวิลเลจ', dist: '3–5 กม.', tip: 'บรรยากาศชิลริมอ่าวบ่อผุด เหมาะวิ่งจ็อกกิ้งเบาๆ ยามเย็น', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Fisherman+Village+Bophut+Koh+Samui' },
  { name: 'ถนนเลียบหาดละไม – ลิปะน้อย', dist: '5–10 กม.', tip: 'เส้นทางฝึกซ้อมระยะไกล (Long Run) วิวสวยชมพระอาทิตย์ตก', mapUrl: 'https://www.google.com/maps/search/?api=1&query=Lamai+Beach+Koh+Samui' },
];
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { db, storage } from '../../config/firebase';

const IrisRunLocation = registerPlugin('IrisRunLocation');
const IS_NATIVE_APP = Capacitor.isNativePlatform();

export const DEFAULT_RUN_CONFIG = {
  enabled: true,
  title: 'แคมเปญวิ่งเอาหน้า (Run for Glow)',
  subtitle: 'วิ่งสะสมระยะ แลกทำหน้าใสฟรีที่ IRIS เกาะสมุย!',
  maxQuota: 100,
  maxSpeedKmh: 25,
  autoApproveGps: true,
  tiers: [
    { id: 'tier_10', km: 10, title: 'คูปองส่วนลด ฿150', desc: 'ใช้เป็นส่วนลดทำหน้าหรือซื้อครีม IRIS', code: 'RUNFACE10', badge: '🥉' },
    { id: 'tier_30', km: 30, title: 'ทรีตเมนต์ผลักวิตามินหน้าใสฟรี', desc: 'มูลค่า ฿590 ที่สาขาเฉวง เกาะสมุย', code: 'RUNFACE30', badge: '🥈' },
    { id: 'tier_50', km: 50, title: 'คอร์ส "วิ่งเอาหน้า" เต็มรูปแบบฟรี!', desc: 'ดูแลผิวหน้าใสครบสูตร มูลค่า ฿1,200', code: 'RUNFACE50', badge: '🥇' },
  ],
};

const APP_SOURCES = ['Strava', 'Apple Watch / Fitness', 'Garmin Connect', 'Nike Run Club', 'Samsung Health', 'แอปวิ่งอื่นๆ'];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function fmtDuration(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export default function RunForGlowModal({
  isOpen,
  onClose,
  customerData,
  showToast,
  onOpenRegister,
  onGoToBooking,
}) {
  const [activeTab, setActiveTab] = useState('gps'); // 'gps' | 'upload' | 'news' | 'board'
  const [newsScope, setNewsScope] = useState('samui'); // 'samui' | 'thailand'
  const [newsItems, setNewsItems] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);

  const fetchRunningNews = async (scope = newsScope, force = false) => {
    setNewsLoading(true);
    try {
      const url = `${RUNNING_NEWS_API_URL}?scope=${encodeURIComponent(scope)}${force ? '&refresh=1' : ''}`;
      const res = await fetch(url);
      const json = await res.json().catch(() => ({}));
      if (json.ok && Array.isArray(json.items)) {
        setNewsItems(json.items);
      } else {
        setNewsItems([]);
      }
    } catch {
      setNewsItems([]);
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && activeTab === 'news') {
      fetchRunningNews(newsScope, false);
    }
  }, [isOpen, activeTab, newsScope]);
  const [config, setConfig] = useState(DEFAULT_RUN_CONFIG);
  const [submissions, setSubmissions] = useState([]);
  const [redemptions, setRedemptions] = useState([]);

  // Live GPS Tracker state
  const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'paused'
  const [gpsDistanceKm, setGpsDistanceKm] = useState(0);
  const [gpsElapsedSec, setGpsElapsedSec] = useState(0);
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState(0);
  const [speedWarning, setSpeedWarning] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [savingGps, setSavingGps] = useState(false);
  const [pocketDimMode, setPocketDimMode] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const watchIdRef = useRef(null);
  const nativeListenerRef = useRef(null);
  const lastPosRef = useRef(null);
  const timerRef = useRef(null);
  const wakeLockRef = useRef(null);
  const segmentStartMsRef = useRef(0);
  const accumSecRef = useRef(0);
  const distanceRef = useRef(0);
  const runStatusRef = useRef('idle');
  runStatusRef.current = runStatus;
  distanceRef.current = gpsDistanceKm;

  const ACTIVE_RUN_KEY = 'iris_active_gps_run_v1';

  const persistRunState = (statusVal, distVal, accumSecVal, segStartMsVal, lastPosVal) => {
    try {
      if (statusVal === 'idle') {
        localStorage.removeItem(ACTIVE_RUN_KEY);
      } else {
        localStorage.setItem(
          ACTIVE_RUN_KEY,
          JSON.stringify({
            status: statusVal,
            distanceKm: distVal,
            accumSec: accumSecVal,
            segmentStartMs: segStartMsVal,
            lastPos: lastPosVal,
            savedAtMs: Date.now(),
          })
        );
      }
    } catch {
      // ignore storage errors
    }
  };

  const acquireWakeLock = async () => {
    try {
      if (typeof navigator !== 'undefined' && 'wakeLock' in navigator && !wakeLockRef.current) {
        const sentinel = await navigator.wakeLock.request('screen');
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener('release', () => {
          wakeLockRef.current = null;
          setWakeLockActive(false);
        });
      }
    } catch {
      setWakeLockActive(false);
    }
  };

  const releaseWakeLock = () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release().catch(() => {});
      wakeLockRef.current = null;
    }
    setWakeLockActive(false);
  };

  // Proof Upload state
  const [uploadKm, setUploadKm] = useState('');
  const [uploadMin, setUploadMin] = useState('');
  const [uploadApp, setUploadApp] = useState('Strava');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadPreview, setUploadPreview] = useState('');
  const [uploadingProof, setUploadingProof] = useState(false);

  // Share / Redeem feedback
  const [redeemingTierId, setRedeemingTierId] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  const isGuest = !customerData || customerData.isGuest;
  const cleanPhone = String(
    customerData?.cleanPhone || customerData?.computedPhone || customerData?.phone || customerData?.['เบอร์โทร'] || ''
  ).replace(/\D/g, '');
  const customerKey = !isGuest ? String(customerData?.id || cleanPhone || '') : '';
  const customerName = !isGuest
    ? String(customerData?.['ชื่อ'] || customerData?.name || customerData?.computedName || 'นักวิ่ง IRIS')
    : 'ผู้เยี่ยมชม';
  const customerPhoto = !isGuest
    ? [customerData?.imageUrl, customerData?.photoUrl, customerData?.linePhotoUrl, customerData?.googlePhotoUrl].find(
        (u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com')
      ) || ''
    : '';

  // Subscribe config, submissions & redemptions
  useEffect(() => {
    if (!isOpen) return undefined;
    const unsubCfg = onSnapshot(
      doc(db, 'settings', 'run_campaign_config'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setConfig({
            ...DEFAULT_RUN_CONFIG,
            ...d,
            tiers: Array.isArray(d.tiers) && d.tiers.length > 0 ? d.tiers : DEFAULT_RUN_CONFIG.tiers,
          });
        }
      },
      () => {}
    );

    const qSub = query(collection(db, 'run_submissions'), orderBy('createdAtIso', 'desc'), limit(300));
    const unsubSub = onSnapshot(
      qSub,
      (snap) => setSubmissions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    const qRed = query(collection(db, 'run_redemptions'), orderBy('createdAtIso', 'desc'), limit(200));
    const unsubRed = onSnapshot(
      qRed,
      (snap) => setRedemptions(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );

    return () => {
      unsubCfg();
      unsubSub();
      unsubRed();
    };
  }, [isOpen]);

  // Cleanup GPS watch on unmount/close (keep native service running if user only closes modal while running)
  const stopGpsWatch = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (nativeListenerRef.current) {
      nativeListenerRef.current.remove?.().catch?.(() => {});
      nativeListenerRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    releaseWakeLock();
  };

  // Sync live stats from Native Background GPS Service when modal opens or wakes up
  const syncFromNativeService = async () => {
    if (!IS_NATIVE_APP) return false;
    try {
      const stats = await IrisRunLocation.getStats();
      if (stats?.isTracking) {
        const dist = Number(stats.distanceKm || 0);
        const elapsed = Number(stats.elapsedSec || 0);
        distanceRef.current = dist;
        accumSecRef.current = elapsed;
        segmentStartMsRef.current = stats.isPaused ? 0 : Date.now();
        setGpsDistanceKm(dist);
        setGpsElapsedSec(elapsed);
        setCurrentSpeedKmh(Number(stats.speedKmh || 0));
        setSpeedWarning(Boolean(stats.speedWarning));
        setRunStatus(stats.isPaused ? 'paused' : 'running');

        if (!nativeListenerRef.current) {
          nativeListenerRef.current = await IrisRunLocation.addListener('locationUpdate', (d) => {
            const nd = Number(d?.distanceKm || 0);
            const ne = Number(d?.elapsedSec || 0);
            distanceRef.current = nd;
            setGpsDistanceKm(nd);
            setGpsElapsedSec(ne);
            setCurrentSpeedKmh(Number(d?.speedKmh || 0));
            setSpeedWarning(Boolean(d?.speedWarning));
          });
        }
        if (!stats.isPaused && !timerRef.current) {
          timerRef.current = setInterval(() => {
            if (runStatusRef.current === 'running') {
              setGpsElapsedSec((s) => s + 1);
            }
          }, 1000);
        }
        return true;
      }
    } catch {
      // plugin not present in older binary -> fallback to web GPS
    }
    return false;
  };

  // Restore unfinished run session if user accidentally closed/reloaded while running
  useEffect(() => {
    if (!isOpen) {
      stopGpsWatch();
      setPocketDimMode(false);
      return undefined;
    }
    (async () => {
      const restoredNative = await syncFromNativeService();
      if (restoredNative) return;
      try {
        const raw = localStorage.getItem(ACTIVE_RUN_KEY);
        if (raw && runStatusRef.current === 'idle') {
          const saved = JSON.parse(raw);
          if (saved && saved.savedAtMs && Date.now() - saved.savedAtMs < 4 * 60 * 60 * 1000) {
            const dist = Number(saved.distanceKm || 0);
            const extraSec =
              saved.status === 'running' && saved.segmentStartMs
                ? Math.max(0, Math.floor((Date.now() - saved.segmentStartMs) / 1000))
                : 0;
            const totalSec = Number(saved.accumSec || 0) + extraSec;
            setGpsDistanceKm(dist);
            distanceRef.current = dist;
            accumSecRef.current = totalSec;
            setGpsElapsedSec(totalSec);
            lastPosRef.current = saved.lastPos || null;
            setRunStatus('paused');
          }
        }
      } catch {
        // ignore
      }
    })();
    return () => stopGpsWatch();
  }, [isOpen]);

  // Recover elapsed time, Wake Lock, and GPS distance when screen wakes back up from lock
  useEffect(() => {
    if (!isOpen) return undefined;
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && runStatusRef.current === 'running') {
        if (IS_NATIVE_APP) {
          syncFromNativeService();
          return;
        }
        acquireWakeLock();
        if (segmentStartMsRef.current) {
          const elapsed = accumSecRef.current + Math.max(0, Math.floor((Date.now() - segmentStartMsRef.current) / 1000));
          setGpsElapsedSec(elapsed);
        }
        // Immediately sample GPS on wake to bridge short screen-off gaps safely
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              if (runStatusRef.current !== 'running') return;
              const { latitude, longitude, accuracy } = pos.coords;
              if (accuracy && accuracy > 80) return;
              const now = pos.timestamp || Date.now();
              if (lastPosRef.current) {
                const dtSec = Math.max(1, (now - lastPosRef.current.ts) / 1000);
                const deltaKm = haversineKm(lastPosRef.current.lat, lastPosRef.current.lon, latitude, longitude);
                const avgKmh = (deltaKm / dtSec) * 3600;
                const speedLimit = Number(config.maxSpeedKmh || 25);
                if (deltaKm >= 0.01 && deltaKm <= 2.0 && avgKmh <= speedLimit) {
                  const nextDist = Number((distanceRef.current + deltaKm).toFixed(3));
                  distanceRef.current = nextDist;
                  setGpsDistanceKm(nextDist);
                  setCurrentSpeedKmh(Number(avgKmh.toFixed(1)));
                }
              }
              lastPosRef.current = { lat: latitude, lon: longitude, ts: now };
              persistRunState('running', distanceRef.current, accumSecRef.current, segmentStartMsRef.current, lastPosRef.current);
            },
            () => {},
            { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
          );
        }
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isOpen, config.maxSpeedKmh]);

  // Computed stats
  const mySubmissions = useMemo(() => {
    if (!customerKey) return [];
    return submissions.filter((s) => {
      if (s.customerId && String(s.customerId) === String(customerData?.id || '')) return true;
      const p = String(s.customerPhone || '').replace(/\D/g, '');
      return cleanPhone.length >= 9 && p.endsWith(cleanPhone.slice(-9));
    });
  }, [submissions, customerKey, customerData?.id, cleanPhone]);

  const myApprovedKm = useMemo(
    () =>
      mySubmissions
        .filter((s) => s.status === 'approved')
        .reduce((sum, s) => sum + (Number(s.distanceKm) || 0), 0),
    [mySubmissions]
  );

  const myPendingKm = useMemo(
    () =>
      mySubmissions
        .filter((s) => s.status === 'pending')
        .reduce((sum, s) => sum + (Number(s.distanceKm) || 0), 0),
    [mySubmissions]
  );

  const myRedemptions = useMemo(() => {
    if (!customerKey) return [];
    return redemptions.filter((r) => {
      if (r.customerId && String(r.customerId) === String(customerData?.id || '')) return true;
      const p = String(r.customerPhone || '').replace(/\D/g, '');
      return cleanPhone.length >= 9 && p.endsWith(cleanPhone.slice(-9));
    });
  }, [redemptions, customerKey, customerData?.id, cleanPhone]);

  const leaderboard = useMemo(() => {
    const map = new Map();
    submissions
      .filter((s) => s.status === 'approved')
      .forEach((s) => {
        const key = s.customerId || s.customerPhone || s.customerName;
        if (!key) return;
        const prev = map.get(key) || {
          key,
          name: s.customerName || 'นักวิ่ง IRIS',
          photo: s.customerPhoto || '',
          totalKm: 0,
          runs: 0,
        };
        prev.totalKm += Number(s.distanceKm) || 0;
        prev.runs += 1;
        if (!prev.photo && s.customerPhoto) prev.photo = s.customerPhoto;
        map.set(key, prev);
      });
    return Array.from(map.values())
      .sort((a, b) => b.totalKm - a.totalKm)
      .slice(0, 15);
  }, [submissions]);

  const maxTargetKm = useMemo(
    () => Math.max(...(config.tiers || []).map((t) => Number(t.km) || 0), 50),
    [config.tiers]
  );

  const quotaRemaining = Math.max(0, Number(config.maxQuota || 100) - redemptions.length);

  if (!isOpen) return null;

  const requireMember = () => {
    if (isGuest || cleanPhone.length < 9) {
      showToast?.('กรุณาเข้าสู่ระบบและยืนยันเบอร์โทรศัพท์ก่อนร่วมแคมเปญวิ่งเอาหน้าค่ะ 🏃‍♀️', 'info');
      onOpenRegister?.();
      return false;
    }
    return true;
  };

  // Start / Resume Live GPS Tracking (Native Background GPS on iOS/Android, Web Geolocation fallback)
  const handleStartGpsRun = async () => {
    if (!requireMember()) return;
    setGpsError('');
    setSpeedWarning(false);

    if (IS_NATIVE_APP) {
      try {
        const isResuming = runStatusRef.current === 'paused';
        const stats = isResuming
          ? await IrisRunLocation.resume()
          : await IrisRunLocation.start({
              maxSpeedKmh: Number(config.maxSpeedKmh || 25),
              reset: false,
              initialDistanceKm: distanceRef.current,
              initialElapsedSec: accumSecRef.current,
            });
        if (!nativeListenerRef.current) {
          nativeListenerRef.current = await IrisRunLocation.addListener('locationUpdate', (d) => {
            const nd = Number(d?.distanceKm || 0);
            const ne = Number(d?.elapsedSec || 0);
            distanceRef.current = nd;
            setGpsDistanceKm(nd);
            setGpsElapsedSec(ne);
            setCurrentSpeedKmh(Number(d?.speedKmh || 0));
            setSpeedWarning(Boolean(d?.speedWarning));
          });
        }
        distanceRef.current = Number(stats?.distanceKm ?? distanceRef.current);
        setGpsDistanceKm(distanceRef.current);
        setGpsElapsedSec(Number(stats?.elapsedSec ?? gpsElapsedSec));
        setRunStatus('running');
        if (!timerRef.current) {
          timerRef.current = setInterval(() => {
            if (runStatusRef.current === 'running') {
              setGpsElapsedSec((s) => s + 1);
            }
          }, 1000);
        }
        return;
      } catch (err) {
        console.warn('Native IrisRunLocation fallback to web GPS:', err?.message);
      }
    }

    if (!navigator.geolocation) {
      setGpsError('อุปกรณ์นี้ไม่รองรับ GPS แนะนำใช้แท็บ "ส่งรูปผลวิ่ง" แทนค่ะ');
      return;
    }
    segmentStartMsRef.current = Date.now();
    setRunStatus('running');
    acquireWakeLock();
    persistRunState('running', distanceRef.current, accumSecRef.current, segmentStartMsRef.current, lastPosRef.current);

    if (!timerRef.current) {
      timerRef.current = setInterval(() => {
        if (runStatusRef.current === 'running' && segmentStartMsRef.current) {
          const total = accumSecRef.current + Math.max(0, Math.floor((Date.now() - segmentStartMsRef.current) / 1000));
          setGpsElapsedSec(total);
        }
      }, 1000);
    }

    if (watchIdRef.current === null) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          if (runStatusRef.current !== 'running') return;
          const { latitude, longitude, accuracy, speed } = pos.coords;
          if (accuracy && accuracy > 65) return; // ignore very noisy GPS jumps

          const now = pos.timestamp || Date.now();
          if (lastPosRef.current) {
            const dtSec = Math.max(0.5, (now - lastPosRef.current.ts) / 1000);
            const deltaKm = haversineKm(lastPosRef.current.lat, lastPosRef.current.lon, latitude, longitude);
            const calcSpeedKmh = speed !== null && speed >= 0 ? speed * 3.6 : (deltaKm / dtSec) * 3600;
            setCurrentSpeedKmh(Number(calcSpeedKmh.toFixed(1)));

            const speedLimit = Number(config.maxSpeedKmh || 25);
            const maxStepKm = dtSec > 10 ? 2.0 : 0.25;
            if (calcSpeedKmh > speedLimit || deltaKm > maxStepKm) {
              setSpeedWarning(true);
              lastPosRef.current = { lat: latitude, lon: longitude, ts: now };
              return;
            }
            setSpeedWarning(false);
            if (deltaKm >= 0.005) {
              const nextDist = Number((distanceRef.current + deltaKm).toFixed(3));
              distanceRef.current = nextDist;
              setGpsDistanceKm(nextDist);
              lastPosRef.current = { lat: latitude, lon: longitude, ts: now };
              persistRunState('running', nextDist, accumSecRef.current, segmentStartMsRef.current, lastPosRef.current);
            }
          } else {
            lastPosRef.current = { lat: latitude, lon: longitude, ts: now };
            persistRunState('running', distanceRef.current, accumSecRef.current, segmentStartMsRef.current, lastPosRef.current);
          }
        },
        (err) => {
          setGpsError(
            err.code === 1
              ? 'กรุณาอนุญาตการเข้าถึงพิกัด (Location) เพื่อจับระยะทางวิ่งค่ะ'
              : 'สัญญาณ GPS อ่อน แนะนำวิ่งกลางแจ้งหรือใช้แท็บ "ส่งรูปผลวิ่ง" ค่ะ'
          );
        },
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 15000 }
      );
    }
  };

  const handlePauseGpsRun = async () => {
    if (IS_NATIVE_APP) {
      try {
        const stats = await IrisRunLocation.pause();
        distanceRef.current = Number(stats?.distanceKm ?? distanceRef.current);
        accumSecRef.current = Number(stats?.elapsedSec ?? gpsElapsedSec);
        setGpsDistanceKm(distanceRef.current);
        setGpsElapsedSec(accumSecRef.current);
      } catch {}
    } else if (segmentStartMsRef.current) {
      accumSecRef.current += Math.max(0, Math.floor((Date.now() - segmentStartMsRef.current) / 1000));
      segmentStartMsRef.current = 0;
      setGpsElapsedSec(accumSecRef.current);
    }
    setRunStatus('paused');
    setPocketDimMode(false);
    releaseWakeLock();
    lastPosRef.current = null;
    persistRunState('paused', distanceRef.current, accumSecRef.current, 0, null);
  };

  const handleFinishGpsRun = async () => {
    let finalKm = Number(distanceRef.current.toFixed(2));
    let finalSec =
      accumSecRef.current +
      (runStatusRef.current === 'running' && segmentStartMsRef.current
        ? Math.max(0, Math.floor((Date.now() - segmentStartMsRef.current) / 1000))
        : 0);

    if (IS_NATIVE_APP) {
      try {
        const stats = await IrisRunLocation.stop();
        if (stats) {
          finalKm = Number(Number(stats.distanceKm || 0).toFixed(2));
          finalSec = Number(stats.elapsedSec || finalSec);
        }
      } catch {}
    }

    stopGpsWatch();
    setRunStatus('idle');
    setPocketDimMode(false);
    accumSecRef.current = 0;
    segmentStartMsRef.current = 0;
    distanceRef.current = 0;
    persistRunState('idle', 0, 0, 0, null);

    if (finalKm < 0.1) {
      showToast?.('ระยะทางน้อยกว่า 0.10 กม. ยังไม่ถูกบันทึก ลองวิ่งต่ออีกนิดนะคะ 🏃‍♀️', 'info');
      setGpsDistanceKm(0);
      setGpsElapsedSec(0);
      setCurrentSpeedKmh(0);
      return;
    }

    setSavingGps(true);
    try {
      const avgSpeed = finalSec > 0 ? Number(((finalKm / finalSec) * 3600).toFixed(1)) : 0;
      const autoOk = config.autoApproveGps !== false && avgSpeed <= Number(config.maxSpeedKmh || 25);
      await addDoc(collection(db, 'run_submissions'), {
        customerId: String(customerData?.id || ''),
        customerName,
        customerPhone: cleanPhone,
        customerPhoto,
        mode: 'gps',
        appSource: 'GPS ในแอป IRIS',
        distanceKm: finalKm,
        durationSec: finalSec,
        avgSpeedKmh: avgSpeed,
        proofImageUrl: '',
        status: autoOk ? 'approved' : 'pending',
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      showToast?.(
        autoOk
          ? `บันทึกผลวิ่ง ${finalKm} กม. สำเร็จ! สะสมระยะเพิ่มแล้ว 🎉`
          : `ส่งผลวิ่ง ${finalKm} กม. แล้ว รอแอดมินตรวจสอบสักครู่ค่ะ`,
        'success'
      );
      setGpsDistanceKm(0);
      setGpsElapsedSec(0);
      setCurrentSpeedKmh(0);
      setSpeedWarning(false);
    } catch (err) {
      showToast?.('บันทึกผลวิ่งไม่สำเร็จ: ' + (err?.message || err), 'error');
    } finally {
      setSavingGps(false);
    }
  };

  // Upload Proof Image (Garmin / Strava / Apple Watch)
  const handleSelectProofFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setUploadPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!requireMember()) return;
    const km = Number(uploadKm);
    if (!km || km < 0.2 || km > 100) {
      showToast?.('กรุณากรอกระยะทางที่ถูกต้อง (0.2 – 100 กม.)', 'error');
      return;
    }
    if (!uploadFile) {
      showToast?.('กรุณาแนบรูปหลักฐานผลวิ่งจากนาฬิกาหรือแอปวิ่งค่ะ', 'error');
      return;
    }
    setUploadingProof(true);
    try {
      const compressed = await imageCompression(uploadFile, {
        maxSizeMB: 0.5,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      }).catch(() => uploadFile);

      const path = `run_proofs/${customerKey || 'user'}_${Date.now()}_${uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const sRef = storageRef(storage, path);
      await uploadBytes(sRef, compressed);
      const proofUrl = await getDownloadURL(sRef);

      const durSec = Math.max(0, Math.round((Number(uploadMin) || 0) * 60));
      const avgSpeed = durSec > 0 ? Number(((km / durSec) * 3600).toFixed(1)) : 0;

      await addDoc(collection(db, 'run_submissions'), {
        customerId: String(customerData?.id || ''),
        customerName,
        customerPhone: cleanPhone,
        customerPhoto,
        mode: 'upload',
        appSource: uploadApp,
        distanceKm: Number(km.toFixed(2)),
        durationSec: durSec,
        avgSpeedKmh: avgSpeed,
        proofImageUrl: proofUrl,
        status: 'pending',
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });

      showToast?.(`ส่งหลักฐานวิ่ง ${km} กม. เรียบร้อย! แอดมินจะตรวจอนุมัติให้ไวที่สุดค่ะ 🏃‍♀️`, 'success');
      setUploadKm('');
      setUploadMin('');
      setUploadFile(null);
      setUploadPreview('');
      setActiveTab('board');
    } catch (err) {
      showToast?.('ส่งหลักฐานไม่สำเร็จ: ' + (err?.message || err), 'error');
    } finally {
      setUploadingProof(false);
    }
  };

  // Redeem Tier Reward
  const handleRedeemTier = async (tier) => {
    if (!requireMember()) return;
    if (myApprovedKm < Number(tier.km)) return;
    const already = myRedemptions.find((r) => r.tierId === tier.id);
    if (already) return;
    if (quotaRemaining <= 0) {
      showToast?.('สิทธิ์แคมเปญรอบนี้เต็มแล้ว ขอบคุณที่ร่วมสนุกนะคะ', 'info');
      return;
    }
    setRedeemingTierId(tier.id);
    try {
      const docId = `${customerKey}_${tier.id}`;
      const uniqueCode = `${tier.code || 'RUN'}-${String(cleanPhone || '0000').slice(-4)}`;
      await setDoc(doc(db, 'run_redemptions', docId), {
        customerId: String(customerData?.id || ''),
        customerName,
        customerPhone: cleanPhone,
        tierId: tier.id,
        tierTitle: tier.title,
        targetKm: Number(tier.km),
        couponCode: uniqueCode,
        status: 'active',
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString(),
      });
      showToast?.(`🎉 แลกรางวัล "${tier.title}" สำเร็จ! รหัสสิทธิ์: ${uniqueCode}`, 'success');
    } catch (err) {
      showToast?.('แลกรางวัลไม่สำเร็จ: ' + (err?.message || err), 'error');
    } finally {
      setRedeemingTierId('');
    }
  };

  const handleShareCampaign = async () => {
    const shareText = `🏃‍♀️ ฉันร่วมแคมเปญ "วิ่งเอาหน้า" กับ IRIS เกาะสมุย สะสมระยะไปแล้ว ${myApprovedKm.toFixed(1)} กม.! วิ่งครบระยะแลกทำหน้าใสฟรีที่สาขาเฉวง ✨\nมาร่วมวิ่งหน้าใสด้วยกันที่: https://iris-clinic-app.web.app`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'วิ่งเอาหน้า × IRIS เกาะสมุย', text: shareText, url: 'https://iris-clinic-app.web.app' });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedShare(true);
      showToast?.('คัดลอกข้อความอวดผลวิ่งแล้ว แชร์ลง Facebook/LINE ได้เลย! 🏃‍♀️', 'success');
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {}
  };

  const progressPct = Math.min(100, (myApprovedKm / maxTargetKm) * 100);

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-950/80 backdrop-blur-md flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[94vh] bg-gradient-to-b from-[#07142b] via-[#0c2044] to-[#08152d] text-white rounded-t-[32px] sm:rounded-[32px] border border-emerald-400/30 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between bg-[#07142b]/95 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 text-[#07142b] flex items-center justify-center text-xl shadow-lg shrink-0">
              🏃‍♀️
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-emerald-300 truncate">{config.title}</h2>
              <p className="text-[11px] text-slate-300 truncate">{config.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShareCampaign}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-300 text-[11px] font-black flex items-center gap-1 cursor-pointer"
            >
              {copiedShare ? <Check size={13} /> : <Share2 size={13} />} แชร์
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
          {/* Progress Summary Card */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-500/20 via-teal-600/15 to-amber-500/15 border border-emerald-400/35 p-4 space-y-3">
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-emerald-200">ระยะทางสะสมของคุณ (อนุมัติแล้ว)</div>
                <div className="text-3xl font-black text-white tracking-tight mt-0.5">
                  {myApprovedKm.toFixed(2)} <span className="text-sm font-bold text-emerald-300">/ {maxTargetKm} กม.</span>
                </div>
                {myPendingKm > 0 && (
                  <div className="text-[10.5px] font-bold text-amber-300 mt-0.5">
                    ⏳ รอแอดมินตรวจอีก +{myPendingKm.toFixed(2)} กม.
                  </div>
                )}
              </div>
              <div className="text-right">
                <span className="inline-block px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] font-black">
                  เหลือสิทธิ์ {quotaRemaining}/{config.maxQuota}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-3 rounded-full bg-slate-900/70 overflow-hidden border border-white/10">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300 transition-all duration-500"
              />
            </div>

            {/* Reward Tiers */}
            <div className="space-y-2 pt-1">
              {(config.tiers || []).map((tier) => {
                const unlocked = myApprovedKm >= Number(tier.km);
                const redeemed = myRedemptions.find((r) => r.tierId === tier.id);
                return (
                  <div
                    key={tier.id}
                    className={`rounded-xl p-2.5 border flex items-center justify-between gap-2 ${
                      redeemed
                        ? 'bg-emerald-500/20 border-emerald-400/50'
                        : unlocked
                        ? 'bg-amber-400/15 border-amber-300/50'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black text-white flex items-center gap-1.5">
                        <span>{tier.badge || '🎁'}</span>
                        <span className="truncate">{tier.title}</span>
                      </div>
                      <div className="text-[10px] text-slate-300">
                        ครบ {tier.km} กม. • {tier.desc}
                      </div>
                      {redeemed && (
                        <div className="text-[10.5px] font-black text-emerald-300 mt-0.5">
                          ✅ รหัสสิทธิ์: {redeemed.couponCode} {redeemed.status === 'used' ? '(ใช้สิทธิ์แล้ว)' : '(พร้อมใช้หน้าร้าน)'}
                        </div>
                      )}
                    </div>
                    {redeemed ? (
                      onGoToBooking && redeemed.status !== 'used' ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose?.();
                            onGoToBooking();
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500 text-white text-[10.5px] font-black shrink-0 flex items-center gap-1 cursor-pointer"
                        >
                          <Calendar size={12} /> จองคิว
                        </button>
                      ) : (
                        <span className="text-[10px] font-black text-emerald-300 shrink-0">รับแล้ว</span>
                      )
                    ) : unlocked ? (
                      <button
                        type="button"
                        disabled={redeemingTierId === tier.id}
                        onClick={() => handleRedeemTier(tier)}
                        className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#07142b] text-[11px] font-black shrink-0 cursor-pointer"
                      >
                        {redeemingTierId === tier.id ? '...' : 'แลกฟรี! 🎁'}
                      </button>
                    ) : (
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">
                        อีก {Math.max(0, Number(tier.km) - myApprovedKm).toFixed(1)} กม.
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4-Tab Switcher */}
          <div className="grid grid-cols-4 gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
            {[
              { id: 'gps', label: '🏃‍♀️ GPS สด' },
              { id: 'upload', label: '📸 ส่งรูป' },
              { id: 'news', label: '📰 ข่าววิ่ง' },
              { id: 'board', label: '🏆 อันดับ' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`py-2 px-1.5 rounded-xl text-[10.5px] font-black transition-all cursor-pointer truncate ${
                  activeTab === t.id
                    ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-[#07142b] shadow-md'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: LIVE GPS RUN TRACKER */}
          {activeTab === 'gps' && (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-4">
              <div className="text-center space-y-1">
                <div className="text-[11px] font-bold text-emerald-300 flex items-center justify-center gap-1">
                  <MapPin size={13} /> โหมดจับระยะ GPS จริง (กันโกงความเร็ว &le; {config.maxSpeedKmh} กม./ชม.)
                </div>
                <div className="text-5xl font-black text-white tabular-nums tracking-tight pt-1">
                  {gpsDistanceKm.toFixed(2)}
                </div>
                <div className="text-xs font-bold text-slate-400">กิโลเมตร (KM)</div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-slate-900/60 border border-white/10 p-2.5 text-center">
                  <Clock size={14} className="mx-auto text-sky-300 mb-1" />
                  <div className="text-sm font-black tabular-nums">{fmtDuration(gpsElapsedSec)}</div>
                  <div className="text-[9.5px] text-slate-400">เวลาวิ่ง</div>
                </div>
                <div className="rounded-xl bg-slate-900/60 border border-white/10 p-2.5 text-center">
                  <Gauge size={14} className="mx-auto text-amber-300 mb-1" />
                  <div className="text-sm font-black tabular-nums">{currentSpeedKmh.toFixed(1)}</div>
                  <div className="text-[9.5px] text-slate-400">กม./ชม.</div>
                </div>
                <div className="rounded-xl bg-slate-900/60 border border-white/10 p-2.5 text-center">
                  <Flame size={14} className="mx-auto text-rose-400 mb-1" />
                  <div className="text-sm font-black tabular-nums">{Math.round(gpsDistanceKm * 62)}</div>
                  <div className="text-[9.5px] text-slate-400">แคลอรี</div>
                </div>
              </div>

              {speedWarning && (
                <div className="rounded-xl bg-amber-500/20 border border-amber-400/50 px-3 py-2 text-[11px] font-bold text-amber-200 flex items-center gap-2">
                  <ShieldAlert size={16} className="shrink-0 text-amber-300" />
                  <span>ความเร็วเกิน {config.maxSpeedKmh} กม./ชม. (คล้ายการขับรถ) ระบบพักการนับระยะชั่วคราวค่ะ</span>
                </div>
              )}

              {gpsError && (
                <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-2 text-[11px] font-bold text-rose-200 flex items-center gap-2">
                  <AlertTriangle size={15} className="shrink-0" />
                  <span>{gpsError}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                {runStatus === 'idle' ? (
                  <button
                    type="button"
                    disabled={savingGps}
                    onClick={handleStartGpsRun}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 hover:brightness-105 text-[#07142b] font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <Play size={18} className="fill-current" /> เริ่มวิ่งเอาหน้าเลย!
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={runStatus === 'running' ? handlePauseGpsRun : handleStartGpsRun}
                      className="flex-1 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#07142b] font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {runStatus === 'running' ? <Pause size={16} /> : <Play size={16} />}
                      {runStatus === 'running' ? 'พักชั่วคราว' : 'วิ่งต่อ'}
                    </button>
                    <button
                      type="button"
                      disabled={savingGps}
                      onClick={handleFinishGpsRun}
                      className="flex-1 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {savingGps ? <Loader2 size={15} className="animate-spin" /> : <Square size={15} className="fill-current" />}
                      จบ &amp; บันทึกผล
                    </button>
                  </>
                )}
              </div>
              {runStatus === 'running' && (
                <button
                  type="button"
                  onClick={() => {
                    acquireWakeLock();
                    setPocketDimMode(true);
                  }}
                  className="w-full py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-900 border border-emerald-400/30 text-emerald-200 text-xs font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Moon size={14} className="text-amber-300" />
                  โหมดจอดำใส่กระเป๋า (กันหน้าจอดับ &amp; ประหยัดแบต)
                </button>
              )}

              <p className="text-[10px] text-center text-slate-400 leading-relaxed">
                {IS_NATIVE_APP
                  ? '🟢 โหมดแอป Native: รองรับจับระยะ GPS เบื้องหลังเต็มรูปแบบ ปิดล็อกหน้าจอใส่วิ่งได้เลยค่ะ'
                  : wakeLockActive
                  ? '🟢 เปิดระบบกันหน้าจอดับ (Wake Lock) แล้ว — แตะ "โหมดจอดำใส่กระเป๋า" เพื่อประหยัดแบตขณะวิ่งได้เลยค่ะ'
                  : '💡 หากกดปุ่มล็อกหน้าจอ มือถือจะพัก GPS ชั่วคราว แนะนำกด "โหมดจอดำใส่กระเป๋า" หรือใช้นาฬิกาวิ่งแล้วส่งรูปผลวิ่งค่ะ'}
              </p>
            </div>
          )}

          {/* TAB 2: UPLOAD PROOF FROM WATCH / APP */}
          {activeTab === 'upload' && (
            <form onSubmit={handleSubmitProof} className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
              <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                <Camera size={15} /> ส่งภาพแคปผลวิ่ง (Garmin / Apple Watch / Strava / Nike Run)
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10.5px] font-bold text-slate-300 block mb-1">ระยะทางที่วิ่ง (กม.) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.2"
                    max="100"
                    required
                    value={uploadKm}
                    onChange={(e) => setUploadKm(e.target.value)}
                    placeholder="เช่น 5.20"
                    className="w-full bg-slate-900/70 border border-white/15 rounded-xl px-3 py-2 text-sm font-black text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
                <div>
                  <label className="text-[10.5px] font-bold text-slate-300 block mb-1">เวลาที่ใช้ (นาที)</label>
                  <input
                    type="number"
                    min="1"
                    max="600"
                    value={uploadMin}
                    onChange={(e) => setUploadMin(e.target.value)}
                    placeholder="เช่น 32"
                    className="w-full bg-slate-900/70 border border-white/15 rounded-xl px-3 py-2 text-sm font-black text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-slate-300 block mb-1">แอป / นาฬิกาที่ใช้บันทึก</label>
                <select
                  value={uploadApp}
                  onChange={(e) => setUploadApp(e.target.value)}
                  className="w-full bg-slate-900/70 border border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-emerald-400"
                >
                  {APP_SOURCES.map((src) => (
                    <option key={src} value={src} className="bg-[#07142b]">
                      {src}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-slate-300 block mb-1">แนบรูปผลวิ่ง (เห็นระยะทางและวันที่ชัดเจน) *</label>
                <label className="block w-full rounded-2xl border-2 border-dashed border-emerald-400/40 bg-emerald-500/5 hover:bg-emerald-500/10 p-4 text-center cursor-pointer transition-colors">
                  <input type="file" accept="image/*" onChange={handleSelectProofFile} className="hidden" />
                  {uploadPreview ? (
                    <img src={uploadPreview} alt="หลักฐานการวิ่ง" className="max-h-44 mx-auto rounded-xl object-contain" />
                  ) : (
                    <div className="space-y-1 text-emerald-200">
                      <Upload size={22} className="mx-auto" />
                      <div className="text-xs font-bold">แตะเพื่อเลือกรูปแคปหน้าจอผลวิ่ง</div>
                    </div>
                  )}
                </label>
              </div>

              <button
                type="submit"
                disabled={uploadingProof}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:brightness-105 text-[#07142b] font-black text-sm flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 cursor-pointer"
              >
                {uploadingProof ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                {uploadingProof ? 'กำลังส่งหลักฐาน...' : 'ส่งผลวิ่งสะสมระยะ'}
              </button>
            </form>
          )}

          {/* TAB 3: RUNNING NEWS, SAMUI RACES & POPULAR ROUTES */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              {/* Quick Race Portals */}
              <div className="rounded-2xl bg-gradient-to-br from-emerald-950/70 via-teal-950/60 to-slate-900 border border-emerald-400/25 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-black text-emerald-200 flex items-center gap-1.5">
                    <Calendar size={14} /> ปฏิทิน &amp; สมัครงานวิ่งสมุย / ทั่วไทย
                  </h4>
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                    อัปเดตสด
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href="https://www.runlah.com/search?q=สุราษฎร์ธานี"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-center text-[10px] font-black text-white flex flex-col items-center gap-0.5"
                  >
                    <span>🏃 Runlah</span>
                    <span className="text-[9px] text-emerald-300 font-bold">งานวิ่งภาคใต้</span>
                  </a>
                  <a
                    href="https://race.thai.run/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-center text-[10px] font-black text-white flex flex-col items-center gap-0.5"
                  >
                    <span>🏅 Thai.run</span>
                    <span className="text-[9px] text-amber-300 font-bold">สมัคร/ค้นรูปวิ่ง</span>
                  </a>
                  <a
                    href="https://www.wingnaidee.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-center text-[10px] font-black text-white flex flex-col items-center gap-0.5"
                  >
                    <span>📅 WingNaiDee</span>
                    <span className="text-[9px] text-cyan-300 font-bold">ปฏิทินวิ่งไทย</span>
                  </a>
                </div>

                {/* Signature Samui Races */}
                <div className="space-y-2 pt-1">
                  {SAMUI_SIGNATURE_RACES.map((race) => (
                    <a
                      key={race.id}
                      href={race.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-xl bg-black/25 hover:bg-black/35 border border-white/10 p-3 space-y-1 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${race.badgeColor}`}>
                          {race.tag}
                        </span>
                        <span className="text-[10px] font-bold text-amber-300">{race.distance}</span>
                      </div>
                      <div className="text-xs font-black text-white flex items-center justify-between gap-2">
                        <span>{race.name}</span>
                        <ExternalLink size={12} className="text-emerald-300 shrink-0" />
                      </div>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed">{race.desc}</p>
                      <div className="text-[10px] text-emerald-300/90 font-bold">📍 {race.location}</div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Live Running News Feed */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                    <Newspaper size={14} className="text-amber-300" /> ข่าวสารวงการวิ่งล่าสุด
                  </h4>
                  <div className="flex items-center gap-1.5">
                    {[
                      { id: 'samui', label: '🏝️ สมุย/สุราษฎร์ฯ' },
                      { id: 'thailand', label: '🇹🇭 วงการวิ่งไทย' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setNewsScope(s.id)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-black border cursor-pointer transition-all ${
                          newsScope === s.id
                            ? 'bg-amber-300 text-[#07142b] border-amber-200'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={newsLoading}
                      onClick={() => fetchRunningNews(newsScope, true)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 cursor-pointer disabled:opacity-50"
                      title="รีเฟรชข่าววิ่ง"
                    >
                      <RefreshCw size={12} className={newsLoading ? 'animate-spin' : ''} />
                    </button>
                  </div>
                </div>

                {newsLoading ? (
                  <div className="py-8 flex flex-col items-center justify-center gap-2 text-slate-300 text-xs">
                    <Loader2 size={20} className="animate-spin text-emerald-400" />
                    <span>กำลังดึงข่าวงานวิ่งล่าสุด...</span>
                  </div>
                ) : newsItems.length > 0 ? (
                  <div className="space-y-2">
                    {newsItems.map((n, idx) => (
                      <a
                        key={`${n.link}-${idx}`}
                        href={n.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block rounded-xl bg-black/25 hover:bg-black/40 border border-white/10 p-3 transition-colors space-y-1"
                      >
                        <div className="text-xs font-bold text-slate-100 leading-snug flex items-start justify-between gap-2">
                          <span>{n.title}</span>
                          <ExternalLink size={12} className="text-amber-300 shrink-0 mt-0.5" />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-bold text-emerald-300/90">{n.source}</span>
                          <span>
                            {n.pubDate
                              ? new Date(n.pubDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })
                              : 'ล่าสุด'}
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-slate-400">
                    ไม่พบข่าวใหม่ในขณะนี้ ลองกดปุ่มค้นหางานวิ่งด้านบนได้เลยค่ะ
                  </div>
                )}
              </div>

              {/* Popular Koh Samui Running Routes */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-2.5">
                <h4 className="text-xs font-black text-teal-200 flex items-center gap-1.5">
                  <MapPin size={14} className="text-teal-300" /> เส้นทางวิ่งยอดฮิตของคนสมุย
                </h4>
                <div className="space-y-2">
                  {SAMUI_POPULAR_ROUTES.map((rt) => (
                    <div
                      key={rt.name}
                      className="rounded-xl bg-black/25 border border-white/10 p-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-white">{rt.name}</span>
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-400/20 text-emerald-200">
                            {rt.dist}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-0.5 leading-snug">{rt.tip}</p>
                      </div>
                      <a
                        href={rt.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#07142b] text-[10px] font-black shrink-0"
                      >
                        แผนที่
                      </a>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('gps')}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-[#07142b] text-xs font-black flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all cursor-pointer"
                >
                  🏃‍♀️ พร้อมแล้ว! ไปจับ GPS วิ่งสะสม กม. กันเลย
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: LEADERBOARD & MY HISTORY */}
          {activeTab === 'board' && (
            <div className="space-y-4">
              {/* Top Runners Leaderboard */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-2.5">
                <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                  <Trophy size={15} /> อันดับนักวิ่งหน้าใส (Top Runners)
                </div>
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">ยังไม่มีสถิติ — มาเป็นนักวิ่งคนแรกกันเลย! 🏃‍♀️</p>
                ) : (
                  <div className="space-y-1.5">
                    {leaderboard.slice(0, 10).map((row, idx) => (
                      <div
                        key={row.key}
                        className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 ${
                          idx === 0
                            ? 'bg-amber-400/20 border border-amber-300/40'
                            : 'bg-slate-900/50 border border-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 text-center text-xs font-black text-amber-300">
                            {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                          </span>
                          {row.photo ? (
                            <img src={row.photo} alt="" referrerPolicy="no-referrer" className="w-7 h-7 rounded-full object-cover border border-white/20 shrink-0" />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-emerald-500/30 text-emerald-200 text-xs font-black flex items-center justify-center shrink-0">
                              {row.name.slice(0, 1)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-white truncate">{row.name}</div>
                            <div className="text-[10px] text-slate-400">{row.runs} ครั้ง</div>
                          </div>
                        </div>
                        <span className="text-xs font-black text-emerald-300 shrink-0">
                          {row.totalKm.toFixed(2)} กม.
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* My Run History */}
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-2">
                <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                  <Award size={15} /> ประวัติการวิ่งของคุณ ({mySubmissions.length})
                </div>
                {mySubmissions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-3">ยังไม่มีประวัติการวิ่ง</p>
                ) : (
                  <div className="space-y-1.5">
                    {mySubmissions.slice(0, 10).map((s) => (
                      <div key={s.id} className="rounded-xl bg-slate-900/60 border border-white/5 px-3 py-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-black text-white">
                            {Number(s.distanceKm || 0).toFixed(2)} กม. • <span className="text-slate-300 font-normal">{s.appSource || s.mode}</span>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {s.createdAtIso ? new Date(s.createdAtIso).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                            s.status === 'approved'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : s.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {s.status === 'approved' ? '✅ อนุมัติแล้ว' : s.status === 'rejected' ? '❌ ไม่อนุมัติ' : '⏳ รอตรวจ'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pocket Dim Mode (OLED Black Screen to keep GPS alive & save battery without OS locking screen) */}
      {pocketDimMode && runStatus === 'running' && (
        <div
          className="fixed inset-0 z-[140] bg-black text-white flex flex-col items-center justify-center p-6 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-center space-y-3 opacity-75">
            <div className="text-xs font-bold text-emerald-400 flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              กำลังจับระยะ GPS (โหมดจอดำประหยัดแบต)
            </div>
            <div className="text-6xl font-black tabular-nums tracking-tight text-slate-100">
              {gpsDistanceKm.toFixed(2)}
            </div>
            <div className="text-sm font-bold text-slate-400">
              กม. • {fmtDuration(gpsElapsedSec)} • {currentSpeedKmh.toFixed(1)} กม./ชม.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPocketDimMode(false)}
            className="mt-12 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-slate-200 text-xs font-black flex items-center gap-2 cursor-pointer"
          >
            <Sun size={15} className="text-amber-300" /> แตะเพื่อกลับหน้าจอปกติ
          </button>
          <p className="text-[10px] text-slate-500 mt-4 text-center max-w-xs">
            ไม่ต้องกดปุ่มล็อกข้างเครื่อง วางใส่กระเป๋าได้เลย หน้าจอดำจะช่วยประหยัดแบตและไม่ตัดสัญญาณ GPS ค่ะ
          </p>
        </div>
      )}
    </div>
  );
}

