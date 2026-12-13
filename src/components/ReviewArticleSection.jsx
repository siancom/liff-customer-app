import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  Clock,
  Camera,
  MapPin,
  Leaf,
} from 'lucide-react';
import {
  filterAndSortSkinReviews,
  mergeAndSortKnowledgeArticles,
  getReviewCategoryLabel,
  getArticleCategoryMeta,
  normalizeExternalUrl,
  hasInAppContent,
} from '../data/reviewsArticlesData';

export default function ReviewArticleSection({
  dbReviews = [],
  dbArticles = [],
  onSelectItem,
  onOpenAll,
}) {
  const reviews = useMemo(() => filterAndSortSkinReviews(dbReviews), [dbReviews]);
  const articles = useMemo(() => mergeAndSortKnowledgeArticles(dbArticles), [dbArticles]);

  const [activeTab, setActiveTab] = useState(() => (reviews.length > 0 ? 'reviews' : 'articles'));
  const [userSwitchedTab, setUserSwitchedTab] = useState(false);

  // เมื่อ Firestore โหลดรีวิวเข้ามาและผู้ใช้ยังไม่ได้กดสลับแท็บเอง ให้แสดงแท็บรีวิวได้ทันที
  useEffect(() => {
    if (!userSwitchedTab && reviews.length > 0) {
      setActiveTab('reviews');
    }
  }, [reviews.length, userSwitchedTab]);

  const handleTabChange = (tab) => {
    setUserSwitchedTab(true);
    setActiveTab(tab);
  };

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
            onClick={() => handleTabChange('reviews')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'reviews'
                ? 'bg-white text-amber-600 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Camera size={13} className={activeTab === 'reviews' ? 'text-amber-500' : ''} />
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
            onClick={() => handleTabChange('articles')}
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

      {/* Carousel: Reviews from Admin `skin_reviews` */}
      {activeTab === 'reviews' && (
        reviews.length > 0 ? (
          <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
            {reviews.slice(0, 12).map((rev) => {
              const beforeImg = rev.beforePhoto || rev.beforeImage || '';
              const afterImg = rev.afterPhoto || rev.afterImage || '';
              const singleImg = rev.image || rev.coverImage || '';
              const hasBeforeAfter = Boolean(beforeImg || afterImg);
              const extUrl = normalizeExternalUrl(rev);
              const isDirectExternal = Boolean(extUrl && !hasInAppContent(rev));
              const title = rev.headline || rev.title || rev.courseName || 'รีวิวผลลัพธ์การดูแลผิวหน้า';
              const branchText = rev.branch
                ? `สาขา${String(rev.branch).replace(/^สาขา/, '')}`
                : 'Iris Clinic';

              return (
                <div
                  key={rev.id}
                  onClick={() => handleCardClick('review', rev)}
                  className="w-[265px] shrink-0 snap-start bg-white rounded-[22px] border border-gray-100 shadow-sm hover:shadow-md overflow-hidden cursor-pointer active:scale-[0.98] transition-all flex flex-col"
                >
                  {/* Visual Top Banner: Before / After Split */}
                  <div className="h-32 w-full relative overflow-hidden bg-stone-100">
                    {hasBeforeAfter ? (
                      <div className="w-full h-full grid grid-cols-2 bg-stone-100">
                        <div className="relative overflow-hidden border-r border-white">
                          {beforeImg ? (
                            <img
                              src={beforeImg}
                              alt="Before"
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">
                              ก่อนทำ
                            </div>
                          )}
                          <span className="absolute bottom-1.5 left-1.5 bg-black/65 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full backdrop-blur-xs tracking-wider">
                            BEFORE
                          </span>
                        </div>
                        <div className="relative overflow-hidden">
                          {afterImg ? (
                            <img
                              src={afterImg}
                              alt="After"
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-stone-400">
                              ติดตามผล
                            </div>
                          )}
                          <span className="absolute bottom-1.5 right-1.5 bg-teal-600/90 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full backdrop-blur-xs tracking-wider">
                            AFTER
                          </span>
                        </div>
                      </div>
                    ) : (
                      <img
                        src={singleImg}
                        alt={title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    )}

                    {/* Top Category / Session Badges */}
                    <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-md text-amber-800 text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs">
                      {getReviewCategoryLabel(rev.category)}
                    </span>
                    {rev.sessionLabel && (
                      <span className="absolute top-2 right-2 bg-teal-600/90 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                        {rev.sessionLabel}
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="font-black text-gray-900 text-xs leading-snug line-clamp-2 mb-1">
                        {title}
                      </h4>
                      {rev.courseName && rev.headline && (
                        <p className="text-[10px] text-teal-700 font-bold truncate mb-0.5">
                          {rev.courseName}
                        </p>
                      )}
                      {(rev.notes || rev.summary) && (
                        <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                          {rev.notes || rev.summary}
                        </p>
                      )}
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-gray-400 font-bold flex items-center gap-0.5 truncate">
                        <MapPin size={9} className="shrink-0 text-amber-500" /> {branchText}
                      </span>
                      <span className="text-[10px] font-black text-amber-600 flex items-center gap-0.5 shrink-0">
                        {isDirectExternal ? (
                          <>
                            เปิดลิงก์ <ExternalLink size={10} />
                          </>
                        ) : (
                          <>
                            ดูรีวิว <ChevronRight size={12} />
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-[22px] border border-gray-100 p-5 text-center shadow-2xs">
            <Camera size={24} className="mx-auto text-gray-300 mb-1.5" />
            <p className="text-xs font-bold text-gray-600">ยังไม่มีรีวิวที่เผยแพร่ในคลัง</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              รีวิวที่เผยแพร่จากระบบคลังรีวิวแอดมินจะแสดงที่นี่อัตโนมัติ
            </p>
          </div>
        )
      )}

      {/* Carousel: Articles from Admin `knowledge_articles` + STARTER_ARTICLES */}
      {activeTab === 'articles' && (
        <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
          {articles.slice(0, 12).map((art) => {
            const coverImg = art.coverImage || art.image || '';
            const extUrl = normalizeExternalUrl(art);
            const isDirectExternal = Boolean(extUrl && !hasInAppContent(art));
            const catMeta = getArticleCategoryMeta(art.category);
            const readTimeText = art.readTime || (art.readMinutes ? `อ่าน ${art.readMinutes} นาที` : 'อ่าน 4 นาที');

            return (
              <div
                key={art.id}
                onClick={() => handleCardClick('article', art)}
                className="w-[265px] shrink-0 snap-start bg-white rounded-[22px] border border-gray-100 shadow-sm hover:shadow-md overflow-hidden cursor-pointer active:scale-[0.98] transition-all flex flex-col"
              >
                {/* Visual Top Banner */}
                <div className="h-32 w-full relative overflow-hidden bg-slate-100">
                  {coverImg ? (
                    <>
                      <img
                        src={coverImg}
                        alt={art.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />
                    </>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-700 p-3.5 text-white flex flex-col justify-end relative overflow-hidden">
                      <Leaf size={44} className="absolute right-2.5 bottom-1 text-white/15 pointer-events-none" />
                    </div>
                  )}

                  <span className="absolute top-2 left-2 bg-white/95 backdrop-blur-md text-teal-800 text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                    <span>{catMeta.emoji}</span>
                    <span>{catMeta.label}</span>
                  </span>
                  <span className="absolute top-2 right-2 bg-black/55 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Clock size={9} /> {readTimeText}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-black text-gray-900 text-xs leading-snug line-clamp-2 mb-1">
                      {art.title}
                    </h4>
                    <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                      {art.subtitle || art.summary || art.summaryForChat || art.excerpt || ''}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                    <span className="text-[9px] font-bold text-gray-400 truncate">
                      {art.authorName || art.author || 'ทีมผู้เชี่ยวชาญ Iris Clinic'}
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
