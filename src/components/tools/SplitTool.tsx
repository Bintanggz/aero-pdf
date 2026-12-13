import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Loader2, CheckSquare, Square } from 'lucide-react';
import { DropZone } from '../DropZone';
import { ResultCard } from '../ResultCard';
import type { UploadedFileItem, SplitOptions, ProcessResult, ProcessProgress } from '../../types';
import { splitPdf } from '../../services/pdfService';
import { safeRevokeUrl } from '../../utils/urlUtils';

interface SplitToolProps {
  onPreviewPdf: (fileOrUrl: string | File, fileName?: string) => void;
  onError: (msg: string) => void;
}

export const SplitTool: React.FC<SplitToolProps> = ({ onPreviewPdf, onError }) => {
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [options, setOptions] = useState<SplitOptions>({
    mode: 'range',
    rangeString: '1-2',
    interval: 1,
    selectedPages: [],
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<ProcessProgress | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);

  const resultUrlRef = useRef<string | null>(null);
  const prevFileIdRef = useRef<string | null>(null);
  const lastAutoConfiguredFileIdRef = useRef<string | null>(null);

  useEffect(() => {
    resultUrlRef.current = result?.downloadUrl || null;
  }, [result]);

  useEffect(() => {
    return () => {
      safeRevokeUrl(resultUrlRef.current);
    };
  }, []);

  const currentFile = files[0];
  const currentFileId = currentFile?.id ?? null;
  const currentFilePageCount = currentFile?.pageCount;
  const isScanningPages = Boolean(
    currentFile && currentFile.status === 'pending' && currentFile.pageCount === undefined
  );
  const totalPages = currentFile?.pageCount ?? 0;

  // Reset per-file selections and auto-adjust default range when a new file's pageCount resolves
  useEffect(() => {
    if (prevFileIdRef.current !== currentFileId) {
      prevFileIdRef.current = currentFileId;
      if (!currentFileId) {
        lastAutoConfiguredFileIdRef.current = null;
      }
      setOptions((prev) => ({
        ...prev,
        interval: 1,
        selectedPages: [],
      }));
    }

    if (
      currentFileId &&
      currentFilePageCount !== undefined &&
      currentFilePageCount > 0 &&
      lastAutoConfiguredFileIdRef.current !== currentFileId
    ) {
      lastAutoConfiguredFileIdRef.current = currentFileId;
      const defaultRange =
        currentFilePageCount === 1 ? '1' : `1-${Math.min(2, currentFilePageCount)}`;
      setOptions((prev) => ({
        ...prev,
        rangeString: defaultRange,
      }));
    }
  }, [currentFileId, currentFilePageCount]);

  const togglePageSelection = (pageNum: number) => {
    const exists = options.selectedPages.includes(pageNum);
    const updated = exists
      ? options.selectedPages.filter((p) => p !== pageNum)
      : [...options.selectedPages, pageNum].sort((a, b) => a - b);
    setOptions({ ...options, selectedPages: updated });
  };

  const selectAllPages = () => {
    const all = Array.from({ length: totalPages }, (_, i) => i + 1);
    setOptions({ ...options, selectedPages: all });
  };

  const deselectAllPages = () => {
    setOptions({ ...options, selectedPages: [] });
  };

  const handleExecute = async () => {
    if (!currentFile) {
      onError('Silakan pilih 1 file PDF yang ingin dipisahkan.');
      return;
    }

    try {
      setIsProcessing(true);
      safeRevokeUrl(result?.downloadUrl);
      setResult(null);

      const res = await splitPdf(currentFile.file, options, (prog) => {
        setProgress(prog);
      });

      setResult(res);
    } catch (err: any) {
      onError(err?.message || 'Gagal memisahkan file PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    safeRevokeUrl(result?.downloadUrl);
    setFiles([]);
    setResult(null);
    setProgress(null);
    setOptions({
      mode: 'range',
      rangeString: '1-2',
      interval: 1,
      selectedPages: [],
    });
  };

  return (
    <div className="workspace-container">
      {!result && (
        <>
          <DropZone
            files={files}
            onFilesChange={setFiles}
            acceptedTypes={['.pdf']}
            multiple={false}
            disabled={isProcessing}
            title="Tarik & Jatuhkan File PDF ke Sini"
            description="Pilih file PDF yang ingin dipecah halamannya"
            onError={onError}
          />

          {currentFile && (
            <div className="options-panel">
              <h3 className="options-title">
                <Scissors size={16} /> Metode Pemisahan PDF
              </h3>

              {/* Mode Selection */}
              <div className="options-group">
                <label className="options-label">Pilih Cara Pemisahan:</label>
                <div className="radio-pill-group">
                  <button
                    type="button"
                    className={`radio-pill ${options.mode === 'range' ? 'active' : ''}`}
                    onClick={() => setOptions({ ...options, mode: 'range' })}
                  >
                    Rentang Halaman Kustom
                  </button>
                  <button
                    type="button"
                    className={`radio-pill ${options.mode === 'interval' ? 'active' : ''}`}
                    onClick={() => setOptions({ ...options, mode: 'interval' })}
                  >
                    Interval Tetap (Setiap N Halaman)
                  </button>
                  <button
                    type="button"
                    className={`radio-pill ${options.mode === 'selected' ? 'active' : ''}`}
                    onClick={() => setOptions({ ...options, mode: 'selected' })}
                  >
                    Ekstrak Halaman Pilihan ({options.selectedPages.length} dipilih)
                  </button>
                </div>
              </div>

              {/* Range Mode Config */}
              {options.mode === 'range' && (
                <div className="options-group">
                  <label className="options-label">
                    {isScanningPages
                      ? 'Masukkan Rentang Halaman (Memindai jumlah halaman...):'
                      : totalPages > 0
                        ? `Masukkan Rentang Halaman (Total: ${totalPages} halaman):`
                        : 'Masukkan Rentang Halaman:'}
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Contoh: 1-3, 4-7, 8"
                    value={options.rangeString}
                    onChange={(e) => setOptions({ ...options, rangeString: e.target.value })}
                  />
                  <p className="options-hint">
                    Gunakan tanda strip (-) untuk rentang dan koma (,) untuk memisahkan file. Contoh: <code>1-3, 4-5</code> akan menghasilkan 2 file terpisah.
                  </p>
                </div>
              )}

              {/* Interval Mode Config */}
              {options.mode === 'interval' && (
                <div className="options-group">
                  <label className="options-label">Pisahkan Dokumen Setiap:</label>
                  <div className="inline-row">
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, totalPages || 9999)}
                      className="form-input is-narrow"
                      value={options.interval}
                      onChange={(e) => {
                        const parsed = parseInt(e.target.value, 10) || 1;
                        const clamped =
                          totalPages > 0 ? Math.max(1, Math.min(totalPages, parsed)) : Math.max(1, parsed);
                        setOptions({ ...options, interval: clamped });
                      }}
                    />
                    <span className="options-hint" style={{ marginTop: 0 }}>
                      {isScanningPages
                        ? 'Halaman per file (Memindai jumlah halaman...)'
                        : totalPages > 0
                          ? `Halaman per file (akan menghasilkan sekitar ${Math.ceil(totalPages / Math.max(1, options.interval))} file dalam ZIP)`
                          : 'Halaman per file (akan dikemas dalam file ZIP)'}
                    </span>
                  </div>
                </div>
              )}

              {/* Selected Mode Config */}
              {options.mode === 'selected' && (
                <div className="options-group">
                  <div className="options-label-row">
                    <label className="options-label">
                      Klik Halaman yang Ingin Diambil:
                    </label>
                    <div className="inline-row">
                      <button
                        type="button"
                        className="chip-btn"
                        onClick={selectAllPages}
                        disabled={totalPages === 0}
                      >
                        Pilih Semua
                      </button>
                      <button
                        type="button"
                        className="chip-btn"
                        onClick={deselectAllPages}
                        disabled={totalPages === 0}
                      >
                        Hapus Pilihan
                      </button>
                    </div>
                  </div>

                  {isScanningPages ? (
                    <div className="page-grid-empty">
                      Memindai daftar halaman dokumen...
                    </div>
                  ) : totalPages === 0 ? (
                    <div className="page-grid-empty">
                      Daftar halaman tidak dapat dipratinjau untuk dokumen ini. Gunakan mode Rentang Halaman Kustom atau Interval Tetap.
                    </div>
                  ) : (
                    <div className="page-grid">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                        const isSelected = options.selectedPages.includes(p);
                        return (
                          <button
                            key={p}
                            type="button"
                            className={`page-chip ${isSelected ? 'active' : ''}`}
                            onClick={() => togglePageSelection(p)}
                          >
                            {isSelected ? <CheckSquare size={14} /> : <Square size={14} />}
                            <span>Hal {p}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Action Bar */}
          {currentFile && (
            <div className="execute-bar">
              {isProcessing && progress && (
                <div className="progress-box">
                  <div className="progress-header">
                    <span>{progress.statusText}</span>
                    <span className="progress-percent">{progress.percentage}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${progress.percentage}%` }} />
                  </div>
                </div>
              )}

              <button
                type="button"
                className="btn-primary"
                onClick={handleExecute}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Sedang Memproses Pemisahan...</span>
                  </>
                ) : (
                  <>
                    <Scissors size={20} />
                    <span>Pisahkan PDF Sekarang</span>
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}

      {result && (
        <ResultCard
          result={result}
          onPreview={!result.isZip ? () => onPreviewPdf(result.downloadUrl, result.fileName) : undefined}
          onReset={handleReset}
        />
      )}
    </div>
  );
};
