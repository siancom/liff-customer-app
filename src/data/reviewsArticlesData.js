import { ARTICLE_CATEGORIES, STARTER_ARTICLES } from './starterArticles';

export { ARTICLE_CATEGORIES, STARTER_ARTICLES };

export const REVIEW_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'cream', label: 'รีวิวครีม / สินค้า' },
  { id: 'acne', label: 'สิว / รอยสิว' },
  { id: 'melasma', label: 'ฝ้า / กระ' },
  { id: 'brightening', label: 'หน้าใส / บำรุงผิว' },
  { id: 'mole', label: 'จี้ไฝ / ติ่งเนื้อ' },
  { id: 'ipl', label: 'IPL / เลเซอร์' },
  { id: 'other', label: 'อื่นๆ' },
];

export function isCreamReview(item) {
  if (!item) return false;
  return item.category === 'cream' || item.category === 'product' || item.reviewType === 'cream';
}

export function getReviewCategoryLabel(catId) {
  if (catId === 'product') return 'รีวิวครีม / สินค้า';
  return REVIEW_CATEGORIES.find((c) => c.id === catId)?.label || 'ดูแลผิวหน้า';
}

export function getArticleCategoryMeta(catId) {
  return (
    ARTICLE_CATEGORIES.find((c) => c.id === catId) || {
      id: catId || 'other',
      label: catId || 'ความรู้ดูแลผิว',
      emoji: '🌿',
    }
  );
}

export function getTimestampSortKey(item) {
  const val = item?.updatedAt || item?.createdAt || '';
  if (!val) return '';
  if (typeof val === 'object' && typeof val.seconds === 'number') {
    return new Date(val.seconds * 1000).toISOString();
  }
  return String(val);
}

export function getReviewTimelineStats(item) {
  const entries = Array.isArray(item?.timelineEntries)
    ? item.timelineEntries.filter(
        (s) => s && ((Array.isArray(s.photos) && s.photos.length > 0) || s.note || s.stageLabel)
      )
    : [];
  const timelinePhotos = entries.reduce(
    (sum, s) => sum + (Array.isArray(s.photos) ? s.photos.filter(Boolean).length : 0),
    0
  );
  const extraPhotos =
    (item?.beforePhoto || item?.beforeImage ? 1 : 0) +
    (item?.afterPhoto || item?.afterImage ? 1 : 0);
  return {
    entries,
    stepCount: entries.length,
    photoCount: timelinePhotos > 0 ? timelinePhotos : extraPhotos,
  };
}

/**
 * กรองและเรียงรีวิวจาก collection `skin_reviews` ของฝั่งแอดมิน (ตรงกับ PublicReviewsPage.jsx)
 * รองรับทั้งรีวิวผิวหน้า (Before/After), ไทม์ไลน์หลายรูป และรีวิวครีม/สินค้า (รวมรีวิวจากลูกค้า)
 */
export function filterAndSortSkinReviews(dbReviews = []) {
  return (dbReviews || [])
    .filter((r) => {
      if (!r || r.isActive === false || r.consentGranted === false) return false;
      const isPublishedOrReady = r.status === 'published' || r.status === 'ready';
      if (!isPublishedOrReady) return false;
      const { stepCount, photoCount } = getReviewTimelineStats(r);
      const hasPhoto =
        photoCount > 0 ||
        Boolean(r.beforePhoto || r.afterPhoto || r.beforeImage || r.afterImage || r.image || r.coverImage);
      const hasCreamText = isCreamReview(r) && Boolean(String(r.notes || r.headline || '').trim());
      return hasPhoto || stepCount > 0 || hasCreamText;
    })
    .sort((a, b) => getTimestampSortKey(b).localeCompare(getTimestampSortKey(a)));
}

/**
 * รวมบทความจาก collection `knowledge_articles` ของฝั่งแอดมิน + STARTER_ARTICLES (ตรงกับ PublicArticlesHubPage.jsx)
 */
export function mergeAndSortKnowledgeArticles(dbArticles = []) {
  const publishedDb = (dbArticles || []).filter(
    (a) => a && a.isActive !== false && (a.status || 'published') === 'published'
  );

  const mapById = new Map();
  STARTER_ARTICLES.forEach((a) => mapById.set(a.id, a));
  publishedDb.forEach((a) => mapById.set(a.id, a));

  return Array.from(mapById.values()).sort((a, b) =>
    getTimestampSortKey(b).localeCompare(getTimestampSortKey(a))
  );
}

export function normalizeExternalUrl(item) {
  const raw = String(item?.externalUrl || item?.url || item?.link || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return `https://${raw}`;
}

export function hasInAppContent(item) {
  if (!item) return false;
  const body = String(item.content || item.body || item.notes || '').trim();
  const hasSections = Array.isArray(item.sections) && item.sections.length > 0;
  const hasTimeline = Array.isArray(item.timelineEntries) && item.timelineEntries.length > 0;
  const hasPhotos = Boolean(
    item.beforePhoto || item.afterPhoto || item.beforeImage || item.afterImage || item.image || item.coverImage
  );
  return body.length > 0 || hasSections || hasTimeline || hasPhotos;
}
