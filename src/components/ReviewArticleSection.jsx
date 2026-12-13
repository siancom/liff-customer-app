import React, { useState, useMemo } from 'react';
import {
  Star,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Clock,
  Quote,
  Sparkles,
  MapPin,
  MessageSquareHeart,
} from 'lucide-react';
import {
  DEFAULT_CUSTOMER_REVIEWS,
  DEFAULT_ARTICLES,
  normalizeExternalUrl,
  hasInAppContent,
} from '../data/reviewsArticlesData';

const sortItems = (list) =>
  [...list].sort((a, b) => {
    const orderA = Number(a.order ?? a.sortOrder ?? 999);
    const orderB = Number(b.order ?? b.sortOrder ?? 999);
    if (orderA !== orderB) return orderA - orderB;
    const timeA = a.createdAt?.seconds || new Date(a.createdAt || 0).getTime() || 0;
    const timeB = b.createdAt?.seconds || new Date(b.createdAt || 0).getTime() || 0;
    return timeB - timeA;
  });

export default function ReviewArticleSection({
  dbReviews = [],
  dbArticles = [],
  onSelectItem,
  onOpenAll,
}) {
  const [activeTab, setActiveTab] = useState('reviews'); // 'reviews' | 'articles'

  const reviews = useMemo(() => {
    const activeFromDb = (dbReviews || []).filter((r) => r && r.isActive !== false);
    return sortItems(activeFromDb.length > 0 ? activeFromDb : DEFAULT_CUSTOMER_REVIEWS);
  }, [dbReviews]);

  const articles = useMemo(() => {
    const activeFromDb = (dbArticles || []).filter((a) => a && a.isActive !== false);
    return sortItems(activeFromDb.length > 0 ? activeFromDb : DEFAULT_ARTICLES);
  }, [dbArticles]);

  const handleCardClick = (type, item) => {
    const extUrl = normalizeExternalUrl(item);
    if (extUrl && !hasInAppContent(item)) {
      window.open(extUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    onSelectItem?.({ type, item });
  };

  return (
    <div className="space-y-2.5 pt-1">
      {/* Header + Segmented Switcher */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="inline-flex items-center bg-gray-200/70 p-1 rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-white text-amber-600 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <MessageSquareHeart size={13} className={activeTab === 'reviews' ? 'text-amber-500' : ''} />
            <span>รีวิวลูกค้า</span>
            <span
              className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'reviews' ? 'bg-amber-50 text-amber-600' : 'bg-gray-300/60 text-gray-500'
              }`}
            >
              {reviews.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('articles')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'articles'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <BookOpen size={13} className={activeTab === 'articles' ? 'text-teal-600' : ''} />
            <span>บทความ</span>
            <span
              className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'articles' ? 'bg-teal-50 text-teal-700' : 'bg-gray-300/60 text-gray-500'
              }`}
            >
              {articles.length}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenAll?.(activeTab)}
          className="text-[11px] font-bold text-teal-700 hover:text-teal-800 flex items-center gap-0.5 active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <span>ดูทั้งหมด</span>
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Carousel: Reviews */}
      {activeTab === 'reviews' && (
        <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
          {reviews.map((rev) => {
            const coverImg = rev.image || rev.coverImage || '';
            const hasBeforeAfter = Boolean(rev.beforeImage && rev.afterImage);
            const extUrl = normalizeExternalUrl(rev);
            const isDirectExternal = Boolean(extUrl && !hasInAppContent(rev));
            const rating = Math.min(5, Math.max(1, Number(rev.rating || 5)));
            const accent = rev.accent || 'from-amber-500 via-orange-500 to-rose-500';

            return (
              <div
                key={rev.id}
                onClick={() => handleCardClick('review', rev)}
                className="w-[260px] shrink-0 snap-start bg-white rounded-[22px] border border-gray-100 shadow-sm hover:shadow-md overflow-hidden cursor-pointer active:scale-[0.98] transition-all flex flex-col"
              >
                {/* Visual Top Banner */}
                <div className="h-28 w-full relative overflow-hidden bg-slate-100">
                  {hasBeforeAfter ? (
                    <div className="w-full h-full grid grid-cols-2 gap-0.5 bg-white">
                      <div className="relative overflow-hidden">
                        <img
                          src={rev.beforeImage}
                          alt="Before"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute bottom-1.5 left-1.5 bg-black/65 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                          Before
                        </span>
                      </div>
                      <div className="relative overflow-hidden">
                        <img
                          src={rev.afterImage}
                          alt="After"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <span className="absolute bottom-1.5 right-1.5 bg-teal-600/90 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md backdrop-blur-xs">
                          After
                        </span>
                      </div>
                    </div>
                  ) : coverImg ? (
                    <>
                      <img
                        src={coverImg}
                        alt={rev.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
                    </>
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${accent} p-3.5 text-white flex flex-col justify-between relative overflow-hidden`}>
                      <div className="absolute right-0 top-0 w-24 h-24 bg-white/15 rounded-full -mr-8 -mt-8 blur-xl pointer-events-none" />
                      <Quote size={42} className="absolute right-2.5 bottom-1 text-white/15 pointer-events-none" />
                      <div className="flex items-center justify-between relative z-10">
                        <span className="bg-white/20 backdrop-blur-md text-white text-[9px] font-black px-2 py-0.5 rounded-full border border-white/25">
                          {rev.badge || rev.tag || 'รีวิวลูกค้าจริง'}
                        </span>
                        <div className="flex items-center gap-0.5 bg-black/20 backdrop-blur-xs px-1.5 py-0.5 rounded-full">
                          {Array.from({ length: rating }).map((_, i) => (
                            <Star key={i} size={9} className="fill-amber-300 text-amber-300" />
                          ))}
                        </div>
                      </div>
                      <p className="relative z-10 text-[11px] font-black text-white/95 line-clamp-2 leading-snug drop-shadow-xs">
                        {rev.courseName || rev.treatment || 'ผู้ใช้บริการ Iris Clinic'}
                      </p>
                    </div>
                  )}

                  {/* Overlay Badges when image is present */}
                  {(coverImg || hasBeforeAfter) && (
                    <>
                      <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-md text-amber-700 text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                        {rev.badge || rev.tag || (hasBeforeAfter ? 'Before / After' : 'รีวิวจริง')}
                      </span>
                      <div className="absolute top-2 right-2 flex items-center gap-0.5 bg-black/55 backdrop-blur-xs px-1.5 py-0.5 rounded-full">
                        <Star size={9} className="fill-amber-300 text-amber-300" />
                        <span className="text-[9px] font-black text-white">{rating.toFixed(1)}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-black text-gray-900 text-xs leading-snug line-clamp-2 mb-1">
                      {rev.title}
                    </h4>
                    <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                      “{rev.summary || rev.quote || rev.excerpt || rev.content}”
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-black text-gray-800 truncate">
                        {rev.customerName || rev.author || 'ลูกค้า Iris Clinic'}
                      </p>
                      {rev.branch && (
                        <p className="text-[9px] text-gray-400 flex items-center gap-0.5 truncate">
                          <MapPin size={8} className="shrink-0" /> {rev.branch}
                        </p>
                      )}
                    </div>
                    <span className="text-[10px] font-black text-amber-600 flex items-center gap-0.5 shrink-0">
                      {isDirectExternal ? (
                        <>
                          เปิดลิงก์ <ExternalLink size={10} />
                        </>
                      ) : (
                        <>
                          อ่านรีวิว <ChevronRight size={12} />
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Carousel: Articles */}
      {activeTab === 'articles' && (
        <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
          {articles.map((art) => {
            const coverImg = art.image || art.coverImage || '';
            const extUrl = normalizeExternalUrl(art);
            const isDirectExternal = Boolean(extUrl && !hasInAppContent(art));
            const accent = art.accent || 'from-teal-600 via-emerald-600 to-cyan-700';

            return (
              <div
                key={art.id}
                onClick={() => handleCardClick('article', art)}
                className="w-[260px] shrink-0 snap-start bg-white rounded-[22px] border border-gray-100 shadow-sm hover:shadow-md overflow-hidden cursor-pointer active:scale-[0.98] transition-all flex flex-col"
              >
                {/* Visual Top Banner */}
                <div className="h-28 w-full relative overflow-hidden bg-slate-100">
                  {coverImg ? (
                    <>
                      <img
                        src={coverImg}
                        alt={art.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
                      <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-md text-teal-700 text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                        {art.category || art.tag || 'บทความดูแลผิว'}
                      </span>
                      {art.readTime && (
                        <span className="absolute top-2 right-2 bg-black/55 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Clock size={9} /> {art.readTime}
                        </span>
                      )}
                    </>
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-br ${accent} p-3.5 text-white flex flex-col justify-between relative overflow-hidden`}>
                      <div className="absolute right-0 top-0 w-24 h-24 bg-white/15 rounded-full -mr-8 -mt-8 blur-xl pointer-events-none" />
                      <BookOpen size={44} className="absolute right-2.5 bottom-1 text-white/15 pointer-events-none" />
                      <div className="flex items-center justify-between gap-1 relative z-10">
                        <span className="bg-white/20 backdrop-blur-md text-white text-[9px] font-black px-2 py-0.5 rounded-full border border-white/25 flex items-center gap-1">
                          <Sparkles size={9} className="text-amber-200" />
                          {art.category || art.tag || 'บทความดูแลผิว'}
                        </span>
                        {art.readTime && (
                          <span className="text-[9px] text-white/90 font-bold flex items-center gap-0.5">
                            <Clock size={9} /> {art.readTime}
                          </span>
                        )}
                      </div>
                      <p className="relative z-10 text-xs font-black text-white leading-snug line-clamp-2 drop-shadow-xs">
                        {art.badge ? `${art.badge} • ` : ''}เคล็ดลับดูแลผิวจาก Iris Clinic
                      </p>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-black text-gray-900 text-xs leading-snug line-clamp-2 mb-1">
                      {art.title}
                    </h4>
                    <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                      {art.summary || art.excerpt || art.desc || art.content}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-[9px] font-bold text-gray-400 truncate">
                      {art.author || 'ทีมผู้เชี่ยวชาญ Iris Clinic'}
                    </span>
                    <span className="text-[10px] font-black text-teal-600 flex items-center gap-0.5 shrink-0">
                      {isDirectExternal ? (
                        <>
                          เปิดลิงก์ <ExternalLink size={10} />
                        </>
                      ) : (
                        <>
                          อ่านบทความ <ChevronRight size={12} />
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

