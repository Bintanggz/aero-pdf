import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { DropZone } from '../DropZone';
import type { UploadedFileItem } from '../../types';
import * as pdfjsLib from 'pdfjs-dist';
import '../../services/pdfjsInit';

interface ViewerToolProps {
  onError: (msg: string) => void;
}

export const ViewerTool: React.FC<ViewerToolProps> = ({ onError }) => {
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [docState, setDocState] = useState<{
    fileId: string;
    pdfDoc: any;
    totalPages: number;
  } | null>(null);
  const [viewState, setViewState] = useState<{
    fileId: string | null;
    currentPage: number;
    zoomScale: number;
  }>({
    fileId: null,
    currentPage: 1,
    zoomScale: 1.2,
  });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const currentFile = files[0];
  const activeFileId = currentFile?.id ?? null;
  const activeFile = currentFile?.file ?? null;

  const pdfDoc = activeFileId && docState?.fileId === activeFileId ? docState.pdfDoc : null;
  const totalPages = activeFileId && docState?.fileId === activeFileId ? docState.totalPages : 1;
  const currentPage = viewState.fileId === activeFileId ? viewState.currentPage : 1;
  const zoomScale = viewState.fileId === activeFileId ? viewState.zoomScale : 1.2;

  // Load PDF document
  useEffect(() => {
    if (!activeFile || !activeFileId) {
      return;
    }

    let isCancelled = false;
    let loadingTask: any = null;

    activeFile
      .arrayBuffer()
      .then((buf) => {
        if (isCancelled) return null;
        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buf) });
        return loadingTask.promise;
      })
      .then((pdf) => {
        if (!pdf) return;
        if (!isCancelled) {
          setDocState({
            fileId: activeFileId,
            pdfDoc: pdf,
            totalPages: pdf.numPages,
          });
          setViewState({
            fileId: activeFileId,
            currentPage: 1,
            zoomScale: 1.2,
          });
        } else {
          loadingTask?.destroy?.().catch(() => {});
        }
      })
      .catch((e: any) => {
        if (!isCancelled) {
          const msg = e?.message?.toLowerCase() || '';
          if (e?.name === 'PasswordException' || msg.includes('password')) {
            onErrorRef.current(
              'Dokumen PDF ini memerlukan kata sandi untuk dibuka. Silakan gunakan dokumen tanpa proteksi kata sandi.'
            );
          } else {
            onErrorRef.current('Gagal membuka file PDF untuk ditampilkan: ' + (e?.message || 'File rusak'));
          }
          setDocState(null);
          setFiles([]);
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
      if (loadingTask) {
        try {
          loadingTask.destroy().catch(() => {});
        } catch {
          // ignore
        }
      }
    };
  }, [activeFileId, activeFile]);

  // Render current page to canvas safely
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    if (currentPage < 1 || currentPage > pdfDoc.numPages) return;

    let isCancelled = false;
    let pageObj: any = null;

    // Cancel any previous render task before starting a new one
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
              console.error('Error rendering viewer page:', err);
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
          console.error('Error loading viewer page:', err);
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

  const handlePrev = () =>
    setViewState((prev) => {
      const basePage = prev.fileId === activeFileId ? prev.currentPage : 1;
      const baseZoom = prev.fileId === activeFileId ? prev.zoomScale : 1.2;
      return {
        fileId: activeFileId,
        currentPage: Math.max(1, basePage - 1),
        zoomScale: baseZoom,
      };
    });
  const handleNext = () =>
    setViewState((prev) => {
      const basePage = prev.fileId === activeFileId ? prev.currentPage : 1;
      const baseZoom = prev.fileId === activeFileId ? prev.zoomScale : 1.2;
      return {
        fileId: activeFileId,
        currentPage: Math.min(totalPages, basePage + 1),
        zoomScale: baseZoom,
      };
    });
  const handleZoomIn = () =>
    setViewState((prev) => {
      const basePage = prev.fileId === activeFileId ? prev.currentPage : 1;
      const baseZoom = prev.fileId === activeFileId ? prev.zoomScale : 1.2;
      return {
        fileId: activeFileId,
        currentPage: basePage,
        zoomScale: Math.min(2.5, Math.round((baseZoom + 0.2) * 10) / 10),
      };
    });
  const handleZoomOut = () =>
    setViewState((prev) => {
      const basePage = prev.fileId === activeFileId ? prev.currentPage : 1;
      const baseZoom = prev.fileId === activeFileId ? prev.zoomScale : 1.2;
      return {
        fileId: activeFileId,
        currentPage: basePage,
        zoomScale: Math.max(0.6, Math.round((baseZoom - 0.2) * 10) / 10),
      };
    });

  const handleCloseDocument = () => {
    setDocState(null);
    setFiles([]);
  };

  return (
    <div className="workspace-container">
      {!currentFile ? (
        <DropZone
          files={files}
          onFilesChange={setFiles}
          acceptedTypes={['.pdf']}
          multiple={false}
          title="Tarik & Jatuhkan File PDF untuk Dibaca"
          description="Buka dan periksa dokumen PDF secara langsung dan privat"
          onError={onError}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Controls Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 20px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-xl)',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                className="btn-secondary"
                onClick={handlePrev}
                disabled={currentPage <= 1}
                style={{ padding: '6px 14px' }}
              >
                <ChevronLeft size={16} /> Sebelumnya
              </button>
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                Halaman {currentPage} dari {totalPages}
              </span>
              <button
                className="btn-secondary"
                onClick={handleNext}
                disabled={currentPage >= totalPages}
                style={{ padding: '6px 14px' }}
              >
                Berikutnya <ChevronRight size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                className="icon-btn"
                onClick={handleZoomOut}
                disabled={zoomScale <= 0.6}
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
                onClick={handleZoomIn}
                disabled={zoomScale >= 2.5}
                title="Perbesar"
                aria-label="Perbesar"
              >
                <ZoomIn size={16} />
              </button>

              <button
                className="btn-secondary"
                onClick={handleCloseDocument}
                style={{ padding: '6px 14px', fontSize: '0.85rem' }}
              >
                Tutup Dokumen
              </button>
            </div>
          </div>

          {/* Canvas View */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '24px',
              background: 'var(--bg-app)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-xl)',
              overflowX: 'auto',
            }}
          >
            <canvas ref={canvasRef} style={{ borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-lg)' }} />
          </div>
        </div>
      )}
    </div>
  );
};
