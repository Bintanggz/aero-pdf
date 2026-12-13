import React, { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import '../services/pdfjsInit';

interface PdfViewerModalProps {
  url: string | null;
  fileName?: string;
  onClose: () => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({ url, fileName, onClose }) => {
  const [docState, setDocState] = useState<{
    url: string;
    pdfDoc: any;
    totalPages: number;
    loadError: string | null;
  } | null>(null);
  const [viewState, setViewState] = useState<{
    url: string | null;
    currentPage: number;
    zoomScale: number;
  }>({
    url: null,
    currentPage: 1,
    zoomScale: 1.1,
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  const pdfDoc = url && docState?.url === url ? docState.pdfDoc : null;
  const totalPages = url && docState?.url === url ? docState.totalPages : 1;
  const loadError = url && docState?.url === url ? docState.loadError : null;
  const currentPage = url && viewState.url === url ? viewState.currentPage : 1;
  const zoomScale = url && viewState.url === url ? viewState.zoomScale : 1.1;

  useEffect(() => {
    if (!url) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [url, onClose]);

  useEffect(() => {
    if (!url) {
      return;
    }

    let isCancelled = false;
    const loadingTask = pdfjsLib.getDocument({ url });

    loadingTask.promise
      .then((pdf) => {
        if (!isCancelled) {
          setDocState({
            url,
            pdfDoc: pdf,
            totalPages: pdf.numPages,
            loadError: null,
          });
          setViewState({
            url,
            currentPage: 1,
            zoomScale: 1.1,
          });
        } else {
          loadingTask.destroy().catch(() => {});
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          console.error('Error loading preview PDF:', err);
          setDocState({
            url,
            pdfDoc: null,
            totalPages: 1,
            loadError: 'Gagal memuat pratinjau dokumen PDF.',
          });
        }
      });

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }
      try {
        loadingTask.destroy().catch(() => {});
      } catch {
        // ignore
      }
    };
  }, [url]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    if (currentPage < 1 || currentPage > pdfDoc.numPages) return;

    let isCancelled = false;
    let pageObj: any = null;

    // Cancel any ongoing render task before starting a new one
    if (renderTaskRef.current) {
      try {
        renderTaskRef.current.cancel();
      } catch {
        // ignore
      }
      renderTaskRef.current = null;
    }

    pdfDoc
      .getPage(currentPage)
      .then((page: any) => {
        if (isCancelled) {
          try {
            page.cleanup();
          } catch {
            // ignore
          }
          return;
        }
        pageObj = page;
        const viewport = page.getViewport({ scale: zoomScale });
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const renderTask = page.render({
          canvasContext: ctx,
          canvas,
          viewport,
        });
        renderTaskRef.current = renderTask;

        return renderTask.promise
          .catch((err: any) => {
            if (err?.name !== 'RenderingCancelledException') {
              console.error('Error rendering preview page:', err);
            }
          })
          .finally(() => {
            if (renderTaskRef.current === renderTask) {
              renderTaskRef.current = null;
            }
          });
      })
      .catch((err: any) => {
        if (!isCancelled) {
          console.error('Error loading preview page:', err);
        }
      });

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }
      if (pageObj) {
        try {
          pageObj.cleanup();
        } catch {
          // ignore
        }
      }
    };
  }, [pdfDoc, currentPage, zoomScale]);

  if (!url) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h3 className="modal-title">Pratinjau Hasil Dokumen PDF</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Tutup pratinjau">
            <X size={18} />
          </button>
        </div>

        {/* Body Canvas */}
        <div className="modal-body">
          {loadError ? (
            <div style={{ color: 'var(--accent-rose)', padding: '32px', textAlign: 'center', fontWeight: 500 }}>
              {loadError}
            </div>
          ) : (
            <canvas ref={canvasRef} />
          )}
        </div>

        {/* Footer Navigation */}
        <div className="modal-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="btn-secondary"
              onClick={() =>
                setViewState((prev) => {
                  const basePage = prev.url === url ? prev.currentPage : 1;
                  const baseZoom = prev.url === url ? prev.zoomScale : 1.1;
                  return {
                    url,
                    currentPage: Math.max(1, basePage - 1),
                    zoomScale: baseZoom,
                  };
                })
              }
              disabled={currentPage <= 1 || Boolean(loadError)}
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            >
              <ChevronLeft size={16} /> Sebelumnya
            </button>
            <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              className="btn-secondary"
              onClick={() =>
                setViewState((prev) => {
                  const basePage = prev.url === url ? prev.currentPage : 1;
                  const baseZoom = prev.url === url ? prev.zoomScale : 1.1;
                  return {
                    url,
                    currentPage: Math.min(totalPages, basePage + 1),
                    zoomScale: baseZoom,
                  };
                })
              }
              disabled={currentPage >= totalPages || Boolean(loadError)}
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            >
              Berikutnya <ChevronRight size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              className="icon-btn"
              onClick={() =>
                setViewState((prev) => {
                  const basePage = prev.url === url ? prev.currentPage : 1;
                  const baseZoom = prev.url === url ? prev.zoomScale : 1.1;
                  return {
                    url,
                    currentPage: basePage,
                    zoomScale: Math.max(0.6, Math.round((baseZoom - 0.2) * 10) / 10),
                  };
                })
              }
              disabled={zoomScale <= 0.6 || Boolean(loadError)}
              title="Perkecil"
              aria-label="Perkecil"
            >
              <ZoomOut size={16} />
            </button>
            <span style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }}>
              {Math.round(zoomScale * 100)}%
            </span>
            <button
              className="icon-btn"
              onClick={() =>
                setViewState((prev) => {
                  const basePage = prev.url === url ? prev.currentPage : 1;
                  const baseZoom = prev.url === url ? prev.zoomScale : 1.1;
                  return {
                    url,
                    currentPage: basePage,
                    zoomScale: Math.min(2.5, Math.round((baseZoom + 0.2) * 10) / 10),
                  };
                })
              }
              disabled={zoomScale >= 2.5 || Boolean(loadError)}
              title="Perbesar"
              aria-label="Perbesar"
            >
              <ZoomIn size={16} />
            </button>

            <a
              href={url}
              download={fileName || 'document_preview.pdf'}
              className="btn-download"
              style={{ padding: '6px 16px', fontSize: '0.85rem' }}
            >
              <Download size={14} /> Unduh PDF
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
