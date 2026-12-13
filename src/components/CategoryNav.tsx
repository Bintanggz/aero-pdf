import React from 'react';
import type { ToolCategory } from '../types';

interface CategoryNavProps {
  activeCategory: ToolCategory;
  onSelectCategory: (category: ToolCategory) => void;
}

const CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: 'all', label: 'Semua Fitur' },
  { id: 'page-ops', label: 'Operasi Halaman' },
  { id: 'convert', label: 'Optimasi & Konversi' },
  { id: 'security', label: 'Pratinjau' },
];

export const CategoryNav: React.FC<CategoryNavProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <nav className="category-nav" aria-label="Kategori alat">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          type="button"
          className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
          aria-pressed={activeCategory === cat.id}
          onClick={() => onSelectCategory(cat.id)}
        >
          {cat.label}
        </button>
      ))}
    </nav>
  );
};
