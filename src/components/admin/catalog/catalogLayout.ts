import { CatalogProductsPerRow } from './types';

// Pure layout math, shared by the PDF styles and the admin page (which needs
// the image aspect before lazily loading react-pdf). No react-pdf import here.

// A4 in points.
export const PAGE_W = 595.28;
const PAGE_H = 841.89;
export const MARGIN_X = 36;
export const PAGE_PAD_TOP = 66;
export const PAGE_PAD_BOTTOM = 54;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const CONTENT_H = PAGE_H - PAGE_PAD_TOP - PAGE_PAD_BOTTOM;
export const SLOT_PAD = 5;
export const SLOT_GAP = 10;
/** Height of a section heading (groupHeader incl. margins), plus a little slack. */
const GROUP_HEADER_H = 66;

/** How many card rows a page holds for each column count. */
const ROWS_PER_PAGE: Record<CatalogProductsPerRow, number> = { 2: 2, 3: 2, 4: 3 };

/**
 * Card metrics per column count. Rows are sized so exactly ROWS_PER_PAGE of
 * them fill a page even when a section heading starts on it — so pages come
 * out full instead of two rows and a band of white. The image box takes
 * whatever height is left after the text, and photos are letterboxed to that
 * box's exact shape (see prepareCatalogImages), so nothing is cropped.
 */
export function cardMetrics(perRow: CatalogProductsPerRow) {
  const slotW = CONTENT_W / perRow;
  const imageW = slotW - SLOT_PAD * 2;
  const nameSize = perRow === 2 ? 12 : perRow === 3 ? 10 : 8.6;
  const priceSize = perRow === 2 ? 12 : perRow === 3 ? 10 : 9;
  const descLines = perRow === 2 ? 3 : 2;

  // Worst case (every field on): tag + 2-line name + description + price row + gap.
  const textH =
    14.5 + // tag
    (3 + nameSize * 1.25 * 2) + // name
    (4 + 6.8 * 1.45 * descLines) + // description
    (11.5 + priceSize * 1.3) + // price row
    SLOT_GAP +
    6; // rounding slack so a row never spills by a hair
  const rowH = Math.floor((CONTENT_H - GROUP_HEADER_H) / ROWS_PER_PAGE[perRow]);
  const imageH = Math.round(rowH - textH);

  return { slotW, imageW, imageH, aspect: imageW / imageH, nameSize, priceSize, descLines };
}
