import { useState, useEffect, useCallback } from 'react';

export const SHOP_COORDS = {
  lat: 9.5356983,
  lng: 100.041699,
};

const CACHE_KEY = 'iris_shop_distance_v1';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export function calculateRoadDistanceKm(lat1, lng1, lat2 = SHOP_COORDS.lat, lng2 = SHOP_COORDS.lng) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightKm = R * c;
  // Apply road-winding factor (~1.22x on Koh Samui roads)
  return straightKm * 1.22;
}

export function formatShopDistance(km) {
  if (typeof km !== 'number' || !Number.isFinite(km) || km < 0) return null;
  const driveMins = Math.max(2, Math.round((km / 32) * 60)); // ~32 km/h average Koh Samui road speed
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 10) * 10);
    return {
      distanceText: `${meters} ม.`,
      timeText: `~${driveMins} นาที`,
      label: `ห่างจากคุณ ${meters} ม. • ~${driveMins} นาที`,
      km,
      driveMins,
    };
  }
  if (km <= 50) {
    const rounded = km < 10 ? km.toFixed(1) : Math.round(km).toString();
    return {
      distanceText: `${rounded} กม.`,
      timeText: `~${driveMins} นาที`,
      label: `ห่างจากคุณ ${rounded} กม. • ~${driveMins} นาที`,
      km,
      driveMins,
    };
  }
  const roundedFar = Math.round(km).toLocaleString();
  return {
    distanceText: `${roundedFar} กม.`,
    timeText: '',
    label: `ห่างจากคุณ ${roundedFar} กม. (เกาะสมุย)`,
    km,
    driveMins: null,
  };
}

function readCachedDistance() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return formatShopDistance(parsed.km);
  } catch {
    return null;
  }
}

export function useShopDistance({ autoIfGranted = true } = {}) {
  const [info, setInfo] = useState(() => readCachedDistance());
  const [loading, setLoading] = useState(false);
  const [denied, setDenied] = useState(false);

  const requestDistance = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setDenied(true);
      return;
    }
    setLoading(true);
    setDenied(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const km = calculateRoadDistanceKm(pos.coords.latitude, pos.coords.longitude);
        const formatted = formatShopDistance(km);
        setInfo(formatted);
        setLoading(false);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ km, ts: Date.now() }));
        } catch {}
      },
      () => {
        setLoading(false);
        setDenied(true);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  }, []);

  useEffect(() => {
    if (!autoIfGranted || info) return;
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let cancelled = false;
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((res) => {
        if (!cancelled && res.state === 'granted') {
          requestDistance();
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [autoIfGranted, info, requestDistance]);

  return { info, loading, denied, requestDistance };
}

