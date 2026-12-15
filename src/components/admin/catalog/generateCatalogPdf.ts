import type { CatalogPdfJob, CatalogPdfProgress } from './renderCatalogPdf';

type WorkerReply =
  | { id: number; type: 'progress'; progress: CatalogPdfProgress }
  | { id: number; type: 'done'; blob: Blob }
  | { id: number; type: 'error'; message: string };

// One long-lived worker: its image cache makes a second download of the same
// catalog much faster.
let worker: Worker | null = null;
let workerBroken = false;
let nextId = 1;

function getWorker(): Worker | null {
  if (workerBroken || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return null;
  if (!worker) {
    try {
      // Classic (not module) worker: Turbopack's worker bootstrap loads its
      // chunks with importScripts, which module workers don't allow.
      worker = new Worker(new URL('./catalogPdf.worker.ts', import.meta.url));
    } catch (error) {
      console.warn('Catalog worker unavailable, rendering on the page instead.', error);
      workerBroken = true;
      return null;
    }
  }
  return worker;
}

function runInWorker(w: Worker, job: CatalogPdfJob, onProgress: (p: CatalogPdfProgress) => void): Promise<Blob> {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      w.removeEventListener('message', onMessage);
      w.removeEventListener('error', onError);
    };
    const onMessage = (event: MessageEvent<WorkerReply>) => {
      const msg = event.data;
      if (msg.id !== id) return;
      if (msg.type === 'progress') onProgress(msg.progress);
      else {
        cleanup();
        if (msg.type === 'done') resolve(msg.blob);
        else reject(new Error(msg.message));
      }
    };
    // Fires when the worker script itself fails to load or crashes.
    const onError = (event: ErrorEvent) => {
      cleanup();
      event.preventDefault();
      w.terminate();
      worker = null;
      workerBroken = true;
      reject(new WorkerStartError(event.message || 'Catalog worker failed'));
    };
    w.addEventListener('message', onMessage);
    w.addEventListener('error', onError);
    w.postMessage({ id, job });
  });
}

class WorkerStartError extends Error {}

/**
 * Generates the catalog PDF in a Web Worker so the admin page never freezes.
 * Falls back to rendering on the page if workers aren't available.
 */
export async function generateCatalogPdf(
  job: CatalogPdfJob,
  onProgress: (p: CatalogPdfProgress) => void
): Promise<Blob> {
  const w = getWorker();
  if (w) {
    try {
      return await runInWorker(w, job, onProgress);
    } catch (error) {
      if (!(error instanceof WorkerStartError)) throw error;
      console.warn('Catalog worker crashed, rendering on the page instead.', error);
    }
  }
  const { renderCatalogPdf } = await import('./renderCatalogPdf');
  return renderCatalogPdf(job, onProgress);
}
