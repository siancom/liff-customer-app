import React, { useState } from 'react';
import { X, ShoppingCart, MapPin, Trash2, Minus, Plus, CreditCard, Store, Banknote, QrCode, AlertCircle, Loader2, Tag, Percent, Ticket, Check, Copy, Search, Wallet, ChevronDown, CheckCircle2, ShoppingBag, Sparkles, Truck } from 'lucide-react';
import CouponSelectorModal from './CouponSelectorModal';
import { MACHINE_TREATMENT_ADDONS } from '../../data/machineAddons';
import { getBestCouponForCart, getBestCouponForItem } from '../../utils/couponUtils';
import StandardAddressForm from '../ui/StandardAddressForm';
import {
    extractCustomerStandardAddress,
    extractCustomerAddressBook,
    formatStandardAddress,
    validateStandardAddress,
} from '../../utils/thaiAddress';

const DELIVERY_FEES = {
    standard: 50,
    express: 100,
    free_threshold: 1500
};

const INSTALLMENT_BANKS = [
    { id: 'installment_kbank', name: 'กสิกรไทย (KBank)', shortName: 'KBANK', color: 'bg-[#138f2d] text-white', logo: '/banks/kbank.png' },
    { id: 'installment_ktc', name: 'เคทีซี (KTC)', shortName: 'KTC', color: 'bg-[#cf3339] text-white', logo: '/banks/ktc.svg' },
    { id: 'installment_bay', name: 'กรุงศรี (Krungsri)', shortName: 'BAY', color: 'bg-[#fec43b] text-[#4e4e4e]', logo: '/banks/bay.png' },
    { id: 'installment_first_choice', name: 'เฟิร์สช้อยส์ (First Choice)', shortName: 'FC', color: 'bg-[#00519e] text-white', logo: '/banks/first_choice.svg' },
    { id: 'installment_scb', name: 'ไทยพาณิชย์ (SCB)', shortName: 'SCB', color: 'bg-[#4e2e7f] text-white', logo: '/banks/scb.png' },
    { id: 'installment_bbl', name: 'กรุงเทพ (BBL)', shortName: 'BBL', color: 'bg-[#1e4598] text-white', logo: '/banks/bbl.png' },
];

const MOBILE_BANKS = [
    { id: 'mobile_banking_kbank', name: 'กสิกรไทย (K PLUS)', shortName: 'K PLUS', color: 'bg-[#138f2d] text-white', logo: '/banks/kbank.png' },
    { id: 'mobile_banking_scb', name: 'ไทยพาณิชย์ (SCB EASY)', shortName: 'SCB', color: 'bg-[#4e2e7f] text-white', logo: '/banks/scb.png' },
    { id: 'mobile_banking_bay', name: 'กรุงศรี (KMA)', shortName: 'KMA', color: 'bg-[#fec43b] text-[#4e4e4e]', logo: '/banks/bay.png' },
    { id: 'mobile_banking_bbl', name: 'กรุงเทพ (Bualuang)', shortName: 'BBL', color: 'bg-[#1e4598] text-white', logo: '/banks/bbl.png' },
    { id: 'mobile_banking_ktb', name: 'กรุงไทย (Krungthai)', shortName: 'KTB', color: 'bg-[#00a3e0] text-white', logo: '/banks/ktb.png' },
];

const INSTALLMENT_TERMS = [3, 4, 6, 10];

// 🌟 LIFF Universal Link สำหรับเด้งกลับเข้าแอป LINE โดยตรงหลังจากชำระเงินในแอปธนาคารเสร็จสิ้น (ไม่เปิดเบราว์เซอร์ภายนอก)
const LIFF_RETURN_URI = 'https://liff.line.me/1657901378-jqDBnplK?page=orders&paymentSuccess=1';

