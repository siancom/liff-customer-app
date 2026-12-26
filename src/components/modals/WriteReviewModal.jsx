import React, { useState } from 'react';
import { Star, X, Check, Copy, ExternalLink, Sparkles, Loader2, Send } from 'lucide-react';
import { addDoc, serverTimestamp } from 'firebase/firestore';
import { SHOP_MAP_CONFIG } from './ShopLocationModal';

const QUICK_PRAISE_TAGS = [
  'มือเบา ไม่เจ็บเลย',
  'พนักงานน่ารัก บริการดีมาก',
  'ร้านสะอาด บรรยากาศผ่อนคลาย',
  'ทำแล้วหน้าใส เห็นผลชัดเจน',
  'ให้คำแนะนำดี ไม่ยัดเยียดคอร์ส',
  'ราคาคุ้มค่า เดินทางสะดวก',
];

export default function WriteReviewModal({
  isOpen,
  onClose,
  customerData,
  getAppCollection,
  showToast,
}) {
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedText, setSubmittedText] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const displayName =
    reviewerName.trim() ||
    (!customerData?.isGuest && (customerData?.['ชื่อ'] || customerData?.name || customerData?.lineDisplayName)) ||
    'ลูกค้า IRIS Samui';

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const buildFinalText = () => {
    const parts = [];
    if (selectedTags.length > 0) parts.push(selectedTags.join(' • '));
    if (comment.trim()) parts.push(comment.trim());
    if (parts.length === 0) {
      return 'บริการดีมาก ประทับใจศูนย์ความงามไอริสเกาะสมุยค่ะ แนะนำเลย!';
    }
    return parts.join('\n');
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleSubmit = async (alsoOpenGoogleMaps = true) => {
    if (isSubmitting) return;
    const finalReview = buildFinalText();
    setIsSubmitting(true);
    try {
      if (getAppCollection) {
        await addDoc(getAppCollection('skin_reviews'), {
          headline: `รีวิว ${rating} ดาว จากคุณ${displayName}`,
          summary: finalReview,
          content: finalReview,
          rating,
          tags: selectedTags,
          customerName: displayName,
          customerPhone: (!customerData?.isGuest && (customerData?.cleanPhone || customerData?.phone)) || '',
          branch: 'สาขาเฉวง',
          category: 'facial',
          source: 'customer_app_review',
          isPublished: true,
          status: 'published',
          createdAt: serverTimestamp(),
          createdAtIso: new Date().toISOString(),
        });
      }

      await copyText(finalReview);
      setSubmittedText(finalReview);
      showToast?.('บันทึกรีวิวและคัดลอกข้อความให้แล้วค่ะ!');

      if (alsoOpenGoogleMaps) {
        window.open(SHOP_MAP_CONFIG.googleReviewUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      console.error('Submit review error:', err);
      await copyText(finalReview);
      setSubmittedText(finalReview);
      if (alsoOpenGoogleMaps) {
        window.open(SHOP_MAP_CONFIG.googleReviewUrl, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmittedText('');
    setSelectedTags([]);
    setComment('');
    setRating(5);
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-[125] bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-t-[30px] sm:rounded-[30px] overflow-hidden shadow-2xl max-h-[92vh] flex flex-col animate-in slide-in-from-bottom-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#090e2c] via-[#14235e] to-[#0f1b4c] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/40 text-amber-300 flex items-center justify-center shrink-0">
              <Star size={20} className="fill-amber-300" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base leading-tight">เขียนรีวิวให้ร้าน IRIS Samui</h3>
              <p className="text-[11px] text-amber-200/90 truncate">บันทึกลงแอพ + คัดลอกไปวาง Google Maps อัตโนมัติ</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white shrink-0 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-4">
          {submittedText ? (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Check size={30} />
              </div>
              <div className="space-y-1">
                <h4 className="font-black text-lg text-slate-900">ขอบคุณสำหรับรีวิวค่ะ! ✨</h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  ระบบบันทึกรีวิวลงหน้าเว็บ IRIS และ<b>คัดลอกข้อความรีวิวไว้ให้แล้ว</b> เพียงกดปุ่มด้านล่างเพื่อเปิด Google Maps แล้วกด <b>วาง (Paste)</b> ได้เลยค่ะ
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs text-slate-800 whitespace-pre-line">
                {submittedText}
              </div>

              <div className="space-y-2">
                <a
                  href={SHOP_MAP_CONFIG.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2"
                >
                  <Star size={16} className="fill-white" />
                  <span>เปิดหน้า Google Maps เพื่อวางรีวิว</span>
                  <ExternalLink size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => copyText(submittedText)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                  <span>{copied ? 'คัดลอกข้อความแล้ว!' : 'คัดลอกข้อความอีกครั้ง'}</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Star Rating */}
              <div className="text-center space-y-2">
                <p className="text-xs font-bold text-slate-500">ความพึงพอใจในการรับบริการ</p>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 transition-transform active:scale-90 cursor-pointer"
                      aria-label={`${star} ดาว`}
                    >
                      <Star
                        size={34}
                        className={
                          star <= rating
                            ? 'fill-amber-400 text-amber-400 drop-shadow-xs'
                            : 'text-slate-200'
                        }
                      />
                    </button>
                  ))}
                </div>
                <p className="text-xs font-black text-amber-600">
                  {rating === 5 ? 'ประทับใจมากที่สุด! ⭐⭐⭐⭐⭐' : rating === 4 ? 'ดีมาก ⭐⭐⭐⭐' : `${rating} ดาว`}
                </p>
              </div>

              {/* Quick Praise Tags */}
              <div>
                <p className="text-[11px] font-bold text-slate-500 mb-2 flex items-center gap-1">
                  <Sparkles size={12} className="text-amber-500" /> กดเลือกจุดที่ประทับใจ (เลือกได้หลายข้อ):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PRAISE_TAGS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all cursor-pointer active:scale-95 ${
                          active
                            ? 'bg-amber-400 border-amber-500 text-slate-950 shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-300'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Name (if Guest) */}
              {(!customerData || customerData.isGuest) && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">ชื่อผู้รีวิว (ไม่บังคับ)</label>
                  <input
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="เช่น คุณแอน / Anna"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-teal-500"
                  />
                </div>
              )}

              {/* Comment */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">เล่าความประทับใจเพิ่มเติม</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="เช่น ทำหน้าใสแล้วผิวนุ่มมาก พนักงานมือเบา แนะนำเลยค่ะ..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium outline-none focus:border-teal-500 resize-none"
                />
              </div>

              {/* Submit Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmit(true)}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-[#090e2c] font-black text-sm shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? <Loader2 size={18} className="animate-spin" /> : <Star size={18} className="fill-[#090e2c]" />}
                  <span>ส่งรีวิว & เปิด Google Maps เพื่อวางโพสต์</span>
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmit(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                >
                  <Send size={13} />
                  <span>ส่งรีวิวเฉพาะในแอพ IRIS</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

