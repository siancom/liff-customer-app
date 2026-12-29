import React, { useState, useEffect } from 'react';
import { X, HeartPulse, ShoppingBag, Loader2, Minus, Plus, ShoppingCart, FileText, CreditCard, Hourglass, Sparkles, Check, Zap, Flame, Ticket, Share2, MessageCircle } from 'lucide-react';
import { ProductImage } from '../ui/ProductImage';
import { MACHINE_TREATMENT_ADDONS } from '../../data/machineAddons';
import { getBestCouponForItem } from '../../utils/couponUtils';

export default function ProductDetailModal({
    selectedProduct,
    isCartOpen,
    setSelectedProduct,
    activeImageIndex,
    setActiveImageIndex,
    isLoadingSubItems,
    subItems,
    selectedVariation,
    setSelectedVariation,
    groupedSelections,
    setGroupedSelections,
    handleModalAddToCart,
    handleModalBuyNow,
    MOCK_COUPONS = [],
    onChatAboutProduct
}) {
    const [selectedPromoIndex, setSelectedPromoIndex] = useState(0);
    const [selectedAddonQuantities, setSelectedAddonQuantities] = useState({});
    const [selectedProgramLetter, setSelectedProgramLetter] = useState('A');
    const [selectedProgramTierIndex, setSelectedProgramTierIndex] = useState(0);
    const [shareCopied, setShareCopied] = useState(false);
    const [showShareSheet, setShowShareSheet] = useState(false);

    useEffect(() => {
        setSelectedPromoIndex(0);
        setSelectedAddonQuantities({});
        setSelectedProgramLetter('A');
        setSelectedProgramTierIndex(0);
        setShareCopied(false);
        setShowShareSheet(false);
    }, [selectedProduct?.id]);

    if (!selectedProduct || isCartOpen) return null;

    const getShareMeta = () => {
        const displayName = String(
            selectedProduct.name || selectedProduct["ชื่อสินค้า"] || selectedProduct["ชื่อคอส"] || selectedProduct.col_2 || selectedProduct.col_4 || 'สินค้า Iris Clinic'
        ).trim();
        const priceNum = Number(selectedProduct.price || 0);
        const origNum = Number(selectedProduct.originalPrice || 0);
        const descText = String(selectedProduct.desc || selectedProduct.description || '').replace(/<[^>]+>/g, '').trim().slice(0, 90);
        const rawImg = (Array.isArray(selectedProduct.images) && selectedProduct.images[0]) || selectedProduct.image || '';
        const heroImgUrl = typeof rawImg === 'string' && rawImg.startsWith('https://')
            ? rawImg
            : 'https://iris-clinic-app.web.app/help/shopping-guide-steps.jpg';
        const liffUrl = `https://liff.line.me/1657901378-jqDBnplK?page=shop&productId=${encodeURIComponent(String(selectedProduct.id || ''))}`;
        const shareUrl = `https://iris-clinic-app.web.app/p/${encodeURIComponent(String(selectedProduct.id || ''))}`;
        const shareText = priceNum > 0
            ? `${displayName} (฿${priceNum.toLocaleString()}) — สั่งซื้อของแท้จาก Iris Clinic`
            : `${displayName} — Iris Clinic`;
        return { displayName, priceNum, origNum, descText, rawImg, heroImgUrl, shareUrl, liffUrl, shareText };
    };

    const handleCopyShareLink = async () => {
        const { shareUrl } = getShareMeta();
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(shareUrl);
            } else {
                const ta = document.createElement('textarea');
                ta.value = shareUrl;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            setShareCopied(true);
            setShowShareSheet(false);
            setTimeout(() => setShareCopied(false), 2500);
        } catch (err) {
            console.warn('Copy share link failed:', err);
        }
    };

    const handleShareToLineFlex = async () => {
        const { displayName, priceNum, origNum, descText, heroImgUrl, liffUrl: shareUrl, shareText } = getShareMeta();
        setShowShareSheet(false);
        try {
            if (
                typeof window !== 'undefined' &&
                window.liff &&
                typeof window.liff.isLoggedIn === 'function' &&
                window.liff.isLoggedIn() &&
                typeof window.liff.isApiAvailable === 'function' &&
                window.liff.isApiAvailable('shareTargetPicker')
            ) {
                const priceRowContents = [
                    {
                        type: 'text',
                        text: priceNum > 0 ? `฿${priceNum.toLocaleString()}` : 'ดูราคาในแอป',
                        weight: 'bold',
                        size: 'xl',
                        color: '#EE4D2D',
                        flex: 0
                    }
                ];
                if (origNum > priceNum && priceNum > 0) {
                    priceRowContents.push({
                        type: 'text',
                        text: `฿${origNum.toLocaleString()}`,
                        size: 'sm',
                        color: '#94A3B8',
                        decoration: 'line-through',
                        margin: 'sm',
                        gravity: 'bottom',
                        flex: 0
                    });
                }

                const bodyContents = [
                    {
                        type: 'text',
                        text: selectedProduct.type === 'course' ? 'IRIS CLINIC • คอร์สดูแลผิว' : 'IRIS CLINIC • ของแท้ 100%',
                        size: 'xxs',
                        weight: 'bold',
                        color: '#0D9488'
                    },
                    {
                        type: 'text',
                        text: displayName,
                        weight: 'bold',
                        size: 'md',
                        color: '#1E293B',
                        wrap: true,
                        maxLines: 2,
                        margin: 'xs'
                    },
                    {
                        type: 'box',
                        layout: 'baseline',
                        margin: 'sm',
                        contents: priceRowContents
                    }
                ];

                if (descText) {
                    bodyContents.push({
                        type: 'text',
                        text: descText,
                        size: 'xs',
                        color: '#64748B',
                        wrap: true,
                        maxLines: 2,
                        margin: 'sm'
                    });
                }

                if (selectedProduct.type === 'product' && priceNum >= 300) {
                    bodyContents.push({
                        type: 'text',
                        text: '🚚 ส่งฟรี + ฟรีค่าเก็บเงินปลายทาง (COD)',
                        size: 'xxs',
                        weight: 'bold',
                        color: '#059669',
                        margin: 'sm'
                    });
                }

                const flexBubble = {
                    type: 'bubble',
                    size: 'kilo',
                    hero: {
                        type: 'image',
                        url: heroImgUrl,
                        size: 'full',
                        aspectRatio: '1:1',
                        aspectMode: 'cover',
                        action: { type: 'uri', uri: shareUrl }
                    },
                    body: {
                        type: 'box',
                        layout: 'vertical',
                        spacing: 'xs',
                        paddingAll: '14px',
                        contents: bodyContents
                    },
                    footer: {
                        type: 'box',
                        layout: 'vertical',
                        paddingAll: '12px',
                        paddingTop: '0px',
                        contents: [
                            {
                                type: 'button',
                                style: 'primary',
                                color: '#EE4D2D',
                                height: 'sm',
                                action: {
                                    type: 'uri',
                                    label: 'ดูรายละเอียด / สั่งซื้อเลย',
                                    uri: shareUrl
                                }
                            }
                        ]
                    }
                };

                const res = await window.liff.shareTargetPicker([
                    {
                        type: 'flex',
                        altText: shareText.slice(0, 390),
                        contents: flexBubble
                    }
                ]);
                if (res) {
                    setShareCopied(true);
                    setTimeout(() => setShareCopied(false), 2500);
                }
                return;
            }
        } catch (liffErr) {
            console.warn('LIFF shareTargetPicker error:', liffErr);
        }
        // หากไม่ได้เปิดผ่าน LINE ให้เปิดแชร์ของเครื่องหรือคัดลอกลิงก์แทน
        await handleShareNativeOtherApps();
    };

    const handleShareNativeOtherApps = async () => {
        const { displayName, rawImg, shareUrl, shareText } = getShareMeta();
        setShowShareSheet(false);
        if (typeof navigator !== 'undefined' && navigator.share) {
            try {
                if (rawImg && rawImg.startsWith('https://') && navigator.canShare) {
                    try {
                        const resp = await fetch(rawImg);
                        if (resp.ok) {
                            const blob = await resp.blob();
                            const ext = (blob.type || '').includes('png') ? 'png' : 'jpg';
                            const imgFile = new File([blob], `iris-product.${ext}`, { type: blob.type || 'image/jpeg' });
                            if (navigator.canShare({ files: [imgFile] })) {
                                await navigator.share({ title: displayName, text: shareText, url: shareUrl, files: [imgFile] });
                                return;
                            }
                        }
                    } catch {
                        // CORS or fetch failed, fall back to text+url share
                    }
                }
                await navigator.share({ title: displayName, text: shareText, url: shareUrl });
                return;
            } catch (err) {
                if (err?.name === 'AbortError') return;
            }
        }
        await handleCopyShareLink();
    };

    const handleShareProduct = () => {
        setShowShareSheet(true);
    };

    const renderShareSheet = () => {
        if (!showShareSheet) return null;
        return (
            <div
                className="fixed inset-0 z-[130] bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-150"
                onClick={() => setShowShareSheet(false)}
            >
                <div
                    className="w-full max-w-sm bg-white rounded-3xl p-4 shadow-2xl border border-slate-100 space-y-2.5 animate-in slide-in-from-bottom-4"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="flex items-center justify-between pb-1">
                        <span className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                            <Share2 size={16} className="text-teal-600" /> เลือกช่องทางการแชร์
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowShareSheet(false)}
                            className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200"
                        >
                            <X size={15} />
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={handleShareToLineFlex}
                        className="w-full p-3 rounded-2xl bg-[#06C755]/10 hover:bg-[#06C755]/15 border border-[#06C755]/30 flex items-center gap-3 text-left transition-all active:scale-[0.98]"
                    >
                        <div className="w-10 h-10 rounded-xl bg-[#06C755] text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                            LINE
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-xs font-black text-slate-900">แชร์เข้าแชท LINE (การ์ดรูปสินค้า)</div>
                            <div className="text-[10px] text-slate-500">ส่งเป็นภาพ + ราคา + ปุ่มกดสั่งซื้อ ไม่มีลิงก์ยาวๆ</div>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={handleShareNativeOtherApps}
                        className="w-full p-3 rounded-2xl bg-blue-50/70 hover:bg-blue-50 border border-blue-200/80 flex items-center gap-3 text-left transition-all active:scale-[0.98]"
                    >
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Share2 size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-xs font-black text-slate-900">แชร์ไปแอปอื่น (FB / Messenger / IG ฯลฯ)</div>
                            <div className="text-[10px] text-slate-500">เปิดหน้าต่างแชร์ของมือถือพร้อมแนบรูปสินค้า</div>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={handleCopyShareLink}
                        className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center gap-3 text-left transition-all active:scale-[0.98]"
                    >
                        <div className="w-10 h-10 rounded-xl bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <FileText size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-xs font-black text-slate-900">คัดลอกลิงก์สินค้า</div>
                            <div className="text-[10px] text-slate-500">คัดลอกไปวางในโพสต์ แชท หรือโน้ตได้ทันที</div>
                        </div>
                    </button>
                </div>
            </div>
        );
    };

    if (selectedProduct.type === 'course') {
        const hasPrograms = Array.isArray(selectedProduct.programs) && selectedProduct.programs.length > 0;
        const currentProgram = hasPrograms 
            ? (selectedProduct.programs.find(p => p.letter === selectedProgramLetter) || selectedProduct.programs[0])
            : null;
        const currentProgramTiers = currentProgram?.tiers || [];
        const activeProgramTier = currentProgramTiers[selectedProgramTierIndex] || currentProgramTiers[0] || null;

        const rawPackages = Array.isArray(selectedProduct.packages) ? selectedProduct.packages.map(p => ({
            id: p.id,
            name: p.name,
            price: p.price,
            originalPrice: p.originalPrice,
            sessions: p.name
        })) : [];
        const promoOptions = Array.isArray(selectedProduct.promoOptions) && selectedProduct.promoOptions.length > 0 
            ? selectedProduct.promoOptions.filter(o => o && (o.name || o.price)) 
            : rawPackages;
        const hasPromoOptions = promoOptions.length > 0;

        let currentPromo = null;
        if (hasPrograms && currentProgram && activeProgramTier) {
            currentPromo = {
                id: `opt_${activeProgramTier.code}`,
                code: activeProgramTier.code,
                name: `${currentProgram.baseName} (${activeProgramTier.sessions} ครั้ง)`,
                programLetter: currentProgram.letter,
                programName: currentProgram.baseName,
                sessions: activeProgramTier.sessions,
                price: activeProgramTier.price,
                originalPrice: activeProgramTier.originalPrice,
                validity: activeProgramTier.validity,
                items: currentProgram.itemsDesc,
                badge: activeProgramTier.badge
            };
        } else {
            currentPromo = hasPromoOptions ? (promoOptions[selectedPromoIndex] || promoOptions[0]) : null;
        }

        let sessionCount = null;
        const courseDisplayName = String(selectedProduct.name || selectedProduct["ชื่อคอส"] || selectedProduct.col_4 || 'โปรแกรมทรีทเม้นท์ผิวหน้า');
        const match = courseDisplayName.match(/\(?(\d+)\s*ครั้ง\)?/);
        if (match) {
            sessionCount = parseInt(match[1]);
        } else if (courseDisplayName.includes('รายครั้ง')) {
            sessionCount = 1;
        }
        const activeSessions = currentPromo?.sessions || selectedProduct.sessions || sessionCount || 1;
        const activePrice = currentPromo ? (Number(currentPromo.price) || Number(selectedProduct.price) || 0) : (Number(selectedProduct.price) || 0);
        const isSingle = String(activeSessions) === '1';
        
        const hasValidity = currentPromo?.validity || (!isSingle && selectedProduct.validity && selectedProduct.validity !== '0' && selectedProduct.validity !== '0 เดือน' && selectedProduct.validity !== '-');
        const validityText = currentPromo?.validity || selectedProduct.validity;

        const toggleAddon = (addon) => {
            setSelectedAddonQuantities(prev => {
                const currentQty = prev[addon.id] || 0;
                if (currentQty > 0) {
                    const next = { ...prev };
                    delete next[addon.id];
                    return next;
                } else {
                    // Default to course's activeSessions (จำนวนครั้งที่ได้รับ) automatically
                    const defaultSessions = Math.max(1, Number(activeSessions) || 1);
                    return {
                        ...prev,
                        [addon.id]: defaultSessions
                    };
                }
            });
        };

        const updateAddonQty = (addonId, delta) => {
            setSelectedAddonQuantities(prev => {
                const currentQty = prev[addonId] || 0;
                const newQty = currentQty + delta;
                if (newQty <= 0) {
                    const next = { ...prev };
                    delete next[addonId];
                    return next;
                }
                return {
                    ...prev,
                    [addonId]: newQty
                };
            });
        };

        const selectedAddonList = MACHINE_TREATMENT_ADDONS
            .filter(addon => (selectedAddonQuantities[addon.id] || 0) > 0)
            .map(addon => {
                const qty = selectedAddonQuantities[addon.id];
                return {
                    ...addon,
                    qty,
                    linePrice: Number(addon.price || 0) * qty
                };
            });

        const totalAddonPrice = selectedAddonList.reduce((sum, a) => sum + a.linePrice, 0);
        const totalAddonSessions = selectedAddonList.reduce((sum, a) => sum + a.qty, 0);
        const finalPrice = activePrice + totalAddonPrice;
        
        return (
            <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md z-[100] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in duration-200">
                <div className="bg-white w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col hide-scrollbar">
                    
                    <div className="sticky top-0 bg-white/90 backdrop-blur-md border-b border-gray-100 p-4 flex items-center justify-between z-20 rounded-t-[32px] sm:rounded-[32px] sm:rounded-b-none">
                        <div className="flex items-center text-pink-500 font-bold">
                            <FileText size={20} className="mr-2" /> 
                            รายละเอียดคอร์ส
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleShareProduct}
                                className={`h-8 px-2.5 rounded-full flex items-center justify-center gap-1 text-[11px] font-bold transition-all active:scale-95 ${shareCopied ? 'bg-emerald-500 text-white' : 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200'}`}
                                title="แชร์ลิงก์คอร์สนี้"
                            >
                                {shareCopied ? <><Check size={13} strokeWidth={3} /> <span>คัดลอกแล้ว</span></> : <><Share2 size={13} /> <span>แชร์</span></>}
                            </button>
                            <button onClick={() => setSelectedProduct(null)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"><X size={16} /></button>
                        </div>
                    </div>
                    
                    {/* 🌟 แสดงรูปภาพคอร์สโปรโมชั่นแนวตั้ง (Vertical Course Image) - ยกเว้น All-in-One A-J เพื่อให้เปิดมาเห็นตัวเลือกทันที 🌟 */}
                    {selectedProduct.image && !hasPrograms && (
                        <div className="w-full bg-slate-50 relative flex items-center justify-center border-b border-gray-100 overflow-hidden max-h-[380px]">
                            <img 
                                src={selectedProduct.image} 
                                alt={courseDisplayName} 
                                className="w-full h-auto max-h-[380px] object-contain" 
                            />
                        </div>
                    )}
                    
                    <div className="p-5 flex-1 relative z-10 pb-24">
                        {selectedProduct.brand && (
                            <span className={`text-[10px] font-black mb-1 inline-block text-pink-500 lowercase`}>
                                {selectedProduct.brand.name}
                            </span>
                        )}
                        <h2 className="text-xl font-black text-[#1d273a] mb-4 leading-tight">{courseDisplayName}</h2>
                        
                        {/* 🌟 1. กรณีคอร์สรวมโปรแกรมทรีทเม้นท์ (A - J All-in-One) 🌟 */}
                        {hasPrograms && currentProgram && (
                            <div className="mb-6">
                                {/* ขั้นตอนที่ 1: เลือกโปรแกรม A ถึง J */}
                                <div className="flex items-center justify-between mb-2.5">
                                    <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                                        <Sparkles size={15} className="text-pink-500 fill-pink-500" />
                                        1. เลือกโปรแกรมทรีทเม้นท์ ({selectedProduct.programs.length} โปรแกรม):
                                    </div>
                                    <span className="text-[10px] text-pink-600 font-bold bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-100">
                                        โปรแกรม {currentProgram.letter}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2 mb-4">
                                    {selectedProduct.programs.map((prog) => {
                                        const isProgSelected = currentProgram.letter === prog.letter;
                                        const startPrice = prog.tiers && prog.tiers.length > 0 ? prog.tiers[0].price : '0';
                                        const progDiscount = getBestCouponForItem(
                                            { ...selectedProduct, type: 'course', name: prog.baseName, price: Number(startPrice || 0) },
                                            MOCK_COUPONS
                                        );
                                        return (
                                            <button
                                                key={prog.letter}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedProgramLetter(prog.letter);
                                                    setSelectedProgramTierIndex(0);
                                                }}
                                                className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                                                    isProgSelected 
                                                        ? 'border-pink-500 bg-pink-50/80 text-pink-700 shadow-xs ring-1 ring-pink-500/30' 
                                                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                                                }`}
                                            >
                                                <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                                                    isProgSelected ? 'bg-pink-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                    {prog.letter}
                                                </span>
                                                <div className="min-w-0 flex-1">
                                                    <div className={`text-[11px] leading-tight truncate ${isProgSelected ? 'font-black' : 'font-bold'}`}>
                                                        {(prog.baseName || '').replace(/^[A-J]\.\s*/, '')}
                                                    </div>
                                                    <div className="flex items-center gap-1 flex-wrap mt-0.5">
                                                        <span className="text-[10px] text-[#EE4D2D] font-extrabold">
                                                            เริ่ม ฿{(progDiscount ? progDiscount.discountedPrice : Number(startPrice)).toLocaleString()}
                                                        </span>
                                                        {progDiscount && (
                                                            <span className="bg-[#EE4D2D]/10 text-[#EE4D2D] border border-[#EE4D2D]/30 text-[8px] font-black px-1 py-0.2 rounded">
                                                                {progDiscount.tagLabel}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* รายละเอียดขั้นตอนของโปรแกรมที่เลือก */}
                                {currentProgram.itemsDesc && (
                                    <div className="mb-4 bg-slate-50/90 p-3 rounded-2xl border border-slate-200/80">
                                        <div className="text-[11px] font-black text-slate-700 mb-1 flex items-center gap-1.5">
                                            <Sparkles size={12} className="text-pink-500" /> 
                                            ขั้นตอนการดูแล: {currentProgram.baseName}
                                        </div>
                                        <div className="text-[11px] text-slate-600 whitespace-pre-line leading-relaxed font-medium">
                                            {currentProgram.itemsDesc}
                                        </div>
                                    </div>
                                )}

                                {/* ขั้นตอนที่ 2: เลือกจำนวนครั้ง */}
                                <div className="flex items-center justify-between mb-2.5">
                                    <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                                        <Sparkles size={15} className="text-pink-500 fill-pink-500" />
                                        2. เลือกจำนวนครั้ง ({currentProgramTiers.length} แพ็กเกจ):
                                    </div>
                                    <span className="text-[10px] text-teal-700 font-bold bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                                        แตะเลือกแพ็กเกจ
                                    </span>
                                </div>

                                <div className="space-y-2 mb-4">
                                    {currentProgramTiers.map((tier, tIdx) => {
                                        const isTierSelected = selectedProgramTierIndex === tIdx;
                                        return (
                                            <div
                                                key={tier.code || tIdx}
                                                onClick={() => setSelectedProgramTierIndex(tIdx)}
                                                className={`relative p-3 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                                                    isTierSelected 
                                                        ? 'border-pink-500 bg-gradient-to-r from-pink-50/80 to-rose-50/50 shadow-sm ring-1 ring-pink-500/20' 
                                                        : 'border-slate-200 bg-white hover:border-pink-200 hover:bg-slate-50/50'
                                                }`}
                                            >
                                                {tier.badge && (
                                                    <div className="absolute -top-2.5 right-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                                                        <Sparkles size={9} /> {tier.badge}
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-2.5">
                                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                                        isTierSelected ? 'border-pink-600 bg-pink-600 text-white' : 'border-slate-300 bg-white'
                                                    }`}>
                                                        {isTierSelected && <Check size={12} strokeWidth={3} />}
                                                    </div>
                                                    <div>
                                                        <div className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
                                                            {tier.sessions} ครั้ง
                                                            <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-1.5 py-0.2 rounded border border-teal-200/60">
                                                                {(currentProgram.baseName || '').replace(/^[A-J]\.\s*/, '')}
                                                            </span>
                                                        </div>
                                                        <div className="text-[10px] text-slate-500 font-medium">
                                                            อายุคอร์ส {tier.validity}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    {(() => {
                                                        const tierDiscount = getBestCouponForItem(
                                                            { ...selectedProduct, type: 'course', price: Number(tier.price || 0) },
                                                            MOCK_COUPONS
                                                        );
                                                        if (tierDiscount) {
                                                            return (
                                                                <div className="flex flex-col items-end">
                                                                    <span className="text-[10px] text-slate-400 font-bold">จ่ายเพียง</span>
                                                                    <div className="flex items-baseline gap-1 justify-end flex-wrap">
                                                                        <span className="text-base font-black text-[#EE4D2D]">
                                                                            ฿{tierDiscount.discountedPrice.toLocaleString()}
                                                                        </span>
                                                                        <span className="text-[10px] text-gray-400 line-through">
                                                                            ฿{Number(tier.price || 0).toLocaleString()}
                                                                        </span>
                                                                    </div>
                                                                    <span className="mt-0.5 inline-flex items-center gap-0.5 bg-[#EE4D2D]/10 text-[#EE4D2D] border border-[#EE4D2D]/30 text-[9px] font-black px-1.5 py-0.5 rounded shadow-2xs">
                                                                        <Ticket size={9} className="stroke-[2.5]" /> โค้ดลด {tierDiscount.tagLabel}
                                                                    </span>
                                                                </div>
                                                            );
                                                        }
                                                        return (
                                                            <>
                                                                <span className="text-[10px] text-slate-400 font-bold block">จ่ายเพียง</span>
                                                                <span className="text-base font-black text-pink-600">
                                                                    ฿{Number(tier.price || 0).toLocaleString()}
                                                                </span>
                                                                {Number(tier.originalPrice) > Number(tier.price) && (
                                                                    <span className="text-[10px] text-gray-400 line-through block">
                                                                        ฿{Number(tier.originalPrice).toLocaleString()}
                                                                    </span>
                                                                )}
                                                            </>
                                                        );
                                                    })()}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* 🌟 2. ตัวเลือกแพ็กเกจโปรโมชั่นทั่วไป (General Promo Options) 🌟 */}
                        {!hasPrograms && hasPromoOptions && (
                            <div className="mb-6">
                                <div className="flex items-center justify-between mb-2.5">
                                    <div className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                                        <Sparkles size={15} className="text-pink-500 fill-pink-500" />
                                        เลือกโปรโมชั่น ({promoOptions.length} แพ็กเกจ):
                                    </div>
                                    <span className="text-[10px] text-pink-600 font-bold bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-100">
                                        แตะเลือกโปรที่ต้องการ
                                    </span>
                                </div>

                                <div className="space-y-2.5">
                                    {promoOptions.map((opt, oIdx) => {
                                        const isSelected = selectedPromoIndex === oIdx;
                                        return (
                                            <div 
                                                key={opt.id || oIdx}
                                                onClick={() => setSelectedPromoIndex(oIdx)}
                                                className={`relative p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
                                                    isSelected 
                                                        ? 'border-pink-500 bg-gradient-to-br from-pink-50/70 via-white to-rose-50/40 shadow-sm ring-2 ring-pink-500/20' 
                                                        : 'border-slate-200 bg-white hover:border-pink-200 hover:bg-slate-50/50'
                                                }`}
                                            >
                                                {opt.badge && (
                                                    <div className="absolute -top-2.5 right-3 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                                                        <Sparkles size={9} /> {opt.badge}
                                                    </div>
                                                )}

                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                                        <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                                            isSelected ? 'border-pink-600 bg-pink-600 text-white' : 'border-slate-300 bg-white'
                                                        }`}>
                                                            {isSelected && <Check size={12} strokeWidth={3} />}
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <div className="font-extrabold text-slate-800 text-sm leading-tight mb-1">
                                                                {opt.name || `โปรที่ ${oIdx + 1}`}
                                                            </div>
                                                            {opt.sessions && (
                                                                <div className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md inline-block mb-1">
                                                                    ✨ จำนวน {opt.sessions} ครั้ง
                                                                </div>
                                                            )}
                                                            {opt.items && (
                                                                <div className="text-[11px] text-slate-500 mt-1 line-clamp-3 leading-relaxed whitespace-pre-line bg-slate-50/70 p-2 rounded-xl border border-slate-100">
                                                                    {opt.items}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="text-right shrink-0">
                                                        {(() => {
                                                            const optDiscount = getBestCouponForItem(
                                                                { ...selectedProduct, type: 'course', name: opt.name || courseDisplayName, price: Number(opt.price || 0) },
                                                                MOCK_COUPONS
                                                            );
                                                            if (optDiscount) {
                                                                return (
                                                                    <div className="flex flex-col items-end">
                                                                        <span className="text-[10px] text-slate-400 font-bold">จ่ายเพียง</span>
                                                                        <div className="flex items-baseline gap-1 justify-end flex-wrap">
                                                                            <span className="text-base font-black text-[#EE4D2D]">
                                                                                ฿{optDiscount.discountedPrice.toLocaleString()}
                                                                            </span>
                                                                            <span className="text-[10px] text-gray-400 line-through">
                                                                                ฿{Number(opt.price || 0).toLocaleString()}
                                                                            </span>
                                                                        </div>
                                                                        <span className="mt-1 inline-flex items-center gap-0.5 bg-[#EE4D2D]/10 text-[#EE4D2D] border border-[#EE4D2D]/30 text-[9px] font-black px-1.5 py-0.5 rounded shadow-2xs">
                                                                            <Ticket size={9} className="stroke-[2.5]" /> โค้ดลด {optDiscount.tagLabel}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            }
                                                            return (
                                                                <>
                                                                    <span className="text-[10px] text-slate-400 font-bold block">จ่ายเพียง</span>
                                                                    <span className="text-base font-black text-pink-600">
                                                                        ฿{Number(opt.price || 0).toLocaleString()}
                                                                    </span>
                                                                </>
                                                            );
                                                        })()}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-3 mb-4">
                            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex flex-col">
                                <span className="text-[11px] font-bold text-gray-500 mb-1">
                                    {hasPrograms || hasPromoOptions ? 'ราคาแพ็กเกจที่เลือก' : 'ราคาขาย'}
                                </span>
                                {(() => {
                                    const activeCourseDiscount = getBestCouponForItem(
                                        { ...selectedProduct, type: 'course', price: activePrice },
                                        MOCK_COUPONS
                                    );
                                    if (activeCourseDiscount) {
                                        return (
                                            <div className="flex flex-col items-start gap-1">
                                                <div className="flex items-baseline gap-1.5 flex-wrap">
                                                    <span className="text-xl font-black text-[#EE4D2D]">
                                                        ฿{activeCourseDiscount.discountedPrice.toLocaleString()}
                                                    </span>
                                                    <span className="text-xs text-gray-400 line-through">
                                                        ฿{activePrice.toLocaleString()}
                                                    </span>
                                                </div>
                                                <span className="inline-flex items-center gap-0.5 bg-[#EE4D2D]/10 text-[#EE4D2D] border border-[#EE4D2D]/30 text-[9px] font-black px-1.5 py-0.5 rounded">
                                                    <Ticket size={9} className="stroke-[2.5]" /> โค้ดลด {activeCourseDiscount.tagLabel} ({activeCourseDiscount.code})
                                                </span>
                                            </div>
                                        );
                                    }
                                    return <span className="text-xl font-black text-[#1d273a]">฿{activePrice.toLocaleString()}</span>;
                                })()}
                            </div>
                            <div className="bg-teal-50 rounded-xl p-3 border border-teal-100 flex flex-col">
                                <span className="text-[11px] font-bold text-teal-700 mb-1">จำนวนครั้งที่ได้</span>
                                <span className="text-xl font-black text-teal-800">{activeSessions} ครั้ง</span>
                            </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 mb-6">
                            <div className="bg-pink-50 text-pink-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center">
                                หมวดหมู่: {selectedProduct.itemCategory || 'บริการคลินิก'}
                            </div>
                            {hasValidity && (
                                <div className="bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center">
                                    <Hourglass size={14} className="mr-1.5" /> อายุ {validityText}
                                </div>
                            )}
                            {selectedProduct.isVip && (
                                <div className="bg-purple-50 text-purple-600 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center">
                                    <CreditCard size={14} className="mr-1.5" /> แถม VIP Card
                                </div>
                            )}
                        </div>
                        
                        {(selectedProduct.desc || selectedProduct.receivedItems) && (
                            <div className="mb-6">
                                <h3 className="text-sm font-bold text-gray-700 mb-2">รายการที่ได้รับในคอร์ส:</h3>
                                <div className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100 flex flex-col gap-4">
                                    {selectedProduct.desc && (
                                        <div>
                                            <div className="font-bold text-gray-700 mb-1">รายละเอียด / สินค้าที่ได้รับ:</div>
                                            <div className="whitespace-pre-line pl-2">{selectedProduct.desc.replace(/\\n/g, '\n')}</div>
                                        </div>
                                    )}
                                    {selectedProduct.receivedItems && (
                                        <div>
                                            <div className="font-bold text-gray-700 mb-1">คอร์สย่อย/เสริม:</div>
                                            <div className="whitespace-pre-line pl-2">{selectedProduct.receivedItems.replace(/\\n/g, '\n')}</div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* 🌟 บริการเสริมพิเศษ / ลงเครื่องรายครั้ง (Add-on Treatments Upsell) 🌟 */}
                        <div className="mb-6">
                            <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 p-3.5 rounded-2xl border border-pink-200/80 mb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 text-white flex items-center justify-center shadow-sm shrink-0">
                                            <Sparkles size={15} />
                                        </span>
                                        <div>
                                            <h3 className="text-xs font-black text-slate-800 leading-tight">
                                                บริการเสริมพิเศษ / ลงเครื่องรายครั้ง
                                            </h3>
                                            <p className="text-[10px] text-slate-500 font-medium">
                                                เริ่มต้น 100.-/ครั้ง • ปรับจำนวนครั้งตามคอร์ส ({activeSessions} ครั้ง) หรือปรับเพิ่ม/ลดได้
                                            </p>
                                        </div>
                                    </div>
                                    {selectedAddonList.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedAddonQuantities({})}
                                            className="text-[10px] text-pink-600 font-bold hover:underline bg-white px-2 py-0.5 rounded-lg border border-pink-200 shadow-2xs shrink-0"
                                        >
                                            ล้างทั้งหมด
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* รายการเครื่อง 12 รายการแบบ Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {MACHINE_TREATMENT_ADDONS.map((addon) => {
                                    const qty = selectedAddonQuantities[addon.id] || 0;
                                    const isChecked = qty > 0;
                                    const itemTotal = Number(addon.price) * (qty || 1);

                                    return (
                                        <div
                                            key={addon.id}
                                            onClick={() => toggleAddon(addon)}
                                            className={`p-3 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between relative select-none ${
                                                isChecked
                                                    ? 'border-pink-500 bg-gradient-to-br from-pink-50/80 via-white to-rose-50/50 shadow-xs ring-1 ring-pink-500/20'
                                                    : 'border-slate-200/90 bg-white hover:border-pink-200 hover:bg-slate-50/50'
                                            }`}
                                        >
                                            <div className="flex items-start gap-2.5">
                                                <div className={`mt-2 w-5 h-5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                                                    isChecked ? 'border-pink-600 bg-pink-600 text-white' : 'border-slate-300 bg-white'
                                                }`}>
                                                    {isChecked && <Check size={12} strokeWidth={3} />}
                                                </div>

                                                {/* 🌟 รูปภาพเล็กประจำบริการลงเครื่อง 🌟 */}
                                                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 relative flex items-center justify-center shadow-2xs">
                                                    {addon.image ? (
                                                        <img 
                                                            src={addon.image} 
                                                            alt={addon.name} 
                                                            className="w-full h-full object-cover" 
                                                            onError={(e) => { 
                                                                e.target.style.display = 'none'; 
                                                                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex'; 
                                                            }}
                                                        />
                                                    ) : null}
                                                    <div className={`w-full h-full flex items-center justify-center text-pink-400 bg-pink-50/50 ${addon.image ? 'hidden' : 'flex'}`}>
                                                        <Sparkles size={16} />
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-1 mb-0.5">
                                                        <span className="text-xs font-extrabold text-slate-800 truncate">
                                                            {addon.name}
                                                        </span>
                                                        <div className="text-right shrink-0">
                                                            <span className="text-xs font-black text-pink-600 block">
                                                                +฿{(isChecked ? itemTotal : addon.price).toLocaleString()}
                                                            </span>
                                                            {isChecked && (
                                                                <span className="text-[9px] text-slate-400 font-bold block">
                                                                    (฿{addon.price} x {qty} ครั้ง)
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p className="text-[10px] text-slate-500 line-clamp-1 leading-snug">
                                                        {addon.desc}
                                                    </p>
                                                    <div className="flex items-center gap-1.5 mt-1">
                                                        <span className="text-[9px] font-bold text-slate-400">
                                                            ฿{addon.price} / ครั้ง
                                                        </span>
                                                        {addon.tag && (
                                                            <span className="text-[9px] font-black text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                                                {addon.tag}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Stepper ปรับจำนวนครั้ง (แสดงเมื่อเลือก) */}
                                            {isChecked && (
                                                <div 
                                                    className="mt-2.5 pt-2 border-t border-pink-100 flex items-center justify-between"
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <span className="text-[10px] font-bold text-pink-700 flex items-center gap-1">
                                                        <Sparkles size={11} /> จำนวนครั้ง:
                                                    </span>
                                                    <div className="flex items-center gap-1.5 bg-white rounded-lg border border-pink-200 p-0.5 shadow-2xs">
                                                        <button
                                                            type="button"
                                                            onClick={() => updateAddonQty(addon.id, -1)}
                                                            className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:bg-pink-100 hover:text-pink-600 transition-colors active:scale-90"
                                                            title="ลดจำนวนครั้ง"
                                                        >
                                                            <Minus size={11} strokeWidth={3} />
                                                        </button>
                                                        <span className="text-xs font-black text-pink-700 w-6 text-center">
                                                            {qty}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => updateAddonQty(addon.id, 1)}
                                                            className="w-5 h-5 rounded flex items-center justify-center text-slate-500 hover:bg-pink-100 hover:text-pink-600 transition-colors active:scale-90"
                                                            title="เพิ่มจำนวนครั้ง (เกิน 1 ครั้ง)"
                                                        >
                                                            <Plus size={11} strokeWidth={3} />
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {selectedAddonList.length > 0 && (
                                <div className="mt-2.5 p-2.5 rounded-xl bg-pink-50/90 border border-pink-200 flex items-center justify-between text-xs animate-in fade-in duration-150">
                                    <span className="font-bold text-pink-800 flex items-center gap-1.5">
                                        <Sparkles size={13} className="text-pink-600" />
                                        เลือกบริการเสริม {selectedAddonList.length} รายการ (รวม {totalAddonSessions} ครั้ง)
                                    </span>
                                    <span className="font-black text-pink-600">
                                        +฿{totalAddonPrice.toLocaleString()}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md p-4 border-t border-gray-100 rounded-b-[32px] flex gap-2.5 z-30">
                        <button 
                            onClick={() => { 
                                if (handleModalAddToCart(currentPromo, selectedAddonList)) {
                                    setSelectedProduct(null); 
                                }
                            }} 
                            className="flex-1 py-3.5 bg-pink-50 text-pink-600 border border-pink-200 rounded-2xl font-bold text-xs sm:text-sm hover:bg-pink-100 transition-colors flex items-center justify-center gap-1.5 active:scale-95"
                        >
                            <ShoppingCart size={16} /> เพิ่มลงตะกร้า {selectedAddonList.length > 0 && `(+${selectedAddonList.length})`}
                        </button>
                        <button 
                            onClick={() => {
                                if (handleModalBuyNow) {
                                    handleModalBuyNow(currentPromo, selectedAddonList);
                                } else if (handleModalAddToCart(currentPromo, selectedAddonList)) {
                                    setSelectedProduct(null);
                                }
                            }}
                            className="flex-[1.2] py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl font-black text-xs sm:text-sm hover:from-pink-600 hover:to-rose-600 transition-all shadow-lg shadow-pink-500/25 flex items-center justify-center gap-1.5 active:scale-95"
                        >
                            ซื้อทันที • ฿{finalPrice.toLocaleString()}
                        </button>
                    </div>
                </div>
                {renderShareSheet()}
            </div>
        );
    }

    const productDisplayName = String(selectedProduct.name || selectedProduct["ชื่อสินค้า"] || selectedProduct["ชื่อคอส"] || selectedProduct.col_2 || selectedProduct.col_4 || '');

    return (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-md z-[100] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6 animate-in fade-in duration-200">
           <div className="bg-gray-50 w-full sm:max-w-md max-h-[90vh] overflow-y-auto rounded-t-[32px] sm:rounded-[32px] shadow-2xl relative flex flex-col">
               <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
                   <button
                       type="button"
                       onClick={handleShareProduct}
                       className={`h-8 px-2.5 backdrop-blur rounded-full flex items-center justify-center gap-1 text-[11px] font-bold transition-all shadow-sm active:scale-95 ${shareCopied ? 'bg-emerald-500 text-white' : 'bg-white/85 text-teal-700 hover:bg-white border border-teal-100'}`}
                       title="แชร์ลิงก์สินค้านี้"
                   >
                       {shareCopied ? <><Check size={13} strokeWidth={3} /> <span>คัดลอกลิงก์แล้ว</span></> : <><Share2 size={13} /> <span>แชร์</span></>}
                   </button>
                   <button onClick={() => setSelectedProduct(null)} className="w-8 h-8 bg-white/80 backdrop-blur rounded-full flex items-center justify-center text-gray-600 hover:bg-white transition-colors shadow-sm"><X size={18} /></button>
               </div>
               
               <div className="w-full aspect-square bg-white relative shrink-0">
                   {selectedProduct.images && selectedProduct.images.length > 1 ? (
                       <>
                           <div 
                               className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar w-full h-full"
                               onScroll={(e) => {
                                   if (e.target.clientWidth > 0) {
                                       setActiveImageIndex(Math.round(e.target.scrollLeft / e.target.clientWidth));
                                   }
                               }}
                           >
                               {selectedProduct.images.map((img, idx) => (
                                   <div key={idx} className="w-full h-full flex-shrink-0 snap-center relative">
                                       <ProductImage src={img} alt={`${productDisplayName} - ${idx+1}`} fallbackIcon={selectedProduct.type === 'course' ? HeartPulse : ShoppingBag} />
                                   </div>
                               ))}
                           </div>
                           <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-1.5 z-10 pointer-events-none">
                               {selectedProduct.images.map((_, idx) => (
                                   <div 
                                       key={idx} 
                                       className={`h-1.5 rounded-full transition-all shadow-sm ${idx === activeImageIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/60'}`}
                                   />
                               ))}
                           </div>
                       </>
                   ) : (
                       <ProductImage src={selectedProduct.image} alt={productDisplayName} fallbackIcon={selectedProduct.type === 'course' ? HeartPulse : ShoppingBag} />
                   )}
               </div>

               <div className="p-5 flex-1 bg-white rounded-t-[32px] -mt-6 relative z-10 shadow-[0_-8px_20px_rgba(0,0,0,0.05)]">
                   <div className="flex items-center gap-2 mb-2 flex-wrap">
                       {selectedProduct.brand && (
                           <span className={`text-[10px] font-black px-2 py-1 rounded border inline-block ${selectedProduct.brand.color}`}>
                               {selectedProduct.brand.name}
                           </span>
                       )}
                   </div>
                   <h2 className="text-xl font-black text-gray-900 mb-2 leading-tight">{productDisplayName}</h2>
                   {/* 🌟 ช่วงราคาสมาชิกของเซต — คำนวณจากราคาสมาชิกแต่ละชิ้นในเซต */}
                   {(() => {
                     const hasSelectedVar = Boolean(selectedVariation);
                     const varOrigPrice = hasSelectedVar
                       ? parseFloat(selectedVariation.regular_price || selectedVariation.originalPrice || selectedVariation.price || 0)
                       : 0;
                     const varMemberPrice = hasSelectedVar ? Number(selectedVariation.memberPrice || 0) : 0;
                     if (hasSelectedVar) {
                       if (varMemberPrice > 0 && varMemberPrice < varOrigPrice) {
                         return (
                           <div className="inline-flex items-center gap-1.5 mb-1.5 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                             <span className="text-[9px] font-black text-emerald-600 uppercase tracking-wide">ราคาสมาชิก</span>
                             <span className="text-[13px] font-black text-emerald-700">
                               ฿{varMemberPrice.toLocaleString()}
                             </span>
                           </div>
                         );
                       }
                       return null;
                     }
                     const members = subItems.map(s => Number(s.memberPrice) || 0).filter(v => v > 0);
                     const showMemberRange = ['grouped', 'bundle', 'woosb'].includes(selectedProduct.wooType) && members.length > 0;
                     const showMemberSingle = !['grouped', 'bundle', 'woosb'].includes(selectedProduct.wooType) && Number(selectedProduct.memberPrice) > 0;
                     if (!showMemberRange && !showMemberSingle) return null;
                     return (
                       <div className="inline-flex items-center gap-1.5 mb-1.5 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                         <span className="text-[9px] font-black text-emerald-600 uppercase tracking-wide">ราคาสมาชิก</span>
                         <span className="text-[13px] font-black text-emerald-700">
                           {showMemberRange
                             ? `฿${Math.min(...members).toLocaleString()} - ฿${Math.max(...members).toLocaleString()}`
                             : `฿${Number(selectedProduct.memberPrice).toLocaleString()}`}
                         </span>
                       </div>
                     );
                   })()}
                   {(() => {
                       const effectiveHeroProduct = (() => {
                           if (!selectedVariation) return selectedProduct;
                           const vOrig = parseFloat(selectedVariation.regular_price || selectedVariation.originalPrice || selectedVariation.price || 0);
                           const vPrice = parseFloat(selectedVariation.price || 0);
                           const vMember = Number(selectedVariation.memberPrice || 0);
                           const isMember = Boolean(selectedProduct.isUsingMemberPrice) && vMember > 0 && vMember < vOrig;
                           const finalP = isMember ? vMember : vPrice;
                           return {
                               ...selectedProduct,
                               price: finalP,
                               originalPrice: vOrig > finalP ? vOrig : finalP,
                               isUsingMemberPrice: isMember,
                               priceRange: null,
                           };
                       })();
                       const autoDiscount = getBestCouponForItem(effectiveHeroProduct, MOCK_COUPONS);
                       if (effectiveHeroProduct.priceRange) {
                           return (
                               <div className="flex flex-col mb-4">
                                   <span className="text-2xl font-black text-[#EE4D2D]">{effectiveHeroProduct.priceRange}</span>
                                   {autoDiscount && (
                                       <div className="flex items-center gap-1.5 mt-1.5">
                                           <span className="bg-[#EE4D2D]/10 text-[#EE4D2D] text-[10px] font-black px-2 py-0.5 rounded border border-[#EE4D2D]/30 flex items-center gap-1">
                                               <Ticket size={12} className="stroke-[2.5]" /> โค้ดลด {autoDiscount.tagLabel} ({autoDiscount.code})
                                           </span>
                                       </div>
                                   )}
                               </div>
                           );
                       }
                       if (autoDiscount) {
                           return (
                               <div className="flex flex-col mb-4">
                                   <div className="flex items-end gap-2 flex-wrap">
                                       <span className="text-2xl sm:text-3xl font-black text-[#EE4D2D]">
                                           ฿{autoDiscount.discountedPrice.toLocaleString()}
                                       </span>
                                       <span className="text-sm text-gray-400 line-through mb-1">
                                           ฿{Math.max(Number(effectiveHeroProduct.originalPrice || 0), Number(autoDiscount.originalPrice || 0)).toLocaleString()}
                                       </span>
                                       <span className="bg-[#EE4D2D]/10 text-[#EE4D2D] text-[10px] font-black px-2 py-0.5 rounded border border-[#EE4D2D]/30 flex items-center gap-1 mb-1">
                                           <Ticket size={12} className="stroke-[2.5]" /> {autoDiscount.tagLabel}
                                       </span>
                                   </div>
                                   <div className="flex items-center gap-1.5 mt-1">
                                       <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100 flex items-center gap-1">
                                           <Sparkles size={11} className="text-rose-500 animate-pulse" />
                                           ใช้โค้ดลดอัตโนมัติ [{autoDiscount.code}] ลดเหลือ ฿{autoDiscount.discountedPrice.toLocaleString()}
                                       </span>
                                   </div>
                               </div>
                           );
                       }
                       return (
                           <div className="flex items-end gap-2 mb-4">
                               <span className="text-2xl font-black text-[#EE4D2D]">฿{Number(effectiveHeroProduct.price || 0).toLocaleString()}</span>
                               {!effectiveHeroProduct.priceRange && Number(effectiveHeroProduct.originalPrice || 0) > Number(effectiveHeroProduct.price || 0) && (
                                   <span className="text-sm text-gray-400 line-through mb-1">฿{Number(effectiveHeroProduct.originalPrice || 0).toLocaleString()}</span>
                               )}
                           </div>
                       );
                   })()}
                   
                   {/* 📋 สเปกสินค้า & เลขจดแจ้ง อย. (Shopee/Lazada Style) */}
                   {(selectedProduct.fdaNumber || selectedProduct['เลขจดแจ้ง'] || selectedProduct.brand || selectedProduct.netVolume || selectedProduct['ปริมาณสุทธิ'] || (Array.isArray(selectedProduct.skinTypes) && selectedProduct.skinTypes.length > 0)) && (
                       <div className="mb-4 bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-2">
                           <div className="flex items-center justify-between">
                               <h3 className="text-xs font-black text-slate-800">ข้อมูลจำเพาะสินค้า</h3>
                               {(selectedProduct.fdaNumber || selectedProduct['เลขจดแจ้ง']) && (
                                   <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                       ✓ เลข อย. {selectedProduct.fdaNumber || selectedProduct['เลขจดแจ้ง']}
                                   </span>
                               )}
                           </div>
                           <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                               {selectedProduct.brand && (
                                   <div><span className="text-slate-400">แบรนด์:</span> <span className="font-bold text-slate-700">{selectedProduct.brand}</span></div>
                               )}
                               {(selectedProduct.netVolume || selectedProduct['ปริมาณสุทธิ']) && (
                                   <div><span className="text-slate-400">ปริมาณสุทธิ:</span> <span className="font-bold text-slate-700">{selectedProduct.netVolume || selectedProduct['ปริมาณสุทธิ']}</span></div>
                               )}
                               {selectedProduct.shelfLife && (
                                   <div><span className="text-slate-400">อายุการเก็บ:</span> <span className="font-bold text-slate-700">{selectedProduct.shelfLife}</span></div>
                               )}
                               {Array.isArray(selectedProduct.skinTypes) && selectedProduct.skinTypes.length > 0 && (
                                   <div className="col-span-2 flex flex-wrap gap-1 pt-0.5">
                                       {selectedProduct.skinTypes.map((st, idx) => (
                                           <span key={idx} className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold border border-indigo-100">
                                               {st}
                                           </span>
                                       ))}
                                   </div>
                               )}
                           </div>
                       </div>
                   )}

                   {selectedProduct.highlights && (
                       <div className="mb-4">
                           <h3 className="text-xs font-black text-slate-700 mb-1.5">✨ จุดเด่นสินค้า</h3>
                           <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-amber-50/60 p-3 rounded-xl border border-amber-100">{selectedProduct.highlights}</p>
                       </div>
                   )}

                   {selectedProduct.desc && (
                       <div className="mb-4">
                           <h3 className="text-xs font-black text-slate-700 mb-1.5">รายละเอียดสินค้า</h3>
                           <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded-xl border border-gray-100">{selectedProduct.desc}</p>
                       </div>
                   )}

                   {selectedProduct.ingredients && (
                       <div className="mb-4">
                           <h3 className="text-xs font-black text-slate-700 mb-1.5">🌿 ส่วนประกอบสำคัญ</h3>
                           <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">{selectedProduct.ingredients}</p>
                       </div>
                   )}

                   {selectedProduct.howToUse && (
                       <div className="mb-4">
                           <h3 className="text-xs font-black text-slate-700 mb-1.5">💧 วิธีใช้</h3>
                           <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line bg-sky-50/40 p-3 rounded-xl border border-sky-100">{selectedProduct.howToUse}</p>
                       </div>
                   )}

                   {selectedProduct.warnings && (
                       <div className="mb-5">
                           <h3 className="text-[11px] font-bold text-slate-500 mb-1">ข้อควรระวัง</h3>
                           <p className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 p-2.5 rounded-xl border border-slate-100">{selectedProduct.warnings}</p>
                       </div>
                   )}

                   {/* Variations / Sub-items (รองรับทั้ง WooCommerce และ Native Firestore variants) */}
                   {(selectedProduct.wooType === 'variable' || (Array.isArray(selectedProduct.variants) && selectedProduct.variants.length > 0)) && (
                       <div className="mb-6">
                           <h3 className="text-xs font-bold text-gray-500 mb-2">เลือกตัวเลือก ({subItems.length || '...'})</h3>
                           {isLoadingSubItems && subItems.length === 0 ? (
                               <div className="flex items-center text-[10px] text-gray-500"><Loader2 size={14} className="animate-spin mr-2"/> กำลังโหลดตัวเลือก...</div>
                           ) : (
                               <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                   {subItems.map((variation, idx) => {
                                       const isSelected = selectedVariation?.id === variation.id;
                                       const attrs = (variation.attributes || []).map(a => a.option).join(', ') || variation.name || `ตัวเลือก ${idx + 1}`;
                                       const thumb = variation.image?.src || selectedProduct.image || '';
                                       const vPrice = parseFloat(variation.price || 0);
                                       const vMember = Number(variation.memberPrice || 0);
                                       return (
                                           <button 
                                               key={variation.id || idx}
                                               type="button"
                                               onClick={() => setSelectedVariation(variation)}
                                               className={`flex items-center gap-2.5 p-2 rounded-2xl text-left border transition-all active:scale-[0.98] ${isSelected ? 'bg-blue-50/90 border-blue-500 ring-1 ring-blue-400/40 shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300'}`}
                                           >
                                               <div className="w-11 h-11 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200/70">
                                                   {thumb ? (
                                                       <img src={thumb} alt={attrs} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                                                   ) : (
                                                       <div className="w-full h-full flex items-center justify-center text-base">🧴</div>
                                                   )}
                                               </div>
                                               <div className="min-w-0 flex-1">
                                                   <p className={`text-[11px] font-black line-clamp-1 ${isSelected ? 'text-blue-800' : 'text-slate-800'}`}>
                                                       {attrs}
                                                   </p>
                                                   <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                                       <span className="text-[11px] font-black text-[#EE4D2D]">
                                                           ฿{vPrice.toLocaleString()}
                                                       </span>
                                                       {vMember > 0 && vMember < vPrice && (
                                                           <span className="text-[10px] font-bold text-emerald-600">
                                                               สมาชิก ฿{vMember.toLocaleString()}
                                                           </span>
                                                       )}
                                                   </div>
                                               </div>
                                               {isSelected && (
                                                   <span className="w-5 h-5 rounded-full bg-blue-500 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                                                       ✓
                                                   </span>
                                               )}
                                           </button>
                                       );
                                   })}
                               </div>
                           )}
                       </div>
                   )}

                   {(['grouped', 'bundle', 'woosb'].includes(selectedProduct.wooType) || (Array.isArray(selectedProduct.bundleItems) && selectedProduct.bundleItems.length > 0)) && (() => {
                       const totalSelectedQty = subItems.reduce((sum, s) => sum + (groupedSelections[s.id] || 0), 0);
                       const totalNormalSetPrice = subItems.reduce((sum, s) => sum + (parseFloat(s.price || 0) * (groupedSelections[s.id] || 0)), 0);
                       const totalMemberSetPrice = subItems.reduce((sum, s) => {
                           const reg = parseFloat(s.price || 0);
                           const mem = Number(s.memberPrice) > 0 && Number(s.memberPrice) < reg ? Number(s.memberPrice) : reg;
                           return sum + (mem * (groupedSelections[s.id] || 0));
                       }, 0);
                       const selectAllInSet = () => {
                           const next = {};
                           subItems.forEach((it) => { next[it.id] = it.defaultQty || 1; });
                           setGroupedSelections(next);
                       };
                       return (
                       <div className="mb-6 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/50 rounded-2xl p-3 border border-rose-100">
                           <div className="flex items-center justify-between mb-2.5 gap-2">
                               <h3 className="text-xs font-black text-rose-800 flex items-center gap-1.5">
                                   <span>🎁 รายการในเซต ({subItems.length} ชิ้น)</span>
                               </h3>
                               {subItems.length > 0 && (
                                   <button
                                       type="button"
                                       onClick={selectAllInSet}
                                       className="text-[10px] font-black px-2.5 py-1 rounded-full bg-rose-500 text-white active:scale-95 shadow-2xs"
                                   >
                                       เลือกครบทั้งเซต
                                   </button>
                               )}
                           </div>
                           {isLoadingSubItems && subItems.length === 0 ? (
                               <div className="flex items-center text-[10px] text-gray-500 py-2"><Loader2 size={14} className="animate-spin mr-2"/> กำลังโหลดรายการในเซต...</div>
                           ) : (
                               <>
                                   <div className="space-y-2">
                                       {subItems.map((subItem, idx) => {
                                           const qty = groupedSelections[subItem.id] || 0;
                                           const isChecked = qty > 0;
                                           return (
                                           <div key={subItem.id || idx} className={`flex items-center justify-between p-2 rounded-xl border transition-all ${isChecked ? 'bg-white border-rose-200 shadow-2xs' : 'bg-slate-50/80 border-slate-200 opacity-60'}`}>
                                               <button
                                                   type="button"
                                                   onClick={() => setGroupedSelections(prev => ({ ...prev, [subItem.id]: isChecked ? 0 : (subItem.defaultQty || 1) }))}
                                                   className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mr-2 border transition-colors ${isChecked ? 'bg-rose-500 border-rose-500 text-white' : 'bg-white border-slate-300 text-transparent'}`}
                                                   title={isChecked ? 'แตะเพื่อตัดรายการนี้ออก' : 'แตะเพื่อเลือกรายการนี้'}
                                               >
                                                   ✓
                                               </button>
                                               <div
                                                   className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer"
                                                   onClick={() => setGroupedSelections(prev => ({ ...prev, [subItem.id]: isChecked ? 0 : (subItem.defaultQty || 1) }))}
                                               >
                                                   <div className="w-10 h-10 rounded-lg bg-slate-50 overflow-hidden shrink-0 border border-gray-100">
                                                       {subItem.images?.[0]?.src ? (
                                                           <img src={subItem.images[0].src} alt="" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
                                                       ) : (
                                                           <div className="w-full h-full flex items-center justify-center text-sm">🧴</div>
                                                       )}
                                                   </div>
                                                   <div className="min-w-0">
                                                       <p className={`text-[11px] font-bold line-clamp-1 ${isChecked ? 'text-gray-800' : 'text-gray-400 line-through'}`}>{subItem.name}</p>
                                                       <p className="text-[10px] text-[#EE4D2D] font-bold flex items-center gap-1.5 flex-wrap">
                                                           {isChecked ? (
                                                               <>
                                                                   ฿{parseFloat(subItem.price||0).toLocaleString()}
                                                                   {Number(subItem.memberPrice) > 0 && Number(subItem.memberPrice) < parseFloat(subItem.price || 0) && (
                                                                       <span className="text-emerald-600">| สมาชิก ฿{Number(subItem.memberPrice).toLocaleString()}</span>
                                                                   )}
                                                               </>
                                                           ) : (
                                                               <span className="text-slate-400 font-semibold">ตัดออกแล้ว (แตะเพื่อเลือกกลับ)</span>
                                                           )}
                                                       </p>
                                                   </div>
                                               </div>
                                               <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg border border-gray-200 p-0.5 shrink-0 ml-2">
                                                   <button onClick={() => setGroupedSelections(prev => ({...prev, [subItem.id]: Math.max(0, (prev[subItem.id] || 0) - 1)}))} className="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-white rounded-md"><Minus size={12}/></button>
                                                   <span className="text-[11px] font-black w-4 text-center">{qty}</span>
                                                   <button onClick={() => setGroupedSelections(prev => ({...prev, [subItem.id]: (prev[subItem.id] || 0) + 1}))} className="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-white rounded-md"><Plus size={12}/></button>
                                               </div>
                                           </div>
                                           );
                                       })}
                                   </div>
                                   {totalSelectedQty > 0 && (
                                       <div className="mt-3 pt-2.5 border-t border-rose-100 flex items-center justify-between text-xs">
                                           <span className="font-bold text-slate-600">รวมที่เลือก ({totalSelectedQty} ชิ้น)</span>
                                           <div className="text-right">
                                               <span className="font-black text-[#EE4D2D] text-sm">฿{totalNormalSetPrice.toLocaleString()}</span>
                                               {totalMemberSetPrice > 0 && totalMemberSetPrice < totalNormalSetPrice && (
                                                   <span className="block text-[10px] font-black text-emerald-600">
                                                       ราคาสมาชิก ฿{totalMemberSetPrice.toLocaleString()} (ประหยัด ฿{(totalNormalSetPrice - totalMemberSetPrice).toLocaleString()})
                                                   </span>
                                               )}
                                           </div>
                                       </div>
                                   )}
                               </>
                           )}
                       </div>
                       );
                   })()}

                   {(() => {
                       const effectiveCtaProduct = (() => {
                           if (!selectedVariation) return selectedProduct;
                           const vOrig = parseFloat(selectedVariation.regular_price || selectedVariation.originalPrice || selectedVariation.price || 0);
                           const vPrice = parseFloat(selectedVariation.price || 0);
                           const vMember = Number(selectedVariation.memberPrice || 0);
                           const isMember = Boolean(selectedProduct.isUsingMemberPrice) && vMember > 0 && vMember < vOrig;
                           const finalP = isMember ? vMember : vPrice;
                           return {
                               ...selectedProduct,
                               price: finalP,
                               originalPrice: vOrig > finalP ? vOrig : finalP,
                               isUsingMemberPrice: isMember,
                           };
                       })();
                       const itemAutoDiscount = getBestCouponForItem(effectiveCtaProduct, MOCK_COUPONS);
                       const itemPriceNum = Number(effectiveCtaProduct.price || 0);
                       const hasFreeCodPromo =
                           effectiveCtaProduct.type === 'product' &&
                           itemPriceNum > 0 &&
                           (MOCK_COUPONS || []).some(
                               c =>
                                   c &&
                                   c.type === 'free_shipping_cod' &&
                                   c.isActive !== false &&
                                   !c.isUsed &&
                                   !c.isPersonal &&
                                   !c.isBatch &&
                                   itemPriceNum >= Number(c.minSpend || 0)
                           );
                       const isMemberDiscounted = Boolean(
                           effectiveCtaProduct.isUsingMemberPrice &&
                           Number(effectiveCtaProduct.originalPrice || 0) > itemPriceNum
                       );
                       const hasPromoCode = Boolean(itemAutoDiscount || hasFreeCodPromo);
                       const finalCtaPrice = itemAutoDiscount ? Number(itemAutoDiscount.discountedPrice || itemPriceNum) : itemPriceNum;
                       const memberSaveAmt = isMemberDiscounted ? Math.max(0, Number(effectiveCtaProduct.originalPrice || 0) - itemPriceNum) : 0;
                       const couponSaveAmt = itemAutoDiscount ? Math.max(0, itemPriceNum - finalCtaPrice) : 0;
                       const totalCtaSave = memberSaveAmt + couponSaveAmt;
                       return (
                           <div className="flex gap-2 mt-6">
                               {onChatAboutProduct && (
                                   <button
                                       type="button"
                                       onClick={() => onChatAboutProduct(selectedProduct)}
                                       className="px-3.5 py-3 bg-[#0f1b4c] hover:bg-[#16215a] text-amber-300 rounded-xl font-black text-xs transition-colors flex flex-col items-center justify-center shrink-0"
                                       title="แชทสอบถามสินค้านี้"
                                   >
                                       <MessageCircle size={16} />
                                       <span className="text-[9px] mt-0.5 leading-none">แชท</span>
                                   </button>
                               )}
                               <button onClick={() => { if(handleModalAddToCart()) setSelectedProduct(null); }} className="flex-1 py-3 bg-teal-50 text-teal-600 rounded-xl font-bold text-xs hover:bg-teal-100 transition-colors border border-teal-100 flex items-center justify-center"><ShoppingCart size={16} className="mr-1.5"/> เพิ่มลงตะกร้า</button>
                               <button onClick={handleModalBuyNow} className="flex-[1.25] py-2.5 px-2.5 bg-gradient-to-r from-[#FF6B2B] via-[#EE4D2D] to-[#E5391B] hover:from-[#FF5719] hover:to-[#D93215] text-white rounded-xl font-black text-xs transition-all shadow-md shadow-orange-500/25 active:scale-[0.98] flex flex-col items-center justify-center leading-tight">
                                   <div className="flex items-center justify-center gap-1">
                                       {hasPromoCode ? (
                                           <><Ticket size={13} className="shrink-0" /> <span>{isMemberDiscounted ? 'ซื้อใช้โค้ด (สมาชิก)' : 'ซื้อโดยใช้โค้ด'}</span></>
                                       ) : isMemberDiscounted ? (
                                           <><Sparkles size={13} className="shrink-0 text-yellow-200" /> <span>สั่งซื้อราคาสมาชิก</span></>
                                       ) : (
                                           <span>ซื้อเลย</span>
                                       )}
                                   </div>
                                   {finalCtaPrice > 0 && (
                                       <div className="flex items-center justify-center gap-1.5 mt-0.5 text-[10px] font-bold text-orange-100">
                                           <span className="text-white font-black">฿{finalCtaPrice.toLocaleString()}</span>
                                           {totalCtaSave > 0 && (
                                               <span className="bg-white/20 text-yellow-100 px-1.5 py-0.2 rounded-full text-[9px] font-black">
                                                   ประหยัด ฿{totalCtaSave.toLocaleString()}
                                               </span>
                                           )}
                                       </div>
                                   )}
                               </button>
                           </div>
                       );
                   })()}
               </div>
           </div>
           {renderShareSheet()}
        </div>
    );
}
