import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Camera,
  SlidersHorizontal,
  Trash2,
  Lock,
  Sparkles,
  Plus,
  Calendar,
} from 'lucide-react';

function compressImageToDataUrl(file, maxWidth = 640, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function GlowDiaryModal({ isOpen, onClose, customerData, showToast }) {
  const userKey = useMemo(() => {
    const raw = customerData?.cleanPhone || customerData?.id || 'guest';
    return String(raw).replace(/[^a-zA-Z0-9_-]/g, '_');
  }, [customerData]);

  const storageKey = `iris_glow_diary_v1_${userKey}`;
  const fileInputRef = useRef(null);

  const [entries, setEntries] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [tagInput, setTagInput] = useState('หลังทาสกินแคร์');
  const [pendingPhoto, setPendingPhoto] = useState('');
  const [compareMode, setCompareMode] = useState(false);
  const [sliderPos, setSliderPos] = useState(50);
  const [beforeId, setBeforeId] = useState('');
  const [afterId, setAfterId] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) {
        setEntries(saved);
        if (saved.length >= 2) {
          setBeforeId(saved[saved.length - 1].id); // oldest
          setAfterId(saved[0].id); // newest
        }
      }
    } catch {
      setEntries([]);
    }
  }, [isOpen, storageKey]);

  const saveEntries = (next) => {
    setEntries(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next.slice(0, 20)));
    } catch {
      if (showToast) showToast('พื้นที่เก็บรูปในเครื่องเต็ม แนะนำลบรูปเก่าออกบางส่วนค่ะ', 'error');
    }
  };

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setPendingPhoto(dataUrl);
    } catch {
      if (showToast) showToast('ไม่สามารถอ่านไฟล์รูปภาพได้', 'error');
    }
    e.target.value = '';
  };

  const handleAddEntry = () => {
    if (!pendingPhoto) {
      if (showToast) showToast('กรุณาถ่ายหรือเลือกรูปผิวหน้าก่อนบันทึกค่ะ', 'error');
      return;
    }
    const now = new Date();
    const newEntry = {
      id: `gd_${Date.now()}`,
      dateLabel: now.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }),
      timeLabel: now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
      photo: pendingPhoto,
      tag: tagInput,
      note: noteInput.trim() || 'บันทึกผิวใสประจำวัน',
    };
    const next = [newEntry, ...entries];
    saveEntries(next);
    if (next.length >= 2) {
      setBeforeId(next[next.length - 1].id);
      setAfterId(next[0].id);
    }
    setPendingPhoto('');
    setNoteInput('');
    if (showToast) showToast('บันทึกรูปลงไดอารี่ผิวใสเรียบร้อยแล้ว ✨', 'success');
  };

  const handleDelete = (id) => {
    const next = entries.filter((e) => e.id !== id);
    saveEntries(next);
  };

  const beforeEntry = entries.find((e) => e.id === beforeId) || entries[entries.length - 1];
  const afterEntry = entries.find((e) => e.id === afterId) || entries[0];

  return (
    <div
      className="fixed inset-0 z-[105] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[92vh] bg-gradient-to-b from-[#f0fdfa] via-[#f8fafc] to-[#fff5f7] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-teal-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-500 via-emerald-500 to-pink-400 px-5 pt-5 pb-4 text-white relative shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95 transition-all"
            aria-label="ปิด"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-bold text-teal-100 uppercase tracking-wider mb-1">
            <Lock size={12} />
            <span>Private On-Device • เห็นเฉพาะคุณคนเดียว</span>
          </div>
          <h2 className="text-xl font-black tracking-tight">ไดอารี่ผิวใส 30 วัน (Glow Diary)</h2>
          <p className="text-xs text-white/90 mt-1">
            เก็บภาพผิวหน้า + โน้ตครีมที่ใช้ แล้วเลื่อนเทียบ Before–After ได้เอง
          </p>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-1.5 mt-3.5 bg-white/20 backdrop-blur-md p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setCompareMode(false)}
              className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1.5 ${
                !compareMode ? 'bg-white text-teal-700 shadow-xs' : 'text-white/90'
              }`}
            >
              <Camera size={13} /> บันทึก &amp; ไทม์ไลน์ ({entries.length})
            </button>
            <button
              type="button"
              onClick={() => setCompareMode(true)}
              className={`py-2 rounded-xl text-[11px] font-black transition-all flex items-center justify-center gap-1.5 ${
                compareMode ? 'bg-white text-pink-600 shadow-xs' : 'text-white/90'
              }`}
            >
              <SlidersHorizontal size={13} /> เทียบ Before–After
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 space-y-4">
          {!compareMode ? (
            <>
              {/* Add New Photo Entry */}
              <div className="bg-white rounded-3xl p-4 shadow-sm border border-teal-100 space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {pendingPhoto ? (
                  <div className="relative rounded-2xl overflow-hidden border border-teal-200 bg-slate-100">
                    <img src={pendingPhoto} alt="preview" className="w-full h-52 object-cover" />
                    <button
                      type="button"
                      onClick={() => setPendingPhoto('')}
                      className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-6 rounded-2xl border-2 border-dashed border-teal-200 bg-teal-50/50 hover:bg-teal-50 text-teal-700 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-[0.99]"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-teal-500 text-white flex items-center justify-center shadow-sm">
                      <Camera size={20} />
                    </div>
                    <span className="text-xs font-black">ถ่ายรูปหน้าสด / เลือกรูปวันนี้</span>
                    <span className="text-[10px] text-teal-600/80">เก็บบนเครื่องของคุณเท่านั้น ไม่เผยแพร่สาธารณะ</span>
                  </button>
                )}

                <div className="flex flex-wrap gap-1.5">
                  {['หลังทาสกินแคร์', 'หลังทำทรีตเมนต์ IRIS', 'หน้าสดตอนเช้า', 'ก่อนนอน'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTagInput(t)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black border transition-all ${
                        tagInput === t
                          ? 'bg-teal-500 text-white border-teal-500'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="โน้ตสั้นๆ เช่น ใช้เซรั่มลดฝ้า + กันแดด IRIS..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-teal-400"
                />

                <button
                  type="button"
                  onClick={handleAddEntry}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-95"
                >
                  <Plus size={15} /> บันทึกลงไดอารี่ผิวใส
                </button>
              </div>

              {/* Timeline List */}
              {entries.length === 0 ? (
                <div className="bg-white rounded-3xl p-6 text-center border border-slate-100">
                  <Sparkles size={28} className="mx-auto text-teal-300 mb-2" />
                  <p className="text-xs font-black text-slate-600">ยังไม่มีบันทึกภาพผิวหน้า</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    เริ่มถ่ายรูปแรกวันนี้ แล้วกลับมาถ่ายซ้ำในอีก 7–14 วันเพื่อเทียบความใสได้เลยค่ะ
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-3xl p-3 shadow-sm border border-slate-100 flex gap-3 items-center"
                    >
                      <img
                        src={item.photo}
                        alt={item.dateLabel}
                        className="w-20 h-20 rounded-2xl object-cover shrink-0 border border-slate-100"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-black text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">
                            Day {entries.length - idx}
                          </span>
                          <span className="text-[10px] text-slate-400 font-bold flex items-center gap-0.5">
                            <Calendar size={10} /> {item.dateLabel}
                          </span>
                        </div>
                        <p className="text-[10px] font-black text-pink-600 mt-1">{item.tag}</p>
                        <p className="text-xs text-slate-700 line-clamp-2 mt-0.5">{item.note}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="w-8 h-8 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 active:scale-95"
                        aria-label="ลบ"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            /* BEFORE - AFTER INTERACTIVE SLIDER */
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-pink-100 space-y-3.5">
              {entries.length < 2 ? (
                <div className="py-10 text-center space-y-2">
                  <SlidersHorizontal size={30} className="mx-auto text-pink-300" />
                  <p className="text-xs font-black text-slate-700">ต้องมีรูปอย่างน้อย 2 รูปเพื่อเทียบ Before–After ค่ะ</p>
                  <p className="text-[10px] text-slate-500">
                    กลับไปแท็บบันทึกเพื่อถ่ายรูปเพิ่มอีก {2 - entries.length} รูปนะคะ
                  </p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1">รูปก่อน (Before)</label>
                      <select
                        value={beforeEntry?.id || ''}
                        onChange={(e) => setBeforeId(e.target.value)}
                        className="w-full text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2"
                      >
                        {entries.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.dateLabel} • {e.tag}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 block mb-1">รูปหลัง (After)</label>
                      <select
                        value={afterEntry?.id || ''}
                        onChange={(e) => setAfterId(e.target.value)}
                        className="w-full text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2"
                      >
                        {entries.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.dateLabel} • {e.tag}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Interactive Split Image */}
                  <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-900 select-none border border-pink-200">
                    <img
                      src={afterEntry.photo}
                      alt="After"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                    >
                      <img
                        src={beforeEntry.photo}
                        alt="Before"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* Divider line */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none"
                      style={{ left: `${sliderPos}%` }}
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-pink-600 shadow-lg flex items-center justify-center font-black text-xs">
                        ⇄
                      </div>
                    </div>
                    <span className="absolute top-3 left-3 bg-black/55 text-white text-[10px] font-black px-2.5 py-1 rounded-full">
                      Before ({beforeEntry.dateLabel})
                    </span>
                    <span className="absolute top-3 right-3 bg-pink-500/90 text-white text-[10px] font-black px-2.5 py-1 rounded-full">
                      After ({afterEntry.dateLabel})
                    </span>
                  </div>

                  <div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={sliderPos}
                      onChange={(e) => setSliderPos(Number(e.target.value))}
                      className="w-full accent-pink-500"
                    />
                    <p className="text-center text-[10px] font-bold text-slate-400">
                      เลื่อนแถบซ้าย–ขวาเพื่อเปรียบเทียบความเปลี่ยนแปลงของผิว
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

