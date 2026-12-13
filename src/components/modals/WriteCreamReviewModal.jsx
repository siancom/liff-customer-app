import React, { useState, useEffect, useMemo } from 'react';
import { X, Star, Camera, Loader2, CheckCircle2, Sparkles, Upload } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import { addDoc } from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getAppCollection, storage } from '../../config/firebase';

export default function WriteCreamReviewModal({
  isOpen,
  onClose,
  order,
  customerData,
  showToast,
}) {
  const productChoices = useMemo(() => {
    if (!order) return [];
    const items = Array.isArray(order.cartItems) ? order.cartItems : [];
    const names = items
      .map((it) => String(it?.name || '').trim())
      .filter(Boolean);
    if (names.length > 0) return Array.from(new Set(names));
    const fallback = String(order.itemName || '').trim();
    return fallback ? [fallback] : ['ผลิตภัณฑ์ Iris Clinic'];
  }, [order]);

  const [selectedProduct, setSelectedProduct] = useState('');
  const [rating, setRating] = useState(5);
  const [headline, setHeadline] = useState('');
  const [usageDuration, setUsageDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [beforePhoto, setBeforePhoto] = useState('');
  const [afterPhoto, setAfterPhoto] = useState('');
  const [uploadingSlot, setUploadingSlot] = useState('');
  const [consentGranted, setConsentGranted] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && order) {
      setSelectedProduct(productChoices[0] || '');
      setRating(5);
      setHeadline('');
      setUsageDuration('');
      setNotes('');
      setBeforePhoto('');
      setAfterPhoto('');
      setUploadingSlot('');
      setConsentGranted(true);
      setIsSubmitting(false);
    }
  }, [isOpen, order, productChoices]);

  if (!isOpen || !order) return null;

  const handleUploadPhoto = async (e, slot) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot(slot);
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.6,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      });
      const fileRef = storageRef(
        storage,
        `skin_reviews/customer_${Date.now()}_${slot}_${Math.random().toString(36).slice(2, 7)}.jpg`
      );
      await uploadBytes(fileRef, compressed, { contentType: 'image/jpeg' });
      const url = await getDownloadURL(fileRef);
      if (slot === 'before') setBeforePhoto(url);
      else setAfterPhoto(url);
    } catch (err) {
      console.error('Customer review photo upload error:', err);
      showToast?.('อัปโหลดรูปไม่สำเร็จ กรุณาลองใหม่อีกครั้ง', 'error');
    } finally {
      setUploadingSlot('');
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notes.trim()) {
      showToast?.('กรุณาเขียนความประทับใจจากการใช้ผลิตภัณฑ์ก่อนส่งรีวิว', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const nowIso = new Date().toISOString();
      const prodName = selectedProduct.trim() || productChoices[0] || 'ผลิตภัณฑ์ Iris Clinic';
      const rawCustomerName = String(
        customerData?.name || customerData?.computedName || customerData?.displayName || ''
      ).trim();
      const displayCustomerName = rawCustomerName
        ? rawCustomerName.split(/\s+/)[0]
        : 'ลูกค้า Iris Clinic';

      await addDoc(getAppCollection('skin_reviews'), {
        category: 'cream',
        reviewType: 'cream',
        source: 'customer_order',
        orderNo: String(order.orderNo || ''),
        customerId: customerData?.id || '',
        customerName: displayCustomerName,
        customerPhone: customerData?.cleanPhone || customerData?.phone || '',
        branch: 'ออนไลน์',
        productName: prodName,
        courseName: prodName,
        headline: headline.trim() || `รีวิวการใช้ ${prodName}`,
        notes: notes.trim(),
        rating: Number(rating) || 5,
        sessionLabel: usageDuration.trim() || `รีวิว ${rating} ดาว`,
        beforePhoto: beforePhoto || '',
        afterPhoto: afterPhoto || '',
        consentGranted: Boolean(consentGranted),
        status: 'ready',
        createdBy: 'ลูกค้า (ผ่านแอป LIFF)',
        createdAt: nowIso,
        updatedAt: nowIso,
      });

      showToast?.('ขอบคุณสำหรับรีวิว! รีวิวของคุณแสดงในหมวดรีวิวครีมเรียบร้อยแล้วค่ะ');
      onClose();
    } catch (err) {
      console.error('Submit customer cream review error:', err);
      showToast?.('บันทึกรีวิวไม่สำเร็จ: ' + (err.message || 'กรุณาลองใหม่'), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[270] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-md max-h-[92vh] rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-amber-200" />
            <div>
              <h3 className="font-black text-sm leading-tight">เขียนรีวิวครีม / ผลิตภัณฑ์</h3>
              <p className="text-[10px] text-white/85">คำสั่งซื้อ #{order.orderNo}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center cursor-pointer"
            aria-label="ปิด"
          >
            <X size={16} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Product Selector */}
          <div>
            <label className="block text-[11px] font-black text-gray-700 mb-1">
              ผลิตภัณฑ์ที่ต้องการรีวิว
            </label>
            {productChoices.length > 1 ? (
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:border-rose-400"
              >
                {productChoices.map((name, idx) => (
                  <option key={idx} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-rose-50/70 border border-rose-100 text-xs font-black text-rose-700">
                🧴 {productChoices[0]}
              </div>
            )}
          </div>

          {/* Star Rating */}
          <div>
            <label className="block text-[11px] font-black text-gray-700 mb-1.5">
              คะแนนความพึงพอใจ
            </label>
            <div className="flex items-center gap-2 bg-amber-50/60 border border-amber-100 rounded-2xl px-4 py-3 justify-between">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    className="p-0.5 active:scale-90 transition-transform cursor-pointer"
                  >
                    <Star
                      size={26}
                      className={
                        starVal <= rating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }
                    />
                  </button>
                ))}
              </div>
              <span className="text-xs font-black text-amber-700">{rating}.0 / 5</span>
            </div>
          </div>

          {/* Headline & Usage Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-black text-gray-700 mb-1">
                หัวข้อรีวิวสั้นๆ (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="เช่น เนื้อครีมซึมไว หน้าใสขึ้น"
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-rose-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-black text-gray-700 mb-1">
                ระยะเวลาที่ใช้ (ไม่บังคับ)
              </label>
              <input
                type="text"
                value={usageDuration}
                onChange={(e) => setUsageDuration(e.target.value)}
                placeholder="เช่น ใช้มา 2 สัปดาห์, ขวดที่ 2"
                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-800 focus:outline-none focus:border-rose-400"
              />
            </div>
          </div>

          {/* Review Notes */}
          <div>
            <label className="block text-[11px] font-black text-gray-700 mb-1">
              เล่าผลลัพธ์หรือความรู้สึกหลังใช้ *
            </label>
            <textarea
              rows={3}
              required
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="แชร์ความประทับใจ เช่น ใช้แล้วไม่แพ้ ผิวชุ่มชื้นขึ้น รอยสิว/ฝ้าดูจางลง..."
              className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-800 leading-relaxed focus:outline-none focus:border-rose-400 resize-none"
            />
          </div>

          {/* Optional Photos */}
          <div>
            <label className="block text-[11px] font-black text-gray-700 mb-1.5">
              แนบรูปภาพประกอบ (ไม่บังคับ)
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { key: 'after', label: 'รูปสินค้า / ผิวหลังใช้', val: afterPhoto },
                { key: 'before', label: 'รูปผิวก่อนใช้ (ถ้ามี)', val: beforePhoto },
              ].map((slot) => (
                <label
                  key={slot.key}
                  className="relative aspect-[4/3] rounded-2xl border-2 border-dashed border-gray-200 hover:border-rose-300 bg-gray-50 overflow-hidden cursor-pointer flex flex-col items-center justify-center text-gray-400 gap-1"
                >
                  {slot.val ? (
                    <>
                      <img src={slot.val} alt={slot.label} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1.5 right-1.5 bg-black/65 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Upload size={9} /> เปลี่ยนรูป
                      </span>
                    </>
                  ) : uploadingSlot === slot.key ? (
                    <>
                      <Loader2 size={20} className="animate-spin text-rose-500" />
                      <span className="text-[10px] font-bold text-rose-500">กำลังอัปโหลด...</span>
                    </>
                  ) : (
                    <>
                      <Camera size={20} className="text-gray-300" />
                      <span className="text-[10px] font-bold text-gray-500 text-center px-2">
                        {slot.label}
                      </span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUploadPhoto(e, slot.key)}
                    className="hidden"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Consent */}
          <label className="flex items-start gap-2.5 bg-gray-50 border border-gray-100 rounded-2xl p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={consentGranted}
              onChange={(e) => setConsentGranted(e.target.checked)}
              className="mt-0.5 accent-rose-500 rounded"
            />
            <span className="text-[10px] text-gray-600 leading-relaxed">
              ยินยอมให้ Iris Clinic แสดงรีวิวนี้ในหน้าแบนเนอร์รีวิวครีมสำหรับลูกค้าท่านอื่น (ระบบจะแสดงเฉพาะชื่อแรก ไม่เปิดเผยเบอร์โทร)
            </span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting || Boolean(uploadingSlot)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:opacity-95 disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-rose-500/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>กำลังส่งรีวิว...</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                <span>ส่งรีวิวผลิตภัณฑ์</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

