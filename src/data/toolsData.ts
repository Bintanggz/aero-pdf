import type { ToolDefinition } from '../types';

export const TOOLS_DATA: ToolDefinition[] = [
  {
    id: 'merge',
    title: 'Gabungkan PDF (Merge)',
    shortDesc: 'Satukan beberapa file PDF menjadi satu dokumen berurutan.',
    description:
      'Gabungkan dua atau lebih file PDF menjadi satu dokumen dan atur urutannya sebelum diproses.',
    category: 'page-ops',
    iconName: 'Layers',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.pdf'],
    multipleFiles: true,
  },
  {
    id: 'split',
    title: 'Pisahkan PDF (Split)',
    shortDesc: 'Pecah satu file PDF menjadi beberapa dokumen atau ekstrak halaman.',
    description:
      'Pisahkan PDF berdasarkan rentang halaman kustom (misal: 1-3, 4-7), interval tetap per N halaman, atau pilih halaman spesifik.',
    category: 'page-ops',
    iconName: 'Scissors',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.pdf'],
    multipleFiles: false,
  },
  {
    id: 'compress',
    title: 'Kompres PDF',
    shortDesc: 'Kecilkan ukuran file PDF secara langsung di browser.',
    description:
      'Optimalkan ukuran file PDF agar lebih ringkas untuk dikirim atau diarsipkan, dengan pengaturan kualitas dan opsi grayscale.',
    category: 'convert',
    iconName: 'Minimize2',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.pdf'],
    multipleFiles: false,
  },
  {
    id: 'image-to-pdf',
    title: 'Gambar ke PDF',
    shortDesc: 'Ubah gambar JPG, PNG, WebP, atau SVG menjadi dokumen PDF.',
    description:
      'Konversi satu atau beberapa gambar menjadi file PDF dengan pengaturan ukuran kertas A4/Letter, orientasi, dan margin.',
    category: 'convert',
    iconName: 'Image',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.bmp'],
    multipleFiles: true,
  },
  {
    id: 'rotate',
    title: 'Putar Halaman (Rotate)',
    shortDesc: 'Putar orientasi halaman PDF 90°, 180°, atau 270° searah jarum jam.',
    description:
      'Perbaiki orientasi halaman dokumen yang terbalik atau miring. Terapkan rotasi ke semua halaman, ganjil/genap, atau halaman tertentu.',
    category: 'page-ops',
    iconName: 'RotateCw',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.pdf'],
    multipleFiles: false,
  },
  {
    id: 'pdf-to-image',
    title: 'PDF ke Gambar',
    shortDesc: 'Ekspor setiap halaman PDF menjadi gambar PNG dalam arsip ZIP.',
    description:
      'Ubah semua halaman dokumen PDF menjadi gambar PNG dan kemas dalam satu file arsip ZIP.',
    category: 'convert',
    iconName: 'FileImage',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.pdf'],
    multipleFiles: false,
  },
  {
    id: 'viewer',
    title: 'Pratinjau Dokumen (Viewer)',
    shortDesc: 'Buka dan baca dokumen PDF langsung di browser.',
    description:
      'Buka dan baca dokumen PDF langsung di browser dengan navigasi halaman dan pengaturan zoom.',
    category: 'security',
    iconName: 'Eye',
    accentColor: '#1D4ED8',
    acceptedTypes: ['.pdf'],
    multipleFiles: false,
  },
];
