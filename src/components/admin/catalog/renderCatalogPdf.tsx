import { pdf } from '@react-pdf/renderer';
import CatalogPDF from './CatalogPDF';
import { BANNER_IMAGE_BOX } from './CatalogPromoBanner';
import { cardMetrics } from './catalogLayout';
import { fitImage, mapWithConcurrency, resizeImage } from './catalogPdfImages';
import { CatalogModel } from './types';

export interface CatalogPdfJob {
  model: CatalogModel;
  categoryNameById: Map<string, string>;
  brandNameById: Map<string, string>;
}

export type CatalogPdfProgress =
  | { stage: 'images'; done: number; total: number }
  | { stage: 'layout' };

// Photos are small (a few dozen KB from the resize proxy), so many can be in flight.
const CONCURRENCY = 16;

/**
 * Builds the catalog PDF: prepares every image, then lays out and renders the
 * document. Runs inside a Web Worker (see catalogPdf.worker.ts) so the admin
 * page stays responsive; it only uses worker-safe APIs, so it can also run on
 * the main thread as a fallback.
 */
export async function renderCatalogPdf(
  { model, categoryNameById, brandNameById }: CatalogPdfJob,
  onProgress: (p: CatalogPdfProgress) => void
): Promise<Blob> {
  const products = model.groups.flatMap((g) => g.products);
  const banners = Array.from(model.bannersByGroupId.values()).flat();
  const m = cardMetrics(model.productsPerRow, model.visibleFields);
  const photoW = m.imagePx;
  const photoH = Math.round(photoW / m.aspect);
  // Logos, cover and banner photos are letterboxed onto their exact box
  // (3x for print sharpness) so nothing is ever cropped or stretched.
  const fitLogo = (url: string) => (url ? fitImage(url, 480, 480, '#FFFFFF', 0.02) : Promise.resolve(''));
  const wantsLogoWatermark = model.imageWatermark.mode === 'logo' && !!model.imageWatermark.logoUrl;

  let lastReported = 0;
  const [photos, coverLogo, coverImage, headerLogo, bannerImages, watermarkLogo] = await Promise.all([
    mapWithConcurrency(
      products,
      CONCURRENCY,
      (p) => fitImage(p.images?.[0], photoW, photoH, '#FFFFFF', 0.04),
      (done, total) => {
        if (done - lastReported >= 20 || done === total) {
          lastReported = done;
          onProgress({ stage: 'images', done, total });
        }
      }
    ),
    fitLogo(model.cover.logoUrl),
    // Full-bleed cover photo, cropped to fill by the PDF (objectFit: cover).
    model.cover.coverImageUrl ? resizeImage(model.cover.coverImageUrl, 1800) : Promise.resolve(''),
    fitLogo(model.headerFooter.logoUrl),
    Promise.all(
      banners.map(async (b) => {
        const bg = /^#[0-9a-f]{6}$/i.test(b.backgroundColor) ? b.backgroundColor : '#F8F6F2';
        const src = b.imageUrl
          ? await fitImage(b.imageUrl, BANNER_IMAGE_BOX.width * 3, BANNER_IMAGE_BOX.height * 3, bg)
          : '';
        return [b.id, src] as const;
      })
    ),
    wantsLogoWatermark ? resizeImage(model.imageWatermark.logoUrl, 600) : Promise.resolve(''),
  ]);

  const imagesByProductId = new Map(products.map((p, i) => [p.id, photos[i]] as const));
  const bannerImagesById = new Map(bannerImages.filter(([, src]) => src));
  const finalModel: CatalogModel = {
    ...model,
    cover: { ...model.cover, logoUrl: coverLogo, coverImageUrl: coverImage },
    headerFooter: { ...model.headerFooter, logoUrl: headerLogo },
  };

  onProgress({ stage: 'layout' });
  return pdf(
    <CatalogPDF
      model={finalModel}
      imagesByProductId={imagesByProductId}
      bannerImagesById={bannerImagesById}
      categoryNameById={categoryNameById}
      brandNameById={brandNameById}
      imageWatermarkLogoSrc={watermarkLogo}
    />
  ).toBlob();
}
