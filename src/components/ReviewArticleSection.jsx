import React, { useState, useMemo, useEffect } from 'react';
import {
  BookOpen,
  ChevronRight,
  ExternalLink,
  Clock,
  Camera,
  MapPin,
  Leaf,
  Sparkles,
  Star,
  Quote,
} from 'lucide-react';
import {
  filterAndSortSkinReviews,
  mergeAndSortKnowledgeArticles,
  getReviewCategoryLabel,
  getArticleCategoryMeta,
  getReviewTimelineStats,
  isCreamReview,
  normalizeExternalUrl,
  hasInAppContent,
} from '../data/reviewsArticlesData';
import { useLanguage } from '../i18n/LanguageContext';

export default function ReviewArticleSection({
  dbReviews = [],
  dbArticles = [],
  onSelectItem,
  onOpenAll,
  onOpenWriteReview,
}) {
  const { isEn } = useLanguage();
  const allReviews = useMemo(() => filterAndSortSkinReviews(dbReviews), [dbReviews]);
  const skinReviews = useMemo(() => allReviews.filter((r) => !isCreamReview(r)), [allReviews]);
  const creamReviews = useMemo(() => allReviews.filter((r) => isCreamReview(r)), [allReviews]);
  const articles = useMemo(() => mergeAndSortKnowledgeArticles(dbArticles), [dbArticles]);

  const [activeTab, setActiveTab] = useState(() => {
    if (skinReviews.length > 0) return 'reviews';
    if (creamReviews.length > 0) return 'cream';
    return 'articles';
  });
  const [userSwitchedTab, setUserSwitchedTab] = useState(false);

  useEffect(() => {
    if (!userSwitchedTab) {
      if (skinReviews.length > 0) setActiveTab('reviews');
      else if (creamReviews.length > 0) setActiveTab('cream');
    }
  }, [skinReviews.length, creamReviews.length, userSwitchedTab]);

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

  const renderReviewCard = (rev) => {
    const isCream = isCreamReview(rev);
    const beforeImg = rev.beforePhoto || rev.beforeImage || '';
    const afterImg = rev.afterPhoto || rev.afterImage || '';
    const singleImg = rev.image || rev.coverImage || (beforeImg && !afterImg ? beforeImg : !beforeImg && afterImg ? afterImg : '');
    const hasBothBeforeAfter = Boolean(beforeImg && afterImg);
    const extUrl = normalizeExternalUrl(rev);
    const isDirectExternal = Boolean(extUrl && !hasInAppContent(rev));
    const title = rev.headline || rev.title || rev.productName || rev.courseName || (isCream ? 'รีวิวผลิตภัณฑ์ไอริส' : 'รีวิวผลลัพธ์การดูแลผิวหน้า');
    const productOrCourse = rev.productName || rev.courseName || '';
    const rating = rev.rating ? Math.min(5, Math.max(1, Number(rev.rating))) : 0;
    const tlStats = getReviewTimelineStats(rev);
    const branchText = rev.branch
      ? `สาขา${String(rev.branch).replace(/^สาขา/, '')}`
      : rev.source === 'customer_order'
      ? 'ผู้ซื้อสินค้าจริง'
      : 'Iris Clinic';

    return (
      <div
        key={rev.id}
        onClick={() => handleCardClick('review', rev)}
        className="w-[260px] shrink-0 snap-start bg-white rounded-[22px] border border-gray-100 shadow-sm hover:shadow-md overflow-hidden cursor-pointer active:scale-[0.98] transition-all flex flex-col"
      >
        {/* Visual Top Banner */}
        <div className="h-32 w-full relative overflow-hidden bg-stone-100">
          {hasBothBeforeAfter ? (
            <div className="w-full h-full grid grid-cols-2 bg-stone-100">
              <div className="relative overflow-hidden border-r border-white">
                <img src={beforeImg} alt="Before" className="w-full h-full object-cover" loading="lazy" />
                <span className="absolute bottom-1.5 left-1.5 bg-black/65 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full backdrop-blur-xs tracking-wider">
                  BEFORE
                </span>
              </div>
              <div className="relative overflow-hidden">
                <img src={afterImg} alt="After" className="w-full h-full object-cover" loading="lazy" />
                <span className="absolute bottom-1.5 right-1.5 bg-teal-600/90 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full backdrop-blur-xs tracking-wider">
                  AFTER
                </span>
              </div>
            </div>
          ) : singleImg ? (
            <>
              <img src={singleImg} alt={title} className="w-full h-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
            </>
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-rose-500 via-pink-500 to-amber-500 p-3.5 text-white flex flex-col justify-end relative overflow-hidden">
              <Quote size={42} className="absolute right-2.5 bottom-1 text-white/15 pointer-events-none" />
              {productOrCourse && (
                <p className="relative z-10 text-[11px] font-black text-white/95 line-clamp-2 drop-shadow-xs">
                  {productOrCourse}
                </p>
              )}
            </div>
          )}

          {/* Top Category / Rating / Session Badges */}
          <span
            className={`absolute top-2 left-2 bg-white/95 backdrop-blur-md text-[9px] font-black px-2 py-0.5 rounded-full shadow-xs ${
              isCream ? 'text-rose-700' : 'text-amber-800'
            }`}
          >
            {isCream ? '🧴 รีวิวครีม' : getReviewCategoryLabel(rev.category)}
          </span>
          {rating > 0 ? (
            <span className="absolute top-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-0.5">
              <Star size={9} className="fill-amber-300 text-amber-300" /> {rating.toFixed(1)}
            </span>
          ) : rev.sessionLabel ? (
            <span className="absolute top-2 right-2 bg-teal-600/90 backdrop-blur-xs text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
              {rev.sessionLabel}
            </span>
          ) : null}
        </div>

        {/* Card Body */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <h4 className="font-black text-gray-900 text-xs leading-snug line-clamp-2 mb-1">
              {title}
            </h4>
            {productOrCourse && rev.headline && (
              <p className={`text-[10px] font-bold truncate mb-0.5 ${isCream ? 'text-rose-600' : 'text-teal-700'}`}>
                {productOrCourse}
              </p>
            )}
            {(rev.notes || rev.summary) && (
              <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                {rev.notes || rev.summary}
              </p>
            )}
            {tlStats.stepCount > 0 && (
              <div className="mt-1.5 inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 border border-indigo-100 text-[9px] font-black px-2 py-0.5 rounded-full">
                <Clock size={9} />
                <span>
                  ไทม์ไลน์ {tlStats.stepCount} ช่วงเวลา{tlStats.photoCount > 0 ? ` • ${tlStats.photoCount} รูป` : ''}
                </span>
              </div>
            )}
          </div>

          <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
            <span className="text-[10px] text-gray-400 font-bold flex items-center gap-0.5 truncate">
              <MapPin size={9} className={`shrink-0 ${isCream ? 'text-rose-400' : 'text-amber-500'}`} /> {branchText}
            </span>
            <span className={`text-[10px] font-black flex items-center gap-0.5 shrink-0 ${isCream ? 'text-rose-600' : 'text-amber-600'}`}>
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
  };

  return (
    <div className="space-y-2.5 pt-1">
      {/* Header + 3-Tab Switcher: รีวิวผิวหน้า | รีวิวครีม | บทความ */}
      <div className="flex items-center justify-between gap-1.5 px-0.5">
        <div className="inline-flex items-center bg-gray-200/70 p-1 rounded-2xl gap-0.5 overflow-x-auto scrollbar-hide">
          <button
            type="button"
            onClick={() => handleTabChange('reviews')}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'reviews'
                ? 'bg-white text-amber-600 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Camera size={12} className={activeTab === 'reviews' ? 'text-amber-500' : ''} />
            <span>รีวิวผิวหน้า</span>
            <span
              className={`text-[9px] px-1.5 rounded-full font-black ${
                activeTab === 'reviews' ? 'bg-amber-50 text-amber-600' : 'bg-gray-300/60 text-gray-500'
              }`}
            >
              {skinReviews.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('cream')}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'cream'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Sparkles size={12} className={activeTab === 'cream' ? 'text-rose-500' : ''} />
            <span>รีวิวครีม</span>
            <span
              className={`text-[9px] px-1.5 rounded-full font-black ${
                activeTab === 'cream' ? 'bg-rose-50 text-rose-600' : 'bg-gray-300/60 text-gray-500'
              }`}
            >
              {creamReviews.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('articles')}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'articles'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <BookOpen size={12} className={activeTab === 'articles' ? 'text-teal-600' : ''} />
            <span>บทความ</span>
            <span
              className={`text-[9px] px-1.5 rounded-full font-black ${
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

      {/* Carousel: Skin Reviews */}
      {activeTab === 'reviews' && (
        skinReviews.length > 0 ? (
          <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
            {skinReviews.slice(0, 12).map(renderReviewCard)}
          </div>
        ) : (
          <div className="bg-white rounded-[22px] border border-gray-100 p-5 text-center shadow-2xs">
            <Camera size={24} className="mx-auto text-gray-300 mb-1.5" />
            <p className="text-xs font-bold text-gray-600">ยังไม่มีรีวิวผิวหน้าที่เผยแพร่</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              รีวิวที่ตั้งสถานะ "พร้อมโพสต์" หรือ "โพสต์แล้ว" ในคลังแอดมินจะแสดงที่นี่อัตโนมัติ
            </p>
          </div>
        )
      )}

      {/* Carousel: Cream / Product Reviews */}
      {activeTab === 'cream' && (
        creamReviews.length > 0 ? (
          <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
            {creamReviews.slice(0, 12).map(renderReviewCard)}
          </div>
        ) : (
          <div className="bg-white rounded-[22px] border border-rose-100/70 p-5 text-center shadow-2xs">
            <Sparkles size={24} className="mx-auto text-rose-300 mb-1.5" />
            <p className="text-xs font-bold text-gray-600">ยังไม่มีรีวิวครีม / ผลิตภัณฑ์</p>
            <p className="text-[10px] text-gray-400 mt-0.5">
              ลูกค้าสามารถกดรีวิวสินค้าที่ซื้อได้จากหน้าคำสั่งซื้อ หรือเพิ่มจากคลังรีวิวฝั่งแอดมิน
            </p>
          </div>
        )
      )}

      {/* Carousel: Articles */}
      {activeTab === 'articles' && (
        <div className="flex overflow-x-auto gap-3 pb-1.5 -mx-1 px-1 snap-x scrollbar-hide">
          {articles.slice(0, 12).map((art) => {
            const coverImg = art.coverImage || art.image || '';
            const extUrl = normalizeExternalUrl(art);
            const isDirectExternal = Boolean(extUrl && !hasInAppContent(art));
            const catMeta = getArticleCategoryMeta(art.category);
            const displayTitle = isEn && art.en?.title ? art.en.title : art.title;
            const displaySubtitle =
              (isEn && art.en?.subtitle) ||
              art.subtitle ||
              art.summary ||
              art.summaryForChat ||
              art.excerpt ||
              '';
            const readTimeText = isEn
              ? `${art.readMinutes || 4} min read`
              : art.readTime || (art.readMinutes ? `อ่าน ${art.readMinutes} นาที` : 'อ่าน 4 นาที');

            return (
              <div
                key={art.id}
                onClick={() => handleCardClick('article', art)}
                className="w-[260px] shrink-0 snap-start bg-white rounded-[22px] border border-gray-100 shadow-sm hover:shadow-md overflow-hidden cursor-pointer active:scale-[0.98] transition-all flex flex-col"
              >
                <div className="h-32 w-full relative overflow-hidden bg-slate-100">
                  {coverImg ? (
                    <>
                      <img src={coverImg} alt={art.title} className="w-full h-full object-cover" loading="lazy" />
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

                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-black text-gray-900 text-xs leading-snug line-clamp-2 mb-1">
                      {displayTitle}
                    </h4>
                    <p className="text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                      {displaySubtitle}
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

      {/* ⭐ ปุ่มชวนลูกค้ารีวิวร้านจากในแอพ + ส่งต่อไปวาง Google Maps */}
      <button
        type="button"
        onClick={() => {
          if (onOpenWriteReview) {
            onOpenWriteReview();
          } else {
            window.open('https://www.google.com/maps/place/%E0%B8%A8%E0%B8%B9%E0%B8%99%E0%B8%A2%E0%B9%8C%E0%B8%84%E0%B8%A7%E0%B8%B2%E0%B8%A1%E0%B8%87%E0%B8%B2%E0%B8%A1%E0%B9%84%E0%B8%AD%E0%B8%A3%E0%B8%B4%E0%B8%AA%E0%B9%80%E0%B8%81%E0%B8%B2%E0%B8%B0%E0%B8%AA%E0%B8%A1%E0%B8%B8%E0%B8%A2(%E0%B9%80%E0%B8%89%E0%B8%A7%E0%B8%87)/@9.5356983,100.041699,17z/data=!4m8!3m7!1s0x3054f1ea78c17ef7:0x7c171c82c96b0d49!8m2!3d9.5356983!4d100.041699!9m1!1b1!16s%2Fg%2F11h_d74rv9', '_blank', 'noopener,noreferrer');
          }
        }}
        className="w-full text-left mt-3 p-3.5 rounded-[22px] bg-gradient-to-r from-amber-50 via-yellow-50/90 to-orange-50 border border-amber-200/90 shadow-xs hover:shadow-sm flex items-center justify-between gap-3 active:scale-[0.99] transition-all group cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-sm shrink-0">
            <Star size={20} className="fill-white" />
          </div>
          <div className="min-w-0">
            <p className="font-black text-xs text-slate-900 truncate">
              ประทับใจบริการ? เขียนรีวิวให้เราบน Google Maps
            </p>
            <p className="text-[10px] text-amber-800/90 font-medium truncate">
              เขียนจากในแอพได้เลย บันทึก + คัดลอกส่งไปหน้า Google Maps อัตโนมัติค่ะ
            </p>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-amber-500 group-hover:bg-amber-600 text-white font-black text-[11px] shrink-0 flex items-center gap-1 shadow-xs">
          รีวิวเลย <ExternalLink size={11} />
        </span>
      </button>
    </div>
  );
}
