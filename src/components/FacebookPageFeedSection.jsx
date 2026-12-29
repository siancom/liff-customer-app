import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, RefreshCw, Sparkles, Clock, ChevronRight, ThumbsUp } from 'lucide-react';

const DEFAULT_FB_PAGE_URL = 'https://www.facebook.com/iriskhosamui';
const FB_FEED_API_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/irisFacebookFeed';

function formatThaiDateShort(isoStr) {
  if (!isoStr) return 'อัปเดตล่าสุด';
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return 'อัปเดตล่าสุด';
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
  } catch {
    return 'อัปเดตล่าสุด';
  }
}

export default function FacebookPageFeedSection({
  marketingPromotions = [],
  dbReviews = [],
  dbArticles = [],
  onSelectPromo,
  onSelectArticleOrReview,
}) {
  const [pageUrl, setPageUrl] = useState(DEFAULT_FB_PAGE_URL);
  const [fbPosts, setFbPosts] = useState([]);
  const [feedSource, setFeedSource] = useState('loading'); // 'loading' | 'facebook_graph' | 'fallback'
  const [refreshing, setRefreshing] = useState(false);

  const loadFeed = async (force = false) => {
    setRefreshing(true);
    try {
      const url = force ? `${FB_FEED_API_URL}?refresh=1` : FB_FEED_API_URL;
      const res = await fetch(url);
      const json = await res.json().catch(() => ({}));
      if (json.pageUrl) setPageUrl(json.pageUrl);
      if (json.ok && json.source === 'facebook_graph' && Array.isArray(json.posts) && json.posts.length > 0) {
        setFbPosts(json.posts);
        setFeedSource('facebook_graph');
      } else {
        setFbPosts([]);
        setFeedSource('fallback');
      }
    } catch {
      setFbPosts([]);
      setFeedSource('fallback');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadFeed(false);
  }, []);

  // ฟีด Native จากโปรโมชั่น + รีวิว + บทความของร้าน (แสดงรูปชัด 100% ทุกเครื่องระหว่างยังไม่ได้ใส่ Facebook Page Token)
  const nativeClinicPosts = useMemo(() => {
    const items = [];
    (marketingPromotions || []).forEach((p, idx) => {
      if (p?.active === false) return;
      const img = p.imageUrl || p.image || p.bannerUrl || '';
      if (!img && !p.title && !p.desc) return;
      items.push({
        id: `promo-${p.id || idx}`,
        kind: 'promo',
        badge: '🔥 โปรโมชั่นร้าน',
        title: String(p.title || p.name || 'โปรโมชั่นพิเศษจาก IRIS เกาะสมุย'),
        message: String(p.desc || p.description || p.subtitle || '').trim(),
        imageUrl: img,
        dateLabel: formatThaiDateShort(p.updatedAt || p.createdAt),
        raw: p,
      });
    });

    (dbReviews || []).slice(0, 4).forEach((r, idx) => {
      const img = r.afterPhoto || r.imageUrl || r.photoUrl || r.image || (Array.isArray(r.photos) ? r.photos[0] : '') || '';
      if (!img && !r.comment && !r.title) return;
      items.push({
        id: `review-${r.id || idx}`,
        kind: 'review',
        badge: '⭐ รีวิวลูกค้าจริง',
        title: String(r.title || r.serviceName || r.customerName || 'รีวิวจากลูกค้า IRIS เกาะสมุย'),
        message: String(r.comment || r.reviewText || r.summary || '').trim(),
        imageUrl: img,
        dateLabel: formatThaiDateShort(r.createdAt || r.date),
        raw: { ...r, type: 'review' },
      });
    });

    (dbArticles || []).slice(0, 3).forEach((a, idx) => {
      const img = a.coverImage || a.imageUrl || a.image || '';
      if (!img && !a.title) return;
      items.push({
        id: `article-${a.id || idx}`,
        kind: 'article',
        badge: '✨ เคล็ดลับผิวใส',
        title: String(a.title || 'บทความดูแลผิวจาก IRIS Clinic'),
        message: String(a.excerpt || a.summary || '').trim(),
        imageUrl: img,
        dateLabel: formatThaiDateShort(a.updatedAt || a.createdAt),
        raw: { ...a, type: 'article' },
      });
    });

    return items.slice(0, 8);
  }, [marketingPromotions, dbReviews, dbArticles]);

  const isGraphLive = feedSource === 'facebook_graph' && fbPosts.length > 0;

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
            <h3 className="text-xs sm:text-sm font-black leading-tight truncate flex items-center gap-1.5">
              <span>อัปเดตจากเพจ IRIS เกาะสมุย</span>
              {isGraphLive && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/20 text-white font-bold">
                  LIVE FB
                </span>
              )}
            </h3>
            <p className="text-[10px] text-blue-100 truncate">
              {isGraphLive ? 'ซิงก์โพสต์ล่าสุดจาก Facebook เพจร้านอัตโนมัติ' : 'โปรโมชั่น รีวิว และอัปเดตล่าสุดจากเพจร้าน'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadFeed(true)}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
            title="รีเฟรชฟีด"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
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

      {/* Native Cards Carousel */}
      <div className="p-3.5 bg-slate-50/70 space-y-3">
        {isGraphLive ? (
          <div className="flex overflow-x-auto gap-3 pb-1 scrollbar-hide snap-x">
            {fbPosts.map((post) => (
              <a
                key={post.id}
                href={post.permalinkUrl || pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-[260px] shrink-0 snap-start bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col hover:border-blue-300 transition-all"
              >
                {post.imageUrl && (
                  <div className="w-full h-40 bg-slate-100 overflow-hidden">
                    <img
                      src={post.imageUrl}
                      alt="โพสต์จากเพจ IRIS เกาะสมุย"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-1">
                      <span className="text-[#1877F2]">IRIS Clinic เกาะสมุย</span>
                      <span className="flex items-center gap-0.5">
                        <Clock size={10} /> {formatThaiDateShort(post.createdTime)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed line-clamp-3">
                      {post.message || 'คลิกเพื่อดูรายละเอียดโพสต์ล่าสุดบนเพจ Facebook ร้าน'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-black text-[#1877F2]">
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp size={12} /> ดูโพสต์บน Facebook
                    </span>
                    <ChevronRight size={13} />
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : nativeClinicPosts.length > 0 ? (
          <div className="flex overflow-x-auto gap-3 pb-1 scrollbar-hide snap-x">
            {nativeClinicPosts.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  if (item.kind === 'promo' && onSelectPromo) {
                    onSelectPromo(item.raw);
                  } else if (onSelectArticleOrReview) {
                    onSelectArticleOrReview(item.raw);
                  }
                }}
                className="w-[255px] shrink-0 snap-start bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden flex flex-col cursor-pointer hover:border-blue-300 active:scale-[0.99] transition-all"
              >
                {item.imageUrl ? (
                  <div className="w-full h-40 bg-slate-100 overflow-hidden relative">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <span className="absolute top-2 left-2 text-[9px] font-black px-2 py-0.5 rounded-full bg-black/65 text-white backdrop-blur-xs">
                      {item.badge}
                    </span>
                  </div>
                ) : (
                  <div className="w-full h-24 bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
                    <Sparkles size={24} className="text-blue-400" />
                  </div>
                )}
                <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-1">
                      <span className="text-[#1877F2]">IRIS เกาะสมุย</span>
                      <span>{item.dateLabel}</span>
                    </div>
                    <h4 className="text-xs font-black text-slate-900 line-clamp-1">{item.title}</h4>
                    {item.message && (
                      <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                    )}
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-black text-[#1877F2]">
                    <span>แตะดูรายละเอียด</span>
                    <ChevronRight size={13} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 text-center space-y-2">
            <p className="text-xs font-bold text-slate-700">ติดตามข่าวสาร โปรโมชั่น และรีวิวล่าสุดได้ที่เพจ Facebook ร้าน</p>
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1877F2] text-white text-xs font-black shadow-sm"
            >
              <span>เปิดเพจ Facebook (iriskhosamui)</span>
              <ExternalLink size={12} />
            </a>
          </div>
        )}

        {/* Footer CTA */}
        <a
          href={pageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-xl bg-blue-50 hover:bg-blue-100/80 border border-blue-200 text-[#1877F2] text-xs font-black flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>📘 กดติดตามเพจ Facebook ศูนย์ความงามไอริส เกาะสมุย</span>
          <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
