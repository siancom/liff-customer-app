import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  Star,
  BookOpen,
  ExternalLink,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  MessageSquareHeart,
  ChevronRight,
  Quote,
} from 'lucide-react';
import {
  DEFAULT_CUSTOMER_REVIEWS,
  DEFAULT_ARTICLES,
  normalizeExternalUrl,
  hasInAppContent,
} from '../../data/reviewsArticlesData';

const sortItems = (list) =>
  [...list].sort((a, b) => {
    const orderA = Number(a.order ?? a.sortOrder ?? 999);
    const orderB = Number(b.order ?? b.sortOrder ?? 999);
    if (orderA !== orderB) return orderA - orderB;
    const timeA = a.createdAt?.seconds || new Date(a.createdAt || 0).getTime() || 0;
    const timeB = b.createdAt?.seconds || new Date(b.createdAt || 0).getTime() || 0;
    return timeB - timeA;
  });

export default function ReviewArticleModal({
  isOpen,
  onClose,
  initialSelectedItem = null, // { type: 'review' | 'article', item }
  initialBrowseTab = 'reviews', // 'reviews' | 'articles'
  dbReviews = [],
  dbArticles = [],
  onGoToShop,
}) {
  const [selected, setSelected] = useState(initialSelectedItem);
  const [browseTab, setBrowseTab] = useState(initialBrowseTab || 'reviews');

  useEffect(() => {
    if (isOpen) {
      setSelected(initialSelectedItem || null);
      setBrowseTab(initialBrowseTab || 'reviews');
    }
  }, [isOpen, initialSelectedItem, initialBrowseTab]);

  const reviews = useMemo(() => {
    const activeFromDb = (dbReviews || []).filter((r) => r && r.isActive !== false);
    return sortItems(activeFromDb.length > 0 ? activeFromDb : DEFAULT_CUSTOMER_REVIEWS);
  }, [dbReviews]);

  const articles = useMemo(() => {
    const activeFromDb = (dbArticles || []).filter((a) => a && a.isActive !== false);
    return sortItems(activeFromDb.length > 0 ? activeFromDb : DEFAULT_ARTICLES);
  }, [dbArticles]);

  if (!isOpen) return null;

  const handleOpenItem = (type, item) => {
    const extUrl = normalizeExternalUrl(item);
    if (extUrl && !hasInAppContent(item)) {
      window.open(extUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setSelected({ type, item });
  };

  // --- DETAIL VIEW (ARTICLE OR REVIEW) ---
  if (selected?.item) {
    const { type, item } = selected;
    const isReview = type === 'review';
    const coverImg = item.image || item.coverImage || '';
    const hasBeforeAfter = Boolean(item.beforeImage && item.afterImage);
    const extUrl = normalizeExternalUrl(item);
    const rating = Math.min(5, Math.max(1, Number(item.rating || 5)));
    const accent =
      item.accent ||
      (isReview
        ? 'from-amber-500 via-orange-500 to-rose-500'
        : 'from-teal-600 via-emerald-600 to-cyan-700');
    const paragraphs = String(item.content || item.body || '')
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div
        className="fixed inset-0 z-[260] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
        onClick={onClose}
      >
        <div
          className="bg-white w-full sm:max-w-md max-h-[90vh] rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Sticky Top Bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white/95 backdrop-blur-md shrink-0">
            <button
              type="button"
              onClick={() => {
                if (initialSelectedItem) {
                  setBrowseTab(isReview ? 'reviews' : 'articles');
                  setSelected(null);
                } else {
                  setSelected(null);
                }
              }}
              className="flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900 px-2 py-1 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <ArrowLeft size={15} />
              <span>{isReview ? 'รีวิวทั้งหมด' : 'บทความทั้งหมด'}</span>
            </button>

            <span className="text-xs font-black text-gray-800">
              {isReview ? 'รีวิวจากลูกค้าจริง' : 'บทความดูแลผิว'}
            </span>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="ปิด"
            >
              <X size={16} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="overflow-y-auto flex-1">
            {/* Hero Visual */}
            {hasBeforeAfter ? (
              <div className="grid grid-cols-2 gap-1 bg-gray-100 p-2">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-white">
                  <img src={item.beforeImage} alt="Before" className="w-full h-full object-cover" />
                  <span className="absolute bottom-2 left-2 bg-black/70 text-white text-[10px] font-black px-2 py-0.5 rounded-lg">
                    Before
                  </span>
                </div>
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-white">
                  <img src={item.afterImage} alt="After" className="w-full h-full object-cover" />
                  <span className="absolute bottom-2 right-2 bg-teal-600 text-white text-[10px] font-black px-2 py-0.5 rounded-lg">
                    After
                  </span>
                </div>
              </div>
            ) : coverImg ? (
              <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                <img src={coverImg} alt={item.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
              </div>
            ) : (
              <div className={`bg-gradient-to-br ${accent} p-5 text-white relative overflow-hidden`}>
                <div className="absolute right-0 top-0 w-36 h-36 bg-white/15 rounded-full -mr-10 -mt-10 blur-2xl pointer-events-none" />
                {isReview ? (
                  <Quote size={56} className="absolute right-4 bottom-2 text-white/15 pointer-events-none" />
                ) : (
                  <BookOpen size={56} className="absolute right-4 bottom-2 text-white/15 pointer-events-none" />
                )}
                <div className="relative z-10 flex items-center gap-2 mb-2.5">
                  <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-0.5 rounded-full border border-white/25">
                    {item.category || item.badge || item.tag || (isReview ? 'รีวิวจริง' : 'บทความ')}
                  </span>
                  {item.readTime && (
                    <span className="text-[10px] text-white/90 font-bold flex items-center gap-1">
                      <Clock size={11} /> {item.readTime}
                    </span>
                  )}
                </div>
                <h2 className="relative z-10 text-lg font-black leading-snug drop-shadow-xs">
                  {item.title}
                </h2>
              </div>
            )}

            {/* Content Area */}
            <div className="p-5 space-y-4">
              {/* Title when image hero was used */}
              {(coverImg || hasBeforeAfter) && (
                <div>
                  <div className="flex flex-wrap items-center gap-1.5 mb-2">
                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                        isReview
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-teal-50 text-teal-700 border border-teal-200'
                      }`}
                    >
                      {item.category || item.badge || item.tag || (isReview ? 'รีวิวลูกค้า' : 'บทความดูแลผิว')}
                    </span>
                    {item.readTime && (
                      <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                        <Clock size={11} /> {item.readTime}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-black text-gray-900 leading-snug">{item.title}</h2>
                </div>
              )}

              {/* Review Meta Box */}
              {isReview ? (
                <div className="bg-amber-50/70 border border-amber-100 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-gray-900 truncate">
                      {item.customerName || item.author || 'ลูกค้า Iris Clinic'}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-gray-500 mt-0.5">
                      {item.branch && (
                        <span className="flex items-center gap-0.5">
                          <MapPin size={10} className="text-amber-600" /> {item.branch}
                        </span>
                      )}
                      {(item.courseName || item.treatment) && (
                        <span className="font-bold text-amber-700">
                          • {item.courseName || item.treatment}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end shrink-0">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: rating }).map((_, i) => (
                        <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[9px] text-gray-400 font-bold mt-0.5">
                      {item.dateText || 'ผู้ใช้บริการจริง'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between text-[11px] text-gray-500 border-b border-gray-100 pb-3">
                  <span className="font-bold text-gray-700 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-teal-500" />
                    {item.author || 'ทีมผู้เชี่ยวชาญ Iris Clinic'}
                  </span>
                  {item.dateText && <span className="text-[10px] text-gray-400">{item.dateText}</span>}
                </div>
              )}

              {/* Summary Lead */}
              {(item.summary || item.quote || item.excerpt) && (
                <p
                  className={`text-xs leading-relaxed font-semibold ${
                    isReview
                      ? 'text-gray-700 bg-gray-50 border-l-4 border-amber-400 px-3.5 py-2.5 rounded-r-xl italic'
                      : 'text-gray-600'
                  }`}
                >
                  {isReview
                    ? `“${item.summary || item.quote || item.excerpt}”`
                    : item.summary || item.excerpt}
                </p>
              )}

              {/* Paragraphs */}
              {paragraphs.length > 0 && (
                <div className="space-y-2.5 text-xs text-gray-700 leading-relaxed">
                  {paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}

              {/* Structured Article Sections */}
              {Array.isArray(item.sections) && item.sections.length > 0 && (
                <div className="space-y-3.5">
                  {item.sections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-50/80 border border-gray-100 rounded-2xl p-3.5 space-y-1.5"
                    >
                      {sec.heading && (
                        <h3 className="text-xs font-black text-gray-900">{sec.heading}</h3>
                      )}
                      {sec.text && (
                        <p className="text-xs text-gray-600 leading-relaxed">{sec.text}</p>
                      )}
                      {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                        <ul className="space-y-1 pt-0.5">
                          {sec.bullets.map((b, bIdx) => (
                            <li
                              key={bIdx}
                              className="text-xs text-gray-600 flex items-start gap-2 leading-relaxed"
                            >
                              <CheckCircle2 size={13} className="text-teal-500 shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Review Highlights */}
              {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.highlights.map((h, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-1"
                    >
                      <CheckCircle2 size={11} /> {h}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="p-4 border-t border-gray-100 bg-white flex flex-col gap-2 shrink-0">
            {extUrl && (
              <a
                href={extUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-2xl bg-gray-900 hover:bg-black text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98] transition-all"
              >
                <span>{isReview ? 'เปิดดูรีวิวต้นฉบับ' : 'อ่านบทความฉบับเต็มภายนอก'}</span>
                <ExternalLink size={14} />
              </a>
            )}
            {onGoToShop && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToShop(item.ctaShopTab || (isReview ? 'courses' : 'products'));
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:opacity-95 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md shadow-teal-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>{item.ctaLabel || (isReview ? 'ดูคอร์สที่เกี่ยวข้องในร้านค้า' : 'เลือกชมผลิตภัณฑ์ & คอร์ส')}</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- BROWSE ALL VIEW ---
  const list = browseTab === 'reviews' ? reviews : articles;

  return (
    <div
      className="fixed inset-0 z-[260] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-gray-50 w-full sm:max-w-md max-h-[90vh] rounded-t-[28px] sm:rounded-[28px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-white px-5 pt-4 pb-3 border-b border-gray-100 shrink-0">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-base font-black text-gray-900">รีวิว & บทความน่ารู้</h3>
              <p className="text-[10px] text-gray-400 font-medium">
                รวมรีวิวจากลูกค้าจริงและเคล็ดลับดูแลผิวจาก Iris Clinic
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
              aria-label="ปิด"
            >
              <X size={16} />
            </button>
          </div>

          {/* Switcher */}
          <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setBrowseTab('reviews')}
              className={`flex-1 py-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                browseTab === 'reviews'
                  ? 'bg-white text-amber-600 shadow-xs'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <MessageSquareHeart size={14} />
              <span>รีวิวลูกค้า ({reviews.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setBrowseTab('articles')}
              className={`flex-1 py-2 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                browseTab === 'articles'
                  ? 'bg-white text-teal-700 shadow-xs'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <BookOpen size={14} />
              <span>บทความ ({articles.length})</span>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto p-4 space-y-3 flex-1">
          {list.map((item) => {
            const isReview = browseTab === 'reviews';
            const coverImg = item.image || item.coverImage || item.afterImage || '';
            const extUrl = normalizeExternalUrl(item);
            const isDirectExternal = Boolean(extUrl && !hasInAppContent(item));
            const rating = Math.min(5, Math.max(1, Number(item.rating || 5)));

            return (
              <div
                key={item.id}
                onClick={() => handleOpenItem(isReview ? 'review' : 'article', item)}
                className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-2xs hover:shadow-md transition-all cursor-pointer active:scale-[0.98] flex gap-3 items-start"
              >
                {/* Thumbnail */}
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-100 relative">
                  {coverImg ? (
                    <img src={coverImg} alt={item.title} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${
                        item.accent ||
                        (isReview
                          ? 'from-amber-500 to-rose-500'
                          : 'from-teal-500 to-emerald-600')
                      } flex items-center justify-center text-white`}
                    >
                      {isReview ? <Quote size={24} className="opacity-80" /> : <BookOpen size={24} className="opacity-80" />}
                    </div>
                  )}
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                        isReview
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-teal-50 text-teal-700'
                      }`}
                    >
                      {item.category || item.badge || item.tag || (isReview ? 'รีวิวจริง' : 'บทความ')}
                    </span>
                    {isReview ? (
                      <span className="flex items-center gap-0.5 text-[10px] font-black text-amber-500">
                        <Star size={10} className="fill-amber-400 text-amber-400" /> {rating.toFixed(1)}
                      </span>
                    ) : (
                      item.readTime && (
                        <span className="text-[9px] text-gray-400 font-bold flex items-center gap-0.5">
                          <Clock size={9} /> {item.readTime}
                        </span>
                      )
                    )}
                  </div>

                  <h4 className="text-xs font-black text-gray-900 leading-snug line-clamp-2 mb-1">
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">
                    {item.summary || item.quote || item.excerpt || item.content}
                  </p>

                  <div className="mt-2 flex items-center justify-between text-[10px]">
                    <span className="text-gray-400 font-bold truncate">
                      {isReview
                        ? item.customerName || item.author || 'ลูกค้า Iris Clinic'
                        : item.author || 'Iris Clinic'}
                    </span>
                    <span
                      className={`font-black flex items-center gap-0.5 shrink-0 ${
                        isReview ? 'text-amber-600' : 'text-teal-600'
                      }`}
                    >
                      {isDirectExternal ? (
                        <>
                          เปิดลิงก์ <ExternalLink size={10} />
                        </>
                      ) : (
                        <>
                          อ่านเพิ่มเติม <ChevronRight size={12} />
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

