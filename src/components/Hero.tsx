import React from 'react';

export const Hero: React.FC = () => {
  return (
    <section className="hero-section">
      <div>
        <h1 className="hero-title">Alat PDF lokal untuk pekerjaan harian</h1>
        <p className="hero-subtitle">
          Gabungkan, pisahkan, kompres, putar, dan konversi dokumen langsung di browser. File tidak diunggah ke server.
        </p>
      </div>
      <div className="hero-aside" aria-hidden="true">
        <div>PROSES LOKAL</div>
        <div>TANPA UNGGAH</div>
        <div>TANPA AKUN</div>
      </div>
    </section>
  );
};
