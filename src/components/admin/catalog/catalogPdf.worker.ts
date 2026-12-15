/// <reference lib="webworker" />
import { renderCatalogPdf, CatalogPdfJob } from './renderCatalogPdf';

// Builds the catalog PDF off the main thread. Laying out ~1,000 products is
// several seconds of solid CPU work; on the page itself that froze the tab
// until the browser offered to kill it ("Page unresponsive").
const ctx = self as unknown as DedicatedWorkerGlobalScope;

ctx.onmessage = async (event: MessageEvent<{ id: number; job: CatalogPdfJob }>) => {
  const { id, job } = event.data;
  try {
    const blob = await renderCatalogPdf(job, (progress) => ctx.postMessage({ id, type: 'progress', progress }));
    ctx.postMessage({ id, type: 'done', blob });
  } catch (error) {
    ctx.postMessage({ id, type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};
