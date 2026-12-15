import type { Product } from '@/types';
import type { CatalogBanner, CatalogModel, CatalogModelGroup, CatalogProductsPerRow, CatalogVisibleFields } from './types';

// Pure layout math, shared by the PDF, the on-screen preview and the admin
// page (which needs the image aspect before lazily loading react-pdf). No
// react-pdf import here.
//
// Every block on a product page — section heading, card row, banner — has a
// fixed, known height. That lets paginateCatalog() pack pages exactly and
// hand react-pdf one ready-made page at a time. Letting react-pdf split one
// endless page itself re-laid out everything after each break: minutes of
// CPU for a 1,000-product catalog, which froze the browser tab.

// A4 in points.
export const PAGE_W = 595.28;
const PAGE_H = 841.89;
export const MARGIN_X = 36;
export const PAGE_PAD_TOP = 64;
export const PAGE_PAD_BOTTOM = 54;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
/** Usable height between the running header and footer. */
export const CONTENT_H = PAGE_H - PAGE_PAD_TOP - PAGE_PAD_BOTTOM;
export const SLOT_PAD = 5;
export const SLOT_GAP = 8;
/** Section heading block, including the gap below it. */
export const GROUP_HEADER_H = 46;
export const GROUP_HEADER_GAP = 8;
/** Breathing room kept free on every page so rounding can never overflow it. */
const PAGE_SLACK = 4;

/** How many card rows a full page holds for each column count. */
export const ROWS_PER_PAGE: Record<CatalogProductsPerRow, number> = { 2: 2, 3: 3, 4: 4 };

const ALL_FIELDS: CatalogVisibleFields = {
  price: true,
  discount: true,
  description: true,
  category: true,
  popular: true,
  stock: true,
};

/** Card text sizes per column count (shared with the card component). */
function textSizes(perRow: CatalogProductsPerRow) {
  return {
    nameSize: perRow === 2 ? 12 : perRow === 3 ? 10 : 8.6,
    priceSize: perRow === 2 ? 12 : perRow === 3 ? 10 : 9,
    descLines: perRow === 2 ? 3 : 2,
  };
}

/**
 * Card metrics per column count. A row is sized so ROWS_PER_PAGE rows plus
 * one section heading fill a page. The image box takes whatever height the
 * visible text fields leave, so hiding the description gives bigger photos.
 * Photos are letterboxed to that box's exact shape, so nothing is cropped.
 */
export function cardMetrics(perRow: CatalogProductsPerRow, fields: CatalogVisibleFields = ALL_FIELDS) {
  const slotW = CONTENT_W / perRow;
  const imageW = slotW - SLOT_PAD * 2;
  const { nameSize, priceSize, descLines } = textSizes(perRow);

  const textH =
    (fields.category ? 14.5 : 7) + // tag line, or the name's top margin without it
    (fields.category ? 3 : 0) +
    nameSize * 1.25 * 2 + // name, always two lines so prices align
    (fields.description ? 4 + 6.8 * 1.45 * descLines : 0) +
    (fields.price ? 10 + priceSize * 1.3 : 0) +
    3; // rounding slack

  const rowH = Math.floor((CONTENT_H - PAGE_SLACK - GROUP_HEADER_H) / ROWS_PER_PAGE[perRow]);
  const imageH = Math.round(rowH - SLOT_GAP - textH);

  return {
    slotW,
    imageW,
    imageH,
    /** Total height of one card row, gap included. */
    rowH,
    aspect: imageW / imageH,
    // Pixel width the photo is rasterised at: ~3x the printed box, capped.
    imagePx: Math.min(480, Math.ceil(imageW * 3)),
    nameSize,
    priceSize,
    descLines,
  };
}

