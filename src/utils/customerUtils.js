import { getFuzzyKey, parseNumber, parseThaiDate } from './helpers';

export const buildCustomerData = (rawCustomer, cleanPhone, dbHistories, dbCourses, dbOrders = []) => {
  const custName = (getFuzzyKey(rawCustomer, ["ชื่อลูกค้า", "ชื่อ"]) || '').trim();
  const oldAmount = parseNumber(getFuzzyKey(rawCustomer, ["ยอดสะสม", "ยอดยกมา", "ยอดสะสมเดิม"]));

  const isCreditTx = (h) => {
    const type = String(getFuzzyKey(h, "ประเภท") || '');
    return !!h.transactionType || ['หักเครดิต', 'รับเครดิต', 'รับโอนเครดิต', 'เบิกใช้เครดิต'].includes(type);
  };

  const creditTransactions = dbHistories.filter(h => {
    if (!isCreditTx(h)) return false;
    const hStatus = String(getFuzzyKey(h, ["สถานะ", "col_7", "col_8", "col_9", "col_22"]) || '').trim();
    if (h.isCancelled || hStatus === 'ยกเลิก' || hStatus === 'คืนเงินแล้ว') return false;
    const hP = String(h.cleanPhone || getFuzzyKey(h, ["เบอร์โทร", "col_3", "phone"]) || '').replace(/\D/g, '');
    const cleanDigits = String(cleanPhone || '').replace(/\D/g, '');
    if (hP && cleanDigits && hP === cleanDigits) return true;
    if (!hP && (getFuzzyKey(h, ["ชื่อลูกค้า", "ชื่อ"]) || '').trim() === custName) return true;
    return false;
  }).sort((a, b) => String(b.timestamp || b.createdAt || '').localeCompare(String(a.timestamp || a.createdAt || '')));

  const cleanDigits = String(cleanPhone || '').replace(/\D/g, '');
  const custNameClean = custName.replace(/\s+/g, '').toLowerCase();

  const isUnpaidOrExcludedStatus = (statusStr) => {
    const s = String(statusStr || '').trim().toLowerCase();
    if (!s) return false;
    return (
      s.includes('ยกเลิก') ||
      s.includes('คืนเงิน') ||
      s.includes('รอชำระ') ||
      s.includes('รอตรวจสอบ') ||
      s.includes('รอดำเนินการ') ||
      s.includes('ยังไม่ชำระ') ||
      s.includes('ค้างชำระ') ||
      s.includes('ชำระที่สาขา') ||
      s.includes('จ่ายหน้าคลินิก') ||
      s === 'pending' ||
      s === 'unpaid'
    );
  };

  const isCartItemCourse = (it) => {
    if (!it) return true;
    if (
      it.type === 'course' ||
      it.type === 'single_course' ||
      it.isCourse === true ||
      it.isAddon === true ||
      Boolean(it.sessions) ||
      it.category === 'ลงเครื่อง' ||
      String(it.category || '').includes('คอร์ส') ||
      String(it.category || '').includes('คอส')
    ) {
      return true;
    }
    return /^c\.\s*/i.test(String(it.name || it.productName || it.title || '').trim());
  };

  // Build set of cancelled / refunded / unpaid (pay-at-clinic) order numbers
  const excludedOrderNos = new Set();
  (dbOrders || []).forEach(o => {
    const oSt = String(o.status || o['สถานะ'] || '').trim();
    if (o.isCancelled || o.isRefunded || isUnpaidOrExcludedStatus(oSt)) {
      if (o.orderNo) excludedOrderNos.add(String(o.orderNo).trim());
      if (o.id) excludedOrderNos.add(String(o.id).trim());
    }
  });

  // 1. Filter customer histories (exclude cancelled, refunded, credit-refund, and unpaid/pay-at-clinic records from accumulation)
  const customerHistory = dbHistories.filter(h => {
    if (h.transactionType || h.isCancelled || h.isRefunded || h.isRefund || h.isCreditRefund) return false;
    const hStatus = String(getFuzzyKey(h, ["สถานะ", "col_7", "col_8", "col_9", "col_22"]) || '').trim();
    if (isUnpaidOrExcludedStatus(hStatus)) return false;
    const hType = String(getFuzzyKey(h, ["ประเภท", "col_4"]) || '').trim();
    if (hType.includes('คืนเงิน') || hType === 'รับเครดิต' || hType === 'รับโอนเครดิต' || hType === 'หักเครดิต' || hType.includes('เติมเครดิต') || hType.includes('จ่ายเงินคืน')) return false;
    const hItem = String(getFuzzyKey(h, ["สินค้า", "รายการ", "col_18", "col_23"]) || '').trim();
    if (hItem.includes('คืนเงิน') || hItem.includes('เติมเครดิต')) return false;
    const hOrdNo = String(getFuzzyKey(h, ["หมายเลขคำสั่งซื้อ", "เลขที่คำสั่งซื้อ", "orderNo", "อ้างอิง"]) || '').trim();
    if (hOrdNo && excludedOrderNos.has(hOrdNo)) return false;
    
    const hP = String(h.cleanPhone || getFuzzyKey(h, ["เบอร์โทร", "col_3", "phone"]) || '').replace(/\D/g, '');
    const phoneMatch = cleanDigits && cleanDigits.length >= 9 && hP && (hP === cleanDigits || hP.endsWith(cleanDigits.slice(-9)));
    
    const hName = String(getFuzzyKey(h, ["ชื่อลูกค้า", "ชื่อ", "col_2"]) || '').replace(/\s+/g, '').toLowerCase();
    const nameMatch = custNameClean && hName && (hName === custNameClean || hName.includes(custNameClean) || custNameClean.includes(hName));
    
    return phoneMatch || nameMatch;
  });

  // 2. Attach order tracking information without losing individual transaction amounts
  const enrichedHistory = customerHistory.map(h => {
     const hRef = getFuzzyKey(h, ["หมายเลขคำสั่งซื้อ", "เลขที่คำสั่งซื้อ", "รหัสคำสั่งซื้อ", "หมายเลขเอกสาร", "เลขที่บิล", "Order", "Ref"]);
     if (hRef && dbOrders.length > 0) {
         const matchingOrder = dbOrders.find(o => String(o.orderNo) === String(hRef) || String(o.id) === String(hRef));
         if (matchingOrder) {
             const trackPhase = String(matchingOrder.trackingInfo?.phase || '').toLowerCase();
             const isDelivered = trackPhase === 'delivered' || 
                                 matchingOrder.fulfillment === 'delivered' ||
                                 String(matchingOrder.status || '').includes('จัดส่งแล้ว') ||
                                 String(matchingOrder.status || '').includes('จัดส่งสำเร็จ');
             
             const rawStatus = matchingOrder.status || h.status || getFuzzyKey(h, ["สถานะ", "col_22"]);
             const finalStatus = isDelivered ? 'จัดส่งสำเร็จ' : rawStatus;
             
             return {
                 ...h,
                 status: finalStatus,
                 "สถานะ": finalStatus,
                 "col_22": finalStatus,
                 isDelivered: isDelivered,
                 trackingNo: matchingOrder.trackingNo || h.trackingNo,
                 trackingInfo: matchingOrder.trackingInfo || h.trackingInfo,
                 fulfillment: isDelivered ? 'delivered' : (matchingOrder.fulfillment || h.fulfillment),
                 cartItems: matchingOrder.cartItems || h.cartItems,
                 shippingAddress: matchingOrder.shippingAddress || h.shippingAddress,
                 shippingDetails: matchingOrder.shippingDetails || h.shippingDetails,
                 shippingMethod: matchingOrder.shippingMethod || h.shippingMethod || null,
                 linemanInfo: matchingOrder.linemanInfo || h.linemanInfo || null,
                 storeDeliveryInfo: matchingOrder.storeDeliveryInfo || h.storeDeliveryInfo || null
             };
         }
     }
     return h;
  });

  // 3. Accumulation calculations strictly aligned with Admin Dashboard
  let historyEarned = 0;
  let historySpent = 0;
  let productEarned = 0;
  let courseEarned = 0;

  const isCourseNameText = (rawName) => {
      const nm = String(rawName || '').trim();
      if (!nm) return false;
      const ln = nm.toLowerCase();
      return (
          /^c\.\s*/i.test(nm) ||
          ln.includes('คอร์ส') || ln.includes('คอส') || ln.includes('ครั้ง') ||
          ln.includes('เคลียร์สิว') || ln.includes('กดสิว') || ln.includes('ทำหน้า') ||
          ln.includes('ทรีทเม้น') || ln.includes('ทรีตเมนต์') || ln.includes('จี้ไฝ') || ln.includes('ipl')
      );
  };

  enrichedHistory.forEach(h => {
      const type = String(getFuzzyKey(h, ["ประเภท", "col_4"]) || '').trim();
      const rawProdCol = String(getFuzzyKey(h, ["สินค้า", "col_18", "รายการสินค้า", "รายการเบิก"]) || '').trim();
      const name = rawProdCol || String(getFuzzyKey(h, ["รายการ", "ชื่อคอส", "คอสที่ซื้อ", "col_16", "col_23"]) || '').trim();
      let amt = parseNumber(getFuzzyKey(h, ["ยอดสินค้า", "ยอดจัดซื้อ", "ยอดเงิน", "ยอดเบิก", "ยอด", "col_19"]));
      if (amt <= 0 && (type.includes('ซื้อสินค้า') || type.includes('สะสมยอด') || type.includes('จัดซื้อ'))) {
          amt = parseNumber(getFuzzyKey(h, ["จำนวนเงินที่ชำระ", "ยอดโอน", "ยอดเงินสด", "col_28", "col_31"]));
      }
      const hSt = String(h.status || getFuzzyKey(h, ["สถานะ", "col_7", "col_8", "col_9", "col_22"]) || '').trim();

      if (isUnpaidOrExcludedStatus(hSt)) {
          h._isProduct = false;
          h._isCourse = false;
          h._isSpent = false;
          h._itemAmount = 0;
          return;
      }

      const isSpent = type.includes('จ่ายเงินคืน') || h.isRefund === true;
      const cart = Array.isArray(h.cartItems) ? h.cartItems : (Array.isArray(h.items) ? h.items : null);
      const isPureCoursePurchaseType =
          type.includes('ซื้อคอร์ส') || type.includes('ซื้อคอส') || type.includes('สั่งซื้อคอร์ส') ||
          type.includes('เปิดคอร์ส') || type.includes('อัพคอร์ส') || type.includes('อัปคอร์ส');
      const hasRealLegacyProduct =
          Boolean(rawProdCol) &&
          rawProdCol !== '-' &&
          rawProdCol !== '0' &&
          rawProdCol !== 'ไม่มี' &&
          !rawProdCol.toLowerCase().includes('_images/') &&
          !/\.(jpg|jpeg|png|webp)$/i.test(rawProdCol) &&
          !isCourseNameText(rawProdCol);

      let isCourse = false;
      let productAmt = amt;

      if (cart && cart.length > 0) {
          const prodItems = cart.filter(it => !isCartItemCourse(it));
          if (prodItems.length === 0) {
              isCourse = true;
              productAmt = 0;
          } else {
              isCourse = false;
              if (prodItems.length < cart.length) {
                  const prodSum = prodItems.reduce((s, it) => s + (Number(it.price || 0) * Number(it.qty || 1)), 0);
                  productAmt = Math.min(amt, Math.max(0, prodSum));
              }
          }
      } else if (isPureCoursePurchaseType || h.isCourse === true) {
          isCourse = true;
      } else if (hasRealLegacyProduct) {
          // 🌟 ระบบเก่า: มีรายการสินค้าเบิก/ซื้อจริงใน col_18 ให้นับเป็นยอดสะสมสินค้า
          isCourse = false;
      } else {
          isCourse =
              type.includes('คอร์ส') || type.includes('คอส') || type.includes('บริการ') ||
              type.includes('รับบริการ') || type.includes('จี้ไฝ') || isCourseNameText(name);
      }

      const isLegacy = !h.courseId;
      const isProduct = productAmt > 0 && !isSpent && !isCourse && (isLegacy || hasRealLegacyProduct || type.includes('สินค้า') || type.includes('จัดซื้อ') || type.includes('เบิก'));

      h._isProduct = isProduct;
      h._isCourse = isCourse;
      h._isSpent = isSpent;
      h._itemAmount = isProduct ? productAmt : amt;

      if (amt > 0) {
          if (isSpent) {
              historySpent += amt;
          } else if (isProduct) {
              historyEarned += productAmt;
              productEarned += productAmt;
          } else if (isCourse) {
              courseEarned += amt;
          }
      }
  });

  // 🌟 เครดิตชุดผลิตภัณฑ์จากคอร์สรักษา (เช่น 9,500 / 12,900 SET.B / SET.C ที่ชำระครบแล้ว หรือคอร์สที่มีเครดิตเบิกใช้)
  let courseCreditAccum = 0;
  dbCourses.forEach(crs => {
      const crsSt = String(getFuzzyKey(crs, ["สถานะ", "col_6", "col_7", "col_8"]) || '').trim();
      if (crs.isCancelled || crs.isRefunded || crs.refundFromOrderNo || crsSt.includes('ยกเลิก') || crsSt.includes('คืนเงิน')) return;
      const cp = String(crs.cleanPhone || getFuzzyKey(crs, ["เบอร์โทร", "col_1", "phone"]) || '').replace(/\D/g, '');
      if (!cleanPhone || cp !== cleanPhone) return;

      const rawExplicitCredit = getFuzzyKey(crs, ["เครดิตที่ได้รับ", "เครดิตที่ได้", "เครดิตทั้งหมด", "ยอดเครดิต", "วงเงินคอร์ส", "เครดิต", "วงเงิน", "วงเงินที่ได้รับ", "มูลค่าเครดิต", "col_27"]);
      const coursePrice = parseNumber(getFuzzyKey(crs, ["ราคา", "ราคาคอร์ส", "ยอดเต็ม", "ยอดเงิน", "จำนวนเงิน", "ยอดสุทธิ", "ราคาขาย", "col_13"]));
      let initialCredit = rawExplicitCredit !== undefined && rawExplicitCredit !== '' ? parseNumber(rawExplicitCredit) : 0;
      const cleanCourseName = String(getFuzzyKey(crs, ["ชื่อคอส", "ชื่อคอร์ส", "col_9", "col_8", "name"]) || '').trim().toLowerCase();
      const crsPayNote = String(getFuzzyKey(crs, ["หมายเหตุ", "ประเภทการชำระ", "col_14", "col_37"]) || '').trim();
      const crsPending = parseNumber(getFuzzyKey(crs, ["ยอดค้างชำระ", "pending", "col_pending"]));
      const isPaidFullSet = crsPending <= 0 && (
          crsPayNote.includes('จ่ายเต็ม') ||
          crsPayNote.includes('จ่ายครบ') ||
          (coursePrice > 0 && parseNumber(getFuzzyKey(crs, ["ยอดชำระแล้วทั้งหมด", "ยอดจ่ายเต็ม", "col_21", "col_22"])) >= coursePrice)
      );
      const is5000ProductSetCourse =
          cleanCourseName.includes('9500') ||
          cleanCourseName.includes('12900') ||
          cleanCourseName.includes('set.b') ||
          cleanCourseName.includes('set.c') ||
          (cleanCourseName.includes('คอสรักษา') && coursePrice >= 9500);

      let creditUsed = 0;
      if (initialCredit > 0) {
          creditUsed = parseNumber(getFuzzyKey(crs, ["ยอดเบิกดิบ", "เบิกไปแล้ว", "ยอดเบิก", "ใช้เครดิต", "หักเครดิต", "ใช้เครดิตแล้ว", "col_28"]));
          if (creditUsed === 0) {
              const remainRaw = getFuzzyKey(crs, ["วงเงินคงเหลือ", "เครดิตคงเหลือ", "col_29"]);
              if (remainRaw !== undefined && remainRaw !== null && String(remainRaw).trim() !== '') {
                  creditUsed = Math.max(0, initialCredit - parseNumber(remainRaw));
              }
          }
          creditUsed = Math.min(initialCredit, Math.max(0, creditUsed));
      }
      if (is5000ProductSetCourse && isPaidFullSet) {
          creditUsed = Math.max(creditUsed, 5000);
      }
      courseCreditAccum += creditUsed;
  });

  const productAccumulatedAmount = Math.max(0, oldAmount + productEarned + courseCreditAccum - historySpent);
  const totalAccumulated = productAccumulatedAmount;
  const courseAccumulatedAmount = courseEarned;
  
  let memberStatus = String(getFuzzyKey(rawCustomer, ["สถานะสมาชิก", "col_7"]) || '').trim();
  if (!memberStatus || memberStatus === 'undefined') memberStatus = 'ทั่วไป';
  
  if (productAccumulatedAmount >= 5000 && ['ยังไม่สะสมยอด', 'ทั่วไป', 'สะสมยอด', ''].includes(memberStatus)) {
      memberStatus = 'รอบัตร';
  } else if (productAccumulatedAmount > 0 && productAccumulatedAmount < 5000 && ['ยังไม่สะสมยอด', 'ทั่วไป', ''].includes(memberStatus)) {
      memberStatus = 'สะสมยอด';
  }

  const basicStatuses = ['ยังไม่สะสมยอด', 'ทั่วไป', 'สะสมยอด', 'รอบัตร', ''];
  const isVip = memberStatus.includes('VIP') || memberStatus.includes('บัตรทอง') || memberStatus.includes('สมาชิกพิเศษ');
  let isApproved = isVip || productAccumulatedAmount >= 5000;

  const userCourses = dbCourses.filter(c => {
    const cSt = String(getFuzzyKey(c, ["สถานะ", "col_6"]) || '').trim();
    if (c.isCancelled || cSt === 'ยกเลิก' || cSt === 'คืนเงินแล้ว') return false;
    const cp = String(c.cleanPhone || getFuzzyKey(c, ["เบอร์โทร", "col_1", "phone"]) || '').replace(/\D/g, '');
    return cleanPhone && cp === cleanPhone;
  }).map(c => {
    const total = parseNumber(getFuzzyKey(c, ["จำนวนครั้งที่ได้", "col_10", "col_4", "จำนวนครั้ง", "จำนวนรวม"])) || 1;
    const oldUsedRaw = getFuzzyKey(c, ["ครั้งที่ใช้", "col_5"]);
    const oldRemainingRaw = getFuzzyKey(c, ["ครั้งที่เหลือดิบ", "ครั้งที่เหลือ", "col_4"]);

    let baseUsed = 0;
    if (oldUsedRaw !== undefined && oldUsedRaw !== '') {
        baseUsed = parseNumber(oldUsedRaw);
    } else if (oldRemainingRaw !== undefined && oldRemainingRaw !== '') {
        baseUsed = Math.max(0, total - parseNumber(oldRemainingRaw));
    }
    const courseNo = String(getFuzzyKey(c, ["เลขที่ใบคอส", "รหัส", "รหัสคอร์ส", "col_2"]) || '').trim();
    const cleanCourseNo = courseNo.replace(new RegExp('\\s', 'g'), '').toLowerCase();
    const courseNameRaw = String(getFuzzyKey(c, ["ชื่อคอส", "ชื่อคอร์ส", "col_8"]) || '');
    const cleanCourseName = courseNameRaw.replace(new RegExp('\\s', 'g'), '').toLowerCase();
    const isPosCourse = cleanCourseNo.toUpperCase().startsWith('IC');
    const custNameClean = custName.replace(new RegExp('\\s', 'g'), '').toLowerCase();

    // 🌟 ลิงก์ประวัติเข้าคอร์สแบบเดียวกับฝั่งแอดมิน (admin App.jsx normalizeCourse):
    // 1) h.courseId === course.id  2) เลขอ้างอิงตรงเป๊ะ  3) prefix เฉพาะเลขคอร์สยาว > 4 (กัน false match)
    // 4) คอร์สที่ไม่ใช่ POS (ไม่ขึ้นต้น IC): จับคู่ด้วยชื่อคอร์สกับรายการในประวัติของลูกค้าเอง
    let totalAmountLinkedToCourse = 0;
    let newSystemUsed = 0;
    let newSystemAdded = 0;
    dbHistories.forEach(h => {
        if (h.isCancelled || String(getFuzzyKey(h, ["สถานะ", "col_7", "col_8", "col_9"]) || '') === 'ยกเลิก') return;

        const hRef = String(getFuzzyKey(h, ["เลขที่ใบคอส", "รหัสใบคอส", "อ้างอิง", "col_6"]) || '').replace(new RegExp('\\s', 'g'), '').toLowerCase();

        let linked = false;
        if (c.id && h.courseId === c.id) linked = true;
        if (!linked && cleanCourseNo.length > 2 && hRef === cleanCourseNo) linked = true;
        if (!linked && cleanCourseNo.length > 4 && hRef.startsWith(cleanCourseNo)) linked = true;
        if (!linked && !isPosCourse) {
            // ต้องเป็นประวัติของลูกค้ารายนี้เอง (เหมือน byCustomer ของแอดมิน)
            const hCust = String(getFuzzyKey(h, ["ชื่อลูกค้า", "ชื่อ", "col_2"]) || '').replace(new RegExp('\\s', 'g'), '').toLowerCase();
            const own = (h.cleanPhone && String(h.cleanPhone) === cleanPhone) || (!h.cleanPhone && hCust && hCust === custNameClean);
            if (own) {
                const hItem = String(getFuzzyKey(h, ["สินค้า", "ชื่อคอส", "รายการ", "col_18", "col_16", "col_23"]) || '').replace(new RegExp('\\s', 'g'), '').toLowerCase();
                if (cleanCourseName && hItem && (cleanCourseName.includes(hItem) || hItem.includes(cleanCourseName))) linked = true;
            }
        }

        if (linked) {
            const type = String(getFuzzyKey(h, ["ประเภท", "col_4"]) || '').trim();
            if (type.match(/(เบิก|หัก|จ่าย)/)) {
                const amt = parseNumber(getFuzzyKey(h, ["ยอดสินค้า", "ยอดจัดซื้อ", "ยอดเงิน", "ยอดรวม", "ยอดเบิก", "ยอดหัก", "จำนวนเงิน", "ราคา", "ยอดหักเครดิต", "col_19"]));
                if (amt > 0) totalAmountLinkedToCourse += amt;
            }

            // Same usage tracking logic as admin
            const isMole = type.includes('จี้ไฝ');
            if (!isMole) {
                const isUsageType = (t) => {
                    if (!t) return false;
                    const clean = String(t).replace(/\s/g, '').toLowerCase();
                    if (clean.match(/(ซื้อ|อัพ|เพิ่ม|แถม|บวก|เปิด|ใหม่)/)) return false;
                    return clean.match(/(ใช้|ตัด|หัก|บริการ|treatment|คอส|คอร์ส)/) !== null || clean.includes('เบิก');
                };
                const isAddType = (t) => {
                    if (!t) return false;
                    return String(t).replace(/\s/g, '').toLowerCase().match(/(อัพ|เพิ่ม|แถม|บวก)/) !== null;
                };
                
                if (isUsageType(type)) {
                    // check free usage roughly
                    const rawRemark = String(getFuzzyKey(h, ["หมายเหตุ", "col_10", "col_11", "col_12"]) || '').toLowerCase();
                    const isFree = rawRemark.includes('ฟรี') || rawRemark.includes('แถม') || rawRemark.includes('ไม่หัก');
                    if (!isFree) {
                        const isLegacy = !h.courseId;
                        const hasValidSigs = h.customerSignature?.length > 2000 && h.staffSignature?.length > 2000;
                        if (isLegacy || hasValidSigs) {
                            const rawQty = getFuzzyKey(h, ["จำนวน", "จำนวนที่ใช้", "ตัดคอร์ส", "col_15"]);
                            let qty = 1;
                            if (rawQty !== undefined && rawQty !== '') {
                                const parsed = Math.floor(parseNumber(rawQty));
                                if (parsed > 0 && parsed <= 500) qty = parsed;
                            }
                            if (!(type.includes('เบิก') && (rawQty === undefined || rawQty === ''))) {
                                if (isPosCourse) {
                                    if (!h.courseUpdatedDirectly) newSystemUsed += qty;
                                } else {
                                    newSystemUsed += qty;
                                }
                            }
                        }
                    }
                } else if (isAddType(type)) {
                    const rawQty = getFuzzyKey(h, ["จำนวน", "จำนวนที่ใช้", "ตัดคอร์ส", "col_15"]);
                    let qty = 1;
                    if (rawQty !== undefined && rawQty !== '') {
                        const parsed = Math.floor(parseNumber(rawQty));
                        if (parsed > 0 && parsed <= 500) qty = parsed;
                    }
                    newSystemAdded += qty;
                }
            }
        }
    });

    const currentTotal = total + newSystemAdded;
    let finalUsed = baseUsed + newSystemUsed;
    finalUsed = Math.min(currentTotal, finalUsed);
    const remaining = Math.max(0, currentTotal - finalUsed);

    const rawExplicitCredit = getFuzzyKey(c, ["เครดิตที่ได้รับ", "เครดิตที่ได้", "เครดิตทั้งหมด", "ยอดเครดิต", "วงเงินคอร์ส", "เครดิต", "วงเงิน", "วงเงินที่ได้รับ", "มูลค่าเครดิต", "col_14", "col_8"]);
    const coursePrice = parseNumber(getFuzzyKey(c, ["ราคา", "ราคาคอร์ส", "ยอดเต็ม", "ยอดเงิน", "จำนวนเงิน", "ยอดสุทธิ", "ราคาขาย", "col_13"]));
    const courseName = String(getFuzzyKey(c, ["ชื่อคอส", "ชื่อคอร์ส", "col_8"]) || '').replace(new RegExp('\\s', 'g'), '').toLowerCase();
    
    let initialCredit = rawExplicitCredit !== undefined && rawExplicitCredit !== '' ? parseNumber(rawExplicitCredit) : 0;
    
    if (initialCredit === 0 && c.promoOption) {
        initialCredit = parseNumber(c.promoOption.credit || c.promoOption.เครดิตที่ได้รับ || c.promoOption.วงเงินเครดิต || 0);
    }
    
    if (initialCredit === 0 && coursePrice > 0) {
        if (courseName.includes('เครดิต') || courseName.includes('วงเงิน') || courseName.includes('voucher') || courseName.includes('บัตรกำนัล') || courseName.includes('เติมเงิน') || courseName.includes('ฝากเงิน')) {
            initialCredit = coursePrice;
        }
    }
    
    const courseOldBerq = parseNumber(getFuzzyKey(c, ["ยอดเบิกดิบ", "เบิกไปแล้ว", "ยอดเบิก", "ใช้เครดิต", "หักเครดิต", "col_15"]));
    const courseOldAccum = parseNumber(getFuzzyKey(c, ["ยอดสะสมดิบ", "ยอดสะสม", "col_16"]));
    
    let finalBerqAmount = courseOldBerq + courseOldAccum + totalAmountLinkedToCourse;
    finalBerqAmount = Math.min(initialCredit, finalBerqAmount);

    const remainingCredit = initialCredit - finalBerqAmount; 

    return {
      ...c,
      totalUsed: finalUsed,
      remaining: remaining,
      status: remaining <= 0 && currentTotal > 0 ? 'ใช้ครบแล้ว' : 'ยังคงเหลือ',
      computedRemainCredit: Math.max(0, remainingCredit),
      computedTotalCredit: initialCredit
    };
  });

  // 4. Sort history by date (newest first)
  const sortedHistory = enrichedHistory.sort((a, b) => {
     const dateA = getFuzzyKey(a, ["วันที่", "col_1", "createdAt", "timestamp"]);
     const dateB = getFuzzyKey(b, ["วันที่", "col_1", "createdAt", "timestamp"]);
     const timeA = parseThaiDate(dateA)?.getTime() || (a.createdAt ? new Date(a.createdAt).getTime() : 0);
     const timeB = parseThaiDate(dateB)?.getTime() || (b.createdAt ? new Date(b.createdAt).getTime() : 0);
     if (timeA !== timeB) return timeB - timeA;
     return String(b.id || '').localeCompare(String(a.id || ''));
  });

  const receivedCredit = creditTransactions
    .filter(h => String(getFuzzyKey(h, "ประเภท") || '') === 'รับเครดิต')
    .reduce((s, h) => s + parseNumber(getFuzzyKey(h, "ยอดเงิน")), 0);

  const sortedCourses = userCourses.sort((a,b) => {
     const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
     const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
     if (timeA !== timeB && timeA > 0 && timeB > 0) return timeB - timeA;

     const refA = String(getFuzzyKey(a, ["เลขที่ใบคอส", "รหัส", "รหัสคอร์ส", "col_2"]) || "");
     const refB = String(getFuzzyKey(b, ["เลขที่ใบคอส", "รหัส", "รหัสคอร์ส", "col_2"]) || "");
     const numA = parseInt(refA.replace(/[^0-9]/g, ''), 10) || 0;
     const numB = parseInt(refB.replace(/[^0-9]/g, ''), 10) || 0;
     if (numA !== numB) return numB - numA;
     
     return refB.localeCompare(refA);
  });

  return {
    ...rawCustomer,
    cleanPhone,
    realAccumulatedAmount: totalAccumulated,
    productAccumulatedAmount: productAccumulatedAmount,
    courseAccumulatedAmount: courseAccumulatedAmount,
    memberStatus: memberStatus,
    isApproved: isApproved,
    isVip: isVip,
    courses: sortedCourses,
    history: sortedHistory,
    creditTransactions: creditTransactions,
    receivedCredit: receivedCredit
  };
};
