import { getFuzzyKey, parseNumber } from './helpers';

// 🌟 มิเรอร์จากแอดมิน (admin-dashboard/src/utils/priceUtils.js) — ให้ราคาหน้าร้าน/แอปลูกค้าตรงกันเป๊ะ 🌟
// สำคัญ: ลำดับ field ต้องเป็น "ราคาขายเต็ม" ก่อนเสมอ
// (ถ้าหาด้วย "ราคา" ก่อน จะ fuzzy ไปโดน "ราคาสมาชิก"/"ราคา25%"/"ราคาขายคงเหลือ" ซึ่งเป็นคนละค่า)
// col_6 = คอลัมน์ราคาของข้อมูลเก่า (col_5 คือหน่วยนับ ไม่ใช่ราคา!)

// 🌟 ส่วนลด VIP ตามแบรนด์สินค้า 🌟
export const VIP_DISCOUNT_MAP = {
  'IRIS': 0.25,      // 25%
  'JENESS': 0.20,    // 20%
  'PUREFRESH': 0.20  // 20%
};

export const isNoDiscountProduct = (product) => {
  const name = String(getFuzzyKey(product, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim().toUpperCase();
  const nameNoSpace = name.replace(/\s+/g, '');
  const code = String(getFuzzyKey(product, ["รหัส", "col_1", "code", "sku"]) || '').trim().toUpperCase();
  const unit = String(getFuzzyKey(product, ["หน่วยนับ", "col_7", "col_5", "unit"]) || '').trim().toLowerCase();

  // ยกเว้นสินค้าประเภทซอง และสินค้าราคาพิเศษที่ไม่ร่วมส่วนลด (สบู่มินิ RTC013 จ่ายราคาเต็ม)
  if (unit.includes('ซอง')) return true;
  if (
    code === 'RTC013' ||
    nameNoSpace.includes('สบู่มินิ') ||
    nameNoSpace.includes('MINIHERBALSOAP') ||
    nameNoSpace.includes('MINISOAP')
  ) {
    return true;
  }
  return false;
};

export const isPurefreshProduct = (product) => {
  const category = String(getFuzzyKey(product, ["หมวดสินค้า", "หมวดหมู่", "col_4", "category"]) || '').trim().toUpperCase();
  const categoryNoSpace = category.replace(/\s+/g, '');
  const name = String(getFuzzyKey(product, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim().toUpperCase();
  const nameNoSpace = name.replace(/\s+/g, '');
  const code = String(getFuzzyKey(product, ["รหัส", "col_1", "code", "sku"]) || '').trim().toUpperCase();
  return (
    categoryNoSpace.includes('PUREFRESH') ||
    nameNoSpace.includes('PUREFRESH') ||
    category.includes('เพียว') ||
    name.includes('เพียว') ||
    code.startsWith('P')
  );
};

export const getVipDiscountRate = (product) => {
  if (isNoDiscountProduct(product)) return 0;

  const category = String(getFuzzyKey(product, ["หมวดสินค้า", "หมวดหมู่", "col_4", "category"]) || '').trim().toUpperCase();
  const name = String(getFuzzyKey(product, ["ชื่อสินค้า", "col_2", "ชื่อ", "name"]) || '').trim().toUpperCase();
  const code = String(getFuzzyKey(product, ["รหัส", "col_1", "code", "sku"]) || '').trim().toUpperCase();

  // PUREFRESH ลด 20%
  if (isPurefreshProduct(product)) return VIP_DISCOUNT_MAP['PUREFRESH'];

  // JENESS ลด 20%
  if (category === 'JENESS' || category.includes('JENESS') || name.includes('JENESS') || name.includes('เจเนส')) {
    return VIP_DISCOUNT_MAP['JENESS'];
  }

  // IRIS ลด 25%
  if (
    category === 'IRIS' || category.includes('IRIS') || category.includes('ไอริส') ||
    code.startsWith('RTC') || code.startsWith('RTT') || code.startsWith('RTE') || code.startsWith('RTS') || code.startsWith('RTB') ||
    code.startsWith('IQ') || code.startsWith('IR') ||
    name.includes('IRIS') || name.includes('ไอริส')
  ) {
    return VIP_DISCOUNT_MAP['IRIS'];
  }

  return 0;
};

// ราคาเต็ม (ราคาขายปกติ) — สำหรับสินค้า; คอร์สให้ส่ง priceKeys ["ราคา","ราคาขาย","col_5"]
export const getFullPrice = (product, priceKeys = ["ราคาขายเต็ม", "ราคา", "col_6"]) =>
  parseNumber(getFuzzyKey(product, priceKeys));

// ราคาที่ลูกค้าจ่ายจริง: ยกเว้นสบู่มินิ/ซอง (จ่ายเต็ม) → PUREFRESH ลด 20% → ราคาสมาชิก/ลดตามแบรนด์ (เหมือน POS แอดมิน)
export const computeFinalPrice = (product, isVipCustomer, priceKeys = ["ราคาขายเต็ม", "ราคา", "col_6"]) => {
  const fullPrice = getFullPrice(product, priceKeys);
  if (!isVipCustomer) return fullPrice;

  // สินค้าที่ไม่ร่วมส่วนลด (สบู่มินิ RTC013, สินค้าประเภทซอง) จ่ายราคาเต็มเสมอ
  if (isNoDiscountProduct(product)) return fullPrice;

  // สินค้า PUREFRESH ลด 20% เสมอ
  if (isPurefreshProduct(product)) {
    return Math.ceil(fullPrice * (1 - VIP_DISCOUNT_MAP['PUREFRESH']));
  }

  // ถ้ามีราคาสมาชิกที่ระบุไว้ชัดเจนและถูกกว่าราคาเต็ม ให้ใช้ค่านั้น
  const memberPriceRaw = parseNumber(getFuzzyKey(product, ["ราคาสมาชิก", "col_10"]));
  if (memberPriceRaw > 0 && memberPriceRaw < fullPrice) {
    return memberPriceRaw;
  }

  const discountRate = getVipDiscountRate(product);
  if (discountRate > 0) {
    return Math.ceil(fullPrice * (1 - discountRate));
  }

  return memberPriceRaw > 0 ? memberPriceRaw : fullPrice;
};
