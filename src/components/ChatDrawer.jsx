import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  Image as ImageIcon,
  ShoppingBag,
  Package,
  Ticket,
  Loader2,
  Sparkles,
  ChevronRight,
  MapPin,
  Star,
  ExternalLink,
  Smile,
  Mic,
  AudioLines,
  Phone,
  PhoneCall,
  Video,
  Trash2,
} from 'lucide-react';
import { IRIS_STICKERS, STICKER_CATEGORIES, getStickerById, getRecentStickerIds, recordRecentSticker } from '../data/irisStickers';
import IrisStickerArt from './IrisStickerArt';
import ChatVoiceAudioBubble from './ChatVoiceAudioBubble';
import ChatVoiceCallOverlay from './ChatVoiceCallOverlay';
import { useChatVoiceTools } from '../hooks/useChatVoiceTools';
import {
  addDoc,
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  limit,
} from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import imageCompression from 'browser-image-compression';
import { db, storage } from '../config/firebase';
import { playIrisNotificationSound } from '../utils/irisSound';

const CUSTOMER_QUICK_CHIPS = [
  'สอบถามสินค้าแนะนำค่ะ',
  'ขอปรึกษาปัญหาผิวหน้าค่ะ',
  'ขอแผนที่/เส้นทางมาร้านค่ะ',
  'เช็กสถานะพัสดุของฉัน',
  'สอบถามคิวว่างจองบริการ',
  'สอบถามโปรโมชั่นวันนี้ค่ะ',
];

const formatTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
};

