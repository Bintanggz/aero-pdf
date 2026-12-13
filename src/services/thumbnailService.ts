import * as pdfjsLib from 'pdfjs-dist';
import './pdfjsInit';

/**
 * Extracts page count and renders a thumbnail of page 1 for a PDF file
 */
export async function getPdfInfoAndThumbnail(
  file: File
): Promise<{ pageCount?: number; thumbnailUrl: string }> {
  let loadingTask: any = null;
  let pdf: any = null;
  let page: any = null;
  const canvas = document.createElement('canvas');

  try {
    const arrayBuffer = await file.arrayBuffer();
    loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer),
      useWorkerFetch: false,
      useSystemFonts: true,
    });

    pdf = await loadingTask.promise;
    const pageCount = pdf.numPages;

    if (pageCount < 1) {
      return { pageCount: 0, thumbnailUrl: '' };
    }

    // Render page 1 thumbnail
    page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: 1 });

    // Scale down to max width 220px for thumbnail
    const targetWidth = 220;
    const scale = targetWidth / viewport.width;
    const scaledViewport = page.getViewport({ scale });

    canvas.width = scaledViewport.width;
    canvas.height = scaledViewport.height;

    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context not available');
    }

    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);

    await (page.render({
      canvasContext: context,
      viewport: scaledViewport,
      intent: 'display',
      canvas,
    } as any)).promise;

    const thumbnailUrl = canvas.toDataURL('image/jpeg', 0.85);

    return { pageCount, thumbnailUrl };
  } catch (err) {
    console.warn(`Could not generate thumbnail for ${file.name}:`, err);
    return { pageCount: undefined, thumbnailUrl: '' };
  } finally {
    if (page) {
      try {
        page.cleanup();
      } catch {
        // ignore
      }
    }
    canvas.width = 0;
    canvas.height = 0;
    if (pdf) {
      try {
        await pdf.loadingTask.destroy();
      } catch {
        // ignore
      }
    } else if (loadingTask) {
      try {
        await loadingTask.destroy();
      } catch {
        // ignore
      }
    }
  }
}

/**
 * Renders an efficiently resized thumbnail for image files (JPG, PNG, WebP, etc.)
 */
export async function getImageThumbnail(file: File): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement('canvas');
      try {
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        if (!srcW || !srcH) {
          resolve('');
          return;
        }

        const maxDim = 220;
        const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        canvas.width = Math.max(1, Math.round(srcW * scale));
        canvas.height = Math.max(1, Math.round(srcH * scale));

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve('');
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      } catch {
        resolve('');
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve('');
    };

    img.src = url;
  });
}

/**
 * Render a specific page of a PDF file to a canvas
 */
export async function renderPdfPage(
  file: File,
  pageNumber: number,
  canvas: HTMLCanvasElement,
  targetWidth = 600
): Promise<void> {
  let loadingTask: any = null;
  let pdf: any = null;
  let page: any = null;

  try {
    const arrayBuffer = await file.arrayBuffer();
    loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    pdf = await loadingTask.promise;
    page = await pdf.getPage(pageNumber);

    const originalViewport = page.getViewport({ scale: 1 });
    const scale = targetWidth / originalViewport.width;
    const viewport = page.getViewport({ scale });

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await (page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    } as any)).promise;
  } finally {
    if (page) {
      try {
        page.cleanup();
      } catch {
        // ignore
      }
    }
    if (pdf) {
      try {
        await pdf.loadingTask.destroy();
      } catch {
        // ignore
      }
    } else if (loadingTask) {
      try {
        await loadingTask.destroy();
      } catch {
        // ignore
      }
    }
  }
}