export default function CartCheckoutModal({
    isOpen,
    onClose,
    cart,
    updateCartQty,
    removeFromCart,
    addToCart,
    recommendedProducts = [],
    totals,
    customerData,
    onRequestVIPUpgrade,
    lineProfile,
    onConfirmOrder,
    MOCK_COUPONS = [],
    dbBranches = [],
    omiseConfig = {},
    bnplSummary = { creditLimit: 0, usedCredit: 0, availableLimit: 0, hasOverdue: false, tierLabel: 'สมาชิกทั่วไป' },
    onOpenWalletTopUp
}) {
    // 🌟 ตั้งค่าให้โอนแอปธนาคาร (omise_mobile) ขึ้นก่อนและเป็นตัวเลือกแรก
    const [paymentMethod, setPaymentMethod] = useState(() => {
        if (omiseConfig?.enabled && omiseConfig?.publicKey && omiseConfig?.enable_omise_mobile !== false) {
            return 'omise_mobile';
        }
        return 'promptpay';
    });
    
    // Calculate total available credit (active courses remaining credit + wallet internalCredit)
    const activeCourses = (customerData?.courses || []).filter(c => c.status === 'ยังคงเหลือ');
    const courseCreditValue = activeCourses.reduce((sum, c) => sum + (c.computedRemainCredit || 0), 0);
    const walletCreditValue = Number(customerData?.internalCredit || customerData?.totalInternalCredit || 0) || 0;
    const totalCreditValue = Math.max(
        Number(customerData?.totalCreditValue || 0) || 0,
        courseCreditValue + walletCreditValue
    );
    const [deliveryInfo, setDeliveryInfo] = useState({
        name: '',
        phone: '',
        addressNo: '',
        subDistrict: '',
        district: '',
        province: '',
        zipcode: '',
    });
    const availableBranches = dbBranches.length > 0 ? dbBranches.map(b => b.name) : ["สาขาเฉวง", "สาขาหน้าทอน"];
    const [selectedBranch, setSelectedBranch] = useState(customerData?.defaultBranch || availableBranches[0]);
    const [isEditingAddress, setIsEditingAddress] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponDismissed, setCouponDismissed] = useState(false);
    const [showCouponSelector, setShowCouponSelector] = useState(false);
    const [showVipTermsModal, setShowVipTermsModal] = useState(false);
    // 🛵 Express / Store Delivery (Koh Samui) state
    const [shippingMethod, setShippingMethod] = useState('parcel'); // 'parcel' | 'store_delivery' | 'lineman'
    const [linemanGps, setLinemanGps] = useState(null); // { lat, lng, distanceKm, estimatedFee, mapsUrl }
    const [linemanLocating, setLinemanLocating] = useState(false);
    const [linemanGpsError, setLinemanGpsError] = useState('');
    const [linemanRiderNote, setLinemanRiderNote] = useState('');
    const [storeDeliverySlot, setStoreDeliverySlot] = useState('ส่งด่วนวันนี้ (ภายใน 1–2 ชม.)');

    // Samui branch coordinates for distance & estimated LINE MAN fee calculation
    const getBranchCoords = (branchName) => {
        const b = String(branchName || '').toLowerCase();
        if (b.includes('หน้าทอน') || b.includes('nathon')) {
            return { lat: 9.5354, lng: 99.9357, label: 'สาขาหน้าทอน' };
        }
        return { lat: 9.5357, lng: 100.0623, label: 'สาขาเฉวง' };
    };

    const calcDistanceKm = (lat1, lon1, lat2, lon2) => {
        const R = 6371;
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLon = ((lon2 - lon1) * Math.PI) / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos((lat1 * Math.PI) / 180) *
                Math.cos((lat2 * Math.PI) / 180) *
                Math.sin(dLon / 2) *
                Math.sin(dLon / 2);
        return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
    };

    const IRIS_LINE_OA_URL = `https://line.me/R/oaMessage/@mfm3842n/?${encodeURIComponent('ขอปักหมุดพิกัดจัดส่งสินค้าค่ะ 📍')}`;

    const handleOpenLinePinRequest = () => {
        const custName = String(deliveryInfo.name || customerData?.name || 'ลูกค้า').trim();
        const custPhone = String(deliveryInfo.phone || customerData?.phone || '').trim();
        const addrStr = formatStandardAddress(deliveryInfo, { includeRecipient: false });
        const mapsLink = linemanGps?.mapsUrl || (linemanGps?.lat && linemanGps?.lng ? `https://www.google.com/maps?q=${linemanGps.lat},${linemanGps.lng}` : '');
        const modeTitle = shippingMethod === 'store_delivery' ? '🚗 จัดส่งโดยร้าน IRIS' : '🛵 ส่งด่วน LINE MAN';
        const lines = [
            `${modeTitle} (${selectedBranch})`,
            `ผู้รับ: ${custName}${custPhone ? ` (${custPhone})` : ''}`,
            addrStr ? `ที่อยู่: ${addrStr}` : '',
            linemanGps?.lat && linemanGps?.lng ? `พิกัด GPS: ${linemanGps.lat}, ${linemanGps.lng}` : '',
            mapsLink ? `ลิงก์แผนที่: ${mapsLink}` : '',
            linemanRiderNote ? `จุดสังเกต: ${linemanRiderNote}` : '',
        ].filter(Boolean);
        try {
            navigator.clipboard?.writeText?.(lines.join('\n'));
        } catch {}
        // เด้งตรงเข้าแชท LINE OA ร้าน เพื่อให้ลูกค้ากดปุ่ม + → ตำแหน่งที่ตั้ง (แชร์หมุด LINE จริง)
        window.open(IRIS_LINE_OA_URL, '_blank', 'noopener,noreferrer');
    };

    const handleShareLocationToLine = () => {
        handleOpenLinePinRequest();
    };

    const handlePinLinemanGps = () => {
        if (typeof navigator === 'undefined' || !navigator.geolocation) {
            setLinemanGpsError('อุปกรณ์นี้ไม่รองรับการปักหมุด GPS กรุณาระบุจุดสังเกตในช่องหมายเหตุแทนค่ะ');
            return;
        }
        setLinemanLocating(true);
        setLinemanGpsError('');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = Number(pos.coords.latitude.toFixed(6));
                const lng = Number(pos.coords.longitude.toFixed(6));
                const origin = getBranchCoords(selectedBranch);
                const distanceKm = calcDistanceKm(origin.lat, origin.lng, lat, lng);
                const estimatedFee = Math.max(35, Math.round(32 + distanceKm * 9));
                const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
                setLinemanGps({ lat, lng, distanceKm, estimatedFee, mapsUrl });
                setDeliveryInfo((prev) => ({ ...prev, lat, lng, mapsUrl }));
                setLinemanLocating(false);
            },
            () => {
                setLinemanGpsError('ไม่สามารถดึงพิกัดได้ กรุณาเปิดสิทธิ์ Location หรือระบุจุดสังเกตในช่องหมายเหตุค่ะ');
                setLinemanLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };
    const [slipImage, setSlipImage] = useState(null);
    const [orderNote, setOrderNote] = useState('');
    const [installmentBank, setInstallmentBank] = useState('');
    const [installmentTerm, setInstallmentTerm] = useState('');
    const [bnplTerms, setBnplTerms] = useState(2);
    const [mobileBank, setMobileBank] = useState('mobile_banking_kbank');

    const savedAddresses = React.useMemo(
        () => extractCustomerAddressBook(customerData || {}),
        [customerData]
    );
    const [selectedSavedAddressId, setSelectedSavedAddressId] = useState('');

    const handleSelectSavedAddress = (addr) => {
        if (!addr) return;
        setSelectedSavedAddressId(addr.id || '');
        const nextAddr = {
            name: addr.name || lineProfile?.displayName || '',
            phone: addr.phone || '',
            addressNo: addr.addressNo || '',
            subDistrict: addr.subDistrict || '',
            district: addr.district || '',
            province: addr.province || '',
            zipcode: addr.zipcode || '',
            lat: addr.lat ?? null,
            lng: addr.lng ?? null,
            mapsUrl: addr.mapsUrl || '',
        };
        setDeliveryInfo(nextAddr);
        const check = validateStandardAddress(nextAddr, { requireRecipient: true });
        setIsEditingAddress(!check.isValid);
        if (addr.lat != null && addr.lng != null) {
            const origin = getBranchCoords(selectedBranch);
            const distanceKm = calcDistanceKm(origin.lat, origin.lng, addr.lat, addr.lng);
            const estimatedFee = Math.max(35, Math.round(32 + distanceKm * 9));
            setLinemanGps({
                lat: addr.lat,
                lng: addr.lng,
                distanceKm,
                estimatedFee,
                mapsUrl: addr.mapsUrl || `https://www.google.com/maps?q=${addr.lat},${addr.lng}`,
            });
        } else {
            setLinemanGps(null);
        }
    };

    React.useEffect(() => {
        if (customerData || lineProfile) {
            const book = extractCustomerAddressBook(customerData || {});
            const primary = book[0] || extractCustomerStandardAddress(customerData || {});
            if (book[0]?.id) setSelectedSavedAddressId(book[0].id);
            const initialAddr = {
                name: primary.name || lineProfile?.displayName || '',
                phone: primary.phone || '',
                addressNo: primary.addressNo || '',
                subDistrict: primary.subDistrict || '',
                district: primary.district || '',
                province: primary.province || '',
                zipcode: primary.zipcode || '',
                lat: primary.lat ?? null,
                lng: primary.lng ?? null,
                mapsUrl: primary.mapsUrl || '',
            };
            setDeliveryInfo(initialAddr);
            if (primary.lat != null && primary.lng != null) {
                const origin = getBranchCoords(selectedBranch);
                const distanceKm = calcDistanceKm(origin.lat, origin.lng, primary.lat, primary.lng);
                const estimatedFee = Math.max(35, Math.round(32 + distanceKm * 9));
                setLinemanGps({
                    lat: primary.lat,
                    lng: primary.lng,
                    distanceKm,
                    estimatedFee,
                    mapsUrl: primary.mapsUrl || `https://www.google.com/maps?q=${primary.lat},${primary.lng}`,
                });
            }
            const check = validateStandardAddress(initialAddr, { requireRecipient: true });
            setIsEditingAddress(!check.isValid);
        }
    }, [customerData, lineProfile]);

    // รีเซ็ตสถานะการปิดคูปองเมื่อเปิดหน้าตะกร้าใหม่หรือเปลี่ยนรายการสินค้า
    React.useEffect(() => {
        if (!isOpen) {
            setCouponDismissed(false);
        }
    }, [isOpen]);

    // 🌟 ใส่คูปองที่คุ้มที่สุดให้อัตโนมัติ (รวมคูปองส่งฟรี เก็บปลายทาง ขั้นต่ำ 300) ลูกค้าไม่ต้องกดเอง
    React.useEffect(() => {
        if (!isOpen || cart.length === 0) return;
        const subtotalNow = totals?.subtotal || 0;
        const hasProducts = cart.some(item => item.type === 'product');

        // หากคูปองที่ใช้อยู่เป็น free_shipping_cod แต่ยอดลดลงต่ำกว่าขั้นต่ำ ให้ถอดออกอัตโนมัติ
        if (appliedCoupon?.type === 'free_shipping_cod') {
            const minReq = Number(appliedCoupon.minSpend || 0);
            if (!hasProducts || subtotalNow < minReq) {
                setAppliedCoupon(null);
            }
            return;
        }

        if (appliedCoupon || couponDismissed) return;

        const best = getBestCouponForCart(cart, MOCK_COUPONS);
        const freeCodCoupon = hasProducts
            ? (MOCK_COUPONS || []).find(
                c =>
                    c &&
                    c.type === 'free_shipping_cod' &&
                    c.isActive !== false &&
                    !c.isUsed &&
                    !c.isPersonal &&
                    !c.isBatch &&
                    subtotalNow >= Number(c.minSpend || 0)
            )
            : null;

        if (best && best.bestCoupon && best.discountAmount > 0) {
            setAppliedCoupon(best.bestCoupon);
        } else if (freeCodCoupon) {
            setAppliedCoupon(freeCodCoupon);
        }
    }, [isOpen, cart, totals?.subtotal, MOCK_COUPONS, appliedCoupon, couponDismissed]);

    const parseNumber = (val) => {
        if (typeof val === 'number') return val;
        if (!val) return 0;
        return Number(String(val).replace(/[^0-9.-]+/g, ""));
    };

    const baseTotal = totals?.subtotal || 0;
    const isVipMember = Boolean(customerData?.isApproved);
    const accumulatedProductSpend = Number(customerData?.productAccumulatedAmount || 0);
    const cartPhysicalProductTotal = React.useMemo(
        () =>
            (cart || [])
                .filter((item) => item.type === 'product' || (!item.isCourse && item.type !== 'course' && item.type !== 'service'))
                .reduce((s, item) => s + parseNumber(item.price) * Number(item.qty || 1), 0),
        [cart]
    );
    const projectedAccumulatedSpend = accumulatedProductSpend + cartPhysicalProductTotal;
    const needForVipTarget = Math.max(0, 5000 - accumulatedProductSpend);
    const vipProgressPct = Math.min(100, Math.round((accumulatedProductSpend / 5000) * 100));

    const { memberSavings, potentialVipSavings } = React.useMemo(() => {
        const toNum = (v) => (typeof v === 'number' ? v : v ? Number(String(v).replace(/[^0-9.-]+/g, '')) || 0 : 0);
        let actual = 0;
        let potential = 0;
        (cart || []).forEach((item) => {
            const qty = Number(item.qty || 1);
            const p = Number(item.price || 0);
            const orig = Number(item.originalPrice || 0);
            const fallbackRetail = toNum(item['ราคาขายเต็ม'] || item['ราคาปกติ'] || item.col_6 || 0);
            const compareOrig = orig > p ? orig : (isVipMember && fallbackRetail > p ? fallbackRetail : 0);
            if ((item.isUsingMemberPrice || isVipMember) && compareOrig > p) {
                actual += (compareOrig - p) * qty;
            }
            if (!isVipMember && (item.type === 'product' || (!item.isCourse && item.type !== 'course' && item.type !== 'service'))) {
                const memP = toNum(item.memberPrice || item['ราคาสมาชิก'] || item.col_7 || 0);
                if (memP > 0 && memP < p) {
                    potential += (p - memP) * qty;
                } else if (p > 0) {
                    potential += Math.round(p * 0.25) * qty;
                }
            }
        });
        return { memberSavings: actual, potentialVipSavings: potential };
    }, [cart, isVipMember]);
    let discountAmount = 0;
    if (appliedCoupon) {
        if (appliedCoupon.type === 'percent') {
            discountAmount = (baseTotal * appliedCoupon.value) / 100;
        } else if (appliedCoupon.type === 'course_percent' || appliedCoupon.type === 'course_fixed') {
            const scope = appliedCoupon.scope || (appliedCoupon.targetCategory ? 'category' : (appliedCoupon.posItemName === 'ทุกคอร์ส' || !appliedCoupon.posItemName ? 'all_courses' : 'specific'));
            const isPercent = appliedCoupon.type === 'course_percent';
            const val = Number(appliedCoupon.value || appliedCoupon.coursePercent || 0);

            if (scope === 'all_courses') {
                const courseItems = cart.filter(item => item.type === 'course' || item.type === 'service' || item.isCourse);
                const eligibleTotal = courseItems.length > 0
                    ? courseItems.reduce((s, item) => s + (Number(item.price || 0) * Number(item.qty || 1)), 0)
                    : baseTotal;
                discountAmount = isPercent ? Math.round((eligibleTotal * val) / 100) : Math.min(eligibleTotal, val);
            } else if (scope === 'category') {
                const targetCat = String(appliedCoupon.targetCategory || '').toLowerCase();
                const targetLabel = String(appliedCoupon.targetCategoryLabel || '').toLowerCase();
                const matchedItems = cart.filter(item => {
                    const itemCat = String(item.category || item.itemCategory || item.targetCategory || '').toLowerCase();
                    const itemName = String(item.name || '').toLowerCase();
                    return itemCat === targetCat || (targetCat && itemCat.includes(targetCat)) || 
                           (targetLabel && (itemName.includes(targetLabel) || itemCat.includes(targetLabel))) ||
                           (targetCat === 'facial' && (itemName.includes('นวดหน้า') || itemName.includes('ผิวหน้า') || /^\[?[a-j]\]?/i.test(itemName))) ||
                           (targetCat === 'acne_clear' && itemName.includes('สิว')) ||
                           (targetCat === 'machine' && (itemName.includes('เครื่อง') || itemName.includes('rf') || itemName.includes('ไครโอ'))) ||
                           (targetCat === 'ipl' && itemName.includes('ipl'));
                });
                const matchedTotal = matchedItems.reduce((s, item) => s + (Number(item.price || 0) * Number(item.qty || 1)), 0);
                discountAmount = isPercent ? Math.round((matchedTotal * val) / 100) : Math.min(matchedTotal, val);
            } else {
                const targetName = (appliedCoupon.posItemName || appliedCoupon.courseName || '').toLowerCase().trim();
                const matchedItem = cart.find(item => {
                    const iName = (item.name || '').toLowerCase().trim();
                    return iName.includes(targetName) || targetName.includes(iName);
                });
                if (matchedItem) {
                    const itemPrice = Number(matchedItem.price) || 0;
                    discountAmount = isPercent ? Math.round((itemPrice * val) / 100) : Math.min(itemPrice, val);
                } else {
                    discountAmount = 0;
                }
            }
        } else if (appliedCoupon.type === 'free_shipping_cod') {
            discountAmount = 0;
        } else {
            discountAmount = Number(appliedCoupon.value) || 0;
        }
    }
    const finalPrice = Math.max(0, baseTotal - discountAmount);
    const isCreditSufficient = totalCreditValue >= finalPrice && finalPrice > 0;
    const hasPhysicalProductsInCart = cart.some(item => item.type === 'product');
    const codMaxAmount = Number(omiseConfig?.codMaxAmount ?? 10000);
    const isCodEligible =
        omiseConfig?.enable_cod !== false &&
        hasPhysicalProductsInCart &&
        finalPrice > 0 &&
        (codMaxAmount <= 0 || finalPrice <= codMaxAmount);
    const calculatedCodFee = React.useMemo(() => {
        if (finalPrice <= 0) return 0;
        const feeType = omiseConfig?.codFeeType || 'fixed';
        const feeVal = Math.max(0, Number(omiseConfig?.codFeeValue ?? 30));
        if (feeType === 'percent') {
            const minFee = Math.max(0, Number(omiseConfig?.codMinFee ?? 20));
            return Math.max(minFee, Math.ceil((finalPrice * feeVal) / 100));
        }
        return feeVal;
    }, [finalPrice, omiseConfig?.codFeeType, omiseConfig?.codFeeValue, omiseConfig?.codMinFee]);
    const isFreeCodCouponActive =
        appliedCoupon?.type === 'free_shipping_cod' &&
        hasPhysicalProductsInCart &&
        baseTotal >= Number(appliedCoupon?.minSpend || 0);
    const activeCodFee = paymentMethod === 'cod' && isCodEligible ? (isFreeCodCouponActive ? 0 : calculatedCodFee) : 0;

    // 💳 คำนวณแผนแบ่งจ่ายตรงกับร้าน (Store BNPL ตามวงเงินสมาชิก)
    const bnplMinOrder = Number(omiseConfig?.bnplMinOrder ?? 500);
    const bnplEnabled = omiseConfig?.enable_store_bnpl !== false && finalPrice >= bnplMinOrder && finalPrice > 0;
    const bnplPlan = React.useMemo(() => {
        const feePct = Math.max(0, Number(omiseConfig?.bnplFeePercent ?? 0));
        const intervalDays = Math.max(7, Number(omiseConfig?.bnplIntervalDays ?? 30));
        const terms = bnplTerms === 3 ? 3 : 2;
        const bnplFee = Math.round((finalPrice * feePct) / 100);
        const total = finalPrice + bnplFee;
        const basePerTerm = Math.floor(total / terms);
        const remainder = total - basePerTerm * terms;
        const schedule = [];
        const today = new Date();
        for (let i = 0; i < terms; i++) {
            const d = new Date(today.getTime() + i * intervalDays * 86400000);
            const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
            schedule.push({
                no: i + 1,
                amount: i === 0 ? basePerTerm + remainder : basePerTerm,
                dueDate: iso,
                dueLabel: i === 0 ? 'วันนี้ (งวดแรก)' : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }),
            });
        }
        const firstAmount = schedule[0]?.amount || 0;
        const financedAmount = Math.max(0, total - firstAmount);
        const canUseBnpl =
            bnplEnabled &&
            !bnplSummary.hasOverdue &&
            Number(bnplSummary.creditLimit || 0) > 0 &&
            financedAmount <= Number(bnplSummary.availableLimit || 0);
        return { terms, intervalDays, feePct, bnplFee, total, firstAmount, financedAmount, schedule, canUseBnpl };
    }, [finalPrice, bnplTerms, bnplEnabled, omiseConfig?.bnplFeePercent, omiseConfig?.bnplIntervalDays, bnplSummary]);

    const payableTotal = paymentMethod === 'store_bnpl' ? bnplPlan.firstAmount : (finalPrice + activeCodFee);

    // Available payment methods based on omiseConfig (ตั้งค่าแอปธนาคารขึ้นก่อน)
    const availablePaymentMethods = React.useMemo(() => {
        const methods = [];
        // 1. แอปธนาคาร (Mobile Banking) ขึ้นอันดับแรก
        if (omiseConfig?.enabled && omiseConfig?.publicKey && omiseConfig?.enable_omise_mobile !== false) {
            methods.push('omise_mobile');
        }
        // 2. PromptPay (Omise PromptPay หรือ โอนแนบสลิป)
        if (omiseConfig?.enabled && omiseConfig?.publicKey && omiseConfig?.enable_omise_promptpay !== false) {
            methods.push('omise_promptpay');
        } else if (omiseConfig?.enable_promptpay !== false) {
            methods.push('promptpay');
        }
        // 3. เก็บเงินปลายทาง (COD / iShip) — สำหรับสินค้าจัดส่ง
        if (isCodEligible) methods.push('cod');
        // 3.5 แบ่งจ่ายตรงกับร้าน (Store BNPL ตามสถานะสมาชิก)
        if (bnplEnabled) methods.push('store_bnpl');
        // 4. จ่ายหน้าคลินิก
        if (omiseConfig?.enable_cash !== false) methods.push('cash');
        // 5. หักวงเงินเครดิต (แสดงเสมอเพื่อให้ลูกค้าเห็นยอดเครดิตและกดเติมเครดิตได้ทันที)
        if (omiseConfig?.enable_credit !== false) methods.push('credit');
        // 6. บัตรเครดิต, ผ่อนชำระ, ShopeePay
        if (omiseConfig?.enabled && omiseConfig?.publicKey) {
            if (omiseConfig?.enable_omise_creditcard !== false) methods.push('omise');
            if (omiseConfig?.enable_omise_installment !== false && finalPrice >= (omiseConfig?.installmentMinAmount || 2000)) {
                methods.push('omise_installment');
            }
            if (omiseConfig?.enable_omise_shopeepay !== false) methods.push('omise_shopeepay');
        }
        if (omiseConfig?.enable_promptpay !== false && !methods.includes('promptpay') && !methods.includes('omise_promptpay')) {
            methods.push('promptpay');
        }
        return methods;
    }, [omiseConfig, isCreditSufficient, isCodEligible, finalPrice]);

    React.useEffect(() => {
        if (availablePaymentMethods.length > 0 && !availablePaymentMethods.includes(paymentMethod)) {
            setPaymentMethod(availablePaymentMethods[0]);
        }
    }, [availablePaymentMethods, paymentMethod]);

    if (!isOpen) return null;

    const hasPhysicalProducts = cart.some(item => item.type === 'product');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (hasPhysicalProducts) {
            if (shippingMethod === 'lineman' || shippingMethod === 'store_delivery') {
                const label = shippingMethod === 'store_delivery' ? 'พนักงานจัดส่งของร้าน' : 'ไรเดอร์ LINE MAN';
                if (!String(deliveryInfo.name || '').trim() || !String(deliveryInfo.phone || '').trim()) {
                    setErrorMsg(`กรุณากรอกชื่อและเบอร์โทรผู้รับสำหรับ${label}ติดต่อค่ะ`);
                    setIsEditingAddress(true);
                    return;
                }
                if (!linemanGps && !String(linemanRiderNote || '').trim() && !String(deliveryInfo.addressNo || '').trim()) {
                    setErrorMsg(`กรุณากดปักหมุด GPS หรือระบุจุดรับของ/ที่อยู่ให้${label}ค่ะ`);
                    return;
                }
            } else {
                const addrCheck = validateStandardAddress(deliveryInfo, { requireRecipient: true });
                if (!addrCheck.isValid) {
                    setErrorMsg(addrCheck.errorMessage);
                    setIsEditingAddress(true);
                    return;
                }
            }
        }
        if (finalPrice > 0 && paymentMethod === 'promptpay' && !slipImage) {
            setErrorMsg('กรุณาแนบสลิปการโอนเงิน');
            return;
        }
        if (finalPrice > 0 && paymentMethod === 'store_bnpl') {
            if (!bnplPlan.canUseBnpl) {
                if (bnplSummary.hasOverdue) {
                    setErrorMsg('บัญชีของคุณมีงวดแบ่งจ่ายเกินกำหนด กรุณาชำระงวดที่ค้างก่อนทำรายการใหม่ค่ะ');
                } else if (Number(bnplSummary.creditLimit || 0) <= 0) {
                    setErrorMsg('สิทธิ์แบ่งจ่ายตรงกับร้านเปิดให้สมาชิกสะสมยอดและ VIP Member ค่ะ');
                } else {
                    setErrorMsg(`วงเงินแบ่งจ่ายคงเหลือไม่พอ (คงเหลือ ฿${Number(bnplSummary.availableLimit || 0).toLocaleString()} / ต้องใช้วงเงิน ฿${bnplPlan.financedAmount.toLocaleString()})`);
                }
                return;
            }
            if (!slipImage) {
                setErrorMsg(`กรุณาแนบสลิปโอนชำระงวดแรก (฿${bnplPlan.firstAmount.toLocaleString()})`);
                return;
            }
        }

        const processOrder = async (omiseToken = null, chargeId = null, isPending = false, authorizeUri = null, qrCodeUri = null) => {
            setIsSubmitting(true);
            const formattedAddressOnly = formatStandardAddress(deliveryInfo, { includeRecipient: false });
            const formattedWithRecipient = formatStandardAddress(deliveryInfo, { includeRecipient: true });
            const orderData = {
                cart,
                deliveryInfo: {
                    ...deliveryInfo,
                    address: formattedAddressOnly,
                },
                shippingAddress: hasPhysicalProducts ? formattedWithRecipient : '',
                shippingDetails: hasPhysicalProducts ? { ...deliveryInfo, address: formattedAddressOnly } : null,
                shippingMethod: hasPhysicalProducts ? shippingMethod : 'service',
                linemanInfo:
                    hasPhysicalProducts && shippingMethod === 'lineman'
                        ? {
                              lat: linemanGps?.lat || null,
                              lng: linemanGps?.lng || null,
                              mapsUrl: linemanGps?.mapsUrl || '',
                              distanceKm: linemanGps?.distanceKm ?? null,
                              estimatedFee: linemanGps?.estimatedFee ?? null,
                              riderNote: String(linemanRiderNote || '').trim(),
                              originBranch: selectedBranch,
                              feeMode: 'pay_rider_on_delivery',
                          }
                        : null,
                storeDeliveryInfo:
                    hasPhysicalProducts && shippingMethod === 'store_delivery'
                        ? {
                              lat: linemanGps?.lat || null,
                              lng: linemanGps?.lng || null,
                              mapsUrl: linemanGps?.mapsUrl || '',
                              distanceKm: linemanGps?.distanceKm ?? null,
                              timeSlot: storeDeliverySlot,
                              note: String(linemanRiderNote || '').trim(),
                              originBranch: selectedBranch,
                              deliveryStatus: 'pending',
                          }
                        : null,
                paymentMethod: finalPrice === 0 ? 'free_discount' : paymentMethod,
                slipImage: finalPrice === 0 ? '' : slipImage,
                appliedCoupon,
                baseTotal,
                discountAmount,
                netProductPrice: finalPrice,
                codFee: activeCodFee,
                bnplPlan: paymentMethod === 'store_bnpl' ? bnplPlan : null,
                finalPrice: paymentMethod === 'store_bnpl' ? bnplPlan.total : payableTotal,
                orderNote,
                selectedBranch,
                omiseToken,
                chargeId,
                isPending: finalPrice === 0 ? false : isPending,
                authorizeUri: finalPrice === 0 ? null : authorizeUri,
                qrCodeUri: finalPrice === 0 ? null : qrCodeUri
            };

            const result = await onConfirmOrder(orderData);
            if (!result.success) {
                setErrorMsg(result.message || 'เกิดข้อผิดพลาดในการสั่งซื้อ');
                setIsSubmitting(false);
            } else if (orderData.isPending && orderData.authorizeUri && !orderData.qrCodeUri) {
                // Redirect user to bank's authorization page ONLY if there's no inline QR code to show
                window.location.href = orderData.authorizeUri;
            }
        };

        // 🌟 หากยอดชำระเป็น ฿0 (ใช้สิทธิ์คูปอง 100% หรือบริการฟรี) ดำเนินการสั่งซื้อและเพิ่มคอร์สเข้า POS ทันทีโดยไม่ต้องผ่าน Payment Gateway
        if (finalPrice === 0) {
            await processOrder(null, null, false, null, null);
            return;
        }

        if (paymentMethod === 'omise_mobile') {
            if (!mobileBank) {
                setErrorMsg('กรุณาเลือกแอปพลิเคชันธนาคาร');
                return;
            }
            setIsSubmitting(true);
            try {
                const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        token: '',
                        sourceType: mobileBank,
                        amount: finalPrice,
                        description: `Order from ${customerData?.name || 'Customer'}`,
                        returnUri: LIFF_RETURN_URI
                    })
                });
                const data = await res.json();
                
                if (res.ok && (data.status === 'successful' || data.status === 'pending')) {
                    if (data.status === 'pending' && data.authorize_uri) {
                        await processOrder(null, data.id, true, data.authorize_uri);
                    } else {
                        await processOrder(null, data.id, false, null);
                    }
                } else {
                    setErrorMsg(data.message || data.error || 'การสร้างรายการล้มเหลว');
                    setIsSubmitting(false);
                }
            } catch (err) {
                setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ชำระเงินได้');
                setIsSubmitting(false);
            }
            return;
        }

        if (paymentMethod === 'omise_shopeepay') {
            setIsSubmitting(true);
            try {
                const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        token: '',
                        sourceType: 'shopeepay',
                        amount: finalPrice,
                        description: `Order from ${customerData?.name || 'Customer'}`,
                        returnUri: LIFF_RETURN_URI
                    })
                });
                const data = await res.json();
                
                if (res.ok && (data.status === 'successful' || data.status === 'pending')) {
                    if (data.status === 'pending' && data.authorize_uri) {
                        await processOrder(null, data.id, true, data.authorize_uri);
                    } else {
                        await processOrder(null, data.id, false, null);
                    }
                } else {
                    setErrorMsg(data.message || data.error || 'การสร้างรายการ ShopeePay ล้มเหลว');
                    setIsSubmitting(false);
                }
            } catch (err) {
                setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ชำระเงินได้');
                setIsSubmitting(false);
            }
            return;
        }

        if (paymentMethod === 'omise_promptpay') {
            setIsSubmitting(true);
            try {
                const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        token: '',
                        sourceType: 'promptpay',
                        amount: finalPrice,
                        description: `Order from ${customerData?.name || 'Customer'}`,
                        returnUri: LIFF_RETURN_URI
                    })
                });
                const data = await res.json();
                
                if (res.ok && (data.status === 'successful' || data.status === 'pending')) {
                    const qrCodeUri = data.source?.scannable_code?.image?.download_uri;
                    if (data.status === 'pending' && data.authorize_uri) {
                        await processOrder(null, data.id, true, data.authorize_uri, qrCodeUri);
                    } else {
                        await processOrder(null, data.id, false, null, qrCodeUri);
                    }
                } else {
                    setErrorMsg(data.message || data.error || 'การสร้างรายการ PromptPay ล้มเหลว');
                    setIsSubmitting(false);
                }
            } catch (err) {
                setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ชำระเงินได้');
                setIsSubmitting(false);
            }
            return;
        }

        if (paymentMethod === 'omise_installment') {
            const minAmount = omiseConfig?.installmentMinAmount || 2000;
            if (finalPrice < minAmount) {
                setErrorMsg(`ยอดชำระขั้นต่ำสำหรับการผ่อนชำระคือ ${minAmount.toLocaleString()} บาท`);
                return;
            }
            if (!installmentBank || !installmentTerm) {
                setErrorMsg('กรุณาเลือกธนาคารและจำนวนเดือนที่ต้องการผ่อนชำระ');
                return;
            }
            setIsSubmitting(true);
            try {
                const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        token: '',
                        sourceType: installmentBank,
                        installmentTerm: parseInt(installmentTerm),
                        amount: finalPrice,
                        description: `Order from ${customerData?.name || 'Customer'}`,
                        returnUri: LIFF_RETURN_URI
                    })
                });
                const data = await res.json();
                
                if (res.ok && (data.status === 'successful' || data.status === 'pending')) {
                    if (data.status === 'pending' && data.authorize_uri) {
                        await processOrder(null, data.id, true, data.authorize_uri);
                    } else {
                        await processOrder(null, data.id, false, null);
                    }
                } else {
                    setErrorMsg(data.message || data.error || 'การสร้างรายการผ่อนชำระล้มเหลว');
                    setIsSubmitting(false);
                }
            } catch (err) {
                setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ชำระเงินได้');
                setIsSubmitting(false);
            }
            return;
        }

        if (paymentMethod === 'omise') {
            if (!window.OmiseCard) {
                setErrorMsg('ระบบชำระเงินยังไม่พร้อมใช้งาน กรุณาลองใหม่อีกครั้ง');
                return;
            }
            window.OmiseCard.configure({
                publicKey: omiseConfig.publicKey,
                frameLabel: 'IRIS Clinic',
                submitLabel: 'ชำระเงิน',
                currency: 'THB'
            });
            window.OmiseCard.open({
                amount: finalPrice * 100, // satang
                onCreateTokenSuccess: async (nonce) => {
                    setIsSubmitting(true);
                    try {
                        const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/omiseCharge', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                token: nonce,
                                amount: finalPrice,
                                description: `Order from ${customerData?.name || 'Customer'}`,
                                returnUri: LIFF_RETURN_URI
                            })
                        });
                        const data = await res.json();
                        
                        if (res.ok && (data.status === 'successful' || data.status === 'pending')) {
                            // If it's pending with an authorize_uri (Installment, Internet Banking, etc)
                            if (data.status === 'pending' && data.authorize_uri) {
                                await processOrder(nonce, data.id, true, data.authorize_uri);
                            } else {
                                await processOrder(nonce, data.id, false, null);
                            }
                        } else {
                            setErrorMsg(data.message || data.error || 'การชำระเงินล้มเหลว');
                            setIsSubmitting(false);
                        }
                    } catch (err) {
                        setErrorMsg('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ชำระเงินได้');
                        setIsSubmitting(false);
                    }
                }
            });
            return;
        }

        await processOrder();
    };

    return (
        <div className="fixed inset-0 bg-gray-900/90 backdrop-blur-md z-[100] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in duration-200">
            <div className="bg-gray-50 w-full sm:max-w-md h-[95vh] sm:h-auto max-h-[95vh] overflow-hidden rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col animate-in slide-in-from-bottom-full sm:zoom-in-95">
                
                {/* Header */}
                <div className="bg-white p-4 pt-5 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h2 className="text-lg font-black text-gray-900 flex items-center"><ShoppingCart size={20} className="mr-2 text-teal-600"/> ตะกร้าสินค้า</h2>
                    <button onClick={onClose} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"><X size={18} /></button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto hide-scrollbar bg-gray-50 p-4 space-y-4">
                    {cart.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 opacity-50">
                            <ShoppingCart size={48} className="mb-4" />
                            <p className="font-bold">ตะกร้าของคุณว่างเปล่า</p>
                        </div>
                    ) : (
                        <>
                            {/* 🛵 ตัวเลือกวิธีจัดส่งสินค้า (ส่งพัสดุทั่วไป vs ร้านจัดส่งเอง vs ส่งด่วน LINE MAN) */}
                            {hasPhysicalProducts && (
                                <div className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 space-y-2.5">
                                    <div className="text-[11px] font-black text-gray-800 flex items-center justify-between">
                                        <span className="flex items-center gap-1.5">
                                            <Truck size={14} className="text-teal-600" /> เลือกวิธีจัดส่งสินค้า
                                        </span>
                                        <span className="text-[9.5px] font-bold text-emerald-600">เกาะสมุยมีส่งด่วน!</span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setShippingMethod('parcel')}
                                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                                                shippingMethod === 'parcel'
                                                    ? 'bg-teal-50/90 border-teal-500 ring-1 ring-teal-500/30'
                                                    : 'bg-gray-50/70 border-gray-200 hover:border-teal-300'
                                            }`}
                                        >
                                            <div className="text-[11px] font-black text-gray-900 leading-tight">📦 ส่งพัสดุ</div>
                                            <div className="text-[9.5px] text-gray-500 mt-0.5 leading-tight">ทั่วประเทศ 1–3 วัน</div>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShippingMethod('store_delivery')}
                                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                                                shippingMethod === 'store_delivery'
                                                    ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500/30'
                                                    : 'bg-gray-50/70 border-gray-200 hover:border-indigo-300'
                                            }`}
                                        >
                                            <div className="text-[11px] font-black text-indigo-700 leading-tight">🚗 ร้านส่งเอง</div>
                                            <div className="text-[9.5px] text-indigo-600/80 mt-0.5 leading-tight">สมุย • นัดเวลาได้</div>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setShippingMethod('lineman');
                                                if (paymentMethod === 'cod') setPaymentMethod('promptpay');
                                            }}
                                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                                                shippingMethod === 'lineman'
                                                    ? 'bg-[#00B900]/10 border-[#00B900] ring-1 ring-[#00B900]/30'
                                                    : 'bg-gray-50/70 border-gray-200 hover:border-[#00B900]/50'
                                            }`}
                                        >
                                            <div className="text-[11px] font-black text-[#008C00] leading-tight">🛵 LINE MAN</div>
                                            <div className="text-[9.5px] text-emerald-700/80 mt-0.5 leading-tight">ด่วนใน 1 ชม.</div>
                                        </button>
                                    </div>

                                    {shippingMethod === 'store_delivery' && (
                                        <div className="rounded-xl bg-gradient-to-br from-indigo-50 via-purple-50/50 to-white border border-indigo-200 p-3 space-y-2.5 animate-in fade-in duration-150">
                                            <div>
                                                <div className="text-[11px] font-black text-indigo-900">
                                                    🚗 จัดส่งโดยพนักงานร้าน IRIS Clinic (พื้นที่เกาะสมุย)
                                                </div>
                                                <p className="text-[10px] text-indigo-800/85 mt-0.5 leading-snug">
                                                    พนักงานจาก <b>{selectedBranch}</b> นำส่งตรงถึงมือคุณตามช่วงเวลาที่เลือก รองรับทั้งโอนและชำระปลายทาง
                                                </p>
                                            </div>

                                            <div className="space-y-1">
                                                <label className="text-[10px] font-black text-indigo-900 block">⏰ เลือกช่วงเวลาที่สะดวกรับสินค้า</label>
                                                <div className="grid grid-cols-2 gap-1.5">
                                                    {[
                                                        'ส่งด่วนวันนี้ (ภายใน 1–2 ชม.)',
                                                        'ช่วงเช้า (10:00–12:00)',
                                                        'ช่วงบ่าย (13:00–17:00)',
                                                        'ช่วงเย็น (17:00–20:00)',
                                                    ].map((slot) => (
                                                        <button
                                                            key={slot}
                                                            type="button"
                                                            onClick={() => setStoreDeliverySlot(slot)}
                                                            className={`px-2 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                                                storeDeliverySlot === slot
                                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                                    : 'bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-50'
                                                            }`}
                                                        >
                                                            {slot}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 flex-wrap">
                                                <button
                                                    type="button"
                                                    onClick={handleOpenLinePinRequest}
                                                    className="px-3 py-2 rounded-xl bg-[#00B900] hover:bg-[#009E00] text-white text-[11px] font-black flex items-center gap-1.5 shadow-xs active:scale-95 transition-all cursor-pointer"
                                                >
                                                    <MapPin size={13} />
                                                    💬 ปักหมุดผ่านแชท LINE ร้าน
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handlePinLinemanGps}
                                                    disabled={linemanLocating}
                                                    className="px-3 py-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-black flex items-center gap-1 shadow-2xs active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                                                >
                                                    {linemanLocating
                                                        ? 'กำลังดึง GPS...'
                                                        : linemanGps
                                                            ? '🎯 อัปเดต GPS'
                                                            : '🎯 ดึงพิกัด GPS'}
                                                </button>
                                                {linemanGps && (
                                                    <a
                                                        href={linemanGps.mapsUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-[10px] font-black text-indigo-700 bg-white border border-indigo-200 px-2.5 py-1.5 rounded-xl underline"
                                                    >
                                                        ดูหมุด (ห่าง {linemanGps.distanceKm} กม.)
                                                    </a>
                                                )}
                                            </div>
                                            <p className="text-[9.5px] text-indigo-700/80 leading-snug">
                                                💡 แนะนำแตะ <b>“ปักหมุดผ่านแชท LINE ร้าน”</b> แล้วกด <b>+ → ตำแหน่งที่ตั้ง</b> เพื่อส่งหมุดแม่นยำ 100% ให้ไรเดอร์/พนักงานส่งค่ะ
                                            </p>

                                            {linemanGpsError && (
                                                <p className="text-[10px] font-bold text-rose-600">{linemanGpsError}</p>
                                            )}

                                            <input
                                                type="text"
                                                value={linemanRiderNote}
                                                onChange={(e) => setLinemanRiderNote(e.target.value)}
                                                placeholder="จุดสังเกตให้พนักงานส่ง เช่น ชื่อโรงแรม / ซอย / ฝากหน้าเคาน์เตอร์"
                                                className="w-full bg-white border border-indigo-200 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs text-gray-800 placeholder:text-gray-400 outline-none"
                                            />
                                        </div>
                                    )}

                                    {shippingMethod === 'lineman' && (
                                        <div className="rounded-xl bg-gradient-to-br from-[#00B900]/10 via-emerald-50 to-white border border-[#00B900]/30 p-3 space-y-2.5 animate-in fade-in duration-150">
                                            <div className="flex items-start justify-between gap-2">
                                                <div>
                                                    <div className="text-[11px] font-black text-[#007A00]">
                                                        🛵 ส่งด่วน LINE MAN Messenger (เฉพาะพื้นที่เกาะสมุย)
                                                    </div>
                                                    <p className="text-[10px] text-emerald-800/85 mt-0.5 leading-snug">
                                                        แอดมินจะเรียกไรเดอร์ LINE MAN จาก <b>{selectedBranch}</b> และส่งลิงก์ติดตามให้ทันที • ค่าส่งชำระตามจริงกับไรเดอร์ปลายทาง
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 flex-wrap">
                                                <button
                                                    type="button"
                                                    onClick={handleOpenLinePinRequest}
                                                    className="px-3 py-2 rounded-xl bg-[#00B900] hover:bg-[#009E00] text-white text-[11px] font-black flex items-center gap-1.5 shadow-xs active:scale-95 transition-all cursor-pointer"
                                                >
                                                    <MapPin size={13} />
                                                    💬 ปักหมุดผ่านแชท LINE ร้าน
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handlePinLinemanGps}
                                                    disabled={linemanLocating}
                                                    className="px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 text-[#008C00] border border-[#00B900]/50 text-[11px] font-black flex items-center gap-1 shadow-2xs active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                                                >
                                                    {linemanLocating
                                                        ? 'กำลังดึง GPS...'
                                                        : linemanGps
                                                            ? '🎯 อัปเดต GPS'
                                                            : '🎯 ดึงพิกัด GPS'}
                                                </button>
                                                {linemanGps && (
                                                    <a
                                                        href={linemanGps.mapsUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-[10px] font-black text-emerald-700 bg-white border border-emerald-200 px-2.5 py-1.5 rounded-xl underline"
                                                    >
                                                        ดูหมุด ({linemanGps.distanceKm} กม. • ประมาณ ฿{linemanGps.estimatedFee})
                                                    </a>
                                                )}
                                            </div>
                                            <p className="text-[9.5px] text-emerald-800/85 leading-snug">
                                                💡 แนะนำแตะ <b>“ปักหมุดผ่านแชท LINE ร้าน”</b> แล้วกด <b>+ → ตำแหน่งที่ตั้ง</b> ในแชท LINE เพื่อให้ไรเดอร์ LINE MAN หาพิกัดเจอทันที 100% ค่ะ
                                            </p>

                                            {linemanGpsError && (
                                                <p className="text-[10px] font-bold text-rose-600">{linemanGpsError}</p>
                                            )}

                                            <div>
                                                <input
                                                    type="text"
                                                    value={linemanRiderNote}
                                                    onChange={(e) => setLinemanRiderNote(e.target.value)}
                                                    placeholder="จุดสังเกตให้ไรเดอร์ เช่น หน้าโรงแรม / ซอยตรงข้าม 7-11 / ฝาก รปภ."
                                                    className="w-full bg-white border border-emerald-200 focus:border-[#00B900] rounded-xl px-3 py-2 text-xs text-gray-800 placeholder:text-gray-400 outline-none"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 📍 ที่อยู่จัดส่งสินค้า + สาขา (รองรับสลับที่อยู่ที่บันทึกไว้หลายรายการใน 1 แตะ) */}
                            {hasPhysicalProducts && !isEditingAddress ? (
                                <div className="bg-white rounded-2xl px-3 py-2.5 shadow-sm border border-gray-100 space-y-2">
                                    {savedAddresses.length > 1 && (
                                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 hide-scrollbar">
                                            {savedAddresses.map((addr) => (
                                                <button
                                                    key={addr.id}
                                                    type="button"
                                                    onClick={() => handleSelectSavedAddress(addr)}
                                                    className={`px-2.5 py-1 rounded-xl text-[10px] font-black border shrink-0 transition-all cursor-pointer ${
                                                        selectedSavedAddressId === addr.id
                                                            ? 'bg-teal-600 text-white border-teal-600 shadow-2xs'
                                                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-teal-50'
                                                    }`}
                                                >
                                                    {addr.label || '🏠 บ้าน'}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5 flex-wrap text-xs font-black text-gray-900 leading-tight">
                                                <MapPin size={13} className="text-teal-600 shrink-0" />
                                                <span className="truncate">{deliveryInfo.name}</span>
                                                <span className="text-[11px] font-mono text-teal-700">{deliveryInfo.phone}</span>
                                            </div>
                                            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1 pl-[18px]">
                                                {formatStandardAddress(deliveryInfo, { includeRecipient: false })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-1 shrink-0">
                                            {availableBranches.length > 1 ? (
                                                <select
                                                    value={selectedBranch}
                                                    onChange={e => setSelectedBranch(e.target.value)}
                                                    className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-1.5 py-1 outline-none"
                                                >
                                                    {availableBranches.map(b => <option key={b} value={b}>{b}</option>)}
                                                </select>
                                            ) : (
                                                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 rounded-lg px-2 py-1">
                                                    {selectedBranch}
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingAddress(true)}
                                                className="text-[10px] text-gray-600 font-bold bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg transition-colors"
                                            >
                                                แก้ไข
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3">
                                    {hasPhysicalProducts && (
                                        <div>
                                            <div className="flex justify-between items-center mb-2.5">
                                                <h3 className="text-xs font-black text-gray-800 flex items-center">
                                                    <MapPin size={16} className="mr-1.5 text-teal-600"/> ที่อยู่จัดส่งสินค้า
                                                </h3>
                                            </div>
                                            <div className="space-y-3">
                                                <StandardAddressForm
                                                    value={deliveryInfo}
                                                    onChange={(next) => {
                                                        setDeliveryInfo(next);
                                                        if (errorMsg) setErrorMsg('');
                                                    }}
                                                    showRecipient={true}
                                                    showSmartPaste={true}
                                                    showPreview={true}
                                                    required={true}
                                                    compact={true}
                                                    accentColor="teal"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const check = validateStandardAddress(deliveryInfo, { requireRecipient: true });
                                                        if (!check.isValid) {
                                                            setErrorMsg(check.errorMessage);
                                                            return;
                                                        }
                                                        setErrorMsg('');
                                                        setIsEditingAddress(false);
                                                    }}
                                                    className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-black py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.98]"
                                                >
                                                    ยืนยันที่อยู่จัดส่ง
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    <div className={hasPhysicalProducts ? 'pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2 flex-wrap' : 'flex items-center justify-between gap-2 flex-wrap'}>
                                        <span className="text-[11px] font-black text-gray-700 flex items-center shrink-0">
                                            <Store size={14} className="mr-1.5 text-teal-600"/> สาขา:
                                        </span>
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            {availableBranches.map(branch => (
                                                <button 
                                                    key={branch}
                                                    type="button" 
                                                    onClick={() => setSelectedBranch(branch)}
                                                    className={`px-3 py-1 rounded-xl border font-bold text-[11px] transition-all ${selectedBranch === branch ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-2xs' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}
                                                >
                                                    {branch}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Cart Items */}
                            <div className="space-y-3">
                                {cart.map(item => {
                                    const itemDiscount = getBestCouponForItem(item, MOCK_COUPONS);
                                    const qty = Number(item.qty || 1);
                                    const unitPrice = parseNumber(item.price);
                                    const rawOrig = parseNumber(item.originalPrice || item['ราคาขายเต็ม'] || item['ราคาปกติ'] || item.col_6 || 0);
                                    const showOrigPrice = rawOrig > unitPrice ? rawOrig : 0;
                                    const finalUnitPrice = itemDiscount ? itemDiscount.discountedPrice : unitPrice;
                                    const compareBase = showOrigPrice > 0 ? showOrigPrice : (itemDiscount ? unitPrice : 0);
                                    const itemTotalSaved = compareBase > finalUnitPrice ? (compareBase - finalUnitPrice) * qty : 0;
                                    return (
                                    <div key={item.id} className="bg-white p-3 rounded-2xl flex gap-3 shadow-sm border border-gray-100 relative">
                                        <div className="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden shrink-0 flex items-center justify-center border border-gray-100">
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <Store size={24} className="text-gray-300" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0 py-0.5">
                                            <h3 className="text-xs font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                                            {item.isAddon && (
                                                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded-md mt-0.5 border border-pink-100">
                                                    ✨ บริการเสริมลงเครื่อง {item.sessions ? `(${item.sessions} ครั้ง)` : ''}
                                                </span>
                                            )}
                                            <div className="flex items-center gap-1.5 flex-wrap mt-1">
                                                <span className={`${itemDiscount ? 'text-[#EE4D2D]' : 'text-teal-600'} font-black text-sm leading-none`}>
                                                    ฿{finalUnitPrice.toLocaleString()}
                                                </span>
                                                {compareBase > finalUnitPrice && (
                                                    <span className="text-[11px] text-gray-400 line-through">
                                                        ฿{compareBase.toLocaleString()}
                                                    </span>
                                                )}
                                                {itemTotalSaved > 0 && (
                                                    <span className="inline-flex items-center gap-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9.5px] font-black px-1.5 py-0.5 rounded-md">
                                                        ประหยัด ฿{itemTotalSaved.toLocaleString()}
                                                    </span>
                                                )}
                                                {itemDiscount && (
                                                    <span className="inline-flex items-center gap-0.5 bg-[#EE4D2D]/10 text-[#EE4D2D] border border-[#EE4D2D]/30 text-[9px] font-black px-1.5 py-0.5 rounded shadow-2xs">
                                                        <Ticket size={9} className="stroke-[2.5]" /> โค้ดลด {itemDiscount.tagLabel}
                                                    </span>
                                                )}
                                            </div>
                                            {qty > 1 && (
                                                <p className="text-[10px] text-gray-500 font-medium mt-0.5">
                                                    รวม {qty} ชิ้น: <span className="font-black text-gray-700">฿{(finalUnitPrice * qty).toLocaleString()}</span>
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex flex-col items-end justify-between">
                                            <button onClick={() => removeFromCart(item.id)} className="p-1 text-red-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                            <div className="flex items-center gap-2 bg-gray-50 px-1 py-1 rounded-xl border border-gray-200">
                                                <button type="button" onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-gray-500 shadow-sm border border-gray-100 hover:text-teal-600 hover:border-teal-200"><Minus size={14} strokeWidth={3} /></button>
                                                <span className="text-xs font-black w-4 text-center">{item.qty}</span>
                                                <button type="button" onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-gray-500 shadow-sm border border-gray-100 hover:text-teal-600 hover:border-teal-200"><Plus size={14} strokeWidth={3} /></button>
                                            </div>
                                        </div>
                                    </div>
                                    );
                                })}
                            </div>

                            {/* 👑 แถบอัปเกรดสมาชิก VIP / ดูเงื่อนไขสะสมยอด ฿5,000 ในตะกร้า */}
                            {!isVipMember ? (
                                <div className="bg-gradient-to-br from-teal-50 via-emerald-50/70 to-amber-50/60 rounded-2xl p-3.5 shadow-sm border border-teal-200/80 space-y-2.5">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <Sparkles size={15} className="text-amber-500 shrink-0" />
                                                <h3 className="text-xs font-black text-teal-900">
                                                    อัปเกรดสมาชิก VIP ลดสูงสุด 25% ตลอดชีพ
                                                </h3>
                                            </div>
                                            <p className="text-[10.5px] text-teal-800/90 mt-1 leading-snug">
                                                {accumulatedProductSpend >= 5000 ? (
                                                    <>🎉 ยอดสะสมสินค้าของคุณครบ <b>฿5,000</b> แล้ว! กดอัปเกรดเป็นสมาชิก VIP ได้เลย</>
                                                ) : projectedAccumulatedSpend >= 5000 ? (
                                                    <>🔥 สั่งซื้อออเดอร์นี้ครบ <b>฿5,000</b> ทันที! หรือหากมีบัตรสมาชิกเดิมกดอัปเกรดได้เลย</>
                                                ) : (
                                                    <>มีบัตรสมาชิกเดิม หรือสะสมยอดซื้อสินค้าครบ <b>฿5,000</b> เพื่อรับราคาสมาชิก (สะสมอีก <b>฿{needForVipTarget.toLocaleString()}</b>)</>
                                                )}
                                            </p>
                                            {potentialVipSavings > 0 && (
                                                <div className="mt-1 inline-flex items-center gap-1 bg-amber-100/90 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-full text-[10px] font-black">
                                                    💰 หากเป็น VIP ออเดอร์นี้ประหยัดเพิ่มอีก ~฿{potentialVipSavings.toLocaleString()}!
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* แถบความคืบหน้ายอดสะสม 5,000 บาท */}
                                    <div className="space-y-1">
                                        <div className="flex justify-between text-[10px] font-bold text-teal-800">
                                            <span>ยอดสะสมปัจจุบัน ฿{accumulatedProductSpend.toLocaleString()}</span>
                                            <span>เป้าหมาย ฿5,000 ({vipProgressPct}%)</span>
                                        </div>
                                        <div className="h-2 bg-white/80 rounded-full overflow-hidden border border-teal-100">
                                            <div
                                                className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-500"
                                                style={{ width: `${vipProgressPct}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-2 pt-0.5">
                                        {onRequestVIPUpgrade && (
                                            <button
                                                type="button"
                                                onClick={onRequestVIPUpgrade}
                                                className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:brightness-105 text-white text-[11px] font-black shadow-xs active:scale-[0.98] transition-all cursor-pointer"
                                            >
                                                👑 อัปเกรด / มีบัตรสมาชิกแล้ว
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setShowVipTermsModal(true)}
                                            className="py-2 px-3 rounded-xl bg-white hover:bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-black shadow-2xs active:scale-[0.98] transition-all cursor-pointer shrink-0"
                                        >
                                            📋 ดูเงื่อนไข
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="bg-gradient-to-r from-teal-50 to-emerald-50/70 rounded-2xl p-3 border border-teal-200/80 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-xs font-black text-teal-800 flex items-center gap-1.5">
                                            <Sparkles size={14} className="text-amber-500 shrink-0" />
                                            <span>คุณได้รับสิทธิ์สมาชิก VIP แล้ว (ลดสูงสุด 25% ตลอดชีพ)</span>
                                        </div>
                                        {memberSavings > 0 && (
                                            <p className="text-[10.5px] font-bold text-emerald-700 mt-0.5">
                                                🎉 ออเดอร์นี้ประหยัดจากราคาสมาชิกไปแล้ว ฿{memberSavings.toLocaleString()}
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowVipTermsModal(true)}
                                        className="text-[10px] font-black text-teal-700 bg-white border border-teal-200 px-2.5 py-1.5 rounded-xl shrink-0 cursor-pointer active:scale-95"
                                    >
                                        สิทธิ์ VIP
                                    </button>
                                </div>
                            )}

                            {/* 🎟️ คูปองส่วนลด (ล่างรายการสินค้าทันที) */}
                            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-800 flex items-center mb-3">
                                    <Tag size={16} className="mr-1.5 text-rose-500"/> โค้ดส่วนลด / คูปอง CRM
                                </h3>
                                {appliedCoupon ? (
                                    <div className="bg-gradient-to-r from-rose-50 to-orange-50 border border-rose-200/90 p-3.5 rounded-2xl flex justify-between items-center shadow-xs">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-10 h-10 bg-gradient-to-tr from-[#EE4D2D] to-rose-500 text-white rounded-xl flex items-center justify-center shrink-0 shadow-xs">
                                                <Ticket size={20} />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <span className="text-xs font-black text-rose-600">{appliedCoupon.code}</span>
                                                    <span className="text-[9px] font-bold bg-[#EE4D2D]/10 text-[#EE4D2D] px-1.5 py-0.5 rounded border border-[#EE4D2D]/20">
                                                        ลดอัตโนมัติ 🔥
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-gray-600 font-medium line-clamp-1">{appliedCoupon.desc || appliedCoupon.name}</p>
                                                {discountAmount > 0 && (
                                                    <p className="text-[10px] font-black text-emerald-600 mt-0.5">
                                                        ประหยัดทันที ฿{discountAmount.toLocaleString()}
                                                    </p>
                                                )}
                                                {appliedCoupon.type === 'free_shipping_cod' && (
                                                    <p className={`text-[10px] font-black mt-0.5 ${isFreeCodCouponActive ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                        {isFreeCodCouponActive
                                                            ? `🚚 ส่งฟรี + ฟรีค่าเก็บปลายทาง COD${calculatedCodFee > 0 ? ` (ประหยัด ฿${calculatedCodFee})` : ''}`
                                                            : `สั่งซื้อเพิ่มอีก ฿${Math.max(0, Number(appliedCoupon.minSpend || 300) - baseTotal).toLocaleString()} เพื่อรับสิทธิ์ส่งฟรี COD`}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1.5 shrink-0 ml-2">
                                            <button 
                                                type="button" 
                                                onClick={() => setShowCouponSelector(true)} 
                                                className="text-[10px] text-rose-600 font-bold bg-white px-2.5 py-1 rounded-lg border border-rose-200 hover:bg-rose-50 shadow-2xs active:scale-95 transition-all"
                                            >
                                                เปลี่ยนโค้ด
                                            </button>
                                            <button 
                                                type="button" 
                                                onClick={() => { setAppliedCoupon(null); setCouponDismissed(true); }} 
                                                className="text-[9px] text-gray-400 hover:text-red-500 transition-colors"
                                            >
                                                ไม่ใช้โค้ด
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button 
                                        type="button"
                                        onClick={() => setShowCouponSelector(true)}
                                        className="w-full flex items-center justify-between bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl px-4 py-3 transition-colors group"
                                    >
                                        <div className="flex items-center gap-2">
                                            <Percent size={18} className="text-gray-400 group-hover:text-rose-500 transition-colors" />
                                            <span className="text-xs font-bold text-gray-600 group-hover:text-gray-800">เลือกหรือกรอกโค้ดส่วนลด</span>
                                        </div>
                                        <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2 py-1 rounded-md">คุ้มกว่า!</span>
                                    </button>
                                )}
                            </div>

                            {/* 🌟 แถบแนะนำสินค้าซื้อคู่กัน (เมื่อซื้อสินค้า) หรือ บริการเสริมลงเครื่อง (เมื่อซื้อคอร์ส) 🌟 */}
                            {addToCart && hasPhysicalProducts && !cart.some(item => item.type === 'course' || item.type === 'service' || item.isCourse) ? (
                                (() => {
                                    const upsellProducts = (recommendedProducts || []).filter(p => !cart.some(c => c.id === p.id)).slice(0, 10);
                                    if (upsellProducts.length === 0) return null;
                                    const needForFreeCod = Math.max(0, 300 - baseTotal);
                                    return (
                                        <div className="bg-gradient-to-br from-emerald-50/70 via-teal-50/40 to-cyan-50/50 rounded-2xl p-3.5 shadow-sm border border-teal-100">
                                            <div className="flex items-center justify-between mb-1.5 gap-2">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <Sparkles size={15} className="text-teal-600 shrink-0" />
                                                    <h3 className="text-xs font-black text-slate-800 truncate">
                                                        สินค้าแนะนำซื้อคู่กัน
                                                    </h3>
                                                </div>
                                                {needForFreeCod > 0 ? (
                                                    <span className="text-[10px] text-emerald-700 font-black bg-white px-2 py-0.5 rounded-full border border-emerald-200 shadow-2xs shrink-0">
                                                        อีก ฿{needForFreeCod.toLocaleString()} ส่งฟรี COD!
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] text-teal-700 font-bold bg-white px-2 py-0.5 rounded-full border border-teal-200 shadow-2xs shrink-0">
                                                        ส่งฟรี COD แล้ว ✓
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar -mx-1 px-1">
                                                {upsellProducts.map(prod => (
                                                    <div
                                                        key={prod.id}
                                                        className="w-32 shrink-0 bg-white rounded-xl p-2 border border-teal-100/80 shadow-2xs flex flex-col justify-between"
                                                    >
                                                        <div>
                                                            <div className="w-full aspect-square rounded-lg overflow-hidden bg-slate-50 mb-1.5 border border-slate-100 flex items-center justify-center">
                                                                {prod.image ? (
                                                                    <img src={prod.image} alt={prod.name} className="w-full h-full object-contain p-1 mix-blend-multiply" />
                                                                ) : (
                                                                    <ShoppingBag size={20} className="text-slate-300" />
                                                                )}
                                                            </div>
                                                            <h4 className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-tight min-h-[28px]">{prod.name}</h4>
                                                            <div className="flex items-baseline gap-1 mt-1">
                                                                <span className="text-xs font-black text-[#EE4D2D]">฿{Number(prod.price || 0).toLocaleString()}</span>
                                                                {prod.isUsingMemberPrice && prod.originalPrice > prod.price && (
                                                                    <span className="text-[9px] text-gray-400 line-through">฿{Number(prod.originalPrice).toLocaleString()}</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => addToCart(prod)}
                                                            className="mt-2 w-full py-1.5 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 bg-teal-600 hover:bg-teal-700 text-white shadow-xs active:scale-95 transition-all"
                                                        >
                                                            <Plus size={11} strokeWidth={3} /> เพิ่ม
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })()
                            ) : addToCart && (
                                <div className="bg-gradient-to-br from-pink-50/70 via-rose-50/40 to-purple-50/50 rounded-2xl p-3.5 shadow-sm border border-pink-100">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <div className="flex items-center gap-1.5">
                                            <Sparkles size={15} className="text-pink-500 fill-pink-500" />
                                            <h3 className="text-xs font-black text-slate-800">
                                                บริการเสริมแนะนำ / ลงเครื่องรายครั้ง
                                            </h3>
                                        </div>
                                        <span className="text-[10px] text-pink-600 font-bold bg-white px-2 py-0.5 rounded-full border border-pink-200 shadow-2xs">
                                            เริ่มต้น ฿100
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 mb-2.5">
                                        แตะเพื่อเพิ่มบริการเครื่องดูแลผิวหน้าทำควบคู่ในบิลนี้:
                                    </p>
                                    
                                    <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar -mx-1 px-1">
                                        {MACHINE_TREATMENT_ADDONS.map(addon => {
                                            const inCart = cart.some(c => c.id === `addon-${addon.id}` || c.name.includes(addon.name));
                                            return (
                                                <div 
                                                    key={addon.id}
                                                    className="w-36 shrink-0 bg-white rounded-xl p-2.5 border border-pink-100/80 shadow-2xs flex flex-col justify-between"
                                                >
                                                    <div>
                                                        {addon.image && (
                                                            <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-slate-50 mb-1.5 border border-slate-100 flex items-center justify-center">
                                                                <img src={addon.image} alt={addon.name} className="w-full h-full object-cover" />
                                                            </div>
                                                        )}
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="text-[9px] font-bold text-slate-400">ลงเครื่อง</span>
                                                            <span className="text-xs font-black text-pink-600">฿{addon.price}</span>
                                                        </div>
                                                        <h4 className="text-xs font-black text-slate-800 line-clamp-1">{addon.name}</h4>
                                                        <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{addon.desc}</p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const mainCourse = cart.find(c => c.type === 'course' && !c.isAddon);
                                                            const defaultSessions = Math.max(1, Number(mainCourse?.sessions || mainCourse?.selectedPromoOption?.sessions || 1));
                                                            const totalPrice = Number(addon.price || 0) * defaultSessions;
                                                            addToCart({
                                                                id: `addon-${addon.id}`,
                                                                name: defaultSessions > 1 ? `${addon.name} (บริการเสริม ${defaultSessions} ครั้ง)` : `${addon.name} (บริการเสริม)`,
                                                                addonBaseName: addon.name,
                                                                price: totalPrice,
                                                                unitPrice: Number(addon.price || 0),
                                                                originalPrice: totalPrice,
                                                                type: 'course',
                                                                qty: 1,
                                                                sessions: defaultSessions,
                                                                desc: `${addon.desc} (จำนวน ${defaultSessions} ครั้ง)`,
                                                                items: `${addon.desc} (จำนวน ${defaultSessions} ครั้ง)`,
                                                                isAddon: true,
                                                                category: 'ลงเครื่อง'
                                                            });
                                                        }}
                                                        disabled={inCart}
                                                        className={`mt-2 w-full py-1.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                                                            inCart 
                                                                ? 'bg-slate-100 text-slate-400 cursor-default'
                                                                : 'bg-pink-500 hover:bg-pink-600 text-white shadow-xs active:scale-95'
                                                        }`}
                                                    >
                                                        {inCart ? (
                                                            <><Check size={11} strokeWidth={3}/> เพิ่มแล้ว</>
                                                        ) : (
                                                            <><Plus size={11} strokeWidth={3}/> เพิ่ม {(() => {
                                                                const mainCourse = cart.find(c => c.type === 'course' && !c.isAddon);
                                                                const defaultSessions = Math.max(1, Number(mainCourse?.sessions || mainCourse?.selectedPromoOption?.sessions || 1));
                                                                const totalPrice = Number(addon.price || 0) * defaultSessions;
                                                                return defaultSessions > 1 ? `${defaultSessions} ครั้ง ฿${totalPrice.toLocaleString()}` : `฿${totalPrice.toLocaleString()}`;
                                                            })()}</>
                                                        )}
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Order Note */}
                            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-800 mb-2">หมายเหตุถึงร้านค้า (ตัวเลือก)</h3>
                                <textarea 
                                    placeholder="ฝากข้อความถึงร้านค้า เช่น แพ็คกันกระแทกหนาๆ..." 
                                    value={orderNote} 
                                    onChange={e => setOrderNote(e.target.value)} 
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:border-teal-500 outline-none h-16 resize-none"
                                />
                            </div>

                            {/* Payment Method */}
                            {finalPrice === 0 ? (
                                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm">
                                    <Sparkles size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
                                            สิทธิ์ส่วนลด 100% / สิทธิ์บริการฟรี
                                        </h4>
                                        <p className="text-[11px] text-emerald-600 mt-1 leading-relaxed">
                                            ยอดชำระสุทธิ ฿0 ไม่ต้องโอนเงินหรือชำระค่าบริการ ระบบจะสร้างใบคอร์สและบันทึกประวัติเข้าสู่ระบบ POS ของคลินิกให้ทันทีค่ะ ✨
                                        </p>
                                    </div>
                                </div>
                            ) : (
                            <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                                <h3 className="text-xs font-black text-gray-800 flex items-center mb-3"><CreditCard size={16} className="mr-1.5 text-teal-600"/> เลือกวิธีชำระเงิน</h3>
                                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                                    {/* 1. แอปธนาคาร (โอนแอปธนาคารขึ้นก่อนตามที่ลูกค้าต้องการ) */}
                                    {omiseConfig?.enabled && omiseConfig?.publicKey && omiseConfig?.enable_omise_mobile !== false && (
                                    <button type="button" onClick={() => setPaymentMethod('omise_mobile')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'omise_mobile' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}>
                                        <Store size={20} className={paymentMethod === 'omise_mobile' ? 'text-teal-600' : 'text-gray-400'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">แอปธนาคาร</span>
                                    </button>
                                    )}

                                    {/* 2. PromptPay */}
                                    {omiseConfig?.enabled && omiseConfig?.publicKey && omiseConfig?.enable_omise_promptpay !== false ? (
                                    <button type="button" onClick={() => setPaymentMethod('omise_promptpay')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'omise_promptpay' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}>
                                        <QrCode size={20} className={paymentMethod === 'omise_promptpay' ? 'text-teal-600' : 'text-gray-400'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">PromptPay</span>
                                    </button>
                                    ) : (
                                    omiseConfig?.enable_promptpay !== false && (
                                    <button type="button" onClick={() => setPaymentMethod('promptpay')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'promptpay' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}>
                                        <QrCode size={20} className={paymentMethod === 'promptpay' ? 'text-teal-600' : 'text-gray-400'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">โอนเงิน<br/>(แนบสลิป)</span>
                                    </button>
                                    )
                                    )}

                                    {/* 2.5 เก็บเงินปลายทาง (COD / iShip) */}
                                    {isCodEligible && (
                                    <button type="button" onClick={() => setPaymentMethod('cod')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${paymentMethod === 'cod' ? 'bg-orange-50 border-orange-500 text-orange-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-orange-300'}`}>
                                        <Truck size={20} className={paymentMethod === 'cod' ? 'text-orange-600' : 'text-gray-400'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">
                                            เก็บปลายทาง<br/>
                                            {isFreeCodCouponActive
                                                ? <span className="text-emerald-600 font-black">(ฟรี COD!)</span>
                                                : `(COD${calculatedCodFee > 0 ? ` +฿${calculatedCodFee}` : ''})`}
                                        </span>
                                    </button>
                                    )}

                                    {/* 2.6 แบ่งจ่ายตรงกับร้าน (Store BNPL ตามสถานะสมาชิก) */}
                                    {bnplEnabled && (
                                    <button type="button" onClick={() => setPaymentMethod('store_bnpl')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${paymentMethod === 'store_bnpl' ? 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-indigo-300'}`}>
                                        <Wallet size={20} className={paymentMethod === 'store_bnpl' ? 'text-indigo-600' : 'text-gray-400'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">แบ่งจ่ายร้าน<br/>({bnplPlan.feePct === 0 ? '0%' : `${bnplPlan.feePct}%`})</span>
                                    </button>
                                    )}

                                    {/* 3. จ่ายหน้าคลินิก */}
                                    {omiseConfig?.enable_cash !== false && (
                                    <button type="button" onClick={() => setPaymentMethod('cash')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'cash' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}>
                                        <Store size={20} className={paymentMethod === 'cash' ? 'text-teal-600' : 'text-gray-400'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">จ่ายหน้า<br/>คลินิก</span>
                                    </button>
                                    )}

                                    {/* 4. หักวงเงินเครดิต */}
                                    {omiseConfig?.enable_credit !== false && (
                                    <button 
                                        type="button" 
                                        onClick={() => setPaymentMethod('credit')} 
                                        className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${paymentMethod === 'credit' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-600 hover:border-teal-300'}`}
                                    >
                                        <Banknote size={20} className={paymentMethod === 'credit' ? 'text-teal-600' : 'text-teal-500'} />
                                        <span className="text-[9px] font-bold text-center leading-tight">
                                            ชำระด้วย<br/>เครดิต
                                        </span>
                                    </button>
                                    )}

                                    {/* 5. บัตรเครดิต, ผ่อนชำระ, ShopeePay */}
                                    {omiseConfig?.enabled && omiseConfig?.publicKey && (
                                        <>
                                            {omiseConfig?.enable_omise_creditcard !== false && (
                                            <button type="button" onClick={() => setPaymentMethod('omise')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'omise' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}>
                                                <CreditCard size={20} className={paymentMethod === 'omise' ? 'text-teal-600' : 'text-gray-400'} />
                                                <span className="text-[9px] font-bold text-center leading-tight">บัตรเครดิต</span>
                                            </button>
                                            )}
                                            {omiseConfig?.enable_omise_installment !== false && (
                                            <button 
                                                type="button" 
                                                onClick={() => {
                                                    const minAmount = omiseConfig?.installmentMinAmount || 2000;
                                                    if (finalPrice >= minAmount) setPaymentMethod('omise_installment');
                                                }} 
                                                className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'omise_installment' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'} ${finalPrice < (omiseConfig?.installmentMinAmount || 2000) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            >
                                                <CreditCard size={20} className={paymentMethod === 'omise_installment' ? 'text-teal-600' : 'text-gray-400'} />
                                                <span className="text-[9px] font-bold text-center leading-tight">ผ่อนชำระ</span>
                                            </button>
                                            )}
                                            {omiseConfig?.enable_omise_shopeepay !== false && (
                                            <button type="button" onClick={() => setPaymentMethod('omise_shopeepay')} className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all ${paymentMethod === 'omise_shopeepay' ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-sm scale-[1.02]' : 'border-gray-200 text-gray-500 hover:border-teal-300'}`}>
                                                <ShoppingBag size={20} className={paymentMethod === 'omise_shopeepay' ? 'text-teal-600' : 'text-gray-400'} />
                                                <span className="text-[9px] font-bold text-center leading-tight">ShopeePay</span>
                                            </button>
                                            )}
                                        </>
                                    )}
                                </div>

                                {paymentMethod === 'omise_mobile' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                            <h4 className="text-xs font-bold text-gray-800 mb-3 flex items-center"><Store size={16} className="mr-1.5 text-teal-600"/> เลือกแอปพลิเคชันธนาคาร</h4>
                                            <div className="grid grid-cols-2 gap-2">
                                                {MOBILE_BANKS.map((bank) => (
                                                    <button
                                                        key={bank.id}
                                                        type="button"
                                                        onClick={() => setMobileBank(bank.id)}
                                                        className={`p-2 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                                                            mobileBank === bank.id 
                                                                ? 'bg-teal-50/80 border-teal-500 shadow-sm ring-1 ring-teal-500' 
                                                                : 'bg-white border-gray-200 hover:border-teal-300'
                                                        }`}
                                                    >
                                                        <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 shadow-2xs border border-gray-100 flex items-center justify-center bg-white p-0.5">
                                                            {bank.logo ? (
                                                                <img 
                                                                    src={bank.logo} 
                                                                    alt={bank.name} 
                                                                    className="w-full h-full object-contain rounded-lg"
                                                                    onError={(e) => {
                                                                        e.target.style.display = 'none';
                                                                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                                                                    }}
                                                                />
                                                            ) : null}
                                                            <div className={`w-full h-full rounded-lg ${bank.logo ? 'hidden' : 'flex'} items-center justify-center ${bank.color}`}>
                                                                <span className="text-[9px] font-black">{bank.shortName}</span>
                                                            </div>
                                                        </div>
                                                        <span className="text-[10px] sm:text-[11px] font-bold text-gray-800 leading-tight flex-1">{bank.name}</span>
                                                        {mobileBank === bank.id && <CheckCircle2 size={16} className="text-teal-600 ml-auto shrink-0" />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === 'omise_promptpay' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                                        <div className="bg-teal-50/80 rounded-2xl p-4 flex flex-col items-center justify-center text-center border border-teal-200/80">
                                            <div className="w-16 h-10 bg-white rounded-xl shadow-xs border border-teal-100 p-1 flex items-center justify-center mb-2">
                                                <img src="/banks/promptpay.png" alt="PromptPay" className="w-full h-full object-contain" />
                                            </div>
                                            <p className="text-xs font-bold text-teal-900">ชำระผ่าน PromptPay QR Code</p>
                                            <p className="text-[10px] text-teal-700/80 mt-1">ระบบจะแสดง QR Code อัตโนมัติหลังจากกดยืนยันสั่งซื้อ</p>
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === 'omise_installment' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                                            <h4 className="text-xs font-bold text-gray-800 mb-3 flex items-center"><Banknote size={16} className="mr-1.5 text-teal-600"/> 1. เลือกธนาคาร</h4>
                                            <div className="grid grid-cols-2 gap-2 mb-4">
                                                {INSTALLMENT_BANKS.map((bank) => (
                                                    <button
                                                        key={bank.id}
                                                        type="button"
                                                        onClick={() => setInstallmentBank(bank.id)}
                                                        className={`p-2 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                                                            installmentBank === bank.id 
                                                                ? 'bg-teal-50/80 border-teal-500 shadow-sm ring-1 ring-teal-500' 
                                                                : 'bg-white border-gray-200 hover:border-teal-300'
                                                        }`}
                                                    >
                                                        <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 shadow-2xs border border-gray-100 flex items-center justify-center bg-white p-0.5">
                                                            {bank.logo ? (
                                                                <img 
                                                                    src={bank.logo} 
                                                                    alt={bank.name} 
                                                                    className="w-full h-full object-contain rounded-lg"
                                                                    onError={(e) => {
                                                                        e.target.style.display = 'none';
                                                                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                                                                    }}
                                                                />
                                                            ) : null}
                                                            <div className={`w-full h-full rounded-lg ${bank.logo ? 'hidden' : 'flex'} items-center justify-center ${bank.color}`}>
                                                                <span className="text-[9px] font-black">{bank.shortName}</span>
                                                            </div>
                                                        </div>
                                                        <span className="text-[10px] sm:text-[11px] font-bold text-gray-800 leading-tight flex-1">{bank.name}</span>
                                                        {installmentBank === bank.id && <CheckCircle2 size={16} className="text-teal-600 ml-auto shrink-0" />}
                                                    </button>
                                                ))}
                                            </div>

                                            <h4 className="text-xs font-bold text-gray-800 mb-3 flex items-center mt-4"><Check size={16} className="mr-1.5 text-teal-600"/> 2. เลือกระยะเวลาผ่อนชำระ</h4>
                                            <div className="grid grid-cols-4 gap-2">
                                                {INSTALLMENT_TERMS.map((term) => {
                                                    const monthlyAmount = finalPrice / term;
                                                    return (
                                                        <button
                                                            key={term}
                                                            type="button"
                                                            onClick={() => setInstallmentTerm(term)}
                                                            className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 transition-all ${installmentTerm === term ? 'bg-white border-teal-500 shadow-sm ring-1 ring-teal-500' : 'bg-white border-gray-200 hover:border-teal-300'}`}
                                                        >
                                                            <span className="text-sm font-black text-gray-800">{term} <span className="text-[10px] font-normal text-gray-500">เดือน</span></span>
                                                            <span className="text-[9px] font-bold text-teal-600">฿{monthlyAmount.toLocaleString(undefined, {minimumFractionDigits:0, maximumFractionDigits:0})}/ด.</span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {paymentMethod === 'credit' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                                        <div className={`rounded-xl p-4 flex flex-col items-center justify-center text-center border border-dashed ${isCreditSufficient ? 'bg-teal-50 border-teal-200' : 'bg-amber-50 border-amber-200'}`}>
                                            <Banknote size={32} className={isCreditSufficient ? 'text-teal-500 mb-2' : 'text-amber-500 mb-2'} />
                                            <p className="text-xs font-bold text-gray-800">ยอดเครดิตคงเหลือ: ฿{totalCreditValue.toLocaleString()}</p>
                                            {!isCreditSufficient ? (
                                                <>
                                                    <p className="text-[10px] text-rose-600 mt-1 font-bold">
                                                        ขาดอีก ฿{Math.max(0, finalPrice - totalCreditValue).toLocaleString()} สำหรับยอดชำระ ฿{finalPrice.toLocaleString()}
                                                    </p>
                                                    {onOpenWalletTopUp && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                onClose?.();
                                                                onOpenWalletTopUp();
                                                            }}
                                                            className="mt-2.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-[11px] font-black shadow-sm active:scale-95 transition-all cursor-pointer"
                                                        >
                                                            + เติมเครดิตผ่านแอปธนาคารทันที
                                                        </button>
                                                    )}
                                                </>
                                            ) : (
                                                <p className="text-[10px] text-teal-600 mt-1 font-bold">ยอดเครดิตคงเหลือหลังชำระ: ฿{(totalCreditValue - finalPrice).toLocaleString()}</p>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {paymentMethod === 'promptpay' && (
                                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                                        <div className="bg-gray-50 rounded-xl p-4 flex flex-col items-center justify-center text-center border border-dashed border-gray-200 mb-4">
                                            <QrCode size={48} className="text-gray-400 mb-2" />
                                            <p className="text-xs font-bold text-gray-800">สแกนจ่ายผ่าน QR Code</p>
                                            <p className="text-[10px] text-gray-500 mt-1">ชื่อบัญชี: บจก. ไอริส เนเจอร์ส</p>
                                            <p className="text-[10px] text-gray-500">เลขที่บัญชี: 123-4-56789-0 (KBANK)</p>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-gray-500 mb-2">แนบหลักฐานการโอนเงิน</label>
                                            <input type="file" accept="image/*" onChange={e => {
                                                const file = e.target.files[0];
                                                if(file) {
                                                    const reader = new FileReader();
                                                    reader.onload = e => setSlipImage(e.target.result);
                                                    reader.readAsDataURL(file);
                                                }
                                            }} className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100 cursor-pointer" />
                                        </div>
                                        {slipImage && (
                                            <div className="mt-3 relative w-24 h-32 rounded-xl overflow-hidden border border-gray-200 shadow-sm group">
                                                <img src={slipImage} alt="Slip" className="w-full h-full object-cover" />
                                                <button onClick={() => setSlipImage(null)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"><X size={12} /></button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {/* กล่องรายละเอียดแบ่งจ่ายตรงกับร้าน (Store BNPL) */}
                                {paymentMethod === 'store_bnpl' && bnplEnabled && (
                                    <div className="mt-3 p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200 space-y-3 animate-in fade-in">
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="text-xs font-black text-indigo-900 flex items-center gap-1.5">
                                                <Wallet size={15} className="text-indigo-600" /> แบ่งจ่ายตรงกับคลินิก ({bnplSummary.tierLabel})
                                            </div>
                                            <span className="px-2 py-0.5 rounded-full bg-white border border-indigo-200 text-[10px] font-black text-indigo-700">
                                                วงเงินคงเหลือ ฿{Number(bnplSummary.availableLimit || 0).toLocaleString()}
                                            </span>
                                        </div>

                                        {bnplSummary.hasOverdue ? (
                                            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700">
                                                ⚠️ บัญชีของคุณมีงวดแบ่งจ่ายเกินกำหนด กรุณาชำระงวดที่ค้างก่อนจึงจะใช้วงเงินเพิ่มได้ค่ะ
                                            </div>
                                        ) : Number(bnplSummary.creditLimit || 0) <= 0 ? (
                                            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
                                                💡 สิทธิ์แบ่งจ่ายตรงกับร้านเปิดให้ <b>สมาชิกสะสมยอด (วงเงิน ฿{Number(omiseConfig?.bnplLimitAccum ?? 2000).toLocaleString()})</b> และ <b>VIP Member (วงเงิน ฿{Number(omiseConfig?.bnplLimitVip ?? 5000).toLocaleString()})</b> — สั่งซื้อสะสมยอดวันนี้เพื่อปลดล็อกสิทธิ์ได้เลยค่ะ!
                                            </div>
                                        ) : (
                                            <>
                                                <div className="grid grid-cols-2 gap-2">
                                                    {[2, 3].map((t) => (
                                                        <button
                                                            key={t}
                                                            type="button"
                                                            onClick={() => setBnplTerms(t)}
                                                            className={`py-2 px-3 rounded-xl border text-xs font-black transition ${
                                                                bnplTerms === t
                                                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                                    : 'bg-white text-indigo-800 border-indigo-200'
                                                            }`}
                                                        >
                                                            แบ่ง {t} งวด (ทุก {bnplPlan.intervalDays} วัน)
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="bg-white rounded-xl border border-indigo-100 p-2.5 space-y-1.5 text-[11px]">
                                                    {bnplPlan.schedule.map((s) => (
                                                        <div key={s.no} className="flex justify-between items-center">
                                                            <span className="font-bold text-gray-700">
                                                                งวดที่ {s.no} ({s.dueLabel})
                                                            </span>
                                                            <span className={`font-black ${s.no === 1 ? 'text-indigo-700' : 'text-gray-800'}`}>
                                                                ฿{s.amount.toLocaleString()}
                                                            </span>
                                                        </div>
                                                    ))}
                                                    <div className="pt-1.5 border-t border-indigo-50 flex justify-between text-[10px] text-gray-500">
                                                        <span>ใช้วงเงินสมาชิก (งวดที่ 2{bnplPlan.terms === 3 ? '–3' : ''})</span>
                                                        <span className={`font-black ${bnplPlan.canUseBnpl ? 'text-emerald-600' : 'text-rose-600'}`}>
                                                            ฿{bnplPlan.financedAmount.toLocaleString()} / ฿{Number(bnplSummary.availableLimit || 0).toLocaleString()}
                                                        </span>
                                                    </div>
                                                </div>

                                                {!bnplPlan.canUseBnpl ? (
                                                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] font-bold text-rose-700">
                                                        วงเงินคงเหลือไม่พอสำหรับยอดผ่อนนี้ (ขาดอีก ฿{(bnplPlan.financedAmount - Number(bnplSummary.availableLimit || 0)).toLocaleString()})
                                                    </div>
                                                ) : (
                                                    <div className="bg-white rounded-xl border border-dashed border-indigo-200 p-3 space-y-2">
                                                        <div className="text-[11px] font-black text-indigo-900">
                                                            โอนชำระงวดแรกวันนี้: ฿{bnplPlan.firstAmount.toLocaleString()}
                                                        </div>
                                                        <div className="text-[10px] text-gray-500">
                                                            บจก. ไอริส เนเจอร์ส • 123-4-56789-0 (KBANK)
                                                        </div>
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            onChange={e => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const reader = new FileReader();
                                                                    reader.onload = ev => setSlipImage(ev.target.result);
                                                                    reader.readAsDataURL(file);
                                                                }
                                                            }}
                                                            className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 cursor-pointer"
                                                        />
                                                        {slipImage && (
                                                            <div className="relative w-20 h-24 rounded-lg overflow-hidden border border-indigo-200">
                                                                <img src={slipImage} alt="Slip" className="w-full h-full object-cover" />
                                                                <button type="button" onClick={() => setSlipImage(null)} className="absolute top-1 right-1 bg-red-500 text-white p-0.5 rounded-full">
                                                                    <X size={10} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}
                                {/* กล่องรายละเอียดเก็บเงินปลายทาง (COD) */}
                                {paymentMethod === 'cod' && isCodEligible && (
                                    <div className="mt-3 p-3.5 rounded-2xl bg-orange-50/80 border border-orange-200 space-y-1.5">
                                        <div className="text-xs font-black text-orange-900 flex items-center gap-1.5">
                                            <Truck size={15} className="text-orange-600" /> ชำระเงินปลายทาง (COD) ผ่านขนส่ง
                                        </div>
                                        <p className="text-[11px] text-orange-800 leading-relaxed">
                                            ไม่ต้องโอนเงินล่วงหน้า รอรับพัสดุและชำระเงินสด/โอนกับพนักงานขนส่งหน้าบ้านได้เลยค่ะ
                                            {activeCodFee > 0 && (
                                                <> (มีค่าธรรมเนียมบริการ COD <b>+฿{activeCodFee.toLocaleString()}</b>)</>
                                            )}
                                        </p>
                                    </div>
                                )}
                            </div>
                            )}
                        </>
                    )}
                </div>

                {/* Footer Totals */}
                {cart.length > 0 && (
                    <div className="bg-white border-t border-gray-200 p-4 pb-safe shrink-0">
                        {errorMsg && (
                            <div className="mb-3 bg-red-50 text-red-600 text-[10px] font-bold p-2 rounded-lg flex items-center">
                                <AlertCircle size={14} className="mr-1.5 shrink-0" />
                                {errorMsg}
                            </div>
                        )}
                        <div className="space-y-1.5 mb-4">
                            <div className="flex justify-between items-center">
                                <span className="text-[11px] font-bold text-gray-500">ยอดรวมสินค้า</span>
                                <span className={`text-xs font-bold ${discountAmount > 0 ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                                    ฿{baseTotal.toLocaleString()}
                                </span>
                            </div>
                            {memberSavings > 0 && (
                                <div className="flex justify-between items-center text-amber-900 bg-gradient-to-r from-amber-50 to-yellow-50 px-2.5 py-1.5 rounded-xl border border-amber-200/90">
                                    <div className="flex items-center gap-1.5">
                                        <Sparkles size={14} className="text-amber-500 shrink-0" />
                                        <span className="text-[11px] font-black">ได้รับสิทธิ์ส่วนลดสมาชิก VIP แล้ว</span>
                                    </div>
                                    <span className="text-xs font-black text-emerald-600">ประหยัด ฿{memberSavings.toLocaleString()}</span>
                                </div>
                            )}
                            {discountAmount > 0 && (
                                <div className="flex justify-between items-center text-[#EE4D2D] bg-[#EE4D2D]/5 px-2.5 py-1.5 rounded-xl border border-[#EE4D2D]/20">
                                    <div className="flex items-center gap-1.5">
                                        <Ticket size={14} className="text-[#EE4D2D] stroke-[2.5]" />
                                        <span className="text-[11px] font-black text-[#EE4D2D]">โค้ดลดอัตโนมัติ ({appliedCoupon?.code})</span>
                                    </div>
                                    <span className="text-xs font-black text-[#EE4D2D]">-฿{discountAmount.toLocaleString()}</span>
                                </div>
                            )}
                            {isFreeCodCouponActive && paymentMethod === 'cod' && (
                                <div className="flex justify-between items-center text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-xl border border-emerald-200">
                                    <div className="flex items-center gap-1.5">
                                        <Truck size={14} className="text-emerald-600" />
                                        <span className="text-[11px] font-black">ใช้โค้ดส่งฟรี COD ({appliedCoupon?.code})</span>
                                    </div>
                                    <span className="text-xs font-black text-emerald-700">
                                        {calculatedCodFee > 0 && <span className="line-through text-gray-400 mr-1 font-normal">฿{calculatedCodFee}</span>}
                                        ฟรี ฿0
                                    </span>
                                </div>
                            )}
                            {activeCodFee > 0 && (
                                <div className="flex justify-between items-center text-orange-700 bg-orange-50 px-2.5 py-1.5 rounded-xl border border-orange-200">
                                    <div className="flex items-center gap-1.5">
                                        <Truck size={14} className="text-orange-600" />
                                        <span className="text-[11px] font-black">ค่าธรรมเนียมเก็บเงินปลายทาง (COD)</span>
                                    </div>
                                    <span className="text-xs font-black">+฿{activeCodFee.toLocaleString()}</span>
                                </div>
                            )}
                            <div className="flex justify-between items-end pt-2 border-t border-gray-100">
                                <div>
                                    <span className="text-xs font-bold text-gray-500 block">
                                        {paymentMethod === 'cod'
                                            ? 'ยอดชำระปลายทางสุทธิ'
                                            : paymentMethod === 'store_bnpl'
                                                ? `ชำระงวดแรกวันนี้ (ผ่อน ${bnplPlan.terms} งวด)`
                                                : 'ยอดชำระสุทธิ'}
                                    </span>
                                    {(discountAmount + memberSavings + (isFreeCodCouponActive && paymentMethod === 'cod' ? calculatedCodFee : 0)) > 0 && (
                                        <span className="text-[10px] font-black text-emerald-600 flex items-center gap-0.5 mt-0.5">
                                            <Sparkles size={11} className="text-emerald-500" /> ประหยัดรวม ฿{(discountAmount + memberSavings + (isFreeCodCouponActive && paymentMethod === 'cod' ? calculatedCodFee : 0)).toLocaleString()}
                                        </span>
                                    )}
                                </div>
                                <span className="text-2xl font-black text-[#EE4D2D] leading-none">฿{payableTotal.toLocaleString()}</span>
                            </div>
                        </div>
                        <button 
                            onClick={handleSubmit} 
                            disabled={isSubmitting}
                            className="w-full bg-gradient-to-r from-[#FF6B2B] via-[#EE4D2D] to-[#E5391B] hover:from-[#FF5719] hover:to-[#D93215] disabled:opacity-70 disabled:scale-100 text-white font-black text-sm py-4 rounded-2xl shadow-lg shadow-orange-500/30 active:scale-[0.98] transition-all flex items-center justify-center space-x-2"
                        >
                            {isSubmitting ? (
                                <><Loader2 size={18} className="animate-spin" /> <span>กำลังดำเนินการ...</span></>
                            ) : finalPrice === 0 ? (
                                <span>ยืนยันรับสิทธิ์ทันที (ฟรี)</span>
                            ) : appliedCoupon && (discountAmount > 0 || isFreeCodCouponActive) ? (
                                <><Ticket size={17} className="shrink-0" /> <span>{memberSavings > 0 ? 'ซื้อโดยใช้โค้ด (ราคาสมาชิก)' : 'ซื้อโดยใช้โค้ด'}</span></>
                            ) : memberSavings > 0 ? (
                                <><Sparkles size={17} className="shrink-0 text-yellow-200" /> <span>สั่งซื้อราคาสมาชิก</span></>
                            ) : paymentMethod === 'store_bnpl' ? (
                                <><Wallet size={17} className="shrink-0" /> <span>ยืนยันแบ่งจ่ายร้าน ({bnplPlan.terms} งวด)</span></>
                            ) : paymentMethod === 'cod' ? (
                                <><Truck size={17} className="shrink-0" /> <span>สั่งซื้อเก็บเงินปลายทาง (COD)</span></>
                            ) : (
                                <span>ยืนยันการสั่งซื้อ</span>
                            )}
                        </button>
                    </div>
                )}
            </div>

            <CouponSelectorModal
                showCouponSelector={showCouponSelector}
                setShowCouponSelector={setShowCouponSelector}
                customerData={customerData}
                MOCK_COUPONS={MOCK_COUPONS}
                applyCoupon={(code) => {
                    const cleanCode = String(code || '').trim().toUpperCase();
                    const found = (MOCK_COUPONS || []).find(c => String(c.code || '').trim().toUpperCase() === cleanCode);
                    if (found) {
                        const minSpendReq = Number(found.minSpend || 0);
                        if (minSpendReq > 0 && baseTotal < minSpendReq) {
                            alert(`คูปอง ${found.code} ใช้ได้เมื่อยอดสั่งซื้อขั้นต่ำ ฿${minSpendReq.toLocaleString()} (ยอดปัจจุบัน ฿${baseTotal.toLocaleString()})`);
                            return;
                        }
                        if (found.type === 'free_shipping_cod') {
                            if (!hasPhysicalProductsInCart) {
                                alert('คูปองส่งฟรี เก็บปลายทาง ใช้ได้กับรายการสินค้าจัดส่งเท่านั้น');
                                return;
                            }
                            if (isCodEligible) setPaymentMethod('cod');
                        }
                        if (found.type === 'course_percent' || found.type === 'course_fixed') {
                            const scope = found.scope || (found.targetCategory ? 'category' : (found.posItemName === 'ทุกคอร์ส' || !found.posItemName ? 'all_courses' : 'specific'));
                            if (scope === 'specific') {
                                const targetName = (found.posItemName || found.courseName || '').toLowerCase().trim();
                                const matchedItem = cart.find(item => {
                                    const iName = (item.name || '').toLowerCase().trim();
                                    return iName.includes(targetName) || targetName.includes(iName);
                                });
                                if (!matchedItem) {
                                    alert(`คูปองนี้ใช้เป็นส่วนลดสำหรับ "${found.posItemName || found.courseName || 'คอร์สที่กำหนด'}" เท่านั้น กรุณาเพิ่มรายการดังกล่าวลงในตะกร้าก่อนใช้คูปอง`);
                                    return;
                                }
                            } else if (scope === 'category') {
                                const targetCat = String(found.targetCategory || '').toLowerCase();
                                const targetLabel = String(found.targetCategoryLabel || '').toLowerCase();
                                const matched = cart.some(item => {
                                    const itemCat = String(item.category || item.itemCategory || item.targetCategory || '').toLowerCase();
                                    const itemName = String(item.name || '').toLowerCase();
                                    return itemCat === targetCat || (targetCat && itemCat.includes(targetCat)) || 
                                           (targetLabel && (itemName.includes(targetLabel) || itemCat.includes(targetLabel))) ||
                                           (targetCat === 'facial' && (itemName.includes('นวดหน้า') || itemName.includes('ผิวหน้า') || /^\[?[a-j]\]?/i.test(itemName))) ||
                                           (targetCat === 'acne_clear' && itemName.includes('สิว')) ||
                                           (targetCat === 'machine' && (itemName.includes('เครื่อง') || itemName.includes('rf') || itemName.includes('ไครโอ'))) ||
                                           (targetCat === 'ipl' && itemName.includes('ipl'));
                                });
                                if (!matched) {
                                    alert(`คูปองนี้ใช้เป็นส่วนลดสำหรับหมวด "${found.targetCategoryLabel || found.targetCategory}" เท่านั้น กรุณาเลือกคอร์สในหมวดนี้ลงตะกร้าก่อน`);
                                    return;
                                }
                            }
                        }
                        setAppliedCoupon(found);
                        setCouponDismissed(false);
                        setShowCouponSelector(false);
                        setErrorMsg('');
                    } else {
                        alert('ไม่พบโค้ดส่วนลดนี้ หรือโค้ดหมดอายุแล้ว');
                    }
                }}
            />

            {/* 👑 Modal เงื่อนไขการสะสมยอดและการสมัครสมาชิก VIP */}
            {showVipTermsModal && (
                <div
                    className="fixed inset-0 z-[130] bg-slate-900/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
                    onClick={() => setShowVipTermsModal(false)}
                >
                    <div
                        className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl border border-teal-100 max-h-[86vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="bg-gradient-to-r from-teal-600 via-emerald-600 to-teal-700 p-4 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center text-lg">👑</div>
                                <div>
                                    <h3 className="text-sm font-black">เงื่อนไขสะสมยอด &amp; สมัครสมาชิก VIP</h3>
                                    <p className="text-[10.5px] text-teal-100">สิทธิพิเศษส่วนลดสูงสุด 25% ตลอดชีพ</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowVipTermsModal(false)}
                                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer"
                                aria-label="ปิด"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="p-4 overflow-y-auto space-y-3 text-xs text-slate-700">
                            {/* สถานะยอดสะสมปัจจุบัน */}
                            <div className="rounded-2xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200/80 p-3.5 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="font-black text-teal-900">สถานะของคุณปัจจุบัน</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${isVipMember ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-amber-800 border border-amber-200'}`}>
                                        {isVipMember ? '👑 สมาชิก VIP แล้ว' : 'สมาชิกทั่วไป'}
                                    </span>
                                </div>
                                {!isVipMember && (
                                    <>
                                        <div className="flex justify-between text-[11px] font-bold text-teal-800">
                                            <span>ยอดสะสมซื้อสินค้า: ฿{accumulatedProductSpend.toLocaleString()}</span>
                                            <span>เป้าหมาย ฿5,000 ({vipProgressPct}%)</span>
                                        </div>
                                        <div className="h-2.5 bg-white rounded-full overflow-hidden border border-teal-100">
                                            <div
                                                className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full"
                                                style={{ width: `${vipProgressPct}%` }}
                                            />
                                        </div>
                                        <p className="text-[10.5px] text-teal-700">
                                            {needForVipTarget <= 0
                                                ? '🎉 ยอดสะสมของคุณครบ ฿5,000 แล้ว สามารถกดอัปเกรดเป็น VIP ได้ทันที!'
                                                : `สะสมยอดซื้อสินค้าเพิ่มอีก ฿${needForVipTarget.toLocaleString()} เพื่อปลดล็อกสิทธิ์ VIP ตลอดชีพ`}
                                        </p>
                                    </>
                                )}
                            </div>

                            {/* วิธีสมัคร / อัปเกรด 2 ช่องทาง */}
                            <div className="space-y-2">
                                <h4 className="font-black text-slate-900 text-xs">📌 ช่องทางการอัปเกรดเป็นสมาชิก VIP</h4>
                                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 space-y-1">
                                    <div className="font-black text-teal-800">1. สะสมยอดซื้อผลิตภัณฑ์ครบ ฿5,000</div>
                                    <p className="text-[11px] text-slate-600 leading-relaxed">
                                        สะสมยอดซื้อผลิตภัณฑ์ดูแลผิว IRIS Clinic ครบ 5,000 บาท (สามารถสะสมรวมหลายบิลได้ ไม่จำกัดระยะเวลา) เมื่อครบแล้วกดปุ่มอัปเกรดเพื่อเปิดใช้ราคาสมาชิก VIP ทันที
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 space-y-1">
                                    <div className="font-black text-teal-800">2. ลูกค้าที่มีบัตรสมาชิก IRIS เดิมอยู่แล้ว</div>
                                    <p className="text-[11px] text-slate-600 leading-relaxed">
                                        หากคุณมีบัตรสมาชิกหรือเคยสมัครสมาชิกไว้ที่หน้าสาขา สามารถกด <b>"อัปเกรด / ยืนยันบัตรสมาชิก"</b> แล้วกรอกข้อมูล/แนบรูปบัตรเพื่อให้แอดมินอนุมัติสิทธิ์ VIP เข้าแอปได้ทันทีโดยไม่ต้องสะสมยอดใหม่ค่ะ
                                    </p>
                                </div>
                            </div>

                            {/* สิทธิพิเศษที่จะได้รับ */}
                            <div className="rounded-2xl bg-amber-50/80 border border-amber-200/80 p-3 space-y-1.5">
                                <h4 className="font-black text-amber-900 text-xs">✨ สิทธิพิเศษสมาชิก VIP ตลอดชีพ</h4>
                                <ul className="text-[11px] text-amber-900/90 space-y-1 list-disc pl-4 leading-relaxed">
                                    <li>รับ <b>ราคาสมาชิก VIP ส่วนลดสูงสุด 25% ตลอดชีพ</b> ไม่มีหมดอายุ</li>
                                    <li>ใช้ร่วมกับโค้ดส่วนลดและโปรส่งฟรี COD ในตะกร้าได้ตามเงื่อนไข</li>
                                    <li>สะสมแต้มแลกของรางวัล คูปองวันเกิด และสิทธิ์จองคิว/โปรโมชั่นพิเศษก่อนใคร</li>
                                </ul>
                            </div>
                        </div>

                        <div className="p-3.5 border-t border-slate-100 bg-white flex gap-2">
                            <button
                                type="button"
                                onClick={() => setShowVipTermsModal(false)}
                                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer"
                            >
                                ปิด
                            </button>
                            {!isVipMember && onRequestVIPUpgrade && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowVipTermsModal(false);
                                        onRequestVIPUpgrade();
                                    }}
                                    className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 hover:brightness-105 text-white text-xs font-black shadow-md shadow-teal-500/20 cursor-pointer active:scale-[0.98]"
                                >
                                    👑 อัปเกรด / ยืนยันบัตรสมาชิกเลย
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