export default function ChatDrawer({
  isOpen,
  onClose,
  roomId,
  customerData,
  pendingProductCard,
  onClearPendingProduct,
  recentOrders = [],
  onOpenProductById,
  onGoToOrders,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [showOrderPicker, setShowOrderPicker] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [stickerCategory, setStickerCategory] = useState(() => (getRecentStickerIds().length > 0 ? 'recent' : 'all'));
  const [recentStickerIds, setRecentStickerIds] = useState(() => getRecentStickerIds());
  const [callTrigger, setCallTrigger] = useState(0);
  const [videoCallTrigger, setVideoCallTrigger] = useState(0);
  const [showCallMenu, setShowCallMenu] = useState(false);
  const [voiceAlert, setVoiceAlert] = useState('');
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const textInputRef = useRef(null);
  const lastMsgCountRef = useRef(0);
  const inputRef = useRef('');
  inputRef.current = input;

  // Auto-focus chat input when drawer opens so user can type right away
  useEffect(() => {
    if (!isOpen) return undefined;
    const t = setTimeout(() => {
      textInputRef.current?.focus();
    }, 120);
    return () => clearTimeout(t);
  }, [isOpen]);

  const notifyVoiceError = (msg) => {
    setVoiceAlert(String(msg || ''));
    setTimeout(() => setVoiceAlert(''), 4000);
  };

  // Subscribe messages in real-time
  useEffect(() => {
    if (!roomId) return undefined;
    const q = query(
      collection(db, 'chat_rooms', roomId, 'messages'),
      orderBy('createdAtIso', 'asc'),
      limit(120)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setMessages(list);
        if (lastMsgCountRef.current > 0 && list.length > lastMsgCountRef.current) {
          const newest = list[list.length - 1];
          if (newest?.sender === 'admin') {
            playIrisNotificationSound();
          }
        }
        lastMsgCountRef.current = list.length;
      },
      (err) => console.warn('Chat messages listener:', err?.message)
    );
    return () => unsub();
  }, [roomId]);

  // Clear unreadByCustomer when drawer is open & scroll to bottom
  useEffect(() => {
    if (!isOpen || !roomId) return;
    setDoc(doc(db, 'chat_rooms', roomId), { unreadByCustomer: 0 }, { merge: true }).catch(() => {});
    setTimeout(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    }, 80);
  }, [isOpen, messages.length, roomId]);

  const sendPayload = async ({ type = 'text', text = '', imageUrl = '', audioUrl = '', durationSec = 0, card = null }) => {
    if (!roomId) return;
    const nowIso = new Date().toISOString();
    const customerName = customerData?.isGuest
      ? 'ผู้เยี่ยมชม (Guest)'
      : String(customerData?.['ชื่อ'] || customerData?.name || customerData?.lineDisplayName || 'ลูกค้า IRIS');
    const customerPhone = customerData?.isGuest
      ? ''
      : String(customerData?.phone || customerData?.['เบอร์โทร'] || customerData?.['เบอร์โทรศัพท์'] || '').replace(/\D/g, '');
    const isRealPic = (u) => typeof u === 'string' && u.startsWith('http') && !u.includes('dicebear.com');
    const customerPhoto = customerData?.isGuest
      ? ''
      : [
          customerData?.imageUrl,
          customerData?.photoUrl,
          customerData?.lineProfilePic,
          customerData?.linePhotoUrl,
          customerData?.googlePhotoUrl,
          customerData?.applePhotoUrl,
        ].find(isRealPic) || '';
    const preview =
      type === 'image'
        ? '📷 ส่งรูปภาพ'
        : type === 'audio'
        ? `🎤 ข้อความเสียง (${durationSec || 1} วิ)`
        : type === 'call'
        ? text || '📞 สายสนทนาเสียง'
        : type === 'product'
        ? `🛍️ สอบถามสินค้า: ${card?.name || ''}`
        : type === 'order'
        ? `📦 สอบถามออเดอร์: ${card?.orderNo || ''}`
        : type === 'sticker'
        ? `${card?.emoji || '✨'} สติกเกอร์: ${card?.label || ''}`
        : text;

    await setDoc(
      doc(db, 'chat_rooms', roomId),
      {
        roomId,
        status: 'open',
        customerId: customerData?.isGuest ? '' : String(customerData?.id || ''),
        customerName,
        customerPhone,
        ...(customerPhoto ? { customerPhoto } : {}),
        lineUserId: customerData?.isGuest ? '' : String(customerData?.lineUserId || customerData?.lineUid || ''),
        isVip: Boolean(!customerData?.isGuest && customerData?.isApproved),
        branch: String(customerData?.branch || 'เฉวง'),
        lastMessage: preview.slice(0, 140),
        lastMessageType: type,
        lastSender: 'customer',
        lastMessageAtIso: nowIso,
        unreadByAdmin: increment(1),
        unreadByCustomer: 0,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    await addDoc(collection(db, 'chat_rooms', roomId, 'messages'), {
      sender: 'customer',
      senderName: customerName,
      type,
      text: String(text || ''),
      imageUrl: String(imageUrl || ''),
      audioUrl: String(audioUrl || ''),
      durationSec: Number(durationSec || 0),
      card: card || null,
      createdAt: serverTimestamp(),
      createdAtIso: nowIso,
    });
  };

  const voiceTools = useChatVoiceTools({
    storage,
    roomId,
    senderTag: 'customer',
    getInputText: () => inputRef.current,
    setInputText: setInput,
    onSendVoice: async ({ audioUrl, durationSec }) => {
      await sendPayload({ type: 'audio', text: 'ข้อความเสียง', audioUrl, durationSec });
    },
    onError: notifyVoiceError,
  });

  // Auto-send pending product inquiry card when opened from ProductDetailModal
  useEffect(() => {
    if (!isOpen || !pendingProductCard || !roomId) return;
    const card = {
      id: pendingProductCard.id || '',
      name: pendingProductCard.name || pendingProductCard.title || 'สินค้า IRIS',
      price: Number(pendingProductCard.price || 0),
      image: pendingProductCard.image || (Array.isArray(pendingProductCard.images) ? pendingProductCard.images[0] : '') || '',
    };
    onClearPendingProduct?.();
    sendPayload({
      type: 'product',
      text: `สอบถามรายละเอียดสินค้า "${card.name}" ค่ะ`,
      card,
    }).catch(() => {});
  }, [isOpen, pendingProductCard, roomId]);

  const handleSendText = async (e, customText = null) => {
    if (e?.preventDefault) e.preventDefault();
    if (voiceTools.isDictating) voiceTools.stopDictation();
    const txt = String(customText !== null ? customText : input).trim();
    if (!txt || sending) return;
    setSending(true);
    if (customText === null) setInput('');
    try {
      await sendPayload({ type: 'text', text: txt });
    } catch (err) {
      console.error('Send chat error:', err);
    } finally {
      setSending(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || uploadingImg) return;
    setUploadingImg(true);
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.45,
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      }).catch(() => file);
      const path = `chat_images/${roomId}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const sRef = storageRef(storage, path);
      await uploadBytes(sRef, compressed);
      const url = await getDownloadURL(sRef);
      await sendPayload({ type: 'image', text: 'ส่งรูปภาพ', imageUrl: url });
    } catch (err) {
      console.error('Chat image upload error:', err);
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSendOrderCard = async (order) => {
    setShowOrderPicker(false);
    const orderNo = order.orderNo || `#${String(order.id || '').slice(-6).toUpperCase()}`;
    await sendPayload({
      type: 'order',
      text: `สอบถามคำสั่งซื้อ ${orderNo} ค่ะ`,
      card: {
        orderId: order.id || '',
        orderNo,
        status: order.status || 'รอดำเนินการ',
        total: Number(order.total || order.finalTotal || order.price || 0),
      },
    }).catch(() => {});
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[125] bg-slate-950/60 backdrop-blur-xs flex justify-center items-end sm:items-center animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="w-full max-w-md h-[92dvh] sm:h-[85dvh] bg-slate-100 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#090e2c] via-[#16215a] to-[#0f1b4c] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/50 flex items-center justify-center text-amber-300 relative">
              <MessageCircle size={20} />
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#0f1b4c]" />
            </div>
            <div>
              <h2 className="text-sm font-black leading-tight">แชทกับผู้เชี่ยวชาญ IRIS</h2>
              <p className="text-[10.5px] text-amber-200/90 font-semibold">
                ตอบไว • ปรึกษาผิว • สอบถามสินค้า &amp; คิวจอง
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 relative">
            <button
              type="button"
              onClick={() => {
                setShowCallMenu(false);
                setVideoCallTrigger((v) => v + 1);
              }}
              className="h-8 px-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-white text-[11px] font-black flex items-center gap-1 shadow-xs cursor-pointer"
              aria-label="วิดีโอคอลตรวจผิว"
              title="วิดีโอคอลตรวจผิวหน้าทางไกลกับผู้เชี่ยวชาญ (ฟรี)"
            >
              <Video size={14} /> <span className="hidden sm:inline">ตรวจผิวสด</span>
            </button>
            <button
              type="button"
              onClick={() => setShowCallMenu((v) => !v)}
              className="h-8 px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-[11px] font-black flex items-center gap-1 shadow-xs cursor-pointer"
              aria-label="โทรหาคลินิก"
            >
              <PhoneCall size={14} /> โทร
            </button>
            {showCallMenu && (
              <div className="absolute right-10 top-10 z-20 w-60 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 p-1.5 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowCallMenu(false);
                    setVideoCallTrigger((v) => v + 1);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-teal-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center shrink-0">
                    <Video size={15} />
                  </span>
                  <div>
                    <div className="text-xs font-black text-slate-900">วิดีโอคอลตรวจผิว (ฟรี)</div>
                    <div className="text-[10px] text-slate-500">เปิดกล้องให้ผู้เชี่ยวชาญดูผิวหน้าสด</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCallMenu(false);
                    setCallTrigger((v) => v + 1);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 flex items-center gap-2.5 cursor-pointer"
                >
                  <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <PhoneCall size={15} />
                  </span>
                  <div>
                    <div className="text-xs font-black text-slate-900">โทรเสียงผ่านแชท (ฟรี)</div>
                    <div className="text-[10px] text-slate-500">คุยสดกับผู้เชี่ยวชาญผ่านเน็ต</div>
                  </div>
                </button>
                <a
                  href="tel:0631263471"
                  onClick={() => setShowCallMenu(false)}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-sky-50 flex items-center gap-2.5"
                >
                  <span className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                    <Phone size={15} />
                  </span>
                  <div>
                    <div className="text-xs font-black text-slate-900">โทรเบอร์สาขาสมุย</div>
                    <div className="text-[10px] text-slate-500">063-126-3471 (11:00–21:00)</div>
                  </div>
                </a>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center"
              aria-label="ปิดแชท"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Real-time Voice & Video Consultation Call Overlay */}
        <ChatVoiceCallOverlay
          db={db}
          roomId={roomId}
          role="customer"
          myName={
            customerData?.isGuest
              ? 'ผู้เยี่ยมชม (Guest)'
              : String(customerData?.['ชื่อ'] || customerData?.name || customerData?.lineDisplayName || 'ลูกค้า IRIS')
          }
          peerName="ผู้เชี่ยวชาญ IRIS"
          startCallTrigger={callTrigger}
          startVideoCallTrigger={videoCallTrigger}
          onCaptureSnapshot={async (blob) => {
            if (!blob || !roomId || !storage) return;
            const path = `chat_images/${roomId}/skin_call_${Date.now()}.jpg`;
            const sRef = storageRef(storage, path);
            await uploadBytes(sRef, blob, { contentType: 'image/jpeg' });
            const url = await getDownloadURL(sRef);
            await sendPayload({ type: 'image', imageUrl: url, text: '📸 ภาพผิวหน้าจากวิดีโอคอล' });
          }}
          onCallLogged={(summary) => sendPayload({ type: 'call', text: summary }).catch(() => {})}
          onError={notifyVoiceError}
        />

        {voiceAlert && (
          <div className="bg-rose-600 text-white text-[11px] font-bold px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
            <span>{voiceAlert}</span>
            <button type="button" onClick={() => setVoiceAlert('')} className="text-white/80">
              <X size={13} />
            </button>
          </div>
        )}

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
          {messages.length === 0 && (
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs text-center space-y-2.5">
              <div className="w-12 h-12 rounded-2xl bg-[#0f1b4c] text-amber-300 flex items-center justify-center mx-auto">
                <Sparkles size={22} />
              </div>
              <div className="text-sm font-black text-slate-900">สวัสดีค่ะ! ยินดีต้อนรับสู่ IRIS เกาะสมุย 💖</div>
              <p className="text-xs text-slate-500 leading-relaxed">
                สอบถามสินค้า วิธีใช้ครีม ปรึกษาผิวหน้า หรือเช็กสถานะออเดอร์ได้เลยค่ะ แตะหัวข้อด้านล่างเพื่อเริ่มแชทได้ทันที
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                {CUSTOMER_QUICK_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleSendText(null, chip)}
                    className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-950 text-[11px] font-bold transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => {
            const isMe = m.sender === 'customer';
            const stickerObj = m.type === 'sticker' ? (m.card || getStickerById(m.stickerId)) : null;
            if (m.type === 'sticker' && stickerObj) {
              return (
                <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  {!isMe && (
                    <span className="text-[10px] font-bold text-slate-500 mb-0.5 ml-1">
                      ✨ {m.senderName || 'เจ้าหน้าที่ IRIS'}
                    </span>
                  )}
                  <IrisStickerArt sticker={stickerObj} size="md" />
                  <span className="text-[10px] text-slate-400 mt-1 px-1">{formatTime(m.createdAtIso)}</span>
                </div>
              );
            }
            if (m.type === 'call') {
              return (
                <div key={m.id} className="flex justify-center">
                  <div className="px-3 py-1 rounded-full bg-slate-200/90 text-slate-700 text-[10.5px] font-bold flex items-center gap-1.5">
                    <PhoneCall size={11} className="text-emerald-600" />
                    <span>{m.text || 'สายสนทนาเสียง'}</span>
                    <span className="text-slate-400">• {formatTime(m.createdAtIso)}</span>
                  </div>
                </div>
              );
            }
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className="text-[10px] font-bold text-slate-500 mb-0.5 ml-1">
                    ✨ {m.senderName || 'เจ้าหน้าที่ IRIS'}
                  </span>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${
                    isMe
                      ? 'bg-[#0f1b4c] text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-sm'
                  }`}
                >
                  {m.type === 'audio' && m.audioUrl && (
                    <ChatVoiceAudioBubble
                      audioUrl={m.audioUrl}
                      durationSec={m.durationSec || 0}
                      isMine={isMe}
                    />
                  )}
                  {m.type === 'image' && m.imageUrl && (
                    <a href={m.imageUrl} target="_blank" rel="noreferrer" className="block mb-1">
                      <img
                        src={m.imageUrl}
                        alt="รูปภาพในแชท"
                        className="max-w-full max-h-56 rounded-xl object-cover border border-white/20"
                      />
                    </a>
                  )}

                  {m.type === 'product' && m.card && (
                    <button
                      type="button"
                      onClick={() => {
                        if (m.card.id) {
                          onClose?.();
                          onOpenProductById?.(m.card.id);
                        }
                      }}
                      className={`w-full text-left flex items-center gap-2.5 p-2 rounded-xl mb-1.5 border ${
                        isMe
                          ? 'bg-white/10 border-white/20 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    >
                      {m.card.image ? (
                        <img src={m.card.image} alt={m.card.name} className="w-12 h-12 rounded-lg object-cover shrink-0 bg-white" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                          <ShoppingBag size={18} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="text-[11.5px] font-black line-clamp-2 leading-snug">{m.card.name}</div>
                        {m.card.price > 0 && (
                          <div className={`text-xs font-black mt-0.5 ${isMe ? 'text-amber-300' : 'text-orange-600'}`}>
                            ฿{Number(m.card.price).toLocaleString()}
                          </div>
                        )}
                      </div>
                      <ChevronRight size={14} className="opacity-60 shrink-0" />
                    </button>
                  )}

                  {m.type === 'location' && m.card && (
                    <div className="p-3 rounded-xl mb-1.5 bg-teal-50 border border-teal-200 text-slate-900 space-y-2">
                      <div className="flex items-start gap-2">
                        <MapPin size={16} className="text-teal-600 shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-teal-950">{m.card.name}</div>
                          <div className="text-[10.5px] text-slate-600 mt-0.5">{m.card.address}</div>
                          <div className="text-[10.5px] font-bold text-teal-700 mt-0.5">{m.card.hours}</div>
                        </div>
                      </div>
                      <a
                        href={m.card.mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-black text-[11px] flex items-center justify-center gap-1.5"
                      >
                        <MapPin size={13} /> เปิดนำทาง Google Maps <ExternalLink size={11} />
                      </a>
                    </div>
                  )}

                  {m.type === 'review' && m.card && (
                    <div className="p-3 rounded-xl mb-1.5 bg-amber-50 border border-amber-200 text-slate-900 space-y-2">
                      <div className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                        <Star size={14} className="fill-amber-400 text-amber-500 shrink-0" /> {m.card.title}
                      </div>
                      <a
                        href={m.card.reviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-black text-[11px] flex items-center justify-center gap-1.5"
                      >
                        <Star size={13} className="fill-white" /> เขียนรีวิวบน Google Maps <ExternalLink size={11} />
                      </a>
                    </div>
                  )}

                  {m.type === 'order' && m.card && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose?.();
                        onGoToOrders?.();
                      }}
                      className={`w-full text-left flex items-center gap-2.5 p-2 rounded-xl mb-1.5 border ${
                        isMe
                          ? 'bg-white/10 border-white/20 text-white'
                          : 'bg-orange-50 border-orange-200 text-slate-900'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg bg-orange-500 text-white flex items-center justify-center shrink-0">
                        <Package size={18} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11.5px] font-black">ออเดอร์ {m.card.orderNo}</div>
                        <div className={`text-[10.5px] ${isMe ? 'text-amber-200' : 'text-slate-600'}`}>
                          {m.card.status} {m.card.total > 0 ? `• ฿${Number(m.card.total).toLocaleString()}` : ''}
                        </div>
                      </div>
                      <ChevronRight size={14} className="opacity-60 shrink-0" />
                    </button>
                  )}

                  {m.type === 'coupon' && m.card && (
                    <div className="p-2.5 rounded-xl mb-1.5 bg-gradient-to-r from-rose-500 to-orange-500 text-white">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold opacity-90">
                        <Ticket size={12} /> คูปองพิเศษจาก IRIS
                      </div>
                      <div className="text-base font-black tracking-wider mt-0.5">{m.card.couponCode}</div>
                      {m.card.desc && <div className="text-[10.5px] opacity-95 mt-0.5">{m.card.desc}</div>}
                    </div>
                  )}

                  {m.text && m.type !== 'image' && m.type !== 'audio' && (
                    <p className="text-[13px] leading-relaxed whitespace-pre-wrap break-words">{m.text}</p>
                  )}
                </div>
                <span className="text-[9.5px] text-slate-400 mt-0.5 px-1">{formatTime(m.createdAtIso)}</span>
              </div>
            );
          })}
        </div>

        {/* Order Picker Strip */}
        {showOrderPicker && (
          <div className="bg-white border-t border-slate-200 p-2.5 max-h-44 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-black text-slate-700">เลือกคำสั่งซื้อเพื่อส่งเข้าแชท</span>
              <button type="button" onClick={() => setShowOrderPicker(false)} className="text-slate-400 text-xs font-bold">
                ปิด
              </button>
            </div>
            {recentOrders.length === 0 ? (
              <div className="text-xs text-slate-400 py-3 text-center">ยังไม่มีคำสั่งซื้อล่าสุด</div>
            ) : (
              <div className="space-y-1.5">
                {recentOrders.slice(0, 6).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => handleSendOrderCard(o)}
                    className="w-full text-left p-2 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-black text-slate-800">{o.orderNo || `#${String(o.id).slice(-6)}`}</div>
                      <div className="text-[10px] text-slate-500">{o.status || 'รอดำเนินการ'}</div>
                    </div>
                    <span className="font-black text-orange-600">
                      ฿{Number(o.total || o.finalTotal || o.price || 0).toLocaleString()}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Sticker Picker Drawer (Custom IRIS Stickers + Recent) */}
        {showStickerPicker && (
          <div className="bg-white border-t border-slate-200 p-2.5 max-h-60 overflow-y-auto shrink-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setStickerCategory('recent')}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                    stickerCategory === 'recent'
                      ? 'bg-[#0f1b4c] text-amber-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  🕒 ล่าสุด ({recentStickerIds.length})
                </button>
                {STICKER_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setStickerCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                      stickerCategory === cat.id
                        ? 'bg-[#0f1b4c] text-amber-300'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setShowStickerPicker(false)} className="text-slate-400 text-xs font-bold shrink-0">
                ปิด
              </button>
            </div>
            {(() => {
              const displayedStickers =
                stickerCategory === 'recent'
                  ? recentStickerIds.map((rid) => getStickerById(rid)).filter(Boolean)
                  : IRIS_STICKERS.filter((s) => stickerCategory === 'all' || s.category === stickerCategory);
              if (displayedStickers.length === 0) {
                return (
                  <div className="py-5 text-center text-xs text-slate-400">
                    ยังไม่มีสติกเกอร์ที่ใช้ล่าสุด ลองเลือกส่งจากหมวดอื่นดูก่อนนะคะ ✨
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-4 gap-1.5">
                  {displayedStickers.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={async () => {
                        setShowStickerPicker(false);
                        setRecentStickerIds(recordRecentSticker(s.id));
                        await sendPayload({
                          type: 'sticker',
                          text: `${s.emoji} ${s.label}`,
                          card: {
                            id: s.id,
                            emoji: s.emoji,
                            accent: s.accent,
                            label: s.label,
                            sub: s.sub,
                            gradient: s.gradient,
                            ring: s.ring,
                          },
                        });
                        textInputRef.current?.focus();
                      }}
                      className="rounded-2xl p-1.5 bg-slate-50/90 hover:bg-amber-50 border border-slate-100 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                    >
                      <IrisStickerArt sticker={s} size="sm" />
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* Speech-to-Text Active Banner */}
        {voiceTools.isDictating && (
          <div className="bg-rose-50 border-t border-rose-200 px-3 py-2 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 text-[11px] font-black text-rose-700 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
              <span className="truncate">กำลังฟังเสียงพูด... พูดได้เลยค่ะ</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  voiceTools.stopDictation();
                  voiceTools.setDictationLang((l) => (l === 'th-TH' ? 'en-US' : 'th-TH'));
                }}
                className="px-2 py-0.5 rounded-lg bg-white border border-rose-200 text-[10px] font-black text-rose-700"
              >
                {voiceTools.dictationLang === 'th-TH' ? '🇹🇭 ไทย' : '🇬🇧 EN'}
              </button>
              <button
                type="button"
                onClick={voiceTools.stopDictation}
                className="px-2 py-0.5 rounded-lg bg-rose-600 text-white text-[10px] font-black"
              >
                หยุด
              </button>
            </div>
          </div>
        )}

        {/* Input Composer */}
        {voiceTools.isRecordingVoice ? (
          <div className="bg-rose-50 border-t border-rose-200 px-3 py-2.5 pb-safe flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
              <span className="text-xs font-black text-rose-700 tabular-nums">
                อัดเสียง {Math.floor(voiceTools.recordingSec / 60)}:
                {String(voiceTools.recordingSec % 60).padStart(2, '0')}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={voiceTools.cancelVoiceRecording}
                className="px-2.5 h-9 rounded-xl bg-white border border-rose-200 text-rose-600 font-black text-xs flex items-center gap-1"
              >
                <Trash2 size={14} /> ยกเลิก
              </button>
              <button
                type="button"
                onClick={voiceTools.stopAndSendVoice}
                className="px-3.5 h-9 rounded-xl bg-emerald-600 text-white font-black text-xs flex items-center gap-1 shadow-xs"
              >
                <Send size={13} /> ส่งเสียง
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSendText} className="bg-white border-t border-slate-200 px-2.5 py-2.5 pb-safe flex items-center gap-1.5 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingImg}
              onClick={() => fileInputRef.current?.click()}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
              title="ส่งรูปภาพ"
            >
              {uploadingImg ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={17} />}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowStickerPicker(false);
                setShowOrderPicker((v) => !v);
              }}
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                showOrderPicker ? 'bg-orange-500 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
              title="ส่งการ์ดคำสั่งซื้อ"
            >
              <Package size={17} />
            </button>
            <div className="flex-1 min-w-0 bg-slate-100 rounded-2xl pl-3.5 pr-1 py-1 flex items-center gap-0.5 focus-within:ring-2 focus-within:ring-[#0f1b4c]/30">
              <input
                ref={textInputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="พิมพ์ข้อความ..."
                className="flex-1 min-w-0 bg-transparent py-1 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setShowOrderPicker(false);
                  setShowStickerPicker((v) => !v);
                }}
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  showStickerPicker ? 'bg-amber-400 text-[#090e2c]' : 'text-slate-500 hover:bg-slate-200/80'
                }`}
                title="ส่งสติกเกอร์ IRIS (71 แบบ)"
              >
                <Smile size={17} />
              </button>
              <button
                type="button"
                onClick={voiceTools.toggleDictation}
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                  voiceTools.isDictating ? 'bg-rose-500 text-white animate-pulse' : 'text-slate-500 hover:bg-slate-200/80'
                }`}
                title="พูดแปลงเป็นข้อความ"
              >
                <Mic size={16} />
              </button>
            </div>
            {input.trim() ? (
              <button
                type="submit"
                disabled={sending}
                className="w-9 h-9 rounded-xl bg-[#0f1b4c] hover:bg-[#16215a] text-amber-300 flex items-center justify-center shrink-0 disabled:opacity-40"
                aria-label="ส่งข้อความ"
              >
                <Send size={15} />
              </button>
            ) : (
              <button
                type="button"
                disabled={voiceTools.uploadingVoice}
                onClick={voiceTools.startVoiceRecording}
                className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shrink-0"
                title="อัดและส่งข้อความเสียง"
                aria-label="อัดข้อความเสียง"
              >
                {voiceTools.uploadingVoice ? <Loader2 size={15} className="animate-spin" /> : <AudioLines size={16} />}
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

