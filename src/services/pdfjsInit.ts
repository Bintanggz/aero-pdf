import * as pdfjsLib from 'pdfjs-dist';

let isWorkerInitialized = false;

/**
 * Ensures PDF.js workerSrc is configured once in browser environments.
 */
export function ensurePdfJsWorker(): void {
  if (isWorkerInitialized || typeof window === 'undefined') return;

  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();
  isWorkerInitialized = true;
}

ensurePdfJsWorker();
