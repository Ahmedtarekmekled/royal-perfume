import { StyleSheet } from '@react-pdf/renderer';
import { CATALOG_COLORS as C } from './types';
import {
  BANNER_MARGIN_BOTTOM,
  BANNER_MARGIN_TOP,
  GROUP_HEADER_GAP,
  GROUP_HEADER_H,
  MARGIN_X,
  PAGE_PAD_BOTTOM,
  PAGE_PAD_TOP,
  SLOT_GAP,
  SLOT_PAD,
} from './catalogLayout';

export { cardMetrics, PAGE_W, MARGIN_X } from './catalogLayout';

const SERIF = 'Playfair';
const SANS = 'Inter';

export const catalogStyles = StyleSheet.create({
  page: {
    paddingTop: PAGE_PAD_TOP,
    paddingBottom: PAGE_PAD_BOTTOM,
    paddingHorizontal: MARGIN_X,
    fontFamily: SANS,
    fontSize: 9,
    color: C.ink,
    backgroundColor: '#FFFFFF',
  },

  // ── Cover ─────────────────────────────────────────────────────────
  coverPage: {
    fontFamily: SANS,
    color: C.ink,
    backgroundColor: '#FFFFFF',
  },
  coverFrame: {
    position: 'absolute',
    top: 22,
    left: 22,
    right: 22,
    bottom: 22,
    borderWidth: 0.75,
    borderColor: C.ink,
  },
  coverFrameInner: {
    position: 'absolute',
    top: 27,
    left: 27,
    right: 27,
    bottom: 27,
    borderWidth: 0.4,
    borderColor: C.gold,
  },
  coverBody: {
    flexGrow: 1,
    paddingTop: 64,
    paddingHorizontal: 64,
    alignItems: 'center',
  },
  coverLogo: {
    width: 116,
    height: 116,
    objectFit: 'contain',
  },
  coverEyebrow: {
    marginTop: 24,
    fontSize: 8,
    letterSpacing: 3.5,
    textTransform: 'uppercase',
    color: C.gold,
    textAlign: 'center',
  },
  coverTitle: {
    marginTop: 10,
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 36,
    lineHeight: 1.15,
    textAlign: 'center',
  },
  coverRule: {
    width: 46,
    height: 1,
    backgroundColor: C.ink,
    marginTop: 16,
    marginBottom: 14,
  },
  coverSubtitle: {
    fontSize: 9,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: C.body,
    textAlign: 'center',
  },
  coverDescription: {
    marginTop: 12,
    maxWidth: 360,
    fontFamily: SERIF,
    fontSize: 11,
    lineHeight: 1.6,
    color: C.body,
    textAlign: 'center',
  },
  coverImage: {
    width: '100%',
    height: 236,
    objectFit: 'cover',
  },
  coverStats: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  coverStat: {
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  coverStatDivider: {
    width: 0.5,
    backgroundColor: C.rule,
  },
  coverStatValue: {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 20,
  },
  coverStatLabel: {
    marginTop: 3,
    fontSize: 6.5,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: C.muted,
  },
  coverBand: {
    marginHorizontal: 27,
    marginBottom: 27,
    backgroundColor: C.ink,
    paddingVertical: 20,
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  coverBandCompany: {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 14,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  coverBandLine: {
    marginTop: 5,
    fontSize: 7.5,
    color: '#D6D3CE',
    textAlign: 'center',
    letterSpacing: 0.4,
  },
  coverBandDate: {
    marginTop: 9,
    fontSize: 6.5,
    color: C.gold,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },

  // ── Contents ──────────────────────────────────────────────────────
  tocEyebrow: {
    fontSize: 7.5,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: C.gold,
  },
  tocTitle: {
    marginTop: 6,
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 30,
  },
  tocRule: {
    width: 46,
    height: 1,
    backgroundColor: C.ink,
    marginTop: 12,
    marginBottom: 12,
  },
  tocGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tocRow: {
    width: '47%',
    height: 18.5,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.5,
    borderBottomColor: C.rule,
    textDecoration: 'none',
    color: C.ink,
  },
  tocIndex: {
    width: 26,
    fontSize: 7.5,
    color: C.muted,
  },
  tocName: {
    flexGrow: 1,
    flexShrink: 1,
    fontFamily: SERIF,
    fontSize: 10.5,
  },
  tocCount: {
    fontSize: 7,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: C.muted,
  },

  // ── Running header / footer ───────────────────────────────────────
  headerRow: {
    position: 'absolute',
    top: 24,
    left: MARGIN_X,
    right: MARGIN_X,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: C.ink,
  },
  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: 24,
    height: 24,
    objectFit: 'contain',
    marginRight: 7,
  },
  headerCompany: {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 10,
  },
  headerTitle: {
    fontSize: 6.5,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: C.muted,
  },
  footerRow: {
    position: 'absolute',
    bottom: 22,
    left: MARGIN_X,
    right: MARGIN_X,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 7,
    borderTopWidth: 0.5,
    borderTopColor: C.rule,
  },
  footerText: {
    fontSize: 6.5,
    color: C.muted,
    letterSpacing: 0.3,
  },
  footerPage: {
    fontSize: 6.5,
    color: C.ink,
    letterSpacing: 1,
  },

  // ── Section heading ───────────────────────────────────────────────
  // Fixed height (see GROUP_HEADER_H) so pages can be packed exactly.
  groupHeader: {
    height: GROUP_HEADER_H - GROUP_HEADER_GAP,
    marginBottom: GROUP_HEADER_GAP,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 5,
    borderBottomWidth: 1.2,
    borderBottomColor: C.ink,
  },
  groupEyebrow: {
    fontSize: 6,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: C.gold,
    marginBottom: 2,
  },
  groupHeading: {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 15,
    lineHeight: 1.15,
  },
  groupCount: {
    fontSize: 6.5,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: C.muted,
    paddingBottom: 3,
  },

  // ── Product grid ──────────────────────────────────────────────────
  // One explicit row per line of cards (no flexWrap): react-pdf paginates a
  // wrapping grid card-by-card, which could strand one product on a page.
  row: {
    flexDirection: 'row',
    marginHorizontal: -SLOT_PAD,
  },
  // Height is set per layout (cardMetrics().rowH) so every row is identical.
  slot: {
    paddingHorizontal: SLOT_PAD,
    marginBottom: SLOT_GAP,
    overflow: 'hidden',
  },
  imageBox: {
    borderWidth: 0.5,
    borderColor: C.rule,
    backgroundColor: '#FFFFFF',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    // Photos arrive pre-letterboxed to this box; contain is a safety net only.
    objectFit: 'contain',
  },
  badgePopular: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: C.ink,
    color: '#FFFFFF',
    fontSize: 5.5,
    fontWeight: 600,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    paddingVertical: 2.5,
    paddingHorizontal: 5,
  },
  badgeStock: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 0.5,
    borderColor: C.red,
    color: C.red,
    fontSize: 5.5,
    fontWeight: 600,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    paddingVertical: 2,
    paddingHorizontal: 5,
  },
  cardTag: {
    marginTop: 7,
    fontSize: 6,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: C.gold,
  },
  cardName: {
    marginTop: 3,
    fontFamily: SERIF,
    fontWeight: 700,
    lineHeight: 1.25,
  },
  cardDescription: {
    marginTop: 4,
    fontSize: 6.8,
    lineHeight: 1.45,
    color: C.body,
  },
  cardPriceRow: {
    marginTop: 4,
    paddingTop: 5,
    borderTopWidth: 0.5,
    borderTopColor: C.rule,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  cardPrice: {
    fontWeight: 600,
  },
  cardPriceStrike: {
    marginLeft: 5,
    marginBottom: 1,
    fontSize: 7,
    color: C.muted,
    textDecoration: 'line-through',
  },
  cardSave: {
    marginLeft: 'auto',
    marginBottom: 1,
    fontSize: 6,
    fontWeight: 600,
    letterSpacing: 0.8,
    color: C.red,
    textTransform: 'uppercase',
  },

  // ── Promo banner ──────────────────────────────────────────────────
  // Height is set exactly by bannerBoxHeight() so pages can be packed exactly.
  banner: {
    marginTop: BANNER_MARGIN_TOP,
    marginBottom: BANNER_MARGIN_BOTTOM,
    paddingVertical: 22,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  bannerImageWrap: {
    marginBottom: 12,
    alignItems: 'center',
  },
  bannerTitle: {
    fontFamily: SERIF,
    fontWeight: 700,
    fontSize: 20,
    lineHeight: 1.2,
    textAlign: 'center',
  },
  bannerSubtitle: {
    marginTop: 6,
    fontSize: 8,
    letterSpacing: 2,
    textTransform: 'uppercase',
    textAlign: 'center',
  },

  // ── Watermarks ────────────────────────────────────────────────────
  pageWatermark: {
    position: 'absolute',
    top: '46%',
    left: -100,
    right: -100,
    alignItems: 'center',
    justifyContent: 'center',
    transform: 'rotate(-35deg)',
  },
  pageWatermarkText: {
    fontSize: 60,
    fontFamily: SERIF,
    fontWeight: 700,
    color: '#000000',
    opacity: 0.05,
    textTransform: 'uppercase',
    letterSpacing: 6,
  },
  imageWatermarkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageWatermarkStack: {
    position: 'relative',
  },
  imageWatermarkStrokeText: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});
