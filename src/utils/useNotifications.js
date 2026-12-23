import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { onSnapshot, query, where, updateDoc, setDoc, doc, limit } from 'firebase/firestore';
import { getMessaging, getToken, onMessage, isSupported as isMessagingSupported } from 'firebase/messaging';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { app, db, getAppCollection, getAppDoc } from '../config/firebase';
import {
  isIrisSoundEnabled,
  setIrisSoundEnabled,
  unlockIrisAudio,
  playIrisNotificationSound,
} from './irisSound';

const LOCAL_READ_KEY = 'iris_notif_read_broadcasts_v1';

const normalizePhone = (raw) => {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('66') && digits.length >= 11) return '0' + digits.slice(2);
  return digits;
};

const getTimestampMs = (item) => {
  if (!item) return 0;
  if (item.createdAt?.toMillis) return item.createdAt.toMillis();
  if (item.createdAt?.seconds) return item.createdAt.seconds * 1000;
  if (item.createdAtIso) {
    const t = Date.parse(item.createdAtIso);
    return Number.isNaN(t) ? 0 : t;
  }
  return 0;
};

const loadLocalReadIds = () => {
  try {
    const raw = localStorage.getItem(LOCAL_READ_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
};

const saveLocalReadIds = (setObj) => {
  try {
    const arr = Array.from(setObj).slice(-250);
    localStorage.setItem(LOCAL_READ_KEY, JSON.stringify(arr));
  } catch {
    // ignore storage quota errors
  }
};

export function useNotifications({ customerData, onNavigate }) {
  const [broadcastDocs, setBroadcastDocs] = useState([]);
  const [personalById, setPersonalById] = useState([]);
  const [personalByPhone, setPersonalByPhone] = useState([]);
  const [personalByLine, setPersonalByLine] = useState([]);
  const [localReadIds, setLocalReadIds] = useState(() => loadLocalReadIds());
  const [liveToast, setLiveToast] = useState(null);
  const [pushStatus, setPushStatus] = useState('default');
  const [pushEnabling, setPushEnabling] = useState(false);
  const [vapidKey, setVapidKey] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(() => isIrisSoundEnabled());

  // ปลดล็อกระบบเสียงบน iOS/Android เมื่อลูกค้าแตะหน้าจอครั้งแรก
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onFirstTap = () => unlockIrisAudio();
    window.addEventListener('pointerdown', onFirstTap, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstTap, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstTap);
      window.removeEventListener('touchstart', onFirstTap);
    };
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      setIrisSoundEnabled(next);
      if (next) playIrisNotificationSound({ force: true });
      return next;
    });
  }, []);

  const testIrisSound = useCallback(() => {
    unlockIrisAudio();
    playIrisNotificationSound({ force: true });
  }, []);

  const seenIdsRef = useRef(new Set());
  const bootedRef = useRef(false);
  const toastTimerRef = useRef(null);

  const customerId = customerData?.isGuest ? '' : String(customerData?.id || '');
  const customerPhone = customerData?.isGuest
    ? ''
    : normalizePhone(customerData?.phone || customerData?.['เบอร์โทร'] || customerData?.['เบอร์โทรศัพท์'] || '');
  const lineUserId = customerData?.isGuest ? '' : String(customerData?.lineUserId || '');
  const isVip = Boolean(customerData && !customerData.isGuest && customerData.isApproved);

  // 1. โหลด VAPID key จาก config/notifications (ถ้าแอดมินตั้งค่าไว้)
  useEffect(() => {
    const unsub = onSnapshot(
      getAppDoc('config', 'notifications'),
      (snap) => {
        if (snap.exists()) {
          setVapidKey(String(snap.data()?.vapidKey || '').trim());
        }
      },
      () => {}
    );
    return () => unsub();
  }, []);

  // 1.5 บันทึกสถานะ "มีแอพ IRIS" ลงข้อมูลลูกค้าอัตโนมัติ (แม้ลูกค้าจะยังไม่กดเปิดรับ Push ก็ตาม)
  const trackedAppKeyRef = useRef('');
  useEffect(() => {
    if (typeof window === 'undefined' || !customerId || customerId === 'apple_review_demo') return;
    let plat = '';
    if (Capacitor.isNativePlatform()) {
      plat = Capacitor.getPlatform() === 'android' ? 'android' : 'ios';
    } else if (window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone) {
      plat = 'pwa';
    }
    if (!plat) return;
    const key = `${customerId}_${plat}`;
    if (trackedAppKeyRef.current === key) return;
    trackedAppKeyRef.current = key;
    setDoc(
      doc(db, 'customers', customerId),
      {
        hasIrisApp: true,
        appPlatform: plat,
        lastAppSeenAt: new Date().toISOString(),
      },
      { merge: true }
    ).catch(() => {});
  }, [customerId]);

  // 2. ตรวจสอบสถานะ Push Notification ของอุปกรณ์ (รองรับทั้ง Native iOS/Android และ Web/PWA)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (Capacitor.isNativePlatform()) {
      PushNotifications.checkPermissions()
        .then((res) => {
          const st = res.receive === 'granted' ? 'granted' : res.receive === 'denied' ? 'denied' : 'default';
          setPushStatus(st);
        })
        .catch(() => setPushStatus('default'));
      return;
    }
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone;
    if (isIos && !isStandalone) {
      setPushStatus('ios-browser');
      return;
    }
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setPushStatus('unsupported');
      return;
    }
    setPushStatus(Notification.permission || 'default');
  }, []);

  // 2.5 ฟัง Native Push Listeners ก่อนแล้วค่อยเรียก register() (กัน race condition)
  useEffect(() => {
    if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return undefined;
    let regListener = null;
    let errListener = null;
    let recvListener = null;
    let actListener = null;

    const setup = async () => {
      regListener = await PushNotifications.addListener('registration', async (tokenObj) => {
        const token = tokenObj?.value;
        if (!token) return;
        const tokenId = `native_${token.slice(-40).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
        try {
          await setDoc(
            doc(db, 'customer_push_tokens', tokenId),
            {
              token,
              platform: Capacitor.getPlatform(),
              customerId,
              phone: customerPhone,
              lineUserId,
              isVip,
              active: true,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
          console.log('✅ Saved native push token:', tokenId);
        } catch (saveErr) {
          console.error('❌ Save native push token failed:', saveErr);
        }
      });

      errListener = await PushNotifications.addListener('registrationError', (err) => {
        console.error('❌ Native push registrationError:', JSON.stringify(err));
      });

      recvListener = await PushNotifications.addListener('pushNotificationReceived', () => {
        // บน iOS Native ตัว Capacitor presentationOptions แสดงแบนเนอร์และเล่นเสียง iris_notif.caf ให้อยู่แล้ว
        // ไม่ต้องเด้ง liveToast หรือเล่นเสียงซ้ำใน JS อีก เพื่อไม่ให้แจ้งเตือนเบิ้ล 2 รอบ
      });

      actListener = await PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
        const d = action?.notification?.data || {};
        onNavigate?.({ category: d.category || 'promo', deepLink: d });
      });

      // เมื่อผูก listener เรียบร้อยแล้ว ถ้าอนุญาตสิทธิ์อยู่แล้วให้ register() ทันที
      const perm = await PushNotifications.checkPermissions().catch(() => ({ receive: 'prompt' }));
      if (perm.receive === 'granted') {
        await PushNotifications.register().catch(() => {});
      }
    };
    setup().catch(() => {});

    return () => {
      regListener?.remove?.();
      errListener?.remove?.();
      recvListener?.remove?.();
      actListener?.remove?.();
    };
  }, [customerId, customerPhone, lineUserId, isVip, onNavigate]);

  // 3. Subscribe แจ้งเตือน Broadcast (ทั้งหมด + VIP)
  useEffect(() => {
    const qAll = query(
      getAppCollection('customer_notifications'),
      where('targetScope', 'in', ['all', 'vip']),
      limit(60)
    );
    const unsub = onSnapshot(
      qAll,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBroadcastDocs(list);
      },
      (err) => console.warn('Broadcast notif listener:', err?.message)
    );
    return () => unsub();
  }, []);

  // 4. Subscribe แจ้งเตือนส่วนตัวตาม customerId / phone / lineUserId
  useEffect(() => {
    if (!customerId) {
      setPersonalById([]);
      return;
    }
    const q = query(getAppCollection('customer_notifications'), where('customerId', '==', customerId), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => setPersonalById(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    return () => unsub();
  }, [customerId]);

  useEffect(() => {
    if (!customerPhone) {
      setPersonalByPhone([]);
      return;
    }
    const q = query(getAppCollection('customer_notifications'), where('customerPhone', '==', customerPhone), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => setPersonalByPhone(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    return () => unsub();
  }, [customerPhone]);

  useEffect(() => {
    if (!lineUserId) {
      setPersonalByLine([]);
      return;
    }
    const q = query(getAppCollection('customer_notifications'), where('lineUserId', '==', lineUserId), limit(60));
    const unsub = onSnapshot(
      q,
      (snap) => setPersonalByLine(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => {}
    );
    return () => unsub();
  }, [lineUserId]);

  // 5. รวมรายการ + ลบซ้ำ + เรียงใหม่สุดขึ้นบน
  const notifications = useMemo(() => {
    const map = new Map();
    const visibleBroadcasts = broadcastDocs.filter((d) => d.targetScope === 'all' || (d.targetScope === 'vip' && isVip));
    [...visibleBroadcasts, ...personalById, ...personalByPhone, ...personalByLine].forEach((item) => {
      if (!item?.id) return;
      const isBroadcast = item.targetScope === 'all' || item.targetScope === 'vip';
      const isRead = isBroadcast ? localReadIds.has(item.id) : Boolean(item.read) || localReadIds.has(item.id);
      map.set(item.id, { ...item, isRead });
    });
    return Array.from(map.values()).sort((a, b) => getTimestampMs(b) - getTimestampMs(a)).slice(0, 80);
  }, [broadcastDocs, personalById, personalByPhone, personalByLine, isVip, localReadIds]);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);

  // 6. แสดงป๊อปอัปแจ้งเตือนสดด้านบน (Shopee Toast) เมื่อมีแจ้งเตือนใหม่เข้ามาตอนเปิดแอพ
  useEffect(() => {
    if (notifications.length === 0) return;
    if (!bootedRef.current) {
      notifications.forEach((n) => seenIdsRef.current.add(n.id));
      bootedRef.current = true;
      return;
    }
    const newestUnread = notifications.find((n) => !n.isRead && !seenIdsRef.current.has(n.id));
    notifications.forEach((n) => seenIdsRef.current.add(n.id));

    if (newestUnread) {
      // บน Native iOS ตัวระบบ iOS เด้งแบนเนอร์ + เล่นเสียง iris_notif.caf จาก Push ให้อยู่แล้ว ไม่ต้องโชว์ป๊อปอัปซ้ำ
      if (!Capacitor.isNativePlatform()) {
        setLiveToast(newestUnread);
        playIrisNotificationSound();
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => setLiveToast(null), 5500);
      }
    }
  }, [notifications]);

  // 7. รับ Foreground FCM Message (ถ้าเปิด Push แล้ว)
  useEffect(() => {
    let unsubMsg = null;
    isMessagingSupported()
      .then((supported) => {
        if (!supported) return;
        const messaging = getMessaging(app);
        unsubMsg = onMessage(messaging, (payload) => {
          const title = payload?.notification?.title || payload?.data?.title;
          const body = payload?.notification?.body || payload?.data?.body;
          if (!title) return;
          setLiveToast({
            id: payload?.data?.notifId || `fcm-${Date.now()}`,
            title,
            body,
            category: payload?.data?.category || 'promo',
            deepLink: {
              tab: payload?.data?.tab || 'shop',
              orderId: payload?.data?.orderId || '',
              bookingId: payload?.data?.bookingId || '',
              productId: payload?.data?.productId || '',
              couponCode: payload?.data?.couponCode || '',
            },
          });
          playIrisNotificationSound();
          if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
          toastTimerRef.current = setTimeout(() => setLiveToast(null), 6000);
        });
      })
      .catch(() => {});
    return () => {
      if (typeof unsubMsg === 'function') unsubMsg();
    };
  }, []);

  // 8. ลงทะเบียน Push Notification Token (Native APNs/FCM บน iOS/Android หรือ Web Push บนเบราว์เซอร์)
  const enablePushNotifications = useCallback(async () => {
    if (typeof window === 'undefined') return false;
    if (Capacitor.isNativePlatform()) {
      setPushEnabling(true);
      try {
        const perm = await PushNotifications.requestPermissions();
        const granted = perm.receive === 'granted';
        setPushStatus(granted ? 'granted' : 'denied');
        if (granted) {
          await PushNotifications.register();
          playIrisNotificationSound({ force: true });
        }
        return granted;
      } catch (err) {
        console.warn('Native push enable error:', err);
        return false;
      } finally {
        setPushEnabling(false);
      }
    }
    if (!('Notification' in window)) {
      setPushStatus('unsupported');
      return false;
    }
    setPushEnabling(true);
    try {
      const permission = await Notification.requestPermission();
      setPushStatus(permission);
      if (permission !== 'granted') return false;

      const supported = await isMessagingSupported().catch(() => false);
      if (supported && 'serviceWorker' in navigator) {
        try {
          const swReg = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
          const messaging = getMessaging(app);
          const tokenOpts = { serviceWorkerRegistration: swReg };
          if (vapidKey) tokenOpts.vapidKey = vapidKey;
          const fcmToken = await getToken(messaging, tokenOpts);
          if (fcmToken) {
            const tokenId = fcmToken.slice(-40).replace(/[^a-zA-Z0-9_-]/g, '_');
            await setDoc(
              doc(db, 'customer_push_tokens', tokenId),
              {
                token: fcmToken,
                customerId,
                phone: customerPhone,
                lineUserId,
                isVip,
                active: true,
                userAgent: navigator.userAgent.slice(0, 180),
                updatedAt: new Date().toISOString(),
              },
              { merge: true }
            );
          }
        } catch (fcmErr) {
          console.warn('FCM token registration note:', fcmErr?.message);
        }
      }

      // แสดงแจ้งเตือนทดสอบทันทีเพื่อให้ลูกค้ามั่นใจว่าเปิดสำเร็จ
      try {
        new Notification('✨ เปิดการแจ้งเตือน IRIS สำเร็จ!', {
          body: 'คุณจะได้รับแจ้งเตือนสถานะพัสดุ นัดหมาย และโปรโมชั่น VIP ทันทีค่ะ',
          icon: '/pwa-192.png',
        });
      } catch {
        // Safari standalone uses SW notification
      }
      return true;
    } finally {
      setPushEnabling(false);
    }
  }, [customerId, customerPhone, lineUserId, isVip, vapidKey]);

  // 9. อัปเดตอ่านแล้ว (รายรายการ & อ่านทั้งหมด)
  const markRead = useCallback((item) => {
    if (!item?.id) return;
    setLocalReadIds((prev) => {
      const next = new Set(prev);
      next.add(item.id);
      saveLocalReadIds(next);
      return next;
    });
    if (item.targetScope === 'user' && !item.read) {
      updateDoc(doc(db, 'customer_notifications', item.id), { read: true }).catch(() => {});
    }
  }, []);

  const markAllRead = useCallback(() => {
    const next = new Set(localReadIds);
    notifications.forEach((n) => {
      next.add(n.id);
      if (n.targetScope === 'user' && !n.read) {
        updateDoc(doc(db, 'customer_notifications', n.id), { read: true }).catch(() => {});
      }
    });
    setLocalReadIds(next);
    saveLocalReadIds(next);
  }, [localReadIds, notifications]);

  const handleSelectNotification = useCallback(
    (item) => {
      if (!item) return;
      markRead(item);
      setLiveToast(null);
      onNavigate?.(item);
    },
    [markRead, onNavigate]
  );

  return {
    notifications,
    unreadCount,
    liveToast,
    dismissLiveToast: () => setLiveToast(null),
    pushStatus,
    pushEnabling,
    enablePushNotifications,
    soundEnabled,
    toggleSound,
    testIrisSound,
    markRead,
    markAllRead,
    handleSelectNotification,
  };
}