// ── Banners ─────────────────────────────────────────────────────────
export const BANNER_IMAGE_BOX = { width: 440, height: 180 };
export const BANNER_MARGIN_TOP = 4;
export const BANNER_MARGIN_BOTTOM = 16;
const BANNER_PAD_V = 22;
const BANNER_TITLE_LINE = 24;
const BANNER_SUBTITLE_H = 6 + 10;
const BANNER_IMAGE_GAP = 12;
/** Rough characters per banner-title line at 20pt serif across the banner. */
const BANNER_TITLE_CHARS_PER_LINE = 42;

export function bannerTitleLines(banner: CatalogBanner): number {
  if (!banner.title) return 0;
  return Math.min(2, Math.ceil(banner.title.length / BANNER_TITLE_CHARS_PER_LINE));
}

/** Inner (box) height of a banner; the PDF gives the banner exactly this height. */
export function bannerBoxHeight(banner: CatalogBanner, hasImage: boolean): number {
  return (
    BANNER_PAD_V * 2 +
    (hasImage ? BANNER_IMAGE_BOX.height + BANNER_IMAGE_GAP : 0) +
    bannerTitleLines(banner) * BANNER_TITLE_LINE +
    (banner.subtitle ? BANNER_SUBTITLE_H : 0)
  );
}

// ── Pagination ──────────────────────────────────────────────────────
export type CatalogPageItem =
  | { kind: 'banner'; banner: CatalogBanner }
  | { kind: 'header'; group: CatalogModelGroup; index: number }
  | { kind: 'row'; key: string; products: Product[] };

/**
 * Packs the product section into pages. A section's heading always stays
 * with its first row (and with any banner placed right before it), so a
 * heading or a banner is never stranded at the bottom of a page. The next
 * section starts right after the previous one whenever it fits — unless
 * "each section on a new page" is switched on.
 */
export function paginateCatalog(
  model: CatalogModel,
  hasBannerImage: (bannerId: string) => boolean
): CatalogPageItem[][] {
  const { rowH } = cardMetrics(model.productsPerRow, model.visibleFields);
  const capacity = CONTENT_H - PAGE_SLACK;
  const bannerH = (b: CatalogBanner) =>
    BANNER_MARGIN_TOP + bannerBoxHeight(b, hasBannerImage(b.id)) + BANNER_MARGIN_BOTTOM;

  const pages: CatalogPageItem[][] = [];
  let page: CatalogPageItem[] = [];
  let used = 0;
  const newPage = () => {
    if (page.length) pages.push(page);
    page = [];
    used = 0;
  };
  const place = (items: CatalogPageItem[], height: number, forceNewPage = false) => {
    if (page.length && (forceNewPage || used + height > capacity)) newPage();
    page.push(...items);
    used += height;
  };

  const leading = model.bannersByGroupId.get(null) || [];
  if (model.groups.length === 0) {
    for (const b of leading) place([{ kind: 'banner', banner: b }], bannerH(b));
  }

  model.groups.forEach((group, index) => {
    const rows: Product[][] = [];
    for (let i = 0; i < group.products.length; i += model.productsPerRow) {
      rows.push(group.products.slice(i, i + model.productsPerRow));
    }
    // A banner set "after section N" travels with section N+1's heading (and
    // "before the first section" with the first one).
    const before = index === 0 ? leading : model.bannersByGroupId.get(model.groups[index - 1].id) || [];
    const start: CatalogPageItem[] = [
      ...before.map((banner) => ({ kind: 'banner' as const, banner })),
      { kind: 'header', group, index },
    ];
    let startH = before.reduce((h, b) => h + bannerH(b), 0) + GROUP_HEADER_H;
    if (rows[0]) {
      start.push({ kind: 'row', key: rows[0][0].id, products: rows[0] });
      startH += rowH;
    }
    place(start, startH, model.sectionPageBreak && index > 0);
    for (const row of rows.slice(1)) place([{ kind: 'row', key: row[0].id, products: row }], rowH);

    if (index === model.groups.length - 1) {
      for (const b of model.bannersByGroupId.get(group.id) || []) place([{ kind: 'banner', banner: b }], bannerH(b));
    }
  });

  newPage();
  return pages;
}
