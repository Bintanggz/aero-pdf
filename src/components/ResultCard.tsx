import React from 'react';
import { CheckCircle2, Download, Eye, RefreshCw, Archive, AlertTriangle } from 'lucide-react';
import type { ProcessResult } from '../types';

interface ResultCardProps {
  result: ProcessResult;
  onPreview?: () => void;
  onReset: () => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  onPreview,
  onReset,
}) => {
  const formatSize = (bytes: number) => {
    if (bytes <= 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const isEnlarged = Boolean(result.isEnlarged);

  return (
    <div className={`result-card ${isEnlarged ? 'is-warning' : ''}`}>
      <div className="result-head">
        <div className="result-icon-circle" aria-hidden="true">
          {isEnlarged ? (
            <AlertTriangle size={26} />
          ) : result.isZip ? (
            <Archive size={26} />
          ) : (
            <CheckCircle2 size={26} />
          )}
        </div>

        <div>
          <h2 className="result-title">
            {isEnlarged ? 'Kompresi selesai (ukuran bertambah)' : 'Dokumen siap diunduh'}
          </h2>
          <p className="result-subtitle">
            {isEnlarged
              ? 'Hasil rasterisasi lebih besar dari file asli. File asli Anda sudah cukup ringkas.'
              : 'File telah diproses di browser dan siap disimpan.'}
          </p>
        </div>
      </div>

      {isEnlarged && (
        <div className="result-note">
          <strong>Catatan:</strong> Dokumen asli sebagian besar berisi teks atau vektor. Merasterisasi halaman menjadi gambar dapat memperbesar ukuran file; sebaiknya tetap gunakan file asli.
        </div>
      )}

      <dl className="result-stats">
        <div className="result-stat">
          <dt>Nama File</dt>
          <dd>{result.fileName}</dd>
        </div>
        <div className="result-stat">
          <dt>Ukuran</dt>
          <dd>{formatSize(result.fileSize)}</dd>
        </div>
        {result.originalSize !== undefined && result.originalSize > 0 && (
          <div className="result-stat">
            <dt>Perubahan</dt>
            <dd className={isEnlarged ? 'is-warn' : 'is-good'}>
              {isEnlarged
                ? `+${result.enlargedPercentage}% (dari ${formatSize(result.originalSize)})`
                : `Hemat ${result.savingsPercentage}% (dari ${formatSize(result.originalSize)})`}
            </dd>
          </div>
        )}
        {result.pagesCount !== undefined && (
          <div className="result-stat">
            <dt>Halaman</dt>
            <dd>{result.pagesCount}</dd>
          </div>
        )}
      </dl>

      <div className="result-actions">
        <a
          href={result.downloadUrl}
          download={result.fileName}
          className="btn-download"
        >
          <Download size={18} />
          <span>Unduh {result.isZip ? 'Arsip ZIP' : 'Dokumen PDF'}</span>
        </a>

        {!result.isZip && onPreview && (
          <button type="button" className="btn-secondary" onClick={onPreview}>
            <Eye size={18} />
            <span>Pratinjau Hasil</span>
          </button>
        )}

        <button type="button" className="btn-secondary" onClick={onReset}>
          <RefreshCw size={16} />
          <span>Proses File Lain</span>
        </button>
      </div>
    </div>
  );
};
