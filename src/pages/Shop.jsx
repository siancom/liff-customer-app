import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Image as ImageIcon, ArrowRight, Sparkles, ShoppingCart, Ticket, HeartPulse, ShoppingBag, Loader2, HistoryIcon, Star, Truck, Percent, Search, X, Gift, ShieldCheck, MessageCircle, CheckCircle2, Zap, LayoutGrid, Wallet, Package, ClipboardList, XCircle, ChevronRight, Award, ExternalLink, Flame, Camera } from 'lucide-react';
import { getFuzzyKey, parseNumber, parseThaiDate } from '../utils/helpers';
import { computeFinalPrice } from '../utils/priceUtils';
import { getBestCouponForItem } from '../utils/couponUtils';
import PriceCompareModal from '../components/modals/PriceCompareModal';



const Shop = ({
    setActiveNav,
    setOrderFilter,
    setIsCustomOrderOpen,
    shopTab,
    setShopTab,
    activeCourseCategory: propActiveCourseCategory,
    setActiveCourseCategory: propSetActiveCourseCategory,
    dbProducts = [],
    dbFirestoreProducts = [],
    dbMasterCourses = [],
    wooImagesMap = new Map(),
    selectedPackages,
    setSelectedPackages,
    setSelectedProduct,
    handleAddToCart,
    customerData,
    MOCK_COUPONS,
    handleCollectCoupon,
    buyAgainItems,
    isPaginating,
    shopDisplayLimit,
    cart = [],
    setIsCartModalOpen,
    onOpenSkinCheck,
    mySingleCourses,
    pointsEnabled = true,
    imageSearchEnabled = true,
    onShowCourseQR,
    onOpenFacialTreatment,
    dbOrders = [],
    dbHistories = []
}) => {
    const [localSelectedPackages, setLocalSelectedPackages] = useState({});
    const activeSelectedPackages = (selectedPackages && typeof selectedPackages === 'object' && Object.keys(selectedPackages).length > 0) ? selectedPackages : localSelectedPackages;
    const handleSelectPackage = (courseId, pkgId) => {
        setLocalSelectedPackages(prev => ({ ...prev, [courseId]: pkgId }));
        if (typeof setSelectedPackages === 'function') {
            try { setSelectedPackages(prev => ({ ...(prev || {}), [courseId]: pkgId })); } catch(e) {}
        }
    };

    const [priceCheckItem, setPriceCheckItem] = useState(null);
    const [competitorPrice, setCompetitorPrice] = useState('');
    const [showCrmPosterModal, setShowCrmPosterModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [internalCourseCategory, setInternalCourseCategory] = useState('all');
    const activeCourseCategory = propActiveCourseCategory !== undefined ? propActiveCourseCategory : internalCourseCategory;
    const setActiveCourseCategory = propSetActiveCourseCategory || setInternalCourseCategory;
    const [activeProductCategory, setActiveProductCategory] = useState('all');
    const [localDisplayLimit, setLocalDisplayLimit] = useState(10);
    const observerTarget = useRef(null);

    // 📸 Shopee-style Visual Photo Search AI
    const imageSearchInputRef = useRef(null);
    const [imageSearchPreview, setImageSearchPreview] = useState('');
    const [isImageSearching, setIsImageSearching] = useState(false);
    const [imageSearchResult, setImageSearchResult] = useState(null); // { detectedItem, reply, matchedItems, error }

    const handleVisualImageSearch = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = '';
        setIsImageSearching(true);
        setImageSearchResult(null);

        try {
            const compressed = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onerror = reject;
                reader.onload = () => {
                    const img = new Image();
                    img.onerror = reject;
                    img.onload = () => {
                        const scale = Math.min(1, 768 / img.width);
                        const w = Math.round(img.width * scale);
                        const h = Math.round(img.height * scale);
                        const canvas = document.createElement('canvas');
                        canvas.width = w;
                        canvas.height = h;
                        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
                        resolve(canvas.toDataURL('image/jpeg', 0.78));
                    };
                    img.src = reader.result;
                };
                reader.readAsDataURL(file);
            });
            setImageSearchPreview(compressed);

            const lookupMap = new Map();
            const compactCatalog = [];
            const allItems = [...(dbProducts || []), ...(dbMasterCourses || [])];
            for (const item of allItems) {
                const id = String(item.id || getFuzzyKey(item, ["รหัส", "รหัสคอส", "col_1"]) || '');
                const sku = String(item.sku || item.SKU || getFuzzyKey(item, ["รหัสสินค้า", "รหัส", "รหัสคอส", "col_1"]) || item.code || id || '').trim();
                const name = String(item.name || getFuzzyKey(item, ["ชื่อสินค้า", "ชื่อคอส", "col_2", "col_4"]) || '').trim();
                if (!id || !name || lookupMap.has(id)) continue;
                const price = parseNumber(item.price || getFuzzyKey(item, ["ราคาขายเต็ม", "ราคาขาย", "ราคา", "col_6", "col_5"])) || 0;
                const image = item.image || item["รูปภาพ"] || item.firebaseImageUrl || item.col_13 || (Array.isArray(item.images) ? item.images[0] : '') || '';
                const category = String(item.category || item["ประเภท"] || item.itemCategory || 'สินค้า/คอร์ส IRIS');
                lookupMap.set(id, { id, sku, name, price, image, category, raw: item });
                compactCatalog.push({ id, sku, name: name.slice(0, 90), price, category: category.slice(0, 35) });
            }

            const res = await fetch('https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisAiChat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: 'ช่วยสแกนรูปภาพนี้และค้นหาสินค้าหรือคอร์สของร้าน IRIS ที่ตรงกันหรือใกล้เคียงที่สุด 1-4 รายการค่ะ',
                    imageBase64: compressed,
                    imageMimeType: 'image/jpeg',
                    customerName: customerData?.nickname || customerData?.name || 'คุณลูกค้า',
                    catalog: compactCatalog.slice(0, 90),
                }),
            });
            const data = await res.json();
            if (!data?.ok) throw new Error(data?.error || 'สแกนรูปไม่สำเร็จ');

            const matchedItems = (data.matchedProductIds || [])
                .map((id) => lookupMap.get(String(id)))
                .filter(Boolean);

            setImageSearchResult({
                detectedItem: data.detectedItem || 'ผลิตภัณฑ์ความงาม',
                reply: data.reply || '',
                matchedItems,
                error: '',
            });
        } catch (err) {
            setImageSearchResult({
                detectedItem: '',
                reply: '',
                matchedItems: [],
                error: err.message || 'ไม่สามารถวิเคราะห์รูปภาพได้ในขณะนี้ กรุณาลองใหม่อีกครั้งค่ะ',
            });
        } finally {
            setIsImageSearching(false);
        }
    };

    const clearVisualImageSearch = () => {
        setImageSearchPreview('');
        setImageSearchResult(null);
        setIsImageSearching(false);
    };

    // Reset display limit on tab change
    useEffect(() => {
        setLocalDisplayLimit(10);
    }, [shopTab, activeCourseCategory]);

    const observer = useRef(null);
    const lastElementRef = useCallback(node => {
        if (observer.current) observer.current.disconnect();
        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                setLocalDisplayLimit(prev => prev + 10);
            }
        }, { threshold: 0.1, rootMargin: '100px' });
        if (node) observer.current.observe(node);
    }, []);

    // Stable shuffle function
    const shuffleArray = (array) => {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    };

    const COURSE_CATEGORIES = [
        { id: 'all', label: 'ทั้งหมด' },
        { id: 'promo', label: 'โปรโมชั่น' },
        { id: 'facial', label: 'ผิวหน้า (A-J)' },
        { id: 'acne_clear', label: 'เคลียร์สิว' },
        { id: 'machine', label: 'ลงเครื่อง' },
        { id: 'acne_sets', label: 'รักษาสิว/ฝ้า' },
        { id: 'nourish', label: 'บำรุงฟื้นฟู' },
        { id: 'body', label: 'ผิวกาย' },
        { id: 'single', label: 'รายครั้ง' },
        { id: 'ipl', label: 'IPL กำจัดขน' },
        { id: 'general', label: 'ทั่วไป' }
    ];

    // 🌟 ตรวจสอบว่าคอร์สหมดเขต / ปิดการใช้งานหรือไม่ (ไม่แสดงให้ลูกค้าเห็น)
    const isCourseExpired = (mc) => {
        if (!mc) return true;
        if (mc.isAvailableInShop === false) return true;
        const status = String(getFuzzyKey(mc, ["สถานะ", "status", "การใช้งาน", "state"]) || '').trim();
        if (status === 'ร่าง' || status === 'draft' || status === 'ปิดใช้งาน' || status === 'ปิด' || status === 'ไม่แสดง' || status === 'ซ่อน' || status === 'หมดเขต' || status === 'หมดอายุ') {
            return true;
        }
        // ตรวจสอบวันหมดเขตเฉพาะเมื่อกำหนดไว้อย่างชัดเจนในระบบใหม่ (รูปแบบ YYYY-MM-DD)
        const rawEnd = mc.endDate || mc.expireDate;
        if (rawEnd && /^\d{4}-\d{2}-\d{2}$/.test(String(rawEnd).trim())) {
            const end = new Date(rawEnd);
            end.setHours(23, 59, 59, 999);
            if (end.getTime() < Date.now()) return true;
        }
        return false;
    };

    // 🌟 ดึง URL รูปภาพของคอร์สที่ถูกต้อง (ต้องเป็นลิงก์ภาพจริงจากแอดมิน ไม่ใช่สต็อก Unsplash, บาร์โค้ด หรือตัวเลข/สตริงเก่า)
    const getValidCourseImages = (mc) => {
        if (!mc) return [];
        const rawCandidates = [
            mc.image,
            mc["รูปภาพ"],
            mc.firebaseImageUrl,
            mc.img,
            mc.photo,
            mc["รูปโปรโมชั่น"],
            ...(Array.isArray(mc.images) ? mc.images.map(img => typeof img === 'object' ? img?.src : img) : []),
            mc.col_13
        ];
        const results = [];
        for (const raw of rawCandidates) {
            if (!raw || typeof raw !== 'string') continue;
            const parts = raw.split(/[\n, ]+/).map(s => s.trim());
            for (const s of parts) {
                if ((s.startsWith('http://') || s.startsWith('https://') || s.startsWith('/')) &&
                    !s.includes('images.unsplash.com') &&
                    !s.includes('unsplash') &&
                    !s.includes('barcode.tec-it.com') &&
                    !s.includes('placeholder') &&
                    !s.includes('default')) {
                    if (!results.includes(s)) results.push(s);
                }
            }
        }
        return results;
    };

    const getValidCourseImage = (mc) => {
        const list = getValidCourseImages(mc);
        return list.length > 0 ? list[0] : '';
    };

    // 🌟 ตรวจสอบว่าคอร์สมีรูปภาพพร้อมเปิดขายหรือไม่
    // (ตามคำสั่ง: ยกเครื่องใหม่ถ้าคอร์สไหนใส่รูปจากฝั่งแอดมินเรียบร้อย เปิดขายฝั่งลูกค้าได้เลย และรูปที่ระบบใส่มาเองไม่แสดง)
    const hasCourseImage = (mc) => {
        if (mc.isBrochure) return true;
        return Boolean(getValidCourseImage(mc));
    };

    // 🌟 ตรวจสอบว่าคอร์สนี้มีการอัปเดตหรือเพิ่มจากฝั่งแอดมินเท่านั้น (ตามคำสั่ง: แสดงเฉพาะที่มีการอัพเดทจากฝั่งแอดมินเท่านั้น)
    const isAdminUpdatedCourse = (mc) => {
        if (!mc) return false;
        // 1. มี flag ระบุสร้าง/แก้ไขจากระบบใหม่ หรือเปิดขาย
        if (mc.isNewSystem === true || mc.isAvailableInShop === true || mc.source === 'new_system') return true;
        
        // 2. มีการบันทึก updatedAt หรือ createdAt จากระบบแอดมิน
        if (mc.updatedAt) return true;
        if (mc.createdAt && typeof mc.createdAt === 'string' && mc.createdAt.includes('T')) return true;

        // 3. มีตัวเลือกโปรโมชั่น (promoOptions) ที่สร้างจากแอดมิน
        if (Array.isArray(mc.promoOptions) && mc.promoOptions.length > 0) return true;

        // 4. รหัสเป็นรหัสโปรโมชั่นที่สร้างจากแอดมิน
        const code = String(getFuzzyKey(mc, ["รหัสคอส", "รหัส", "col_1"]) || '').trim();
        if (code.startsWith('PROMO-')) return true;

        // 5. รูปภาพอัปโหลดเข้า Firebase Storage จากระบบแอดมิน
        const img = getValidCourseImage(mc);
        if (img.includes('firebasestorage.googleapis.com')) return true;

        return false;
    };

    // 🌟 ตรวจสอบว่าคอร์สนี้ควรแสดงในแท็บไหน (courses = คอร์สแพ็กเกจ & โปรโมชั่น, single_courses = บริการรายครั้ง)
    const isCourseForTab = (mc, currentTab) => {
        const cat = getCourseCategory(mc);
        if (cat === 'old_courses') return false;

        const hasSingleOpt = Array.isArray(mc.promoOptions) && mc.promoOptions.some(o => String(o.sessions || '1') === '1');
        const hasOptions = Array.isArray(mc.promoOptions) && mc.promoOptions.length > 0;
        const qty = String(getFuzzyKey(mc, ["จำนวนครั้ง", "col_7"]) || '').trim();

        if (currentTab === 'courses') {
            // 🌟 คอร์สก่อนหน้านี้และคอร์สใหม่ทั้งหมดแสดงในแท็บคอร์สเสมอหากมีรูป
            return true;
        } else if (currentTab === 'single_courses') {
            // บริการรายครั้ง: มี 1 ครั้ง หรือมีตัวเลือก 1 ครั้ง
            if (hasOptions) return hasSingleOpt;
            return qty === '1';
        }
        return false;
    };

    const getCourseCategory = (c) => {
        if (!c) return 'other';
        if (c.itemCategory === 'โปรโมชั่นโบรชัวร์' || c.isBrochure) {
            let n = String(c.name || '');
            if (n.startsWith('[') || n.includes('ทรีทเม้นท์') || /^bro-trt/i.test(c.id || '')) return 'facial';
            if (n.includes('รักษาสิว/ฝ้า') || /^bro-set/i.test(c.id || '')) return 'acne_sets';
            if (n.includes('บำรุง') || /^bro-mnt/i.test(c.id || '')) return 'nourish';
            if (n.includes('ลงเครื่อง') || /^bro-mac/i.test(c.id || '')) return 'machine';
            return 'facial';
        }
        const type = String(getFuzzyKey(c, ["ประเภท", "col_2", "หมวดหมู่"]) || '').trim();
        if (type === 'โปรโมชั่น' || type === 'โปร') return 'promo';
        if (type === 'ผิวหน้า (A-J)') return 'facial';
        if (type === 'เคลียร์สิว') return 'acne_clear';
        if (type === 'ลงเครื่อง') return 'machine';
        if (type === 'รักษาสิว/ฝ้า' || type === 'ดูแลสิว') return 'acne_sets';
        if (type === 'บำรุงฟื้นฟู') return 'nourish';
        if (type === 'ผิวกาย') return 'body';
        if (type === 'รายครั้ง') return 'single';
        if (type === 'IPL กำจัดขน') return 'ipl';
        if (type === 'ทั่วไป' || type === 'ประจำร้าน') return 'general';
        if (type === 'วอคอิน') return 'walkin';
        
        let code = String(getFuzzyKey(c, ["รหัสคอส", "col_1"]) || '').trim();
        if (!code) return 'general';
        if (code.startsWith('PROMO-') || code.toLowerCase().startsWith('promo')) return 'promo';
        if (code.startsWith('F-MA') || code.startsWith('F-M') || code.startsWith('MACH-')) return 'machine';
        if (code.startsWith('F-AC')) return 'acne_clear';
        if (code.startsWith('F-S') || code.startsWith('ACNE-') || code.startsWith('ACTIVE-')) return 'acne_sets';
        if (code.startsWith('F-N') || code.startsWith('CARE-')) return 'nourish';
        if (code.startsWith('F-IPL') || code.startsWith('IPL-')) return 'ipl';
        if (/^F-[A-J]/.test(code)) return 'facial';
        return 'general';
    };

    // Helper to determine if an item in dbProducts is actually a service / machine addon / course
    const isServiceOrCourseProduct = (p) => {
        if (!p) return false;
        const name = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || p.name || '').trim();
        const cat = String(getFuzzyKey(p, ["หมวดสินค้า", "หมวดหมู่", "category"]) || '').trim();
        const unit = String(getFuzzyKey(p, ["หน่วยนับ", "unit"]) || '').trim();
        const code = String(getFuzzyKey(p, ["รหัส", "col_1", "sku"]) || p.sku || '').trim().toUpperCase();

        // 1. หมวดสินค้าหรือหน่วยนับระบุเป็นบริการ / ลงเครื่อง / คอร์ส
        if (cat.includes('ลงเครื่อง') || cat.includes('บริการ') || cat.includes('คอร์ส') || cat.includes('คอส') || cat.includes('ทรีตเมนต์') || cat.includes('ทรีทเมนต์')) return true;
        if (unit.includes('ครั้ง') || unit.includes('คอร์ส') || unit.includes('คอส')) return true;

        // 2. รหัสกลุ่มเครื่อง / คอร์ส (เช่น F-M, F-MA, MACH, CR-)
        if (code.startsWith('F-M') || code.startsWith('MACH') || code.startsWith('CR-')) return true;

        // 3. ชื่อมีระบุคอร์ส/บริการ/จำนวนครั้งชัดเจน
        if (name.includes('ซื้อเพิ่มโปร') || name.includes('ลงเครื่อง') || name.includes('1 ครั้ง') || name.includes('2 ครั้ง') || name.includes('คอร์ส') || name.includes('คอส')) return true;

        // 4. หมวดหมู่ใน WooCommerce
        if (p.categories && Array.isArray(p.categories)) {
            if (p.categories.some(c => c.name && (c.name.includes('คอร์ส') || c.name.toLowerCase().includes('course') || c.name.includes('บริการ') || c.name.includes('ลงเครื่อง')))) {
                return true;
            }
        }

        return false;
    };

    // 🌟 คำนวณสถิติยอดขายสินค้า/คอร์สจาก dbOrders และ dbHistories เพื่อติดป้าย "ขายดี" และเรียงขึ้นก่อน
    const normProductStr = (s) => String(s || '').toLowerCase().replace(/[\s\-_()（）[\]]/g, '');

    const productSalesMap = useMemo(() => {
        const counts = new Map();

        const addCount = (key, qty) => {
            if (!key) return;
            const k = String(key).trim();
            if (!k) return;
            const q = Number(qty || 1);
            const val = isNaN(q) ? 1 : q;
            counts.set(k, (counts.get(k) || 0) + val);
            const norm = normProductStr(k);
            if (norm && norm !== k) {
                counts.set(norm, (counts.get(norm) || 0) + val);
            }
        };

        // 1. จาก dbOrders (คำสั่งซื้อออนไลน์ของลูกค้า)
        (dbOrders || []).forEach(o => {
            const status = String(o.status || '').trim();
            if (status === 'ยกเลิก' || status === 'cancelled' || status === 'refunded') return;

            const items = Array.isArray(o.cartItems) ? o.cartItems : 
                          Array.isArray(o.items) ? o.items : 
                          Array.isArray(o.line_items) ? o.line_items : [];

            if (items.length > 0) {
                items.forEach(it => {
                    const qty = Number(it.qty || it.quantity || 1);
                    if (it.id) addCount(it.id, qty);
                    if (it.productId) addCount(it.productId, qty);
                    if (it.code) addCount(it.code, qty);
                    if (it.sku) addCount(it.sku, qty);
                    if (it.name) addCount(it.name, qty);
                });
            } else {
                const pId = o.productId || o.id;
                const pName = o.productName || o.name;
                const qty = Number(o.qty || o.quantity || 1);
                if (pId) addCount(pId, qty);
                if (pName) addCount(pName, qty);
            }
        });

        // 2. จาก dbHistories (ยอดขายหน้าร้าน POS)
        (dbHistories || []).forEach(h => {
            const hStatus = String(getFuzzyKey(h, ["สถานะ", "col_7", "col_8", "col_9"]) || '').trim();
            if (h.isCancelled || hStatus === 'ยกเลิก') return;

            if (Array.isArray(h.cartItems) && h.cartItems.length > 0) {
                h.cartItems.forEach(it => {
                    const qty = Number(it.qty || it.quantity || 1);
                    if (it.id) addCount(it.id, qty);
                    if (it.productId) addCount(it.productId, qty);
                    if (it.code) addCount(it.code, qty);
                    if (it.name) addCount(it.name, qty);
                });
            } else {
                const name = String(getFuzzyKey(h, ["รายการ", "ชื่อสินค้า", "สินค้า", "item", "col_8", "col_4"]) || '').trim();
                const code = String(getFuzzyKey(h, ["รหัสสินค้า", "รหัส", "code", "col_2"]) || '').trim();
                const qty = Number(getFuzzyKey(h, ["จำนวน", "qty", "col_5"]) || 1);
                if (code) addCount(code, qty);
                if (name) addCount(name, qty);
            }
        });

        return counts;
    }, [dbOrders, dbHistories]);

    const getProductSalesScore = useCallback((p) => {
        if (!p) return 0;
        const id = p.id;
        const name = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name", "ชื่อคอส", "col_4"]) || p.name || '').trim();
        const code = String(getFuzzyKey(p, ["รหัส", "col_1", "code", "sku", "รหัสคอส"]) || p.sku || '').trim();
        const norm = normProductStr(name);

        let score = 0;
        if (id && productSalesMap.has(id)) score = Math.max(score, productSalesMap.get(id));
        if (code && productSalesMap.has(code)) score = Math.max(score, productSalesMap.get(code));
        if (name && productSalesMap.has(name)) score = Math.max(score, productSalesMap.get(name));
        if (norm && productSalesMap.has(norm)) score = Math.max(score, productSalesMap.get(norm));
        return score;
    }, [productSalesMap]);

    // Extract dynamic product categories based on active dbProducts
    const PRODUCT_CATEGORIES = useMemo(() => {
        const cats = new Map();
        let total = 0;
        dbProducts.forEach(p => {
            const name = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim();
            const status = String(getFuzzyKey(p, ["สถานะ", "status", "การใช้งาน", "state"]) || '').trim();
            if (!name || p.isStoreUseOnly || p.showInCustomerApp === false) return;
            if (status === 'ร่าง' || status === 'draft' || status === 'ปิดใช้งาน' || status === 'ปิด' || status === 'ไม่แสดง' || status === 'ซ่อน') return;
            
            // กรองคอร์ส/บริการลงเครื่องออก ไม่ให้ไปโผล่ในหมวดหมู่สินค้า
            if (isServiceOrCourseProduct(p)) return;

            let cat = '';
            if (p.categories && Array.isArray(p.categories) && p.categories.length > 0) {
                cat = p.categories[0].name;
            } else {
                cat = String(getFuzzyKey(p, ["หมวดสินค้า", "หมวดหมู่", "category"]) || '').trim();
            }
            if (!cat) cat = 'อื่นๆ';
            
            cats.set(cat, (cats.get(cat) || 0) + 1);
            total++;
        });
        
        return [
            { id: 'all', label: 'ทั้งหมด', count: total }, 
            ...Array.from(cats.entries()).map(([c, count]) => ({ id: c, label: c, count: count }))
        ];
    }, [dbProducts]);

    const courseCategoriesWithCounts = useMemo(() => {
        const counts = { all: 0, promo: 0, facial: 0, acne_clear: 0, machine: 0, acne_sets: 0, nourish: 0, body: 0, single: 0, ipl: 0, general: 0, other: 0, walkin: 0, old_courses: 0 };
        let total = 0;
        dbMasterCourses.forEach(mc => {
            const name = String(getFuzzyKey(mc, ["ชื่อคอส", "col_4"]) || '').trim();
            if (!name) return;
            if (isCourseExpired(mc)) return; // 🌟 ซ่อนคอร์สที่หมดเขต/ปิดใช้งาน
            if (!hasCourseImage(mc)) return; // 🌟 ทุกคอร์สที่มีการอัปเดตภาพ แสดงหมด!
            if (!isCourseForTab(mc, shopTab)) return;

            const cat = getCourseCategory(mc);
            if (cat !== 'old_courses') {
                if (counts[cat] !== undefined) {
                    counts[cat]++;
                } else {
                    counts[cat] = 1;
                }
                total++;
            }
        });

        return COURSE_CATEGORIES.map(c => ({
            ...c,
            count: c.id === 'all' ? total : (counts[c.id] || 0)
        }));
    }, [dbMasterCourses, shopTab]);

    const currentTabItems = useMemo(() => {
        let items = [];
        if (shopTab === 'products') {
            items = dbProducts.filter(p => {
                const name = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim();
                const status = String(getFuzzyKey(p, ["สถานะ", "status", "การใช้งาน", "state"]) || '').trim();
                if (!name) return false;
                if (status === 'ร่าง' || status === 'draft' || status === 'ปิดใช้งาน' || status === 'ปิด' || status === 'ไม่แสดง' || status === 'ซ่อน') return false;
                if (p.isStoreUseOnly || p.showInCustomerApp === false) return false;
                
                // 🌟 กรองบริการ/คอร์ส/ลงเครื่อง ออกจากแท็บสินค้า (Physical Products)
                if (isServiceOrCourseProduct(p)) return false;
                
                return true;
            }).map(p => {
                // Ensure standard format for UI
                const rawPrice = parseNumber(getFuzzyKey(p, ["ราคาขายเต็ม", "ราคาปกติ", "col_6"]) || p.price || 0);
                const isMemberDiscount = p.canDiscount && p.isMemberDiscount; // existing flag support
                const name = String(getFuzzyKey(p, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || p.name).trim();
                const code = String(getFuzzyKey(p, ["รหัส", "col_1", "sku"]) || p.sku || '').trim();
                
                // Use central priceUtils for member price (simulates POS exactly)
                const memberPrice = computeFinalPrice(p, true, ["ราคาขายเต็ม", "ราคาปกติ", "col_6"]);
                
                let isUsingMemberPrice = false;
                if (customerData?.isApproved && memberPrice > 0 && memberPrice < rawPrice) {
                    isUsingMemberPrice = true;
                }
                
                let finalPrice = isUsingMemberPrice ? memberPrice : rawPrice;
                let finalOriginalPrice = isUsingMemberPrice ? rawPrice : (p.originalPrice || 0);
                
                let imageRaw = getFuzzyKey(p, ["รูปภาพ", "รูป", "image", "img", "col_13"]) || p.image;
                let imagesArray = [];
                let image = '';

                if (p.images && p.images.length > 0) {
                    imagesArray = p.images.map(img => typeof img === 'object' ? img?.src : img).filter(Boolean);
                    image = imagesArray.length > 0 ? imagesArray[0] : '';
                } else if (typeof imageRaw === 'string' && imageRaw.length > 5) {
                    imagesArray = imageRaw.split(/[\n, ]+/).map(s => s.trim()).filter(s => s.startsWith('http'));
                    image = imagesArray.length > 0 ? imagesArray[0] : '';
                }

                if (!image || image.length < 5) {
                    const fallbackWoo = (code ? wooImagesMap.get(code.toUpperCase()) : null) || wooImagesMap.get(name.toLowerCase());
                    if (fallbackWoo) {
                        image = fallbackWoo;
                        imagesArray = [image];
                    }
                }

                if (typeof image === 'string' && (!image.startsWith('http') || image.includes('unsplash') || image.includes('barcode.tec-it.com') || image.includes('placeholder'))) {
                    image = '';
                    imagesArray = [];
                }

                let cat = '';
                if (p.categories && Array.isArray(p.categories) && p.categories.length > 0) {
                    cat = p.categories[0].name;
                } else {
                    cat = String(getFuzzyKey(p, ["หมวดสินค้า", "หมวดหมู่", "category"]) || '').trim();
                }
                if (!cat) cat = 'อื่นๆ';

                const desc = String(getFuzzyKey(p, ["รายละเอียดสินค้า", "รายละเอียด", "รายละเอียดสินค้า (ถ้ามี)", "description", "details"]) || p.description || '').trim();

                return {
                    ...p,
                    id: p.id,
                    name: name,
                    price: finalPrice,
                    originalPrice: finalOriginalPrice,
                    image: image,
                    images: imagesArray,
                    isUsingMemberPrice: isUsingMemberPrice,
                    type: 'product',
                    stock: parseNumber(getFuzzyKey(p, ["จำนวนคงเหลือ", "col_12"]) || 0),
                    isBrochure: p.isBrochure || false,
                    category: cat,
                    isWoo: !!p.wooId,
                    salesScore: getProductSalesScore(p),
                    desc: desc
                };
            });

            // Apply product category filter
            if (activeProductCategory !== 'all') {
                items = items.filter(i => i.category === activeProductCategory);
            }
        }
        
        else if (shopTab === 'courses' || shopTab === 'single_courses') {
            items = dbMasterCourses.filter(mc => {
                const name = String(getFuzzyKey(mc, ["ชื่อคอส", "col_4"]) || '').trim();
                if (!name) return false;
                if (isCourseExpired(mc)) return false; // 🌟 คอร์สที่หมดเขต/ปิดใช้งาน จะไม่แสดงฝั่งลูกค้า
                if (!hasCourseImage(mc)) return false; // 🌟 ทุกคอร์สที่มีการอัปเดตภาพ แสดงหมด!
                if (!isCourseForTab(mc, shopTab)) return false;

                if ((shopTab === 'courses' || shopTab === 'single_courses') && activeCourseCategory !== 'all') {
                    if (getCourseCategory(mc) !== activeCourseCategory) return false;
                }

                return true;
            }).map(mc => {
                const getWooMeta = (prod, keys) => {
                    if (!prod.meta_data || !Array.isArray(prod.meta_data)) return undefined;
                    const targetKeys = Array.isArray(keys) ? keys : [keys];
                    for (const m of prod.meta_data) {
                        if (targetKeys.some(k => m.key === k || String(m.key).toLowerCase().includes(k.toLowerCase()))) {
                            return m.value;
                        }
                    }
                    return undefined;
                };

                let rawPrice = parseNumber(getFuzzyKey(mc, ["ราคา", "ราคาขาย", "col_6", "col_5"]) || mc.price || 0);
                const rawMemberPrice = getFuzzyKey(mc, ["ราคาสมาชิก", "col_10", "col_11"]) || getWooMeta(mc, ["ราคาสมาชิก", "col_10", "col_11", "_member_price"]);
                const memberPrice = parseNumber(rawMemberPrice) || 0;
                
                let isUsingMemberPrice = false;
                if (customerData?.isApproved && memberPrice > 0 && memberPrice < rawPrice) {
                    isUsingMemberPrice = true;
                }
                
                let finalPrice = isUsingMemberPrice ? memberPrice : rawPrice;
                let finalOriginalPrice = isUsingMemberPrice ? rawPrice : (mc.originalPrice || 0);

                const desc = String(getFuzzyKey(mc, ["รายละเอียดสินค้า", "รายละเอียด", "รายละเอียดสินค้า (ถ้ามี)", "description", "details"]) || mc.desc || '').trim();

                const imagesArray = getValidCourseImages(mc);
                const mainImage = imagesArray.length > 0 ? imagesArray[0] : '';

                const promoOptions = Array.isArray(mc.promoOptions) ? mc.promoOptions.filter(o => o && (o.name || o.price)) : [];
                let priceRange = null;
                if (promoOptions.length > 1) {
                    const validPrices = promoOptions.map(o => Number(o.price) || 0).filter(p => p > 0);
                    if (validPrices.length > 0) {
                        const minP = Math.min(...validPrices);
                        const maxP = Math.max(...validPrices);
                        if (minP !== maxP) {
                            priceRange = `฿${minP.toLocaleString()} - ฿${maxP.toLocaleString()}`;
                        }
                        if (minP > 0 && (!finalPrice || finalPrice > minP)) {
                            finalPrice = minP;
                        }
                    }
                }

                return {
                    ...mc,
                    id: mc.id,
                    name: String(getFuzzyKey(mc, ["ชื่อคอส", "col_4"]) || mc.name).trim(),
                    price: finalPrice,
                    originalPrice: finalOriginalPrice,
                    priceRange: priceRange,
                    promoOptions: promoOptions,
                    image: mainImage,
                    images: imagesArray.length > 0 ? imagesArray : (mc.images || []),
                    isUsingMemberPrice: isUsingMemberPrice,
                    type: 'course',
                    isBrochure: mc.isBrochure || false,
                    salesScore: getProductSalesScore(mc),
                    desc: desc
                };
            });
        }

        let resultItems = items;
        if (shopTab === 'courses' || shopTab === 'single_courses') {
            // 🌟 เรียงคอร์สล่าสุดขึ้นก่อนเสมอ
            resultItems = [...items].sort((a, b) => {
                const getTs = (item) => {
                    if (item.updatedAt) {
                        const t = typeof item.updatedAt === 'object' && item.updatedAt.seconds ? item.updatedAt.seconds * 1000 : new Date(item.updatedAt).getTime();
                        if (!isNaN(t) && t > 0) return t;
                    }
                    if (item.createdAt) {
                        const t = typeof item.createdAt === 'object' && item.createdAt.seconds ? item.createdAt.seconds * 1000 : new Date(item.createdAt).getTime();
                        if (!isNaN(t) && t > 0) return t;
                    }
                    if (Array.isArray(item.promoOptions)) {
                        for (const opt of item.promoOptions) {
                            const optMatch = String(opt?.id || '').match(/opt_(\d+)/);
                            if (optMatch) {
                                const optTime = Number(optMatch[1]);
                                if (!isNaN(optTime) && optTime > 0) return optTime;
                            }
                        }
                    }
                    return 0;
                };
                const tA = getTs(a);
                const tB = getTs(b);
                if (tA !== tB) return tB - tA;
                return (b.id || '').localeCompare(a.id || '');
            });
        } else {
            // 🌟 เรียงสินค้าขายดีขึ้นก่อนเสมอ (Bestseller first)
            resultItems = [...items].sort((a, b) => {
                const scoreA = Number(a.salesScore || 0);
                const scoreB = Number(b.salesScore || 0);
                if (scoreA !== scoreB) return scoreB - scoreA;
                return (a.name || '').localeCompare(b.name || '');
            });
        }

        // Filter by search term if it exists
        const filtered = resultItems.filter(item => searchTerm === '' || item.name.toLowerCase().includes(searchTerm.toLowerCase()));
        return filtered;
    }, [shopTab, dbProducts, dbFirestoreProducts, dbMasterCourses, searchTerm, activeCourseCategory, activeProductCategory, wooImagesMap, getProductSalesScore]);

    // Compute Order Counts for Widget
    const orderCounts = useMemo(() => {
        if (!customerData?.history) return { all: 0, to_pay: 0, to_ship: 0, to_receive: 0, completed: 0, cancelled: 0 };
        
        const myOrders = customerData.history.filter(od => String(getFuzzyKey(od, ["ประเภท", "col_4"])).toLowerCase().includes("ซื้อ"));
        const counts = { all: myOrders.length, to_pay: 0, to_ship: 0, to_receive: 0, completed: 0, cancelled: 0 };
        
        myOrders.forEach(od => {
            const status = String(getFuzzyKey(od, ["สถานะ", "col_22"]) || "เรียบร้อย");
            const isProduct = String(getFuzzyKey(od, ["ประเภท", "col_4"])).includes("สินค้า");
            const trackPhase = String(od.trackingInfo?.phase || '').toLowerCase();
            const isDelivered = od.isDelivered || trackPhase === 'delivered' || od.fulfillment === 'delivered' || status.includes('จัดส่งสำเร็จ');
            
            if (status.includes('รอชำระเงิน')) {
                counts.to_pay++;
            } else if (status.includes('ยกเลิก')) {
                counts.cancelled++;
            } else if (isDelivered) {
                counts.completed++;
            } else if (isProduct) {
                if (status.includes('กำลังจัดส่ง')) counts.to_receive++;
                else if (status.includes('สำเร็จ') || status.includes('เรียบร้อย') || status.includes('จัดส่งแล้ว') || status.includes('ได้รับ')) counts.completed++;
                else counts.to_ship++;
            } else {
                // คอร์สบริการ: ไม่ต้องจัดส่งพัสดุ เมื่อชำระ/อนุมัติแล้วจะอยู่ในสำเร็จแล้ว
                counts.completed++;
            }
        });
        return counts;
    }, [customerData?.history]);

    const handleOrderNav = (filter) => {
        if (setOrderFilter && setActiveNav) {
            setOrderFilter(filter);
            setActiveNav('orders');
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300 relative">
            
            {/* Order Status Widget */}
            <div className="px-1 mt-2">
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-sm font-black text-gray-800 flex items-center"><ShoppingBag size={16} className="mr-1.5 text-rose-500"/> คำสั่งซื้อของฉัน</h2>
                    <button onClick={() => handleOrderNav('all')} className="text-[10px] text-gray-500 flex items-center hover:text-rose-500 transition-colors font-bold">ดูประวัติทั้งหมด <ChevronRight size={14}/></button>
                </div>
                
                <div className="flex bg-white rounded-2xl p-3 shadow-sm border border-gray-100 justify-between items-center relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-rose-50 to-orange-50 rounded-full blur-xl -mr-10 -mt-10 pointer-events-none"></div>
                    
                    <button onClick={() => handleOrderNav('to_pay')} className="relative flex flex-col items-center justify-center min-w-[56px] transition-all group z-10">
                        <div className="relative mb-1.5 w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Wallet size={20} strokeWidth={2} />
                            {orderCounts.to_pay > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-1 py-0.5 rounded-full min-w-[16px] text-center border border-white shadow-sm">{orderCounts.to_pay > 99 ? '99+' : orderCounts.to_pay}</span>}
                        </div>
                        <span className="text-[9px] font-bold text-gray-600">ที่ต้องชำระ</span>
                    </button>
                    
                    <button onClick={() => handleOrderNav('to_ship')} className="relative flex flex-col items-center justify-center min-w-[56px] transition-all group z-10">
                        <div className="relative mb-1.5 w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Package size={20} strokeWidth={2} />
                            {orderCounts.to_ship > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-1 py-0.5 rounded-full min-w-[16px] text-center border border-white shadow-sm">{orderCounts.to_ship > 99 ? '99+' : orderCounts.to_ship}</span>}
                        </div>
                        <span className="text-[9px] font-bold text-gray-600">ที่ต้องจัดส่ง</span>
                    </button>

                    <button onClick={() => handleOrderNav('to_receive')} className="relative flex flex-col items-center justify-center min-w-[56px] transition-all group z-10">
                        <div className="relative mb-1.5 w-10 h-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Truck size={20} strokeWidth={2} />
                            {orderCounts.to_receive > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-1 py-0.5 rounded-full min-w-[16px] text-center border border-white shadow-sm">{orderCounts.to_receive > 99 ? '99+' : orderCounts.to_receive}</span>}
                        </div>
                        <span className="text-[9px] font-bold text-gray-600">ที่ต้องได้รับ</span>
                    </button>

                    <button onClick={() => handleOrderNav('completed')} className="relative flex flex-col items-center justify-center min-w-[56px] transition-all group z-10">
                        <div className="relative mb-1.5 w-10 h-10 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <CheckCircle2 size={20} strokeWidth={2} />
                        </div>
                        <span className="text-[9px] font-bold text-gray-600">สำเร็จแล้ว</span>
                    </button>
                </div>
            </div>

            {/* Tab Switcher */}
            <div className="px-1 flex bg-gray-100 rounded-xl p-1 mb-2">
                <button 
                    onClick={() => setShopTab('products')} 
                    className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${shopTab === 'products' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    สินค้า
                </button>
                <button 
                    onClick={() => setShopTab('courses')} 
                    className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${shopTab === 'courses' ? 'bg-white text-teal-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    คอร์สแพ็กเกจ
                </button>
                <button 
                    onClick={() => setShopTab('single_courses')} 
                    className={`flex-1 py-2 rounded-lg font-bold text-xs transition-all ${shopTab === 'single_courses' ? 'bg-white text-rose-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    คอร์สรายครั้ง
                </button>
            </div>

            {/* Search Bar & Filters */}
            <div className="px-1 mb-3">
                <div className="relative flex items-center">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    <input 
                        type="text" 
                        placeholder={shopTab === 'products' ? "ค้นหาชื่อ/รหัส SKU หรือแตะกล้องค้นหาด้วยรูป..." : "ค้นหาคอร์ส/รหัส หรือแตะกล้องค้นหาด้วยรูป..."}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className={`w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-9 ${imageSearchEnabled ? 'pr-20' : 'pr-9'} text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all`}
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                className="p-1 text-gray-400 hover:text-gray-600"
                                aria-label="ล้างคำค้นหา"
                            >
                                <X size={14} />
                            </button>
                        )}
                        {imageSearchEnabled && (
                            <>
                                <input
                                    ref={imageSearchInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleVisualImageSearch}
                                    className="hidden"
                                />
                                <button
                                    type="button"
                                    onClick={() => imageSearchInputRef.current?.click()}
                                    disabled={isImageSearching}
                                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-black active:scale-95 transition-all"
                                    title="ค้นหาสินค้าด้วยรูปภาพ AI"
                                >
                                    {isImageSearching ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                                    <span className="hidden sm:inline">ค้นด้วยรูป</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {imageSearchEnabled && !isImageSearching && !imageSearchResult && (
                    <p className="mt-1.5 px-1 text-[10.5px] font-medium text-amber-700/90 flex items-center gap-1">
                        <span>📦</span>
                        <span>ค้นหาจากรูป: กรุณาเช็ครหัสสินค้า (SKU) ข้างกล่องหรือผลิตภัณฑ์ เพื่อให้ตรงตามที่ต้องการค่ะ</span>
                    </p>
                )}

                {/* 📸 Shopee-style Visual Search Results Panel */}
                {(isImageSearching || imageSearchResult) && (
                    <div className="mt-3 bg-gradient-to-br from-rose-50/90 via-purple-50/70 to-white rounded-2xl p-3.5 border border-rose-200 shadow-sm space-y-3 animate-in fade-in duration-200">
                        <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                                {imageSearchPreview && (
                                    <img
                                        src={imageSearchPreview}
                                        alt="รูปค้นหา"
                                        className="w-12 h-12 rounded-xl object-cover border border-rose-200 shrink-0 shadow-2xs"
                                    />
                                )}
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 text-xs font-black text-rose-700">
                                        <Sparkles size={13} className="shrink-0" />
                                        <span className="truncate">
                                            {isImageSearching
                                                ? 'AI กำลังสแกนรูปภาพเพื่อหาสินค้าที่ตรงกัน...'
                                                : imageSearchResult?.error
                                                ? 'ค้นหาด้วยรูปไม่สำเร็จ'
                                                : `ตรวจพบ: ${imageSearchResult?.detectedItem || 'สินค้าใกล้เคียง'}`}
                                        </span>
                                    </div>
                                    {!isImageSearching && imageSearchResult?.reply && (
                                        <p className="text-[11px] text-slate-600 mt-0.5 leading-snug line-clamp-3">
                                            {imageSearchResult.reply}
                                        </p>
                                    )}
                                    {!isImageSearching && imageSearchResult?.error && (
                                        <p className="text-[11px] text-rose-600 mt-0.5">{imageSearchResult.error}</p>
                                    )}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={clearVisualImageSearch}
                                className="w-7 h-7 rounded-full bg-white border border-rose-200 text-slate-500 flex items-center justify-center shrink-0 active:scale-95"
                                aria-label="ปิดผลค้นหาด้วยรูป"
                            >
                                <X size={13} />
                            </button>
                        </div>

                        {isImageSearching ? (
                            <div className="py-4 flex items-center justify-center gap-2 text-xs font-bold text-rose-600">
                                <Loader2 size={16} className="animate-spin" />
                                <span>กำลังเทียบกับสินค้าและคอร์สทั้งหมดในร้าน IRIS...</span>
                            </div>
                        ) : imageSearchResult?.matchedItems?.length > 0 ? (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-purple-700">
                                        ✨ สินค้า/คอร์สที่ใกล้เคียงที่สุด ({imageSearchResult.matchedItems.length} รายการ)
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => imageSearchInputRef.current?.click()}
                                        className="text-[10px] font-black text-rose-600 underline"
                                    >
                                        เลือกรูปใหม่
                                    </button>
                                </div>
                                <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-2.5 py-1.5 text-[10.5px] font-bold text-amber-800 leading-snug">
                                    📦 กรุณาเช็ครหัสสินค้า (SKU) ข้างกล่องหรือบนผลิตภัณฑ์เทียบกับรหัสด้านล่าง เพื่อตรวจสอบว่าสินค้าตรงตามที่ต้องการนะคะ
                                </div>
                                <div className="flex gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
                                    {imageSearchResult.matchedItems.map((m) => (
                                        <div
                                            key={m.id}
                                            onClick={() => setSelectedProduct && setSelectedProduct(m.raw)}
                                            className="w-44 shrink-0 bg-white rounded-2xl border border-rose-100 shadow-xs overflow-hidden cursor-pointer active:scale-95 transition-all"
                                        >
                                            <div className="h-24 bg-slate-100 overflow-hidden relative">
                                                {m.image ? (
                                                    <img src={m.image} alt={m.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-2xl bg-rose-50">🧴</div>
                                                )}
                                                {m.sku && (
                                                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[9px] font-black tracking-wide backdrop-blur-xs">
                                                        SKU: {m.sku}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="p-2">
                                                {m.sku && (
                                                    <div className="text-[9.5px] font-black text-purple-700 bg-purple-50 border border-purple-100 rounded-md px-1.5 py-0.5 inline-block mb-1">
                                                        รหัส SKU: {m.sku}
                                                    </div>
                                                )}
                                                <p className="text-[11px] font-black text-slate-800 line-clamp-2 leading-snug">{m.name}</p>
                                                <div className="flex items-center justify-between mt-1.5">
                                                    <span className="text-xs font-black text-teal-600">
                                                        {m.price > 0 ? `฿${m.price.toLocaleString()}` : 'ดูรายละเอียด'}
                                                    </span>
                                                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                                                        ดูเลย
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : !imageSearchResult?.error ? (
                            <div className="text-[11px] text-slate-500 flex items-center justify-between">
                                <span>ยังไม่พบสินค้าที่ตรงเป๊ะ ลองถ่ายรูปให้ชัดขึ้นหรือพิมพ์ชื่อสินค้าดูนะคะ</span>
                                <button
                                    type="button"
                                    onClick={() => imageSearchInputRef.current?.click()}
                                    className="text-rose-600 font-black underline shrink-0 ml-2"
                                >
                                    ลองใหม่
                                </button>
                            </div>
                        ) : null}
                    </div>
                )}

                {shopTab === 'products' && PRODUCT_CATEGORIES.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto hide-scrollbar mt-3 pb-1">
                        {PRODUCT_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveProductCategory(cat.id)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 ${activeProductCategory === cat.id ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                            >
                                {cat.label}
                                {cat.count !== undefined && (
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeProductCategory === cat.id ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {cat.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                )}

                {(shopTab === 'courses' || shopTab === 'single_courses') && (
                    <div className="flex gap-2 overflow-x-auto hide-scrollbar mt-3 pb-1">
                        {courseCategoriesWithCounts.filter(cat => cat.id === 'all' || cat.count > 0).map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => {
                                    setActiveCourseCategory(cat.id);
                                    if (cat.id === 'facial' && typeof onOpenFacialTreatment === 'function') {
                                        onOpenFacialTreatment();
                                    }
                                }}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border flex items-center gap-1.5 ${activeCourseCategory === cat.id ? 'bg-rose-50 border-rose-200 text-rose-600 shadow-sm' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'}`}
                            >
                                {cat.label}
                                {cat.count !== undefined && (
                                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeCourseCategory === cat.id ? 'bg-rose-100 text-rose-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {cat.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* 🌟 CRM HERO BANNER: ชวนใช้ระบบจองคิว & สะสมแต้มออนไลน์ ลดสูงสุด 20% 🌟 */}
            <div className="px-1">
                <div className="relative overflow-hidden rounded-[24px] border border-amber-400/40 shadow-xl shadow-indigo-950/20 bg-gradient-to-br from-[#0f172a] via-[#1e1b4b] to-[#312e81] p-4 text-white">
                    <div className="relative z-10">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-[9px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-xs uppercase tracking-wider">
                                <Award size={10} className="fill-slate-950" /> สิทธิพิเศษ CRM • ถึง 31 ธ.ค. 69
                            </span>
                            <button 
                                type="button"
                                onClick={() => setShowCrmPosterModal(true)}
                                className="text-[10px] text-amber-300 hover:text-white font-bold flex items-center gap-0.5 underline underline-offset-2 opacity-90 transition-opacity"
                            >
                                ดูโปสเตอร์เต็ม <ExternalLink size={10} />
                            </button>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex-1 min-w-0">
                                <h3 className="text-base sm:text-lg font-black text-white leading-tight drop-shadow-xs">
                                    ชวนใช้ระบบจองคิว & สะสมแต้ม
                                </h3>
                                <p className="text-amber-200/90 text-[11px] font-medium leading-snug mt-1">
                                    จองง่าย สะดวก ได้ส่วนลดทันที ไม่ต้องรอคิว
                                </p>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                    <span className="bg-white/10 backdrop-blur-xs text-amber-300 font-extrabold text-[10px] px-2 py-0.5 rounded-md border border-amber-400/30">
                                        🏷️ ซื้อคอร์สออนไลน์: ลดทันที 20%*
                                    </span>
                                </div>

                                {/* 🎟️ 1-TAP COUPON COLLECT BUTTONS 🎟️ */}
                                {(() => {
                                    const collectedCodes = (customerData?.collectedCoupons || []).map(c => String(c).toUpperCase());
                                    const isCrm20Collected = collectedCodes.includes('CRM20');
                                    const isBook10Collected = collectedCodes.includes('BOOK10');
                                    return (
                                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                            <button
                                                type="button"
                                                onClick={() => handleCollectCoupon && handleCollectCoupon('CRM20')}
                                                disabled={isCrm20Collected}
                                                className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition-all shadow-xs ${
                                                    isCrm20Collected
                                                        ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 cursor-default'
                                                        : 'bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-slate-950 active:scale-95'
                                                }`}
                                            >
                                                <span>{isCrm20Collected ? '✓ เก็บแล้ว (ลด 20%)' : '🎁 เก็บโค้ดลด 20% ซื้อคอร์ส'}</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleCollectCoupon && handleCollectCoupon('BOOK10')}
                                                disabled={isBook10Collected}
                                                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold flex items-center gap-1 transition-all ${
                                                    isBook10Collected
                                                        ? 'bg-white/10 text-slate-300 border border-white/20 cursor-default'
                                                        : 'bg-white/15 text-white hover:bg-white/25 active:scale-95 border border-white/30'
                                                }`}
                                            >
                                                <span>{isBook10Collected ? '✓ เก็บโค้ดจอง 10% แล้ว' : '🎟️ เก็บโค้ดจอง 10%'}</span>
                                            </button>
                                        </div>
                                    );
                                })()}
                            </div>

                            <div 
                                onClick={() => setShowCrmPosterModal(true)}
                                className="w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden shrink-0 border-2 border-amber-400/60 shadow-md relative group cursor-pointer bg-slate-900"
                            >
                                <img 
                                    src="/posters/crm_promo_poster.jpg" 
                                    alt="CRM Promotion" 
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                                />
                                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-end justify-center p-1">
                                    <span className="bg-black/70 text-white text-[7px] font-black px-1 rounded w-full text-center">
                                        ดูเต็มใบ
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                            <span className="text-[10px] text-slate-300 font-medium truncate">
                                🎁 ทุกบริการสะสมคะแนน แลกรับของรางวัล & คอร์สฟรี
                            </span>
                            <button
                                type="button"
                                onClick={() => {
                                    if (typeof onOpenFacialTreatment === 'function') {
                                        onOpenFacialTreatment();
                                    } else {
                                        if (shopTab !== 'courses') setShopTab('courses');
                                        setActiveCourseCategory('facial');
                                    }
                                }}
                                className="px-3 py-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 text-slate-950 font-black text-xs flex items-center gap-1 shadow-md active:scale-95 transition-all shrink-0"
                            >
                                <span>ดูคอร์สลด 20%</span>
                                <ArrowRight size={12} strokeWidth={3} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* THAIMART BANNER */}
            <div className="px-1">
                <a 
                    href="https://thaimart.com/s/ไอริสเกาะสมุยออนไลน์" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-[22px] p-4 shadow-sm border border-rose-200 active:scale-[0.99] transition-all duration-300"
                    style={{ background: 'linear-gradient(to right, #fff5f5, #ffe4e6)' }}
                >
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center shadow-sm" style={{ backgroundColor: '#E11D48' }}>
                            <svg viewBox="0 0 64 64" className="w-full h-full p-1">
                                <path 
                                    d="M46,38 C46,26 38,18 28,18 C18,18 14,24 14,32 C14,37 17,41 20,43 C22,44 24,43 24,41 C24,37 19,35 19,32 C19,27 23,22 28,22 C33,22 37,27 37,32 C37,38 31,43 25,43 C22,43 20,41 19,39 C18,37 16,38 16,40 C16,44 20,47 25,47 C34,47 46,38 46,32" 
                                    fill="none" 
                                    stroke="white" 
                                    strokeWidth="4" 
                                    strokeLinecap="round" 
                                    strokeLinejoin="round" 
                                />
                                <circle cx="23" cy="28" r="2.5" fill="white" />
                            </svg>
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="bg-red-600 text-white font-black text-[8px] px-1.5 py-0.5 rounded uppercase tracking-wider">THAIMART</span>
                                <span className="text-[10px] text-red-600 font-bold flex items-center gap-0.5">
                                    <Truck size={10} className="stroke-[2.5]" /> ส่งฟรีทุกชิ้น
                                </span>
                            </div>
                            <h3 className="font-black text-xs text-gray-800 leading-tight">
                                สั่งซื้อผ่านไทยมาร์ท ส่งฟรีทุกราคา!
                            </h3>
                            <p className="text-[10px] text-gray-500 font-medium">
                                ช็อปปิ้งง่ายๆ ไม่มีขั้นต่ำ จัดส่งตรงถึงบ้านคุณ
                            </p>
                        </div>
                    </div>
                    <div className="bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-3 py-2 rounded-xl flex items-center justify-center shrink-0 shadow-sm active:scale-95 transition-all gap-0.5 ml-2">
                        <span>สั่งเลย</span>
                        <ArrowRight size={10} />
                    </div>
                </a>
            </div>

            {/* 🚚 แบนเนอร์ ส่งฟรี • เก็บเงินปลายทาง (COD) */}
            {shopTab === 'products' && (
                <div className="mb-3.5 relative overflow-hidden rounded-[22px] bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-3.5 text-white shadow-lg shadow-emerald-600/20 border border-emerald-400/30">
                    <div className="absolute -right-4 -top-6 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
                    <div className="absolute right-3 bottom-1 opacity-15 pointer-events-none">
                        <Truck size={64} strokeWidth={1.6} />
                    </div>
                    <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0 shadow-inner">
                                <Truck size={22} className="text-yellow-300 drop-shadow-sm" />
                            </div>
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                    <span className="bg-yellow-300 text-emerald-950 font-black text-[9px] px-2 py-0.5 rounded-full shadow-xs">
                                        ส่งฟรีเมื่อเกิน ฿300
                                    </span>
                                    <span className="bg-white/20 text-white font-black text-[9px] px-2 py-0.5 rounded-full border border-white/25">
                                        COD เก็บปลายทางได้
                                    </span>
                                </div>
                                <h3 className="font-black text-sm leading-tight text-white drop-shadow-xs">
                                    ส่งฟรีเมื่อสั่งเกิน ฿300 • เก็บเงินปลายทางได้
                                </h3>
                                <p className="text-[10px] text-emerald-50/95 font-medium mt-0.5 leading-snug">
                                    ของแท้ 100% ส่งตรงจากคลินิก • สะสมแต้ม & รับส่วนลดสมาชิก VIP ทันที
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 🌟 การ์ดโปรแกรมทรีทเม้นท์ผิวหน้า 10 โปรแกรม (A - J) All-in-One 🌟 */}
            {shopTab === 'courses' && (activeCourseCategory === 'all' || activeCourseCategory === 'facial') && (
                <div 
                    onClick={() => {
                        if (typeof onOpenFacialTreatment === 'function') {
                            onOpenFacialTreatment();
                        } else {
                            const found = dbMasterCourses.find(c => c.id === 'FACIAL-AJ' || (c.programs && c.programs.length >= 9));
                            if (found) setSelectedProduct(found);
                        }
                    }}
                    className="mb-3.5 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 p-4 rounded-[22px] text-white shadow-lg shadow-pink-500/20 cursor-pointer hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-between gap-3 relative overflow-hidden group border border-pink-400/30"
                >
                    <div className="absolute -right-3 -bottom-5 text-white/10 font-black text-7xl pointer-events-none select-none tracking-tighter">
                        A-J
                    </div>
                    <div className="flex-1 min-w-0 relative z-10">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className="bg-white/20 backdrop-blur-xs text-white text-[9px] font-black px-2 py-0.5 rounded-full border border-white/30">
                                ✨ รวม 10 โปรแกรม (A - J)
                            </span>
                            <span className="bg-amber-400 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                                ยอดนิยมอันดับ 1
                            </span>
                        </div>
                        <h4 className="font-black text-sm sm:text-base text-white drop-shadow-xs truncate">
                            โปรแกรมทรีทเม้นท์ผิวหน้า (Facial Treatment A-J)
                        </h4>
                        <p className="text-[10px] sm:text-[11px] text-white/90 font-medium mt-0.5 line-clamp-1">
                            เลือกโปรแกรม A-J • เลือก 1/5/10 ครั้ง • เริ่มต้นเพียง ฿399.-
                        </p>
                    </div>
                    <button
                        type="button"
                        className="shrink-0 px-3.5 py-2.5 rounded-xl bg-white text-pink-600 font-black text-xs shadow-md flex items-center gap-1 hover:bg-pink-50 transition-colors relative z-10"
                    >
                        <span>เลือกโปรแกรม</span>
                        <ChevronRight size={14} strokeWidth={3} />
                    </button>
                </div>
            )}

            {/* 🌟 ส่วนแสดงโปรโมชั่นโบรชัวร์ (Fast Buy Courses) 🌟 */}
            {shopTab === 'courses' && currentTabItems.some(i => i.isBrochure) && (
                <div id="course-options-section" className="pt-2 pb-2">
                    <div className="flex justify-between items-end mb-4 px-1">
                        <h3 className="text-[15px] font-black text-rose-600 flex items-center bg-rose-50 px-4 py-1.5 rounded-full border border-rose-100 shadow-sm">
                            <Sparkles size={18} className="mr-1.5 animate-pulse text-rose-500"/> โปรโมชั่นพิเศษ (แนะนำ)
                        </h3>
                    </div>
                    <div className="flex flex-col gap-4 px-1">
                        {currentTabItems.filter(i => i.isBrochure).map((brochure, idx) => {
                            const hasPackages = brochure.packages && brochure.packages.length > 0;
                            const activePkgId = (activeSelectedPackages && activeSelectedPackages[brochure.id]) || (hasPackages ? brochure.packages[0].id : null);
                            const activePkg = hasPackages ? brochure.packages.find(p => p.id === activePkgId) : null;

                            const displayPrice = activePkg ? (Number(activePkg.price) || 0) : (Number(brochure.price) || 0);
                            const displayOriginalPrice = activePkg ? (Number(activePkg.originalPrice) || 0) : (Number(brochure.originalPrice) || 0);

                            return (
                                <div key={idx} className={`w-full rounded-[24px] shadow-lg border-0 relative overflow-hidden group transition-all bg-gradient-to-br ${String(brochure.theme || '')}`}>
                                    
                                    {/* 🌟 Background Watermark Text 🌟 */}
                                    <div className="absolute -bottom-6 -right-2 text-[100px] font-black text-white/10 leading-none z-0 pointer-events-none select-none tracking-tighter whitespace-nowrap transform -rotate-12 mix-blend-overlay">
                                        {String(brochure.bgText || '').toUpperCase() || String(brochure.name).substring(0, 5).toUpperCase()}
                                    </div>

                                    {/* Content */}
                                    <div className="p-5 flex flex-col relative z-10 cursor-pointer" onClick={() => setSelectedProduct(brochure)}>
                                        <div className="flex justify-between items-start mb-4">
                                            <span className="bg-white/90 backdrop-blur-md text-rose-600 text-[10px] font-black px-3 py-1 rounded-md shadow-sm uppercase tracking-wider">HOT DEAL</span>
                                            {displayOriginalPrice > displayPrice && displayOriginalPrice > 0 && (
                                                <span className="bg-rose-500 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-sm shadow-rose-500/50">
                                                    ลด {Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100) || 0}%
                                                </span>
                                            )}
                                        </div>
                                        
                                        <h3 className="text-white font-black text-lg leading-tight mb-2 drop-shadow-md">{String(brochure.name || '')}</h3>
                                        <p className="text-white/90 text-xs leading-relaxed font-medium mb-4 bg-black/20 p-3 rounded-xl border border-white/10 shadow-inner">{String(brochure.desc || '')}</p>
                                        
                                        {/* Package Selection (1 ครั้ง / 10 ครั้ง) */}
                                        {hasPackages && (
                                            <div className="flex gap-2 mb-4 overflow-x-auto hide-scrollbar pb-1">
                                                {brochure.packages.map(pkg => (
                                                    <button 
                                                        key={pkg.id}
                                                        onClick={(e) => { e.stopPropagation(); handleSelectPackage(brochure.id, pkg.id); }}
                                                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${activePkgId === pkg.id ? 'bg-white border-white text-rose-600 shadow-md scale-105' : 'bg-white/20 border-white/30 text-white hover:bg-white/30'}`}
                                                    >
                                                        {String(pkg.name || '')}
                                                    </button>
                                                ))}
                                            </div>
                                        )}

                                        <div className="mt-auto flex justify-between items-end pt-2 border-t border-white/20">
                                            <div>
                                                {displayOriginalPrice > displayPrice && displayOriginalPrice > 0 && (
                                                    <p className="text-white/60 text-xs line-through mb-0.5">฿{(Number(displayOriginalPrice) || 0).toLocaleString()}</p>
                                                )}
                                                <p className="text-white font-black text-3xl leading-none drop-shadow-md">฿{(Number(displayPrice) || 0).toLocaleString()}</p>
                                                {pointsEnabled && (
                                                  <span className="inline-flex items-center gap-0.5 bg-amber-400 text-amber-950 font-black text-[9px] px-2 py-0.5 rounded-full mt-1.5 shadow-sm border border-amber-300">
                                                      <Star size={8} className="fill-amber-950 text-amber-950" /> +{Math.floor(displayPrice / 100)} แต้ม
                                                  </span>
                                                )}
                                            </div>
                                            <button 
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    if(hasPackages && activePkg) {
                                                        handleAddToCart({ ...brochure, id: activePkg.id, name: `${String(brochure.name || '')} (${String(activePkg.name || '')})`, price: activePkg.price, originalPrice: activePkg.originalPrice });
                                                    } else {
                                                        handleAddToCart(brochure); 
                                                    }
                                                }} 
                                                className="px-5 py-3 bg-white text-rose-600 rounded-xl flex items-center justify-center font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
                                            >
                                                <ShoppingCart size={18} className="mr-1.5"/> ซื้อ
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {(MOCK_COUPONS || []).filter(c => !c.code?.includes('LUCKY') && !c.isPersonal && !c.isBatch && c.isActive !== false).length > 0 && (
            <div>
                <h3 className="text-[13px] font-black text-gray-800 mb-3 px-1 flex items-center"><Ticket size={16} className="mr-1.5 text-rose-500"/> เก็บโค้ดส่วนลด</h3>
                <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-3 snap-x px-1">
                    {(MOCK_COUPONS || []).filter(c => !c.code?.includes('LUCKY') && !c.isPersonal && !c.isBatch && c.isActive !== false).map((coupon, i) => {
                    const isCollected = customerData?.collectedCoupons?.includes(coupon.code);
                    const isFreeCod = coupon.type === 'free_shipping_cod';
                    return (
                    <div key={i} className={`snap-center shrink-0 w-64 rounded-2xl p-[2px] shadow-sm relative overflow-hidden group ${isFreeCod ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-gradient-to-r from-rose-400 to-orange-400'}`}>
                        <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-4 h-4 bg-gray-100 rounded-full z-10"></div>
                        <div className="absolute top-1/2 -right-2 -translate-y-1/2 w-4 h-4 bg-gray-100 rounded-full z-10"></div>
                        
                        <div className="bg-white rounded-[14px] flex h-full">
                            <div className="flex-1 p-3 border-r-2 border-dashed border-gray-200 flex flex-col justify-center pl-4">
                                <p className={`font-black leading-none mb-1 ${isFreeCod ? 'text-emerald-600 text-base flex items-center gap-1' : 'text-rose-500 text-xl'}`}>
                                {isFreeCod ? <><Truck size={15} className="shrink-0" /> ส่งฟรี COD</> : coupon.type === 'percent' ? `${coupon.value}%` : `฿${coupon.value}`}
                                </p>
                                <p className="text-[10px] text-gray-500 font-medium leading-tight">{coupon.desc}</p>
                                {Number(coupon.minSpend || 0) > 0 && (
                                    <span className="mt-1 inline-block w-fit text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        ขั้นต่ำ ฿{Number(coupon.minSpend).toLocaleString()}
                                    </span>
                                )}
                            </div>
                            <div className={`w-20 flex flex-col justify-center items-center rounded-r-[14px] ${isFreeCod ? 'bg-emerald-50/60' : 'bg-rose-50/50'}`}>
                                <button 
                                onClick={() => handleCollectCoupon(coupon.code)}
                                disabled={isCollected}
                                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold shadow-sm transition-all ${isCollected ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : isFreeCod ? 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95' : 'bg-rose-500 text-white hover:bg-rose-600 active:scale-95'}`}
                                >
                                {isCollected ? 'เก็บแล้ว' : 'เก็บคูปอง'}
                                </button>
                            </div>
                        </div>
                    </div>
                    )})}
                </div>
            </div>
            )}

            {buyAgainItems.length > 0 && (
            <div>
                <div className="flex justify-between items-end mb-3 px-1">
                    <h3 className="text-[13px] font-black text-rose-500 flex items-center"><HistoryIcon size={16} className="mr-1.5"/> ซื้ออีกครั้ง</h3>
                </div>
                <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-3 snap-x px-1">
                    {buyAgainItems.map((prod, idx) => (
                    <div key={idx} onClick={() => setSelectedProduct(prod)} className="snap-start shrink-0 w-[72px] bg-white rounded-[10px] border border-rose-100 p-1 shadow-sm flex flex-col relative group hover:border-rose-300 transition-all cursor-pointer active:scale-95">
                        <div className="absolute -top-1 -right-1 bg-rose-500 text-white text-[7px] font-black px-1.5 py-[2px] rounded-full z-10 shadow-sm border border-white leading-none">ซื้อซ้ำ</div>
                        
                        <div className="w-full aspect-square bg-gray-50 rounded-md overflow-hidden mb-1 flex items-center justify-center relative">
                            {prod.image ? (
                                <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                            ) : (
                                <div className={`w-full h-full flex items-center justify-center ${prod.type === 'course' ? 'bg-teal-50 text-teal-300' : 'bg-blue-50 text-blue-300'}`}>
                                    {prod.type === 'course' ? <HeartPulse size={16} /> : <ShoppingBag size={16} />}
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col flex-1 justify-between text-center px-0.5 pb-0.5">
                            <h3 className="font-bold text-gray-800 text-[8px] line-clamp-2 leading-[1.15] mb-0.5 min-h-[18px] flex items-center justify-center">{prod.name}</h3>
                            <span className={`font-black text-[9px] ${prod.type === 'course' ? 'text-teal-600' : 'text-blue-600'}`}>฿{prod.price.toLocaleString()}</span>
                        </div>
                    </div>
                    ))}
                    </div>
                </div>
            )}

            {/* 🌟 สินค้าและบริการทั้งหมด (Main Grid) 🌟 */}
            {currentTabItems.filter(i => !i.isBrochure).length > 0 && (
                <div id="shop-items-section" className="pt-2">
                    <div className="flex justify-between items-end mb-3 px-1">
                        <h3 className="text-[14px] font-black text-gray-800 flex items-center">
                            {shopTab === 'products' && <><ShoppingBag size={18} className="mr-1.5 text-blue-500"/> สินค้าทั้งหมด</>}
                            {shopTab === 'courses' && <><HeartPulse size={18} className="mr-1.5 text-teal-500"/> คอร์สแพ็กเกจทั้งหมด</>}
                            {shopTab === 'single_courses' && <><LayoutGrid size={18} className="mr-1.5 text-rose-500"/> คอร์สรายครั้งทั้งหมด</>}
                        </h3>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 lg:gap-4 px-1 pb-4">
                        {currentTabItems.filter(i => !i.isBrochure).slice(0, localDisplayLimit).map((item, idx) => {
                            if (shopTab === 'courses' || shopTab === 'single_courses') {
                                return (
                                    <div key={idx} onClick={() => setSelectedProduct(item)} className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col relative transition-transform hover:-translate-y-1 hover:shadow-md cursor-pointer pb-2">
                                        <div className="relative aspect-[3/4] bg-slate-50 border-b border-slate-50 overflow-hidden flex items-center justify-center">
                                            {item.promoOptions && item.promoOptions.length > 1 && (
                                                <div className="absolute top-1.5 right-1.5 z-20 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
                                                    <Sparkles size={9} /> มี {item.promoOptions.length} โปรโมชั่น
                                                </div>
                                            )}
                                            {item.image ? (
                                                <img 
                                                    src={item.image} 
                                                    alt={item.name} 
                                                    className="w-full h-full object-contain p-1" 
                                                    onError={(e) => { 
                                                        e.target.style.display = 'none'; 
                                                        const placeholder = e.target.parentElement?.querySelector('.course-img-placeholder');
                                                        if (placeholder) placeholder.classList.remove('hidden');
                                                    }} 
                                                />
                                            ) : null}
                                            <div className={`course-img-placeholder w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-300 p-4 ${item.image ? 'hidden' : 'flex'}`}>
                                                <HeartPulse size={36} className="stroke-[1.5] text-slate-300 mb-1" />
                                                <span className="text-[10px] text-slate-400 font-medium text-center line-clamp-1 px-2">{item.name}</span>
                                            </div>
                                            {(() => {
                                                const autoDiscount = getBestCouponForItem(item, MOCK_COUPONS);
                                                if (!autoDiscount) return null;
                                                return (
                                                    <div className="absolute top-1.5 left-1.5 z-10 bg-gradient-to-r from-[#EE4D2D] to-rose-600 text-white text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-md flex items-center gap-1">
                                                        <Ticket size={9} className="stroke-[3]" />
                                                        <span>{autoDiscount.tagLabel}</span>
                                                    </div>
                                                );
                                            })()}
                                            {Number(item.price) > 500 && (
                                                <div className="absolute bottom-0 left-0 w-full flex h-6 text-[9px] font-black select-none z-10">
                                                    <div className="flex-[1.2] bg-[#0db09c] text-white flex items-center justify-center gap-0.5 px-1.5">
                                                        <Zap size={9} className="stroke-[3] text-yellow-300 fill-yellow-300" />
                                                        <div className="flex flex-col leading-none scale-[0.8] origin-left">
                                                            <span>รับทันที</span>
                                                            <span className="text-[5px] opacity-90 font-medium">คลินิกโค้ดคุ้ม</span>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 bg-[#ffb300] text-[#730] flex items-center justify-center gap-0.5 px-1.5">
                                                        <Percent size={9} className="stroke-[3]" />
                                                        <div className="flex flex-col leading-none scale-[0.8] origin-left">
                                                            <span>ส่วนลด</span>
                                                            <span className="text-[5px] opacity-90 font-medium">ร้านโค้ดคุ้ม</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-3 flex flex-col flex-1 pb-1">
                                            <h4 className="font-bold text-slate-700 text-[11px] sm:text-xs line-clamp-2 leading-tight mb-1 text-left h-8">{item.name}</h4>
                                            
                                            {/* Shopee Style Price Layout with Auto Discount */}
                                            {(() => {
                                                const autoDiscount = getBestCouponForItem(item, MOCK_COUPONS);
                                                if (item.priceRange) {
                                                    return (
                                                        <div className="flex flex-col mt-1 text-left">
                                                            <span className="text-[#EE4D2D] font-black text-xs sm:text-sm leading-none">{item.priceRange}</span>
                                                            {autoDiscount && (
                                                                <div className="flex items-center gap-1 mt-1">
                                                                    <span className="bg-[#EE4D2D]/10 text-[#EE4D2D] text-[9px] font-black px-1.5 py-0.5 rounded border border-[#EE4D2D]/30 flex items-center gap-0.5 shadow-2xs">
                                                                        <Ticket size={9} className="stroke-[3]" /> โค้ดลด {autoDiscount.tagLabel}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                                if (autoDiscount) {
                                                    return (
                                                        <div className="flex flex-col mt-1 text-left">
                                                            <div className="flex items-baseline gap-1 flex-wrap">
                                                                <span className="text-[#EE4D2D] font-black text-[10px]">฿</span>
                                                                <span className="text-[#EE4D2D] font-black text-base sm:text-lg leading-none">
                                                                    {autoDiscount.discountedPrice.toLocaleString()}
                                                                </span>
                                                                <span className="text-[9px] text-gray-400 line-through">
                                                                    ฿{autoDiscount.originalPrice.toLocaleString()}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                                                                <span className="bg-[#EE4D2D]/10 text-[#EE4D2D] text-[8px] font-black px-1.5 py-0.5 rounded border border-[#EE4D2D]/30 flex items-center gap-0.5 shadow-2xs">
                                                                    <Ticket size={8} className="stroke-[3]" /> โค้ดลด {autoDiscount.tagLabel}
                                                                </span>
                                                                <span className="text-[8px] font-bold text-rose-600 bg-rose-50 px-1 py-0.2 rounded border border-rose-100 flex items-center gap-0.5">
                                                                    <Sparkles size={7} className="text-rose-500 animate-pulse" />
                                                                    ลดเหลือ ฿{autoDiscount.discountedPrice.toLocaleString()} (โค้ด {autoDiscount.code})
                                                                </span>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <div className="flex items-baseline gap-0.5 mt-1 text-left flex-wrap">
                                                        <span className="text-[#EE4D2D] font-black text-[10px]">฿</span>
                                                        <span className="text-[#EE4D2D] font-black text-base leading-none">{(Number(item.price)||0).toLocaleString()}</span>
                                                        {item.originalPrice > item.price && item.originalPrice > 0 && (
                                                            <span className="text-[9px] text-gray-400 line-through ml-1">฿{(Number(item.originalPrice)||0).toLocaleString()}</span>
                                                        )}
                                                    </div>
                                                );
                                            })()}

                                            <div className="flex items-center gap-1 mt-1.5 mb-2">
                                                {pointsEnabled && (
                                                  <span className="bg-amber-50 text-amber-700 text-[8px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-amber-200">
                                                      <Star size={8} className="fill-amber-400 text-amber-500" /> +{Math.floor((Number(item.price) || 0) / 100)} แต้ม
                                                  </span>
                                                )}
                                                {item.stock <= 0 && (
                                                    <span className="text-[9px] font-bold text-red-500 ml-auto bg-red-50 px-1 rounded border border-red-100">หมดชั่วคราว</span>
                                                )}
                                            </div>

                                            <button 
                                                onClick={(e) => { 
                                                    e.stopPropagation(); 
                                                    if (item.promoOptions && item.promoOptions.length > 1) {
                                                        setSelectedProduct(item);
                                                    } else {
                                                        handleAddToCart(item); 
                                                    }
                                                }} 
                                                disabled={item.stock <= 0}
                                                className={`w-full py-1.5 rounded-xl flex items-center justify-center text-xs font-bold gap-1 shadow-sm mt-1 transition-colors ${
                                                    item.stock <= 0 
                                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                                                    : item.promoOptions && item.promoOptions.length > 1
                                                    ? 'bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white active:scale-95'
                                                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white active:scale-95'
                                                }`}
                                            >
                                                {item.promoOptions && item.promoOptions.length > 1 ? (
                                                    <><Sparkles size={13} /> เลือกโปร</>
                                                ) : (
                                                    <><ShoppingCart size={14} /> เพิ่ม</>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            }
                            
                            return (
                                <div key={idx} onClick={() => setSelectedProduct(item)} className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden flex flex-col relative transition-transform hover:-translate-y-1 hover:shadow-md cursor-pointer pb-2">
                                    {/* 🏷️ ป้ายเปอร์เซ็นต์ส่วนลดติดมุมขวาบน (ตัวสีขาว พื้นส้ม) */}
                                    {item.isUsingMemberPrice && (() => {
                                        const memberPct = item.originalPrice > item.price && item.originalPrice > 0
                                            ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
                                            : 0;
                                        if (memberPct <= 0) return null;
                                        return (
                                            <span className="absolute top-0 right-0 z-20 rounded-bl-xl px-2 py-1 bg-gradient-to-br from-[#FF6B2B] via-[#EE4D2D] to-[#D9381E] text-white text-[10px] font-black leading-none tracking-tight shadow-sm">
                                                -{memberPct}%
                                            </span>
                                        );
                                    })()}

                                    <div className="relative aspect-[4/3] bg-slate-50/50 px-2 pt-2 pb-6 border-b border-slate-50 overflow-hidden">
                                        {item.image ? (
                                            <img 
                                                src={item.image} 
                                                alt={item.name} 
                                                className="w-full h-full object-contain mix-blend-multiply" 
                                                onError={(e) => { 
                                                    e.target.style.display = 'none'; 
                                                    const placeholder = e.target.parentElement?.querySelector('.prod-img-placeholder');
                                                    if (placeholder) placeholder.classList.remove('hidden');
                                                }} 
                                            />
                                        ) : null}
                                        <div className={`prod-img-placeholder w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-300 p-4 ${item.image ? 'hidden' : 'flex'}`}>
                                            <Package size={36} className="stroke-[1.5] text-slate-300 mb-1" />
                                            <span className="text-[10px] text-slate-400 font-medium text-center line-clamp-1 px-2">{item.name}</span>
                                        </div>
                                        {(() => {
                                            const autoDiscount = getBestCouponForItem(item, MOCK_COUPONS);
                                            if (!autoDiscount) return null;
                                            return (
                                                <div className="absolute top-1.5 left-1.5 z-10 bg-gradient-to-r from-[#EE4D2D] to-rose-600 text-white text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-md flex items-center gap-1">
                                                    <Ticket size={9} className="stroke-[3]" />
                                                    <span>{autoDiscount.tagLabel}</span>
                                                </div>
                                            );
                                        })()}

                                        {/* 🚚 แถบ ส่งฟรี (เฉพาะสินค้าราคาเกิน 300) + เก็บปลายทาง กระชับครึ่งแถบมุมล่างซ้าย */}
                                        <div className="absolute bottom-0 left-0 h-[18px] inline-flex items-stretch rounded-tr-lg select-none z-10 overflow-hidden bg-gradient-to-r from-[#ffca28] to-[#ffa000] shadow-xs">
                                            {Number(item.price) > 300 && (
                                                <div
                                                    className="bg-gradient-to-r from-[#00bfa5] to-[#00a896] text-white flex items-center gap-0.5 pl-1.5 pr-2.5 h-full"
                                                    style={{ clipPath: 'polygon(0 0, 100% 0, 88% 100%, 0 100%)' }}
                                                >
                                                    <Truck size={10} strokeWidth={2.6} className="text-white shrink-0" />
                                                    <span className="text-[8.5px] font-black tracking-tight text-white leading-none whitespace-nowrap">ส่งฟรี</span>
                                                </div>
                                            )}
                                            <div className="flex items-center gap-0.5 px-1.5 text-[#5c2600]">
                                                {Number(item.price) <= 300 && <Truck size={10} strokeWidth={2.5} className="text-[#5c2600] shrink-0" />}
                                                <span className="text-[8.5px] font-black tracking-tight leading-none whitespace-nowrap">เก็บปลายทาง</span>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-3 flex flex-col flex-1 relative pr-12 pb-1">
                                        <h4 className="font-bold text-slate-700 text-[11px] sm:text-xs line-clamp-2 leading-tight mb-1 text-left h-8">{item.name}</h4>
                                        
                                        {/* Shopee Style Price Layout with Auto Discount */}
                                        {(() => {
                                            const autoDiscount = getBestCouponForItem(item, MOCK_COUPONS);
                                            if (autoDiscount) {
                                                return (
                                                    <div className="flex flex-col mt-1 text-left">
                                                        <div className="flex items-center gap-1 flex-wrap">
                                                            <span className="text-[#EE4D2D] font-black text-[10px]">฿</span>
                                                            <span className="text-[#EE4D2D] font-black text-base sm:text-lg leading-none">
                                                                {autoDiscount.discountedPrice.toLocaleString()}
                                                            </span>
                                                            <span className="text-[9px] text-gray-400 line-through">
                                                                ฿{autoDiscount.originalPrice.toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-1 mt-1 flex-wrap">
                                                            <span className="bg-[#EE4D2D]/10 text-[#EE4D2D] text-[8px] font-black px-1.5 py-0.5 rounded border border-[#EE4D2D]/30 flex items-center gap-0.5 shadow-2xs">
                                                                <Ticket size={8} className="stroke-[3]" /> โค้ดลด {autoDiscount.tagLabel}
                                                            </span>
                                                            <span className="text-[8px] font-bold text-rose-600 bg-rose-50 px-1 py-0.2 rounded border border-rose-100 flex items-center gap-0.5">
                                                                <Sparkles size={7} className="text-rose-500 animate-pulse" />
                                                                ลดเหลือ ฿{autoDiscount.discountedPrice.toLocaleString()} (โค้ด {autoDiscount.code})
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            }
                                            return (
                                                <div className="flex items-center gap-0.5 mt-1 text-left flex-wrap">
                                                    <span className="text-[#EE4D2D] font-black text-[10px]">฿</span>
                                                    <span className="text-[#EE4D2D] font-black text-base leading-none">{(Number(item.price)||0).toLocaleString()}</span>
                                                    {item.originalPrice > item.price && item.originalPrice > 0 && (
                                                        <span className="text-[9px] text-gray-400 line-through ml-1">฿{(Number(item.originalPrice)||0).toLocaleString()}</span>
                                                    )}
                                                </div>
                                            );
                                        })()}

                                        {pointsEnabled && (
                                          <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                                              <span className="bg-amber-50 text-amber-700 text-[8px] font-black px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-amber-200">
                                                  <Star size={8} className="fill-amber-400 text-amber-500" /> +{Math.floor((Number(item.price) || 0) / 100)} แต้ม
                                              </span>
                                          </div>
                                        )}

                                        <div className="absolute bottom-1.5 right-1.5 flex flex-col gap-1.5 items-end">
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); setPriceCheckItem(item); }} 
                                                className="relative overflow-hidden bg-gradient-to-r from-violet-500 via-fuchsia-500 to-rose-500 text-white px-2.5 py-1 rounded-lg text-[9px] font-black flex items-center gap-1 shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all"
                                            >
                                                <div className="absolute inset-0 bg-white/20 animate-pulse pointer-events-none"></div>
                                                <Sparkles size={10} className="relative z-10 animate-pulse" /> 
                                                <span className="relative z-10 drop-shadow-sm">ถูกชัวร์</span>
                                            </button>
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); handleAddToCart(item); }} 
                                                className="w-8 h-8 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center hover:bg-[#EE4D2D] hover:text-white active:scale-95 transition-colors shadow-sm border border-rose-100"
                                            >
                                                <ShoppingCart size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Infinite Scroll Loader */}
                    {localDisplayLimit < currentTabItems.filter(i => !i.isBrochure).length && (
                        <div ref={lastElementRef} className="w-full flex justify-center py-6">
                            <Loader2 size={24} className="text-gray-300 animate-spin" />
                        </div>
                    )}
                </div>
            )}

            {/* fallback list items if currentTabItems has items but none match brochure/etc */}
            {!currentTabItems.some(i => i.isBrochure) && buyAgainItems.length === 0 && currentTabItems.filter(i => !i.isBrochure).length === 0 && (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
                    {shopTab === 'courses' ? <HeartPulse size={32} className="mx-auto text-gray-200 mb-2"/> : <ShoppingBag size={32} className="mx-auto text-gray-200 mb-2"/>}
                    <p className="text-xs font-bold text-gray-400">{shopTab === 'courses' ? 'ไม่พบคอร์สในระบบ' : 'ไม่พบสินค้าในระบบ'}</p>
                </div>
            )}

            {isPaginating && (
            <div className="flex justify-center items-center py-6 animate-in fade-in">
                <Loader2 className="animate-spin text-[#EE4D2D]" size={24} />
            </div>
            )}
            {localDisplayLimit >= currentTabItems.filter(i => !i.isBrochure).length && currentTabItems.filter(i => !i.isBrochure).length > 0 && (
            <div className="text-center py-6">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">แสดงรายการทั้งหมดแล้ว</p>
            </div>
            )}

            {/* 🌟 Price Check Modal 🌟 */}
            <PriceCompareModal
                isOpen={!!priceCheckItem}
                onClose={() => setPriceCheckItem(null)}
                product={priceCheckItem}
            />

            {/* 🌟 Floating Cart Button (แสดงในหน้าร้านค้า) 🌟 */}
            {cart.length > 0 && setIsCartModalOpen && (
                <button
                    onClick={() => setIsCartModalOpen(true)}
                    className="lg:hidden fixed bottom-24 right-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-4 shadow-[0_10px_25px_rgba(79,70,229,0.4)] transition-transform hover:scale-105 border-2 border-white z-50 flex items-center justify-center animate-bounce-in"
                >
                    <ShoppingCart size={24} />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                        {cart.reduce((s, i) => s + i.qty, 0)}
                    </span>
                </button>
            )}

            {/* 🌟 POPUP MODAL: แสดงโปสเตอร์สิทธิพิเศษ CRM เต็มใบ 🌟 */}
            {showCrmPosterModal && (
                <div 
                    className="fixed inset-0 bg-black/80 backdrop-blur-md z-[120] flex items-center justify-center p-3 animate-in fade-in duration-200"
                    onClick={() => setShowCrmPosterModal(false)}
                >
                    <div 
                        className="bg-slate-900 rounded-[28px] max-w-sm w-full overflow-hidden shadow-2xl border border-amber-400/40 relative flex flex-col max-h-[92vh]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-3 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-950 border-b border-amber-400/30 flex items-center justify-between text-white">
                            <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
                                <Award size={16} /> สิทธิพิเศษระบบจองคิว & สะสมแต้มออนไลน์
                            </div>
                            <button 
                                onClick={() => setShowCrmPosterModal(false)}
                                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="p-2 overflow-y-auto flex-1 flex items-center justify-center bg-slate-950">
                            <img 
                                src="/posters/crm_promo_poster.jpg" 
                                alt="CRM Promotion Full Poster" 
                                className="w-full h-auto max-h-[72vh] object-contain rounded-xl"
                            />
                        </div>

                        <div className="p-3 bg-slate-950 border-t border-slate-800 flex gap-2">
                            <button
                                onClick={() => setShowCrmPosterModal(false)}
                                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold text-xs hover:bg-slate-700 transition-colors"
                            >
                                ปิด
                            </button>
                            <button
                                onClick={() => {
                                    setShowCrmPosterModal(false);
                                    if (typeof onOpenFacialTreatment === 'function') {
                                        onOpenFacialTreatment();
                                    } else {
                                        if (shopTab !== 'courses') setShopTab('courses');
                                        setActiveCourseCategory('facial');
                                    }
                                }}
                                className="flex-[1.5] py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-all"
                            >
                                <ShoppingBag size={14} />
                                <span>ไปเลือกซื้อคอร์สเลย</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Shop;
