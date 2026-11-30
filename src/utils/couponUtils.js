/**
 * Utility functions for evaluating and auto-applying coupons across Shop, Cart, and Product Details.
 * Style: Shopee-like auto discount detection & display.
 */

// ตรวจสอบว่าคูปองตรงกับสินค้าหรือไม่ พร้อมคำนวณส่วนลดสำหรับ 1 ชิ้น
export function getCouponDiscountForItem(item, coupon) {
    if (!item || !coupon || coupon.isActive === false) return 0;
    const price = Number(item.price) || 0;
    if (price <= 0) return 0;

    const isCourse = item.type === 'course' || item.type === 'service' || item.type === 'single_course' || item.isCourse || item.sessions || item.category === 'ลงเครื่อง';

    // 1. ส่วนลดเปอร์เซ็นต์ทั้งบิล (percent) - ใช้ได้กับทุกสินค้าและคอร์ส
    if (coupon.type === 'percent') {
        const val = Number(coupon.value || 0);
        if (val <= 0) return 0;
        return Math.round((price * val) / 100);
    }

    // 2. ส่วนลดคอร์ส (course_percent หรือ course_fixed)
    if (coupon.type === 'course_percent' || coupon.type === 'course_fixed') {
        if (!isCourse) return 0; // ใช้ได้เฉพาะคอร์สบริการ

        const scope = coupon.scope || (coupon.targetCategory ? 'category' : (coupon.posItemName === 'ทุกคอร์ส' || !coupon.posItemName ? 'all_courses' : 'specific'));
        const isPercent = coupon.type === 'course_percent';
        const val = Number(coupon.value || coupon.coursePercent || 0);
        if (val <= 0) return 0;

        if (scope === 'all_courses') {
            return isPercent ? Math.round((price * val) / 100) : Math.min(price, val);
        }

        if (scope === 'category') {
            const targetCat = String(coupon.targetCategory || '').toLowerCase();
            const targetLabel = String(coupon.targetCategoryLabel || '').toLowerCase();
            const itemCat = String(item.category || item.itemCategory || item.targetCategory || '').toLowerCase();
            const itemName = String(item.name || '').toLowerCase();

            const isMatch = (targetCat && itemCat === targetCat) ||
                (targetCat && itemCat.includes(targetCat)) ||
                (targetLabel && (itemName.includes(targetLabel) || itemCat.includes(targetLabel))) ||
                (targetCat === 'facial' && (itemName.includes('นวดหน้า') || itemName.includes('ผิวหน้า') || /^\[?[a-j]\]?/i.test(itemName))) ||
                (targetCat === 'acne_clear' && itemName.includes('สิว')) ||
                (targetCat === 'machine' && (itemName.includes('เครื่อง') || itemName.includes('rf') || itemName.includes('ไครโอ'))) ||
                (targetCat === 'ipl' && itemName.includes('ipl'));

            if (isMatch) {
                return isPercent ? Math.round((price * val) / 100) : Math.min(price, val);
            }
            return 0;
        }

        if (scope === 'specific') {
            const targetName = String(coupon.posItemName || coupon.courseName || '').toLowerCase().trim();
            const itemName = String(item.name || '').toLowerCase().trim();
            if (targetName && (itemName.includes(targetName) || targetName.includes(itemName))) {
                return isPercent ? Math.round((price * val) / 100) : Math.min(price, val);
            }
            return 0;
        }
    }

    // 3. ส่วนลดบาทคงที่ (fixed)
    if (coupon.type === 'fixed') {
        const val = Number(coupon.value || 0);
        return Math.min(price, val);
    }

    return 0;
}

