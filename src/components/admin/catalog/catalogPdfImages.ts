import { isSupabaseStorageUrl, toProxiedObjectUrl } from '@/lib/images';

// Image preparation for the catalog PDF. Uses only APIs that exist both on
// the page and inside a Web Worker (fetch, createImageBitmap, OffscreenCanvas)
// so the whole job can run off the main thread. Results are cached for the
// life of the worker, so a second download of the same catalog is fast.

const JPEG_QUALITY = 0.85;
const cache = new Map<string, Promise<string>>();

/**
 * Supabase product photos are requested through the site's /images proxy at
 * roughly the size needed (sharp-resized server-side, cached for a year)
 * instead of the multi-MB originals. Falls back to the original URL.
 */
async function fetchImageBlob(url: string, neededPx: number): Promise<Blob> {
  if (isSupabaseStorageUrl(url)) {
    try {
      const res = await fetch(toProxiedObjectUrl(url, { width: Math.min(2000, Math.ceil(neededPx)), quality: 85 }));
      if (res.ok) return await res.blob();
    } catch {
      // fall through to the original
    }
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.blob();
}

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return `data:${blob.type || 'image/jpeg'};base64,${btoa(binary)}`;
}

async function drawToJpeg(
  width: number,
  height: number,
  draw: (ctx: OffscreenCanvasRenderingContext2D) => void
): Promise<string> {
  const canvas = new OffscreenCanvas(Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  draw(ctx);
  return blobToDataUrl(await canvas.convertToBlob({ type: 'image/jpeg', quality: JPEG_QUALITY }));
}

let placeholder: Promise<string> | null = null;
function placeholderImage(): Promise<string> {
  if (!placeholder) {
    placeholder = drawToJpeg(400, 500, (ctx) => {
      ctx.fillStyle = '#F5F5F5';
      ctx.fillRect(0, 0, 400, 500);
      ctx.strokeStyle = '#DDDDDD';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 398, 498);
      ctx.fillStyle = '#999999';
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No Image', 200, 250);
    });
  }
  return placeholder;
}

function cached(key: string, make: () => Promise<string>, url: string): Promise<string> {
  let pending = cache.get(key);
  if (!pending) {
    pending = make().catch((err) => {
      console.error('Catalog image failed for', url, err);
      cache.delete(key);
      return placeholderImage();
    });
    cache.set(key, pending);
  }
  return pending;
}

/**
 * The whole image, centered and scaled to fit, on a `width`×`height` JPEG
 * filled with `background`. The PDF places a box of exactly that shape, so a
 * product photo is never cropped or stretched. `padding` is a fraction of
 * the box kept clear on every side.
 */
export function fitImage(
  url: string | null | undefined,
  width: number,
  height: number,
  background = '#FFFFFF',
  padding = 0
): Promise<string> {
  if (!url) return placeholderImage();
  const key = `fit::${url}::${width}x${height}::${background}::${padding}`;
  return cached(
    key,
    async () => {
      const bitmap = await createImageBitmap(await fetchImageBlob(url, Math.max(width, height) * 1.25));
      try {
        const innerW = width * (1 - padding * 2);
        const innerH = height * (1 - padding * 2);
        const scale = Math.min(innerW / bitmap.width, innerH / bitmap.height);
        const w = bitmap.width * scale;
        const h = bitmap.height * scale;
        return await drawToJpeg(width, height, (ctx) => {
          ctx.fillStyle = background;
          ctx.fillRect(0, 0, width, height);
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(bitmap, (width - w) / 2, (height - h) / 2, w, h);
        });
      } finally {
        bitmap.close();
      }
    },
    url
  );
}

/** Re-encodes an image as JPEG no larger than `maxDimension` on its long side (white behind transparency). */
export function resizeImage(url: string | null | undefined, maxDimension: number): Promise<string> {
  if (!url) return Promise.resolve('');
  const key = `resize::${url}::${maxDimension}`;
  return cached(
    key,
    async () => {
      const bitmap = await createImageBitmap(await fetchImageBlob(url, maxDimension));
      try {
        const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
        const w = bitmap.width * scale;
        const h = bitmap.height * scale;
        return await drawToJpeg(w, h, (ctx) => {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(bitmap, 0, 0, w, h);
        });
      } finally {
        bitmap.close();
      }
    },
    url
  );
}

/** Runs `fn` over `items` with at most `limit` in flight. */
export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>,
  onEach?: (done: number, total: number) => void
): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  let done = 0;
  async function run() {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
      onEach?.(++done, items.length);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return out;
}
