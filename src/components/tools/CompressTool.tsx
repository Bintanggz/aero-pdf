import React, { useState, useEffect, useRef } from 'react';
import { Minimize2, Loader2, Info } from 'lucide-react';
import { DropZone } from '../DropZone';
import { ResultCard } from '../ResultCard';
import type { UploadedFileItem, CompressOptions, ProcessResult, ProcessProgress } from '../../types';
import { compressPdf } from '../../services/pdfService';
import { safeRevokeUrl } from '../../utils/urlUtils';

interface CompressToolProps {
  onPreviewPdf: (fileOrUrl: string | File, fileName?: string) => void;
  onError: (msg: string) => void;
}

export const CompressTool: React.FC<CompressToolProps> = ({ onPreviewPdf, onError }) => {
  const [files, setFiles] = useState<UploadedFileItem[]>([]);
  const [options, setOptions] = useState<CompressOptions>({
    quality: 5,
    grayscale: false,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<ProcessProgress | null>(null);
  const [result, setResult] = useState<ProcessResult | null>(null);

  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    resultUrlRef.current = result?.downloadUrl || null;
  }, [result]);

  useEffect(() => {
    return () => {
      safeRevokeUrl(resultUrlRef.current);
    };
  }, []);

  const currentFile = files[0];

  const setPreset = (lvl: number) => {
    setOptions({ ...options, quality: lvl });
  };

  const getPresetLabel = (val: number) => {
    if (val <= 3) return 'Kompresi Tinggi (File Paling Kecil)';
    if (val <= 6) return 'Kompresi Seimbang (Direkomendasikan)';
    return 'Kualitas Tinggi (Pengurangan Ringan)';
  };

  const handleExecute = async () => {
    if (!currentFile) {
      onError('Silakan pilih file PDF yang ingin dikompresi.');
      return;
    }

    try {
      setIsProcessing(true);
      safeRevokeUrl(result?.downloadUrl);
      setResult(null);

      const res = await compressPdf(currentFile.file, options, (prog) => {
        setProgress(prog);
      });

      setResult(res);
    } catch (err: any) {
      onError(err?.message || 'Gagal mengompresi file PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    safeRevokeUrl(result?.downloadUrl);
    setFiles([]);
    setResult(null);
    setProgress(null);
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
            description="Pilih dokumen PDF yang ukurannya ingin dikecilkan"
            onError={onError}
          />

          {currentFile && (
            <div className="options-panel">
              <h3 className="options-title">
                <Minimize2 size={16} /> Pengaturan Kompresi Dokumen
              </h3>

              {/* Technical Notice Banner */}
              <div className="notice">
                <Info size={18} />
                <div>
                  <strong>Cara kerja kompresi di browser:</strong> halaman dirender ulang menjadi gambar JPEG pada resolusi yang dipilih. Efektif untuk dokumen hasil scan atau PDF berisi foto besar; dokumen teks murni mungkin menjadi lebih besar karena teks berubah menjadi gambar.
                </div>
              </div>

              {/* Quality Presets */}
              <div className="options-group">
                <label className="options-label">Preset Tingkat Kompresi:</label>
                <div className="radio-pill-group">
                  <button
                    type="button"
                    className={`radio-pill ${options.quality === 2 ? 'active' : ''}`}
                    onClick={() => setPreset(2)}
                  >
                    Ekstrem (Level 2)
                  </button>
                  <button
                    type="button"
                    className={`radio-pill ${options.quality === 5 ? 'active' : ''}`}
                    onClick={() => setPreset(5)}
                  >
                    Standar Seimbang (Level 5)
                  </button>
                  <button
                    type="button"
                    className={`radio-pill ${options.quality === 8 ? 'active' : ''}`}
                    onClick={() => setPreset(8)}
                  >
                    Ringan (Level 8)
                  </button>
                </div>
              </div>

              {/* Slider Quality */}
              <div className="options-group">
                <div className="options-label-row">
                  <label className="options-label" htmlFor="compress-quality">
                    Penyesuaian Kualitas Raster:
                  </label>
                  <span className="options-label-value">
                    {getPresetLabel(options.quality)}
                  </span>
                </div>
                <div className="slider-container">
                  <span className="slider-end">Ukuran Minimum</span>
                  <input
                    id="compress-quality"
                    type="range"
                    min="1"
                    max="9"
                    step="1"
                    className="range-slider"
                    style={{ '--fill': `${((options.quality - 1) / 8) * 100}%` } as React.CSSProperties}
                    value={options.quality}
                    onChange={(e) => setOptions({ ...options, quality: parseInt(e.target.value, 10) })}
                  />
                  <span className="slider-end">Kualitas Maksimum</span>
                  <div className="slider-val-badge">Lvl {options.quality}</div>
                </div>
              </div>

              {/* Grayscale Toggle */}
              <div className="options-group is-divided">
                <label className="checkbox-toggle">
                  <input
                    type="checkbox"
                    checked={options.grayscale}
                    onChange={(e) => setOptions({ ...options, grayscale: e.target.checked })}
                  />
                  <div>
                    <span>Konversi Gambar ke Abu-abu (Grayscale)</span>
                    <span className="checkbox-hint">
                      Mengubah elemen warna menjadi monokrom untuk penghematan ukuran ekstra.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          )}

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
                    <span>Sedang Mengoptimalkan Dokumen...</span>
                  </>
                ) : (
                  <>
                    <Minimize2 size={20} />
                    <span>Kompres PDF Sekarang</span>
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
          onPreview={() => onPreviewPdf(result.downloadUrl, result.fileName)}
          onReset={handleReset}
        />
      )}
    </div>
  );
};