// หาคูปองที่คุ้มค่าที่สุดสำหรับสินค้านี้ (เพื่อแสดงราคาโค้ดลดอัตโนมัติบนการ์ดสินค้าเหมือน Shopee)
export function getBestCouponForItem(item, availableCoupons = []) {
    if (!item || !availableCoupons || availableCoupons.length === 0) return null;
    const price = Number(item.price) || 0;
    if (price <= 0) return null;

    let bestCoupon = null;
    let maxDiscount = 0;

    for (const c of availableCoupons) {
        if (!c || c.isActive === false || c.isUsed) continue;
        const discount = getCouponDiscountForItem(item, c);
        if (discount > maxDiscount) {
            maxDiscount = discount;
            bestCoupon = c;
        }
    }

    if (!bestCoupon || maxDiscount <= 0) return null;

    const discountedPrice = Math.max(0, price - maxDiscount);
    const originalPrice = item.originalPrice && Number(item.originalPrice) > price ? Number(item.originalPrice) : price;

    let tagLabel = '';
    if (bestCoupon.type === 'percent' || bestCoupon.type === 'course_percent') {
        const pct = bestCoupon.value || bestCoupon.coursePercent;
        tagLabel = `ลด ${pct}%`;
    } else {
        tagLabel = `ลด ฿${maxDiscount.toLocaleString()}`;
    }

    return {
        coupon: bestCoupon,
        code: bestCoupon.code,
        discountAmount: maxDiscount,
        discountedPrice: discountedPrice,
        originalPrice: originalPrice,
        tagLabel: tagLabel
    };
}

// คำนวณส่วนลดรวมของคูปองกับทั้งตะกร้า
export function calculateCouponDiscountForCart(cart = [], coupon) {
    if (!cart || cart.length === 0 || !coupon || coupon.isActive === false) return 0;
    const baseTotal = cart.reduce((s, item) => s + (Number(item.price || 0) * Number(item.qty || 1)), 0);
    if (baseTotal <= 0) return 0;

    if (coupon.type === 'percent') {
        return Math.round((baseTotal * Number(coupon.value || 0)) / 100);
    }

    if (coupon.type === 'course_percent' || coupon.type === 'course_fixed') {
        const scope = coupon.scope || (coupon.targetCategory ? 'category' : (coupon.posItemName === 'ทุกคอร์ส' || !coupon.posItemName ? 'all_courses' : 'specific'));
        const isPercent = coupon.type === 'course_percent';
        const val = Number(coupon.value || coupon.coursePercent || 0);

        if (scope === 'all_courses') {
            const courseItems = cart.filter(item => item.type === 'course' || item.type === 'service' || item.type === 'single_course' || item.isCourse || item.sessions || item.category === 'ลงเครื่อง');
            const eligibleTotal = courseItems.reduce((s, item) => s + (Number(item.price || 0) * Number(item.qty || 1)), 0);
            return isPercent ? Math.round((eligibleTotal * val) / 100) : Math.min(eligibleTotal, val);
        }

        if (scope === 'category') {
            const targetCat = String(coupon.targetCategory || '').toLowerCase();
            const targetLabel = String(coupon.targetCategoryLabel || '').toLowerCase();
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
            return isPercent ? Math.round((matchedTotal * val) / 100) : Math.min(matchedTotal, val);
        }

        if (scope === 'specific') {
            const targetName = String(coupon.posItemName || coupon.courseName || '').toLowerCase().trim();
            const matchedItem = cart.find(item => {
                const iName = String(item.name || '').toLowerCase().trim();
                return iName.includes(targetName) || targetName.includes(iName);
            });
            if (matchedItem) {
                const itemTotal = (Number(matchedItem.price) || 0) * (Number(matchedItem.qty) || 1);
                return isPercent ? Math.round((itemTotal * val) / 100) : Math.min(itemTotal, val);
            }
            return 0;
        }
    }

    if (coupon.type === 'fixed') {
        return Math.min(baseTotal, Number(coupon.value || 0));
    }

    return 0;
}

// เลือกคูปองที่ให้ส่วนลดสูงสุดสำหรับตะกร้าโดยอัตโนมัติ (เหมือน Shopee)
export function getBestCouponForCart(cart = [], availableCoupons = []) {
    if (!cart || cart.length === 0 || !availableCoupons || availableCoupons.length === 0) return null;

    let bestCoupon = null;
    let maxDiscount = 0;

    for (const c of availableCoupons) {
        if (!c || c.isActive === false || c.isUsed) continue;
        const discount = calculateCouponDiscountForCart(cart, c);
        if (discount > maxDiscount) {
            maxDiscount = discount;
            bestCoupon = c;
        }
    }

    if (!bestCoupon || maxDiscount <= 0) return null;
    return {
        bestCoupon,
        discountAmount: maxDiscount
    };
}

