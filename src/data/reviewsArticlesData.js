import { ARTICLE_CATEGORIES, STARTER_ARTICLES } from './starterArticles';

export { ARTICLE_CATEGORIES, STARTER_ARTICLES };

export const REVIEW_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'acne', label: 'สิว / รอยสิว' },
  { id: 'melasma', label: 'ฝ้า / กระ' },
  { id: 'brightening', label: 'หน้าใส / บำรุงผิว' },
  { id: 'mole', label: 'จี้ไฝ / ติ่งเนื้อ' },
  { id: 'ipl', label: 'IPL / เลเซอร์' },
  { id: 'other', label: 'อื่นๆ' },
];

export function getReviewCategoryLabel(catId) {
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

/**
 * กรองและเรียงรีวิวจาก collection `skin_reviews` ของฝั่งแอดมิน (ตรงกับ PublicReviewsPage.jsx)
 */
export function filterAndSortSkinReviews(dbReviews = []) {
  return (dbReviews || [])
    .filter(
      (r) =>
        r &&
        r.isActive !== false &&
        r.consentGranted !== false &&
        (r.status === 'published' || r.status === 'ready') &&
        (r.beforePhoto || r.afterPhoto || r.beforeImage || r.afterImage || r.image || r.coverImage)
    )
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
  const hasPhotos = Boolean(
    item.beforePhoto || item.afterPhoto || item.beforeImage || item.afterImage
  );
  return body.length > 0 || hasSections || hasPhotos;
}
