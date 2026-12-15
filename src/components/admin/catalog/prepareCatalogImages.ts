import { Product } from '@/types';
import { fitImageForPdf } from '@/lib/normalize-image-for-pdf';

// 480px wide keeps photos sharp at the largest (2-per-row) card while keeping
// a 1,000-product PDF a reasonable size.
const WIDTH = 480;
// Photos now arrive pre-shrunk from the /images resize proxy (see
// fitImageForPdf), so each fetch is a few dozen KB and more can run at once.
const CONCURRENCY = 12;

/**
 * Resolves every product's first image to a letterboxed JPEG of the card's
 * exact image-box shape (`aspect` = width / height, from cardMetrics), whole
 * bottle visible on a white surround, keyed by product id.
 */
export async function prepareCatalogImages(
  products: Product[],
  aspect: number,
  onProgress?: (done: number, total: number) => void
): Promise<Map<string, string>> {
  const height = Math.round(WIDTH / aspect);
  const out = new Map<string, string>();
  const queue = [...products];
  let done = 0;

  async function worker() {
    while (queue.length) {
      const product = queue.shift()!;
      out.set(product.id, await fitImageForPdf(product.images?.[0], WIDTH, height, '#FFFFFF', 0.04));
      onProgress?.(++done, products.length);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return out;
}
