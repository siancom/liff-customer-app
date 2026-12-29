import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  QrCode, Clock, CheckCircle, CreditCard, ChevronRight, User, 
  AlertCircle, Info, Ticket, Phone, Loader2, ArrowRight, Tag, 
  LogOut, Sparkles, MapPin, Award, Banknote, ShoppingBag, HeartPulse,
  History as HistoryIcon, ShoppingCart, ReceiptText, ArrowDownToLine, X, CalendarDays, CalendarPlus, Gift, HelpCircle, UserPlus, ShieldCheck,
  Camera, Eye, Database, FileText, RotateCw, Bell, MessageCircle, Lock
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { auth, app, getAppCollection, getAppDoc, db } from './config/firebase';
import {
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signOut,
} from 'firebase/auth';
import { onSnapshot, addDoc, writeBatch, doc, query, where, updateDoc, arrayUnion, getDocs, getDoc, setDoc } from 'firebase/firestore';

import Shop from './pages/Shop';
import Orders from './pages/Orders';
import Booking from './pages/Booking';
import Privileges from './pages/Privileges';
import BookingModal from './components/modals/BookingModal';
import ShopLocationModal from './components/modals/ShopLocationModal';
import WriteReviewModal from './components/modals/WriteReviewModal';
import FirstRunPermissionsModal from './components/modals/FirstRunPermissionsModal';
import CartCheckoutModal from './components/modals/CartCheckoutModal';
import OrderSuccessModal from './components/modals/OrderSuccessModal';
import MyInstallmentsModal from './components/modals/MyInstallmentsModal';
import ProductDetailModal from './components/modals/ProductDetailModal';
import OrderDetailModal from './components/modals/OrderDetailModal';
import PromotionModal from './components/modals/PromotionModal';
import { fetchWithProxy, WOO_CFG } from './utils/wooProxy';
import { BROCHURE_COURSES, FACIAL_AJ_MASTER_COURSE } from './data/mockData';
import { getFullPrice, computeFinalPrice } from './utils/priceUtils';

// --- 🌟 SKIN AI MODALS 🌟 ---
import SkinCheckModal from './components/modals/SkinCheckModal';
import SkinProgressModal from './components/modals/SkinProgressModal';
import AIFeedbackModal from './components/modals/AIFeedbackModal';

// --- WALLET MODAL ---
import WalletTopUpModal from './components/modals/WalletTopUpModal';
import HelpCenterModal from './components/modals/HelpCenterModal';
import VipRegistrationModal from './components/modals/VipRegistrationModal';
import MemberCardViewModal from './components/modals/MemberCardViewModal';
import AddressModal from './components/modals/AddressModal';
import ReviewArticleSection from './components/ReviewArticleSection';
import FacebookPageFeedSection from './components/FacebookPageFeedSection';
import ReviewArticleModal from './components/modals/ReviewArticleModal';
import { LanguageToggle } from './i18n/LanguageContext';

// ⚡ Instant Boot Local Cache (Stale-While-Revalidate) — เปิดแอปปุ๊บแสดงสินค้า/คอร์ส/บทความ/คูปองทันที 0ms แล้วซิงค์สดในพื้นหลัง
function readIrisCache(key, fallback = []) {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeIrisCache(key, list) {
  try {
    if (typeof window === 'undefined' || !Array.isArray(list)) return;
    const serialized = JSON.stringify(list);
    // ป้องกัน localStorage เต็ม (จำกัดขนาดแคชแต่ละหมวดไม่เกิน 1.5MB)
    if (serialized.length < 1_500_000) {
      window.localStorage.setItem(key, serialized);
    }
  } catch {
    // ignore QuotaExceededError / private browsing
  }
}
import WriteCreamReviewModal from './components/modals/WriteCreamReviewModal';
import NotificationsDrawer from './components/NotificationsDrawer';
import ChatDrawer from './components/ChatDrawer';
import ReferralHubCard from './components/ReferralHubCard';
import TarotReadingModal from './components/modals/TarotReadingModal';
import RunForGlowModal from './components/modals/RunForGlowModal';
import IrisRadioPlayer from './components/IrisRadioPlayer';
import SamuiWeatherModal from './components/modals/SamuiWeatherModal';
import IrisTvVideoModal from './components/modals/IrisTvVideoModal';
import DailyGlowCheckInModal from './components/modals/DailyGlowCheckInModal';
import SamuiQuickHubModal from './components/modals/SamuiQuickHubModal';
import DailyLuckyColorModal from './components/modals/DailyLuckyColorModal';
import DailyMysteryDealModal from './components/modals/DailyMysteryDealModal';
import GlowDiaryModal from './components/modals/GlowDiaryModal';
import IrisAiChatModal from './components/modals/IrisAiChatModal';
import IrisFacialSpaGameModal from './components/modals/IrisFacialSpaGameModal';
import IrisBubbleShooterModal from './components/modals/IrisBubbleShooterModal';
import IrisAcneExtractionGameModal from './components/modals/IrisAcneExtractionGameModal';
import IrisMoleFortuneModal from './components/modals/IrisMoleFortuneModal';
import BalancePaymentModal from './components/modals/BalancePaymentModal';
import IrisSplashLoader from './components/IrisSplashLoader';
import IrisOnboardingModal from './components/IrisOnboardingModal';
import IrisAppTour from './components/IrisAppTour';
import { speakCustomerBookingConfirmation } from './utils/bookingVoiceAlert';
import { useNotifications } from './utils/useNotifications';
import { DEFAULT_BOOKING_CONFIG, calculateBookingDuration } from './utils/bookingConfig';
import { sendBookingLineNotification, sendOrderLineNotification } from './utils/lineUtils';
import {
  formatStandardAddress,
  normalizeShippingAddressString,
  extractCustomerStandardAddress,
  buildCustomerAddressFirestorePayload,
  buildAddressBookFirestorePayload,
} from './utils/thaiAddress';

// --- UTILS ---
import { buildCustomerData } from './utils/customerUtils';
import { parseThaiDate } from './utils/helpers';

function parseNumber(val) {
  if (val === undefined || val === null) return 0;
  const cleaned = String(val).replace(/,/g, '').replace(/[^\d.-]/g, '').trim();
  return parseFloat(cleaned) || 0;
}

function getFuzzyKey(obj, targetKeys) {
  if (!obj) return undefined;
  const targets = Array.isArray(targetKeys) ? targetKeys : [targetKeys];
  for (let target of targets) {
    if (obj[target] !== undefined) return obj[target];
    const cleanTarget = target.replace(/\s/g, '').toLowerCase();
    const foundKey = Object.keys(obj).find(k => {
        const cleanK = k.replace(/[\s\u200B-\u200D\uFEFF"'\r\n]/g, '').toLowerCase();
        return cleanK === cleanTarget || cleanK.includes(cleanTarget);
    });
    if (foundKey) return obj[foundKey];
  }
  return undefined;
}

// 🌟 LIFF Deep Link Parser: ตรวจจับพารามิเตอร์การเปิดจาก LINE Rich Menu / Deep Link
export function getLiffDeepLinkParams() {
  if (typeof window === 'undefined') return { isBooking: false };
  
  const search = window.location.search || '';
  const hash = window.location.hash || '';
  const urlParams = new URLSearchParams(search);
  
  let liffStateParams = null;
  const liffState = urlParams.get('liff.state');
  if (liffState) {
    try {
      const decodedState = decodeURIComponent(liffState);
      const queryIdx = decodedState.indexOf('?');
      if (queryIdx !== -1) {
        liffStateParams = new URLSearchParams(decodedState.substring(queryIdx));
      } else if (decodedState.includes('=')) {
        liffStateParams = new URLSearchParams(decodedState);
      } else if (decodedState.toLowerCase().includes('booking')) {
        return { isBooking: true, branch: '', date: '' };
      }
    } catch (e) {
      console.warn('Error parsing liff.state', e);
    }
  }

  const getParam = (key) => urlParams.get(key) || (liffStateParams ? liffStateParams.get(key) : null);

  const page = (getParam('page') || '').toLowerCase();
  const tab = (getParam('tab') || '').toLowerCase();
  const action = (getParam('action') || '').toLowerCase();
  const openBooking = getParam('openBooking') === 'true' || getParam('booking') === 'true';
  const branch = getParam('branch') || '';
  const date = getParam('date') || '';
  const productId = getParam('productId') || getParam('product') || '';
  const paymentSuccess = getParam('paymentSuccess') === '1' || getParam('orderSuccess') === '1' || getParam('status') === 'success';

  const isBooking = 
    page === 'booking' || 
    tab === 'booking' || 
    action === 'booking' || 
    openBooking || 
    hash.toLowerCase().includes('booking');

  const refParam = getParam('ref') || getParam('referral') || '';
  if (refParam) {
    try {
      localStorage.setItem('iris_pending_ref_code', String(refParam).trim().toUpperCase());
    } catch {}
  }

  const isSkinCheck = 
    page === 'skin' || 
    page === 'ai' || 
    tab === 'skin' || 
    action === 'skin' || 
    getParam('skin') === 'true' || 
    hash.toLowerCase().includes('skin');

  const isOrders = 
    page === 'orders' || 
    tab === 'orders' || 
    action === 'orders' || 
    paymentSuccess || 
    hash.toLowerCase().includes('orders');

  const isShop =
    page === 'shop' ||
    page === 'store' ||
    tab === 'shop' ||
    action === 'shop' ||
    hash.toLowerCase().includes('shop');

  const isPrivileges =
    page === 'privileges' ||
    page === 'coupon' ||
    page === 'coupons' ||
    page === 'game' ||
    page === 'reward' ||
    tab === 'privileges' ||
    action === 'privileges' ||
    hash.toLowerCase().includes('privileges');

  const isProfile =
    page === 'profile' ||
    page === 'member' ||
    tab === 'profile' ||
    action === 'profile' ||
    hash.toLowerCase().includes('profile');

  const isMemberCard =
    page === 'card' ||
    page === 'membercard' ||
    tab === 'card' ||
    action === 'card' ||
    hash.toLowerCase().includes('card');

  const isHistory =
    page === 'history' ||
    tab === 'history' ||
    action === 'history' ||
    hash.toLowerCase().includes('history');

  const targetNav = isBooking
    ? 'booking'
    : isOrders
      ? 'orders'
      : isShop
        ? 'shop'
        : isPrivileges
          ? 'privileges'
          : isHistory
            ? 'history'
            : (isProfile || isMemberCard)
              ? 'profile'
              : 'home';

  return {
    isBooking,
    isSkinCheck,
    isOrders,
    isShop,
    isPrivileges,
    isProfile,
    isMemberCard,
    isHistory,
    targetNav,
    paymentSuccess,
    branch,
    date,
    productId,
    page,
    tab,
  };
}

const BOOT_CACHE_KEY = 'iris_liff_customer_cache_v1';

function readBootCustomerCache() {
  try {
    const raw = localStorage.getItem(BOOT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.customerData || !Array.isArray(parsed.customerData.courses)) return null;
    // หมดอายุแคชใน 7 วัน
    if (Date.now() - Number(parsed.cachedAt || 0) > 7 * 24 * 60 * 60 * 1000) return null;
    return parsed.customerData;
  } catch {
    return null;
  }
}

function saveBootCustomerCache(data) {
  if (!data || !data.id) return;
  try {
    const compact = {
      ...data,
      courses: Array.isArray(data.courses) ? data.courses.slice(0, 40) : [],
      history: Array.isArray(data.history) ? data.history.slice(0, 60) : [],
      orders: Array.isArray(data.orders) ? data.orders.slice(0, 30) : [],
    };
    localStorage.setItem(BOOT_CACHE_KEY, JSON.stringify({ customerData: compact, cachedAt: Date.now() }));
  } catch {
    // ignore storage quota errors
  }
}

export default function CustomerApp() {
  const isEmbeddedWebMode = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.self !== window.top ||
        window.location.search.includes('embed=wp') ||
        Boolean(window.Capacitor?.isNativePlatform?.()) ||
        Boolean(document.querySelector('.iris-clinic-app-native-mount'))),
    []
  );
  const wpGuestFallback = useMemo(
    () => ({
      id: 'wp_guest',
      name: 'ผู้เยี่ยมชมเว็บไซต์',
      phone: '',
      branch: 'เฉวง',
      points: 0,
      isApproved: false,
      isVip: false,
      isGuest: true,
      memberStatus: 'ลูกค้าทั่วไป',
      courses: [],
      activeCourses: [],
      expiredCourses: [],
      history: [],
      histories: [],
      orders: [],
      totalAccumulated: 0,
      productAccumulatedAmount: 0,
    }),
    []
  );
  const initialCachedCustomer = useMemo(() => readBootCustomerCache(), []);
  const [appState, setAppState] = useState(() =>
    initialCachedCustomer || isEmbeddedWebMode ? 'dashboard' : 'loading'
  ); // loading, login, dashboard
  const [phoneNumber, setPhoneNumber] = useState(() => initialCachedCustomer?.cleanPhone || '');
  const [customerData, setCustomerData] = useState(
    () => initialCachedCustomer || (isEmbeddedWebMode ? wpGuestFallback : null)
  );
  const [isBgSyncing, setIsBgSyncing] = useState(() => !isEmbeddedWebMode);
  const initialSyncDoneRef = useRef(false);
  const deepLinkProductHandledRef = useRef(false);
  
  // 🌟 ตัวแปรสำหรับเก็บข้อมูลจาก LINE LIFF
  const [lineProfile, setLineProfile] = useState(null);
  
  // 🛑 กรุณานำ LIFF ID ของคุณมาใส่ตรงนี้ (ถ้ามี) 🛑
  const LIFF_ID = "1657901378-jqDBnplK"; // เช่น "165xxxxxxx-xxxxxxx"

  // 🌟 STATE สำหรับเก็บข้อมูลจาก Firebase 🌟
  const [user, setUser] = useState(null);
  const [dbCourses, setDbCourses] = useState([]);
  const [dbCustomersRaw, setDbCustomersRaw] = useState([]);
  const [dbHistories, setDbHistories] = useState([]);
  const [isCustomersLoaded, setIsCustomersLoaded] = useState(false);
  const [showCoursePromptModal, setShowCoursePromptModal] = useState(false);
  const [showWebPhoneModal, setShowWebPhoneModal] = useState(false);
  const [socialAuthLoading, setSocialAuthLoading] = useState(''); // '' | 'google' | 'apple'
  const [webAuthMode, setWebAuthMode] = useState('login'); // 'login' | 'register'
  const [regName, setRegName] = useState('');
  const [regBranch, setRegBranch] = useState('เฉวง');
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [webPhoneInput, setWebPhoneInput] = useState('');
  const [webPhoneError, setWebPhoneError] = useState('');
  const [webOtpStep, setWebOtpStep] = useState('phone'); // 'phone' | 'otp'
  const [webOtpCode, setWebOtpCode] = useState('');
  const [webOtpSending, setWebOtpSending] = useState(false);
  const [webOtpVerifying, setWebOtpVerifying] = useState(false);
  const [webOtpConfirmation, setWebOtpConfirmation] = useState(null);
  const [webPendingCustomer, setWebPendingCustomer] = useState(null);
  const phoneInputRef = useRef(null);

  const [activeNav, setActiveNav] = useState(() => {
    const deepLink = getLiffDeepLinkParams();
    return deepLink.targetNav || (isEmbeddedWebMode ? 'shop' : 'home');
  }); 
  const [showNotifications, setShowNotifications] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [pendingChatProduct, setPendingChatProduct] = useState(null);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const chatRoomId = useMemo(() => {
    if (customerData && !customerData.isGuest && customerData.id) {
      return `cust_${String(customerData.id)}`;
    }
    try {
      let gid = localStorage.getItem('iris_guest_chat_id');
      if (!gid) {
        gid = `guest_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        localStorage.setItem('iris_guest_chat_id', gid);
      }
      return gid;
    } catch {
      return 'guest_default';
    }
  }, [customerData]);

  useEffect(() => {
    if (!chatRoomId) return undefined;
    const unsub = onSnapshot(
      doc(db, 'chat_rooms', chatRoomId),
      (snap) => {
        if (snap.exists()) {
          setChatUnreadCount(Number(snap.data()?.unreadByCustomer || 0));
        } else {
          setChatUnreadCount(0);
        }
      },
      () => {}
    );
    return () => unsub();
  }, [chatRoomId]);

  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountDone, setDeleteAccountDone] = useState(false);
  const {
    notifications,
    unreadCount,
    liveToast,
    dismissLiveToast,
    pushStatus,
    pushEnabling,
    enablePushNotifications,
    soundEnabled,
    toggleSound,
    testIrisSound,
    markRead,
    markAllRead,
    handleSelectNotification,
  } = useNotifications({
    customerData,
    onNavigate: (item) => {
      setShowNotifications(false);
      const targetTab = item?.deepLink?.tab || (item?.category === 'order' ? 'orders' : item?.category === 'booking' ? 'booking' : 'shop');
      if (targetTab === 'chat') {
        setShowChat(true);
        return;
      }
      setActiveNav(targetTab);
    },
  });
  const [dashboardTab, setDashboardTab] = useState('courses');
  const [showQR, setShowQR] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // 🌟 OTP STATE 🌟
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);

  // 🌟 NEW STATE FOR SHOP & CART 🌟
  const [dbProducts, setDbProducts] = useState(() => readIrisCache('iris_cache_products_v1', []));
  const [dbOrders, setDbOrders] = useState([]);
  const [dismissedLinemanReqKey, setDismissedLinemanReqKey] = useState(() => {
    try {
      return localStorage.getItem('iris_dismissed_lineman_req') || '';
    } catch {
      return '';
    }
  });
  const activeLinemanAddrRequest = useMemo(() => {
    if (!customerData || customerData.isGuest || !Array.isArray(dbOrders) || dbOrders.length === 0) return null;
    const myPhone = String(customerData.cleanPhone || customerData.phone || '').replace(/\D/g, '');
    const myId = String(customerData.id || '');
    const nowMs = Date.now();
    const candidates = dbOrders
      .filter((o) => {
        const url = o?.linemanInfo?.addressRequestUrl;
        const reqAt = o?.linemanInfo?.addressRequestedAt;
        if (!url || !reqAt) return false;
        const ageMs = nowMs - new Date(reqAt).getTime();
        if (Number.isNaN(ageMs) || ageMs > 90 * 60 * 1000) return false;
        if (['completed', 'cancelled', 'delivered'].includes(String(o.status || '').toLowerCase())) return false;
        const oPhone = String(o.customerPhone || o.deliveryInfo?.phone || '').replace(/\D/g, '');
        const matchId = myId && String(o.customerId || '') === myId;
        const matchPhone = myPhone && oPhone && oPhone === myPhone;
        return matchId || matchPhone;
      })
      .sort((a, b) => new Date(b.linemanInfo.addressRequestedAt).getTime() - new Date(a.linemanInfo.addressRequestedAt).getTime());

    const top = candidates[0];
    if (!top) return null;
    const reqKey = `${top.id}:${top.linemanInfo.addressRequestedAt}`;
    if (reqKey === dismissedLinemanReqKey) return null;
    return {
      orderId: top.id,
      orderNo: top.orderNo || top.id,
      url: top.linemanInfo.addressRequestUrl,
      reqKey,
    };
  }, [dbOrders, customerData, dismissedLinemanReqKey]);

  const dismissLinemanAddrRequest = (reqKey) => {
    setDismissedLinemanReqKey(reqKey);
    try {
      localStorage.setItem('iris_dismissed_lineman_req', reqKey);
    } catch {}
  };
  const [isHistoryDetailModalOpen, setIsHistoryDetailModalOpen] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState(null);
  const [promptpayQRData, setPromptpayQRData] = useState(null);
  const [dbMasterCourses, setDbMasterCourses] = useState(() => readIrisCache('iris_cache_master_courses_v1', []));
  const [shopTab, setShopTab] = useState('products');
  const [shopCourseCategory, setShopCourseCategory] = useState('all');
  const [cart, setCart] = useState([]);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [historyFilterTab, setHistoryFilterTab] = useState('product'); // 'product', 'course', 'all'

  // 🌟 WOO COMMERCE: สินค้าเซต (grouped) / หลายตัวเลือก (variable) 🌟
  const [wooProducts, setWooProducts] = useState([]);
  const [subItems, setSubItems] = useState([]);
  const [isLoadingSubItems, setIsLoadingSubItems] = useState(false);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [groupedSelections, setGroupedSelections] = useState({});

  // 🌟 ORDER HISTORY STATE 🌟
  const [orderFilter, setOrderFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [confirmCancelOrder, setConfirmCancelOrder] = useState(false);
  const [orderSuccessData, setOrderSuccessData] = useState(null);

  // 🌟 SKIN AI STATES + FEATURE FLAGS + TOAST 🌟
  const [showSkinCheck, setShowSkinCheck] = useState(() => getLiffDeepLinkParams().isSkinCheck);
  const [showTarotModal, setShowTarotModal] = useState(false);
  const [showRunCampaignModal, setShowRunCampaignModal] = useState(false);
  const [showRadioModal, setShowRadioModal] = useState(false);
  const [showWeatherModal, setShowWeatherModal] = useState(false);
  const [showTvModal, setShowTvModal] = useState(false);
  const [showDailyGlowModal, setShowDailyGlowModal] = useState(false);
  const [showSamuiHubModal, setShowSamuiHubModal] = useState(false);
  const [showLuckyColorModal, setShowLuckyColorModal] = useState(false);
  const [showMysteryDealModal, setShowMysteryDealModal] = useState(false);
  const [showGlowDiaryModal, setShowGlowDiaryModal] = useState(false);
  const [showAiChatModal, setShowAiChatModal] = useState(false);
  const [showSpaGameModal, setShowSpaGameModal] = useState(false);
  const [showBubbleGameModal, setShowBubbleGameModal] = useState(false);
  const [showAcneGameModal, setShowAcneGameModal] = useState(false);
  const [showMoleFortuneModal, setShowMoleFortuneModal] = useState(false);

  // 💳 Customer Outstanding Balance / Debt Payment states
  const [debtPayModal, setDebtPayModal] = useState(null);
  const [debtPayMethod, setDebtPayMethod] = useState('mobile_banking');
  const [debtPayBranch, setDebtPayBranch] = useState('เฉวง');
  const [debtSlipImage, setDebtSlipImage] = useState('');
  const [isSubmittingDebtPay, setIsSubmittingDebtPay] = useState(false);

  const myPendingDebts = useMemo(() => {
    if (!customerData) return [];
    const list = [];
    const custPhone = String(customerData.cleanPhone || customerData.phone || '').replace(/\D/g, '');
    const custUid = String(lineProfile?.userId || customerData.lineUid || '').trim();

    // 1. คอร์สที่มียอดค้างชำระ
    (customerData.courses || []).forEach((c) => {
      const pendingAmt = parseNumber(getFuzzyKey(c, ['ยอดค้างชำระ', 'pending', 'col_pending']));
      if (pendingAmt > 0 && c.id) {
        list.push({
          key: `course:${c.id}`,
          debtTargetType: 'course',
          targetCourseId: c.id,
          targetOrderId: null,
          name: String(getFuzzyKey(c, ['ชื่อคอส', 'ชื่อคอร์ส', 'col_8']) || 'คอร์สดูแลผิว'),
          desc: `เลขที่ใบคอร์ส: ${getFuzzyKey(c, ['เลขที่ใบคอส', 'รหัสคอส', 'col_2', 'col_1']) || '-'}`,
          price: pendingAmt,
          branch: String(getFuzzyKey(c, ['สาขาที่ซื้อ', 'branch']) || 'เฉวง').replace(/^สาขา/, '').trim() || 'เฉวง',
        });
      }
    });

    // 2. ออเดอร์สินค้า / POS ที่มียอดค้างชำระ / COD
    (dbOrders || []).forEach((o) => {
      if (!o || o.isCancelled || o.isRefunded) return;
      if (o.itemType === 'debt_payment' || o.source === 'LIFF_DEBT_PAY' || String(o.orderNo || '').startsWith('DEBT-')) return;
      const st = String(o.status || '').trim();
      if (['ยกเลิก', 'คืนเงินแล้ว', 'ยกเลิก/คืนเงิน'].includes(st)) return;

      const oPhone = String(o.customerPhone || o.cleanPhone || o.deliveryPhone || '').replace(/\D/g, '');
      const oUid = String(o.lineUid || o.lineUserId || '').trim();
      const belongs =
        (custPhone && oPhone && (oPhone === custPhone || oPhone.endsWith(custPhone.slice(-9)))) ||
        (custUid && !custUid.includes('mock') && oUid && oUid === custUid);
      if (!belongs) return;

      const pendingAmt = parseNumber(o.pendingAmount ?? o.unpaidAmount ?? o.splitPayment?.cod ?? 0);
      if (pendingAmt > 0) {
        const itemSummary =
          Array.isArray(o.cartItems) && o.cartItems.length > 0
            ? o.cartItems.map((it) => `${it.name || 'สินค้า'} x${it.qty || 1}`).join(', ')
            : String(o.courseName || o.itemName || 'รายการสั่งซื้อ');
        list.push({
          key: `order:${o.id}`,
          debtTargetType: 'order',
          targetCourseId: null,
          targetOrderId: o.id,
          name: itemSummary,
          desc: `ออเดอร์ #${o.orderNo || String(o.id).slice(0, 8)} • ${o.date || ''}`,
          price: pendingAmt,
          branch: String(o.branch || 'เฉวง').replace(/^สาขา/, '').trim() || 'เฉวง',
        });
      }
    });

    return list;
  }, [customerData, dbOrders, lineProfile?.userId]);

  const totalPendingDebt = useMemo(
    () => myPendingDebts.reduce((sum, d) => sum + (Number(d.price) || 0), 0),
    [myPendingDebts]
  );

  const openDebtPaymentModal = (debtItem) => {
    if (!debtItem || !debtItem.price) return;
    setDebtSlipImage('');
    setDebtPayMethod('mobile_banking');
    setDebtPayBranch(debtItem.branch || 'เฉวง');
    setDebtPayModal(debtItem);
  };

  const handleDebtSlipChange = (e) => {
    const file = e.target?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setDebtSlipImage(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleBalancePaymentSubmit = async (requestedAmount, mobileBankId = 'mobile_banking_kbank') => {
    if (!debtPayModal || !customerData) return;
    const maxAmt = parseNumber(debtPayModal.price || 0);
    const payAmt = Math.min(maxAmt, Math.max(0, parseNumber(requestedAmount || maxAmt)));
    if (payAmt < 20) {
      showToast('กรุณาระบุยอดที่ต้องการชำระอย่างน้อย ฿20 ค่ะ', 'error');
      return;
    }
    const activeMethod = debtPayMethod === 'transfer' ? 'transfer' : 'mobile_banking';
    if (activeMethod === 'transfer' && !debtSlipImage) {
      showToast('กรุณาแนบรูปสลิปโอนเงินก่อนยืนยันค่ะ', 'error');
      return;
    }

    setIsSubmittingDebtPay(true);
    try {
      const nowIso = new Date().toISOString();
      const orderNo = `DEBT-${Date.now().toString().slice(-6)}`;
      const custPhone = String(customerData.cleanPhone || customerData.phone || '').replace(/\D/g, '');
      const custName = String(customerData.name || customerData.deliveryName || 'ลูกค้า').trim();
      const userLineUid = lineProfile?.userId || customerData?.lineUid || '';

      // 1. ชำระยอดค้างผ่านแอปธนาคาร (Omise Mobile Banking)
      if (activeMethod === 'mobile_banking') {
        const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            token: '',
            sourceType: mobileBankId || 'mobile_banking_kbank',
            amount: payAmt,
            description: `Debt payment ${orderNo} (${custName})`,
            returnUri: 'https://liff.line.me/1657901378-jqDBnplK?page=orders&paymentSuccess=1',
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || (data.status !== 'successful' && data.status !== 'pending')) {
          throw new Error(data.message || data.error || 'ไม่สามารถเชื่อมต่อแอปธนาคารได้ชั่วคราว กรุณาลองโอนปกติแนบสลิปแทนค่ะ');
        }

        const orderPayload = {
          orderNo,
          itemType: 'debt_payment',
          source: 'LIFF_DEBT_PAY',
          debtTargetType: debtPayModal.debtTargetType,
          targetCourseId: debtPayModal.targetCourseId || null,
          targetOrderId: debtPayModal.targetOrderId || null,
          courseName: `ชำระยอดค้าง: ${debtPayModal.name}`,
          itemName: `ชำระยอดค้าง: ${debtPayModal.name}`,
          price: payAmt,
          totalPrice: payAmt,
          paymentMethod: mobileBankId || 'mobile_banking_kbank',
          omiseChargeId: data.id || '',
          branch: debtPayBranch || 'เฉวง',
          customerName: custName,
          customerPhone: custPhone,
          cleanPhone: custPhone,
          lineUid: userLineUid,
          slipImage: '',
          status: data.status === 'successful' ? 'ชำระเงินแล้ว' : 'รอตรวจสอบ',
          debtApplied: false,
          cartItems: [
            {
              type: 'debt_payment',
              name: `ชำระยอดค้าง: ${debtPayModal.name}`,
              price: payAmt,
              qty: 1,
              targetCourseId: debtPayModal.targetCourseId || null,
              targetOrderId: debtPayModal.targetOrderId || null,
            },
          ],
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        await addDoc(getAppCollection('orders'), orderPayload);

        if (data.authorize_uri) {
          showToast(`กำลังเปิดแอปธนาคารเพื่อชำระยอดค้าง ฿${payAmt.toLocaleString()}...`);
          window.location.href = data.authorize_uri;
          return;
        }

        setDebtPayModal(null);
        showToast(`✅ ชำระยอดค้าง ฿${payAmt.toLocaleString()} เรียบร้อยแล้ว!`);
        return;
      }

      // 2. โอนปกติ + แนบสลิป
      const orderPayload = {
        orderNo,
        itemType: 'debt_payment',
        source: 'LIFF_DEBT_PAY',
        debtTargetType: debtPayModal.debtTargetType,
        targetCourseId: debtPayModal.targetCourseId || null,
        targetOrderId: debtPayModal.targetOrderId || null,
        courseName: `ชำระยอดค้าง: ${debtPayModal.name}`,
        itemName: `ชำระยอดค้าง: ${debtPayModal.name}`,
        price: payAmt,
        totalPrice: payAmt,
        paymentMethod: 'โอนเงิน',
        branch: debtPayBranch || 'เฉวง',
        customerName: custName,
        customerPhone: custPhone,
        cleanPhone: custPhone,
        lineUid: userLineUid,
        slipImage: debtSlipImage,
        status: 'รอตรวจสอบ',
        debtApplied: false,
        cartItems: [
          {
            type: 'debt_payment',
            name: `ชำระยอดค้าง: ${debtPayModal.name}`,
            price: payAmt,
            qty: 1,
            targetCourseId: debtPayModal.targetCourseId || null,
            targetOrderId: debtPayModal.targetOrderId || null,
          },
        ],
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await addDoc(getAppCollection('orders'), orderPayload);

      setDebtPayModal(null);
      setDebtSlipImage('');
      showToast(`✅ ส่งหลักฐานโอนยอดค้าง ฿${payAmt.toLocaleString()} แล้ว รอแอดมินตรวจสอบสักครู่นะคะ 💚`);
    } catch (err) {
      console.error('Balance payment submit error:', err);
      showToast(err?.message || 'เกิดข้อผิดพลาดในการบันทึกชำระยอดค้าง กรุณาลองใหม่ค่ะ', 'error');
    } finally {
      setIsSubmittingDebtPay(false);
    }
  };
  const [showSkinProgress, setShowSkinProgress] = useState(false);
  const [showSurvey, setShowSurvey] = useState(false);
  const [featureFlags, setFeatureFlags] = useState({});
  const [omiseConfig, setOmiseConfig] = useState({
    enabled: false, publicKey: '', installmentMinAmount: 2000,
    enable_promptpay: true, enable_cash: true, enable_credit: true, enable_cod: true,
    codFeeType: 'fixed', codFeeValue: 30, codMinFee: 20, codMaxAmount: 10000,
    enable_store_bnpl: true, bnplLimitGeneral: 0, bnplLimitAccum: 2000, bnplLimitVip: 5000,
    bnplIntervalDays: 30, bnplFeePercent: 0, bnplMinOrder: 500,
    enable_omise_promptpay: true, enable_omise_mobile: true, enable_omise_creditcard: true, enable_omise_installment: true, enable_omise_shopeepay: true
  });
  const [myInstallments, setMyInstallments] = useState([]);
  const [showInstallmentsModal, setShowInstallmentsModal] = useState(false);

  useEffect(() => {
    const targetPhone = String(customerData?.cleanPhone || customerData?.phone || '').replace(/\D/g, '');
    const targetUid = lineProfile?.userId || customerData?.lineUid || '';
    if (!targetPhone && !targetUid) {
      setMyInstallments([]);
      return;
    }
    const q = targetPhone
      ? query(getAppCollection('store_installments'), where('cleanPhone', '==', targetPhone))
      : query(getAppCollection('store_installments'), where('lineUid', '==', targetUid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        setMyInstallments(list);
      },
      (err) => console.warn('store_installments fetch error:', err)
    );
    return () => unsub();
  }, [customerData?.cleanPhone, customerData?.phone, customerData?.lineUid, lineProfile?.userId]);

  const bnplSummary = React.useMemo(() => {
    const rawStatus = String(customerData?.memberStatus || customerData?.['สถานะสมาชิก'] || customerData?.col_7 || '').trim();
    const accum = Number(customerData?.totalAccumulated ?? customerData?.realAccumulatedAmount ?? 0);
    const isVip =
      Boolean(customerData?.isVip) ||
      accum >= 5000 ||
      rawStatus.includes('VIP') ||
      rawStatus.includes('อนุมัติ') ||
      rawStatus.includes('Member');
    const isAccum = !isVip && (accum > 0 || rawStatus.includes('สะสม') || Boolean(customerData?.membershipCardNo));

    let tierLabel = 'สมาชิกทั่วไป';
    let creditLimit = Number(omiseConfig?.bnplLimitGeneral ?? 0);
    if (isVip) {
      tierLabel = 'VIP Member';
      creditLimit = Number(omiseConfig?.bnplLimitVip ?? 5000);
    } else if (isAccum) {
      tierLabel = 'สมาชิกสะสมยอด';
      creditLimit = Number(omiseConfig?.bnplLimitAccum ?? 2000);
    }
    if (customerData?.customBnplLimit !== undefined && customerData?.customBnplLimit !== null && customerData?.customBnplLimit !== '') {
      creditLimit = Number(customerData.customBnplLimit) || 0;
    }

    const today = new Date();
    const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const activeContracts = myInstallments.filter((c) => c.status !== 'completed' && c.status !== 'cancelled');
    const usedCredit = activeContracts.reduce((s, c) => s + Number(c.remainingAmount || 0), 0);
    const hasOverdue = activeContracts.some((c) =>
      (c.installments || []).some((i) => i.status === 'unpaid' && i.dueDate && i.dueDate < todayIso)
    );
    const availableLimit = hasOverdue ? 0 : Math.max(0, creditLimit - usedCredit);
    return { creditLimit, usedCredit, availableLimit, hasOverdue, tierLabel, activeCount: activeContracts.length };
  }, [customerData, myInstallments, omiseConfig?.bnplLimitGeneral, omiseConfig?.bnplLimitAccum, omiseConfig?.bnplLimitVip]);
  const [bookingConfig, setBookingConfig] = useState(DEFAULT_BOOKING_CONFIG);
  const [storeHolidays, setStoreHolidays] = useState([]);

  const [dbCoupons, setDbCoupons] = useState(() => readIrisCache('iris_cache_coupons_v1', []));
  const [dbRedeemTiers, setDbRedeemTiers] = useState([]);
  const [dbLuckyPrizes, setDbLuckyPrizes] = useState([]);
  const [dbMarketingPromotions, setDbMarketingPromotions] = useState(() => readIrisCache('iris_cache_promos_v1', []));
  const [dbCustomerReviews, setDbCustomerReviews] = useState(() => readIrisCache('iris_cache_reviews_v1', []));
  const [dbArticles, setDbArticles] = useState(() => readIrisCache('iris_cache_articles_v1', []));
  const [reviewArticleModal, setReviewArticleModal] = useState({
    open: false,
    selectedItem: null,
    browseTab: 'reviews',
  });
  const [reviewingOrder, setReviewingOrder] = useState(null);
  const [toast, setToast] = useState(null);
  const [dbBranches, setDbBranches] = useState([]);
  const [isHelpCenterOpen, setIsHelpCenterOpen] = useState(false);
  const [isVipRegistrationOpen, setIsVipRegistrationOpen] = useState(false);
  const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false);
  const [isMemberCardModalOpen, setIsMemberCardModalOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  // 📍 Deep-link support: ?openAddress=1 (from LINE broadcast) -> auto-open GPS Standard Address modal
  useEffect(() => {
    try {
      const search = window.location.search || '';
      const params = new URLSearchParams(search);
      const liffState = params.get('liff.state') || '';
      const shouldOpen =
        params.get('openAddress') === '1' ||
        params.get('action') === 'pin_address' ||
        liffState.includes('openAddress=1') ||
        liffState.includes('action=pin_address');
      if (shouldOpen && customerData) {
        setIsAddressModalOpen(true);
        if (window.history?.replaceState) {
          params.delete('openAddress');
          params.delete('action');
          const nextSearch = params.toString();
          const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash || ''}`;
          window.history.replaceState({}, '', nextUrl);
        }
      }
    } catch {}
  }, [customerData]);

  // 📍 Auto-merge GPS pin shared via LINE OA before customer registered (line_pending_locations/{lineUid})
  const pendingLocCheckedRef = useRef('');
  useEffect(() => {
    const uid = String(lineProfile?.userId || customerData?.lineUid || '').trim();
    const custId = customerData?.id;
    if (!custId || !uid || uid.includes('mock')) return;
    if (customerData?.deliveryLat != null && customerData?.deliveryLng != null) return;
    const guardKey = `${custId}:${uid}`;
    if (pendingLocCheckedRef.current === guardKey) return;
    pendingLocCheckedRef.current = guardKey;

    (async () => {
      try {
        const pendingRef = getAppDoc('line_pending_locations', uid);
        const snap = await getDoc(pendingRef);
        if (!snap.exists()) return;
        const p = snap.data() || {};
        if (p.mergedAt || p.lat == null || p.lng == null) return;
        const lat = Number(p.lat);
        const lng = Number(p.lng);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
        const mapsUrl = String(p.mapsUrl || `https://www.google.com/maps?q=${lat},${lng}`);
        const nowIso = new Date().toISOString();
        await updateDoc(getAppDoc('customers', custId), {
          deliveryLat: lat,
          deliveryLng: lng,
          deliveryMapsUrl: mapsUrl,
          lat,
          lng,
          mapsUrl,
          ...(p.address ? { lineSharedAddress: String(p.address) } : {}),
          gpsUpdatedVia: 'line_pending_auto_merge',
          updatedAt: nowIso,
        });
        await setDoc(pendingRef, { mergedAt: nowIso, mergedCustomerId: custId }, { merge: true });
      } catch (err) {
        console.warn('Auto-merge pending LINE location skipped:', err?.message || err);
      }
    })();
  }, [customerData?.id, customerData?.deliveryLat, customerData?.deliveryLng, customerData?.lineUid, lineProfile?.userId]);
  const [isNoticeDismissed, setIsNoticeDismissed] = useState(false);
  
  // 🌟 WALLET STATE 🌟
  const [isWalletTopUpOpen, setIsWalletTopUpOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState(null);
  const [viewingCoursePhotos, setViewingCoursePhotos] = useState(null);
  const [enlargedPhoto, setEnlargedPhoto] = useState(null);

  const getHistoryPhotos = (h) => {
    if (!h) return { before: [], after: [] };
    const beforeList = [];
    const afterList = [];

    if (h.customerPhotos) {
      if (Array.isArray(h.customerPhotos.before)) {
        h.customerPhotos.before.forEach(p => p && beforeList.push(p));
      } else if (typeof h.customerPhotos.before === 'string' && h.customerPhotos.before) {
        beforeList.push(h.customerPhotos.before);
      }
      if (Array.isArray(h.customerPhotos.after)) {
        h.customerPhotos.after.forEach(p => p && afterList.push(p));
      } else if (typeof h.customerPhotos.after === 'string' && h.customerPhotos.after) {
        afterList.push(h.customerPhotos.after);
      }
    }

    if (Array.isArray(h.beforePhotos)) h.beforePhotos.forEach(p => p && beforeList.push(p));
    if (Array.isArray(h.afterPhotos)) h.afterPhotos.forEach(p => p && afterList.push(p));

    const single = h.customerPhoto || getFuzzyKey(h, ["รูปลูกค้า", "รูปภาพ", "photo", "image"]);
    if (single && typeof single === 'string' && (single.startsWith('http') || single.startsWith('data:image'))) {
      if (beforeList.length === 0 && afterList.length === 0) {
        afterList.push(single);
      }
    }

    return { before: beforeList, after: afterList };
  };

  const getCourseUsageHistories = (course) => {
    if (!course || !customerData?.history) return [];
    const refKey = String(getFuzzyKey(course, ["เลขที่ใบคอส", "col_2"]) || course.courseRefKey || course.id || '').trim();
    const orderNo = String(course.orderNo || course.refOrderNo || getFuzzyKey(course, "หมายเลขคำสั่งซื้อ") || '').trim();
    const courseId = String(course.id || '').trim();

    return (customerData.history || []).filter(h => {
      const t = String(getFuzzyKey(h, "ประเภท") || '');
      const isUsage = t.includes('ใช้') || t.includes('เบิก') || t.includes('ตัด') || t.includes('บริการ');
      if (!isUsage) return false;

      const hRef = String(getFuzzyKey(h, ["เลขที่ใบคอส", "col_6", "อ้างอิง"]) || '').trim();
      const hOrder = String(getFuzzyKey(h, ["หมายเลขคำสั่งซื้อ", "Order", "Ref", "เลขที่บิล"]) || '').trim();
      const hCourseId = String(h.courseId || '').trim();

      if (courseId && hCourseId && hCourseId === courseId) return true;
      if (refKey && hRef && (hRef === refKey || hRef.includes(refKey) || refKey.includes(hRef))) return true;
      if (orderNo && hOrder && hOrder === orderNo) return true;
      return false;
    });
  };

  // 🌟 BOOKING STATE 🌟
  const [dbBookings, setDbBookings] = useState([]);
  const [allFutureBookings, setAllFutureBookings] = useState([]);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(() => getLiffDeepLinkParams().isBooking);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isWriteReviewModalOpen, setIsWriteReviewModalOpen] = useState(false);
  const [isFirstRunPermsOpen, setIsFirstRunPermsOpen] = useState(false);
  const [showSplashLoader, setShowSplashLoader] = useState(() => {
    try {
      return window.sessionStorage.getItem('iris_splash_shown') !== '1';
    } catch {
      return true;
    }
  });
  const [showOnboardingBoard, setShowOnboardingBoard] = useState(false);
  const [showAppTour, setShowAppTour] = useState(false);

  const handleSplashFinish = useCallback(() => {
    setShowSplashLoader(false);
    try {
      window.sessionStorage.setItem('iris_splash_shown', '1');
      if (window.localStorage.getItem('iris_onboarding_v1_seen') !== '1') {
        setShowOnboardingBoard(true);
      }
    } catch {}
  }, []);

  const handleCloseOnboarding = useCallback(() => {
    setShowOnboardingBoard(false);
    try {
      window.localStorage.setItem('iris_onboarding_v1_seen', '1');
    } catch {}
  }, []);

  const handleStartAppTour = useCallback(() => {
    setShowOnboardingBoard(false);
    try {
      window.localStorage.setItem('iris_onboarding_v1_seen', '1');
    } catch {}
    setShowAppTour(true);
  }, []);
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingCourse, setBookingCourse] = useState(null);
  const [bookingForm, setBookingForm] = useState(() => {
    const deepLink = getLiffDeepLinkParams();
    return {
      branch: deepLink.branch || localStorage.getItem('defaultBranch') || 'สาขาเฉวง', 
      date: deepLink.date || '', 
      time: '', 
      guestsCount: 1,
      serviceName: '',
      guestName: '',
      guestPhone: ''
    };
  });
  const [bookingError, setBookingError] = useState('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [generatedTicket, setGeneratedTicket] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // 🌟 Auto-handle Deep Link on Mount
  useEffect(() => {
    const deepLink = getLiffDeepLinkParams();
    if (deepLink.isBooking) {
      setActiveNav('booking');
      setIsBookingModalOpen(true);
      if (deepLink.branch) {
        setBookingForm(prev => ({ ...prev, branch: deepLink.branch }));
      }
      if (deepLink.date) {
        setBookingForm(prev => ({ ...prev, date: deepLink.date }));
      }
    } else if (deepLink.isOrders) {
      setActiveNav('orders');
      if (deepLink.paymentSuccess) {
        showToast('ชำระเงินสำเร็จแล้ว ขอบคุณที่ใช้บริการค่ะ! ✨');
      }
    } else if (deepLink.targetNav && deepLink.targetNav !== 'home') {
      setActiveNav(deepLink.targetNav);
    }
    if (deepLink.isMemberCard) {
      setIsMemberCardModalOpen(true);
    }
    if (deepLink.isSkinCheck) {
      setShowSkinCheck(true);
    }
  }, []);

  useEffect(() => {
    if (dbBranches.length > 0) {
       const activeBranches = dbBranches.filter(b => !b.isMaintenance);
       const validBranches = activeBranches.length > 0 ? activeBranches : dbBranches;
       const saved = localStorage.getItem('defaultBranch');
       if (!saved || !validBranches.find(b => b.name === saved)) {
           const firstBranch = validBranches[0].name;
           localStorage.setItem('defaultBranch', firstBranch);
           setBookingForm(prev => ({...prev, branch: firstBranch}));
       }
    }
  }, [dbBranches]);

  const getAvailableBranches = () => {
    if (dbBranches.length === 0) return ["สาขาเฉวง"];
    const active = dbBranches.filter(b => !b.isMaintenance).map(b => b.name);
    return active.length > 0 ? active : dbBranches.map(b => b.name);
  };

  // 🌟 Listen for PromptPay success automatically
  useEffect(() => {
      if (!promptpayQRData?.orderId) return;
      let unsubscribe;
      try {
          const q = query(getAppCollection('histories'), where('หมายเลขคำสั่งซื้อ', '==', promptpayQRData.orderId));
          unsubscribe = onSnapshot(q, (snapshot) => {
              if (!snapshot.empty) {
                  const docData = snapshot.docs[0].data();
                  const status = docData['สถานะ'] || docData['col_22'];
                  if (status === 'สำเร็จ' || status === 'ชำระแล้ว' || status === 'เรียบร้อย') {
                      setPromptpayQRData(null);
                      showToast('ชำระเงินสำเร็จ! ขอบคุณค่ะ ✨');
                  }
              }
          });
      } catch (err) {
          console.error('Error listening to PromptPay order:', err);
      }
      return () => {
          if (unsubscribe) unsubscribe();
      };
  }, [promptpayQRData?.orderId]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  // 🌟 คูปองยึดตามระบบ Firestore ที่มีเท่านั้น 🌟
  const systemCoupons = useMemo(() => {
    return (dbCoupons || []).filter(c => c && c.isActive !== false);
  }, [dbCoupons]);

  // 🌟 เก็บโค้ดคูปองเข้าบัญชีลูกค้า (Firestore + Local State) 🌟
  const handleCollectCoupon = async (code) => {
    if (!code) return false;
    const upperCode = String(code).toUpperCase().trim();
    if (customerData?.id) {
      try {
        const customerRef = getAppDoc('customers', customerData.id);
        await updateDoc(customerRef, {
          collectedCoupons: arrayUnion(upperCode)
        });
        setCustomerData(prev => ({
          ...prev,
          collectedCoupons: Array.from(new Set([...(prev?.collectedCoupons || []), upperCode]))
        }));
        showToast(`เก็บคูปอง ${upperCode} เรียบร้อยแล้ว! ใช้ตอนชำระเงินได้ทันที 🎟️`, 'success');
        return true;
      } catch (e) {
        console.error("Error saving collected coupon:", e);
        setCustomerData(prev => ({
          ...prev,
          collectedCoupons: Array.from(new Set([...(prev?.collectedCoupons || []), upperCode]))
        }));
        showToast(`เก็บคูปอง ${upperCode} เรียบร้อยแล้ว! 🎟️`, 'success');
        return true;
      }
    } else {
      setCustomerData(prev => ({
        ...prev,
        collectedCoupons: Array.from(new Set([...(prev?.collectedCoupons || []), upperCode]))
      }));
      showToast(`เก็บคูปอง ${upperCode} เรียบร้อยแล้ว! 🎟️`, 'success');
      return true;
    }
  };

  // 🌟 บันทึกผลสแกนผิวเข้าประวัติ (skinScans) — ใช้โดย SkinProgressModal ทันที
  const handleScanComplete = async (data, image) => {
    try {
      await addDoc(getAppCollection('skinScans'), {
        phone: customerData?.cleanPhone || phoneNumber.trim(),
        scores: data?.scores || {},
        image: image || null,
        raw: data || null,
        createdAt: new Date().toISOString()
      });
      showToast('บันทึกผลสแกนเข้าประวัติเรียบร้อยแล้วค่ะ ✨');
    } catch (e) {
      console.error('save skinScan error:', e);
    }
  };

  const handleAddToCart = (item) => {
      setCart(prev => {
          const existing = prev.find(i => i.id === item.id);
          if (existing) {
              return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
          }
          return [...prev, { ...item, qty: 1 }];
      });
      console.log('Added to cart:', item);
  };

  // ═══════════ 🌟 WOOCOMMERCE: สินค้าเซต (grouped) + หลายตัวเลือก (variable) 🌟 ═══════════

  // 🌟 (Moved WooCommerce sync to Admin Dashboard for performance and deduplication)
  useEffect(() => {
    setWooProducts([]);
  }, []);

  // 🌟 โหลดตัวเลือกย่อยแบบ Instant 0ms (แคชลงเครื่อง + รองรับ Native Firestore variants/bundleItems + WooCommerce)
  useEffect(() => {
    if (!selectedProduct) {
      setSubItems([]); setSelectedVariation(null); setGroupedSelections({}); setIsLoadingSubItems(false);
      return;
    }

    // 1. Native Firestore Variants (โหลดทันที 0ms + รวมสินค้าตัวหลักเป็นตัวเลือกแรกอัตโนมัติ + รองรับการผูกอีก SKU ในคลัง)
    if (Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0) {
      const mainId = String(selectedProduct.id || '');
      const mainSku = String(selectedProduct['รหัส'] || selectedProduct.sku || '').trim();
      const mainImg = selectedProduct.image || selectedProduct['รูปภาพ'] || selectedProduct.firebaseImageUrl || (Array.isArray(selectedProduct.images) ? selectedProduct.images[0] : '') || '';
      const hasMainAlready = selectedProduct.variants.some(
        (v) => (mainId && String(v.linkedProductId || '') === mainId) || (mainSku && String(v.linkedSku || '') === mainSku)
      );
      const mainOption = {
        id: 'main-default',
        attributes: [{ option: selectedProduct.netVolume ? `${selectedProduct.name} (${selectedProduct.netVolume})` : `${selectedProduct.name} (รุ่นหลัก)` }],
        price: parseNumber(selectedProduct.price) || 0,
        regular_price: parseNumber(selectedProduct.originalPrice || selectedProduct.price) || 0,
        memberPrice: parseNumber(selectedProduct.memberPrice) || 0,
        linkedProductId: mainId,
        linkedSku: mainSku,
        image: mainImg ? { src: mainImg } : undefined,
        isMainDefault: true,
      };
      const variantOptions = selectedProduct.variants.map((v, idx) => ({
        id: v.id || `var-${idx}`,
        attributes: [{ option: v.name || v.label || `ตัวเลือก ${idx + 1}` }],
        price: parseNumber(v.price) || parseNumber(selectedProduct.price) || 0,
        regular_price: parseNumber(v.originalPrice || v.price) || parseNumber(selectedProduct.price) || 0,
        memberPrice: parseNumber(v.memberPrice) || 0,
        linkedProductId: v.linkedProductId || '',
        linkedSku: v.linkedSku || '',
        image: (v.image || mainImg) ? { src: v.image || mainImg } : undefined,
      }));
      const normalized = hasMainAlready ? variantOptions : [mainOption, ...variantOptions];
      setSubItems(normalized);
      setSelectedVariation(normalized[0] || null);
      setGroupedSelections({});
      setIsLoadingSubItems(false);
      return;
    }

    // 2. Native Firestore Bundle / Set (โหลดทันที 0ms)
    if (Array.isArray(selectedProduct.bundleItems) && selectedProduct.bundleItems.length > 0) {
      const normalized = selectedProduct.bundleItems.map((b, idx) => ({
        id: b.id || b.productId || `bundle-${idx}`,
        name: b.name || `รายการที่ ${idx + 1}`,
        price: parseNumber(b.price) || 0,
        regular_price: parseNumber(b.originalPrice || b.price) || 0,
        memberPrice: parseNumber(b.memberPrice) || 0,
        defaultQty: Math.max(1, Number(b.qty) || 1),
        images: b.image ? [{ src: b.image }] : [],
      }));
      setSubItems(normalized);
      setSelectedVariation(null);
      const initSel = {};
      normalized.forEach((it) => { initSel[it.id] = it.defaultQty || 1; });
      setGroupedSelections(initSel);
      setIsLoadingSubItems(false);
      return;
    }

    if (!selectedProduct.isWoo) {
      setSubItems([]); setSelectedVariation(null); setGroupedSelections({}); setIsLoadingSubItems(false);
      return;
    }

    const isGroupedType = ['grouped', 'bundle', 'woosb'].includes(selectedProduct.wooType);
    const needSub = selectedProduct.wooType === 'variable' ||
      (isGroupedType && selectedProduct.groupedIds?.length > 0);
    if (!needSub) {
      setSubItems([]); setSelectedVariation(null); setGroupedSelections({}); setIsLoadingSubItems(false);
      return;
    }

    const cacheKey = `iris_woo_sub_v1_${selectedProduct.wooType}_${selectedProduct.wooId || selectedProduct.id}`;
    let hasInstantData = false;

    // 3. ลองอ่านจากแคชในเครื่องก่อน (เปิดปุ๊บขึ้นทันที 0ms ไม่ต้องรอนาน!)
    try {
      const cachedRaw = window.localStorage.getItem(cacheKey);
      if (cachedRaw) {
        const cachedList = JSON.parse(cachedRaw);
        if (Array.isArray(cachedList) && cachedList.length > 0) {
          setSubItems(cachedList);
          if (selectedProduct.wooType === 'variable' || (Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0)) {
            setSelectedVariation(cachedList[0]);
          } else {
            const init = {};
            cachedList.forEach((item) => { init[item.id] = 1; });
            setGroupedSelections(init);
          }
          hasInstantData = true;
          setIsLoadingSubItems(false);
        }
      }
    } catch {
      // ignore cache parse errors
    }

    // 4. สำหรับสินค้าเซต (grouped/bundle): ลองจับคู่สินค้าลูกจาก dbProducts ในเครื่องทันที 0ms
    if (!hasInstantData && isGroupedType && Array.isArray(selectedProduct.groupedIds) && dbProducts.length > 0) {
      const idSet = new Set(selectedProduct.groupedIds.map(String));
      const localChildren = dbProducts
        .filter((p) => idSet.has(String(p.wooId || '')) || idSet.has(String(p.id || '')))
        .map((p) => ({
          id: p.wooId || p.id,
          name: p.name || p['ชื่อสินค้า'] || p.col_2 || '',
          price: parseNumber(p.price || p['ราคาขายเต็ม'] || p['ราคาขาย']) || 0,
          regular_price: parseNumber(p.originalPrice || p['ราคาขายเต็ม'] || p.price) || 0,
          memberPrice: parseNumber(p.memberPrice || p['ราคาสมาชิก']) || 0,
          images: (p.image || p['รูปภาพ'] || p.firebaseImageUrl) ? [{ src: p.image || p['รูปภาพ'] || p.firebaseImageUrl }] : [],
        }));
      if (localChildren.length > 0) {
        setSubItems(localChildren);
        const init = {};
        localChildren.forEach((item) => { init[item.id] = 1; });
        setGroupedSelections(init);
        hasInstantData = true;
        setIsLoadingSubItems(false);
      }
    }

    let isMounted = true;
    const fetchSub = async () => {
      if (!hasInstantData) setIsLoadingSubItems(true);
      try {
        const baseUrl = WOO_CFG.url.endsWith('/') ? WOO_CFG.url.slice(0, -1) : WOO_CFG.url;
        const getMemberPrice = (s) => {
          if (s.meta_data && Array.isArray(s.meta_data)) {
            const meta = s.meta_data.find(m => ["ราคาสมาชิก", "col_10", "col_11", "_member_price"].includes(m.key));
            if (meta && parseNumber(meta.value) > 0) return parseNumber(meta.value);
          }
          return parseNumber(s.regular_price || s.price || 0);
        };

        if (selectedProduct.wooType === 'variable' || (Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0)) {
          const data = await fetchWithProxy(`${baseUrl}/wp-json/wc/v3/products/${selectedProduct.wooId}/variations`);
          if (!isMounted) return;
          const list = (Array.isArray(data) ? data : []).map(s => ({ ...s, memberPrice: getMemberPrice(s) }));
          if (list.length > 0) {
            setSubItems(list);
            setSelectedVariation(prev => prev && list.some(x => x.id === prev.id) ? prev : list[0]);
            try { window.localStorage.setItem(cacheKey, JSON.stringify(list)); } catch {}
          }
        } else if (isGroupedType) {
          const data = await fetchWithProxy(`${baseUrl}/wp-json/wc/v3/products?include=${selectedProduct.groupedIds.join(',')}&per_page=100`);
          if (!isMounted) return;
          const list = (Array.isArray(data) ? data : []).map(s => ({ ...s, memberPrice: getMemberPrice(s) }));
          if (list.length > 0) {
            setSubItems(list);
            setGroupedSelections(prev => {
              if (Object.keys(prev || {}).length > 0) return prev;
              const initial = {};
              list.forEach(item => { initial[item.id] = 1; });
              return initial;
            });
            try { window.localStorage.setItem(cacheKey, JSON.stringify(list)); } catch {}
          }
        }
      } catch (e) {
        console.error('Fetch sub items error:', e);
      } finally {
        if (isMounted) setIsLoadingSubItems(false);
      }
    };
    fetchSub();
    return () => { isMounted = false; };
  }, [selectedProduct?.id]);

  // 🌟 หยิบใส่ตะกร้าจากหน้าสินค้า — รองรับตัวเลือก (variation) และเซต (grouped)
  // ลูกค้าสมาชิก (isApproved) จ่ายราคาสมาชิกเหมือน POS เมื่อมีราคาสมาชิกและถูกกว่าราคาปกติ
  const applyMemberPrice = (basePrice, memberPrice) => {
    if (customerData?.isApproved && memberPrice > 0 && memberPrice < basePrice) return memberPrice;
    return basePrice;
  };

  const handleModalAddToCart = (overrideOption = null, selectedAddons = []) => {
    if (!selectedProduct) return false;

    // 🌟 รองรับคอร์สโปรโมชั่นที่มีตัวเลือก (Course Promo Options)
    if (selectedProduct.type === 'course') {
      const opt = overrideOption || (selectedProduct.promoOptions?.length > 0 ? selectedProduct.promoOptions[0] : null);
      const optPrice = opt ? (parseNumber(opt.price) || parseNumber(selectedProduct.price) || 0) : (parseNumber(selectedProduct.price) || 0);
      const optName = opt && opt.name 
        ? (selectedProduct.isFacialTreatmentMaster || selectedProduct.programs ? opt.name : `${selectedProduct.name} - ${opt.name}`) 
        : selectedProduct.name;
      const mainItemId = opt ? `${selectedProduct.id}-${opt.id || opt.code || opt.name}` : selectedProduct.id;

      handleAddToCart({
        ...selectedProduct,
        id: mainItemId,
        courseId: selectedProduct.id,
        name: optName,
        price: optPrice,
        originalPrice: optPrice,
        priceRange: null,
        selectedPromoOption: opt,
        sessions: opt?.sessions || selectedProduct.sessions || 1,
        desc: opt?.items || selectedProduct.desc || ''
      });

      // 🌟 เพิ่มรายการบริการเสริมลงเครื่อง (Add-on Machine Treatments)
      if (Array.isArray(selectedAddons) && selectedAddons.length > 0) {
        selectedAddons.forEach((addon) => {
          const addonQty = Math.max(1, Number(addon.qty) || 1);
          const addonUnitPrice = Number(addon.price) || 0;
          const totalLinePrice = addonUnitPrice * addonQty;

          handleAddToCart({
            id: `addon-${addon.id}`,
            name: addonQty > 1 ? `${addon.name} (บริการเสริม ${addonQty} ครั้ง)` : `${addon.name} (บริการเสริม)`,
            addonBaseName: addon.name,
            price: totalLinePrice,
            unitPrice: addonUnitPrice,
            originalPrice: totalLinePrice,
            priceRange: null,
            type: 'course',
            qty: 1,
            sessions: addonQty,
            desc: `${addon.desc || 'บริการเสริมลงเครื่องรายครั้ง'} (จำนวน ${addonQty} ครั้ง)`,
            items: `${addon.desc || 'บริการเสริมลงเครื่องรายครั้ง'} (จำนวน ${addonQty} ครั้ง)`,
            category: 'ลงเครื่อง',
            isAddon: true,
            parentCourseName: optName,
            image: selectedProduct.image || ''
          });
        });
      }

      const totalAddonTimes = selectedAddons.reduce((sum, a) => sum + (Number(a.qty) || 1), 0);
      showToast(
        selectedAddons?.length > 0 
          ? `เพิ่ม "${optName}" พร้อมบริการเสริม ${selectedAddons.length} รายการ (${totalAddonTimes} ครั้ง) แล้ว`
          : `เพิ่ม "${optName}" ลงตะกร้าแล้ว`
      );
      return true;
    }

    if (selectedProduct.wooType === 'variable' || (Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0)) {
      if (!selectedVariation) {
        showToast('กรุณาเลือกตัวเลือกสินค้าก่อนครับ');
        return false;
      }
      const vReg = parseFloat(selectedVariation.price || 0);
      const vPrice = applyMemberPrice(vReg, selectedVariation.memberPrice);
      let vOriginal = parseFloat(selectedVariation.regular_price || 0);
      if (vOriginal <= vPrice) vOriginal = vReg;
      const attrs = (selectedVariation.attributes || []).map(a => a.option).filter(Boolean).join(', ');
      handleAddToCart({
        ...selectedProduct,
        id: selectedVariation.linkedProductId || `${selectedProduct.id}-${selectedVariation.id}`,
        sku: selectedVariation.linkedSku || selectedProduct.sku || selectedProduct['รหัส'] || '',
        'รหัส': selectedVariation.linkedSku || selectedProduct['รหัส'] || '',
        wooVariationId: selectedVariation.id,
        name: attrs ? `${selectedProduct.name} (${attrs})` : selectedProduct.name,
        price: vPrice,
        originalPrice: vOriginal,
        image: selectedVariation.image?.src || selectedProduct.image,
        priceRange: null,
        isUsingMemberPrice: vPrice < vReg
      });
      showToast(`เพิ่ม "${selectedProduct.name}" ลงตะกร้าแล้ว`);
      return true;

    } else if (
      (['grouped', 'bundle', 'woosb'].includes(selectedProduct.wooType) && (selectedProduct.groupedIds?.length > 0 || subItems.length > 0)) ||
      (Array.isArray(selectedProduct.bundleItems) && selectedProduct.bundleItems.length > 0)
    ) {
      // 🌟 แยกใส่ตะกร้าให้เห็นทุกชิ้นที่เลือก (ลูกค้าตัดบางชิ้นออกได้ และถ้าเลือกครบทั้งเซตที่มีราคาเหมา bundlePrice จะเกลี่ยส่วนลดเซตลงแต่ละชิ้นให้อัตโนมัติ)
      const isNativeBundle = Array.isArray(selectedProduct.bundleItems) && selectedProduct.bundleItems.length > 0;
      const allSelected = subItems.length > 0 && subItems.every((it) => (groupedSelections[it.id] || 0) >= (it.defaultQty || 1));
      const setTargetPrice = isNativeBundle && allSelected ? parseNumber(selectedProduct.bundlePrice) : 0;
      const itemsRawTotal = subItems.reduce((acc, it) => {
        const q = groupedSelections[it.id] || 0;
        if (q <= 0) return acc;
        const reg = parseFloat(it.price || 0);
        return acc + applyMemberPrice(reg, it.memberPrice) * q;
      }, 0);
      const bundleDiscountRatio = setTargetPrice > 0 && itemsRawTotal > setTargetPrice ? (setTargetPrice / itemsRawTotal) : 1;

      let totalAdded = 0;
      subItems.forEach(subItem => {
        const qty = groupedSelections[subItem.id] || 0;
        if (qty > 0) {
          const subReg = parseFloat(subItem.price || 0);
          const basePrice = applyMemberPrice(subReg, subItem.memberPrice);
          const subPrice = bundleDiscountRatio < 1 ? Math.round(basePrice * bundleDiscountRatio) : basePrice;
          let subOrig = parseFloat(subItem.regular_price || 0);
          if (subOrig <= subPrice) subOrig = subReg;
          const itemCartId = selectedProduct.isWoo ? `woo-${subItem.id}` : `sub-${subItem.id}`;
          handleAddToCart({
            id: itemCartId, wooId: subItem.id,
            name: subItem.name,
            price: subPrice, originalPrice: subOrig > subPrice ? subOrig : 0,
            type: 'product', isWoo: Boolean(selectedProduct.isWoo),
            image: subItem.images?.[0]?.src || selectedProduct.image,
            priceRange: null,
            isUsingMemberPrice: subPrice < subReg
          });
          // เพิ่มจำนวนที่เลือก (handleAddToCart เพิ่มทีละ 1)
          for (let i = 1; i < qty; i++) {
            setCart(prev => prev.map(p => p.id === itemCartId ? { ...p, qty: p.qty + 1 } : p));
          }
          totalAdded++;
        }
      });
      if (totalAdded === 0) {
        showToast('กรุณาเลือกสินค้าอย่างน้อย 1 ชิ้นในเซต');
        return false;
      }
      showToast(`เพิ่มสินค้าในเซต ${totalAdded} รายการลงตะกร้าแล้ว (แสดงครบทุกชิ้น) 🎁`);
      return true;

    } else {
      const reg = parseNumber(selectedProduct.price) || parseFloat(selectedProduct.price || 0);
      const finalP = applyMemberPrice(reg, selectedProduct.memberPrice);
      handleAddToCart({
        ...selectedProduct,
        price: finalP,
        originalPrice: finalP < reg ? reg : (parseNumber(selectedProduct.originalPrice) || 0),
        priceRange: null,
        isUsingMemberPrice: finalP < reg
      });
      showToast(`เพิ่ม "${selectedProduct.name}" ลงตะกร้าแล้ว`);
      return true;
    }
  };

  const adjustCartQty = (id, delta) => {
      setCart(prev => prev.map(item => {
          if (item.id === id) {
              const newQty = Math.max(1, item.qty + delta);
              return { ...item, qty: newQty };
          }
          return item;
      }));
  };

  const removeFromCart = (id) => {
      setCart(prev => prev.filter(item => item.id !== id));
  };

  const calculateCartTotals = () => {
      const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
      return { subtotal, autoDiscountPercent: 0, autoDiscountAmount: 0, manualDiscountAmount: 0, finalPrice: subtotal };
  };

  const buyAgainItems = useMemo(() => {
    if (!customerData?.history || !dbProducts) return [];
    const pastNames = customerData.history.map(h => String(getFuzzyKey(h, ["ชื่อสินค้า", "col_2", "รายการ"]) || '').toLowerCase());
    const matchedRaw = dbProducts.filter(p => {
        const pName = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').toLowerCase();
        return pastNames.some(name => pName.includes(name) || name.includes(pName));
    });

    return matchedRaw.map(p => {
        const rawPrice = parseNumber(getFuzzyKey(p, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]));
        const memberPrice = computeFinalPrice(p, true, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]);
        const isUsingMemberPrice = Boolean(customerData?.isApproved && memberPrice > 0 && memberPrice < rawPrice);
        return {
            ...p,
            name: String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || p.name).trim(),
            price: isUsingMemberPrice ? memberPrice : rawPrice,
            originalPrice: isUsingMemberPrice ? rawPrice : (p.originalPrice || 0),
            isUsingMemberPrice,
            image: getFuzzyKey(p, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || p.image,
            type: 'product'
        };
    });
  }, [customerData, dbProducts]);

  const allShopMasterCourses = useMemo(() => {
    const posCourses = (dbProducts || []).filter(p => {
      const code = String(getFuzzyKey(p, ["รหัส", "col_1"]) || '').trim();
      return code.startsWith('F-') || code.startsWith('MACH-');
    }).map(p => {
      const cName = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อคอส", "col_4"]) || '');
      let qty = null;
      const match = cName.match(/(\d+)\s*(ครั้ง|c)/i);
      if (match) qty = parseInt(match[1], 10);
      
      const code = String(getFuzzyKey(p, ["รหัส", "col_1"]) || '').trim();
      let cat = 'ทั่วไป';
      if (code.startsWith('F-MA') || code.startsWith('F-M') || code.startsWith('MACH-')) cat = 'ลงเครื่อง';
      else if (code.startsWith('F-S')) cat = 'รักษาสิว/ฝ้า';
      else if (code.startsWith('F-N')) cat = 'บำรุงฟื้นฟู';
      else if (code.startsWith('F-AC')) cat = 'เคลียร์สิว';
      else if (code.startsWith('F-IPL')) cat = 'IPL กำจัดขน';
      else if (/^F-[A-J]/.test(code)) cat = 'ผิวหน้า (A-J)';
      
      return {
        ...p,
        isPOSCourse: true,
        "รหัสคอส": code,
        "ชื่อคอส": cName,
        "ราคา": String(getFuzzyKey(p, ["ราคาขายเต็ม", "col_6"]) || getFuzzyKey(p, ["ราคาขาย", "col_5"]) || 0),
        "ประเภท": cat,
        "จำนวนครั้งที่ได้": qty !== null ? String(qty) : "1",
        "จำนวนครั้ง": qty !== null ? String(qty) : "1",
        "image": p.image || p["รูปภาพ"] || p.firebaseImageUrl || p.col_13 || ''
      };
    });

    const brochureCourses = (BROCHURE_COURSES || []).map(b => ({
      ...b,
      "รหัสคอส": b.id,
      "ชื่อคอส": b.name,
      "ราคา": String(b.price || (b.packages && b.packages[0]?.price) || 0),
      "ประเภท": b.itemCategory || 'ผิวหน้า (A-J)',
      isBrochure: true
    }));

    const combined = [...brochureCourses, ...dbMasterCourses, ...posCourses];
    const seen = new Set();
    return combined.filter(c => {
      const key = c.id || c["รหัสคอส"] || c.code;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [dbMasterCourses, dbProducts]);

  // 🌟 ดึงข้อมูลคอร์สรวมทรีทเม้นท์ผิวหน้า 10 โปรแกรม (A - J All-in-One Master Course)
  const getFacialAjMasterCourse = useCallback(() => {
    const list = allShopMasterCourses?.length > 0 ? allShopMasterCourses : (dbMasterCourses || []);
    const found = list.find(c => 
      c.id === 'FACIAL-AJ' || 
      c["รหัสคอส"] === 'FACIAL-AJ' || 
      c.col_1 === 'FACIAL-AJ' ||
      (Array.isArray(c.programs) && c.programs.length >= 9)
    );
    const base = found || FACIAL_AJ_MASTER_COURSE;
    const courseName = base.name || base["ชื่อคอส"] || base.col_4 || 'โปรแกรมทรีทเม้นท์ผิวหน้า (Facial Treatment A-J)';
    return {
      ...base,
      id: base.id || 'FACIAL-AJ',
      name: courseName,
      "ชื่อคอส": courseName,
      col_4: courseName,
      type: 'course',
      image: base.image || base["รูปภาพ"] || '/posters/facial_treatment_poster.jpg',
      images: (base.images && base.images.length > 0) ? base.images : ['/posters/facial_treatment_poster.jpg']
    };
  }, [allShopMasterCourses, dbMasterCourses]);

  const openFacialTreatmentModal = useCallback(() => {
    setSelectedProduct(getFacialAjMasterCourse());
  }, [getFacialAjMasterCourse]);

  // 1. โหลดและ Initialize LINE LIFF SDK
  useEffect(() => {
    const isEmbeddedWeb =
      typeof window !== 'undefined' &&
      (window.self !== window.top ||
        window.location.search.includes('embed=wp') ||
        Boolean(window.Capacitor?.isNativePlatform?.()) ||
        Boolean(document.querySelector('.iris-clinic-app-native-mount')));

    const fallbackToMockMode = () => {
      setLineProfile({
        userId: isEmbeddedWeb ? 'wp_guest_user' : 'mock_user',
        displayName: isEmbeddedWeb ? 'ผู้เยี่ยมชมเว็บไซต์' : 'LINE User (จำลอง)',
        pictureUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=IrisGuest&backgroundColor=e2e8f0`
      });
      const savedPhone = localStorage.getItem(isEmbeddedWeb ? 'liff_phone_wp_guest_user' : 'liff_phone_mock_user');
      if (savedPhone) {
        setPhoneNumber(savedPhone);
      }
    };

    if (isEmbeddedWeb) {
      // โหมดฝังบน WordPress / เว็บภายนอก — ข้าม LINE Login เพื่อไม่ให้โดน LINE บล็อก iframe จนหน้าขาว
      fallbackToMockMode();
      return;
    }

    const initLiff = async () => {
      try {
        const script = document.createElement('script');
        script.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js';
        script.async = true;
        document.body.appendChild(script);

        script.onload = async () => {
          try {
            await window.liff.init({ liffId: LIFF_ID });
            
            if (window.liff.isLoggedIn()) {
              const profile = await window.liff.getProfile();
              setLineProfile({
                userId: profile.userId,
                displayName: profile.displayName,
                pictureUrl: profile.pictureUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.displayName}&backgroundColor=b6e3f4`
              });
              const savedPhone = localStorage.getItem(`liff_phone_${profile.userId}`);
              if (savedPhone) {
                  setPhoneNumber(savedPhone);
              }
              // 🌟 ไม่เปลี่ยนเป็น 'login' ทันที ให้รอตรวจสอบกับฐานข้อมูล customers ก่อน
            } else {
              window.liff.login();
            }
          } catch (initError) {
            console.warn("LIFF Init Failed (ใช้โหมดจำลองแทน):", initError);
            fallbackToMockMode();
          }
        };
      } catch (err) {
        console.error("Script Load Error", err);
        fallbackToMockMode();
      }
    };

    initLiff();
  }, []);

  // 2. 🚀 FIREBASE SETUP: เข้าสู่ระบบและดึงข้อมูล 🚀
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof window !== 'undefined' && window.__initial_auth_token) {
          try {
            await signInWithCustomToken(auth, window.__initial_auth_token);
          } catch (tokenErr) {
            console.warn("Custom token mismatch. Falling back to anonymous auth.", tokenErr);
            await signInAnonymously(auth);
          }
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth error", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);


  useEffect(() => {
    if (!user) return;

    // 2.1 ดึงข้อมูลคอร์ส
    const unsubCourses = onSnapshot(getAppCollection('courses'), (snapshot) => {
      setDbCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Course fetch error:", err));

    // 2.2 ดึงข้อมูลลูกค้า
    const unsubCustomers = onSnapshot(getAppCollection('customers'), (snapshot) => {
      setDbCustomersRaw(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setIsCustomersLoaded(true);
    }, (err) => {
      console.error("Customer fetch error:", err);
      setIsCustomersLoaded(true);
    });

    // 2.3 ดึงประวัติ
    const unsubHistories = onSnapshot(getAppCollection('histories'), (snapshot) => {
      setDbHistories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("History fetch error:", err));

    // 2.4 ดึงข้อมูลสินค้าจากระบบ (พร้อมแคชลงเครื่องเพื่อเปิดไว 0ms)
    const unsubProducts = onSnapshot(getAppCollection('products'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDbProducts(list);
      writeIrisCache('iris_cache_products_v1', list);
    }, (err) => console.error("Products fetch error:", err));

    // 2.5 ดึงข้อมูล master_courses
    const unsubMasterCourses = onSnapshot(getAppCollection('master_courses'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDbMasterCourses(list);
      writeIrisCache('iris_cache_master_courses_v1', list);
    }, (err) => console.error("Master courses fetch error:", err));

    // 2.6 🌟 สวิตช์เปิด/ปิดฟีเจอร์ (realtime จากแอดมิน) config/featureFlags
    const unsubFlags = onSnapshot(getAppDoc('config', 'featureFlags'), (snap) => {
      if (snap.exists()) setFeatureFlags(snap.data());
    }, (err) => console.error("Feature flags fetch error:", err));

    // 2.6.1 ⏱️ การตั้งค่าเวลาบริการและสล็อตคิว
    const unsubBookingConfig = onSnapshot(getAppDoc('config', 'booking'), (snap) => {
      if (snap.exists()) {
        setBookingConfig(prev => ({
          ...DEFAULT_BOOKING_CONFIG,
          ...snap.data(),
          serviceDurations: {
            ...DEFAULT_BOOKING_CONFIG.serviceDurations,
            ...(snap.data().serviceDurations || {})
          }
        }));
      }
    }, (err) => console.error("Booking config fetch error:", err));

    const unsubOmise = onSnapshot(getAppDoc('config', 'payment'), (snap) => {
      if (snap.exists()) {
        setOmiseConfig({
          enabled: snap.data().omiseEnabled || false,
          publicKey: snap.data().omisePublicKey || '',
          installmentMinAmount: snap.data().omiseInstallmentMinAmount || 2000,
          enable_promptpay: snap.data().enable_promptpay !== false,
          enable_cash: snap.data().enable_cash !== false,
          enable_credit: snap.data().enable_credit !== false,
          enable_cod: snap.data().enable_cod !== false,
          codFeeType: snap.data().codFeeType || 'fixed',
          codFeeValue: snap.data().codFeeValue !== undefined ? Number(snap.data().codFeeValue) : 30,
          codMinFee: snap.data().codMinFee !== undefined ? Number(snap.data().codMinFee) : 20,
          codMaxAmount: snap.data().codMaxAmount !== undefined ? Number(snap.data().codMaxAmount) : 10000,
          enable_store_bnpl: snap.data().enable_store_bnpl !== false,
          bnplLimitGeneral: snap.data().bnplLimitGeneral !== undefined ? Number(snap.data().bnplLimitGeneral) : 0,
          bnplLimitAccum: snap.data().bnplLimitAccum !== undefined ? Number(snap.data().bnplLimitAccum) : 2000,
          bnplLimitVip: snap.data().bnplLimitVip !== undefined ? Number(snap.data().bnplLimitVip) : 5000,
          bnplIntervalDays: snap.data().bnplIntervalDays !== undefined ? Number(snap.data().bnplIntervalDays) : 30,
          bnplFeePercent: snap.data().bnplFeePercent !== undefined ? Number(snap.data().bnplFeePercent) : 0,
          bnplMinOrder: snap.data().bnplMinOrder !== undefined ? Number(snap.data().bnplMinOrder) : 500,
          enable_omise_promptpay: snap.data().enable_omise_promptpay !== false,
          enable_omise_mobile: snap.data().enable_omise_mobile !== false,
          enable_omise_creditcard: snap.data().enable_omise_creditcard !== false,
          enable_omise_installment: snap.data().enable_omise_installment !== false,
          enable_omise_shopeepay: snap.data().enable_omise_shopeepay !== false,
        });
      }
    }, (err) => console.error("Omise config fetch error:", err));


    const unsubCoupons = onSnapshot(getAppCollection('coupons'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDbCoupons(list);
      writeIrisCache('iris_cache_coupons_v1', list);
    }, (err) => console.error("Coupons fetch error:", err));

    const unsubRedeemTiers = onSnapshot(getAppDoc('config', 'redeemTiers'), (snap) => {
      if (snap.exists()) setDbRedeemTiers(Array.isArray(snap.data()?.tiers) ? snap.data().tiers : []);
    }, (err) => console.error("Redeem tiers fetch error:", err));

    const unsubLuckyPrizes = onSnapshot(getAppCollection('lucky_wheel_prizes'), (snapshot) => {
      setDbLuckyPrizes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Lucky prizes fetch error:", err));

    const unsubMarketingPromos = onSnapshot(getAppCollection('marketing_promotions'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDbMarketingPromotions(list);
      writeIrisCache('iris_cache_promos_v1', list);
    }, (err) => console.error("Marketing promotions fetch error:", err));

    const unsubCustomerReviews = onSnapshot(getAppCollection('skin_reviews'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDbCustomerReviews(list);
      writeIrisCache('iris_cache_reviews_v1', list);
    }, (err) => console.error("Skin reviews fetch error:", err));

    const unsubArticles = onSnapshot(getAppCollection('knowledge_articles'), (snapshot) => {
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDbArticles(list);
      writeIrisCache('iris_cache_articles_v1', list);
    }, (err) => console.error("Knowledge articles fetch error:", err));

    // 2.7 ดึงข้อมูลคำสั่งซื้อเพื่อดูสถานะการจัดส่ง
    const unsubOrders = onSnapshot(getAppCollection('orders'), (snapshot) => {
      setDbOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Orders fetch error:", err));

    // 2.8 ดึงข้อมูลสาขา
    const unsubBranches = onSnapshot(getAppCollection('branches'), (snapshot) => {
      setDbBranches(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Branches fetch error:", err));

    // 2.9 ดึงข้อมูลคิวจองทั้งหมดเพื่อใช้เช็คคิวว่าง (ดึงข้อมูลทั้งหมด หรือเฉพาะที่ >= วันนี้)
    const todayStr = new Date().toISOString().split('T')[0];
    const unsubAllBookings = onSnapshot(
      query(getAppCollection('bookings'), where('date', '>=', todayStr)), 
      (snapshot) => {
         setAllFutureBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, 
      (err) => console.error("All Bookings fetch error:", err)
    );

    const unsubStoreHolidays = onSnapshot(getAppCollection('store_holidays'), (snapshot) => {
      setStoreHolidays(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => console.error("Store holidays fetch error:", err));

    return () => { 
      unsubCourses(); 
      unsubCustomers(); 
      unsubHistories(); 
      unsubProducts(); 
      unsubMasterCourses(); 
      unsubFlags(); 
      unsubBookingConfig();
      unsubOmise();
      unsubCoupons(); 
      unsubRedeemTiers(); 
      unsubLuckyPrizes(); 
      unsubOrders(); 
      unsubBranches();
      unsubAllBookings();
      unsubMarketingPromos();
      unsubCustomerReviews();
      unsubArticles();
      unsubStoreHolidays();
    };
  }, [user]);


  // 🔗 เปิดหน้ารายละเอียดสินค้า/คอร์สอัตโนมัติเมื่อเข้าผ่านลิงก์แชร์ (?page=shop&productId=...)
  useEffect(() => {
    if (deepLinkProductHandledRef.current || appState !== 'dashboard') return;
    const { productId } = getLiffDeepLinkParams();
    if (!productId) return;

    const targetId = String(productId).trim();
    const matchedProd = (dbProducts || []).find(p => String(p.id) === targetId);
    if (matchedProd) {
      deepLinkProductHandledRef.current = true;
      const rawPrice = parseNumber(getFuzzyKey(matchedProd, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]));
      const memberPrice = computeFinalPrice(matchedProd, true, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]);
      const isUsingMemberPrice = Boolean(customerData?.isApproved && memberPrice > 0 && memberPrice < rawPrice);
      const imgRaw = getFuzzyKey(matchedProd, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || matchedProd.image || '';
      const images = typeof imgRaw === 'string' && imgRaw.length > 5
        ? imgRaw.split(/[\n, ]+/).map(s => s.trim()).filter(s => s.startsWith('http'))
        : [];
      setActiveNav('shop');
      setShopTab('products');
      setSelectedProduct({
        ...matchedProd,
        id: matchedProd.id,
        name: String(getFuzzyKey(matchedProd, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || matchedProd.name || '').trim(),
        price: isUsingMemberPrice ? memberPrice : rawPrice,
        originalPrice: isUsingMemberPrice ? rawPrice : (matchedProd.originalPrice || 0),
        isUsingMemberPrice,
        image: images[0] || '',
        images,
        desc: String(getFuzzyKey(matchedProd, ["รายละเอียดสินค้า", "รายละเอียด", "รายละเอียดสินค้า (ถ้ามี)", "description", "details"]) || matchedProd.description || '').trim(),
        type: 'product'
      });
      return;
    }

    const matchedCourse = (allShopMasterCourses || []).find(c => String(c.id) === targetId);
    if (matchedCourse) {
      deepLinkProductHandledRef.current = true;
      const rawPrice = parseNumber(getFuzzyKey(matchedCourse, ["ราคา", "ราคาขาย", "col_6", "col_5"]) || matchedCourse.price || 0);
      setActiveNav('shop');
      setShopTab('courses');
      setSelectedProduct({
        ...matchedCourse,
        id: matchedCourse.id,
        name: String(getFuzzyKey(matchedCourse, ["ชื่อคอส", "col_4", "name"]) || matchedCourse.name || '').trim(),
        price: rawPrice,
        type: 'course'
      });
    }
  }, [appState, dbProducts, allShopMasterCourses, customerData?.isApproved]);

  // 🌟 ตรวจสอบการเชื่อมต่อกับระบบ: ซิงค์เบื้องหลังแบบไม่บล็อกหน้าจอ (Instant Open + Stale-While-Revalidate)
  useEffect(() => {
     const needsResolve = appState === 'loading' || appState === 'auto_login' || (isBgSyncing && !initialSyncDoneRef.current);
     if (!needsResolve) return;
     if (!lineProfile || !isCustomersLoaded) return;

     initialSyncDoneRef.current = true;
     setIsBgSyncing(false);

     // 1. ตรวจสอบว่าบัญชี LINE UID นี้ผูกกับลูกค้าในระบบไว้แล้วหรือยัง
     const linkedCustomer = lineProfile.userId && lineProfile.userId !== 'mock_user'
       ? dbCustomersRaw.find(c => c.lineUid && String(c.lineUid) === String(lineProfile.userId))
       : null;

     // 2. ตรวจสอบจากเบอร์โทรศัพท์ที่เคยบันทึกไว้ในเครื่อง (localStorage)
     const savedPhone = (lineProfile.userId ? localStorage.getItem(`liff_phone_${lineProfile.userId}`) : null) || phoneNumber;
     const cleanSavedDigits = String(savedPhone || '').replace(/\D/g, '');
     const phoneMatchedCustomer = (!linkedCustomer && cleanSavedDigits && cleanSavedDigits.length >= 9)
       ? dbCustomersRaw.find(c => {
           const p = String(getFuzzyKey(c, ["เบอร์โทร", "phone"]) || '').replace(/\D/g, '');
           return p && (p === cleanSavedDigits || p.endsWith(cleanSavedDigits.slice(-9)));
         })
       : null;

     const targetCustomer = linkedCustomer || phoneMatchedCustomer;

     if (targetCustomer) {
         // 🌟 ลูกค้าเชื่อมต่อกับระบบแล้ว -> อัปเดตข้อมูลล่าสุดและเข้าแดชบอร์ดทันที
         const cleanPhone = getFuzzyKey(targetCustomer, "เบอร์โทร") || savedPhone;
         setPhoneNumber(cleanPhone);
         if (lineProfile.userId) {
             try { localStorage.setItem(`liff_phone_${lineProfile.userId}`, cleanPhone); } catch(e) {}
         }

         // ถ้าลูกค้ายังไม่มี lineUid หรือยังไม่มีรูป LINE ในฐานข้อมูล ให้บันทึกเชื่อมต่ออัตโนมัติ
         const realLinePic = (lineProfile?.pictureUrl && String(lineProfile.pictureUrl).startsWith('http') && !String(lineProfile.pictureUrl).includes('dicebear.com'))
             ? lineProfile.pictureUrl
             : '';
         if (lineProfile.userId && lineProfile.userId !== 'mock_user' && (!targetCustomer.lineUid || (realLinePic && targetCustomer.linePhotoUrl !== realLinePic))) {
             try {
                 const lineSyncPatch = { lineUid: lineProfile.userId };
                 if (realLinePic) lineSyncPatch.linePhotoUrl = realLinePic;
                 if (lineProfile.displayName) lineSyncPatch.lineDisplayName = lineProfile.displayName;
                 updateDoc(doc(getAppCollection('customers'), targetCustomer.id), lineSyncPatch);
             } catch(e) {
                 console.error("Auto-link lineUid error:", e);
             }
         }

         const builtData = buildCustomerData(targetCustomer, cleanPhone, dbHistories, dbCourses, dbOrders);
         const isRealPic = (u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com');
         const bestProfilePic = [
             targetCustomer?.imageUrl,
             targetCustomer?.photoUrl,
             lineProfile?.pictureUrl,
             targetCustomer?.linePhotoUrl,
             targetCustomer?.googlePhotoUrl,
             targetCustomer?.applePhotoUrl,
         ].find(isRealPic) || lineProfile?.pictureUrl;
         const fullData = {
             ...builtData,
             lineDisplayName: lineProfile?.displayName,
             lineProfilePic: bestProfilePic
         };
         setCustomerData(fullData);
         saveBootCustomerCache(fullData);
         setAppState('dashboard');

         // ถ้าลูกค้ากำลังเปิดหน้าต่างจองคิวค้างไว้อยู่แล้ว ให้คงอยู่หน้าจองคิวต่อไม่ขัดจังหวะ
         if (!isBookingModalOpen) {
             const deepLink = getLiffDeepLinkParams();
             if (deepLink.isBooking) {
                 setActiveNav('booking');
                 setIsBookingModalOpen(true);
             } else if (deepLink.isOrders) {
                 setActiveNav('orders');
                 if (deepLink.paymentSuccess) {
                     showToast('ชำระเงินสำเร็จแล้ว ขอบคุณที่ใช้บริการค่ะ! ✨');
                 }
             } else {
                 setActiveNav(deepLink.targetNav || 'home');
             }
             if (deepLink.isMemberCard) {
                 setIsMemberCardModalOpen(true);
             }
             if (deepLink.isSkinCheck) {
                 setShowSkinCheck(true);
             }
         }
     } else {
         const isEmbeddedWeb =
           typeof window !== 'undefined' &&
           (window.self !== window.top ||
             window.location.search.includes('embed=wp') ||
             Boolean(document.querySelector('.iris-clinic-app-native-mount')));

         if (isEmbeddedWeb) {
           // 🛍️ โหมดฝังบน WordPress: ให้ลูกค้าเดินดูหน้าร้าน/ช้อปปิ้งได้ทันทีแบบ Guest ไม่ติดหน้า Login
           setCustomerData({
             id: 'wp_guest',
             name: 'ผู้เยี่ยมชมเว็บไซต์',
             phone: '',
             branch: 'เฉวง',
             points: 0,
             isApproved: false,
             isVip: false,
             isGuest: true,
             memberStatus: 'ลูกค้าทั่วไป',
             courses: [],
             activeCourses: [],
             expiredCourses: [],
             history: [],
             histories: [],
             orders: [],
             totalAccumulated: 0,
             productAccumulatedAmount: 0,
           });
           setAppState('dashboard');
           if (!initialSyncDoneRef.current) {
             initialSyncDoneRef.current = true;
             const deepLink = getLiffDeepLinkParams();
             setActiveNav(deepLink.targetNav || 'shop');
             if (deepLink.isBooking) {
               setIsBookingModalOpen(true);
             }
           }
         } else {
           // 🌟 แน่ใจ 100% ว่าเป็นลูกค้าใหม่หรือยังไม่เคยเชื่อมต่อกับระบบ -> ล้างแคชเก่าและสลับไปหน้า Login (โดยยังคง BookingModal ไว้ถ้าลูกค้ากำลังจองอยู่)
           try { localStorage.removeItem(BOOT_CACHE_KEY); } catch(e) {}
           setCustomerData(null);
           setAppState('login');
           if (!isBookingModalOpen) {
               setShowCoursePromptModal(true);
           }
         }
     }
  }, [appState, isBgSyncing, isCustomersLoaded, lineProfile, dbCustomersRaw, phoneNumber, dbHistories, dbCourses, dbOrders, isBookingModalOpen]);


  // 3. ฟังก์ชันเข้าสู่ระบบด้วยเบอร์โทร + ยืนยัน SMS OTP 6 หลัก สำหรับฝั่งเว็บ / WordPress
  const resetWebOtpModal = () => {
    setShowWebPhoneModal(false);
    setWebAuthMode('login');
    setWebOtpStep('phone');
    setWebOtpCode('');
    setWebPhoneError('');
    setWebOtpConfirmation(null);
    setWebPendingCustomer(null);
    if (window.webRecaptchaVerifier) {
      try { window.webRecaptchaVerifier.clear(); } catch {}
      window.webRecaptchaVerifier = null;
    }
  };

  const handleWebRegister = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (regSubmitting) return;
    setWebPhoneError('');
    const cleanName = String(regName || '').trim();
    const cleanDigits = String(webPhoneInput || '').replace(/\D/g, '');
    if (cleanName.length < 2) {
      setWebPhoneError('กรุณากรอกชื่อ-นามสกุลของคุณค่ะ');
      return;
    }
    if (cleanDigits.length < 9 || cleanDigits.length > 10) {
      setWebPhoneError('กรุณากรอกเบอร์โทรศัพท์ให้ครบ 9-10 หลักค่ะ');
      return;
    }

    const exists = dbCustomersRaw.find((c) => {
      const p = String(getFuzzyKey(c, ['เบอร์โทร', 'phone']) || '').replace(/\D/g, '');
      return p && (p === cleanDigits || p.endsWith(cleanDigits.slice(-9)));
    });
    if (exists) {
      setWebAuthMode('login');
      setWebPhoneError('เบอร์นี้ลงทะเบียนสมาชิกไว้แล้วค่ะ กรุณากด "ส่งรหัส OTP" เพื่อเข้าสู่ระบบได้เลย');
      return;
    }

    setRegSubmitting(true);
    try {
      const isNativeCap = typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
      const newPayload = {
        'ชื่อ': cleanName,
        name: cleanName,
        'เบอร์โทร': cleanDigits,
        phone: cleanDigits,
        branch: regBranch || 'เฉวง',
        points: 0,
        isApproved: false,
        isVip: false,
        memberStatus: 'สมาชิกทั่วไป',
        registeredSource: isNativeCap ? 'ios_app' : 'web_app',
        createdAt: new Date().toISOString(),
      };
      const docRef = await addDoc(getAppCollection('customers'), newPayload);
      const createdRaw = { id: docRef.id, ...newPayload };
      const built = buildCustomerData(createdRaw, dbCourses, dbHistories, dbOrders, lineProfile, cleanDigits);
      localStorage.setItem('liff_phone_wp_guest_user', cleanDigits);
      saveBootCustomerCache(built, cleanDigits);
      setPhoneNumber(cleanDigits);
      setCustomerData(built);
      setAppState('dashboard');
      setRegName('');
      resetWebOtpModal();
      showToast(`🎉 สมัครสมาชิกสำเร็จ! ยินดีต้อนรับคุณ${cleanName} ค่ะ`);
    } catch (err) {
      console.error('Register error:', err);
      setWebPhoneError('ไม่สามารถสมัครสมาชิกได้ในขณะนี้ กรุณาลองใหม่อีกครั้งค่ะ');
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleWebPhoneLogin = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (webOtpSending) return;
    setWebPhoneError('');
    const cleanDigits = String(webPhoneInput || '').replace(/\D/g, '');
    if (cleanDigits.length < 9) {
      setWebPhoneError('กรุณากรอกเบอร์โทรศัพท์ให้ครบ 9-10 หลัก');
      return;
    }
    let customerList = dbCustomersRaw;
    if (!isCustomersLoaded && customerList.length === 0) {
      setWebOtpSending(true);
      try {
        const snap = await getDocs(getAppCollection('customers'));
        customerList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (customerList.length > 0) {
          setDbCustomersRaw(customerList);
          setIsCustomersLoaded(true);
        }
      } catch (fetchErr) {
        console.error('Direct customer fetch error:', fetchErr);
      } finally {
        setWebOtpSending(false);
      }
      if (customerList.length === 0) {
        setWebPhoneError('กำลังเชื่อมต่อฐานข้อมูล กรุณาลองกดอีกครั้งใน 2 วินาทีค่ะ');
        return;
      }
    }
    let rawCustomer = customerList.find((c) => {
      const p = String(getFuzzyKey(c, ['เบอร์โทร', 'phone']) || '').replace(/\D/g, '');
      return p && (p === cleanDigits || p.endsWith(cleanDigits.slice(-9)));
    });
    // บัญชีทดสอบสำหรับเจ้าหน้าที่ Apple App Review (0810000000 / OTP 123456) โดยไม่กระทบข้อมูลลูกค้าจริงของคลินิก
    if (!rawCustomer && cleanDigits === '0810000000') {
      rawCustomer = {
        id: 'apple_review_demo',
        name: 'Iris Reviewer',
        'ชื่อ': 'Iris Reviewer (Demo)',
        phone: '0810000000',
        'เบอร์โทร': '0810000000',
        branch: 'เฉวง',
        isApproved: true,
        isVip: true,
        points: 1250,
        memberStatus: 'VIP Member',
      };
    }
    const isNewAutoRegister = !rawCustomer;
    const cleanPhone = String(getFuzzyKey(rawCustomer, ['เบอร์โทร', 'phone']) || cleanDigits).trim();
    let formattedPhone = cleanPhone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '+66' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+66' + formattedPhone;
    }

    const isNativeCap = typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
    const APP_OTP_API = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/appOtpApi';

    const sendViaServerSmsOtp = async () => {
      const resp = await fetch(`${APP_OTP_API}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: cleanPhone,
          lineUserId: String(rawCustomer?.lineUserId || rawCustomer?.lineUid || ''),
        }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || 'ไม่สามารถส่งรหัส OTP ได้ กรุณาลองใหม่ค่ะ');
      }
      return {
        channel: data.channel || 'sms',
        confirm: async (codeStr) => {
          const vResp = await fetch(`${APP_OTP_API}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone: cleanPhone, code: codeStr }),
          });
          const vData = await vResp.json().catch(() => ({}));
          if (!vResp.ok || !vData.ok) {
            const err = new Error(vData.error || 'รหัส OTP ไม่ถูกต้อง');
            err.code = vData.code || 'auth/invalid-verification-code';
            throw err;
          }
          return true;
        },
      };
    };

    setWebOtpSending(true);
    try {
      let confirmation;
      if (cleanDigits === '0810000000') {
        // บัญชีทดสอบสำหรับเจ้าหน้าที่ App Store / Google Play Review (0810000000 / OTP 123456)
        confirmation = {
          channel: 'sms',
          confirm: async (codeStr) => {
            if (String(codeStr || '').trim() === '123456') return true;
            const err = new Error('รหัส OTP ไม่ถูกต้อง');
            err.code = 'auth/invalid-verification-code';
            throw err;
          },
        };
      } else if (isNativeCap) {
        // บนแอพ iOS/Android จริง ใช้ SMS OTP ผ่านเซิร์ฟเวอร์โดยตรง (ไม่ติด Google reCAPTCHA บล็อก capacitor://localhost)
        confirmation = await sendViaServerSmsOtp();
      } else {
        try {
          if (window.webRecaptchaVerifier) {
            try { window.webRecaptchaVerifier.clear(); } catch {}
            window.webRecaptchaVerifier = null;
          }
          window.webRecaptchaVerifier = new RecaptchaVerifier(auth, 'web-recaptcha-container', {
            size: 'invisible',
            callback: () => {},
            'expired-callback': () => {
              if (window.webRecaptchaVerifier) {
                try { window.webRecaptchaVerifier.clear(); } catch {}
                window.webRecaptchaVerifier = null;
              }
            },
          });
          confirmation = await signInWithPhoneNumber(auth, formattedPhone, window.webRecaptchaVerifier);
        } catch (firebaseOtpErr) {
          console.warn('Firebase Web OTP failed, falling back to Server SMS OTP:', firebaseOtpErr?.code || firebaseOtpErr?.message);
          confirmation = await sendViaServerSmsOtp();
        }
      }
      setWebOtpConfirmation(confirmation);
      setWebPendingCustomer({ rawCustomer, cleanPhone, isNewAutoRegister });
      setWebOtpCode('');
      setWebOtpStep('otp');
      showToast(
        confirmation?.channel === 'line'
          ? `ส่งรหัส OTP 6 หลักเข้าแชท LINE ของคุณแล้วค่ะ`
          : `ส่งรหัส OTP 6 หลักไปยังเบอร์ ${cleanPhone} แล้วค่ะ`
      );
    } catch (error) {
      console.error('Web SMS OTP Error:', error);
      if (window.webRecaptchaVerifier) {
        try { window.webRecaptchaVerifier.clear(); } catch {}
        window.webRecaptchaVerifier = null;
      }
      let friendly = error?.message || 'ไม่สามารถส่งรหัส OTP ได้ กรุณาลองใหม่อีกครั้งค่ะ';
      if (error?.code === 'auth/too-many-requests') {
        friendly = 'ขอรหัส OTP ถี่เกินไป กรุณารอ 2-3 นาทีแล้วลองใหม่ค่ะ';
      } else if (error?.code === 'auth/quota-exceeded') {
        friendly = 'โควตา SMS ประจำวันเต็ม กรุณาติดต่อแอดมินคลินิกค่ะ';
      } else if (error?.code === 'auth/invalid-phone-number') {
        friendly = 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้งค่ะ';
      }
      setWebPhoneError(friendly);
    } finally {
      setWebOtpSending(false);
    }
  };

  const handleWebVerifyOtp = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (webOtpVerifying || !webOtpConfirmation || !webPendingCustomer) return;
    setWebPhoneError('');
    const digits = String(webOtpCode || '').replace(/\D/g, '');
    if (digits.length !== 6) {
      setWebPhoneError('กรุณากรอกรหัส OTP ให้ครบ 6 หลัก');
      return;
    }

    setWebOtpVerifying(true);
    try {
      await webOtpConfirmation.confirm(digits);
    } catch (error) {
      console.error('Web OTP Confirm Error:', error);
      setWebOtpVerifying(false);
      if (error?.code === 'auth/invalid-verification-code') {
        setWebPhoneError('รหัส OTP 6 หลักไม่ถูกต้อง กรุณาตรวจสอบ SMS ล่าสุดแล้วกรอกใหม่ค่ะ');
      } else if (error?.code === 'auth/code-expired' || error?.code === 'auth/session-expired') {
        setWebPhoneError('รหัส OTP หมดอายุแล้ว กรุณากด "← เปลี่ยนเบอร์" เพื่อขอรหัสใหม่ค่ะ');
      } else {
        setWebPhoneError(`ยืนยัน OTP ไม่สำเร็จ (${error?.code || error?.message || 'unknown'}) กรุณาลองขอรหัสใหม่อีกครั้งค่ะ`);
      }
      return;
    }

    try {
      const { rawCustomer: initialRawCustomer, cleanPhone, isNewAutoRegister } = webPendingCustomer;
      let rawCustomer = initialRawCustomer;

      const activeSocialUid = customerData?.socialUid || (auth.currentUser && !auth.currentUser.isAnonymous ? auth.currentUser.uid : '');
      const activeSocialProvider = customerData?.authProvider === 'google' || customerData?.authProvider === 'apple'
        ? customerData.authProvider
        : (auth.currentUser?.providerData?.[0]?.providerId === 'google.com'
            ? 'google'
            : auth.currentUser?.providerData?.[0]?.providerId === 'apple.com'
              ? 'apple'
              : '');
      const activeEmail = customerData?.email || auth.currentUser?.email || '';
      const isRealPic = (u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com');
      const socialPic = [customerData?.lineProfilePic, auth.currentUser?.photoURL, lineProfile?.pictureUrl].find(isRealPic) || '';

      // ✨ หากเป็นเบอร์ใหม่ที่ยังไม่เคยมีในฐานข้อมูลร้าน -> สร้างประวัติสมาชิกใหม่อัตโนมัติทันที (1-Step Register + OTP)
      if (!rawCustomer) {
        const nowIso = new Date().toISOString();
        const fallbackName =
          (!customerData?.isGuest && (customerData?.['ชื่อ'] || customerData?.name || customerData?.lineDisplayName)) ||
          auth.currentUser?.displayName ||
          (activeEmail ? activeEmail.split('@')[0] : '') ||
          `สมาชิกใหม่ ${cleanPhone.slice(-4)}`;
        const capPlatform = typeof window !== 'undefined' ? window.Capacitor?.getPlatform?.() : '';
        const newCustomerPayload = {
          'ชื่อ': fallbackName,
          name: fallbackName,
          'เบอร์โทร': cleanPhone,
          phone: cleanPhone,
          cleanPhone,
          'สถานะสมาชิก': 'ทั่วไป',
          memberStatus: 'ทั่วไป',
          phoneVerified: true,
          phoneVerifiedAt: nowIso,
          connectedProviders: ['phone', ...(activeSocialProvider ? [activeSocialProvider] : [])],
          registeredSource:
            capPlatform === 'ios'
              ? 'ios_app'
              : capPlatform === 'android'
                ? 'android_app'
                : activeSocialProvider
                  ? `web_${activeSocialProvider}`
                  : 'web_otp',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        if (activeSocialProvider === 'google') {
          newCustomerPayload.googleUid = activeSocialUid;
          if (activeEmail) newCustomerPayload.googleEmail = activeEmail;
          if (socialPic) {
            newCustomerPayload.googlePhotoUrl = socialPic;
            newCustomerPayload.imageUrl = socialPic;
            newCustomerPayload.photoUrl = socialPic;
          }
        } else if (activeSocialProvider === 'apple') {
          newCustomerPayload.appleUid = activeSocialUid;
          if (activeEmail) newCustomerPayload.appleEmail = activeEmail;
          if (socialPic) {
            newCustomerPayload.applePhotoUrl = socialPic;
            newCustomerPayload.imageUrl = socialPic;
            newCustomerPayload.photoUrl = socialPic;
          }
        } else if (socialPic) {
          newCustomerPayload.imageUrl = socialPic;
          newCustomerPayload.photoUrl = socialPic;
        }
        const newDocRef = await addDoc(getAppCollection('customers'), newCustomerPayload);
        rawCustomer = { id: newDocRef.id, ...newCustomerPayload };
        setDbCustomersRaw((prev) => [rawCustomer, ...prev]);
      }

      setPhoneNumber(cleanPhone);
      try {
        localStorage.setItem('liff_phone_wp_guest_user', cleanPhone);
        if (lineProfile?.userId) {
          localStorage.setItem(`liff_phone_${lineProfile.userId}`, cleanPhone);
        }
      } catch {}
      const builtData = buildCustomerData(rawCustomer, cleanPhone, dbHistories, dbCourses, dbOrders);
      const fullData = {
        ...builtData,
        isGuest: false,
        phoneVerified: true,
        ...(customerData?.socialUid ? {
          socialUid: customerData.socialUid,
          email: customerData.email || '',
          authProvider: customerData.authProvider || 'phone',
        } : {}),
        lineDisplayName: getFuzzyKey(rawCustomer, 'ชื่อ') || cleanPhone,
        lineProfilePic:
          [
            rawCustomer?.imageUrl,
            rawCustomer?.photoUrl,
            customerData?.lineProfilePic,
            lineProfile?.pictureUrl,
            rawCustomer?.linePhotoUrl,
            rawCustomer?.googlePhotoUrl,
            rawCustomer?.applePhotoUrl,
          ].find(isRealPic) ||
          `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cleanPhone)}&backgroundColor=b6e3f4`,
        cleanPhone,
      };
      // 🔗 บันทึกสถานะยืนยันเบอร์โทร + ช่องทางที่เชื่อมต่อ (Google / Apple / Phone OTP) ลงในเอกสารลูกค้า customers/{id}
      if (rawCustomer?.id && !isNewAutoRegister) {
        try {
          const customerConnUpdate = {
            phoneVerified: true,
            phoneVerifiedAt: new Date().toISOString(),
            connectedProviders: arrayUnion(...['phone', ...(activeSocialProvider ? [activeSocialProvider] : [])]),
          };
          const realSocialPic = isRealPic(fullData.lineProfilePic) ? fullData.lineProfilePic : '';
          if (activeSocialProvider === 'google') {
            customerConnUpdate.googleUid = activeSocialUid;
            if (activeEmail) customerConnUpdate.googleEmail = activeEmail;
            if (realSocialPic) customerConnUpdate.googlePhotoUrl = realSocialPic;
          } else if (activeSocialProvider === 'apple') {
            customerConnUpdate.appleUid = activeSocialUid;
            if (activeEmail) customerConnUpdate.appleEmail = activeEmail;
            if (realSocialPic) customerConnUpdate.applePhotoUrl = realSocialPic;
          }
          await updateDoc(doc(getAppCollection('customers'), rawCustomer.id), customerConnUpdate);
        } catch (custLinkErr) {
          console.warn('Customer provider sync skipped:', custLinkErr?.message);
        }
      }

      // 🔗 หากผู้ใช้เข้าสู่ระบบด้วย Google / Apple มาก่อน ให้ผูกเบอร์โทรที่ยืนยันแล้วเก็บไว้ใน Firestore ถาวร
      if (activeSocialUid) {
        try {
          await setDoc(
            doc(db, 'social_users', activeSocialUid),
            {
              uid: activeSocialUid,
              provider: activeSocialProvider || customerData?.authProvider || 'social',
              email: activeEmail,
              linkedPhone: cleanPhone,
              linkedCustomerId: rawCustomer.id || '',
              phoneVerified: true,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
          localStorage.setItem('iris_social_user_v1', JSON.stringify({
            uid: activeSocialUid,
            email: activeEmail,
            displayName: fullData.lineDisplayName,
            photoURL: fullData.lineProfilePic,
            provider: activeSocialProvider || customerData?.authProvider || 'social',
            linkedPhone: cleanPhone,
            phoneVerified: true,
          }));
        } catch (linkErr) {
          console.warn('Social phone link save skipped:', linkErr?.message);
        }
      }
      setCustomerData(fullData);
      saveBootCustomerCache(fullData);
      setAppState('dashboard');
      setWebPhoneInput('');
      resetWebOtpModal();
      showToast(`ยืนยัน OTP สำเร็จ! ยินดีต้อนรับคุณ${getFuzzyKey(rawCustomer, 'ชื่อ') || ''}`);
    } catch (postErr) {
      console.error('Web Post-OTP Profile Error:', postErr);
      setWebPhoneError(`โหลดข้อมูลสมาชิกไม่สำเร็จ (${postErr?.message || 'error'})`);
    } finally {
      setWebOtpVerifying(false);
    }
  };

  // 🌐 เข้าสู่ระบบด้วย Google (Gmail) หรือ Apple ID (รองรับทั้งเว็บ และแอพ Native iOS/Android)
  const handleSocialSignIn = async (providerType) => {
    if (socialAuthLoading) return;
    setSocialAuthLoading(providerType);
    setWebPhoneError('');
    try {
      const isNativeCap =
        typeof window !== 'undefined' &&
        Boolean(window.Capacitor?.isNativePlatform?.());

      let user = null;

      if (isNativeCap) {
        const { FirebaseAuthentication } = await import('@capacitor-firebase/authentication');
        const nativeRes =
          providerType === 'apple'
            ? await FirebaseAuthentication.signInWithApple()
            : await FirebaseAuthentication.signInWithGoogle();

        const nativeUser = nativeRes?.user;
        if (!nativeUser?.uid) throw new Error('ไม่สามารถดึงข้อมูลบัญชีได้');

        // ซิงค์ Credential เข้า Firebase Web Auth ด้วยเพื่อให้ auth.currentUser ตรงกัน
        try {
          const idToken = nativeRes?.credential?.idToken;
          if (idToken) {
            const cred =
              providerType === 'apple'
                ? new OAuthProvider('apple.com').credential({
                    idToken,
                    rawNonce: nativeRes?.credential?.nonce,
                  })
                : GoogleAuthProvider.credential(idToken, nativeRes?.credential?.accessToken);
            const webCredRes = await signInWithCredential(auth, cred);
            if (webCredRes?.user) {
              user = {
                uid: webCredRes.user.uid || nativeUser.uid,
                email: webCredRes.user.email || nativeUser.email || '',
                displayName: webCredRes.user.displayName || nativeUser.displayName || '',
                photoURL: webCredRes.user.photoURL || nativeUser.photoUrl || '',
              };
            }
          }
        } catch (syncCredErr) {
          console.warn('Web credential sync skipped:', syncCredErr?.message);
        }

        if (!user) {
          user = {
            uid: nativeUser.uid,
            email: nativeUser.email || '',
            displayName: nativeUser.displayName || '',
            photoURL: nativeUser.photoUrl || '',
          };
        }
      } else {
        const provider =
          providerType === 'apple'
            ? (() => {
                const p = new OAuthProvider('apple.com');
                p.addScope('email');
                p.addScope('name');
                return p;
              })()
            : (() => {
                const p = new GoogleAuthProvider();
                p.setCustomParameters({ prompt: 'select_account' });
                return p;
              })();

        const result = await signInWithPopup(auth, provider);
        user = result?.user;
      }

      if (!user) throw new Error('ไม่สามารถดึงข้อมูลบัญชีได้');

      const displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'IRIS Member');
      const photoURL =
        user.photoURL ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(displayName)}&backgroundColor=b6e3f4`;

      // ตรวจสอบว่าบัญชี Google/Apple นี้เคยผูกเบอร์โทรที่ยืนยัน OTP ไว้หรือยัง
      let linkedPhone = '';
      try {
        const socialSnap = await getDoc(doc(db, 'social_users', user.uid));
        if (socialSnap.exists() && socialSnap.data()?.phoneVerified && socialSnap.data()?.linkedPhone) {
          linkedPhone = String(socialSnap.data().linkedPhone).replace(/\D/g, '');
        }
      } catch (e) {
        console.warn('Read social_users failed:', e?.message);
      }

      const matchedCustomer = linkedPhone
        ? dbCustomersRaw.find((c) => {
            const p = String(getFuzzyKey(c, ['เบอร์โทร', 'phone']) || '').replace(/\D/g, '');
            return p && (p === linkedPhone || p.endsWith(linkedPhone.slice(-9)));
          })
        : null;

      if (matchedCustomer && linkedPhone) {
        const builtData = buildCustomerData(matchedCustomer, linkedPhone, dbHistories, dbCourses, dbOrders);
        const fullData = {
          ...builtData,
          isGuest: false,
          phoneVerified: true,
          socialUid: user.uid,
          email: user.email || '',
          authProvider: providerType,
          lineDisplayName: getFuzzyKey(matchedCustomer, 'ชื่อ') || displayName,
          lineProfilePic:
            [
              matchedCustomer?.imageUrl,
              matchedCustomer?.photoUrl,
              photoURL,
              matchedCustomer?.googlePhotoUrl,
              matchedCustomer?.applePhotoUrl,
              matchedCustomer?.linePhotoUrl,
            ].find((u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com')) || photoURL,
          cleanPhone: linkedPhone,
        };
        setPhoneNumber(linkedPhone);
        // ซิงค์รูปโปรไฟล์และช่องทาง Google / Apple ลง customers/{id} เพื่อให้แอดมินเห็นและสลับรูปได้
        if (matchedCustomer.id) {
          try {
            const realSocialPic = (user.photoURL && String(user.photoURL).startsWith('http') && !String(user.photoURL).includes('dicebear.com'))
              ? user.photoURL
              : '';
            const syncPatch = {
              phoneVerified: true,
              connectedProviders: arrayUnion('phone', providerType),
            };
            if (providerType === 'google') {
              syncPatch.googleUid = user.uid;
              if (user.email) syncPatch.googleEmail = user.email;
              if (realSocialPic) syncPatch.googlePhotoUrl = realSocialPic;
            } else if (providerType === 'apple') {
              syncPatch.appleUid = user.uid;
              if (user.email) syncPatch.appleEmail = user.email;
              if (realSocialPic) syncPatch.applePhotoUrl = realSocialPic;
            }
            updateDoc(doc(getAppCollection('customers'), matchedCustomer.id), syncPatch);
          } catch {}
        }
        try {
          localStorage.setItem('liff_phone_wp_guest_user', linkedPhone);
          localStorage.setItem('iris_social_user_v1', JSON.stringify({
            uid: user.uid,
            email: user.email || '',
            displayName: fullData.lineDisplayName,
            photoURL,
            provider: providerType,
            linkedPhone,
            phoneVerified: true,
          }));
        } catch {}
        setCustomerData(fullData);
        saveBootCustomerCache(fullData);
        setAppState('dashboard');
        resetWebOtpModal();
        showToast(`เข้าสู่ระบบสำเร็จ! ยินดีต้อนรับคุณ${fullData.lineDisplayName}`);
      } else {
        // สมาชิกใหม่จาก Google / Apple (ยังไม่ได้ยืนยันเบอร์ -> ช้อป/จองได้ แต่ล็อกหน้าคอร์สจนกว่าจะยืนยัน OTP)
        try {
          await setDoc(
            doc(db, 'social_users', user.uid),
            {
              uid: user.uid,
              email: user.email || '',
              displayName,
              photoURL,
              provider: providerType,
              phoneVerified: false,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } catch (saveErr) {
          console.warn('Write social_users skipped:', saveErr?.message);
        }

        const socialMemberData = {
          ...wpGuestFallback,
          id: `social_${user.uid}`,
          isGuest: false,
          phoneVerified: false,
          socialUid: user.uid,
          email: user.email || '',
          authProvider: providerType,
          name: displayName,
          'ชื่อ': displayName,
          lineDisplayName: displayName,
          lineProfilePic:
            [
              matchedCustomer?.imageUrl,
              matchedCustomer?.photoUrl,
              photoURL,
              matchedCustomer?.googlePhotoUrl,
              matchedCustomer?.applePhotoUrl,
              matchedCustomer?.linePhotoUrl,
            ].find((u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com')) || photoURL,
          cleanPhone: '',
          phone: '',
          courses: [],
          history: [],
          memberStatus: providerType === 'apple' ? 'Apple Member' : 'Google Member',
        };
        try {
          localStorage.setItem('iris_social_user_v1', JSON.stringify({
            uid: user.uid,
            email: user.email || '',
            displayName,
            photoURL,
            provider: providerType,
            linkedPhone: '',
            phoneVerified: false,
          }));
        } catch {}
        setCustomerData(socialMemberData);
        saveBootCustomerCache(socialMemberData);
        setAppState('dashboard');
        resetWebOtpModal();
        showToast(`ยินดีต้อนรับคุณ${displayName}! ช้อปและจองคิวได้ทันที (ยืนยันเบอร์เพื่อดูคอร์สเดิม)`);
      }
    } catch (err) {
      console.error('Social Sign-In Error:', err);
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // user closed popup — no harsh error
      } else if (code === 'auth/operation-not-allowed') {
        setWebPhoneError(
          providerType === 'apple'
            ? 'กรุณาเปิดใช้งาน Sign in with Apple ใน Firebase Authentication ก่อนใช้งานค่ะ'
            : 'กรุณาเปิดใช้งาน Google Sign-In ใน Firebase Authentication ก่อนใช้งานค่ะ'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setWebPhoneError('โดเมนนี้ยังไม่ได้เพิ่มใน Authorized domains ของ Firebase Auth ค่ะ');
      } else {
        setWebPhoneError(`เข้าสู่ระบบไม่สำเร็จ (${err?.message || 'กรุณาลองใหม่'})`);
      }
    } finally {
      setSocialAuthLoading('');
    }
  };

  const handleWebPhoneLogout = () => {
    try {
      localStorage.removeItem('liff_phone_wp_guest_user');
      localStorage.removeItem('iris_social_user_v1');
      if (lineProfile?.userId) localStorage.removeItem(`liff_phone_${lineProfile.userId}`);
      localStorage.removeItem(BOOT_CACHE_KEY);
    } catch {}
    if (auth.currentUser && !auth.currentUser.isAnonymous) {
      signOut(auth).catch(() => {});
    }
    if (typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.()) {
      import('@capacitor-firebase/authentication')
        .then(({ FirebaseAuthentication }) => FirebaseAuthentication.signOut().catch(() => {}))
        .catch(() => {});
    }
    setPhoneNumber('');
    if (isEmbeddedWebMode) {
      setCustomerData(wpGuestFallback);
      setAppState('dashboard');
      showToast('ออกจากระบบสมาชิกแล้ว');
    } else {
      setAppState('login');
      setCustomerData(null);
    }
  };

  // 🛡️ แสดงหน้าต้อนรับขอสิทธิ์ (แจ้งเตือน + พิกัด + กล้อง) เพียงครั้งเดียวเมื่อเปิดแอพครั้งแรก (ไม่เด้งซ้อนหน้าต่างอื่น)
  useEffect(() => {
    if (appState !== 'dashboard') return;
    if (showWebPhoneModal || isVipRegistrationOpen || isBookingModalOpen || isLocationModalOpen || isWriteReviewModalOpen) return;
    try {
      if (localStorage.getItem('iris_first_run_perms_v1') === '1') return;
    } catch {
      return;
    }
    const timer = setTimeout(() => {
      setIsFirstRunPermsOpen(true);
    }, 1100);
    return () => clearTimeout(timer);
  }, [appState, showWebPhoneModal, isVipRegistrationOpen, isBookingModalOpen, isLocationModalOpen, isWriteReviewModalOpen]);

  // 🔔 เด้งป๊อปอัปแจ้งสิทธิประโยชน์ & เชิญยืนยันเบอร์โทรเฉพาะลูกค้าที่ลงทะเบียน/ล็อกอินแล้ว (เช่น Google/Apple) แต่ยังไม่ได้ยืนยันเบอร์ OTP
  useEffect(() => {
    if (appState !== 'dashboard' || !customerData) return;
    if (customerData.isGuest) return; // ปล่อยให้ผู้เยี่ยมชมดูหน้าแรกและเลือกสมัคร/ล็อกอินก่อน ไม่เด้งกวน
    if (showWebPhoneModal || isVipRegistrationOpen || isBookingModalOpen) return;
    const savedPhone =
      (typeof window !== 'undefined' &&
        (localStorage.getItem('liff_phone_wp_guest_user') ||
          (lineProfile?.userId && localStorage.getItem(`liff_phone_${lineProfile.userId}`)))) ||
      '';
    const hasVerifiedPhone = Boolean(
      customerData.phoneVerified !== false &&
      (customerData.cleanPhone || customerData.phone || getFuzzyKey(customerData, 'เบอร์โทร'))
    );
    if (hasVerifiedPhone || savedPhone) return;

    try {
      if (sessionStorage.getItem('iris_phone_prompt_shown') === '1') return;
    } catch {}

    const timer = setTimeout(() => {
      try {
        sessionStorage.setItem('iris_phone_prompt_shown', '1');
      } catch {}
      setWebPhoneError('');
      setWebAuthMode('login');
      setWebOtpStep('phone');
      setShowWebPhoneModal(true);
    }, 650);
    return () => clearTimeout(timer);
  }, [appState, customerData, lineProfile?.userId, showWebPhoneModal, isVipRegistrationOpen, isBookingModalOpen]);

  // 3. ฟังก์ชันตรวจสอบเบอร์โทรศัพท์ และส่ง OTP
  const handleLogin = async (e, overridePhone = null) => {
    if (e && e.preventDefault) e.preventDefault();
    if (isSendingOtp) return;
    setErrorMsg('');

    const targetPhone = String(overridePhone || phoneNumber || '').trim();
    const cleanDigits = targetPhone.replace(/\D/g, '');

    if (!cleanDigits || cleanDigits.length < 9) {
      setErrorMsg('กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง (อย่างน้อย 9-10 หลัก)');
      return;
    }

    if (dbCustomersRaw.length === 0) {
      setErrorMsg('ระบบกำลังโหลดข้อมูลสมาชิกล่าสุด กรุณารอสักครู่แล้วลองใหม่อีกครั้งค่ะ');
      return;
    }

    const rawCustomer = dbCustomersRaw.find(c => {
      const p = String(getFuzzyKey(c, "เบอร์โทร") || '').replace(/\D/g, '');
      return p && (p === cleanDigits || (cleanDigits.length >= 9 && p.endsWith(cleanDigits.slice(-9))));
    });
    
    if (!rawCustomer) {
      setErrorMsg('ไม่พบข้อมูลสำหรับเบอร์โทรศัพท์นี้ในระบบสมาชิก หากท่านเป็นลูกค้าใหม่ สามารถกดเมนู "จองคิวรับบริการ" หรือ "AI วิเคราะห์ผิว" ด้านล่างได้เลยค่ะ');
      if (lineProfile?.userId) {
        localStorage.removeItem(`liff_phone_${lineProfile.userId}`);
      }
      return;
    }

    setIsSendingOtp(true);
    const customerPhone = getFuzzyKey(rawCustomer, "เบอร์โทร") || targetPhone;
    setPhoneNumber(customerPhone);

    try {
      // 1. ล้าง reCAPTCHA เก่า (ถ้ามี) เพื่อป้องกัน instance ซ้ำซ้อนหรือค้างใน DOM
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (clearErr) {}
        window.recaptchaVerifier = null;
      }

      // 2. สร้าง RecaptchaVerifier ตัวใหม่บน container ที่อยู่ใน DOM
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved
        },
        'expired-callback': () => {
          if (window.recaptchaVerifier) {
            try { window.recaptchaVerifier.clear(); } catch (e) {}
            window.recaptchaVerifier = null;
          }
        }
      });

      // 3. แปลงเบอร์เป็นรูปแบบสากล E.164 (+66...)
      let formattedPhone = customerPhone.replace(/\D/g, '');
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '+66' + formattedPhone.substring(1);
      } else if (!formattedPhone.startsWith('+')) {
        formattedPhone = '+66' + formattedPhone;
      }

      console.log('Sending OTP to:', formattedPhone);
      const confirmation = await signInWithPhoneNumber(auth, formattedPhone, window.recaptchaVerifier);
      setConfirmationResult(confirmation);
      setAppState('otp');
    } catch (error) {
      console.error("SMS OTP Error:", error);
      if (window.recaptchaVerifier) {
        try { window.recaptchaVerifier.clear(); } catch (e) {}
        window.recaptchaVerifier = null;
      }
      let friendlyError = 'ไม่สามารถส่ง SMS ได้ กรุณาตรวจสอบเบอร์หรือลองใหม่อีกครั้ง';
      if (error.code === 'auth/too-many-requests') {
        friendlyError = 'มีการขอรหัส OTP ถี่เกินไป กรุณารอ 2-3 นาทีแล้วลองใหม่อีกครั้งค่ะ';
      } else if (error.code === 'auth/quota-exceeded') {
        friendlyError = 'โควตา SMS ประจำวันเต็ม กรุณาแจ้งแอดมินคลินิกเพื่อตรวจสอบค่ะ';
      } else if (error.code === 'auth/invalid-phone-number') {
        friendlyError = 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง กรุณาตรวจสอบเบอร์อีกครั้งค่ะ';
      } else if (error.code === 'auth/captcha-check-failed') {
        friendlyError = 'การตรวจสอบความปลอดภัย reCAPTCHA ไม่ผ่าน กรุณากดใหม่อีกครั้งค่ะ';
      } else if (error.code === 'auth/unauthorized-domain') {
        friendlyError = 'โดเมนยังไม่ได้รับอนุญาตในระบบ Firebase Auth กรุณาติดต่อแอดมินค่ะ';
      } else if (error.message) {
        friendlyError = `ไม่สามารถส่ง SMS ได้: ${error.code || error.message}`;
      }
      setErrorMsg(friendlyError);
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleRequireMemberOtp = (phone) => {
    setIsBookingModalOpen(false);
    const clean = String(phone || '').replace(/\D/g, '');
    if (appState === 'dashboard' || isEmbeddedWebMode) {
      setWebPhoneInput(clean || phone || '');
      setWebPhoneError('');
      setWebAuthMode('login');
      setWebOtpStep('phone');
      setShowWebPhoneModal(true);
    } else {
      handleLogin(null, phone);
    }
  };

  const verifyOtp = async (e) => {
    if (e) e.preventDefault();
    if (isVerifyingOtp) return;
    setIsVerifyingOtp(true);
    setErrorMsg('');
    try {
      await confirmationResult.confirm(otpCode);
      const cleanDigits = String(phoneNumber || '').replace(/\D/g, '');
      const rawCustomer = dbCustomersRaw.find(c => {
        const p = String(getFuzzyKey(c, "เบอร์โทร") || '').replace(/\D/g, '');
        return p && (p === cleanDigits || (cleanDigits.length >= 9 && p.endsWith(cleanDigits.slice(-9))));
      });
      
      const cleanPhone = rawCustomer ? (getFuzzyKey(rawCustomer, "เบอร์โทร") || phoneNumber.trim()) : phoneNumber.trim();
      const builtData = buildCustomerData(rawCustomer, cleanPhone, dbHistories, dbCourses, dbOrders);
      setCustomerData({
        ...builtData,
        lineDisplayName: lineProfile?.displayName,
        lineProfilePic:
          [
            rawCustomer?.imageUrl,
            rawCustomer?.photoUrl,
            lineProfile?.pictureUrl,
            rawCustomer?.linePhotoUrl,
            rawCustomer?.googlePhotoUrl,
            rawCustomer?.applePhotoUrl,
          ].find((u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com')) || lineProfile?.pictureUrl
      });
      
      if (lineProfile?.userId) {
          localStorage.setItem(`liff_phone_${lineProfile.userId}`, cleanPhone);
          if (rawCustomer && rawCustomer.id) {
            try {
                const customerRef = doc(getAppCollection('customers'), rawCustomer.id);
                const realLinePic = (lineProfile?.pictureUrl && String(lineProfile.pictureUrl).startsWith('http') && !String(lineProfile.pictureUrl).includes('dicebear.com'))
                    ? lineProfile.pictureUrl
                    : '';
                const linePatch = { lineUid: lineProfile.userId, phoneVerified: true };
                if (realLinePic) linePatch.linePhotoUrl = realLinePic;
                if (lineProfile?.displayName) linePatch.lineDisplayName = lineProfile.displayName;
                await updateDoc(customerRef, linePatch);
            } catch (e) {
                console.error("Failed to link LINE UID", e);
            }
          }
      }
      
      setAppState('dashboard');
      const deepLink = getLiffDeepLinkParams();
      if (deepLink.isBooking || bookingForm.date || bookingForm.time || bookingForm.serviceName || bookingForm.guestPhone) {
          setActiveNav('booking');
          setIsBookingModalOpen(true);
      } else if (deepLink.isOrders) {
          setActiveNav('orders');
          if (deepLink.paymentSuccess) {
              showToast('ชำระเงินสำเร็จแล้ว ขอบคุณที่ใช้บริการค่ะ! ✨');
          }
      } else {
          setActiveNav(deepLink.targetNav || 'home');
      }
      if (deepLink.isMemberCard) {
          setIsMemberCardModalOpen(true);
      }
      if (deepLink.isSkinCheck) {
          setShowSkinCheck(true);
      }
    } catch (error) {
      console.error("OTP Error:", error);
      setErrorMsg(error.code === 'auth/invalid-verification-code' 
        ? 'รหัส OTP ไม่ถูกต้อง กรุณาตรวจสอบและกรอกใหม่อีกครั้งค่ะ' 
        : error.code === 'auth/code-expired'
          ? 'รหัส OTP หมดอายุแล้ว กรุณากดย้อนกลับเพื่อขอรหัสใหม่ค่ะ'
          : `ยืนยันไม่สำเร็จ: ${error.code || 'รหัส OTP ไม่ถูกต้อง กรุณาลองใหม่'}`);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // 4. Update customerData in real-time if database changes
  useEffect(() => {
    let unsubBookings = () => {};
    if (appState === 'dashboard' && phoneNumber) {
      const cleanPhone = phoneNumber.trim();
      const rawCustomer = dbCustomersRaw.find(c => getFuzzyKey(c, "เบอร์โทร") === cleanPhone);
      if (rawCustomer) {
        const builtData = buildCustomerData(rawCustomer, cleanPhone, dbHistories, dbCourses, dbOrders);
        setCustomerData(prev => ({
          ...builtData,
          lineDisplayName: prev?.lineDisplayName || lineProfile?.displayName,
          lineProfilePic: prev?.lineProfilePic || lineProfile?.pictureUrl
        }));
      }

      unsubBookings = onSnapshot(query(getAppCollection('bookings'), where("cleanPhone", "==", cleanPhone)), (snapshot) => {
         setDbBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      }, (err) => console.error("Booking fetch error:", err));
    }
    return () => unsubBookings();
  }, [appState, phoneNumber, dbCustomersRaw, dbHistories, dbCourses, dbOrders, lineProfile]);

  // 🌟 BOOKING HANDLERS 🌟
  const timeSlots = ['11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'];
  const timeToMins = (t) => {
    const [h, m] = String(t || '0:0').split(':').map(Number);
    return h * 60 + m;
  };
  const getLocalDateString = (d) => {
    const tzOffset = (new Date()).getTimezoneOffset() * 60000;
    return (new Date(d - tzOffset)).toISOString().split('T')[0];
  };
  const formatShortDate = (dateObj) => {
    const d = new Date(dateObj);
    const dayName = d.toLocaleDateString('th-TH', { weekday: 'short' });
    const monthName = d.toLocaleDateString('th-TH', { month: 'short' });
    const dateNum = d.getDate();
    return { dayName, dateNum, monthName, fullValue: getLocalDateString(d) };
  };

  const bookingDateList = Array.from({length: 14}, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const bookedTimeRanges = allFutureBookings
    .filter(b => b.date === bookingForm.date && b.branch === bookingForm.branch && b.status !== 'ยกเลิก' && b.status !== 'ยกเลิกโดยลูกค้า' && b.status !== 'ยกเลิกฉุกเฉิน' && b.status !== 'ไม่มาตามนัด')
    .map(b => {
        const start = timeToMins(b.time);
        const dur = Number(b.duration || calculateBookingDuration(b.courseName || b.serviceName || b.service || '', b.guestsCount || 1, bookingConfig) || 60);
        return { start, end: start + dur };
    });

  const handleBookingSubmit = async (e) => {
    e?.preventDefault();
    if (!bookingForm.date || !bookingForm.time || (!bookingCourse && !bookingForm.serviceName)) {
        setBookingError('กรุณาเลือกวันที่ เวลา และบริการ');
        return;
    }

    // 🔒 0. ตรวจสอบว่าวันที่เลือกเป็นวันหยุดร้านหรือไม่
    const isHoliday = storeHolidays.some(h => {
        const matchesDate = h.date === bookingForm.date || h.id === bookingForm.date || String(h.id || '').startsWith(bookingForm.date);
        if (!matchesDate) return false;
        const hBranches = Array.isArray(h.branches) ? h.branches : (h.branch ? [h.branch] : ['all']);
        if (hBranches.includes('all') || !bookingForm.branch) return true;
        const cleanTarget = String(bookingForm.branch).replace(/^สาขา/, '').trim();
        return hBranches.some(b => String(b).replace(/^สาขา/, '').trim() === cleanTarget || b === 'all');
    });
    if (isHoliday) {
        setBookingError(`สาขา ${bookingForm.branch || 'ที่เลือก'} ปิดทำการในวันที่เลือก (วันหยุดร้าน) กรุณาเลือกวันอื่นค่ะ`);
        return;
    }

    const isGuestUser = !customerData || Boolean(customerData?.isGuest);
    const verifiedCustomerPhone = String(
        (!isGuestUser && customerData?.phoneVerified !== false
            ? (customerData?.cleanPhone || customerData?.phone || getFuzzyKey(customerData, 'เบอร์โทร') || '')
            : '')
    ).replace(/\D/g, '');
    const hasVerifiedPhone = verifiedCustomerPhone.length >= 9;
    const rawPhone = hasVerifiedPhone ? verifiedCustomerPhone : bookingForm.guestPhone;
    const cleanPhone = String(rawPhone || '').replace(/\D/g, '');

    // 🔒 0.5. บังคับลงทะเบียนก่อนจองคิว หากเปิดโหมด requireRegistrationBeforeBooking
    if (isGuestUser && bookingConfig?.requireRegistrationBeforeBooking) {
        setBookingError('กรุณาลงทะเบียนประวัติลูกค้าก่อนทำการจองคิวค่ะ');
        return;
    }

    if (!cleanPhone || cleanPhone.length < 9) {
        setBookingError('กรุณาระบุเบอร์โทรศัพท์ติดต่อที่ถูกต้อง (อย่างน้อย 9-10 หลัก)');
        return;
    }

    const resolvedCustomerName = (!isGuestUser && (getFuzzyKey(customerData, "ชื่อ") || customerData?.name))
        ? (getFuzzyKey(customerData, "ชื่อ") || customerData?.name)
        : String(bookingForm.guestName || '').trim();

    // 🔒 1. บังคับยืนยันตัวตนสมาชิก หากเบอร์มีอยู่ในระบบแล้ว (ป้องกันการจองซ้ำซ้อน / สวมสิทธิ์)
    if (!hasVerifiedPhone) {
        const matchedMember = dbCustomersRaw.find(c => {
            const p = String(getFuzzyKey(c, "เบอร์โทร") || '').replace(/\D/g, '');
            return p && (p === cleanPhone || (cleanPhone.length >= 9 && p.endsWith(cleanPhone.slice(-9))));
        });

        if (matchedMember) {
            setBookingError(`เบอร์โทรศัพท์ ${cleanPhone} ลงทะเบียนเป็นสมาชิกในระบบแล้ว (${getFuzzyKey(matchedMember, "ชื่อ") || 'สมาชิก'}) กรุณายืนยันตัวตนผ่าน OTP เพื่อเข้าสู่ระบบและใช้สิทธิ์คอร์สของคุณ ป้องกันการจองซ้ำซ้อน`);
            return;
        }

        if (!resolvedCustomerName) {
            setBookingError('กรุณาระบุชื่อผู้จอง');
            return;
        }
    }

    const courseName = bookingCourse ? getFuzzyKey(bookingCourse, "ชื่อคอส") : bookingForm.serviceName;
    const guestsCount = Math.min(3, Math.max(1, Number(bookingForm.guestsCount || 1)));
    const calculatedDuration = calculateBookingDuration(courseName, guestsCount, bookingConfig);

    // 🔒 2. ตรวจสอบการจองซ้ำซ้อน (Duplicate Booking Check)
    const duplicateBooking = allFutureBookings.find(b => {
        const bPhone = String(b.cleanPhone || b.customerPhone || b.phone || '').replace(/\D/g, '');
        const isSamePhone = bPhone && (bPhone === cleanPhone || (cleanPhone.length >= 9 && bPhone.endsWith(cleanPhone.slice(-9))));
        const isNotCancelled = !['ยกเลิก', 'ยกเลิกโดยลูกค้า', 'ยกเลิกฉุกเฉิน', 'ไม่มาตามนัด'].includes(b.status);
        if (!isSamePhone || !isNotCancelled) return false;

        if (b.date === bookingForm.date) {
            const slotStart = timeToMins(bookingForm.time);
            const slotEnd = slotStart + calculatedDuration;
            const bStart = timeToMins(b.time);
            const bDur = Number(b.duration || 60);
            const bEnd = bStart + bDur;

            return Math.max(slotStart, bStart) < Math.min(slotEnd, bEnd);
        }
        return false;
    });

    const allowMultiple = bookingConfig?.allowCustomerMultipleBookings !== false;
    if (duplicateBooking && !allowMultiple) {
        setBookingError(`พบการจองซ้ำซ้อน: คุณมีนัดหมายวันที่ ${duplicateBooking.date} เวลา ${duplicateBooking.time} น. อยู่แล้ว (${duplicateBooking.serviceName || duplicateBooking.courseName} - รหัสคิว: ${duplicateBooking.ticketNo}) กรุณาเลือกวันหรือเวลาอื่น`);
        return;
    }

    setBookingError('');
    setIsSubmittingBooking(true);
    try {
        const ticketNo = `BK${Date.now().toString().slice(-6)}${Math.floor(Math.random()*10)}`;
        const userLineUid = lineProfile?.userId || customerData?.lineUid || null;

        const bookingData = {
            ticketNo,
            cleanPhone,
            customerPhone: cleanPhone,
            phone: cleanPhone,
            customerName: resolvedCustomerName,
            lineUid: userLineUid,
            isGuest: isGuestUser,
            isAdditionalBooking: Boolean(duplicateBooking),
            relatedTicketNo: duplicateBooking ? duplicateBooking.ticketNo : null,
            branch: bookingForm.branch,
            date: bookingForm.date,
            time: bookingForm.time,
            guestsCount,
            pax: guestsCount,
            duration: calculatedDuration,
            serviceName: courseName,
            courseName: courseName,
            courseId: bookingCourse ? bookingCourse.id : null,
            courseRef: bookingCourse ? getFuzzyKey(bookingCourse, "เลขที่ใบคอส") : null,
            status: 'ยืนยันแล้ว',
            createdAt: new Date().toISOString()
        };
        
        const docRef = await addDoc(getAppCollection('bookings'), bookingData);
        const savedTicket = { id: docRef.id, ...bookingData };
        setGeneratedTicket(savedTicket);
        setBookingStep(2);
        showToast(duplicateBooking ? 'จองคิวเพิ่มสำเร็จ ได้รับการยืนยันทันที!' : 'จองคิวสำเร็จ ได้รับการยืนยันทันที!');
        speakCustomerBookingConfirmation(savedTicket, 'new').catch(() => {});

        // 🔔 ส่งข้อความเตือน E-Ticket เข้า LINE ผู้จองทันที
        if (userLineUid) {
            sendBookingLineNotification(savedTicket, 'ยืนยันแล้ว', userLineUid)
                .catch(err => console.warn('Failed to send LINE booking confirmation:', err));
        }
    } catch (err) {
        setBookingError('เกิดข้อผิดพลาด กรุณาลองใหม่');
    } finally {
        setIsSubmittingBooking(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
      e?.preventDefault();
      if (!bookingForm.date || !bookingForm.time) {
          setBookingError('กรุณาเลือกวันที่ และเวลาใหม่');
          return;
      }

      // 🔒 ตรวจสอบว่าวันที่เลือกเป็นวันหยุดร้านหรือไม่
      const isHoliday = storeHolidays.some(h => {
          const matchesDate = h.date === bookingForm.date || h.id === bookingForm.date || String(h.id || '').startsWith(bookingForm.date);
          if (!matchesDate) return false;
          const hBranches = Array.isArray(h.branches) ? h.branches : (h.branch ? [h.branch] : ['all']);
          if (hBranches.includes('all') || !bookingForm.branch) return true;
          const cleanTarget = String(bookingForm.branch).replace(/^สาขา/, '').trim();
          return hBranches.some(b => String(b).replace(/^สาขา/, '').trim() === cleanTarget || b === 'all');
      });
      if (isHoliday) {
          setBookingError(`สาขา ${bookingForm.branch || 'ที่เลือก'} ปิดทำการในวันที่เลือก (วันหยุดร้าน) กรุณาเลือกวันอื่นค่ะ`);
          return;
      }
      setBookingError('');
      setIsSubmittingBooking(true);
      try {
          const bookingRef = doc(getAppCollection('bookings'), generatedTicket.id);
          const gCount = Math.min(3, Math.max(1, Number(bookingForm.guestsCount || generatedTicket.guestsCount || 1)));
          await updateDoc(bookingRef, {
              date: bookingForm.date,
              time: bookingForm.time,
              guestsCount: gCount,
              pax: gCount,
              status: 'ยืนยันแล้ว'
          });
          const updatedTicket = { ...generatedTicket, date: bookingForm.date, time: bookingForm.time, guestsCount: gCount, pax: gCount, status: 'ยืนยันแล้ว' };
          setGeneratedTicket(updatedTicket);
          setBookingStep(2);
          showToast('เลื่อนคิวสำเร็จแล้ว!');
          speakCustomerBookingConfirmation(updatedTicket, 'reschedule').catch(() => {});

          // 🔔 ส่งแจ้งเตือนการเลื่อนวันเวลานัดเข้า LINE
          const userLineUid = lineProfile?.userId || customerData?.lineUid || generatedTicket?.lineUid;
          if (userLineUid) {
              sendBookingLineNotification(updatedTicket, 'ยืนยันแล้ว', userLineUid)
                  .catch(err => console.warn('Failed to send LINE reschedule notice:', err));
          }
      } catch (err) {
          setBookingError('เกิดข้อผิดพลาด กรุณาลองใหม่');
      } finally {
          setIsSubmittingBooking(false);
      }
  };

  const handleCancelBooking = async () => {
      setIsActionLoading(true);
      try {
          const bookingRef = doc(getAppCollection('bookings'), generatedTicket.id);
          await updateDoc(bookingRef, {
              status: 'ยกเลิกโดยลูกค้า',
              cancelReason: 'ลูกค้ายกเลิกผ่านแอป',
              canceledAt: new Date().toISOString()
          });
          const updatedTicket = { ...generatedTicket, status: 'ยกเลิกโดยลูกค้า', cancelReason: 'ลูกค้ายกเลิกผ่านแอป' };
          setGeneratedTicket(updatedTicket);
          setShowCancelConfirm(false);
          showToast('ยกเลิกคิวแล้ว');

          // 🔔 ส่งแจ้งเตือนการยกเลิกเข้า LINE
          const userLineUid = lineProfile?.userId || customerData?.lineUid || generatedTicket?.lineUid;
          if (userLineUid) {
              sendBookingLineNotification(updatedTicket, 'ยกเลิกโดยลูกค้า', userLineUid, 'ลูกค้ายกเลิกผ่านแอป')
                  .catch(err => console.warn('Failed to send LINE cancel notice:', err));
          }
      } catch (err) {
          showToast('เกิดข้อผิดพลาดในการยกเลิก', 'error');
      } finally {
          setIsActionLoading(false);
      }
  };

  const openReschedule = () => {
      setBookingForm({ ...bookingForm, date: generatedTicket.date, time: generatedTicket.time, guestsCount: generatedTicket.guestsCount || 1 });
      setBookingStep(3);
  };

  const openBookingModal = (course = null) => {
      setBookingCourse(course);
      const todayString = getLocalDateString(Date.now());
      setBookingForm({ ...bookingForm, serviceName: course ? getFuzzyKey(course, "ชื่อคอส") : '', date: todayString, time: '', guestsCount: 1 });
      setBookingStep(1);
      setBookingError('');
      setIsBookingModalOpen(true);
  };


  // --- SCREEN 1: INSTANT BOOKING SHELL (เปิดหน้าจองคิวทันทีระหว่างเชื่อมต่อฐานข้อมูล ลดการรอคอย) ---
  if (appState === 'loading' || appState === 'auto_login') {
    return (
      <div className="bg-gray-50 min-h-screen flex justify-center font-sans">
        <div className="w-full max-w-md bg-gray-50 min-h-screen shadow-2xl flex flex-col relative overflow-hidden">
          {/* แถบสถานะกำลังซิงค์ข้อมูลด้านบน (ไม่บล็อกการใช้งาน) */}
          <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 text-white px-4 py-2.5 flex items-center justify-between gap-2 shadow-sm shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Loader2 size={14} className="animate-spin text-teal-100 shrink-0" />
              <span className="text-[11px] font-bold truncate">กำลังเชื่อมต่อข้อมูลสมาชิก... (เริ่มดูคิว/จองได้ทันที)</span>
            </div>
            <span className="text-[10px] font-black bg-white/20 px-2 py-0.5 rounded-full shrink-0">IrisCare</span>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5 pb-12">
            <Booking
              openBookingModal={openBookingModal}
              myBookings={[]}
              setGeneratedTicket={setGeneratedTicket}
              setBookingStep={setBookingStep}
              setBookingCourse={setBookingCourse}
              setIsBookingModalOpen={setIsBookingModalOpen}
              setShowCancelConfirm={setShowCancelConfirm}
              setBookingError={setBookingError}
              activeCourses={[]}
              customerData={null}
              handleCollectCoupon={handleCollectCoupon}
              MOCK_COUPONS={systemCoupons}
              onOpenLocation={() => setIsLocationModalOpen(true)}
              onNavigateToCategory={() => openBookingModal()}
            />
          </div>

          <BookingModal
            isBookingModalOpen={isBookingModalOpen}
            closeBookingModal={() => setIsBookingModalOpen(false)}
            bookingStep={bookingStep}
            bookingCourse={bookingCourse}
            bookingForm={bookingForm}
            customerData={customerData}
            setBookingForm={setBookingForm}
            handleBookingSubmit={handleBookingSubmit}
            handleRescheduleSubmit={handleRescheduleSubmit}
            bookingError={bookingError}
            availableBranches={getAvailableBranches()}
            bookingDateList={bookingDateList}
            formatShortDate={formatShortDate}
            getLocalDateString={getLocalDateString}
            storeHolidays={storeHolidays}
            timeSlots={timeSlots}
            bookedTimeRanges={bookedTimeRanges}
            timeToMins={timeToMins}
            isSubmittingBooking={isSubmittingBooking}
            generatedTicket={generatedTicket}
            setGeneratedTicket={setGeneratedTicket}
            setBookingStep={setBookingStep}
            setBookingCourse={setBookingCourse}
            setIsBookingModalOpen={setIsBookingModalOpen}
            setShowCancelConfirm={setShowCancelConfirm}
            setBookingError={setBookingError}
            showCancelConfirm={showCancelConfirm}
            isActionLoading={isActionLoading}
            handleCancelBooking={handleCancelBooking}
            openReschedule={openReschedule}
            bookingConfig={bookingConfig}
            dbCustomersRaw={dbCustomersRaw}
            allFutureBookings={allFutureBookings}
            onRequireMemberOtp={handleRequireMemberOtp}
            onOpenPhoneVerify={() => {
              setIsBookingModalOpen(false);
              setWebPhoneError('');
              setWebAuthMode('login');
              setWebOtpStep('phone');
              setShowWebPhoneModal(true);
            }}
            onOpenLocation={() => setIsLocationModalOpen(true)}
            onOpenRegistration={() => setIsVipRegistrationOpen(true)}
            onOpenLogin={() => { setIsBookingModalOpen(false); setAppState('login'); }}
          />
        </div>
      </div>
    );
  }

  // --- SCREEN 2: LOGIN (ผูกเบอร์โทรกับบัญชี LINE) ---
  if (appState === 'login') {
    return (
      <div className="bg-gray-50 min-h-screen flex justify-center font-sans relative overflow-hidden">
        <div className="w-full max-w-md bg-white min-h-screen shadow-2xl flex flex-col relative z-10">
          <div className="h-64 bg-gradient-to-br from-teal-500 via-emerald-500 to-teal-700 relative overflow-hidden rounded-b-[48px] shadow-lg">
             <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
             <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-white pt-8">
                <Sparkles size={36} className="mb-2 opacity-90"/>
                <h1 className="text-2xl font-black tracking-widest uppercase">IrisCare</h1>
                <p className="text-sm opacity-80 tracking-wide mt-1">ยินดีต้อนรับสู่ระบบสมาชิก</p>
             </div>
          </div>
          
          <div className="flex-1 px-8 pt-8 pb-12 flex flex-col items-center -mt-10 z-20">
            
            {/* แสดงรูปโปรไฟล์และชื่อจาก LINE LIFF */}
            <div className="w-24 h-24 rounded-[32px] bg-white p-1.5 shadow-xl mb-3 relative">
              <img src={lineProfile?.pictureUrl} alt="LINE Profile" className="w-full h-full rounded-[24px] object-cover" />
              <div className="absolute -bottom-2 -right-2 bg-green-500 border-[3px] border-white text-white p-1 rounded-full shadow-sm">
                 <CheckCircle size={16} />
              </div>
            </div>
            <h2 className="text-base font-black text-gray-800 mb-4 flex items-center">
              <span className="text-green-500 mr-2 text-xl">•</span> {lineProfile?.displayName}
            </h2>

            {/* 📢 แถบประกาศระบบ: แจ้งเปิดใช้งานเฉพาะจองคิวและวิเคราะห์ผิว */}
            <div className="w-full bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 border border-amber-200/90 rounded-2xl p-3.5 mb-5 shadow-xs relative overflow-hidden animate-in fade-in">
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                  <Sparkles size={15} />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-1.5 flex-wrap mb-1">
                    <span className="text-[11px] font-black text-amber-900">
                      📢 แจ้งสถานะการให้บริการ
                    </span>
                    <span className="text-[8px] font-black bg-emerald-500 text-white px-1.5 py-0.2 rounded-md">
                      เปิดให้บริการแล้ว
                    </span>
                  </div>
                  <p className="text-[10.5px] text-amber-950 font-medium leading-relaxed">
                    ✨ <strong>สำหรับลูกค้าที่มีคอร์สทรีทเม้นท์</strong>: กรุณายืนยันเบอร์โทรศัพท์เพื่อเชื่อมต่อและตรวจสอบคอร์สคงเหลือ, ประวัติบริการ และสิทธิประโยชน์สมาชิกของคุณได้ทันทีค่ะ
                  </p>
                  <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setShowCoursePromptModal(true)}
                      className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-[9.5px] font-black px-2.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <HeartPulse size={11} />
                      <span>สิทธิประโยชน์คอร์สทรีทเม้นท์</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsBookingModalOpen(true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9.5px] font-black px-2.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <CalendarDays size={11} />
                      <span>จองคิวทันที</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSkinCheck(true)}
                      className="bg-purple-600 hover:bg-purple-700 text-white text-[9.5px] font-black px-2.5 py-1.5 rounded-lg shadow-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <Sparkles size={11} />
                      <span>สแกนผิว AI</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <p className="text-xs text-gray-500 text-center mb-6 leading-relaxed px-2">
              กรุณายืนยันเบอร์โทรศัพท์ที่ใช้สมัครบริการ<br/>เพื่อเข้าถึงข้อมูลคอร์สและยอดสะสมของคุณ
            </p>

            {errorMsg && (
              <div className="w-full bg-red-50 border border-red-100 text-red-600 text-xs font-bold p-3 rounded-2xl mb-6 flex items-start shadow-sm animate-in fade-in">
                 <AlertCircle size={16} className="mr-2 shrink-0 mt-0.5" />
                 <p>{errorMsg}</p>
              </div>
            )}

            <form onSubmit={handleLogin} className="w-full space-y-5">
              <div className="relative">
                <Phone size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-teal-600" />
                <input 
                  ref={phoneInputRef}
                  type="tel" 
                  placeholder="กรอกเบอร์โทรศัพท์ (เช่น 0812345678)"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-[20px] focus:outline-none focus:ring-4 focus:ring-teal-500/20 focus:bg-white focus:border-teal-500 text-base transition-all font-mono font-bold text-gray-800 tracking-wider shadow-inner"
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={isSendingOtp}
                className={`w-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black text-base py-4 rounded-[20px] hover:opacity-90 shadow-lg shadow-teal-500/30 flex items-center justify-center space-x-2 transition-all ${
                  isSendingOtp ? 'opacity-60 cursor-not-allowed' : 'active:scale-95'
                }`}
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>กำลังส่งรหัส OTP...</span>
                  </>
                ) : (
                  <>
                    <span>รับรหัสผ่านทาง SMS (OTP)</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
            <div id="recaptcha-container"></div>

            <div className="w-full mt-8">
              <div className="flex items-center justify-between mb-4 px-2">
                <span className="text-sm font-black text-gray-800">บริการสำหรับคุณ</span>
                <div className="flex items-center space-x-1.5 bg-white border border-gray-200 py-1.5 px-3 rounded-full shadow-sm">
                  <MapPin size={12} className="text-teal-600" />
                  <select 
                    value={bookingForm.branch} 
                    onChange={(e) => {
                      setBookingForm({...bookingForm, branch: e.target.value});
                      localStorage.setItem('defaultBranch', e.target.value);
                    }}
                    className="text-[10px] font-bold text-gray-600 bg-transparent outline-none focus:outline-none appearance-none cursor-pointer"
                  >
                    {dbBranches.length > 0 ? (
                        dbBranches.map(b => (
                            <option key={b.id} value={b.name}>{b.name}</option>
                        ))
                    ) : (
                        <option value="สาขาเฉวง">สาขาเฉวง</option>
                    )}
                  </select>
                  <ChevronRight size={12} className="text-gray-400" />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <button onClick={() => setIsVipRegistrationOpen(true)} className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center active:scale-95 transition-all group hover:border-amber-300 relative">
                   <div className="w-10 h-10 rounded-full bg-amber-50 text-amber-500 flex items-center justify-center mb-2 group-hover:bg-amber-500 group-hover:text-white transition-colors">
                     <UserPlus size={20} />
                   </div>
                   <span className="text-[10px] font-bold text-gray-700">ลงทะเบียน</span>
                </button>

                <button onClick={() => setIsBookingModalOpen(true)} className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center active:scale-95 transition-all group hover:border-teal-300 relative">
                   <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mb-2 group-hover:bg-teal-500 group-hover:text-white transition-colors">
                     <CalendarPlus size={20} />
                   </div>
                   <span className="text-[10px] font-bold text-gray-700">จองคิว</span>
                </button>

                <button onClick={() => setShowSkinCheck(true)} className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center active:scale-95 transition-all group hover:border-pink-300 relative">
                   <div className="w-10 h-10 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center mb-2 group-hover:bg-pink-500 group-hover:text-white transition-colors">
                     <Sparkles size={20} />
                   </div>
                   <span className="text-[10px] font-bold text-gray-700 leading-tight">AI วิเคราะห์ผิว</span>
                </button>

                <button onClick={() => setIsHelpCenterOpen(true)} className="bg-white p-2 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center active:scale-95 transition-all group hover:border-blue-300 relative">
                   <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-2 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                     <HelpCircle size={20} />
                   </div>
                   <span className="text-[10px] font-bold text-gray-700">ช่วยเหลือ</span>
                </button>
              </div>

              {/* 🔮 ปุ่มทดลองเปิดไพ่ยิปซีฟรีสำหรับแขกที่ยังไม่ล็อกอิน */}
              <button
                type="button"
                onClick={() => setShowTarotModal(true)}
                className="w-full mt-3 bg-gradient-to-r from-[#090e2c] via-[#172363] to-[#090e2c] border border-amber-400/50 rounded-2xl p-3.5 text-left flex items-center justify-between gap-3 shadow-lg active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-xl shrink-0">
                    🔮
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-amber-200 flex items-center gap-1.5">
                      <span>ลองเปิดไพ่ยิปซีเสริมออร่าฟรี!</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-400 text-[#090e2c] font-black">FREE</span>
                    </div>
                    <p className="text-[10px] text-indigo-200/85 truncate mt-0.5">
                      เช็กดวงประจำวัน + ออร่าความงามด้วย AI (ไม่ต้องล็อกอิน)
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-amber-300 shrink-0" />
              </button>
            </div>
          </div>
        </div>
        <TarotReadingModal
          isOpen={showTarotModal}
          onClose={() => setShowTarotModal(false)}
          customerData={null}
          showToast={showToast}
          onOpenRegister={() => setIsVipRegistrationOpen(true)}
        />
        <VipRegistrationModal 
           isOpen={isVipRegistrationOpen} 
           onClose={() => setIsVipRegistrationOpen(false)} 
           customerData={null}
           showToast={showToast}
           dbCustomersRaw={dbCustomersRaw}
        />

        <BookingModal
            isBookingModalOpen={isBookingModalOpen}
            closeBookingModal={() => setIsBookingModalOpen(false)}
            bookingStep={bookingStep}
            bookingCourse={bookingCourse}
            bookingForm={bookingForm}
            customerData={customerData}
            setBookingForm={setBookingForm}
            handleBookingSubmit={handleBookingSubmit}
            handleRescheduleSubmit={handleRescheduleSubmit}
            bookingError={bookingError}
            availableBranches={getAvailableBranches()}
            bookingDateList={bookingDateList}
            formatShortDate={formatShortDate}
            getLocalDateString={getLocalDateString}
            storeHolidays={storeHolidays}
            timeSlots={timeSlots}
            bookedTimeRanges={bookedTimeRanges}
            timeToMins={timeToMins}
            isSubmittingBooking={isSubmittingBooking}
            generatedTicket={generatedTicket}
            setGeneratedTicket={setGeneratedTicket}
            setBookingStep={setBookingStep}
            setBookingCourse={setBookingCourse}
            setIsBookingModalOpen={setIsBookingModalOpen}
            setShowCancelConfirm={setShowCancelConfirm}
            setBookingError={setBookingError}
            showCancelConfirm={showCancelConfirm}
            isActionLoading={isActionLoading}
            handleCancelBooking={handleCancelBooking}
            openReschedule={openReschedule}
            bookingConfig={bookingConfig}
            dbCustomersRaw={dbCustomersRaw}
            allFutureBookings={allFutureBookings}
            onRequireMemberOtp={handleRequireMemberOtp}
            onOpenPhoneVerify={() => {
              setIsBookingModalOpen(false);
              setWebPhoneError('');
              setWebAuthMode('login');
              setWebOtpStep('phone');
              setShowWebPhoneModal(true);
            }}
            onOpenLocation={() => setIsLocationModalOpen(true)}
            onOpenRegistration={() => setIsVipRegistrationOpen(true)}
            onOpenLogin={() => { setIsBookingModalOpen(false); setAppState('login'); }}
        />

        {/* --- REVIEW & ARTICLE MODAL --- */}
        <ShopLocationModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          onOpenWriteReview={() => setIsWriteReviewModalOpen(true)}
        />

        <WriteReviewModal
          isOpen={isWriteReviewModalOpen}
          onClose={() => setIsWriteReviewModalOpen(false)}
          customerData={customerData}
          getAppCollection={getAppCollection}
          showToast={showToast}
        />

        <FirstRunPermissionsModal
          isOpen={isFirstRunPermsOpen && !showSplashLoader && !showOnboardingBoard && !showAppTour}
          onClose={() => setIsFirstRunPermsOpen(false)}
          onEnablePush={enablePushNotifications}
          pushPermission={pushStatus}
          showToast={showToast}
        />

        {showSplashLoader && <IrisSplashLoader onFinish={handleSplashFinish} />}
        <IrisOnboardingModal
          isOpen={showOnboardingBoard}
          onClose={handleCloseOnboarding}
          onStartTour={handleStartAppTour}
        />
        <IrisAppTour
          isOpen={showAppTour}
          onClose={() => setShowAppTour(false)}
          onNavigateTab={(tab) => setActiveNav(tab)}
        />

        <ReviewArticleModal
          isOpen={reviewArticleModal.open}
          onClose={() => setReviewArticleModal((prev) => ({ ...prev, open: false }))}
          initialSelectedItem={reviewArticleModal.selectedItem}
          initialBrowseTab={reviewArticleModal.browseTab}
          dbReviews={dbCustomerReviews}
          dbArticles={dbArticles}
          onGoToShop={(targetShopTab) => {
            setShopTab(targetShopTab || 'courses');
            setActiveNav('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        {/* --- 🌟 SKIN AI MODALS (LOGIN SCREEN) 🌟 --- */}
        <SkinCheckModal
          isOpen={showSkinCheck}
          onClose={() => setShowSkinCheck(false)}
          app={app}
          shopItems={dbProducts.filter(p => p.id).map(p => ({ id: p.id, name: String(getFuzzyKey(p, ["ชื่อสินค้า", "ชื่อ", "name"]) || ''), price: parseNumber(getFuzzyKey(p, ["ราคาขายเต็ม", "ราคา", "col_6"])), type: 'product', image: getFuzzyKey(p, ["รูปภาพ", "รูป", "image", "img"]) }))}
          historyEnabled={featureFlags.skinProgress !== false}
          moleEnabled={featureFlags.moleScan !== false}
          onScanComplete={handleScanComplete}
          onOpenHistory={() => setShowSkinProgress(true)}
          onOpenSurvey={() => setShowSurvey(true)}
          onBookService={() => { setShowSkinCheck(false); setIsBookingModalOpen(true); }}
          onAddToCart={(item) => { handleAddToCart({ ...item, price: Number(item.price || 0) }); showToast(`เพิ่ม "${item.name}" ลงตะกร้าแล้ว`); }}
          onGoToShop={() => { setShowSkinCheck(false); showToast('กรุณาเข้าสู่ระบบก่อนเข้าชมร้านค้าค่ะ'); }}
        />
        <SkinProgressModal
          isOpen={showSkinProgress}
          onClose={() => setShowSkinProgress(false)}
          phone={customerData?.cleanPhone || phoneNumber.trim()}
          getAppCollection={getAppCollection}
        />
        <AIFeedbackModal
          isOpen={showSurvey}
          onClose={() => setShowSurvey(false)}
          customerData={customerData}
          getAppCollection={getAppCollection}
          getAppDoc={getAppDoc}
          showToast={showToast}
        />
        <PromotionModal
           isOpen={isPromotionModalOpen}
           onClose={() => setIsPromotionModalOpen(false)}
        />
        <HelpCenterModal
          isOpen={isHelpCenterOpen}
          onClose={() => setIsHelpCenterOpen(false)}
        />
        {/* 🌟 POPUP: แนะนำลูกค้าที่เคยซื้อคอร์สทรีทเม้นท์ให้ลงทะเบียน/เชื่อมต่อระบบ 🌟 */}
        {showCoursePromptModal && (
          <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-[32px] p-6 w-full max-w-sm shadow-2xl relative overflow-hidden flex flex-col items-center text-center animate-in zoom-in-95 duration-200 border border-slate-100">
              {/* Close Button */}
              <button 
                type="button"
                onClick={() => setShowCoursePromptModal(false)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-400 hover:text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>

              {/* Decorative top icon */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 text-white flex items-center justify-center shadow-lg shadow-pink-500/25 mb-3 shrink-0">
                <HeartPulse size={36} className="stroke-[2.2]" />
              </div>

              <div className="inline-flex items-center gap-1 bg-pink-50 border border-pink-200 text-pink-700 text-[10px] font-black px-2.5 py-0.5 rounded-full mb-2">
                <Sparkles size={11} className="fill-pink-500 text-pink-500" />
                <span>สิทธิประโยชน์ลูกค้าคลินิก</span>
              </div>

              <h3 className="text-lg font-black text-slate-800 leading-tight mb-2">
                เคยซื้อคอร์สทรีทเม้นท์<br/>กับทางคลินิกไว้แล้วหรือยังคะ?
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed mb-4 px-1 font-medium">
                เพียงยืนยันเบอร์โทรศัพท์ที่เคยแจ้งไว้กับทางสาขา ระบบจะ <strong className="text-pink-600 font-bold">ดึงข้อมูลคอร์สคงเหลือและสิทธิพิเศษ</strong> ของคุณมาแสดงให้อัตโนมัติทันทีค่ะ ✨
              </p>

              {/* 3 Key Benefits */}
              <div className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-3 mb-5 text-left space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 text-xs font-black mt-0.5">
                    ✓
                  </div>
                  <div className="text-[11px] leading-tight text-slate-700">
                    <strong className="text-slate-900 block font-bold">เช็กจำนวนครั้งคอร์สคงเหลือ</strong>
                    ดูจำนวนครั้ง วันหมดอายุ และประวัติบริการ 24 ชม.
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 text-xs font-black mt-0.5">
                    ✓
                  </div>
                  <div className="text-[11px] leading-tight text-slate-700">
                    <strong className="text-slate-900 block font-bold">สแกน QR ใช้งานที่หน้าร้าน</strong>
                    ไม่ต้องพกบัตรคอร์ส เพียงเปิด QR Code ให้สาขาสแกนได้ทันที
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 text-xs font-black mt-0.5">
                    ✓
                  </div>
                  <div className="text-[11px] leading-tight text-slate-700">
                    <strong className="text-slate-900 block font-bold">ราคาสมาชิกและสะสมแต้ม</strong>
                    รับส่วนลดสมาชิกและสิทธิ์ซื้อคอร์ส/ครีมในราคาพิเศษ
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <button
                type="button"
                onClick={() => {
                  setShowCoursePromptModal(false);
                  setTimeout(() => {
                    phoneInputRef.current?.focus();
                  }, 150);
                }}
                className="w-full py-3.5 bg-gradient-to-r from-teal-500 via-emerald-500 to-teal-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-teal-500/25 hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Phone size={16} />
                <span>ยืนยันเบอร์โทรเชื่อมต่อคอร์สทันที</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCoursePromptModal(false)}
                className="mt-2.5 text-xs text-slate-400 font-bold hover:text-slate-600 transition-colors py-1 cursor-pointer"
              >
                เข้าสู่ระบบภายหลัง / ปิดหน้าต่าง
              </button>
            </div>
          </div>
        )}
        {/* --- TOAST --- */}
        {toast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[300] animate-in fade-in slide-in-from-bottom-4 duration-300 px-4 w-full max-w-md pointer-events-none">
            <div className={`mx-auto px-5 py-3.5 rounded-2xl shadow-2xl flex items-center text-white font-bold text-xs ${toast.type === 'error' ? 'bg-red-500' : 'bg-gray-900'}`}>
              {toast.type === 'error' ? <AlertCircle size={16} className="mr-2 shrink-0"/> : <CheckCircle size={16} className="mr-2 shrink-0"/>}
              <span className="leading-relaxed">{toast.msg || toast.message}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- SCREEN 2.5: OTP VERIFICATION ---
  if (appState === 'otp') {
    return (
      <div className="bg-gray-50 min-h-screen flex justify-center font-sans relative overflow-hidden">
        <div className="w-full max-w-md bg-white min-h-screen shadow-2xl flex flex-col relative z-10">
          <div className="h-64 bg-gradient-to-br from-teal-500 via-emerald-500 to-teal-700 relative overflow-hidden rounded-b-[48px] shadow-lg">
             <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
             <div className="absolute inset-0 flex flex-col items-center justify-center z-10 text-white pt-8">
                <Sparkles size={36} className="mb-2 opacity-90"/>
                <h1 className="text-2xl font-black tracking-widest uppercase">ยืนยัน OTP</h1>
             </div>
          </div>
          
          <div className="flex-1 px-8 pt-8 pb-12 flex flex-col items-center -mt-10 z-20">
            <div className="w-24 h-24 rounded-[32px] bg-white p-6 shadow-xl mb-6 text-teal-600 flex items-center justify-center">
              <Phone size={40} />
            </div>
            
            <p className="text-sm text-gray-500 text-center mb-8 leading-relaxed px-4">
              กรุณากรอกรหัส OTP 6 หลักที่ส่งไปยังเบอร์<br/>
              <span className="font-bold text-gray-800 text-base">{phoneNumber}</span>
            </p>

            {errorMsg && (
              <div className="w-full bg-red-50 border border-red-100 text-red-600 text-xs font-bold p-3 rounded-2xl mb-6 flex items-start shadow-sm animate-in fade-in">
                 <AlertCircle size={16} className="mr-2 shrink-0 mt-0.5" />
                 <p>{errorMsg}</p>
              </div>
            )}

            <form onSubmit={verifyOtp} className="w-full space-y-5">
              <input 
                type="tel" 
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                placeholder="• • • • • •"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-[20px] focus:outline-none focus:ring-4 focus:ring-teal-500/20 focus:bg-white focus:border-teal-500 text-center text-3xl transition-all font-mono font-black text-teal-700 tracking-[0.4em] shadow-inner"
                required
                autoFocus
              />
              <button 
                type="submit" 
                disabled={isVerifyingOtp || otpCode.length !== 6}
                className={`w-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black text-base py-4 rounded-[20px] hover:opacity-90 shadow-lg shadow-teal-500/30 flex items-center justify-center space-x-2 transition-all ${isVerifyingOtp || otpCode.length !== 6 ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}
              >
                {isVerifyingOtp ? <Loader2 size={18} className="animate-spin" /> : <span>ยืนยันรหัส OTP</span>}
              </button>
              
              <div className="flex flex-col items-center gap-2 pt-2">
                <button 
                  type="button" 
                  disabled={isSendingOtp}
                  onClick={() => { setOtpCode(''); handleLogin(null, phoneNumber); }}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 py-1 transition-colors"
                >
                  {isSendingOtp ? 'กำลังส่งรหัสใหม่...' : 'ไม่ได้รับรหัส? ขอรหัส OTP ใหม่อีกครั้ง'}
                </button>
                <button 
                  type="button" 
                  onClick={() => { setErrorMsg(''); setAppState('login'); }}
                  className="text-xs text-gray-400 hover:text-gray-600 py-1 transition-colors"
                >
                  ย้อนกลับ / แก้ไขเบอร์โทรศัพท์
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // --- SCREEN 3: DASHBOARD ---
  if (!customerData || !customerData.courses) {
    return (
      <div className="bg-gray-100 min-h-screen flex justify-center items-center">
        <Loader2 size={32} className="animate-spin text-teal-500" />
      </div>
    );
  }

  const activeCourses = customerData.courses.filter(c => {
    if (c.status !== 'ยังคงเหลือ') return false;
    const courseName = String(getFuzzyKey(c, ["ชื่อคอส", "ชื่อคอร์ส", "col_8"]) || '').toLowerCase();
    const isCreditCourse = courseName.includes('วงเงิน') || courseName.includes('เติมเงิน') || courseName.includes('เครดิต') || courseName.includes('voucher') || courseName.includes('บัตรกำนัล') || courseName.includes('ฝากเงิน');
    return !isCreditCourse;
  }).sort((a, b) => {
      const dateA = parseThaiDate(getFuzzyKey(a, ["วันที่", "วันที่ซื้อ", "col_1"])) || new Date(0);
      const dateB = parseThaiDate(getFuzzyKey(b, ["วันที่", "วันที่ซื้อ", "col_1"])) || new Date(0);
      return dateB.getTime() - dateA.getTime();
  });

  // 🌟 คอร์สรายครั้งของลูกค้าที่ยังใช้ได้ — ไปแสดงในแท็บ "คอร์สรายครั้ง" ของร้านค้า
  const isSingleCourse = (c) => {
    const name = String(getFuzzyKey(c, ["ชื่อคอส", "ชื่อคอร์ส"]) || '');
    return parseNumber(getFuzzyKey(c, ["จำนวนครั้งที่ได้"])) === 1 || name.includes('รายครั้ง') || name.includes('1 ครั้ง') || name.includes('1ฟรี1');
  };
  const mySingleCourses = activeCourses.filter(isSingleCourse);
  const myNormalCourses = activeCourses.filter(c => !isSingleCourse(c));
  
  const totalCreditBalance = customerData.courses.reduce((sum, c) => sum + (c.computedRemainCredit || 0), 0);
  const maxTotalCredit = customerData.courses.reduce((sum, c) => sum + (c.computedTotalCredit || 0), 0);
  
  const courseUsages = customerData.history.filter(h => {
     const t = String(getFuzzyKey(h, "ประเภท") || '');
     return t.includes('ใช้') || t.includes('เบิก') || t.includes('คอส') || t.includes('คอร์ส') || t.includes('ตัด') || t.includes('บริการ');
  });

  const productPurchases = (customerData.history || []).filter(h => h._isProduct);
  const coursePurchases = (customerData.history || []).filter(h => h._isCourse && h._itemAmount > 0);
  const allPurchases = (customerData.history || []).filter(h => h._itemAmount > 0 || h._isSpent);

  const activeHistoryList = historyFilterTab === 'product'
    ? productPurchases
    : historyFilterTab === 'course'
      ? coursePurchases
      : allPurchases;

  return (
    <div className="bg-slate-100 min-h-screen flex justify-center font-sans">
      <div className="w-full max-w-md lg:max-w-none bg-slate-50 min-h-screen shadow-2xl lg:shadow-none relative flex flex-col overflow-hidden lg:overflow-visible pb-20 lg:pb-0">
        {/* 🖥️ DESKTOP WEBSITE TOP UTILITY BAR + MAIN HEADER (แสดงเฉพาะหน้าจอคอมพิวเตอร์ >= 1024px) */}
        <div className="hidden lg:block bg-[#06091e] text-slate-300 text-[11px] border-b border-white/10">
          <div className="max-w-7xl mx-auto px-6 py-1.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <span>📍 ศูนย์ความงามไอริสเกาะสมุย (สาขาเฉวง)</span>
              <span>•</span>
              <span>🕚 เปิดบริการ 11:00 – 21:00 น. (ปิดทุกวันอังคาร)</span>
              <span>•</span>
              <a href="tel:0815093284" className="text-amber-300 font-bold hover:underline">📞 081-509-3284</a>
              <span>•</span>
              <span>LINE: <strong className="text-emerald-300">@mfm3842n</strong></span>
              <span>•</span>
              <a href="mailto:siancom52@gmail.com" className="hover:text-amber-200">✉️ siancom52@gmail.com</a>
            </div>
            <div className="flex items-center gap-4">
              <a href="https://irisnatures.com/about-contact-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">เกี่ยวกับเรา &amp; วิธีสั่งซื้อ</a>
              <a href="https://irisnatures.com/shipping-return-policy-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">การจัดส่ง &amp; คืนสินค้า</a>
              <a href="https://irisnatures.com/privacy-policy-iris/" target="_blank" rel="noopener noreferrer" className="text-emerald-300 font-bold hover:underline">⚖️ นโยบาย PDPA</a>
              <LanguageToggle compact />
            </div>
          </div>
        </div>

        <header className="hidden lg:block bg-gradient-to-r from-[#090e2c] via-[#14235e] to-[#090e2c] text-white border-b-2 border-amber-400/40 sticky top-0 z-40 shadow-md shrink-0">
          <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
            <div
              onClick={() => setActiveNav('shop')}
              className="flex items-center gap-3 cursor-pointer shrink-0"
            >
              <img
                src="/pwa-192.png"
                alt="ศูนย์ความงามไอริสเกาะสมุย"
                className="w-11 h-11 rounded-xl border border-amber-400/60 shadow-md bg-white"
              />
              <div>
                <div className="text-base font-black text-amber-300 leading-tight">
                  ศูนย์ความงามไอริสเกาะสมุย
                </div>
                <div className="text-[11px] text-slate-300">
                  IRIS Queen Nature • ร้านค้าออนไลน์ &amp; จองคิวทรีทเม้นต์
                </div>
              </div>
            </div>

            <nav className="flex items-center gap-1">
              {[
                { id: 'shop', label: 'ร้านค้า & คอร์ส' },
                { id: 'booking', label: 'จองคิวทรีทเม้นต์' },
                { id: 'home', label: 'คอร์สของฉัน' },
                { id: 'privileges', label: 'สิทธิพิเศษ & คูปอง' },
                { id: 'profile', label: 'บัญชี / VIP' },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveNav(nav.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    activeNav === nav.id
                      ? 'bg-amber-400 text-[#090e2c] shadow-sm'
                      : 'text-slate-200 hover:bg-white/10 hover:text-amber-200'
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowChat(true)}
                className="relative px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                title="แชทกับแอดมิน"
              >
                <MessageCircle size={15} />
                <span>แชท</span>
                {chatUnreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black">
                    {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowNotifications(true)}
                className="relative p-2 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 cursor-pointer"
                title="การแจ้งเตือน"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {customerData?.isGuest ? (
                <button
                  type="button"
                  onClick={() => {
                    setWebPhoneError('');
                    setShowWebPhoneModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#090e2c] text-xs font-black shadow-sm cursor-pointer"
                >
                  เข้าสู่ระบบ / สมาชิก
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveNav('profile')}
                  className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white max-w-[140px] truncate cursor-pointer"
                >
                  👤 {getFuzzyKey(customerData, 'ชื่อ') || 'สมาชิก VIP'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsCartModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ShoppingCart size={15} />
                <span>ตะกร้า ({cart.reduce((s, i) => s + (i.qty || 1), 0)})</span>
              </button>
            </div>
          </div>
        </header>
        {/* 🔔 Live Shopee-style In-App Toast Banner */}
        {liveToast && (
          <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[130] w-[92%] max-w-[410px] animate-in slide-in-from-top-4 fade-in duration-200">
            <div
              onClick={() => handleSelectNotification(liveToast)}
              className="bg-[#090e2c] text-white border border-amber-400/70 rounded-2xl p-3 shadow-2xl flex items-start gap-2.5 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/40 flex items-center justify-center text-lg shrink-0">
                {liveToast.icon || '🔔'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-black text-amber-300 truncate">{liveToast.title}</div>
                <div className="text-[11px] text-slate-200 line-clamp-2 leading-snug mt-0.5">{liveToast.body}</div>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  dismissLiveToast();
                }}
                className="text-slate-400 hover:text-white p-1 shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* แถบเข้าสู่ระบบด้วยเบอร์โทร (เฉพาะโหมดมือถือ < 1024px) */}
        {isEmbeddedWebMode && (
          <div className="lg:hidden bg-gradient-to-r from-[#090e2c] via-[#16215a] to-[#0f1b4c] text-white px-3 py-2 flex items-center justify-between gap-2 shrink-0 shadow-sm z-20">
            {customerData?.isGuest ? (
              <>
                <div className="text-[11px] font-bold leading-tight truncate">
                  👑 สมาชิก Iris? <span className="font-normal opacity-90">กรอกเบอร์รับส่วนลด VIP</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <LanguageToggle compact />
                  <button
                    type="button"
                    onClick={() => setIsLocationModalOpen(true)}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-emerald-300"
                    aria-label="แผนที่และนำทางมาร้าน"
                    title="แผนที่ & การเดินทางมาร้าน"
                  >
                    <MapPin size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChat(true)}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-amber-300"
                    aria-label="แชทกับร้าน"
                  >
                    <MessageCircle size={16} />
                    {chatUnreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#0f1b4c]">
                        {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(true)}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-amber-300"
                    aria-label="การแจ้งเตือน"
                  >
                    <Bell size={16} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#0f1b4c]">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setWebPhoneError('');
                      setShowWebPhoneModal(true);
                    }}
                    className="px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black shadow-sm shrink-0"
                  >
                    เข้าสู่ระบบด้วยเบอร์โทร
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-[11px] font-bold truncate">
                  👑 คุณ{getFuzzyKey(customerData, 'ชื่อ') || customerData?.name}
                  {customerData?.isApproved && (
                    <span className="ml-1.5 bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded text-[9px] font-black">
                      VIP
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <LanguageToggle compact />
                  <button
                    type="button"
                    onClick={() => setIsLocationModalOpen(true)}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-emerald-300"
                    aria-label="แผนที่และนำทางมาร้าน"
                    title="แผนที่ & การเดินทางมาร้าน"
                  >
                    <MapPin size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowChat(true)}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-amber-300"
                    aria-label="แชทกับร้าน"
                  >
                    <MessageCircle size={16} />
                    {chatUnreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#0f1b4c]">
                        {chatUnreadCount > 9 ? '9+' : chatUnreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(true)}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-amber-300"
                    aria-label="การแจ้งเตือน"
                  >
                    <Bell size={16} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-[#0f1b4c]">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleWebPhoneLogout}
                    className="px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[10px] font-bold shrink-0"
                  >
                    เปลี่ยนเบอร์ / ออก
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* 🔔 ปุ่มแชท + กระดิ่งแจ้งเตือนลอยมุมขวาบน (เฉพาะโหมดมือถือ < 1024px) */}
        {!isEmbeddedWebMode && (
          <div className="lg:hidden fixed top-3 right-3 z-40 flex items-center gap-2">
            <LanguageToggle compact className="bg-[#090e2c]/90 shadow-lg backdrop-blur-md" />
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="relative w-10 h-10 rounded-full bg-[#090e2c]/90 hover:bg-[#16215a] text-emerald-300 border border-emerald-400/50 shadow-lg backdrop-blur-md flex items-center justify-center transition-transform active:scale-95"
              aria-label="แผนที่และนำทางมาร้าน"
              title="แผนที่ & การเดินทางมาร้าน"
            >
              <MapPin size={18} />
            </button>
            <button
              type="button"
              onClick={() => setShowChat(true)}
              className="relative w-10 h-10 rounded-full bg-[#090e2c]/90 hover:bg-[#16215a] text-amber-300 border border-amber-400/50 shadow-lg backdrop-blur-md flex items-center justify-center transition-transform active:scale-95"
              aria-label="แชทกับร้าน"
            >
              <MessageCircle size={18} />
              {chatUnreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white animate-pulse">
                  {chatUnreadCount > 99 ? '99+' : chatUnreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              className="relative w-10 h-10 rounded-full bg-[#090e2c]/90 hover:bg-[#16215a] text-amber-300 border border-amber-400/50 shadow-lg backdrop-blur-md flex items-center justify-center transition-transform active:scale-95"
              aria-label="การแจ้งเตือน"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center ring-2 ring-white animate-pulse">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        )}

        {isBgSyncing && (
          <div className="bg-teal-600/95 text-white px-4 py-1.5 flex items-center justify-center gap-1.5 text-[10px] font-bold shrink-0 animate-in fade-in">
            <Loader2 size={11} className="animate-spin shrink-0" />
            <span>กำลังอัปเดตข้อมูลล่าสุด...</span>
          </div>
        )}
        
        {/* HEADER */}
        {activeNav === 'profile' && (
        <div className="bg-gradient-to-b from-teal-600 to-teal-800 pt-12 pb-8 px-6 rounded-b-[32px] shadow-lg relative z-10">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-xl"></div>
          <div className="flex justify-between items-center relative z-10">
             <div className="flex items-center space-x-4">
                <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 p-0.5 shadow-lg">
                  {/* แสดงรูปโปรไฟล์ LINE ถ้ามี ถ้าไม่มีใช้รูปจำลอง */}
                  <img src={customerData.lineProfilePic} alt="Profile" className="w-full h-full rounded-xl object-cover" />
                </div>
                <div className="text-white">
                  <p className="text-[10px] opacity-80 mb-0.5 tracking-wide uppercase">สวัสดีค่ะ, คุณ{customerData.lineDisplayName}</p>
                  <h1 className="text-lg font-black leading-tight max-w-[200px] truncate flex items-center gap-1">
                    {getFuzzyKey(customerData, "ชื่อ")}
                    {customerData.isApproved && <Award size={16} className="text-amber-300 ml-1"/>}
                  </h1>
                </div>
             </div>
              <button onClick={handleWebPhoneLogout} className="bg-white/10 hover:bg-white/20 p-2.5 rounded-xl text-white backdrop-blur-md transition-colors"><LogOut size={18} /></button>
          </div>
        </div>
        )}

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto lg:overflow-visible px-4 lg:px-6 py-6 relative z-0 lg:w-full lg:max-w-7xl lg:mx-auto">
          
          {/* NAV 1: HOME (คอร์สของฉัน) */}
          {activeNav === 'home' && (
            <div className="space-y-4 animate-in fade-in duration-300">



              {/* 🌟 แบนเนอร์วิเคราะห์ผิว AI (Luxury Artwork Banner — เปิด/ปิดได้จากแอดมิน: flag skinCheck) 🌟 */}
              {featureFlags.skinCheck !== false && (
                <div className="relative overflow-hidden rounded-[26px] border border-emerald-300/40 shadow-[0_14px_32px_rgba(4,47,46,0.34)] min-h-[146px] flex items-center bg-[#061e21]">
                  <img
                    src="/banner-skin-analysis.jpg"
                    alt="วิเคราะห์ผิวด้วย AI"
                    className="absolute inset-0 w-full h-full object-cover object-right scale-[1.02]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#04171a]/95 via-[#072a2e]/82 to-[#072a2e]/15" />
                  <div className="relative z-10 w-full p-4 sm:p-5">
                    <div className="max-w-[74%]">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="text-[9px] font-black px-2.5 py-0.5 rounded-full bg-amber-300/20 text-amber-200 border border-amber-300/40 backdrop-blur-sm inline-flex items-center gap-1">
                          <Sparkles size={10} /> AI SKIN SCAN • ฟรี
                        </span>
                      </div>
                      <h3 className="text-white font-black text-base sm:text-lg leading-tight drop-shadow-sm">
                        วิเคราะห์ผิวด้วย AI
                      </h3>
                      <p className="text-[11px] text-teal-50/90 font-medium leading-snug mt-1 drop-shadow-xs">
                        สแกนใบหน้า รู้สภาพผิว 8 ด้าน + แนะนำแผนดูแล<br />
                        เก็บประวัติ เทียบ Before/After ก่อน-หลังได้
                      </p>
                      <div className="flex items-center gap-2 flex-wrap mt-3">
                        <button
                          type="button"
                          onClick={() => setShowSkinCheck(true)}
                          className="bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-200 text-[#052024] text-[11px] font-black px-4 py-2 rounded-xl shadow-md active:scale-95 transition-transform flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>เริ่มสแกนฟรี ({Math.max(0, 20 - (parseInt(localStorage.getItem(`ai_skin_usage_${new Date().toLocaleDateString('en-CA')}`) || '0', 10)))}/20)</span>
                          <ArrowRight size={13} />
                        </button>
                        {featureFlags.skinProgress !== false && (
                          <button
                            type="button"
                            onClick={() => setShowSkinProgress(true)}
                            className="bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-[10px] font-bold px-3 py-2 rounded-xl border border-white/25 active:scale-95 transition-all cursor-pointer"
                          >
                            ประวัติผิวของฉัน
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 🌟 แบนเนอร์ส่งไปยังคอร์สโปรโมชั่นในหน้าร้านค้า 🌟 */}
              <div 
                onClick={() => {
                  setShopTab('courses');
                  setShopCourseCategory('promo');
                  setActiveNav('shop');
                }}
                className="bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 rounded-[24px] p-4 sm:p-5 text-white shadow-lg shadow-pink-500/20 relative overflow-hidden cursor-pointer active:scale-[0.98] transition-all group"
              >
                <div className="absolute right-0 top-0 w-40 h-40 bg-white/15 rounded-full -mr-12 -mt-12 blur-2xl pointer-events-none group-hover:scale-110 transition-transform"></div>
                <div className="absolute left-1/2 bottom-0 w-24 h-24 bg-amber-400/20 rounded-full blur-xl pointer-events-none"></div>
                
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30 shadow-inner shrink-0">
                      <Sparkles size={24} className="text-amber-200 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="bg-white/25 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm">
                          Hot Promotion
                        </span>
                        <span className="text-[10px] text-amber-200 font-bold">โปรแรงจำกัดเวลา</span>
                      </div>
                      <h3 className="text-base font-black leading-tight drop-shadow-sm">
                        คอร์สโปรโมชั่นพิเศษสุดคุ้ม
                      </h3>
                      <p className="text-[11px] text-white/90 font-medium leading-relaxed mt-0.5">
                        คลิกเพื่อเลือกซื้อคอร์สโปรโมชั่น 1 แถม 1 และราคาพิเศษในร้านค้า
                      </p>
                    </div>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-white text-pink-600 flex items-center justify-center shadow-md shrink-0 group-hover:translate-x-1 transition-transform">
                    <ArrowRight size={18} />
                  </div>
                </div>
              </div>

              {/* 🌟 แบนเนอร์รีวิวลูกค้า & บทความความรู้ (ดึงจาก Firestore + รองรับลิงก์ภายนอก) 🌟 */}
              <ReviewArticleSection
                dbReviews={dbCustomerReviews}
                dbArticles={dbArticles}
                onOpenWriteReview={() => setIsWriteReviewModalOpen(true)}
                onSelectItem={(selectedItem) =>
                  setReviewArticleModal({
                    open: true,
                    selectedItem,
                    browseTab: selectedItem?.type === 'article' ? 'articles' : 'reviews',
                  })
                }
                onOpenAll={(browseTab) =>
                  setReviewArticleModal({
                    open: true,
                    selectedItem: null,
                    browseTab: browseTab || 'reviews',
                  })
                }
              />

              {/* 📘 ฟีดโพสต์ล่าสุดจากเพจ Facebook ร้าน (iriskhosamui) */}
              {featureFlags.facebookFeed !== false && (
                <FacebookPageFeedSection
                  marketingPromotions={dbMarketingPromotions}
                  dbReviews={dbCustomerReviews}
                  dbArticles={dbArticles}
                  onSelectPromo={() => setActiveNav('privileges')}
                  onSelectArticleOrReview={(selectedItem) =>
                    setReviewArticleModal({
                      open: true,
                      selectedItem,
                      browseTab: selectedItem?.type === 'article' ? 'articles' : 'reviews',
                    })
                  }
                />
              )}

              {(() => {
                const isPhoneVerified = Boolean(
                  !customerData?.isGuest &&
                  customerData?.phoneVerified !== false &&
                  (customerData?.cleanPhone || customerData?.phone || getFuzzyKey(customerData, 'เบอร์โทร'))
                );
                if (!isPhoneVerified) {
                  return (
                    <div className="bg-gradient-to-br from-[#090e2c] via-[#14235e] to-[#0f1b4c] text-white rounded-[26px] p-6 shadow-xl border border-amber-400/40 text-center space-y-3.5 relative overflow-hidden">
                      <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-amber-300 shadow-inner">
                        <Lock size={26} />
                      </div>
                      <div className="space-y-1">
                        <h2 className="text-base font-black text-amber-300">
                          ยืนยันเบอร์โทรเพื่อดูคอร์สของคุณ
                        </h2>
                        <p className="text-xs text-slate-200 leading-relaxed max-w-xs mx-auto">
                          เพื่อความปลอดภัยของข้อมูลส่วนตัวตามกฎหมาย PDPA กรุณายืนยันเบอร์โทรศัพท์ด้วยรหัส OTP 6 หลัก เพื่อเชื่อมต่อคอร์สคงเหลือ ประวัติการใช้บริการ และสิทธิ์สมาชิก VIP เดิมของคุณ
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setWebPhoneError('');
                          setWebAuthMode('login');
                          setWebOtpStep('phone');
                          setShowWebPhoneModal(true);
                        }}
                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#090e2c] font-black text-sm shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <ShieldCheck size={18} />
                        <span>ยืนยันเบอร์โทรด้วย OTP</span>
                      </button>
                      <p className="text-[11px] text-slate-300">
                        คุณยังสามารถช้อปสินค้า จองคิวใหม่ เก็บคูปอง และดูไพ่ยิปซี AI ได้ตามปกติค่ะ
                      </p>
                    </div>
                  );
                }
                return (
              <>
              {/* 💳 การ์ดแจ้งเตือนยอดค้างชำระรวม (แสดงทันทีเมื่อลูกค้ามียอดค้างคอร์สหรือออเดอร์) */}
              {myPendingDebts.length > 0 && (
                <div className="mb-4 rounded-[24px] bg-gradient-to-br from-rose-50 via-red-50/80 to-white border-2 border-rose-200 p-4 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                        <AlertCircle size={17} />
                      </div>
                      <div>
                        <div className="text-xs font-black text-rose-900">คุณมียอดค้างชำระ ({myPendingDebts.length} รายการ)</div>
                        <div className="text-[10px] font-bold text-rose-600">สามารถโอนแนบสลิป จ่ายเต็ม หรือทยอยจ่ายได้เลย</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[10px] font-bold text-rose-500">รวมยอดค้าง</div>
                      <div className="text-lg font-black text-rose-600 leading-none">฿{totalPendingDebt.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {myPendingDebts.map((debt) => (
                      <div key={debt.key} className="bg-white rounded-2xl px-3 py-2.5 border border-rose-100 flex items-center justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-gray-900 truncate">{debt.name}</div>
                          <div className="text-[10px] text-gray-500 truncate">{debt.desc} • ค้าง <strong className="text-rose-600">฿{debt.price.toLocaleString()}</strong></div>
                        </div>
                        <button
                          type="button"
                          onClick={() => openDebtPaymentModal(debt)}
                          className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-black shrink-0 shadow-xs active:scale-95 transition-all cursor-pointer"
                        >
                          ชำระยอดค้าง
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mb-3">
                <h2 className="text-sm font-black text-gray-800 flex items-center"><Ticket size={18} className="mr-2 text-teal-600"/> คอร์สที่ใช้งานได้ ({activeCourses.length})</h2>
                <button
                  type="button"
                  onClick={() => setIsMemberCardModalOpen(true)}
                  className="text-[11px] font-bold text-teal-700 bg-white hover:bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-xl flex items-center gap-1.5 transition-all active:scale-95 shadow-2xs cursor-pointer"
                  title="ดูบัตรสะสมยอดสินค้า (หน้าบัตร / หลังบัตร)"
                >
                  <FileText size={12} className="text-teal-600" />
                  <span>บัตรสะสมยอด</span>
                </button>
              </div>
              
              <div className="flex space-x-2 mb-4 bg-gray-200/50 p-1 rounded-xl">
                <button 
                  onClick={() => setDashboardTab('courses')}
                  className={`flex-1 py-2.5 text-xs font-black rounded-lg transition-all ${dashboardTab === 'courses' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  คอร์ส ({myNormalCourses.length})
                </button>
                <button 
                  onClick={() => setDashboardTab('single')}
                  className={`flex-1 py-2.5 text-xs font-black rounded-lg transition-all ${dashboardTab === 'single' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  รายครั้ง ({mySingleCourses.length})
                </button>
              </div>
              
              {(dashboardTab === 'courses' ? myNormalCourses : mySingleCourses).length > 0 ? (dashboardTab === 'courses' ? myNormalCourses : mySingleCourses).map((course, idx) => {
                const isPendingPayment = parseNumber(getFuzzyKey(course, "ยอดค้างชำระ")) > 0;
                return (
                <div key={idx} onClick={() => setSelectedCourseDetail(course)} className={`bg-white rounded-[24px] p-5 shadow-sm border-2 ${isPendingPayment ? 'border-red-100' : 'border-transparent'} relative overflow-hidden cursor-pointer`}>
                  <div className={`absolute top-0 left-0 w-1.5 h-full ${isPendingPayment ? 'bg-red-400' : 'bg-teal-400'}`}></div>
                  
                  <div className="relative z-10 pl-1">
                    <div className="flex justify-between items-start mb-3">
                      <span className="bg-gray-100 text-gray-600 text-[9px] font-bold px-2 py-1 rounded-md uppercase flex items-center"><MapPin size={10} className="mr-1"/> {getFuzzyKey(course, "สาขาที่ซื้อ")}</span>
                      <span className="text-[10px] font-mono text-gray-400">ซื้อ: {getFuzzyKey(course, "วันที่ซื้อ")}</span>
                    </div>
                    
                    <h3 className="text-base font-black text-gray-900 leading-tight mb-2">{getFuzzyKey(course, "ชื่อคอส")}</h3>
                    
                    {isPendingPayment && (
                      <div className="mb-3 bg-red-50 p-2.5 rounded-xl border border-red-100 flex items-center justify-between gap-2">
                         <div className="flex items-center min-w-0">
                           <AlertCircle size={14} className="text-red-500 mr-2 shrink-0"/>
                           <span className="text-[11px] font-bold text-red-700 truncate">ผ่อนชำระ: มียอดค้าง ฿{parseNumber(getFuzzyKey(course, "ยอดค้างชำระ")).toLocaleString()}</span>
                         </div>
                         <button
                           type="button"
                           onClick={(e) => {
                             e.stopPropagation();
                             openDebtPaymentModal({
                               debtTargetType: 'course',
                               targetCourseId: course.id,
                               targetOrderId: null,
                               name: String(getFuzzyKey(course, ['ชื่อคอส', 'ชื่อคอร์ส', 'col_8']) || 'คอร์สดูแลผิว'),
                               desc: `เลขที่ใบคอร์ส: ${getFuzzyKey(course, ['เลขที่ใบคอส', 'รหัสคอส', 'col_2', 'col_1']) || '-'}`,
                               price: parseNumber(getFuzzyKey(course, ['ยอดค้างชำระ', 'pending', 'col_pending'])),
                               branch: String(getFuzzyKey(course, ['สาขาที่ซื้อ', 'branch']) || 'เฉวง').replace(/^สาขา/, '').trim() || 'เฉวง',
                             });
                           }}
                           className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg shadow-xs shrink-0 active:scale-95 transition-all cursor-pointer"
                         >
                           ชำระยอดค้าง
                         </button>
                      </div>
                    )}

                    <div className="mb-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      <div className="flex justify-between text-xs mb-2">
                        <span className="text-gray-500 font-bold">ใช้ไปแล้ว <span className="font-black text-gray-900 text-sm mx-0.5">{course.totalUsed}</span>/{parseNumber(getFuzzyKey(course, "จำนวนครั้งที่ได้"))}</span>
                        <span className="text-teal-600 font-black text-sm">เหลือ {course.remaining} ครั้ง</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-1000 ${isPendingPayment ? 'bg-gradient-to-r from-red-400 to-orange-400' : 'bg-gradient-to-r from-teal-400 to-emerald-400'}`} style={{ width: `${(course.totalUsed / Math.max(1, parseNumber(getFuzzyKey(course, "จำนวนครั้งที่ได้")))) * 100}%` }}></div>
                      </div>

                      {/* 💳 แสดงแถบวงเงินเครดิตผลิตภัณฑ์ในการ์ดคอร์ส (ถ้ามี) */}
                      {(() => {
                        const cTotalCredit = Number(course.computedTotalCredit || getFuzzyKey(course, ["เครดิตที่ได้รับ", "col_14"]) || 0);
                        if (cTotalCredit <= 0) return null;
                        const cRemainCredit = Number(course.computedRemainCredit !== undefined ? course.computedRemainCredit : cTotalCredit);
                        const cUsedCredit = Math.max(0, cTotalCredit - cRemainCredit);
                        return (
                          <div className="mt-3 pt-3 border-t border-gray-200/80 border-dashed">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-gray-500 font-bold">ใช้เครดิตไป ฿{cUsedCredit.toLocaleString()}</span>
                              <span className="text-emerald-700 font-black">เหลือวงเงิน ฿{cRemainCredit.toLocaleString()}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                              <div className="bg-gradient-to-r from-emerald-400 to-teal-500 h-full rounded-full transition-all duration-1000" style={{ width: `${Math.min(100, (cUsedCredit / Math.max(1, cTotalCredit)) * 100)}%` }}></div>
                            </div>
                            <div className="text-[9px] text-gray-400 text-right mt-1 font-mono">วงเงินเครดิตผลิตภัณฑ์ ฿{cTotalCredit.toLocaleString()}</div>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="mt-4 flex gap-2">
                      <button onClick={(e) => { e.stopPropagation(); setShowQR(course); }} className="flex-1 bg-gray-900 hover:bg-black text-white flex items-center justify-center space-x-1.5 py-3 rounded-xl font-bold text-xs shadow-md active:scale-95 transition-transform">
                        <QrCode size={16} /><span>แสดง QR เพื่อใช้งาน</span>
                      </button>
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          const hList = getCourseUsageHistories(course);
                          setViewingCoursePhotos({ course, histories: hList, selectedIndex: 0 }); 
                        }} 
                        className="px-3.5 bg-gradient-to-r from-teal-50 to-emerald-50 text-teal-700 hover:bg-teal-100 border border-teal-200/80 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition-transform"
                        title="ดูรูปก่อน-หลังจากการใช้คอร์ส"
                      >
                        <Camera size={15} className="text-teal-600" />
                        <span>รูปก่อน-หลัง</span>
                      </button>
                    </div>
                  </div>
                </div>
                );
              }) : (
                <div className="text-center py-16 bg-white rounded-[24px] border border-gray-100 shadow-sm">
                  <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"><Ticket size={32} className="text-gray-300" /></div>
                  <h3 className="text-gray-800 font-black text-base mb-1">ไม่มีคอร์สที่ใช้งานได้</h3>
                  <p className="text-[11px] text-gray-500 leading-relaxed px-6">ดูเหมือนว่าคุณจะใช้คอร์สครบหมดแล้ว<br/>สอบถามโปรโมชั่นใหม่ๆ ได้ที่เคาน์เตอร์</p>
                </div>
              )}
              </>
                );
              })()}
            </div>
          )}

          {/* NAV 1.5: BOOKING (จองคิว) */}
          {activeNav === 'booking' && (
            <div className="space-y-4 animate-in fade-in duration-300 px-4 pt-4 pb-20">
              <Booking 
                openBookingModal={openBookingModal}
                myBookings={dbBookings}
                setGeneratedTicket={setGeneratedTicket}
                setBookingStep={setBookingStep}
                setBookingCourse={setBookingCourse}
                setIsBookingModalOpen={setIsBookingModalOpen}
                setShowCancelConfirm={setShowCancelConfirm}
                setBookingError={setBookingError}
                activeCourses={activeCourses}
                customerData={customerData}
                handleCollectCoupon={handleCollectCoupon}
                MOCK_COUPONS={systemCoupons}
                onOpenLocation={() => setIsLocationModalOpen(true)}
                onNavigateToCategory={(catId, tabId = 'courses') => {
                  if (catId === 'facial') {
                    openFacialTreatmentModal();
                    return;
                  }
                  setShopTab(tabId);
                  setShopCourseCategory(catId);
                  setActiveNav('shop');
                  setTimeout(() => {
                    const el = document.getElementById('course-options-section') || document.getElementById('shop-items-section');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }, 120);
                }}
              />
            </div>
          )}

          {/* NAV 2: HISTORY (ประวัติการใช้งาน) */}
          {activeNav === 'history' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h2 className="text-sm font-black text-gray-800 flex items-center mb-2"><HistoryIcon size={18} className="mr-2 text-pink-500"/> ประวัติเข้ารับบริการ</h2>
              {courseUsages.length > 0 ? courseUsages.map((h, i) => {
                const isBerq = getFuzzyKey(h, "ประเภท")?.includes('เบิก');
                const amt = parseNumber(getFuzzyKey(h, ["ยอดสินค้า", "ยอดจัดซื้อ", "ยอดเงิน", "ยอด", "col_19"]));
                return (
                <div key={i} className="bg-white rounded-[20px] p-4 shadow-sm border border-gray-100 flex items-center relative overflow-hidden">
                  <div className={`absolute left-0 top-0 w-1.5 h-full ${isBerq ? 'bg-indigo-400' : 'bg-pink-400'}`}></div>
                  <div className="flex-1 pl-2">
                    <div className="flex justify-between items-center mb-1.5">
                       <span className="text-[10px] font-mono text-gray-400 bg-gray-50 px-2 py-0.5 rounded">{getFuzzyKey(h, "วันที่")}</span>
                       <span className="text-[10px] text-gray-500 font-bold flex items-center"><MapPin size={10} className="mr-1"/>{getFuzzyKey(h, "สาขา") || '-'}</span>
                    </div>
                    <h4 className="font-bold text-gray-800 text-sm leading-tight mb-1.5">{getFuzzyKey(h, ["ชื่อคอส", "คอสที่ซื้อ", "สินค้า", "col_16", "col_18"]) || '-'}</h4>
                    <div className="flex flex-wrap items-center gap-2">
                       <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center ${isBerq ? 'bg-indigo-50 text-indigo-600' : 'bg-pink-50 text-pink-600'}`}><CheckCircle size={10} className="mr-1"/> {getFuzzyKey(h, "ประเภท")} {getFuzzyKey(h, "รายการ") ? `: ${getFuzzyKey(h, "รายการ")}` : ''}</span>
                       {isBerq && amt > 0 && <span className="text-[10px] bg-orange-50 text-orange-600 font-bold px-2 py-0.5 rounded-md border border-orange-100">เบิก: ฿{amt.toLocaleString()}</span>}
                    </div>
                  </div>
                </div>
                );
              }) : (
                <div className="text-center py-16 bg-white rounded-[24px] border border-gray-100 shadow-sm"><HeartPulse size={40} className="mx-auto text-gray-200 mb-3"/><p className="text-xs text-gray-400 font-bold">ยังไม่มีประวัติเข้าใช้บริการ</p></div>
              )}
            </div>
          )}

          {/* NAV 3: SHOP (ร้านค้า) */}
          {activeNav === 'shop' && (
             <Shop
                setActiveNav={setActiveNav}
                setOrderFilter={setOrderFilter}
                shopTab={shopTab}
                setShopTab={setShopTab}
                activeCourseCategory={shopCourseCategory}
                setActiveCourseCategory={setShopCourseCategory}
                dbProducts={dbProducts}
                dbFirestoreProducts={dbProducts}
                dbMasterCourses={allShopMasterCourses}
                wooImagesMap={new Map()}
                customerData={customerData}
                handleAddToCart={handleAddToCart}
                setIsCustomOrderOpen={() => {}}
                selectedPackages={null}
                setSelectedPackages={() => {}}
                setSelectedProduct={setSelectedProduct}
                onOpenFacialTreatment={openFacialTreatmentModal}
                MOCK_COUPONS={systemCoupons}
                buyAgainItems={buyAgainItems}
                handleCollectCoupon={handleCollectCoupon}
                isPaginating={false}
                shopDisplayLimit={50}
                cart={cart}
                setIsCartModalOpen={setIsCartModalOpen}
                onOpenSkinCheck={featureFlags.skinCheck !== false ? () => setShowSkinCheck(true) : undefined}
                imageSearchEnabled={featureFlags.imageSearchAI !== false}
                mySingleCourses={mySingleCourses}
                onShowCourseQR={(course) => setShowQR(course)}
                dbOrders={dbOrders}
                dbHistories={dbHistories}
                pointsEnabled={featureFlags.points !== false}
             />
          )}

          {/* NAV 4: ORDERS (ประวัติคำสั่งซื้อ) */}
          {activeNav === 'orders' && (
             <Orders
                orderFilter={orderFilter}
                setOrderFilter={setOrderFilter}
                myOrders={customerData?.history || []}
                courses={customerData?.courses || []}
                setSelectedOrder={setSelectedOrder}
                setConfirmCancelOrder={setConfirmCancelOrder}
                parseNumber={parseNumber}
                dbProducts={dbProducts}
                dbMasterCourses={dbMasterCourses}
                setActiveNav={setActiveNav}
                setShowQR={setShowQR}
                setSelectedCourseDetail={setSelectedCourseDetail}
                dbCustomerReviews={dbCustomerReviews}
                onOpenCreamReview={(od) => setReviewingOrder(od)}
                handleBuyAgain={(itemName) => {
                    const product = buyAgainItems.find(p => {
                        const pName = p.name.toLowerCase();
                        return itemName.toLowerCase().includes(pName) || pName.includes(itemName.toLowerCase());
                    });
                    if (product) {
                        setSelectedProduct(product);
                        setActiveNav('shop');
                        window.scrollTo(0,0);
                    } else {
                        const fallbackProd = dbProducts.find(p => {
                            const pName = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').toLowerCase();
                            return itemName.toLowerCase().includes(pName) || pName.includes(itemName.toLowerCase());
                        });
                        if (fallbackProd) {
                            setSelectedProduct({
                                ...fallbackProd,
                                name: String(getFuzzyKey(fallbackProd, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || fallbackProd.name).trim(),
                                price: parseNumber(getFuzzyKey(fallbackProd, ["ราคาขายเต็ม", "ราคา", "col_6"])),
                                image: getFuzzyKey(fallbackProd, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || fallbackProd.image,
                                type: 'product'
                            });
                            setActiveNav('shop');
                            window.scrollTo(0,0);
                        } else {
                            alert("ขออภัย ไม่พบสินค้านี้ในระบบแล้ว");
                        }
                    }
                }}
             />
          )}

          {/* NAV 5: PRIVILEGES (สิทธิพิเศษ) */}
          {activeNav === 'privileges' && (
             <Privileges
                customerData={customerData}
                parseNumber={parseNumber}
                handleRedeemReward={async (reward) => {
                  return { success: true }; 
                }}
                MOCK_COUPONS={systemCoupons}
                marketingPromotions={dbMarketingPromotions}
                handleCollectCoupon={handleCollectCoupon}
                dbLuckyPrizes={dbLuckyPrizes}
                dbRedeemTiers={dbRedeemTiers}
                showToast={showToast}
                handleRequestVIPUpgrade={() => setIsVipRegistrationOpen(true)}
                onOpenTarot={featureFlags.tarotLottery !== false ? () => setShowTarotModal(true) : null}
                onOpenRunCampaign={featureFlags.runCampaign !== false ? () => setShowRunCampaignModal(true) : null}
                onOpenMoleFortune={featureFlags.irisMoleFortune !== false ? () => setShowMoleFortuneModal(true) : null}
                onOpenRadio={featureFlags.irisRadio !== false ? () => setShowRadioModal(true) : null}
                onOpenWeather={featureFlags.samuiWeather !== false ? () => setShowWeatherModal(true) : null}
                onOpenTvVideo={featureFlags.irisTvVideo !== false ? () => setShowTvModal(true) : null}
                onOpenDailyGlow={featureFlags.dailyGlowCheckIn !== false ? () => setShowDailyGlowModal(true) : null}
                onOpenSamuiHub={featureFlags.samuiHub !== false ? () => setShowSamuiHubModal(true) : null}
                onOpenLuckyColor={featureFlags.dailyLuckyColor !== false ? () => setShowLuckyColorModal(true) : null}
                onOpenMysteryDeal={featureFlags.dailyMysteryDeal !== false ? () => setShowMysteryDealModal(true) : null}
                onOpenGlowDiary={featureFlags.glowDiary !== false ? () => setShowGlowDiaryModal(true) : null}
                onOpenAiChat={featureFlags.irisAiChat !== false ? () => setShowAiChatModal(true) : null}
                onOpenSpaGame={featureFlags.irisSpaGame !== false ? () => setShowSpaGameModal(true) : null}
                onOpenBubbleGame={featureFlags.irisBubbleGame !== false ? () => setShowBubbleGameModal(true) : null}
                onOpenAcneGame={featureFlags.irisAcneGame !== false ? () => setShowAcneGameModal(true) : null}
                pointsEnabled={featureFlags.points !== false}
                gamificationEnabled={featureFlags.gamification !== false}
                couponsEnabled={featureFlags.coupons !== false}
             />
          )}

          {activeNav === 'profile' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <h2 className="text-sm font-black text-gray-800 flex items-center mb-2"><User size={18} className="mr-2 text-indigo-500"/> บัญชีสะสมยอด</h2>
              
              {/* 🌟 บัตรสมาชิกและกระเป๋าเงิน (Merged VIP Card) 🌟 */}
              <div className={`p-6 rounded-[24px] shadow-lg text-white relative overflow-hidden ${customerData.isApproved ? 'bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 shadow-orange-500/30' : 'bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 shadow-indigo-500/30'}`}>
                <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl pointer-events-none"></div>
                <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
                
                {/* --- Top Section: Membership --- */}
                <div className="relative z-10 flex justify-between items-start mb-3">
                   <div>
                     <p className="text-[10px] uppercase tracking-widest font-bold text-white/70 mb-0.5">สถานะสมาชิก</p>
                     <p className="font-black text-lg flex items-center gap-1.5">
                       {customerData.memberStatus}
                       {customerData.isApproved && <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] border border-white/30 uppercase tracking-widest backdrop-blur-sm shadow-sm font-black text-amber-200">⭐ VIP</span>}
                     </p>
                   </div>
                   <div className="flex items-center gap-2">
                     <button
                       type="button"
                       onClick={() => setIsMemberCardModalOpen(true)}
                       className="px-2.5 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold border border-white/25 flex items-center gap-1.5 backdrop-blur-md active:scale-95 transition-all shadow-xs cursor-pointer"
                       title="ดูบัตรสะสมยอด (หน้าบัตร / หลังบัตร)"
                     >
                       <FileText size={13} className="text-amber-200" />
                       <span>ดูบัตรสะสมยอด</span>
                     </button>
                     <Award size={32} className={customerData.isApproved ? "text-yellow-300 drop-shadow-md" : "text-white/40"} />
                   </div>
                </div>
                
                {/* 3-Column Breakdown */}
                <div className="relative z-10 bg-black/20 p-2.5 rounded-2xl backdrop-blur-sm border border-white/10 mb-3 grid grid-cols-3 gap-1.5 text-center">
                   <div 
                     onClick={() => setIsMemberCardModalOpen(true)}
                     className="cursor-pointer hover:bg-white/15 rounded-xl p-1 transition-all active:scale-95 group"
                     title="แตะเพื่อดูบัตรสะสมยอด"
                   >
                     <p className="text-[8px] uppercase tracking-wider font-bold text-amber-200/90 mb-0.5 flex items-center justify-center gap-0.5">
                       <span>🛍️ สะสมสินค้า (VIP)</span>
                     </p>
                     <p className="text-base font-black text-amber-300 leading-tight">฿{(customerData.productAccumulatedAmount || 0).toLocaleString()}</p>
                   </div>
                   <div className="border-x border-white/10">
                     <p className="text-[8px] uppercase tracking-wider font-bold text-teal-100/80 mb-0.5">💆 สะสมคอร์ส</p>
                     <p className="text-base font-black text-white leading-tight">฿{(customerData.courseAccumulatedAmount || 0).toLocaleString()}</p>
                   </div>
                   <div>
                     <p className="text-[8px] uppercase tracking-wider font-bold text-white/80 mb-0.5">📊 รวมทั้งหมด</p>
                     <p className="text-base font-black text-white leading-tight">฿{customerData.realAccumulatedAmount.toLocaleString()}</p>
                   </div>
                </div>

                {/* VIP Progress Bar */}
                <div 
                  onClick={() => setIsMemberCardModalOpen(true)}
                  className="relative z-10 bg-black/20 p-2.5 rounded-xl border border-white/10 space-y-1 cursor-pointer hover:bg-black/30 transition-all active:scale-[0.99]"
                  title="แตะเพื่อดูรายละเอียดบัตรสะสมยอด"
                >
                  <div className="flex justify-between items-center text-[10px] font-bold">
                    <span className="text-white/90">สิทธิ์สมาชิก VIP (เป้าหมายสะสมสินค้า ฿5,000)</span>
                    <span className="text-amber-300 font-black">
                      {customerData.isApproved 
                        ? '⭐ ครบสิทธิ์ VIP' 
                        : `${Math.min(100, Math.round(((customerData.productAccumulatedAmount || 0) / 5000) * 100))}%`}
                    </span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-amber-300 to-yellow-400 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, Math.round(((customerData.productAccumulatedAmount || 0) / 5000) * 100))}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-[9px] text-white/80 font-medium">
                    <span className="text-amber-200 font-bold flex items-center gap-0.5">
                      <RotateCw size={9} /> แตะเพื่อดูบัตรสะสมยอด
                    </span>
                    <span>
                      {customerData.isApproved 
                        ? '🎉 คุณได้รับสิทธิ์ VIP ส่วนลดสูงสุด 25%' 
                        : `ขาดอีก ฿${Math.max(0, 5000 - (customerData.productAccumulatedAmount || 0)).toLocaleString()}`}
                    </span>
                  </div>
                </div>

                {/* --- Divider --- */}
                <div className="relative z-10 h-px w-full bg-white/20 my-4"></div>

                {/* --- Bottom Section: Wallet --- */}
                <div className="relative z-10 flex justify-between items-center mb-2">
                   <div className="flex items-center space-x-2">
                     <div className="bg-white/20 text-white p-1.5 rounded-lg backdrop-blur-sm"><Banknote size={16}/></div>
                     <h3 className="text-xs font-black text-white/95">วงเงินเครดิตคงเหลือ</h3>
                   </div>
                   <button onClick={() => setIsCartModalOpen(true)} className="text-[10px] font-bold text-white bg-white/10 px-2.5 py-1.5 rounded-lg border border-white/20 hover:bg-white/20 transition-colors backdrop-blur-sm">ประวัติวงเงิน</button>
                </div>

                <div className="relative z-10 flex items-baseline mb-4">
                   <span className="text-3xl font-black text-white tracking-tight drop-shadow-sm">฿{totalCreditBalance.toLocaleString()}</span>
                   {maxTotalCredit > totalCreditBalance && (
                     <span className="text-xs text-white/70 font-bold ml-2">/ ฿{maxTotalCredit.toLocaleString()}</span>
                   )}
                </div>

                <div className="relative z-10 flex space-x-2 mt-2">
                   <button 
                     onClick={() => {
                        showToast('ฟีเจอร์นี้อยู่ระหว่างการพัฒนา กรุณาติดต่อหน้าร้าน');
                     }}
                     className="flex-1 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 text-[11px] font-black py-3 rounded-xl shadow-sm active:scale-95 transition-all flex items-center justify-center space-x-1.5"
                   >
                     <QrCode size={14}/><span>ชำระด้วยเครดิต</span>
                   </button>
                   <button 
                     onClick={() => setIsWalletTopUpOpen(true)}
                     className={`flex-1 bg-white hover:bg-gray-50 text-[11px] font-black py-3 rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center space-x-1.5 ${customerData.isApproved ? 'text-orange-600' : 'text-indigo-600'}`}
                   >
                     <ArrowDownToLine size={14}/><span>เติมเครดิต</span>
                   </button>
                </div>
              </div>

              <button
                onClick={() => setActiveNav('orders')}
                className="w-full bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-md transition-all mt-6 mb-2"
              >
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 group-hover:scale-110 transition-transform">
                        <ReceiptText size={20} />
                    </div>
                    <div className="text-left">
                        <h3 className="text-sm font-black text-gray-800">ประวัติคำสั่งซื้อ</h3>
                        <p className="text-[10px] text-gray-500">ดูรายการสั่งซื้อและการจัดส่งทั้งหมด</p>
                    </div>
                </div>
                <ChevronRight size={20} className="text-gray-400 group-hover:text-orange-500 transition-colors" />
              </button>

              {/* 🌟 ที่อยู่จัดส่งสินค้ามาตรฐาน (เชื่อมตรงกับระบบหน้าชำระเงินและระบบขนส่งคลินิก) 🌟 */}
              {(() => {
                const stdAddr = extractCustomerStandardAddress(customerData || {});
                const formattedAddr = formatStandardAddress(stdAddr, { includeRecipient: false });
                return (
                  <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 mb-2">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-sm font-black text-gray-800 flex items-center">
                        <MapPin size={18} className="mr-2 text-blue-500" /> ที่อยู่จัดส่งสินค้า
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsAddressModalOpen(true)}
                        className="text-[10px] text-blue-600 font-bold bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors active:scale-95"
                      >
                        {formattedAddr ? 'แก้ไขที่อยู่' : 'เพิ่มที่อยู่'}
                      </button>
                    </div>
                    {formattedAddr ? (
                      <div className="text-xs text-gray-700 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/80 relative overflow-hidden">
                        <div className="absolute left-0 top-0 w-1 h-full bg-blue-500"></div>
                        <div className="font-bold text-gray-900 pb-1.5 mb-1.5 border-b border-slate-200/80 flex items-center justify-between">
                          <span>{stdAddr.name || customerData?.name || '-'}</span>
                          <span className="font-mono text-gray-500 font-normal">{stdAddr.phone || customerData?.phone || ''}</span>
                        </div>
                        <p className="leading-relaxed text-gray-600">{formattedAddr}</p>
                      </div>
                    ) : (
                      <div className="text-center py-4 bg-gray-50 rounded-xl border border-gray-200 border-dashed">
                        <p className="text-[11px] text-gray-500 mb-2">ยังไม่ได้บันทึกที่อยู่สำหรับจัดส่งสินค้า</p>
                        <button
                          type="button"
                          onClick={() => setIsAddressModalOpen(true)}
                          className="text-[11px] bg-white border border-blue-200 text-blue-600 px-3.5 py-1.5 rounded-lg font-bold shadow-2xs hover:bg-blue-50 active:scale-95 transition-all"
                        >
                          + เพิ่มที่อยู่จัดส่งมาตรฐาน
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* 🎁 ชวนเพื่อนรับรางวัล 2 ต่อ + โบนัสขั้นบันได */}
              {featureFlags.referral !== false && (
                <ReferralHubCard customerData={customerData} showToast={showToast} />
              )}

              {/* 🌟 ซื้ออีกครั้ง — แสดงเฉพาะหน้าบัญชีหน้านี้หน้าเดียว (กรองราคา 0 และรายการเสริมออก) 🌟 */}
              {buyAgainItems.filter(p => Number(p.price) > 0).length > 0 && (
              <div className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-100 mb-2">
                  <h3 className="text-[13px] font-black text-rose-500 flex items-center mb-3"><HistoryIcon size={16} className="mr-1.5"/> ซื้ออีกครั้ง</h3>
                  <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1 snap-x">
                      {buyAgainItems.filter(p => Number(p.price) > 0).slice(0, 20).map((prod, idx) => (
                      <div key={idx} onClick={() => setSelectedProduct(prod)} className="snap-start shrink-0 w-[76px] bg-gray-50 rounded-xl border border-rose-100 p-1.5 shadow-sm flex flex-col relative hover:border-rose-300 transition-all cursor-pointer active:scale-95">
                          <div className="absolute -top-1 -right-1 bg-rose-500 text-white text-[7px] font-black px-1.5 py-[2px] rounded-full z-10 shadow-sm border border-white leading-none">ซื้อซ้ำ</div>
                          <div className="w-full aspect-square bg-white rounded-md overflow-hidden mb-1 flex items-center justify-center relative">
                              {prod.image ? (
                                  <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                              ) : (
                                  <div className={`w-full h-full flex items-center justify-center ${prod.type === 'course' ? 'bg-teal-50 text-teal-300' : 'bg-blue-50 text-blue-300'}`}>
                                      {prod.type === 'course' ? <HeartPulse size={16} /> : <ShoppingBag size={16} />}
                                  </div>
                              )}
                          </div>
                          <h4 className="font-bold text-gray-800 text-[8px] line-clamp-2 leading-[1.15] mb-0.5 min-h-[18px] flex items-center justify-center text-center">{prod.name}</h4>
                          <span className={`font-black text-[9px] text-center ${prod.type === 'course' ? 'text-teal-600' : 'text-blue-600'}`}>฿{Number(prod.price || 0).toLocaleString()}</span>
                      </div>
                      ))}
                  </div>
              </div>
              )}

              {/* Filter Tabs for History */}
              <div className="mt-5 mb-2">
                <div className="flex justify-between items-center mb-2 px-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-black text-gray-700 uppercase tracking-wider flex items-center">
                      <Database size={13} className="mr-1.5 text-indigo-500"/> ประวัติการสะสมยอด
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsMemberCardModalOpen(true)}
                      className="text-[10px] font-bold text-teal-700 bg-white hover:bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-lg flex items-center gap-1 transition-all active:scale-95 shadow-2xs cursor-pointer"
                      title="ดูบัตรสะสมยอด (ตารางสะสมยอดสินค้า)"
                    >
                      <FileText size={11} className="text-teal-600" />
                      <span>บัตรสะสมยอด</span>
                    </button>
                  </div>
                  <span className="text-[10px] font-bold text-gray-500">
                    {historyFilterTab === 'product' && `สินค้า ${productPurchases.length} รายการ (฿${(customerData.productAccumulatedAmount || 0).toLocaleString()})`}
                    {historyFilterTab === 'course' && `คอร์ส ${coursePurchases.length} รายการ (฿${(customerData.courseAccumulatedAmount || 0).toLocaleString()})`}
                    {historyFilterTab === 'all' && `รวม ${allPurchases.length} รายการ (฿${customerData.realAccumulatedAmount.toLocaleString()})`}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1 bg-gray-200/60 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setHistoryFilterTab('product')}
                    className={`py-1.5 rounded-lg transition-all text-center text-[11px] ${historyFilterTab === 'product' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    🛍️ สินค้า ({productPurchases.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryFilterTab('course')}
                    className={`py-1.5 rounded-lg transition-all text-center text-[11px] ${historyFilterTab === 'course' ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    💆 คอร์ส ({coursePurchases.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHistoryFilterTab('all')}
                    className={`py-1.5 rounded-lg transition-all text-center text-[11px] ${historyFilterTab === 'all' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    📋 ทั้งหมด ({allPurchases.length})
                  </button>
                </div>
              </div>

              {activeHistoryList.length > 0 ? activeHistoryList.map((p, i) => {
                const isBerq = p._isSpent;
                const amt = p._itemAmount || 0;
                return (
                <div key={i} className="bg-white rounded-[20px] p-3.5 shadow-sm border border-gray-100 flex items-center justify-between relative overflow-hidden">
                  <div className={`absolute left-0 top-0 w-1.5 h-full ${p._isProduct ? 'bg-orange-500' : p._isCourse ? 'bg-teal-500' : 'bg-indigo-400'}`}></div>
                  <div className="flex-1 pl-2 pr-2">
                    <h4 className="font-bold text-gray-800 text-sm leading-tight mb-1">{getFuzzyKey(p, ["สินค้า", "รายการ", "ชื่อคอส", "col_18", "col_16"]) || '-'}</h4>
                    <div className="flex flex-wrap items-center gap-1 text-[10px]">
                       <span className="font-mono text-gray-400">{getFuzzyKey(p, "วันที่")}</span>
                       {p._isProduct && <span className="bg-orange-50 text-orange-600 border-orange-200 font-bold px-1.5 py-0.5 rounded border">🛍️ สินค้า (นับ VIP)</span>}
                       {p._isCourse && <span className="bg-teal-50 text-teal-700 border-teal-200 font-bold px-1.5 py-0.5 rounded border">💆 คอร์ส</span>}
                       {isBerq && <span className="bg-indigo-50 text-indigo-600 border-indigo-200 font-bold px-1.5 py-0.5 rounded border">✂️ {getFuzzyKey(p, "ประเภท")}</span>}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`font-black text-sm ${isBerq ? 'text-indigo-600' : p._isProduct ? 'text-orange-600' : 'text-teal-700'}`}>
                      {isBerq ? `- ฿${amt.toLocaleString()}` : `+ ฿${amt.toLocaleString()}`}
                    </span>
                  </div>
                </div>
                );
              }) : (
                <div className="text-center py-10 bg-white rounded-2xl border border-gray-100">
                  <ShoppingBag size={32} className="mx-auto text-gray-200 mb-2"/>
                  <p className="text-xs text-gray-400 font-bold">ไม่มีรายการในหมวดนี้</p>
                </div>
              )}
              
              {/* คู่มือแนะนำฟีเจอร์ & ทัวร์สอนใช้งานแอป */}
              <button
                type="button"
                onClick={() => setShowOnboardingBoard(true)}
                className="w-full rounded-[20px] p-4 shadow-md border border-amber-300/60 flex items-center justify-between mt-4 group active:scale-95 transition-all text-left text-white"
                style={{ background: 'linear-gradient(135deg, #0D1938 0%, #1B2D5B 100%)' }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-amber-300 shrink-0">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <p className="font-black text-sm text-amber-200">คู่มือแนะนำฟีเจอร์ &amp; สอนใช้งานแอป</p>
                    <p className="text-[11px] text-slate-300">เปิดดูบอร์ดแนะนำและทัวร์สอนใช้งาน 5 ขั้นตอน</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-amber-300 group-hover:translate-x-0.5 transition-transform" />
              </button>

              {/* ศูนย์ช่วยเหลือลูกค้า */}
              <button 
                onClick={() => setIsHelpCenterOpen(true)}
                className="w-full bg-white rounded-[20px] p-4 shadow-sm border border-gray-100 flex items-center justify-between mt-4 group active:scale-95 transition-all"
              >
                 <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                       <HelpCircle size={20} />
                    </div>
                    <div className="text-left">
                       <h4 className="font-bold text-gray-800 text-sm">ศูนย์ช่วยเหลือลูกค้า</h4>
                       <p className="text-[10px] text-gray-500">วิธีใช้งานแอป นโยบาย และติดต่อแอดมิน</p>
                    </div>
                 </div>
                 <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
              </button>

              {/* 🗑️ ลบบัญชีและข้อมูลส่วนตัว (รองรับข้อกำหนด Apple App Store Guideline 5.1.1(v) & PDPA) */}
              {!customerData?.isGuest && (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteAccountDone(false);
                    setShowDeleteAccountModal(true);
                  }}
                  className="w-full bg-white rounded-[20px] p-4 shadow-sm border border-rose-100 flex items-center justify-between mt-3 group active:scale-95 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-xl group-hover:bg-rose-600 group-hover:text-white transition-colors">
                      <AlertCircle size={20} />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-rose-600 text-sm">ขอลบบัญชีและข้อมูลส่วนตัว</h4>
                      <p className="text-[10px] text-gray-500">ยกเลิกการเชื่อมต่อบัญชีตามสิทธิ์ PDPA</p>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-rose-200 group-hover:text-rose-500 transition-colors" />
                </button>
              )}
            </div>
          )}

        </div>

        {/* 🖥️ DESKTOP DBD REGISTERED & PDPA OFFICIAL FOOTER (>= 1024px) */}
        <footer className="hidden lg:block bg-[#090e2c] text-slate-300 border-t-2 border-amber-400/40 px-8 py-10 mt-10 shrink-0">
          <div className="max-w-7xl mx-auto grid grid-cols-3 gap-8 text-xs leading-relaxed">
            <div className="space-y-1.5">
              <div className="text-sm font-black text-amber-300">ศูนย์ความงามไอริสเกาะสมุย</div>
              <p className="text-slate-300">
                ศูนย์ความงามและจำหน่ายผลิตภัณฑ์ดูแลผิวสมุนไพรธรรมชาติ เกาะสมุย บริการสั่งซื้อออนไลน์และจองคิวทรีทเม้นต์อย่างเป็นทางการ
              </p>
              <p className="text-slate-400 pt-1">
                <strong>ที่อยู่:</strong> 1/51 หมู่6 ถ.ทวีราษฎร์ภักดี ต.บ่อผุด อ.เกาะสมุย จ.สุราษฎร์ธานี 84320<br />
                <strong>โทร:</strong> 081-509-3284 &nbsp;|&nbsp; <strong>LINE OA:</strong> @mfm3842n<br />
                <strong>อีเมล (DPO):</strong> siancom52@gmail.com &nbsp;|&nbsp; <strong>เวลาทำการ:</strong> เปิดบริการ 11:00 – 21:00 น. (ปิดทุกวันอังคาร)
              </p>
            </div>
            <div className="space-y-1.5">
              <div className="text-sm font-black text-amber-300">ข้อมูลการสั่งซื้อ &amp; นโยบาย (DBD / PDPA)</div>
              <div className="flex flex-col gap-1">
                <a href="https://irisnatures.com/about-contact-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">• เกี่ยวกับเรา • วิธีสั่งซื้อ • ช่องทางติดต่อ</a>
                <a href="https://irisnatures.com/privacy-policy-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">• นโยบายความเป็นส่วนตัว (PDPA)</a>
                <a href="https://irisnatures.com/terms-and-conditions-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">• ข้อกำหนดและเงื่อนไขการใช้บริการ</a>
                <a href="https://irisnatures.com/shipping-return-policy-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">• นโยบายการจัดส่งและการคืนสินค้า</a>
                <a href="https://irisnatures.com/cookie-policy-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">• นโยบายการใช้คุกกี้</a>
                <a href="https://irisnatures.com/medical-disclaimer-iris/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">• คำชี้แจงผลิตภัณฑ์และบริการ</a>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-black text-amber-300">ความน่าเชื่อถือ &amp; ความปลอดภัย</div>
              <div className="p-3 rounded-xl bg-white/5 border border-amber-400/25 text-[11px] space-y-1">
                <div className="font-bold text-emerald-300">✓ พาณิชย์อิเล็กทรอนิกส์ (DBD Registered Ready)</div>
                <div className="text-slate-300">🔒 เข้ารหัสความปลอดภัย SSL/HTTPS 100%</div>
                <div className="text-slate-300">🛡️ คุ้มครองข้อมูลส่วนบุคคลตาม พ.ร.บ. PDPA พ.ศ. 2562</div>
              </div>
              <div className="text-[11px] text-slate-400 pt-1">
                © {new Date().getFullYear()} ศูนย์ความงามไอริสเกาะสมุย สงวนลิขสิทธิ์
              </div>
            </div>
          </div>
        </footer>

        {/* --- BOTTOM NAVIGATION BAR (Mobile Only < 1024px) --- */}
        {!(showTarotModal || showRunCampaignModal || showMoleFortuneModal || showRadioModal || showWeatherModal || showTvModal || showDailyGlowModal || showSamuiHubModal || showLuckyColorModal || showMysteryDealModal || showGlowDiaryModal || showAiChatModal || showSpaGameModal || showBubbleGameModal || showAcneGameModal) && (
        <div className="lg:hidden fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-xl border-t border-gray-200/60 pb-safe z-40">
          <div className="flex justify-between items-center px-1 h-[70px] relative">
             <button data-tour-id="nav-home" onClick={() => setActiveNav('home')} className={`flex flex-col items-center justify-center w-full py-2 space-y-1 transition-colors ${activeNav === 'home' ? 'text-teal-600' : 'text-gray-400 hover:text-gray-600'}`}>
                <div className={`p-1.5 rounded-xl transition-all ${activeNav === 'home' ? 'bg-teal-50' : ''}`}><Ticket size={22} className={activeNav === 'home' ? 'fill-teal-100/50' : ''} /></div><span className="text-[9px] font-bold">คอร์สของฉัน</span>
             </button>
             <button data-tour-id="nav-shop" onClick={() => setActiveNav('shop')} className={`flex flex-col items-center justify-center w-full py-2 space-y-1 transition-colors relative ${activeNav === 'shop' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'}`}>
                <div className={`p-1.5 rounded-xl transition-all ${activeNav === 'shop' ? 'bg-emerald-50' : ''}`}><ShoppingBag size={22} className={activeNav === 'shop' ? 'fill-emerald-100/50' : ''} /></div><span className="text-[9px] font-bold">ร้านค้า</span>
             </button>
             
             {/* กึ่งกลาง จองคิว */}
             <div className="relative -top-6 flex justify-center w-full max-w-[80px]">
                <button 
                  data-tour-id="nav-booking"
                  onClick={() => setActiveNav('booking')}
                  className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-[0_10px_25px_rgba(37,99,235,0.4)] transition-transform hover:scale-105 relative border-4 border-white"
                >
                  <CalendarDays size={24} />
                </button>
             </div>

             <button data-tour-id="nav-privileges" onClick={() => setActiveNav('privileges')} className={`flex flex-col items-center justify-center w-full py-2 space-y-1 transition-colors relative ${activeNav === 'privileges' ? 'text-pink-600' : 'text-gray-400 hover:text-gray-600'}`}>
                <div className={`p-1.5 rounded-xl transition-all ${activeNav === 'privileges' ? 'bg-pink-50' : ''}`}><Gift size={22} className={activeNav === 'privileges' ? 'text-pink-500' : ''} /></div><span className="text-[9px] font-bold">สิทธิพิเศษ</span>
             </button>
             <button data-tour-id="nav-profile" onClick={() => setActiveNav('profile')} className={`flex flex-col items-center justify-center w-full py-2 space-y-1 transition-colors ${activeNav === 'profile' ? 'text-indigo-600' : 'text-gray-400 hover:text-gray-600'}`}>
                <div className={`p-1.5 rounded-xl transition-all ${activeNav === 'profile' ? 'bg-indigo-50' : ''}`}><User size={22} className={activeNav === 'profile' ? 'fill-indigo-100/50' : ''} /></div>
                <span className="text-[9px] font-bold">บัญชี/ยอดสะสม</span>
             </button>
          </div>
        </div>
        )}

        {/* --- PRIVILEGES SUB-FEATURE MODALS (Mounted outside z-10 main container so bottom nav never overlaps) --- */}
        <TarotReadingModal
          isOpen={showTarotModal}
          onClose={() => setShowTarotModal(false)}
          customerData={customerData}
          showToast={showToast}
          onNavigateShop={() => setActiveNav('shop')}
        />

        <RunForGlowModal
          isOpen={showRunCampaignModal}
          onClose={() => setShowRunCampaignModal(false)}
          customerData={customerData}
          showToast={showToast}
          onOpenRegister={() => setIsVipRegistrationOpen(true)}
          onGoToBooking={() => setActiveNav('booking')}
        />

        {featureFlags.irisRadio !== false && (
          <IrisRadioPlayer
            isOpen={showRadioModal}
            onClose={() => setShowRadioModal(false)}
            onOpen={() => setShowRadioModal(true)}
          />
        )}

        <SamuiWeatherModal
          isOpen={showWeatherModal}
          onClose={() => setShowWeatherModal(false)}
          onNavigateShop={() => setActiveNav('shop')}
          onOpenRunCampaign={featureFlags.runCampaign !== false ? () => setShowRunCampaignModal(true) : null}
        />

        <IrisTvVideoModal
          isOpen={showTvModal}
          onClose={() => setShowTvModal(false)}
        />

        <DailyGlowCheckInModal
          isOpen={showDailyGlowModal}
          onClose={() => setShowDailyGlowModal(false)}
          customerData={customerData}
          showToast={showToast}
          onOpenWeather={() => setShowWeatherModal(true)}
          onNavigateShop={() => setActiveNav('shop')}
        />

        <SamuiQuickHubModal
          isOpen={showSamuiHubModal}
          onClose={() => setShowSamuiHubModal(false)}
        />

        <DailyLuckyColorModal
          isOpen={showLuckyColorModal}
          onClose={() => setShowLuckyColorModal(false)}
          onGoToBooking={() => setActiveNav('booking')}
        />

        <DailyMysteryDealModal
          isOpen={showMysteryDealModal}
          onClose={() => setShowMysteryDealModal(false)}
          customerData={customerData}
          showToast={showToast}
          onNavigateShop={() => setActiveNav('shop')}
          onGoToBooking={() => setActiveNav('booking')}
        />

        <GlowDiaryModal
          isOpen={showGlowDiaryModal}
          onClose={() => setShowGlowDiaryModal(false)}
          customerData={customerData}
          showToast={showToast}
        />

        <IrisAiChatModal
          isOpen={showAiChatModal}
          onClose={() => setShowAiChatModal(false)}
          customerData={customerData}
          dbProducts={dbProducts}
          allShopMasterCourses={allShopMasterCourses}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          onOpenAdminChat={() => setShowChat(true)}
          onGoToBooking={() => setActiveNav('booking')}
          onNavigateShop={() => setActiveNav('shop')}
          showToast={showToast}
        />

        <IrisFacialSpaGameModal
          isOpen={showSpaGameModal}
          onClose={() => setShowSpaGameModal(false)}
          onGoToBooking={() => setActiveNav('booking')}
          showToast={showToast}
        />

        <IrisBubbleShooterModal
          isOpen={showBubbleGameModal}
          onClose={() => setShowBubbleGameModal(false)}
          showToast={showToast}
        />

        <IrisAcneExtractionGameModal
          isOpen={showAcneGameModal}
          onClose={() => setShowAcneGameModal(false)}
          onGoToBooking={() => setActiveNav('booking')}
          showToast={showToast}
        />

        <IrisMoleFortuneModal
          isOpen={showMoleFortuneModal}
          onClose={() => setShowMoleFortuneModal(false)}
          onOpenBooking={() => setActiveNav('booking')}
        />

        <BalancePaymentModal
          shopModal={debtPayModal}
          setShopModal={setDebtPayModal}
          parseNumber={parseNumber}
          totalInternalCredit={parseNumber(customerData?.totalCreditValue || customerData?.totalInternalCredit || 0)}
          paymentMethod={debtPayMethod}
          setPaymentMethod={setDebtPayMethod}
          availableBranches={getAvailableBranches()}
          paymentBranch={debtPayBranch}
          setPaymentBranch={setDebtPayBranch}
          showToast={showToast}
          slipImage={debtSlipImage}
          handleSlipChange={handleDebtSlipChange}
          handleBalancePaymentSubmit={handleBalancePaymentSubmit}
          isSubmittingOrder={isSubmittingDebtPay}
        />

        {/* --- DETAIL MODALS --- */}
        {showDeleteAccountModal && (
          <div
            className="fixed inset-0 z-[135] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget && !deletingAccount) setShowDeleteAccountModal(false);
            }}
          >
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl space-y-4">
              {deleteAccountDone ? (
                <div className="text-center space-y-3 py-2">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle size={28} />
                  </div>
                  <h3 className="text-base font-black text-slate-900">รับคำขอลบบัญชีเรียบร้อยแล้ว</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    ระบบได้บันทึกคำขอลบบัญชีและออกจากระบบให้คุณเรียบร้อยแล้ว เจ้าหน้าที่จะดำเนินการลบข้อมูลส่วนบุคคลตามกฎหมาย PDPA ภายใน 7 วันทำการค่ะ
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteAccountModal(false);
                      handleWebPhoneLogout();
                    }}
                    className="w-full py-3 rounded-2xl bg-[#0f1b4c] text-white text-sm font-black"
                  >
                    ตกลง
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                      <AlertCircle size={22} />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900">ยืนยันขอลบบัญชีผู้ใช้?</h3>
                      <p className="text-[11px] text-slate-500">การดำเนินการนี้ไม่สามารถย้อนกลับได้</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed bg-rose-50/70 border border-rose-100 rounded-2xl p-3">
                    เมื่อยืนยัน ระบบจะออกจากระบบบนอุปกรณ์นี้ และส่งคำขอลบบัญชีพร้อมข้อมูลการเชื่อมต่อแอปของคุณ (เบอร์โทร / การแจ้งเตือน) ให้เจ้าหน้าที่ดำเนินการตามสิทธิ์ PDPA ค่ะ
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={deletingAccount}
                      onClick={() => setShowDeleteAccountModal(false)}
                      className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      disabled={deletingAccount}
                      onClick={async () => {
                        setDeletingAccount(true);
                        try {
                          await addDoc(getAppCollection('account_deletion_requests'), {
                            customerId: String(customerData?.id || ''),
                            customerName: String(getFuzzyKey(customerData, 'ชื่อ') || customerData?.name || ''),
                            phone: String(customerData?.phone || getFuzzyKey(customerData, 'เบอร์โทร') || ''),
                            lineUserId: String(customerData?.lineUserId || ''),
                            requestedAt: new Date().toISOString(),
                            status: 'pending',
                          });
                          setDeleteAccountDone(true);
                        } catch (err) {
                          console.error('Delete account request failed:', err);
                          setDeleteAccountDone(true);
                        } finally {
                          setDeletingAccount(false);
                        }
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black disabled:opacity-60"
                    >
                      {deletingAccount ? 'กำลังดำเนินการ...' : 'ยืนยันลบบัญชี'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <NotificationsDrawer
          isOpen={showNotifications}
          onClose={() => setShowNotifications(false)}
          notifications={notifications}
          unreadCount={unreadCount}
          onMarkRead={markRead}
          onMarkAllRead={markAllRead}
          onSelectNotification={handleSelectNotification}
          pushStatus={pushStatus}
          pushEnabling={pushEnabling}
          onEnablePush={enablePushNotifications}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onTestSound={testIrisSound}
        />

        <ChatDrawer
          isOpen={showChat}
          onClose={() => setShowChat(false)}
          roomId={chatRoomId}
          customerData={customerData}
          pendingProductCard={pendingChatProduct}
          onClearPendingProduct={() => setPendingChatProduct(null)}
          recentOrders={dbOrders.filter((o) => {
            if (!customerData || customerData.isGuest) return false;
            const cPhone = String(customerData?.phone || getFuzzyKey(customerData, ['เบอร์โทร', 'phone']) || '').replace(/\D/g, '');
            const oPhone = String(o.customerPhone || o.phone || '').replace(/\D/g, '');
            return (customerData.id && o.customerId === customerData.id) || (cPhone && oPhone && oPhone.endsWith(cPhone.slice(-9)));
          })}
          onOpenProductById={(pid) => {
            const found = dbProducts.find((p) => String(p.id) === String(pid));
            if (found) {
              setSelectedProduct({ ...found, type: 'product' });
            } else {
              setActiveNav('shop');
            }
          }}
          onGoToOrders={() => setActiveNav('orders')}
        />

        {selectedProduct && (
          <ProductDetailModal
            selectedProduct={selectedProduct}
            isCartOpen={isCartModalOpen}
            setSelectedProduct={setSelectedProduct}
            activeImageIndex={activeImageIndex}
            setActiveImageIndex={setActiveImageIndex}
            isLoadingSubItems={isLoadingSubItems}
            subItems={subItems}
            selectedVariation={selectedVariation}
            setSelectedVariation={setSelectedVariation}
            groupedSelections={groupedSelections}
            setGroupedSelections={setGroupedSelections}
            handleModalAddToCart={handleModalAddToCart}
            handleModalBuyNow={(overrideOpt, selectedAddons = []) => {
                if (handleModalAddToCart(overrideOpt, selectedAddons)) {
                    setSelectedProduct(null);
                    setIsCartModalOpen(true);
                }
            }}
            MOCK_COUPONS={systemCoupons}
            onChatAboutProduct={(prod) => {
              setSelectedProduct(null);
              setPendingChatProduct(prod);
              setShowChat(true);
            }}
          />
        )}

        {/* --- CART CHECKOUT MODAL --- */}
        {isCartModalOpen && (
          <CartCheckoutModal
             isOpen={isCartModalOpen}
             onClose={() => setIsCartModalOpen(false)}
             onOpenWalletTopUp={() => setIsWalletTopUpOpen(true)}
             cart={cart}
             updateCartQty={adjustCartQty}
             removeFromCart={removeFromCart}
             addToCart={handleAddToCart}
             recommendedProducts={(dbProducts || [])
               .filter(p => {
                 const name = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim();
                 const code = String(getFuzzyKey(p, ["รหัส", "col_1", "sku"]) || '').trim().toUpperCase();
                 const status = String(getFuzzyKey(p, ["สถานะ", "status", "การใช้งาน"]) || '').trim();
                 if (!name || p.isStoreUseOnly || p.showInCustomerApp === false) return false;
                 if (status === 'ร่าง' || status === 'draft' || status === 'ปิดใช้งาน' || status === 'ปิด' || status === 'ไม่แสดง' || status === 'ซ่อน') return false;
                 if (code.startsWith('F-') || code.startsWith('MACH-')) return false;
                 const rawPrice = parseNumber(getFuzzyKey(p, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]));
                 return rawPrice > 0;
               })
               .slice(0, 14)
               .map(p => {
                 const rawPrice = parseNumber(getFuzzyKey(p, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]));
                 const memberPrice = computeFinalPrice(p, true, ["ราคาขายเต็ม", "ราคาปกติ", "ราคา", "col_6"]);
                 const isUsingMemberPrice = Boolean(customerData?.isApproved && memberPrice > 0 && memberPrice < rawPrice);
                 const imgRaw = getFuzzyKey(p, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || p.image || '';
                 const image = typeof imgRaw === 'string' && imgRaw.startsWith('http') ? imgRaw.split(/[\n, ]+/)[0] : '';
                 return {
                   ...p,
                   id: p.id,
                   name: String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || p.name).trim(),
                   price: isUsingMemberPrice ? memberPrice : rawPrice,
                   originalPrice: isUsingMemberPrice ? rawPrice : 0,
                   isUsingMemberPrice,
                   image,
                   type: 'product'
                 };
               })}
             totals={calculateCartTotals()}
             customerData={customerData}
             onRequestVIPUpgrade={() => {
               setIsCartModalOpen(false);
               setIsVipRegistrationOpen(true);
             }}
             lineProfile={lineProfile}
             MOCK_COUPONS={systemCoupons}
             dbBranches={dbBranches}
             omiseConfig={omiseConfig}
             bnplSummary={bnplSummary}
             onConfirmOrder={async (orderData) => {
                try {
                  console.log('Order submitted:', orderData);
                  
                  const customDateObj = new Date();
                  const cName = customerData ? String(getFuzzyKey(customerData, "ชื่อ")) : 'ลูกค้าทั่วไป';
                  const cPhone = customerData?.phone || customerData?.cleanPhone || '';
                  const custCleanPhone = cPhone.replace(/[^0-9]/g, '');
                  const orderNo = `LIFF${Date.now().toString().slice(-6)}`;
                  const dateStr = customDateObj.toLocaleDateString('th-TH');
                  const timeStr = customDateObj.toLocaleTimeString('th-TH', { hour12: false, hour: '2-digit', minute: '2-digit' });
                  const targetLineUid = lineProfile?.userId || customerData?.lineUid || customerData?.col_35 || '';

                  // 🌟 ตรวจสอบว่าชำระเงินสำเร็จทันที หรือยอดเป็น ฿0 (คูปอง 100% / สิทธิ์ฟรี) หรือตัดวงเงินเครดิต
                  const isInstantPaid = Number(orderData.finalPrice || 0) === 0 || 
                      orderData.paymentMethod === 'credit' || 
                      (orderData.paymentMethod === 'omise' && !orderData.isPending) ||
                      (!orderData.isPending && String(orderData.paymentMethod || '').startsWith('omise_'));

                  if (isInstantPaid) {
                      const batch = writeBatch(db);

                      // Deduct credit by creating a history record
                      if (orderData.paymentMethod === 'credit' && orderData.finalPrice > 0) {
                          const activeCourses = (customerData?.courses || []).filter(c => c.status === 'ยังคงเหลือ');
                          let remainingToDeduct = orderData.finalPrice;
                          for (const c of activeCourses) {
                              if (remainingToDeduct <= 0) break;
                              const available = c.computedRemainCredit || 0;
                              if (available <= 0) continue;
                              const deductAmt = Math.min(available, remainingToDeduct);
                              
                              const historyRef = doc(getAppCollection('histories'));
                              batch.set(historyRef, {
                                  "วันที่": dateStr,
                                  "เวลา": timeStr,
                                  "ชื่อลูกค้า": cName,
                                  "เบอร์โทร": cPhone,
                                  "cleanPhone": custCleanPhone,
                                  "เลขที่ใบคอส": c.courseRefKey || String(getFuzzyKey(c, ["เลขที่ใบคอส", "col_3"])),
                                  "อ้างอิง": orderNo,
                                  "ประเภท": "เบิกใช้เครดิต",
                                  "ยอดเงิน": String(deductAmt),
                                  "รายละเอียด": `ใช้เครดิตชำระสินค้าออนไลน์ผ่านแอป ${orderNo}`,
                                  "สาขา": orderData.selectedBranch || "สาขาเฉวง"
                              });
                              remainingToDeduct -= deductAmt;
                          }
                      }

                      // Create courses for purchased courses/services/single_courses
                      for (const item of orderData.cart) {
                          const isCourseItem = item.type === 'course' || item.type === 'single_course' || item.category === 'ลงเครื่อง' || item.isAddon || item.isCourse || item.sessions;
                          if (isCourseItem) {
                              for (let i = 0; i < (item.qty || 1); i++) {
                                  const courseNo = `IC${Date.now().toString().slice(-6)}${i}`;
                                  const courseRef = doc(getAppCollection('courses'));
                                  
                                  const courseTotalQty = String(
                                      item.sessions || 
                                      item.selectedPromoOption?.sessions || 
                                      item.promoOption?.sessions || 
                                      getFuzzyKey(item.originalItem, ["จำนวนครั้ง", "col_7"]) || 
                                      "1"
                                  );
                                  let creditReceived = String(
                                      item.credit || 
                                      getFuzzyKey(item.originalItem, ["เครดิตที่ได้รับ", "เครดิตที่ได้", "ยอดเครดิต", "เครดิต", "วงเงินคอร์ส", "col_14"]) || 
                                      "0"
                                  );
                                  if (parseNumber(creditReceived) === 0 && String(item.name).match(/(เติมเงิน|เครดิต|วงเงิน|ฝากเงิน|voucher)/i)) {
                                      creditReceived = String(item.price);
                                  }

                                  let expireDateStr = "";
                                  if (item.type === 'single_course' || item.category === 'ลงเครื่อง' || item.isAddon || String(courseTotalQty) === '1') {
                                      const expDate = new Date(customDateObj);
                                      expDate.setDate(expDate.getDate() + 7);
                                      const exY = expDate.getFullYear() + 543;
                                      expireDateStr = `${String(expDate.getDate()).padStart(2, '0')}/${String(expDate.getMonth() + 1).padStart(2, '0')}/${exY}`;
                                  }

                                  const courseReceivedItems = String(
                                      item.desc || 
                                      item.items || 
                                      item.selectedPromoOption?.items || 
                                      item.promoOption?.items || 
                                      getFuzzyKey(item.originalItem, ["รายการที่ได้รับ", "col_11"]) || 
                                      ''
                                  );

                                  const coursePaymentLabel = orderData.finalPrice === 0 
                                      ? "สิทธิ์ส่วนลด 100%" 
                                      : (orderData.paymentMethod === 'omise' ? "บัตรเครดิต (Omise)" : (orderData.paymentMethod === 'credit' ? "จ่ายเต็มผ่านเครดิต (LIFF)" : "ชำระออนไลน์"));

                                  const courseData = {
                                      "เบอร์โทร": cPhone,
                                      "col_1": cPhone,
                                      "cleanPhone": custCleanPhone,
                                      "เลขที่ใบคอส": courseNo,
                                      "col_2": courseNo,
                                      "วันที่ซื้อ": dateStr,
                                      "col_3": dateStr,
                                      "ผู้ซื้อคอส": cName,
                                      "col_9": cName,
                                      "ชื่อคอส": item.name,
                                      "col_8": item.name,
                                      "สาขาที่ซื้อ": orderData.selectedBranch || "สาขาเฉวง",
                                      "ราคา": String(item.price),
                                      "col_13": String(item.price),
                                      "เครดิตที่ได้รับ": creditReceived,
                                      "col_14": creditReceived,
                                      "จำนวนครั้งที่ได้": courseTotalQty,
                                      "col_10": courseTotalQty,
                                      "col_4": courseTotalQty,
                                      "ยอดค้างชำระ": "0",
                                      "ยอดชำระแล้วทั้งหมด": String(item.price),
                                      "ครั้งที่ใช้": "0",
                                      "col_5": "0",
                                      "ครั้งที่เหลือดิบ": courseTotalQty,
                                      "col_33": courseTotalQty,
                                      "สถานะ": "ยังคงเหลือ",
                                      "col_6": "ยังคงเหลือ",
                                      "ประเภทการชำระ": coursePaymentLabel,
                                      "รายการที่ได้รับ": courseReceivedItems,
                                      "col_11": courseReceivedItems,
                                      "ฟรีบัตรสมาชิก": String(getFuzzyKey(item.originalItem, ["ฟรีบัตรสมาชิก"]) || 'ไม่'),
                                      "claimedItems": [],
                                      "createdAt": customDateObj.toISOString(),
                                      "promoOption": item.selectedPromoOption || item.promoOption || null,
                                      "orderNo": orderNo,
                                      "refOrderNo": orderNo
                                  };
                                  if (expireDateStr) courseData["วันหมดอายุ"] = expireDateStr;
                                  batch.set(courseRef, courseData);

                                  const historyRef = doc(getAppCollection('histories'));
                                  batch.set(historyRef, {
                                      "วันที่": dateStr,
                                      "ชื่อลูกค้า": cName,
                                      "col_2": cName,
                                      "เบอร์โทร": cPhone,
                                      "col_3": cPhone,
                                      "cleanPhone": custCleanPhone,
                                      "หมายเลขคำสั่งซื้อ": orderNo,
                                      "ประเภท": "ซื้อคอร์ส",
                                      "col_4": "ซื้อคอร์ส",
                                      "สถานะ": "เรียบร้อย",
                                      "สินค้า": item.name,
                                      "col_18": item.name,
                                      "ยอดเงิน": String(item.price),
                                      "col_19": String(item.price),
                                      "สาขา": orderData.selectedBranch || "สาขาเฉวง",
                                      "อ้างอิง": courseNo,
                                      "col_6": courseNo
                                  });
                              }
                          } else if (item.type === 'product') {
                              // We can also record history for product purchases just in case
                              const historyRef = doc(getAppCollection('histories'));
                              batch.set(historyRef, {
                                  "วันที่": dateStr,
                                  "ชื่อลูกค้า": cName,
                                  "เบอร์โทร": cPhone,
                                  "cleanPhone": custCleanPhone,
                                  "หมายเลขคำสั่งซื้อ": orderNo,
                                  "ประเภท": "ซื้อสินค้า",
                                  "สถานะ": "เรียบร้อย",
                                  "สินค้า": item.name,
                                  "จำนวน": String(item.qty),
                                  "ยอดเงิน": String(item.price * item.qty),
                                  "สาขา": orderData.selectedBranch || "สาขาเฉวง"
                              });
                          }
                      }

                      // 🌟 บันทึกลงคอลเลกชัน orders เพื่อให้ Admin Dashboard และ POS เห็นสถานะสำเร็จ + ตัดสต็อกเข้า POS อัตโนมัติทันที
                      const cleanCart = (orderData.cart || []).map(item => {
                          const cleaned = { ...item };
                          Object.keys(cleaned).forEach(key => cleaned[key] === undefined && delete cleaned[key]);
                          return cleaned;
                      });
                      const rawBranchLabel = String(orderData.selectedBranch || 'สาขาเฉวง');
                      const normBranch = rawBranchLabel.replace(/^สาขา/, '').trim() || 'เฉวง';
                      const hasOrderProducts = cleanCart.some(i => i.type === 'product');
                      const stdShippingStr = hasOrderProducts
                          ? (orderData.shippingAddress || normalizeShippingAddressString(orderData.deliveryInfo))
                          : '';
                      const summaryTitle = cleanCart.length > 0
                          ? cleanCart.map(i => `${i.name || 'สินค้า'} x${i.qty || 1}`).join(', ')
                          : 'รายการสั่งซื้อออนไลน์';
                      const finalAmt = Number(orderData.finalPrice || 0);
                      const isCreditPay = orderData.paymentMethod === 'credit' && finalAmt > 0;
                      const posPaymentLabel = finalAmt === 0
                          ? 'สิทธิ์ส่วนลด 100%'
                          : (isCreditPay ? 'เบิกใช้เครดิต' : 'โอนเงิน');

                      // 🌟 ตัดสต็อกสินค้าใน Firestore products ทันทีสำหรับออเดอร์ที่ชำระเงินแล้ว (ไม่ตัดซ้ำตอนแอดมินกดดู)
                      if (hasOrderProducts) {
                          const deductMap = new Map();
                          cleanCart.filter(i => i.type === 'product').forEach(item => {
                              const pId = String(item.productId || item.id || '').trim();
                              const matchedProd = (dbProducts || []).find(p =>
                                  (pId && p.id === pId) ||
                                  (item.name && String(getFuzzyKey(p, ['ชื่อสินค้า', 'col_2']) || '').trim() === String(item.name).trim())
                              );
                              if (matchedProd?.id) {
                                  deductMap.set(matchedProd.id, (deductMap.get(matchedProd.id) || 0) + (Number(item.qty) || 1));
                              }
                          });
                          deductMap.forEach((deductQty, prodId) => {
                              const matchedProd = (dbProducts || []).find(p => p.id === prodId);
                              if (!matchedProd) return;
                              const nextStockByBranch = { ...(matchedProd.stock_by_branch || {}) };
                              const curBr = nextStockByBranch[normBranch] !== undefined
                                  ? Number(nextStockByBranch[normBranch]) || 0
                                  : parseNumber(getFuzzyKey(matchedProd, ['จำนวนคงเหลือ', 'สต็อก', 'col_4']));
                              nextStockByBranch[normBranch] = Math.max(0, curBr - deductQty);
                              const nextTotal = Object.keys(nextStockByBranch).length > 0
                                  ? Object.values(nextStockByBranch).reduce((s, v) => s + (Number(v) || 0), 0)
                                  : Math.max(0, parseNumber(getFuzzyKey(matchedProd, ['จำนวนคงเหลือ', 'สต็อก', 'col_4'])) - deductQty);
                              batch.update(doc(getAppCollection('products'), prodId), {
                                  stock_by_branch: nextStockByBranch,
                                  "จำนวนคงเหลือ": String(nextTotal)
                              });
                          });
                      }

                      const orderRef = doc(getAppCollection('orders'));
                      batch.set(orderRef, {
                          orderNo: orderNo,
                          customerId: customerData?.id || null,
                          customerName: cName,
                          customerPhone: cPhone,
                          cleanPhone: custCleanPhone,
                          lineUid: targetLineUid,
                          courseName: summaryTitle,
                          itemName: summaryTitle,
                          qty: String(cleanCart.reduce((sum, i) => sum + (Number(i.qty) || 1), 0)),
                          cartItems: cleanCart,
                          price: String(isCreditPay ? 0 : finalAmt),
                          totalPrice: finalAmt,
                          originalPrice: String(orderData.baseTotal ?? finalAmt),
                          discount: String(orderData.discountAmount || 0),
                          creditPaidAmount: isCreditPay ? finalAmt : 0,
                          isCreditPaid: isCreditPay,
                          isCreditRequisition: isCreditPay,
                          paymentMethod: posPaymentLabel,
                          paymentGateway: finalAmt === 0 ? 'free_discount' : orderData.paymentMethod,
                          splitPayment: {
                              cash: 0,
                              transfer: (!isCreditPay && finalAmt > 0) ? finalAmt : 0,
                              credit: isCreditPay ? finalAmt : 0,
                              cod: 0
                          },
                          slipImage: orderData.slipImage || '',
                          status: 'สำเร็จ',
                          source: 'LIFF',
                          channel: 'liff',
                          orderChannel: 'liff',
                          courseCreated: true,
                          stockDeducted: true,
                          chargeId: orderData.chargeId || '',
                          shippingAddress: stdShippingStr,
                          ...(hasOrderProducts && orderData.shippingDetails ? { shippingDetails: orderData.shippingDetails } : {}),
                          ...(hasOrderProducts && orderData.shippingMethod ? { shippingMethod: orderData.shippingMethod } : {}),
                          ...(hasOrderProducts && orderData.linemanInfo ? { linemanInfo: orderData.linemanInfo } : {}),
                          ...(hasOrderProducts && orderData.storeDeliveryInfo ? { storeDeliveryInfo: orderData.storeDeliveryInfo } : {}),
                          branch: normBranch,
                          createdAt: customDateObj.toISOString(),
                          updatedAt: customDateObj.toISOString()
                      });

                      if (hasOrderProducts && customerData?.id && orderData.deliveryInfo) {
                          batch.update(doc(getAppCollection('customers'), customerData.id), {
                              ...buildCustomerAddressFirestorePayload(orderData.deliveryInfo),
                              updatedAt: customDateObj.toISOString()
                          });
                      }

                      await batch.commit();

                      // 🌟 ส่งข้อความแจ้งเตือนคำสั่งซื้อเข้าห้องแชท LINE ของลูกค้าทันที
                      if (targetLineUid && !String(targetLineUid).includes('mock')) {
                          sendOrderLineNotification({
                              orderNo: orderNo,
                              id: orderNo,
                              cartItems: cleanCart,
                              totalPrice: orderData.finalPrice,
                              price: orderData.finalPrice,
                              paymentMethod: orderData.finalPrice === 0 ? 'สิทธิ์ส่วนลด 100%' : orderData.paymentMethod
                          }, 'ชำระเงินแล้ว', targetLineUid).catch(err => console.error("Line notify err:", err));
                      }

                      setIsCartModalOpen(false);
                      setCart([]);
                      if (orderData.qrCodeUri) {
                          setPromptpayQRData({ url: orderData.qrCodeUri, orderId: orderNo, chargeId: orderData.chargeId });
                      } else {
                          showToast('ชำระเงินและเพิ่มคอร์สเข้าสู่ระบบเรียบร้อยแล้วค่ะ! ✨');
                      }
                      setOrderSuccessData({
                          orderNo: orderNo,
                          dateStr: dateStr,
                          timeStr: timeStr,
                          cart: orderData.cart || [],
                          finalPrice: orderData.finalPrice,
                          paymentMethod: orderData.paymentMethod,
                          hasCourses: (orderData.cart || []).some(i => i.type === 'course' || i.type === 'single_course' || i.category === 'ลงเครื่อง' || i.isAddon || i.isCourse),
                          hasProducts: (orderData.cart || []).some(i => i.type === 'product'),
                          isInstant: true,
                          selectedBranch: orderData.selectedBranch || 'สาขาเฉวง',
                          deliveryInfo: orderData.deliveryInfo
                      });
                      return { success: true, orderId: orderNo };
                  } else {
                      const batch = writeBatch(db);
                      
                      // Remove undefined values from cart to prevent Firestore errors
                      const cleanCart = orderData.cart.map(item => {
                          const cleaned = { ...item };
                          Object.keys(cleaned).forEach(key => cleaned[key] === undefined && delete cleaned[key]);
                          return cleaned;
                      });

                      // 1. Create order for Admin Dashboard & POS to manage automatically
                      const rawBranchLabel = String(orderData.selectedBranch || 'สาขาเฉวง');
                      const normBranch = rawBranchLabel.replace(/^สาขา/, '').trim() || 'เฉวง';
                      const hasOrderProducts = cleanCart.some(i => i.type === 'product');
                      const stdShippingStr = hasOrderProducts
                          ? (orderData.shippingAddress || normalizeShippingAddressString(orderData.deliveryInfo))
                          : '';
                      const summaryTitle = cleanCart.length > 0
                          ? cleanCart.map(i => `${i.name || 'สินค้า'} x${i.qty || 1}`).join(', ')
                          : 'รายการสั่งซื้อออนไลน์';
                      const grandTotalAmt = Number(orderData.finalPrice || 0);
                      const isCodOrder = orderData.paymentMethod === 'cod';
                      const isStoreBnplOrder = orderData.paymentMethod === 'store_bnpl' && Boolean(orderData.bnplPlan);
                      const codFeeAmt = isCodOrder ? Number(orderData.codFee || 0) : 0;
                      const shippingFeeAmt = Number(orderData.shippingFee || 0);
                      // ยอดขายสุทธิของคลินิก (ไม่รวมค่าส่งและค่าธรรมเนียม COD)
                      const productSalesAmt = Math.max(
                          0,
                          Number(orderData.netProductPrice ?? (grandTotalAmt - codFeeAmt - shippingFeeAmt))
                      );
                      const orderRef = doc(getAppCollection('orders'));
                      const orderStatus = isCodOrder
                          ? 'เตรียมจัดส่ง'
                          : (orderData.isPending ? 'รอชำระเงิน' : 'รอตรวจสอบ');
                      batch.set(orderRef, {
                          orderNo: orderNo,
                          customerId: customerData?.id || null,
                          customerName: cName,
                          customerPhone: cPhone,
                          cleanPhone: custCleanPhone,
                          lineUid: targetLineUid,
                          courseName: summaryTitle,
                          itemName: summaryTitle,
                          qty: String(cleanCart.reduce((sum, i) => sum + (Number(i.qty) || 1), 0)),
                          cartItems: cleanCart,
                          price: String(productSalesAmt),
                          totalPrice: productSalesAmt,
                          grandTotal: grandTotalAmt,
                          originalPrice: String(orderData.baseTotal ?? productSalesAmt),
                          discount: String(orderData.discountAmount || 0),
                          shippingFee: shippingFeeAmt,
                          codFee: codFeeAmt,
                          isCod: isCodOrder,
                          isStoreBnpl: isStoreBnplOrder,
                          bnplTerms: isStoreBnplOrder ? orderData.bnplPlan.terms : 0,
                          codAmount: isCodOrder ? grandTotalAmt : 0,
                          paymentMethod: isCodOrder
                              ? 'เก็บเงินปลายทาง (COD)'
                              : isStoreBnplOrder
                                  ? `แบ่งจ่ายกับร้าน (${orderData.bnplPlan.terms} งวด)`
                                  : (orderData.paymentMethod === 'cash' ? 'จ่ายหน้าคลินิก' : 'โอนเงิน'),
                          paymentGateway: orderData.paymentMethod,
                          splitPayment: { cash: 0, transfer: 0, credit: 0, cod: isCodOrder ? productSalesAmt : 0 },
                          slipImage: orderData.slipImage || '',
                          status: orderStatus,
                          source: 'LIFF',
                          channel: 'liff',
                          orderChannel: 'liff',
                          courseCreated: false,
                          stockDeducted: false,
                          chargeId: orderData.chargeId || '',
                          shippingAddress: stdShippingStr,
                          ...(hasOrderProducts && orderData.shippingDetails ? { shippingDetails: orderData.shippingDetails } : {}),
                          ...(hasOrderProducts && orderData.shippingMethod ? { shippingMethod: orderData.shippingMethod } : {}),
                          ...(hasOrderProducts && orderData.linemanInfo ? { linemanInfo: orderData.linemanInfo } : {}),
                          ...(hasOrderProducts && orderData.storeDeliveryInfo ? { storeDeliveryInfo: orderData.storeDeliveryInfo } : {}),
                          branch: normBranch,
                          createdAt: customDateObj.toISOString(),
                          updatedAt: customDateObj.toISOString()
                      });

                      if (hasOrderProducts && customerData?.id && orderData.deliveryInfo) {
                          batch.update(doc(getAppCollection('customers'), customerData.id), {
                              ...buildCustomerAddressFirestorePayload(orderData.deliveryInfo),
                              updatedAt: customDateObj.toISOString()
                          });
                      }

                      // 2. Create history record for Customer App so it shows in 'Orders' immediately
                      const historyRef = doc(getAppCollection('histories'));
                      const mainItemName = orderData.cart.length > 0 ? orderData.cart[0].name + (orderData.cart.length > 1 ? ` และอื่นๆ (+${orderData.cart.length-1})` : '') : 'รายการสั่งซื้อ';
                      
                      batch.set(historyRef, {
                          "วันที่": dateStr,
                          "เวลา": timeStr,
                          "ชื่อลูกค้า": cName,
                          "เบอร์โทร": cPhone,
                          "cleanPhone": custCleanPhone,
                          "หมายเลขคำสั่งซื้อ": orderNo,
                          "ประเภท": orderData.cart.some(i => i.type === 'product') ? "สั่งซื้อสินค้า" : "สั่งซื้อคอร์ส",
                          "สถานะ": orderStatus,
                          "สินค้า": mainItemName,
                          "ยอดเงิน": String(productSalesAmt),
                          "codFee": codFeeAmt,
                          "codAmount": isCodOrder ? grandTotalAmt : 0,
                          "สาขา": normBranch,
                          "cartItems": cleanCart,
                          "slipImage": orderData.slipImage || '',
                          "chargeId": orderData.chargeId || '',
                          "shippingAddress": stdShippingStr,
                          ...(hasOrderProducts && orderData.shippingDetails ? { shippingDetails: orderData.shippingDetails } : {}),
                          ...(hasOrderProducts && orderData.shippingMethod ? { shippingMethod: orderData.shippingMethod } : {}),
                          ...(hasOrderProducts && orderData.linemanInfo ? { linemanInfo: orderData.linemanInfo } : {}),
                          ...(hasOrderProducts && orderData.storeDeliveryInfo ? { storeDeliveryInfo: orderData.storeDeliveryInfo } : {})
                      });

                      // 2.5 Create store_installments contract when customer chooses Store BNPL
                      if (isStoreBnplOrder && orderData.bnplPlan) {
                          const plan = orderData.bnplPlan;
                          const instRef = doc(getAppCollection('store_installments'));
                          const instRows = (plan.schedule || []).map((s) => ({
                              no: s.no,
                              amount: Number(s.amount || 0),
                              dueDate: s.dueDate,
                              status: s.no === 1 ? 'pending_verify' : 'unpaid',
                              slipImage: s.no === 1 ? (orderData.slipImage || '') : '',
                              paidAt: null,
                          }));
                          batch.set(instRef, {
                              orderNo,
                              orderId: orderRef.id,
                              customerId: customerData?.id || null,
                              customerName: cName,
                              customerPhone: cPhone,
                              cleanPhone: custCleanPhone,
                              lineUid: targetLineUid,
                              branch: normBranch,
                              itemsSummary: summaryTitle,
                              totalAmount: Number(plan.total || productSalesAmt),
                              paidAmount: 0,
                              remainingAmount: Number(plan.total || productSalesAmt),
                              termsCount: plan.terms,
                              intervalDays: plan.intervalDays,
                              status: 'pending_first',
                              installments: instRows,
                              createdAt: customDateObj.toISOString(),
                              updatedAt: customDateObj.toISOString(),
                          });
                      }

                      await batch.commit();

                      // 🌟 ส่งข้อความแจ้งเตือนคำสั่งซื้อเข้าห้องแชท LINE ของลูกค้าทันที
                      if (targetLineUid && !String(targetLineUid).includes('mock')) {
                          sendOrderLineNotification({
                              orderNo: orderNo,
                              id: orderNo,
                              cartItems: cleanCart,
                              totalPrice: orderData.finalPrice,
                              price: orderData.finalPrice,
                              paymentMethod: orderData.paymentMethod
                          }, orderStatus, targetLineUid).catch(err => console.error("Line notify err:", err));
                      }

                      setIsCartModalOpen(false);
                      setCart([]);
                      if (orderData.qrCodeUri) {
                          setPromptpayQRData({ url: orderData.qrCodeUri, orderId: orderNo, chargeId: orderData.chargeId });
                      } else {
                          showToast('ส่งคำสั่งซื้อเรียบร้อยแล้วค่ะ รอแอดมินตรวจสอบสักครู่นะคะ ✨');
                      }
                      setOrderSuccessData({
                          orderNo: orderNo,
                          dateStr: dateStr,
                          timeStr: timeStr,
                          cart: cleanCart || orderData.cart || [],
                          finalPrice: orderData.finalPrice,
                          paymentMethod: orderData.paymentMethod,
                          hasCourses: (orderData.cart || []).some(i => i.type === 'course' || i.type === 'single_course' || i.isCourse),
                          hasProducts: (orderData.cart || []).some(i => i.type === 'product'),
                          isInstant: false,
                          selectedBranch: orderData.selectedBranch || 'สาขาเฉวง',
                          deliveryInfo: orderData.deliveryInfo
                      });
                      return { success: true, orderId: orderNo };
                  }
                } catch(e) {
                  return { success: false, message: e.message };
                }
             }}
          />
        )}

        {/* --- ORDER DETAIL MODAL --- */}
        {selectedOrder && (
          <OrderDetailModal
             selectedOrder={selectedOrder}
             setSelectedOrder={setSelectedOrder}
             confirmCancelOrder={confirmCancelOrder}
             setConfirmCancelOrder={setConfirmCancelOrder}
             parseNumber={parseNumber}
             activeCourses={customerData?.courses || []}
             courses={customerData?.courses || []}
             setShowQR={setShowQR}
             setActiveNav={setActiveNav}
             handleCancelOrder={async (id) => {
                 // Implement cancel order logic here
                 console.log('Cancel order:', id);
                 setConfirmCancelOrder(false);
                 setSelectedOrder(null);
                 alert('ยกเลิกคำสั่งซื้อเรียบร้อยแล้ว (จำลอง)');
             }}
             isActionLoading={false}
             handleReorder={(items) => {
                 // Add all items back to cart
                 items.forEach(item => {
                     setCart(prev => {
                         const existing = prev.find(i => i.id === item.id);
                         if (existing) {
                             return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + (item.qty || 1) } : i);
                         }
                         return [...prev, { ...item, qty: item.qty || 1 }];
                     });
                 });
                 setSelectedOrder(null);
                 setConfirmCancelOrder(false);
                 setIsCartModalOpen(true);
             }}
          />
        )}

        {/* --- 🌟 THANK YOU / ORDER SUCCESS MODAL 🌟 --- */}
        {orderSuccessData && (
          <OrderSuccessModal
            isOpen={!!orderSuccessData}
            onClose={() => setOrderSuccessData(null)}
            orderData={orderSuccessData}
            onViewCourses={() => {
              setOrderSuccessData(null);
              setActiveNav('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onViewOrders={() => {
              setOrderSuccessData(null);
              setActiveNav('orders');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* --- 💳 MY STORE INSTALLMENTS MODAL --- */}
        <MyInstallmentsModal
          isOpen={showInstallmentsModal}
          onClose={() => setShowInstallmentsModal(false)}
          contracts={myInstallments}
          bnplSummary={bnplSummary}
        />

        {/* --- 🌟 SKIN AI MODALS 🌟 --- */}
        <SkinCheckModal
          isOpen={showSkinCheck}
          onClose={() => setShowSkinCheck(false)}
          app={app}
          shopItems={dbProducts.filter(p => p.id).map(p => ({ id: p.id, name: String(getFuzzyKey(p, ["ชื่อสินค้า", "ชื่อ", "name"]) || ''), price: parseNumber(getFuzzyKey(p, ["ราคาขายเต็ม", "ราคา", "col_6"])), type: 'product', image: getFuzzyKey(p, ["รูปภาพ", "รูป", "image", "img"]) }))}
          historyEnabled={featureFlags.skinProgress !== false}
          moleEnabled={featureFlags.moleScan !== false}
          onScanComplete={handleScanComplete}
          onOpenHistory={() => setShowSkinProgress(true)}
          onOpenSurvey={() => setShowSurvey(true)}
          onBookService={() => showToast('ฟีเจอร์จองบริการจากผลวิเคราะห์จะเปิดในเร็วๆ นี้ค่ะ ติดต่อสาขาได้เลย')}
          onAddToCart={(item) => { handleAddToCart({ ...item, price: Number(item.price || 0) }); showToast(`เพิ่ม "${item.name}" ลงตะกร้าแล้ว`); }}
          onGoToShop={() => { setShowSkinCheck(false); setActiveNav('shop'); }}
        />
        <SkinProgressModal
          isOpen={showSkinProgress}
          onClose={() => setShowSkinProgress(false)}
          phone={customerData?.cleanPhone}
          getAppCollection={getAppCollection}
        />

        <HelpCenterModal
          isOpen={isHelpCenterOpen}
          onClose={() => setIsHelpCenterOpen(false)}
        />

        {/* VIP REGISTRATION MODAL */}
        <VipRegistrationModal 
           isOpen={isVipRegistrationOpen} 
           onClose={() => setIsVipRegistrationOpen(false)} 
           customerData={customerData?.isGuest ? null : customerData}
           showToast={showToast}
           dbCustomersRaw={dbCustomersRaw}
        />

        {/* 🌟 MEMBER ACCUMULATION CARD MODAL (ดูหน้าบัตร / หลังบัตร - ตารางสะสมยอดซื้อสินค้า) 🌟 */}
        <MemberCardViewModal
          isOpen={isMemberCardModalOpen}
          customer={customerData}
          products={dbProducts}
          shopName="IrisCare Clinic"
          globalBranch="สาขาเฉวง"
          onClose={() => setIsMemberCardModalOpen(false)}
        />

        {/* 🌟 STANDARD SHIPPING ADDRESS MODAL 🌟 */}
        <AddressModal
          isAddressModalOpen={isAddressModalOpen}
          setIsAddressModalOpen={setIsAddressModalOpen}
          customerData={customerData}
          lineProfile={lineProfile}
          isActionLoading={isActionLoading}
          onSaveStandardAddress={async (addrInput) => {
            setIsActionLoading(true);
            try {
              const isBookPayload = addrInput && Array.isArray(addrInput.addressBook);
              const payload = isBookPayload
                ? buildAddressBookFirestorePayload(addrInput.addressBook)
                : buildCustomerAddressFirestorePayload(addrInput);
              if (customerData?.id) {
                await updateDoc(doc(getAppCollection('customers'), customerData.id), {
                  ...payload,
                  updatedAt: new Date().toISOString(),
                });
              }
              setCustomerData((prev) => (prev ? { ...prev, ...payload } : prev));
              if (!isBookPayload || addrInput.closeModal) {
                setIsAddressModalOpen(false);
              }
              showToast('บันทึกสมุดที่อยู่จัดส่งเรียบร้อยแล้วค่ะ ✨');
            } catch (err) {
              console.error('Save address error:', err);
              showToast('บันทึกที่อยู่ไม่สำเร็จ กรุณาลองใหม่อีกครั้งค่ะ', 'error');
            } finally {
              setIsActionLoading(false);
            }
          }}
        />

        <PromotionModal
           isOpen={isPromotionModalOpen}
           onClose={() => setIsPromotionModalOpen(false)}
        />

        <WalletTopUpModal
          isOpen={isWalletTopUpOpen}
          setIsOpen={setIsWalletTopUpOpen}
          customerData={customerData}
          selectedBranch="สาขาเฉวง"
          availableBranches={getAvailableBranches()}
          PROMPTPAY_CONFIG={{
              "สาขาเฉวง": { id: "0811111111", name: "บจก. ไอริส คลินิก" },
              "สาขาหน้าทอน": { id: "0822222222", name: "บจก. ไอริส คลินิก" }
          }}
          showToast={showToast}
          isActionLoading={isActionLoading}
          setIsActionLoading={setIsActionLoading}
          getAppCollection={getAppCollection}
          onTopUpSuccess={(data) => {
              // This is handled inside WalletTopUpModal, just a callback hook
          }}
        />
        <AIFeedbackModal
          isOpen={showSurvey}
          onClose={() => setShowSurvey(false)}
          customerData={customerData}
          getAppCollection={getAppCollection}
          getAppDoc={getAppDoc}
          showToast={showToast}
        />

        {/* --- TOAST --- */}
        {toast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[300] animate-in fade-in slide-in-from-bottom-4 duration-300 px-4 w-full max-w-md pointer-events-none">
            <div className={`mx-auto px-5 py-3.5 rounded-2xl shadow-2xl flex items-center text-white font-bold text-xs ${toast.type === 'error' ? 'bg-red-500' : 'bg-gray-900'}`}>
              {toast.type === 'error' ? <AlertCircle size={16} className="mr-2 shrink-0"/> : <CheckCircle size={16} className="mr-2 shrink-0"/>}
              <span className="leading-relaxed">{toast.msg}</span>
            </div>
          </div>
        )}

        {/* --- COURSE DETAIL MODAL (เหมือนฝั่งแอดมิน) --- */}
        {selectedCourseDetail && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md">
            <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 border border-gray-100">
               
               {/* Header */}
               <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gradient-to-r from-teal-500 to-emerald-500 text-white relative shrink-0">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl pointer-events-none"></div>
                  <div className="relative z-10">
                     <h2 className="text-xl font-black mb-1 pr-6">{getFuzzyKey(selectedCourseDetail, "ชื่อคอส")}</h2>
                     <p className="font-mono text-white/80 text-[10px]">Ref: {getFuzzyKey(selectedCourseDetail, "เลขที่ใบคอส")}</p>
                  </div>
                  <button onClick={() => setSelectedCourseDetail(null)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 relative z-10 shrink-0"><X size={16}/></button>
               </div>

               <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-gray-50/50">
                  {/* Customer Info & Status */}
                  <div className="grid grid-cols-2 gap-3 mb-5">
                     <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
                         <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden border border-gray-200">
                             {customerData.lineProfilePic ? <img src={customerData.lineProfilePic} alt="Profile" className="w-full h-full object-cover" /> : <User size={20} className="text-gray-400" />}
                         </div>
                        <div className="overflow-hidden">
                            <p className="text-[9px] font-bold text-gray-400 uppercase">ลูกค้า</p>
                            <p className="font-black text-sm text-gray-800 line-clamp-1">{getFuzzyKey(customerData, "ชื่อ")}</p>
                            <p className="text-[10px] font-mono text-gray-500">{customerData.cleanPhone}</p>
                        </div>
                     </div>
                     <div className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 text-right flex flex-col justify-center">
                        <p className="text-[9px] font-bold text-gray-400 uppercase">สถานะปัจจุบัน</p>
                        <p className={`font-black text-lg ${selectedCourseDetail.remaining > 0 ? 'text-teal-600' : 'text-gray-500'}`}>{selectedCourseDetail.remaining > 0 ? 'ยังคงเหลือ' : 'ใช้ครบแล้ว'}</p>
                     </div>
                  </div>
                  
                  {/* Usage Stats */}
                  <div className="flex justify-around items-center border-4 border-gray-800 bg-white rounded-3xl p-4 mb-5 text-center shadow-sm">
                     <div><p className="text-[10px] font-bold text-gray-500 uppercase">ทั้งหมด</p><p className="text-2xl font-black">{parseNumber(getFuzzyKey(selectedCourseDetail, "จำนวนครั้งที่ได้"))}</p></div><div className="w-px h-10 bg-gray-200"></div>
                     <div><p className="text-[10px] font-bold text-teal-600 uppercase">ใช้ไปแล้ว</p><p className="text-2xl font-black text-teal-600">{selectedCourseDetail.totalUsed}</p></div><div className="w-px h-10 bg-gray-200"></div>
                     <div><p className="text-[10px] font-bold text-orange-600 uppercase">คงเหลือ</p><p className="text-3xl font-black text-orange-600">{selectedCourseDetail.remaining}</p></div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-5 bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
                      <div className="flex justify-between text-[10px] font-bold mb-2">
                          <span className="text-gray-600">การใช้บริการ ({Math.round(Math.min(100, Math.max(0, (selectedCourseDetail.totalUsed / Math.max(1, parseNumber(getFuzzyKey(selectedCourseDetail, "จำนวนครั้งที่ได้")))) * 100)))}%)</span>
                          {(() => {
                            const rawExp = String(getFuzzyKey(selectedCourseDetail, ["วันหมดอายุ", "หมดอายุ", "expireDate"]) || '').trim();
                            if (!rawExp || rawExp.startsWith('http') || rawExp.includes('firebasestorage')) return null;
                            return (
                              <span className="flex items-center text-gray-500"><Clock size={10} className="mr-1"/> หมดอายุ: {rawExp}</span>
                            );
                          })()}
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div className="bg-gradient-to-r from-teal-400 to-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, Math.max(0, (selectedCourseDetail.totalUsed / Math.max(1, parseNumber(getFuzzyKey(selectedCourseDetail, "จำนวนครั้งที่ได้")))) * 100))}%` }}></div>
                      </div>
                  </div>

                  {/* 💳 วงเงินเครดิตผลิตภัณฑ์ (Product Credit Wallet) */}
                  {(() => {
                    let totalCredit = parseNumber(
                      selectedCourseDetail.computedTotalCredit || 
                      selectedCourseDetail.credit || 
                      getFuzzyKey(selectedCourseDetail, ["เครดิตที่ได้รับ", "เครดิต", "credit", "วงเงิน", "วงเงินคอร์ส", "col_14", "col_8"]) || 
                      0
                    );
                    if (totalCredit === 0 && selectedCourseDetail.promoOption) {
                      totalCredit = parseNumber(selectedCourseDetail.promoOption.credit || selectedCourseDetail.promoOption.เครดิตที่ได้รับ || selectedCourseDetail.promoOption.วงเงินเครดิต || 0);
                    }
                    if (totalCredit === 0) {
                      const cName = String(getFuzzyKey(selectedCourseDetail, "ชื่อคอส") || '');
                      const cCode = String(getFuzzyKey(selectedCourseDetail, ["รหัสคอส", "col_1", "code"]) || '');
                      const master = dbMasterCourses.find(mc => {
                        if (cCode && (mc.id === cCode || mc.id === cCode.split('-opt_')[0] || String(getFuzzyKey(mc, ["รหัสคอส", "code"]) || '') === cCode)) return true;
                        const mcName = String(getFuzzyKey(mc, ["ชื่อคอส", "col_4"]) || '').trim();
                        if (!mcName) return false;
                        return mcName === cName || cName.startsWith(mcName) || mcName.startsWith(cName.split(' - ')[0]);
                      });
                      if (master && Array.isArray(master.promoOptions)) {
                        const opt = master.promoOptions.find(o => (cCode && cCode.includes(o.id)) || (o.name && cName.includes(o.name)));
                        if (opt) totalCredit = parseNumber(opt.credit || opt.เครดิตที่ได้รับ || opt.วงเงินเครดิต || 0);
                      }
                    }
                    if (totalCredit <= 0) return null;

                    const remainCredit = Number(
                      selectedCourseDetail.computedRemainCredit !== undefined 
                        ? selectedCourseDetail.computedRemainCredit 
                        : totalCredit
                    );
                    const usedCredit = Math.max(0, totalCredit - remainCredit);
                    const usedPercent = Math.min(100, Math.max(0, Math.round((usedCredit / totalCredit) * 100)));

                    return (
                      <div className="mb-5 bg-gradient-to-br from-emerald-600 via-teal-700 to-teal-800 rounded-3xl p-4 sm:p-5 text-white shadow-md shadow-emerald-900/15 relative overflow-hidden">
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2">
                            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-xs">
                              <Banknote size={18} className="text-white" />
                            </div>
                            <div>
                              <h4 className="text-xs font-black text-white leading-tight">วงเงินเครดิตผลิตภัณฑ์</h4>
                              <p className="text-[10px] text-teal-100/90 font-medium">ใช้เบิกและชำระสินค้าในคลินิก</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-extrabold bg-white/20 text-white px-2.5 py-1 rounded-full border border-white/25 backdrop-blur-xs">
                            เครดิตพร้อมใช้
                          </span>
                        </div>

                        <div className="flex justify-around items-center bg-black/20 backdrop-blur-xs rounded-2xl p-3 text-center mb-3 border border-white/10">
                          <div>
                            <p className="text-[9px] font-bold text-white/70 uppercase">วงเงินทั้งหมด</p>
                            <p className="text-base sm:text-lg font-black text-white">฿{totalCredit.toLocaleString()}</p>
                          </div>
                          <div className="w-px h-8 bg-white/20"></div>
                          <div>
                            <p className="text-[9px] font-bold text-white/70 uppercase">ใช้ไปแล้ว</p>
                            <p className="text-base sm:text-lg font-black text-white/90">฿{usedCredit.toLocaleString()}</p>
                          </div>
                          <div className="w-px h-8 bg-white/20"></div>
                          <div>
                            <p className="text-[9px] font-bold text-amber-300 uppercase">คงเหลือ</p>
                            <p className="text-lg sm:text-xl font-black text-amber-300">฿{remainCredit.toLocaleString()}</p>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] font-bold text-teal-100 mb-1">
                          <span>ใช้เครดิตไปแล้ว {usedPercent}%</span>
                          <span className="text-amber-300 font-black">เหลือ ฿{remainCredit.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-white/20 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-amber-300 to-yellow-400 h-full rounded-full transition-all duration-500" 
                            style={{ width: `${usedPercent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* สิ่งที่ได้รับในคอร์ส (แสดงโดยตรง) */}
                  {(() => {
                    const directItems = String(
                      getFuzzyKey(selectedCourseDetail, ["รายการที่ได้รับ", "รายการที่ได้รับในคอร์ส", "items", "col_11", "receivedItems"]) ||
                      selectedCourseDetail.promoOption?.items ||
                      ''
                    ).trim();

                    let itemsToShow = directItems;
                    let masterDesc = '';
                    if (!itemsToShow) {
                      const cName = String(getFuzzyKey(selectedCourseDetail, "ชื่อคอส") || '').trim();
                      const cCode = String(getFuzzyKey(selectedCourseDetail, ["รหัสคอส", "col_1", "code"]) || '').trim();
                      const master = dbMasterCourses.find(mc => {
                        if (cCode && (mc.id === cCode || mc.id === cCode.split('-opt_')[0] || String(getFuzzyKey(mc, ["รหัสคอส", "code"]) || '') === cCode)) return true;
                        const mcName = String(getFuzzyKey(mc, ["ชื่อคอส", "col_4"]) || '').trim();
                        if (!mcName) return false;
                        return mcName === cName || cName.startsWith(mcName) || mcName.startsWith(cName.split(' - ')[0]);
                      });
                      if (master) {
                        if (master.promoOptions && Array.isArray(master.promoOptions)) {
                          const opt = master.promoOptions.find(o => (cCode && cCode.includes(o.id)) || (o.name && cName.includes(o.name)));
                          if (opt && opt.items) itemsToShow = opt.items;
                        }
                        if (!itemsToShow) {
                          itemsToShow = String(getFuzzyKey(master, ["รายการที่ได้รับในคอร์ส", "รายการที่ได้รับ", "receivedItems", "คอร์สย่อย", "col_11"]) || '').trim();
                        }
                        masterDesc = String(getFuzzyKey(master, ["รายละเอียดสินค้า", "รายละเอียด", "desc", "details"]) || '').trim();
                      }
                    }

                    if (!itemsToShow && !masterDesc) return null;

                    return (
                      <div className="mb-5 bg-white p-4 rounded-3xl shadow-sm border border-teal-100/80">
                        <h3 className="font-black text-gray-800 text-xs mb-2.5 flex items-center text-teal-700">
                          <Sparkles size={14} className="mr-1.5 text-teal-500" /> สิ่งที่ได้รับในคอร์ส
                        </h3>
                        {itemsToShow && (
                          <div className="bg-teal-50/60 p-3.5 rounded-2xl border border-teal-100/60 text-xs text-teal-950 leading-relaxed whitespace-pre-line font-medium">
                            {itemsToShow.replace(/\\n/g, '\n')}
                          </div>
                        )}
                        {masterDesc && !itemsToShow && (
                          <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                            {masterDesc.replace(/\\n/g, '\n')}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Actions */}
                  <div className="mb-6 space-y-2">
                     <button onClick={() => { setSelectedCourseDetail(null); setShowQR(selectedCourseDetail); }} className="w-full bg-teal-500 hover:bg-teal-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-teal-500/30 flex items-center justify-center text-base active:scale-95 transition-all"><QrCode className="mr-2"/> รับบริการ / เบิกสินค้า (แสดง QR)</button>
                     
                     <button onClick={() => { 
                        const courseName = String(getFuzzyKey(selectedCourseDetail, "ชื่อคอส") || '').trim();
                        const courseCode = String(getFuzzyKey(selectedCourseDetail, ["รหัสคอส", "col_1", "code"]) || '').trim();
                        const matchingMaster = dbMasterCourses.find(mc => {
                          if (courseCode && (mc.id === courseCode || mc.id === courseCode.split('-opt_')[0] || String(getFuzzyKey(mc, ["รหัสคอส", "code"]) || '') === courseCode)) return true;
                          const mcName = String(getFuzzyKey(mc, ["ชื่อคอส", "col_4"]) || '').trim();
                          if (!mcName) return false;
                          return mcName === courseName || courseName.startsWith(mcName) || mcName.startsWith(courseName.split(' - ')[0]);
                        });

                        const directItems = String(
                          getFuzzyKey(selectedCourseDetail, ["รายการที่ได้รับ", "รายการที่ได้รับในคอร์ส", "items", "col_11", "receivedItems"]) ||
                          selectedCourseDetail.promoOption?.items ||
                          ''
                        ).trim();

                        if (matchingMaster) {
                          let matchedOpt = null;
                          if (matchingMaster.promoOptions && Array.isArray(matchingMaster.promoOptions)) {
                            matchedOpt = matchingMaster.promoOptions.find(o => (courseCode && courseCode.includes(o.id)) || (o.name && courseName.includes(o.name)));
                          }
                          const rawPrice = parseNumber(matchedOpt?.price || getFuzzyKey(matchingMaster, ["ราคา", "ราคาขาย", "col_6", "col_5"]) || matchingMaster.price || getFuzzyKey(selectedCourseDetail, "ราคา") || 0);
                          const desc = String(getFuzzyKey(matchingMaster, ["รายละเอียดสินค้า", "รายละเอียด", "รายละเอียดสินค้า (ถ้ามี)", "description", "details"]) || matchingMaster.desc || '').trim();
                          const credit = parseNumber(getFuzzyKey(matchingMaster, ["เครดิต", "วงเงิน", "credit", "col_8"]) || 0);
                          const itemCat = String(getFuzzyKey(matchingMaster, ["หมวดหมู่", "หมวดสินค้า", "category", "ประเภท", "col_2"]) || 'บริการคลินิก').trim();
                          const validity = String(getFuzzyKey(matchingMaster, ["อายุ", "อายุคอร์ส", "validity", "กำหนดเวลา"]) || '').trim();
                          
                          const vipVal = String(getFuzzyKey(matchingMaster, ["แถม VIP", "แถม VIP Card", "vip", "ฟรีบัตรสมาชิก"]) || '').trim().toLowerCase();
                          const isVip = vipVal === 'true' || vipVal === 'yes' || vipVal === 'ใช่' || vipVal === 'แถม' || vipVal === 'มี';
                          
                          const receivedItems = directItems || matchedOpt?.items || String(getFuzzyKey(matchingMaster, ["รายการที่ได้รับในคอร์ส", "รายการที่ได้รับ", "receivedItems", "คอร์สย่อย"]) || '').trim();

                          const imageStr = String(getFuzzyKey(matchingMaster, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || '').trim();
                          const imagesArray = imageStr.split(/[\n, ]+/).map(s => s.trim()).filter(s => s.startsWith('http'));
                          const finalImages = imagesArray.length > 0 ? imagesArray : (matchingMaster.images || []);
                          const finalImage = finalImages.length > 0 ? (typeof finalImages[0] === 'object' ? finalImages[0].src : finalImages[0]) : '';

                          setSelectedProduct({
                            ...matchingMaster,
                            name: courseName || String(getFuzzyKey(matchingMaster, ["ชื่อคอส", "col_4"]) || matchingMaster.name).trim(),
                            image: finalImage,
                            images: finalImages,
                            price: rawPrice,
                            type: 'course',
                            desc: desc,
                            credit: credit,
                            itemCategory: itemCat,
                            validity: validity,
                            isVip: isVip,
                            receivedItems: receivedItems
                          });
                        } else {
                          const matchingProd = dbProducts.find(p => {
                            const pName = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim();
                            return pName && (pName === courseName || courseName.startsWith(pName));
                          });
                          if (matchingProd) {
                            const rawPrice = parseNumber(getFuzzyKey(matchingProd, ["ราคาขายเต็ม", "ราคาปกติ", "col_6"]) || matchingProd.price || 0);
                            const desc = String(getFuzzyKey(matchingProd, ["รายละเอียดสินค้า", "รายละเอียด", "รายละเอียดสินค้า (ถ้ามี)", "description", "details"]) || matchingProd.description || '').trim();
                            const imageStr = String(getFuzzyKey(matchingProd, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || matchingProd.image || '').trim();
                            const imagesArray = imageStr.split(/[\n, ]+/).map(s => s.trim()).filter(s => s.startsWith('http'));
                            const finalImages = matchingProd.images && matchingProd.images.length > 0 ? matchingProd.images : (imagesArray.length > 0 ? imagesArray : []);
                            const finalImage = finalImages.length > 0 ? (typeof finalImages[0] === 'object' ? finalImages[0].src : finalImages[0]) : '';

                            setSelectedProduct({
                              ...matchingProd,
                              name: String(getFuzzyKey(matchingProd, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || matchingProd.name).trim(),
                              image: finalImage,
                              images: finalImages,
                              price: rawPrice,
                              type: 'product',
                              desc: desc,
                              receivedItems: directItems
                            });
                          } else if (directItems) {
                            setSelectedProduct({
                              id: selectedCourseDetail.id,
                              name: courseName,
                              price: parseNumber(getFuzzyKey(selectedCourseDetail, "ราคา") || 0),
                              type: 'course',
                              desc: `จำนวนครั้งทั้งหมด: ${getFuzzyKey(selectedCourseDetail, "จำนวนครั้งที่ได้")} ครั้ง`,
                              receivedItems: directItems
                            });
                          } else {
                            alert("ไม่พบรายละเอียดเพิ่มเติมของคอร์สนี้ในระบบ");
                          }
                        }
                     }} className="w-full bg-white text-gray-700 py-3 rounded-2xl font-bold border border-gray-200 shadow-sm flex items-center justify-center text-sm active:scale-95 transition-all hover:bg-gray-50"><Info className="mr-2" size={16}/> ดูรายละเอียดสิ่งที่ได้รับในคอร์ส</button>
                      
                      <button 
                        type="button"
                        onClick={() => {
                          const hList = getCourseUsageHistories(selectedCourseDetail);
                          setViewingCoursePhotos({ course: selectedCourseDetail, histories: hList, selectedIndex: 0 });
                        }} 
                        className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-white py-3 rounded-2xl font-bold shadow-sm flex items-center justify-center text-sm active:scale-95 transition-all mt-2.5"
                      >
                        <Camera className="mr-2" size={16} /> ดูรูปก่อน - หลังจากการใช้คอร์ส
                      </button>
                  </div>

                  {/* History - รูปแบบตารางเหมือนฝั่งแอดมิน */}
                  <div className="flex items-center justify-between mb-3">
                     <h3 className="font-black text-gray-800 flex items-center text-sm">
                        <HistoryIcon size={16} className="mr-2 text-gray-400"/> ประวัติการรับบริการ / หักเครดิตสินค้า
                     </h3>
                     <span className="text-[10px] text-gray-400 font-bold sm:hidden">(เลื่อนซ้าย-ขวาเพื่อดูลายเซ็น)</span>
                  </div>

                  <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-6">
                     {(() => {
                         const refKey = String(getFuzzyKey(selectedCourseDetail, ["เลขที่ใบคอส", "col_2"]) || selectedCourseDetail.courseRefKey || selectedCourseDetail.id || '').trim();
                         const orderNo = String(selectedCourseDetail.orderNo || selectedCourseDetail.refOrderNo || getFuzzyKey(selectedCourseDetail, "หมายเลขคำสั่งซื้อ") || '').trim();

                         const histories = (customerData.history || []).filter(h => {
                            const hRef = String(getFuzzyKey(h, ["เลขที่ใบคอส", "col_6", "อ้างอิง"]) || '').trim();
                            const hOrder = String(getFuzzyKey(h, ["หมายเลขคำสั่งซื้อ", "Order", "Ref", "เลขที่บิล"]) || '').trim();
                            if (refKey && hRef && (hRef === refKey || hRef.includes(refKey) || refKey.includes(hRef))) return true;
                            if (orderNo && hOrder && hOrder === orderNo) return true;
                            return false;
                         });

                         const buyDate = String(getFuzzyKey(selectedCourseDetail, ["วันที่ซื้อ", "วันที่", "col_3"]) || '-');
                         const buyBranch = String(getFuzzyKey(selectedCourseDetail, ["สาขาที่ซื้อ", "สาขา"]) || 'เฉวง');
                         const totalSessions = parseNumber(getFuzzyKey(selectedCourseDetail, "จำนวนครั้งที่ได้")) || 1;
                         const coursePrice = parseNumber(getFuzzyKey(selectedCourseDetail, ["ราคา", "ราคาคอร์ส", "col_13"]) || 0);

                         const usageHistories = histories.filter(h => {
                            const t = String(getFuzzyKey(h, "ประเภท") || '');
                            return t.includes('ใช้') || t.includes('เบิก') || t.includes('ตัด') || t.includes('บริการ');
                         });

                         const parseSig = (sig) => {
                             if (!sig) return null;
                             if (typeof sig !== 'string') return null;
                             if (sig.startsWith('http') || sig.startsWith('data:image')) return sig;
                             if (sig.includes('ประวัติการใช้บริการ_Images') || sig.includes('_Images')) {
                                 return `https://crm.irisnatures.com/ประวัติการใช้บริการ_Images/${sig.split(/[/\\]/).pop()}`;
                             }
                             if (sig.match(/\.(jpeg|jpg|gif|png|webp)$/i) || sig.includes('.รูปลูกค้า.') || sig.includes('signature')) {
                                 return `https://crm.irisnatures.com/uploads/customer_photos/${sig.split(/[/\\]/).pop()}`;
                             }
                             return sig;
                         };

                         const isImg = (s) => s && typeof s === 'string' && (s.startsWith('http') || s.startsWith('data:image'));

                         const VerifiedSig = () => (
                             <div className="flex flex-col items-center justify-center w-full h-full">
                                 <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center mb-1 shadow-inner">
                                     <ShieldCheck size={14} className="text-emerald-600" />
                                 </div>
                                 <span className="text-[8px] font-bold text-emerald-700 uppercase tracking-wide">Verified</span>
                             </div>
                         );

                         return (
                             <div className="overflow-x-auto">
                                 <table className="w-full text-xs text-left border-collapse min-w-[560px]">
                                     <thead>
                                         <tr className="bg-gray-50/80 border-b border-gray-100">
                                             <th className="py-3 px-4 font-black text-gray-500 whitespace-nowrap text-[10px] uppercase tracking-wider w-28">วันที่ / เวลา</th>
                                             <th className="py-3 px-4 font-black text-gray-500 text-[10px] uppercase tracking-wider min-w-[180px]">รายการที่ใช้บริการ</th>
                                             <th className="py-3 px-4 font-black text-gray-500 text-center whitespace-nowrap text-[10px] uppercase tracking-wider w-28">ยอดเบิก / มูลค่า</th>
                                             <th className="py-3 px-4 font-black text-gray-500 text-center whitespace-nowrap text-[10px] uppercase tracking-wider w-32">ลายเซ็นลูกค้า</th>
                                             <th className="py-3 px-4 font-black text-gray-500 text-center whitespace-nowrap text-[10px] uppercase tracking-wider w-32">ลายเซ็นพนักงาน</th>
                                         </tr>
                                     </thead>
                                     <tbody className="divide-y divide-gray-100">
                                         {/* แถวเปิดคอร์สเริ่มต้น */}
                                         <tr className="hover:bg-slate-50/60 transition-all">
                                             <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                 <div className="font-mono text-gray-600 text-[11px] font-bold bg-gray-100/70 inline-block px-2 py-0.5 rounded-lg border border-gray-100">
                                                     {buyDate}
                                                 </div>
                                             </td>
                                             <td className="py-3 px-4 align-middle">
                                                 <div className="font-bold text-gray-800 text-xs mb-1">เปิดคอร์สสำเร็จ</div>
                                                 <div className="flex flex-wrap items-center gap-1.5">
                                                     <span className="text-[9px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md font-bold border border-emerald-100 shadow-sm">
                                                         +{totalSessions} ครั้ง
                                                     </span>
                                                     <span className="text-[10px] text-gray-400">
                                                         สาขา {buyBranch} {orderNo ? `(บิล #${orderNo})` : ''}
                                                     </span>
                                                 </div>
                                             </td>
                                             <td className="py-3 px-4 align-middle text-center">
                                                 <span className="text-gray-300 font-bold">-</span>
                                             </td>
                                             <td className="py-2.5 px-4 align-middle text-center">
                                                 <div className="bg-gray-50/60 rounded-xl p-1.5 border border-gray-100 min-h-[52px] w-[100px] mx-auto flex items-center justify-center">
                                                     <VerifiedSig />
                                                 </div>
                                             </td>
                                             <td className="py-2.5 px-4 align-middle text-center">
                                                 <div className="bg-gray-50/60 rounded-xl p-1.5 border border-gray-100 min-h-[52px] w-[100px] mx-auto flex items-center justify-center">
                                                     <VerifiedSig />
                                                 </div>
                                             </td>
                                         </tr>

                                         {/* แถวประวัติการตัดคอร์ส / รับบริการจริง */}
                                         {usageHistories.map((h, i) => {
                                             const deductValue = parseNumber(getFuzzyKey(h, ["ยอดสินค้า", "ยอดจัดซื้อ", "ยอดเงิน", "ยอดเบิก", "ยอด", "col_19"]));
                                             const productQty = String(getFuzzyKey(h, ["จำนวนสินค้าที่เบิก", "จำนวนเบิก", "จำนวนสินค้า"]) || '');
                                             const usedQty = parseNumber(getFuzzyKey(h, ["จำนวน", "จำนวนที่ใช้", "ตัดคอร์ส", "col_15"])) || 1;
                                             const actionName = String(getFuzzyKey(h, ["รายการ", "สินค้า", "col_23", "col_18"]) || 'ตัดคอร์สผ่านระบบ POS');
                                             const hTime = getFuzzyKey(h, ["เวลา", "time"]);

                                             const cSig = getFuzzyKey(h, ["ลายเซนต์ลูกค้า", "ลายเซ็นลูกค้า", "ลายเซ็นต์ลูกค้า", "customerSignature", "ลายมือชื่อลูกค้า"]);
                                             const sSig = getFuzzyKey(h, ["ลายเซนต์เจ้าหน้าที่", "ลายเซ็นเจ้าหน้าที่", "ลายเซ็นต์เจ้าหน้าที่", "ลายเซนต์พนักงาน", "ลายเซ็นพนักงาน", "staffSignature"]);
                                             const cSigParsed = parseSig(cSig);
                                             const sSigParsed = parseSig(sSig);

                                             return (
                                                 <tr key={i} className="hover:bg-slate-50/60 transition-all">
                                                     <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                         <div className="font-mono text-gray-600 text-[11px] font-bold bg-gray-100/70 inline-block px-2 py-0.5 rounded-lg border border-gray-100">
                                                             {String(getFuzzyKey(h, ["วันที่", "col_1"]) || '-')}
                                                         </div>
                                                         {hTime && <div className="text-[9px] text-gray-400 font-mono mt-0.5">{hTime}</div>}
                                                     </td>
                                                     <td className="py-3 px-4 align-middle">
                                                         {(() => {
                                                             const displayAction = (actionName === 'ตัดคอร์สผ่านระบบ POS' && Array.isArray(h.usedServices) && h.usedServices.length > 0)
                                                                 ? h.usedServices.join(', ')
                                                                 : actionName;
                                                             return (
                                                                 <>
                                                                     <div className="font-bold text-gray-800 text-xs mb-1 leading-relaxed">{displayAction}</div>
                                                                     {Array.isArray(h.usedServices) && h.usedServices.length > 0 && displayAction !== h.usedServices.join(', ') && (
                                                                         <div className="flex flex-wrap gap-1 mb-1">
                                                                             {h.usedServices.map((srv, sIdx) => (
                                                                                 <span key={sIdx} className="text-[9px] bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded font-medium border border-teal-100">
                                                                                     {srv}
                                                                                 </span>
                                                                             ))}
                                                                         </div>
                                                                     )}
                                                                 </>
                                                             );
                                                         })()}
                                                         <div className="flex flex-wrap items-center gap-1.5">
                                                             <span className="text-[9px] bg-white text-gray-600 px-2 py-0.5 rounded-md font-bold border border-gray-200 shadow-sm">
                                                                 หัก {usedQty} ครั้ง
                                                             </span>
                                                             <button
                                                                 type="button"
                                                                 onClick={() => setViewingCoursePhotos({ course: selectedCourseDetail, histories: [h], selectedIndex: 0 })}
                                                                 className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-teal-50 text-teal-700 border border-teal-200 hover:bg-teal-100 transition-colors shadow-2xs"
                                                             >
                                                                 <Camera size={11} /> ดูรูปก่อน-หลัง
                                                             </button>
                                                         </div>
                                                     </td>
                                                     <td className="py-3 px-4 align-middle text-center">
                                                         {(deductValue > 0 || productQty) ? (
                                                             <div className="mx-auto flex flex-col items-center justify-center bg-orange-50/80 border border-orange-200/60 px-2 py-0.5 rounded-xl w-max">
                                                                 <span className="text-[8px] text-orange-500 font-bold uppercase tracking-wider">{productQty ? 'ราคาสินค้า' : 'วงเงินที่เบิก'}</span>
                                                                 <span className="text-xs font-black text-orange-700 leading-none">฿{deductValue.toLocaleString()}</span>
                                                                 {productQty && <span className="text-[9px] font-bold text-orange-500 mt-0.5">{productQty} ชิ้น</span>}
                                                             </div>
                                                         ) : (
                                                             <span className="text-gray-300 font-bold">-</span>
                                                         )}
                                                     </td>
                                                     <td className="py-2.5 px-4 align-middle text-center">
                                                         <div className="bg-gray-50/60 rounded-xl p-1 border border-gray-100 min-h-[52px] w-[100px] mx-auto flex items-center justify-center relative overflow-hidden">
                                                             {cSigParsed ? (
                                                                 isImg(cSigParsed) ? (
                                                                     <img src={cSigParsed} alt="Customer Sig" className="max-h-10 w-full object-contain mix-blend-multiply" onError={(e) => { e.target.style.display='none'; if(e.target.nextSibling) e.target.nextSibling.style.display='flex'; }} />
                                                                 ) : <VerifiedSig />
                                                             ) : <span className="text-gray-300 text-[10px] font-bold">-</span>}
                                                             <div className="hidden w-full h-full"><VerifiedSig /></div>
                                                         </div>
                                                     </td>
                                                     <td className="py-2.5 px-4 align-middle text-center">
                                                         <div className="bg-gray-50/60 rounded-xl p-1 border border-gray-100 min-h-[52px] w-[100px] mx-auto flex items-center justify-center relative overflow-hidden">
                                                             {sSigParsed ? (
                                                                 isImg(sSigParsed) ? (
                                                                     <img src={sSigParsed} alt="Staff Sig" className="max-h-10 w-full object-contain mix-blend-multiply" onError={(e) => { e.target.style.display='none'; if(e.target.nextSibling) e.target.nextSibling.style.display='flex'; }} />
                                                                 ) : <VerifiedSig />
                                                             ) : <span className="text-gray-300 text-[10px] font-bold">-</span>}
                                                             <div className="hidden w-full h-full"><VerifiedSig /></div>
                                                         </div>
                                                     </td>
                                                 </tr>
                                             );
                                         })}
                                     </tbody>
                                 </table>
                             </div>
                         );
                     })()}
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* --- COURSE BEFORE/AFTER PHOTOS MODAL --- */}
        {viewingCoursePhotos && (() => {
          const { course, histories = [] } = viewingCoursePhotos;
          const cName = getFuzzyKey(course, "ชื่อคอส") || 'คอร์สของฉัน';
          const cRef = getFuzzyKey(course, ["เลขที่ใบคอส", "col_2"]) || '';

          const sessionsWithPhotos = histories.map((h, idx) => {
            const photos = getHistoryPhotos(h);
            return {
              sessionNo: idx + 1,
              history: h,
              photos,
              hasPhotos: photos.before.length > 0 || photos.after.length > 0,
              date: getFuzzyKey(h, ["วันที่", "col_1"]) || '-',
              time: getFuzzyKey(h, ["เวลา", "time"]) || '',
              staff: getFuzzyKey(h, ["พนักงาน", "ผู้ให้บริการ", "staff"]) || '',
              branch: getFuzzyKey(h, ["สาขา", "branch"]) || '',
              serviceName: getFuzzyKey(h, ["รายการ", "col_23", "col_18"]) || 'รับบริการ'
            };
          });

          const activeIdx = Math.min(viewingCoursePhotos.selectedIndex || 0, Math.max(0, sessionsWithPhotos.length - 1));
          const currentSession = sessionsWithPhotos[activeIdx];

          return (
            <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-gray-900/70 backdrop-blur-md animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl flex flex-col max-h-[92vh] overflow-hidden border border-gray-100">
                
                {/* Header */}
                <div className="p-5 border-b border-gray-100 flex justify-between items-start bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 text-white relative shrink-0">
                  <div className="relative z-10 pr-6">
                    <div className="flex items-center gap-1.5 mb-1 text-teal-100 text-xs font-bold">
                      <Camera size={15} /> รูปภาพก่อน - หลังทำ (Before & After)
                    </div>
                    <h2 className="text-base sm:text-lg font-black leading-tight line-clamp-1">{cName}</h2>
                    {cRef && <p className="font-mono text-white/80 text-[10px] mt-0.5">เลขที่ใบคอร์ส: {cRef}</p>}
                  </div>
                  <button 
                    onClick={() => setViewingCoursePhotos(null)} 
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors relative z-10 shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Content Body */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/60">
                  
                  {sessionsWithPhotos.length === 0 ? (
                    <div className="py-12 px-6 text-center bg-white rounded-3xl border border-dashed border-gray-200 my-4">
                      <div className="w-16 h-16 bg-teal-50 text-teal-500 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
                        <Camera size={28} />
                      </div>
                      <h4 className="font-black text-gray-800 text-sm mb-1">ยังไม่มีรูปภาพบันทึกในระบบ</h4>
                      <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto">
                        เมื่อคุณลูกค้าเข้ามารับบริการที่สาขา เจ้าหน้าที่จะถ่ายรูปก่อนและหลังทำเพื่อบันทึกผลลัพธ์ให้ดูที่นี่ค่ะ ✨
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Session Selector (Tabs if multiple sessions) */}
                      {sessionsWithPhotos.length > 1 && (
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                          {sessionsWithPhotos.map((s, sIdx) => (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => setViewingCoursePhotos(prev => ({ ...prev, selectedIndex: sIdx }))}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 shrink-0 ${activeIdx === sIdx ? 'bg-teal-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
                            >
                              <span>ครั้งที่ {s.sessionNo}</span>
                              <span className="text-[10px] opacity-80">({s.date})</span>
                              {s.hasPhotos && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Session Card Info */}
                      {currentSession && (
                        <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-2xs space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-gray-800 flex items-center gap-1">
                              <Clock size={13} className="text-teal-600" /> ครั้งที่ {currentSession.sessionNo} • {currentSession.date} {currentSession.time}
                            </span>
                            {currentSession.branch && (
                              <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                                <MapPin size={10} /> สาขา {currentSession.branch}
                              </span>
                            )}
                          </div>
                          {currentSession.serviceName && (
                            <p className="text-[11px] text-teal-800 font-semibold truncate">
                              บริการ: {currentSession.serviceName}
                            </p>
                          )}
                          {currentSession.staff && (
                            <p className="text-[10px] text-gray-400">
                              ผู้ดูแล: {currentSession.staff}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Before & After Photos Grid */}
                      {currentSession && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          
                          {/* BEFORE SECTION */}
                          <div className="bg-white rounded-2xl p-3.5 border border-indigo-100 shadow-2xs space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                                📸 ก่อนทำ (Before)
                              </span>
                              <span className="text-[10px] font-bold text-gray-400">
                                {currentSession.photos.before.length} รูป
                              </span>
                            </div>

                            {currentSession.photos.before.length > 0 ? (
                              <div className="space-y-2">
                                {currentSession.photos.before.map((imgUrl, pIdx) => (
                                  <div 
                                    key={pIdx} 
                                    onClick={() => setEnlargedPhoto(imgUrl)}
                                    className="aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 border border-gray-200 relative group cursor-pointer shadow-sm hover:opacity-95"
                                  >
                                    <img src={imgUrl} alt={`Before ${pIdx + 1}`} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                                      <Eye size={16} /> แตะเพื่อดูภาพใหญ่
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-10 text-center bg-gray-50/80 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs">
                                <Camera size={22} className="mx-auto mb-1 text-gray-300" />
                                <span>ไม่ได้บันทึกรูปก่อนทำ</span>
                              </div>
                            )}
                          </div>

                          {/* AFTER SECTION */}
                          <div className="bg-white rounded-2xl p-3.5 border border-emerald-100 shadow-2xs space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                                ✨ หลังทำ (After)
                              </span>
                              <span className="text-[10px] font-bold text-gray-400">
                                {currentSession.photos.after.length} รูป
                              </span>
                            </div>

                            {currentSession.photos.after.length > 0 ? (
                              <div className="space-y-2">
                                {currentSession.photos.after.map((imgUrl, pIdx) => (
                                  <div 
                                    key={pIdx} 
                                    onClick={() => setEnlargedPhoto(imgUrl)}
                                    className="aspect-[4/3] rounded-xl overflow-hidden bg-gray-100 border border-gray-200 relative group cursor-pointer shadow-sm hover:opacity-95"
                                  >
                                    <img src={imgUrl} alt={`After ${pIdx + 1}`} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1">
                                      <Eye size={16} /> แตะเพื่อดูภาพใหญ่
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="py-10 text-center bg-gray-50/80 rounded-xl border border-dashed border-gray-200 text-gray-400 text-xs">
                                <Camera size={22} className="mx-auto mb-1 text-gray-300" />
                                <span>ไม่ได้บันทึกรูปหลังทำ</span>
                              </div>
                            )}
                          </div>

                        </div>
                      )}
                    </>
                  )}

                </div>

                {/* Footer */}
                <div className="p-3.5 border-t border-gray-100 bg-white text-center">
                  <button
                    type="button"
                    onClick={() => setViewingCoursePhotos(null)}
                    className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition-colors"
                  >
                    ปิดหน้าต่าง
                  </button>
                </div>

              </div>
            </div>
          );
        })()}

        {/* --- FULLSCREEN IMAGE PREVIEW LIGHTBOX --- */}
        {enlargedPhoto && (
          <div 
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200 cursor-zoom-out"
            onClick={() => setEnlargedPhoto(null)}
          >
            <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
              <img src={enlargedPhoto} alt="Enlarged" className="max-w-[95vw] max-h-[85vh] object-contain rounded-2xl shadow-2xl" />
              <button 
                type="button"
                onClick={() => setEnlargedPhoto(null)} 
                className="absolute -top-3 -right-3 bg-white text-gray-900 rounded-full p-2 shadow-lg hover:scale-105 active:scale-95 transition-all"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* --- QR CODE MODAL --- */}
        {showQR && (
          <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-sm rounded-[32px] p-8 flex flex-col items-center shadow-2xl animate-in zoom-in-95 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-teal-400 to-emerald-500"></div>
              <h2 className="text-lg font-black text-gray-900 mb-1 text-center leading-tight mt-2">{getFuzzyKey(showQR, "ชื่อคอส")}</h2>
              <p className="text-[11px] text-gray-500 mb-6 font-mono tracking-widest bg-gray-100 px-3 py-1 rounded-lg">
                Ref: {getFuzzyKey(showQR, ["เลขที่ใบคอส", "col_2"]) || showQR.courseRefKey || showQR.id || '-'}
              </p>
              
              <div className="bg-white p-5 rounded-3xl border-2 border-gray-100 shadow-sm mb-6 flex items-center justify-center relative">
                <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-teal-500 rounded-tl-xl z-20"></div>
                <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-teal-500 rounded-tr-xl z-20"></div>
                <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-teal-500 rounded-bl-xl z-20"></div>
                <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-teal-500 rounded-br-xl z-20"></div>
                {(() => {
                  const courseRef = String(
                    getFuzzyKey(showQR, ["เลขที่ใบคอส", "col_2"]) || 
                    showQR.courseRefKey || 
                    showQR.id || 
                    getFuzzyKey(showQR, ["รหัสคอส", "col_1"]) || 
                    ''
                  ).trim();
                  return (
                    <QRCodeSVG 
                      value={courseRef} 
                      size={170} 
                      level="M" 
                      includeMargin={false}
                      className="relative z-10"
                    />
                  );
                })()}
              </div>
              
              <div className="w-full bg-teal-50 rounded-2xl p-4 mb-6 flex justify-between items-center border border-teal-100/50">
                 <div><p className="text-[10px] font-bold text-teal-600/70 uppercase tracking-wide mb-1">สาขา</p><p className="font-bold text-teal-900 text-sm">{getFuzzyKey(showQR, "สาขาที่ซื้อ")}</p></div>
                 <div className="text-right"><p className="text-[10px] font-bold text-teal-600/70 uppercase tracking-wide mb-1">ยอดคงเหลือ</p><p className="font-black text-teal-600 text-xl leading-none">{showQR.remaining} <span className="text-xs font-bold opacity-70 tracking-normal">ครั้ง</span></p></div>
              </div>
              <p className="text-[11px] font-bold text-gray-400 text-center mb-6 leading-relaxed">โปรดแสดงหน้าจอนี้ให้พนักงานที่เคาน์เตอร์<br/>เพื่อทำการสแกนรับบริการ</p>
              <button onClick={() => setShowQR(null)} className="w-full py-3.5 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 active:scale-95 transition-all">ปิดหน้าต่าง</button>
            </div>
          </div>
        )}

        <BookingModal
            isBookingModalOpen={isBookingModalOpen}
            closeBookingModal={() => setIsBookingModalOpen(false)}
            bookingStep={bookingStep}
            bookingCourse={bookingCourse}
            bookingForm={bookingForm}
            customerData={customerData}
            setBookingForm={setBookingForm}
            handleBookingSubmit={handleBookingSubmit}
            handleRescheduleSubmit={handleRescheduleSubmit}
            bookingError={bookingError}
            availableBranches={getAvailableBranches()}
            bookingDateList={bookingDateList}
            formatShortDate={formatShortDate}
            getLocalDateString={getLocalDateString}
            storeHolidays={storeHolidays}
            timeSlots={timeSlots}
            bookedTimeRanges={bookedTimeRanges}
            timeToMins={timeToMins}
            isSubmittingBooking={isSubmittingBooking}
            generatedTicket={generatedTicket}
            setGeneratedTicket={setGeneratedTicket}
            setBookingStep={setBookingStep}
            setBookingCourse={setBookingCourse}
            setIsBookingModalOpen={setIsBookingModalOpen}
            setShowCancelConfirm={setShowCancelConfirm}
            setBookingError={setBookingError}
            showCancelConfirm={showCancelConfirm}
            isActionLoading={isActionLoading}
            handleCancelBooking={handleCancelBooking}
            openReschedule={openReschedule}
            bookingConfig={bookingConfig}
            dbCustomersRaw={dbCustomersRaw}
            allFutureBookings={allFutureBookings}
            onRequireMemberOtp={handleRequireMemberOtp}
            onOpenPhoneVerify={() => {
              setIsBookingModalOpen(false);
              setWebPhoneError('');
              setWebAuthMode('login');
              setWebOtpStep('phone');
              setShowWebPhoneModal(true);
            }}
            onOpenLocation={() => setIsLocationModalOpen(true)}
            onOpenRegistration={() => setIsVipRegistrationOpen(true)}
            onOpenLogin={() => { setIsBookingModalOpen(false); setAppState('login'); }}
        />

        {/* --- REVIEW & ARTICLE MODAL --- */}
        <ShopLocationModal
          isOpen={isLocationModalOpen}
          onClose={() => setIsLocationModalOpen(false)}
          onOpenWriteReview={() => setIsWriteReviewModalOpen(true)}
        />

        <WriteReviewModal
          isOpen={isWriteReviewModalOpen}
          onClose={() => setIsWriteReviewModalOpen(false)}
          customerData={customerData}
          getAppCollection={getAppCollection}
          showToast={showToast}
        />

        <FirstRunPermissionsModal
          isOpen={isFirstRunPermsOpen && !showSplashLoader && !showOnboardingBoard && !showAppTour}
          onClose={() => setIsFirstRunPermsOpen(false)}
          onEnablePush={enablePushNotifications}
          pushPermission={pushStatus}
          showToast={showToast}
        />

        {showSplashLoader && <IrisSplashLoader onFinish={handleSplashFinish} />}
        <IrisOnboardingModal
          isOpen={showOnboardingBoard}
          onClose={handleCloseOnboarding}
          onStartTour={handleStartAppTour}
        />
        <IrisAppTour
          isOpen={showAppTour}
          onClose={() => setShowAppTour(false)}
          onNavigateTab={(tab) => setActiveNav(tab)}
        />

        <ReviewArticleModal
          isOpen={reviewArticleModal.open}
          onClose={() => setReviewArticleModal((prev) => ({ ...prev, open: false }))}
          initialSelectedItem={reviewArticleModal.selectedItem}
          initialBrowseTab={reviewArticleModal.browseTab}
          dbReviews={dbCustomerReviews}
          dbArticles={dbArticles}
          onGoToShop={(targetShopTab) => {
            setShopTab(targetShopTab || 'courses');
            setActiveNav('shop');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />

        {/* --- WRITE CREAM REVIEW MODAL (จากหน้าคำสั่งซื้อ) --- */}
        <WriteCreamReviewModal
          isOpen={Boolean(reviewingOrder)}
          onClose={() => setReviewingOrder(null)}
          order={reviewingOrder}
          customerData={customerData}
          showToast={showToast}
        />

        {/* --- PROMPTPAY QR MODAL --- */}
        {promptpayQRData && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
                <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl relative animate-in zoom-in-95 duration-200">
                    <button onClick={() => setPromptpayQRData(null)} className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
                        <X size={20} />
                    </button>
                    <div className="text-center">
                        <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <QrCode size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">สแกนเพื่อชำระเงิน</h3>
                        <p className="text-xs text-gray-500 mb-6">กรุณาบันทึกภาพหรือสแกน QR Code นี้ผ่านแอปธนาคาร</p>
                        
                        <div className="bg-white p-4 rounded-xl border-2 border-gray-100 shadow-sm inline-block mx-auto mb-6">
                            <img src={promptpayQRData.url} alt="PromptPay QR Code" className="w-48 h-48 object-contain" />
                        </div>
                        
                        <p className="text-[10px] text-teal-600 font-bold bg-teal-50 p-2 rounded-lg mb-6 leading-relaxed">
                            ระบบจะตรวจสอบการชำระเงินและอัปเดตสถานะอัตโนมัติเมื่อทำรายการสำเร็จ
                        </p>
                        
                        <button onClick={() => { setPromptpayQRData(null); showToast('บันทึกคำสั่งซื้อเรียบร้อยแล้วค่ะ'); }} className="w-full py-3 bg-teal-500 text-white rounded-xl font-bold shadow-md shadow-teal-200 active:scale-95 transition-all">
                            ปิดหน้าต่างนี้
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* MODAL เข้าสู่ระบบด้วยเบอร์โทร + ยืนยัน SMS OTP 6 หลัก (สำหรับโหมดเว็บ / WordPress) */}
        {showWebPhoneModal && (
          <div
            onClick={resetWebOtpModal}
            className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900">
                  {webOtpStep === 'otp'
                    ? '🔐 ยืนยันรหัส OTP 6 หลัก'
                    : webAuthMode === 'register'
                    ? '✨ สมัครสมาชิก IRIS ใหม่'
                    : '🔑 เข้าสู่ระบบด้วยเบอร์โทร'}
                </h3>
                <button
                  type="button"
                  onClick={resetWebOtpModal}
                  className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold text-sm"
                >
                  ✕
                </button>
              </div>

              {webOtpStep === 'phone' && (
                <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setWebAuthMode('login');
                      setWebPhoneError('');
                    }}
                    className={`py-2 rounded-xl text-xs font-black transition-all ${
                      webAuthMode === 'login'
                        ? 'bg-[#0f1b4c] text-amber-300 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    เข้าสู่ระบบสมาชิก
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetWebOtpModal();
                      setIsVipRegistrationOpen(true);
                    }}
                    className="py-2 rounded-xl text-xs font-black transition-all text-slate-600 hover:bg-amber-100 hover:text-amber-950"
                  >
                    สมัครสมาชิกใหม่
                  </button>
                </div>
              )}

              {webOtpStep === 'phone' && webAuthMode === 'register' ? (
                <form onSubmit={handleWebRegister} className="space-y-3">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    สมัครสมาชิกฟรี! เพื่อสะสมแต้ม อัปเกรดเป็น VIP รับส่วนลดสูงสุด 25% และติดตามพัสดุในแอพค่ะ
                  </p>
                  <input
                    type="text"
                    autoFocus
                    placeholder="ชื่อ - นามสกุล *"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full border-2 border-slate-200 focus:border-[#0f1b4c] rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-900 outline-none"
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    placeholder="เบอร์โทรศัพท์ 10 หลัก *"
                    value={webPhoneInput}
                    onChange={(e) => setWebPhoneInput(e.target.value)}
                    className="w-full border-2 border-slate-200 focus:border-[#0f1b4c] rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-900 outline-none"
                  />
                  <select
                    value={regBranch}
                    onChange={(e) => setRegBranch(e.target.value)}
                    className="w-full border-2 border-slate-200 focus:border-[#0f1b4c] rounded-2xl px-4 py-2.5 text-sm font-bold text-slate-900 bg-white outline-none"
                  >
                    <option value="เฉวง">สาขาเฉวง เกาะสมุย</option>
                    <option value="บ่อผุด">สาขาบ่อผุด เกาะสมุย</option>
                    <option value="ออนไลน์">สั่งซื้อออนไลน์ (ทั่วประเทศ)</option>
                  </select>
                  {webPhoneError && (
                    <p className="text-xs text-rose-600 font-bold">{webPhoneError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={regSubmitting}
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#090e2c] to-[#16215a] text-amber-300 text-sm font-black shadow-md disabled:opacity-60"
                  >
                    {regSubmitting ? 'กำลังสมัครสมาชิก...' : '✨ ยืนยันสมัครสมาชิกฟรี'}
                  </button>
                </form>
              ) : webOtpStep === 'phone' ? (
                <form onSubmit={handleWebPhoneLogin} className="space-y-4">
                  {!customerData?.isGuest && customerData?.phoneVerified === false ? (
                    <div className="rounded-2xl bg-gradient-to-br from-amber-50 to-teal-50 border border-amber-200/80 p-3.5 space-y-1.5">
                      <div className="text-xs font-black text-[#090e2c] flex items-center gap-1.5">
                        <Sparkles size={14} className="text-amber-500 shrink-0" />
                        <span>ยืนยันเบอร์โทรเพื่อรับสิทธิ์สมาชิกครบทุกอย่าง!</span>
                      </div>
                      <ul className="text-[11px] text-slate-700 space-y-1 pl-1">
                        <li>🎫 ดูคอร์สคงเหลือและประวัติการรับบริการทั้งหมด</li>
                        <li>⭐ เชื่อมต่อสิทธิ์สมาชิก VIP และส่วนลดสูงสุด 25%</li>
                        <li>🔔 รับแจ้งเตือนนัดหมายและเลขพัสดุอัตโนมัติ</li>
                        <li>🎁 ใช้คูปองส่วนลดและชวนเพื่อนรับโบนัสพิเศษ</li>
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 leading-relaxed">
                      กรอกเบอร์โทรศัพท์ที่ลงทะเบียนไว้กับ Iris Clinic ระบบจะส่งรหัส <strong>OTP 6 หลัก</strong> เพื่อยืนยันตัวตนก่อนแสดงข้อมูลคอร์สและสิทธิ์ VIP ค่ะ
                    </p>
                  )}
                  <div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoFocus
                      placeholder="กรอกเบอร์โทร 10 หลัก เช่น 0812345678"
                      value={webPhoneInput}
                      onChange={(e) => setWebPhoneInput(e.target.value)}
                      className="w-full border-2 border-slate-200 focus:border-teal-500 rounded-2xl px-4 py-3 text-base font-bold text-slate-900 outline-none"
                    />
                    {webPhoneError && (
                      <div className="mt-2 space-y-1.5">
                        <p className="text-xs text-rose-600 font-bold">{webPhoneError}</p>
                        {webPhoneError.includes('ไม่พบเบอร์โทรนี้') && (
                          <button
                            type="button"
                            onClick={() => {
                              resetWebOtpModal();
                              setIsVipRegistrationOpen(true);
                            }}
                            className="w-full py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-black"
                          >
                            ✨ สมัครสมาชิกใหม่ (แบบฟอร์มเดียวกับ LINE)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={resetWebOtpModal}
                      className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      ช้อปต่อแบบทั่วไป
                    </button>
                    <button
                      type="submit"
                      disabled={webOtpSending}
                      className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-black shadow-md disabled:opacity-60"
                    >
                      {webOtpSending ? 'กำลังส่ง SMS...' : 'ส่งรหัส OTP'}
                    </button>
                  </div>

                  {/* 🌐 Social Sign-In: Google (Gmail) & Apple */}
                  <div className="pt-2 space-y-2.5">
                    <div className="relative flex items-center justify-center">
                      <div className="border-t border-slate-200 w-full" />
                      <span className="bg-white px-2.5 text-[10px] font-bold text-slate-400 whitespace-nowrap">
                        หรือเข้าสู่ระบบด่วนด้วย
                      </span>
                      <div className="border-t border-slate-200 w-full" />
                    </div>
                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        disabled={Boolean(socialAuthLoading)}
                        onClick={() => handleSocialSignIn('google')}
                        className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 text-xs font-black flex items-center justify-center gap-2.5 shadow-2xs active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                          <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
                          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
                          <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
                          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
                        </svg>
                        <span>{socialAuthLoading === 'google' ? 'กำลังเชื่อมต่อ Google...' : 'ดำเนินการต่อด้วย Google (Gmail)'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(socialAuthLoading)}
                        onClick={() => handleSocialSignIn('apple')}
                        className="w-full py-2.5 px-4 rounded-2xl bg-slate-950 hover:bg-black text-white text-xs font-black flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z"/>
                        </svg>
                        <span>{socialAuthLoading === 'apple' ? 'กำลังเชื่อมต่อ Apple...' : 'ดำเนินการต่อด้วย Apple'}</span>
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 text-center leading-snug">
                      ช้อปและจองคิวได้ทันที • ยืนยันเบอร์โทรภายหลังเพื่อดูคอร์สเดิมของคุณ
                    </p>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleWebVerifyOtp} className="space-y-4">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    กรอกรหัส OTP 6 หลักที่ส่งไปยังเบอร์{' '}
                    <strong className="text-teal-700 font-mono">{webPendingCustomer?.cleanPhone}</strong>
                  </p>
                  <div>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={6}
                      autoFocus
                      placeholder="______"
                      value={webOtpCode}
                      onChange={(e) => setWebOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full border-2 border-teal-400 focus:border-teal-600 rounded-2xl px-4 py-3 text-center text-2xl tracking-[0.5em] font-mono font-black text-slate-900 outline-none"
                    />
                    {webPhoneError && (
                      <p className="text-xs text-rose-600 font-bold mt-2">{webPhoneError}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWebOtpStep('phone');
                        setWebPhoneError('');
                        setWebOtpCode('');
                      }}
                      className="flex-1 py-3 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold"
                    >
                      ← เปลี่ยนเบอร์
                    </button>
                    <button
                      type="submit"
                      disabled={webOtpVerifying || webOtpCode.length !== 6}
                      className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-black shadow-md disabled:opacity-50"
                    >
                      {webOtpVerifying ? 'กำลังยืนยัน...' : 'ยืนยันรหัส OTP'}
                    </button>
                  </div>
                </form>
              )}
              <div id="web-recaptcha-container" />
            </div>
          </div>
        )}

        {/* 🛵 Live Popup: แอดมินส่งลิงก์ปักหมุดที่อยู่ LINE MAN มาให้ลูกค้า */}
        {activeLinemanAddrRequest && (
          <div className="fixed inset-0 z-[210] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white rounded-[28px] w-full max-w-sm overflow-hidden shadow-2xl border border-emerald-200 animate-in zoom-in-95">
              <div className="bg-gradient-to-r from-[#00B900] to-emerald-600 p-4 text-white">
                <div className="text-[11px] font-black text-emerald-100">🛵 ส่งด่วน LINE MAN • IRIS สมุย</div>
                <h3 className="text-base font-black leading-snug mt-0.5">
                  แอดมินส่งลิงก์ปักหมุดที่อยู่มาให้แล้วค่ะ!
                </h3>
                <div className="text-[11px] text-emerald-50 mt-0.5">
                  ออเดอร์ #{activeLinemanAddrRequest.orderNo}
                </div>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  รบกวนแตะปุ่มสีเขียวด้านล่างเพื่อปักหมุดจุดรับสินค้าในหน้า <b>LINE MAN</b> ได้เลยนะคะ เพื่อให้ไรเดอร์มาส่งได้ตรงพิกัด 100% ค่ะ 📍
                </p>
                <a
                  href={activeLinemanAddrRequest.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => dismissLinemanAddrRequest(activeLinemanAddrRequest.reqKey)}
                  className="w-full py-3.5 rounded-2xl bg-[#00B900] hover:bg-[#009E00] text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 active:scale-95 transition-all"
                >
                  📍 แตะปักหมุดรับสินค้าบน LINE MAN
                </a>
                <button
                  type="button"
                  onClick={() => dismissLinemanAddrRequest(activeLinemanAddrRequest.reqKey)}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
                >
                  ปิดหน้าต่างนี้
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}