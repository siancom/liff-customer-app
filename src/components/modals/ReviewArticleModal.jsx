import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  BookOpen,
  ExternalLink,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Camera,
  ChevronRight,
  ChevronLeft,
  Leaf,
  ShieldAlert,
  Search,
  Star,
} from 'lucide-react';
import {
  REVIEW_CATEGORIES,
  ARTICLE_CATEGORIES,
  filterAndSortSkinReviews,
  mergeAndSortKnowledgeArticles,
  getReviewCategoryLabel,
  getArticleCategoryMeta,
  getReviewTimelineStats,
  isCreamReview,
  normalizeExternalUrl,
  hasInAppContent,
} from '../../data/reviewsArticlesData';
import { useLanguage } from '../../i18n/LanguageContext';

const AI_TRANSLATE_ARTICLE_URL = 'https://asia-southeast1-iris-clinic-app.cloudfunctions.net/aiTranslateArticle';

export default function ReviewArticleModal({
  isOpen,
  onClose,
  initialSelectedItem = null, // { type: 'review' | 'article', item }
  initialBrowseTab = 'reviews', // 'reviews' | 'articles'
  dbReviews = [],
  dbArticles = [],
  onGoToShop,
}) {
  const { isEn } = useLanguage();
  const [selected, setSelected] = useState(initialSelectedItem);
  const [browseTab, setBrowseTab] = useState(initialBrowseTab || 'reviews');
  const [selectedReviewCat, setSelectedReviewCat] = useState('all');
  const [selectedArticleCat, setSelectedArticleCat] = useState('all');
  const [articleSearch, setArticleSearch] = useState('');
  const [lightboxState, setLightboxState] = useState(null); // { photos: [{ url, caption }], index: 0 }
  const [translatedCache, setTranslatedCache] = useState({});
  const [translatingId, setTranslatingId] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setSelected(initialSelectedItem || null);
      if (initialBrowseTab === 'cream') {
        setBrowseTab('reviews');
        setSelectedReviewCat('cream');
      } else {
        setBrowseTab(initialBrowseTab || 'reviews');
        setSelectedReviewCat('all');
      }
      setSelectedArticleCat('all');
      setArticleSearch('');
      setLightboxState(null);
    }
  }, [isOpen, initialSelectedItem, initialBrowseTab]);

  const reviews = useMemo(() => filterAndSortSkinReviews(dbReviews), [dbReviews]);
  const articles = useMemo(() => mergeAndSortKnowledgeArticles(dbArticles), [dbArticles]);

  // Auto-translate opened article to English via Gemini AI + permanent Firestore cache
  useEffect(() => {
    if (!isOpen || !isEn || !selected?.item || selected.type !== 'article') return;
    const art = selected.item;
    const artId = art.id || art.title;
    if (!artId) return;
    if (art.en?.title || translatedCache[artId]?.title) return;

    let cancelled = false;
    setTranslatingId(artId);
    fetch(AI_TRANSLATE_ARTICLE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articleId: artId, article: art }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.ok && data?.en?.title) {
          setTranslatedCache((prev) => ({ ...prev, [artId]: data.en }));
        }
      })
      .catch((err) => console.warn('Article auto-translate skipped:', err?.message || err))
      .finally(() => {
        if (!cancelled) setTranslatingId((curr) => (curr === artId ? null : curr));
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, isEn, selected, translatedCache]);

  const filteredReviews = useMemo(() => {
    if (selectedReviewCat === 'all') return reviews;
    if (selectedReviewCat === 'cream') return reviews.filter((r) => isCreamReview(r));
    return reviews.filter((r) => r.category === selectedReviewCat);
  }, [reviews, selectedReviewCat]);

  const filteredArticles = useMemo(() => {
    const q = articleSearch.trim().toLowerCase();
    return articles.filter((art) => {
      if (selectedArticleCat !== 'all' && art.category !== selectedArticleCat) return false;
      if (!q) return true;
      const hay = [
        art.title,
        art.subtitle,
        ...(Array.isArray(art.tags) ? art.tags : []),
        ...(Array.isArray(art.herbsHighlight) ? art.herbsHighlight : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [articles, selectedArticleCat, articleSearch]);

  if (!isOpen) return null;

  const handleOpenItem = (type, item) => {
    const extUrl = normalizeExternalUrl(item);
    if (extUrl && !hasInAppContent(item)) {
      window.open(extUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setSelected({ type, item });
  };

  // --- DETAIL VIEW (REVIEW OR ARTICLE) ---
  if (selected?.item) {
    const { type, item: rawItem } = selected;
    const isReview = type === 'review';
    const enData = !isReview && isEn ? (rawItem.en?.title ? rawItem.en : translatedCache[rawItem.id || rawItem.title]) : null;
    const isTranslatingThis = !isReview && isEn && translatingId === (rawItem.id || rawItem.title);
    const item = enData
      ? {
          ...rawItem,
          title: enData.title || rawItem.title,
          subtitle: enData.subtitle || rawItem.subtitle,
          herbsHighlight: Array.isArray(enData.herbsHighlight) && enData.herbsHighlight.length > 0 ? enData.herbsHighlight : rawItem.herbsHighlight,
          caution: enData.caution || rawItem.caution,
          content: enData.content || rawItem.content,
          sections: Array.isArray(enData.sections) && enData.sections.length > 0 ? enData.sections : rawItem.sections,
        }
      : rawItem;
    const isCream = isReview && isCreamReview(item);
    const beforeImg = item.beforePhoto || item.beforeImage || '';
    const afterImg = item.afterPhoto || item.afterImage || '';
    const coverImg = item.coverImage || item.image || '';
    const hasBeforeAfter = Boolean(beforeImg || afterImg);
    const extUrl = normalizeExternalUrl(item);
    const rating = item.rating ? Math.min(5, Math.max(1, Number(item.rating))) : 0;

    const catMeta = isReview ? null : getArticleCategoryMeta(item.category);
    const readTimeText =
      item.readTime || (item.readMinutes ? `อ่านประมาณ ${item.readMinutes} นาที` : 'อ่านประมาณ 4 นาที');
    const title = isReview
      ? item.headline || item.title || item.productName || item.courseName || (isCream ? 'รีวิวผลิตภัณฑ์ไอริส' : 'รีวิวผลลัพธ์การดูแลผิวหน้า')
      : item.title;
    const branchText = item.branch
      ? `สาขา${String(item.branch).replace(/^สาขา/, '')}`
      : 'Iris Clinic';
    const paragraphs = String(item.content || item.body || item.notes || '')
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const herbsHighlight = Array.isArray(item.herbsHighlight) ? item.herbsHighlight : [];
    const tags = Array.isArray(item.tags) ? item.tags : [];
    const tlStats = isReview ? getReviewTimelineStats(item) : { entries: [], stepCount: 0, photoCount: 0 };

    // รวมรูปทั้งหมดในเคสนี้เพื่อกดซูมเลื่อนดูได้ทุกภาพใน Lightbox
    const allGalleryPhotos = (() => {
      if (!isReview) return [];
      const arr = [];
      const seen = new Set();
      const pushUnique = (url, caption) => {
        if (!url || seen.has(url)) return;
        seen.add(url);
        arr.push({ url, caption });
      };
      if (beforeImg) pushUnique(beforeImg, `BEFORE${item.beforeDate ? ` (${item.beforeDate})` : ''}`);
      if (afterImg) pushUnique(afterImg, `AFTER${item.afterDate ? ` (${item.afterDate})` : ''}`);
      tlStats.entries.forEach((step, sIdx) => {
        (step.photos || []).forEach((u) =>
          pushUnique(u, `${step.stageLabel || `ช่วงที่ ${sIdx + 1}`}${step.date ? ` • ${step.date}` : ''}`)
        );
      });
      return arr;
    })();

    const openPhotoLightbox = (url) => {
      const idx = allGalleryPhotos.findIndex((p) => p.url === url);
      setLightboxState({
        photos: allGalleryPhotos.length > 0 ? allGalleryPhotos : [{ url, caption: title }],
        index: idx >= 0 ? idx : 0,
      });
    };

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
                setBrowseTab(isReview ? 'reviews' : 'articles');
                setSelected(null);
              }}
              className="flex items-center gap-1 text-xs font-bold text-gray-600 hover:text-gray-900 px-2 py-1 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <ArrowLeft size={15} />
              <span>{isReview ? 'รีวิวทั้งหมด' : 'บทความทั้งหมด'}</span>
            </button>

            <span className="text-xs font-black text-gray-800">
              {isReview ? 'รีวิวผิวหน้าจริง' : 'คลังบทความ Iris Clinic'}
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
            {isReview && hasBeforeAfter ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 bg-stone-100 p-2">
                {beforeImg && (
                  <div
                    onClick={() => openPhotoLightbox(beforeImg)}
                    className="relative rounded-2xl overflow-hidden bg-white cursor-zoom-in"
                  >
                    <img
                      src={beforeImg}
                      alt="Before"
                      className="w-full max-h-64 object-cover"
                    />
                    <span className="absolute bottom-2.5 left-2.5 bg-black/70 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full tracking-wider">
                      BEFORE
                    </span>
                  </div>
                )}
                {afterImg && (
                  <div
                    onClick={() => openPhotoLightbox(afterImg)}
                    className="relative rounded-2xl overflow-hidden bg-white cursor-zoom-in"
                  >
                    <img
                      src={afterImg}
                      alt="After"
                      className="w-full max-h-64 object-cover"
                    />
                    <span className="absolute bottom-2.5 right-2.5 bg-teal-600/90 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full tracking-wider">
                      AFTER
                    </span>
                  </div>
                )}
              </div>
            ) : coverImg ? (
              <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
                <img src={coverImg} alt={title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
              </div>
            ) : (
              <div className="bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-700 p-5 text-white relative overflow-hidden">
                <Leaf size={56} className="absolute right-4 bottom-2 text-white/15 pointer-events-none" />
                <h2 className="relative z-10 text-lg font-black leading-snug">{title}</h2>
              </div>
            )}

            {/* Content Area */}
            <div
              key={`${rawItem.id || rawItem.title}_${enData ? 'en' : 'th'}`}
              data-no-translate={enData ? 'true' : undefined}
              className="p-5 space-y-4"
            >
              {isTranslatingThis && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-bold animate-pulse">
                  <Sparkles size={13} className="shrink-0" />
                  <span>Translating article to English...</span>
                </div>
              )}
              {/* Badges + Title */}
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                  {isReview ? (
                    <>
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        {getReviewCategoryLabel(item.category)}
                      </span>
                      {item.sessionLabel && (
                        <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                          {item.sessionLabel}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 inline-flex items-center gap-1">
                        <span>{catMeta?.emoji}</span>
                        <span>{catMeta?.label}</span>
                      </span>
                      <span className="text-[10px] text-gray-500 font-bold flex items-center gap-1">
                        <Clock size={11} /> {readTimeText}
                      </span>
                    </>
                  )}
                </div>

                {(coverImg || (isReview && hasBeforeAfter)) && (
                  <h2 className="text-lg font-black text-gray-900 leading-snug">{title}</h2>
                )}
              </div>

              {/* Meta Row */}
              {isReview ? (
                <div className={`border rounded-2xl p-3.5 flex items-center justify-between gap-3 ${isCream ? 'bg-rose-50/70 border-rose-100' : 'bg-amber-50/70 border-amber-100'}`}>
                  <div className="min-w-0">
                    {(item.productName || item.courseName) && (
                      <p className={`text-xs font-black truncate ${isCream ? 'text-rose-700' : 'text-teal-800'}`}>
                        {item.productName || item.courseName}
                      </p>
                    )}
                    <p className="text-[11px] text-gray-600 flex items-center gap-1 mt-0.5">
                      <MapPin size={11} className={`${isCream ? 'text-rose-500' : 'text-amber-600'} shrink-0`} />
                      <span>{item.source === 'customer_order' ? `${item.customerName || 'ลูกค้า'} • ผู้ซื้อสินค้าจริง` : branchText}</span>
                    </p>
                  </div>
                  {rating > 0 ? (
                    <div className="flex flex-col items-end shrink-0">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: rating }).map((_, i) => (
                          <Star key={i} size={12} className="fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                      <span className="text-[9px] text-gray-500 font-bold mt-0.5">{rating.toFixed(1)} / 5.0</span>
                    </div>
                  ) : (
                    <span className="text-[10px] font-bold bg-white text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full shrink-0">
                      {isCream ? 'รีวิวครีมจริง' : 'เคสรีวิวจริง'}
                    </span>
                  )}
                </div>
              ) : (
                <div className="space-y-2 border-b border-gray-100 pb-3">
                  {item.subtitle && (
                    <p className="text-xs text-gray-600 leading-relaxed font-medium">
                      {item.subtitle}
                    </p>
                  )}
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                    <Sparkles size={13} className="text-amber-500" />
                    <span className="font-bold text-gray-700">
                      เรียบเรียงโดย {item.authorName || item.author || 'ทีมผู้เชี่ยวชาญ Iris Clinic'}
                    </span>
                  </div>
                </div>
              )}

              {/* Herbs / Active Ingredients Highlight (from knowledge_articles) */}
              {!isReview && herbsHighlight.length > 0 && (
                <div className="bg-gradient-to-br from-emerald-50/90 to-teal-50/70 border border-emerald-200/70 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-emerald-800 font-black text-xs">
                    <Leaf size={14} className="text-emerald-600 shrink-0" />
                    <span>สารสกัดสมุนไพร &amp; จุดเด่นในบทความนี้</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {herbsHighlight.map((herb, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full bg-white/90 border border-emerald-200 text-emerald-900 text-[10px] font-bold"
                      >
                        🌿 {herb}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Paragraphs / Review Notes */}
              {paragraphs.length > 0 && (
                <div className="space-y-2.5 text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                  {paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              )}

              {/* Structured Article Sections (matching PublicArticlePage.jsx) */}
              {Array.isArray(item.sections) && item.sections.length > 0 && (
                <div className="space-y-3.5">
                  {item.sections.map((sec, idx) => (
                    <div
                      key={idx}
                      className="bg-gray-50/80 border border-gray-100 rounded-2xl p-4 space-y-2"
                    >
                      {sec.heading && (
                        <h3 className="text-xs font-black text-gray-900 flex items-start gap-2 leading-snug">
                          <span className="w-1 h-4 rounded-full bg-gradient-to-b from-teal-500 to-emerald-500 shrink-0 mt-0.5" />
                          <span>{sec.heading}</span>
                        </h3>
                      )}
                      {(sec.body || sec.text) && (
                        <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                          {sec.body || sec.text}
                        </p>
                      )}
                      {sec.image && (
                        <div className="pt-1">
                          <div
                            onClick={() => openPhotoLightbox(sec.image)}
                            className="relative rounded-2xl overflow-hidden border border-gray-200/80 bg-white shadow-xs cursor-zoom-in group max-w-[300px] mx-auto"
                          >
                            <img
                              src={sec.image}
                              alt={sec.imageCaption || sec.heading || 'ภาพประกอบขั้นตอน'}
                              className="w-full h-auto object-contain block"
                              loading="lazy"
                            />
                            <span className="absolute bottom-2 right-2 bg-black/65 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                              แตะเพื่อขยาย
                            </span>
                          </div>
                          {sec.imageCaption && (
                            <p className="text-[11px] text-gray-500 text-center mt-1.5 font-medium">
                              {sec.imageCaption}
                            </p>
                          )}
                        </div>
                      )}
                      {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                        <ul className="space-y-1.5 pt-0.5">
                          {sec.bullets.map((b, bIdx) => (
                            <li
                              key={bIdx}
                              className="text-xs text-gray-700 flex items-start gap-2 leading-relaxed"
                            >
                              <CheckCircle2 size={13} className="text-teal-600 shrink-0 mt-0.5" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.tip && (
                        <div className="mt-2 p-3 rounded-xl bg-[#FAF6EE] border border-amber-200/80 flex items-start gap-2">
                          <Sparkles size={13} className="text-amber-600 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-amber-950 leading-relaxed">
                            <span className="font-black text-amber-800">เคล็ดลับจากคลินิก: </span>
                            {sec.tip}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Caution / Medical Note */}
              {!isReview && item.caution && (
                <div className="rounded-2xl bg-stone-100/90 border border-stone-200 p-3.5 flex items-start gap-2.5">
                  <ShieldAlert size={16} className="text-stone-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-stone-600 leading-relaxed">
                    <strong className="text-stone-800">ข้อควรระวังและคำแนะนำ: </strong>
                    {item.caution}
                  </p>
                </div>
              )}

              {/* Tags */}
              {!isReview && tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-lg bg-gray-100 text-gray-600 text-[10px] font-bold"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}

              {/* Review Progress Timeline (Multi-Photo & Milestones) */}
              {isReview && tlStats.entries.length > 0 && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                      <Clock size={14} className="text-indigo-600" />
                      <span>ไทม์ไลน์พัฒนาการ ({tlStats.stepCount} ช่วงเวลา)</span>
                    </h3>
                    <span className="text-[10px] font-bold text-gray-400">
                      แตะที่รูปเพื่อขยายดูเต็มจอ
                    </span>
                  </div>

                  <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-indigo-400 before:via-teal-400 before:to-emerald-500">
                    {tlStats.entries.map((step, sIdx) => {
                      const stepPhotos = Array.isArray(step.photos) ? step.photos.filter(Boolean) : [];
                      return (
                        <div key={step.id || sIdx} className="relative">
                          {/* Milestone Dot */}
                          <span className="absolute -left-5 top-1 w-4 h-4 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center ring-4 ring-white shadow-xs">
                            {sIdx + 1}
                          </span>

                          <div className="bg-gray-50/90 border border-gray-100 rounded-2xl p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span className="text-xs font-black text-gray-900">
                                {step.stageLabel || `ช่วงที่ ${sIdx + 1}`}
                              </span>
                              {step.date && (
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                                  {step.date}
                                </span>
                              )}
                            </div>

                            {step.note && (
                              <p className="text-[11px] text-gray-600 leading-relaxed whitespace-pre-line">
                                {step.note}
                              </p>
                            )}

                            {stepPhotos.length > 0 && (
                              <div
                                className={`grid gap-1.5 pt-0.5 ${
                                  stepPhotos.length === 1
                                    ? 'grid-cols-1'
                                    : stepPhotos.length === 2
                                    ? 'grid-cols-2'
                                    : 'grid-cols-3'
                                }`}
                              >
                                {stepPhotos.map((u, pIdx) => (
                                  <button
                                    key={pIdx}
                                    type="button"
                                    onClick={() => openPhotoLightbox(u)}
                                    className={`relative rounded-xl overflow-hidden bg-white border border-gray-200/70 cursor-zoom-in active:scale-95 transition-transform ${
                                      stepPhotos.length === 1 ? 'aspect-[16/10]' : 'aspect-square'
                                    }`}
                                  >
                                    <img
                                      src={u}
                                      alt={step.stageLabel || `รูปที่ ${pIdx + 1}`}
                                      className="w-full h-full object-cover"
                                      loading="lazy"
                                    />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Review Disclaimer */}
              {isReview && (
                <p className="text-[10px] text-gray-400 leading-relaxed pt-1">
                  *ผลลัพธ์ขึ้นอยู่กับสภาพผิวของแต่ละบุคคล
                </p>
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
                  onGoToShop(item.ctaShopTab || (isCream ? 'products' : isReview ? 'courses' : 'products'));
                }}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:opacity-95 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-md shadow-teal-500/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                <span>
                  {item.ctaLabel || (isCream ? 'ดูครีม / ผลิตภัณฑ์ในร้านค้า' : isReview ? 'ดูคอร์สที่เกี่ยวข้องในร้านค้า' : 'เลือกชมผลิตภัณฑ์ & คอร์ส')}
                </span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Fullscreen Photo Lightbox */}
        {lightboxState && lightboxState.photos?.[lightboxState.index] && (
          <div
            className="fixed inset-0 z-[300] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxState(null);
            }}
          >
            <div className="w-full max-w-lg flex items-center justify-between text-white mb-3 px-1">
              <div className="min-w-0">
                <p className="text-xs font-black truncate">
                  {lightboxState.photos[lightboxState.index].caption || title}
                </p>
                <p className="text-[10px] text-white/60">
                  รูปที่ {lightboxState.index + 1} / {lightboxState.photos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxState(null)}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div
              className="relative w-full max-w-lg flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={lightboxState.photos[lightboxState.index].url}
                alt=""
                className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
              />
              {lightboxState.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxState((prev) => ({
                        ...prev,
                        index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
                      }))
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxState((prev) => ({
                        ...prev,
                        index: (prev.index + 1) % prev.photos.length,
                      }))
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- BROWSE ALL VIEW ---
  const list = browseTab === 'reviews' ? filteredReviews : filteredArticles;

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
        <div className="bg-white px-5 pt-4 pb-3 border-b border-gray-100 shrink-0 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-gray-900">คลังรีวิว &amp; บทความ</h3>
              <p className="text-[10px] text-gray-400 font-medium">
                ดึงข้อมูลจริงจากคลังรีวิวผิวหน้าและคลังบทความ Iris Clinic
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
              <Camera size={14} />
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

          {/* Search for Articles */}
          {browseTab === 'articles' && (
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={articleSearch}
                onChange={(e) => setArticleSearch(e.target.value)}
                placeholder="ค้นหาบทความ เช่น ทานาคา, ฝ้า, สิว, โครงสร้างผิว..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-100 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              />
            </div>
          )}

          {/* Category Filter Chips */}
          <div className="flex overflow-x-auto gap-1.5 pb-0.5 scrollbar-hide">
            {browseTab === 'reviews'
              ? REVIEW_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedReviewCat(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedReviewCat === cat.id
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))
              : ARTICLE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedArticleCat(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1 ${
                      selectedArticleCat === cat.id
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto p-4 space-y-3 flex-1">
          {list.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
              <p className="text-xs font-bold text-gray-600">
                {browseTab === 'reviews' ? 'ยังไม่มีรีวิวในหมวดหมู่นี้' : 'ไม่พบบทความที่ค้นหา'}
              </p>
            </div>
          ) : (
            list.map((item) => {
              const isReview = browseTab === 'reviews';
              const beforeImg = item.beforePhoto || item.beforeImage || '';
              const afterImg = item.afterPhoto || item.afterImage || '';
              const coverImg = item.coverImage || item.image || afterImg || beforeImg || '';
              const extUrl = normalizeExternalUrl(item);
              const isDirectExternal = Boolean(extUrl && !hasInAppContent(item));
              const catMeta = isReview ? null : getArticleCategoryMeta(item.category);
              const enItem = !isReview && isEn ? (item.en?.title ? item.en : translatedCache[item.id]) : null;
              const title = isReview
                ? item.headline || item.title || item.courseName || 'รีวิวผลลัพธ์การดูแลผิวหน้า'
                : enItem?.title || item.title;
              const readTimeText = isEn
                ? `${item.readMinutes || 4} min read`
                : item.readTime || (item.readMinutes ? `อ่าน ${item.readMinutes} นาที` : 'อ่าน 4 นาที');

              return (
                <div
                  key={item.id}
                  onClick={() => handleOpenItem(isReview ? 'review' : 'article', item)}
                  className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-2xs hover:shadow-md transition-all cursor-pointer active:scale-[0.98] flex gap-3 items-start"
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-stone-100 relative">
                    {isReview && beforeImg && afterImg ? (
                      <div className="w-full h-full grid grid-cols-2">
                        <img src={beforeImg} alt="Before" className="w-full h-full object-cover border-r border-white" loading="lazy" />
                        <img src={afterImg} alt="After" className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    ) : coverImg ? (
                      <img src={coverImg} alt={title} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white">
                        {isReview ? <Camera size={22} /> : <Leaf size={22} />}
                      </div>
                    )}
                  </div>

                  {/* Text */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span
                        className={`text-[9px] font-black px-2 py-0.5 rounded-full truncate ${
                          isReview
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-teal-50 text-teal-800'
                        }`}
                      >
                        {isReview
                          ? getReviewCategoryLabel(item.category)
                          : `${catMeta?.emoji || ''} ${catMeta?.label || 'บทความ'}`}
                      </span>
                      {isReview
                        ? item.sessionLabel && (
                            <span className="text-[9px] font-bold text-teal-700 shrink-0">
                              {item.sessionLabel}
                            </span>
                          )
                        : (
                            <span className="text-[9px] text-gray-400 font-bold flex items-center gap-0.5 shrink-0">
                              <Clock size={9} /> {readTimeText}
                            </span>
                          )}
                    </div>

                    <h4 className="text-xs font-black text-gray-900 leading-snug line-clamp-2 mb-1">
                      {title}
                    </h4>
                    <p className="text-[10px] text-gray-500 line-clamp-2 leading-relaxed">
                      {isReview
                        ? item.notes || item.courseName || ''
                        : item.subtitle || item.summary || ''}
                    </p>

                    <div className="mt-2 flex items-center justify-between text-[10px]">
                      <span className="text-gray-400 font-bold truncate">
                        {isReview
                          ? `สาขา${String(item.branch || 'ไอริส').replace(/^สาขา/, '')}`
                          : item.authorName || item.author || 'Iris Clinic'}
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
            })
          )}
        </div>
      </div>
    </div>
  );
}
