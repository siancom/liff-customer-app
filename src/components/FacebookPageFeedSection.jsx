import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';
import { onSnapshot } from 'firebase/firestore';

const DEFAULT_FB_PAGE_URL = 'https://www.facebook.com/iriskhosamui';

export default function FacebookPageFeedSection({ getAppDoc }) {
  const [pageUrl, setPageUrl] = useState(DEFAULT_FB_PAGE_URL);
  const [expanded, setExpanded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [frameWidth, setFrameWidth] = useState(340);
  const containerRef = useRef(null);

  // รองรับเปลี่ยนลิงก์เพจจาก Firestore (app_settings/social.facebookPageUrl) ได้ในอนาคต
  useEffect(() => {
    if (!getAppDoc) return undefined;
    try {
      const unsub = onSnapshot(
        getAppDoc('app_settings', 'social'),
        (snap) => {
          if (snap.exists()) {
            const url = String(snap.data()?.facebookPageUrl || '').trim();
            if (url && /^https?:\/\//i.test(url)) setPageUrl(url);
          }
        },
        () => {}
      );
      return () => unsub();
    } catch {
      return undefined;
    }
  }, [getAppDoc]);

  useEffect(() => {
    const measure = () => {
      if (!containerRef.current) return;
      const w = Math.floor(containerRef.current.clientWidth || 340);
      setFrameWidth(Math.max(280, Math.min(500, w)));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const iframeHeight = expanded ? 720 : 460;
  const pluginSrc = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(
    pageUrl
  )}&tabs=timeline&width=${frameWidth}&height=${iframeHeight}&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false`;

  return (
    <div className="mt-6 bg-white rounded-[26px] border border-blue-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-[#1877F2] via-[#166FE5] to-[#0E5FD8] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" aria-hidden="true">
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
            </svg>
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black leading-tight truncate">
              อัปเดตจากเพจ IRIS เกาะสมุย
            </h3>
            <p className="text-[10px] text-blue-100 truncate">
              ฟีดโพสต์ล่าสุด โปรโมชั่น &amp; รีวิวจาก Facebook ร้าน
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            title="โหลดฟีดใหม่"
          >
            <RefreshCw size={14} />
          </button>
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-xl bg-white text-[#1877F2] text-[10px] font-black inline-flex items-center gap-1 shadow-xs hover:bg-blue-50 transition-colors"
          >
            <span>เปิดเพจ</span>
            <ExternalLink size={11} />
          </a>
        </div>
      </div>

      {/* Facebook Page Plugin Iframe */}
      <div className="p-3 bg-slate-50/70">
        <div
          ref={containerRef}
          className="w-full flex justify-center overflow-hidden rounded-2xl bg-white border border-slate-200/80 shadow-2xs"
        >
          <iframe
            key={`${reloadKey}-${frameWidth}-${expanded}`}
            title="IRIS Clinic Koh Samui Facebook Feed"
            src={pluginSrc}
            width={frameWidth}
            height={iframeHeight}
            style={{ border: 'none', overflow: 'hidden', maxWidth: '100%' }}
            scrolling="yes"
            frameBorder="0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          />
        </div>

        {/* Footer Controls */}
        <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer"
          >
            {expanded ? (
              <>
                <ChevronUp size={13} /> ย่อหน้าต่างฟีด
              </>
            ) : (
              <>
                <ChevronDown size={13} /> ขยายดูโพสต์เพิ่ม
              </>
            )}
          </button>
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-bold text-[#1877F2] hover:underline inline-flex items-center gap-1"
          >
            หากไม่แสดงภาพ กดเปิดดูบน Facebook โดยตรง <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </div>
  );
}
