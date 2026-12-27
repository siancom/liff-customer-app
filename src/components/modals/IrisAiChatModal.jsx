import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Sparkles,
  Send,
  Camera,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  Calendar,
  ShoppingBag,
  Trash2,
  Search,
} from 'lucide-react';

const AI_CHAT_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisAiChat';

const QUICK_PROMPTS = [
  { label: '📸 ถ่ายรูป/อัปโหลดหาสินค้า', action: 'photo' },
  { label: '✨ แนะนำครีมลดฝ้า หน้าใส', text: 'มีปัญหาฝ้า กระ หน้าหมองคล้ำ แนะนำครีมหรือคอร์สของร้าน IRIS หน่อยค่ะ' },
  { label: '🧴 ผิวมันเป็นสิวใช้อะไรดี', text: 'ผิวมันเป็นสิวง่าย ควรใช้ผลิตภัณฑ์ตัวไหนของ IRIS ดีคะ' },
  { label: '⏰ ร้านเปิดกี่โมง & จองคิว', text: 'ศูนย์ความงามไอริส เกาะสมุย เปิดวันไหน กี่โมง และจองคิวยังไงคะ' },
];

function compressImage(file, maxWidth = 768, quality = 0.78) {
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

function extractProductDisplay(item) {
  if (!item) return null;
  const id = String(item.id || item['รหัส'] || item['รหัสคอส'] || item.code || '');
  const sku = String(item.sku || item.SKU || item['รหัสสินค้า'] || item['รหัส'] || item.code || item['รหัสคอส'] || id || '').trim();
  const name = String(
    item.name || item['ชื่อสินค้า'] || item['ชื่อคอส'] || item.col_2 || item.col_4 || ''
  ).trim();
  const rawPrice =
    item.price ||
    item['ราคาขายเต็ม'] ||
    item['ราคาขาย'] ||
    item['ราคา'] ||
    item.col_6 ||
    item.col_5 ||
    0;
  const price = parseFloat(String(rawPrice).replace(/,/g, '').replace(/[^\d.-]/g, '')) || 0;
  const image =
    item.image ||
    item['รูปภาพ'] ||
    item.firebaseImageUrl ||
    item.col_13 ||
    (Array.isArray(item.images) ? item.images[0] : '') ||
    '';
  const category = String(item.category || item['ประเภท'] || item.itemCategory || 'สินค้า/คอร์ส IRIS');
  return { id, sku, name, price, image, category, raw: item };
}

export default function IrisAiChatModal({
  isOpen,
  onClose,
  customerData,
  dbProducts = [],
  allShopMasterCourses = [],
  onSelectProduct,
  onOpenAdminChat,
  onGoToBooking,
  onNavigateShop,
  showToast,
}) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'สวัสดีค่ะ น้องไอริส AI ยินดีดูแล 24 ชม. ค่ะ ✨\nพิมพ์ปรึกษาปัญหาผิว ถามหาคอร์ส/ครีม หรือแตะไอคอนกล้อง 📸 เพื่อส่งรูปผลิตภัณฑ์ให้น้องไอริสช่วยค้นหาสินค้าในร้านได้เลยนะคะ',
      matchedProducts: [],
      detectedItem: '',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [pendingImage, setPendingImage] = useState('');
  const [sending, setSending] = useState(false);

  const fileInputRef = useRef(null);
  const scrollEndRef = useRef(null);

  // Build unified compact catalog + lookup map
  const { catalogList, productMap } = useMemo(() => {
    const map = new Map();
    const list = [];
    const combined = [...(dbProducts || []), ...(allShopMasterCourses || [])];
    for (const item of combined) {
      const p = extractProductDisplay(item);
      if (!p || !p.id || !p.name || map.has(p.id)) continue;
      map.set(p.id, p);
      list.push({
        id: p.id,
        sku: p.sku,
        name: p.name.slice(0, 90),
        price: p.price,
        category: p.category.slice(0, 35),
      });
    }
    return { catalogList: list.slice(0, 90), productMap: map };
  }, [dbProducts, allShopMasterCourses]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  }, [isOpen, messages, sending]);

  if (!isOpen) return null;

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImage(file);
      setPendingImage(dataUrl);
    } catch {
      if (showToast) showToast('ไม่สามารถอ่านไฟล์รูปภาพได้ค่ะ', 'error');
    }
    e.target.value = '';
  };

  const handleSend = async (overrideText = null, overrideImg = null) => {
    const textToSend = (overrideText !== null ? overrideText : inputText).trim();
    const imgToSend = overrideImg !== null ? overrideImg : pendingImage;
    if ((!textToSend && !imgToSend) || sending) return;

    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: textToSend || '📸 ช่วยค้นหาสินค้าจากรูปนี้ให้หน่อยค่ะ',
      image: imgToSend || '',
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputText('');
    setPendingImage('');
    setSending(true);

    try {
      const historyPayload = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch(AI_CHAT_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          imageBase64: imgToSend,
          imageMimeType: 'image/jpeg',
          history: historyPayload,
          customerName: customerData?.nickname || customerData?.name || 'คุณลูกค้า',
          catalog: catalogList,
        }),
      });

      const data = await res.json();
      if (!data?.ok) {
        throw new Error(data?.error || 'เชื่อมต่อ AI ไม่สำเร็จ');
      }

      const matchedProducts = (data.matchedProductIds || [])
        .map((id) => productMap.get(String(id)))
        .filter(Boolean);

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          detectedItem: data.detectedItem || '',
          matchedProducts,
          suggestedActions: data.suggestedActions || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: `ขออภัยค่ะ ตอนนี้น้องไอริส AI ขัดข้องชั่วคราว (${err.message || 'กรุณาลองใหม่'}) สามารถกดปุ่ม "คุยกับแอดมินจริง" ด้านล่างได้เลยนะคะ`,
          matchedProducts: [],
          suggestedActions: ['admin_chat'],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: 'เริ่มบทสนทนาใหม่แล้วค่ะ ✨ พิมพ์ถามเรื่องผิวหรือส่งรูปค้นหาสินค้าได้เลยนะคะ',
        matchedProducts: [],
        detectedItem: '',
      },
    ]);
    setPendingImage('');
    setInputText('');
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-[90vh] sm:h-[85vh] bg-gradient-to-b from-[#faf5ff] via-[#fff9fb] to-[#f0fdfa] rounded-t-[32px] sm:rounded-[32px] shadow-2xl border border-purple-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 px-5 pt-4 pb-3.5 text-white shrink-0 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-xl shadow-xs border border-white/30">
                ✨
              </div>
              <div>
                <h2 className="text-base font-black leading-tight flex items-center gap-1.5">
                  <span>น้องไอริส AI</span>
                  <span className="text-[9px] bg-emerald-400/90 text-emerald-950 px-2 py-0.5 rounded-full font-black">
                    24 ชม.
                  </span>
                </h2>
                <p className="text-[11px] text-purple-100">ผู้ช่วยดูแลผิว &amp; ค้นหาสินค้าจากรูปภาพ</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetChat}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white active:scale-95"
                title="เริ่มแชตใหม่"
              >
                <Trash2 size={15} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white active:scale-95"
                aria-label="ปิด"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Prompts Strip */}
        <div className="px-3 py-2 bg-white/80 border-b border-purple-100 flex gap-1.5 overflow-x-auto scrollbar-hide shrink-0">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => {
                if (q.action === 'photo') {
                  fileInputRef.current?.click();
                } else {
                  handleSend(q.text, '');
                }
              }}
              className="px-3 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 text-[11px] font-bold whitespace-nowrap active:scale-95 transition-all"
            >
              {q.label}
            </button>
          ))}
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {messages.map((m) => {
            const isUser = m.role === 'user';
            return (
              <div key={m.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[86%] rounded-3xl px-4 py-3 shadow-xs text-xs leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-md'
                      : 'bg-white text-slate-800 border border-purple-100 rounded-bl-md'
                  }`}
                >
                  {m.image && (
                    <img
                      src={m.image}
                      alt="uploaded"
                      className="w-44 h-44 object-cover rounded-2xl mb-2 border border-white/40"
                    />
                  )}
                  {m.detectedItem && (
                    <div className="mb-2 inline-flex items-center gap-1 bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-black px-2.5 py-1 rounded-full">
                      <Search size={10} /> ตรวจพบจากรูป: {m.detectedItem}
                    </div>
                  )}
                  <p>{m.text}</p>
                </div>

                {/* Matched Products Carousel */}
                {!isUser && Array.isArray(m.matchedProducts) && m.matchedProducts.length > 0 && (
                  <div className="mt-2 w-full space-y-2">
                    <p className="text-[10px] font-black text-purple-700 pl-1 flex items-center gap-1">
                      <Sparkles size={11} /> สินค้า/คอร์สที่แนะนำจากร้าน IRIS ({m.matchedProducts.length})
                    </p>
                    <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-2.5 py-1.5 text-[10px] font-bold text-amber-800 leading-snug">
                      📦 กรุณาเช็ครหัสสินค้า (SKU) ข้างกล่องหรือบนผลิตภัณฑ์เทียบกับรหัสด้านล่าง เพื่อให้ตรงตามที่ต้องการนะคะ
                    </div>
                    <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
                      {m.matchedProducts.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            if (onSelectProduct) {
                              onClose();
                              onSelectProduct(p.raw);
                            }
                          }}
                          className="w-44 shrink-0 bg-white rounded-2xl border border-purple-100 shadow-xs overflow-hidden cursor-pointer active:scale-95 transition-all"
                        >
                          <div className="h-24 bg-slate-100 overflow-hidden relative">
                            {p.image ? (
                              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl bg-gradient-to-br from-purple-50 to-pink-50">
                                🧴
                              </div>
                            )}
                            {p.sku && (
                              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[9px] font-black tracking-wide">
                                SKU: {p.sku}
                              </span>
                            )}
                          </div>
                          <div className="p-2.5">
                            {p.sku && (
                              <div className="text-[9.5px] font-black text-purple-700 bg-purple-50 border border-purple-100 rounded-md px-1.5 py-0.5 inline-block mb-1">
                                รหัส SKU: {p.sku}
                              </div>
                            )}
                            <p className="text-[11px] font-black text-slate-800 line-clamp-2 leading-snug">
                              {p.name}
                            </p>
                            <div className="flex items-center justify-between mt-1.5">
                              <span className="text-xs font-black text-teal-600">
                                {p.price > 0 ? `฿${p.price.toLocaleString()}` : 'ดูรายละเอียด'}
                              </span>
                              <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                                ดูสินค้า
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Suggested Action Buttons */}
                {!isUser && Array.isArray(m.suggestedActions) && m.suggestedActions.length > 0 && m.id !== 'welcome' && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {onOpenAdminChat && m.suggestedActions.includes('admin_chat') && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAdminChat();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-teal-200 text-teal-700 text-[10px] font-black flex items-center gap-1 shadow-2xs active:scale-95"
                      >
                        <MessageCircle size={12} /> คุยกับแอดมินจริง
                      </button>
                    )}
                    {onGoToBooking && m.suggestedActions.includes('booking') && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onGoToBooking();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 text-[10px] font-black flex items-center gap-1 shadow-2xs active:scale-95"
                      >
                        <Calendar size={12} /> จองคิวเลย
                      </button>
                    )}
                    {onNavigateShop && m.suggestedActions.includes('shop') && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigateShop();
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-purple-200 text-purple-700 text-[10px] font-black flex items-center gap-1 shadow-2xs active:scale-95"
                      >
                        <ShoppingBag size={12} /> ดูร้านค้าทั้งหมด
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start">
              <div className="bg-white border border-purple-100 rounded-3xl rounded-bl-md px-4 py-3 text-xs text-purple-600 font-bold flex items-center gap-2 shadow-xs">
                <Loader2 size={14} className="animate-spin" />
                <span>น้องไอริส AI กำลังวิเคราะห์และค้นหาข้อมูลให้ค่ะ...</span>
              </div>
            </div>
          )}
          <div ref={scrollEndRef} />
        </div>

        {/* Pending Image Preview */}
        {pendingImage && (
          <div className="px-4 py-2 bg-purple-50 border-t border-purple-100 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <img src={pendingImage} alt="pending" className="w-12 h-12 rounded-xl object-cover border border-purple-200" />
              <div className="text-[11px] font-bold text-purple-900">
                <p>แนบรูปภาพพร้อมค้นหาสินค้าแล้ว</p>
                <p className="text-[10px] text-purple-500">พิมพ์คำถามเพิ่ม หรือกดส่งได้เลยค่ะ</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPendingImage('')}
              className="w-7 h-7 rounded-full bg-white text-slate-500 flex items-center justify-center border border-purple-200"
            >
              <X size={13} />
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-3 bg-white border-t border-purple-100 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelected}
            className="hidden"
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-10 h-10 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-600 border border-purple-200 flex items-center justify-center shrink-0 active:scale-95"
              title="ถ่ายรูปหรือเลือกรูปค้นหาสินค้า"
            >
              <Camera size={18} />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="พิมพ์ถามน้องไอริส หรือส่งรูปหาสินค้า..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-purple-400"
            />
            <button
              type="submit"
              disabled={sending || (!inputText.trim() && !pendingImage)}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-sm disabled:opacity-40 active:scale-95"
              aria-label="ส่งข้อความ"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

