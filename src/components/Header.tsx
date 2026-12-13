import React, { useEffect, useRef } from 'react';
import { Search, Moon, Sun, ShieldCheck } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  theme,
  onToggleTheme,
  onLogoClick,
}) => {
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Ctrl+K / Cmd+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="app-header">
      <div className="header-inner">
        {/* Brand */}
        <div
          className="brand-wrapper"
          onClick={onLogoClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onLogoClick();
            }
          }}
          role="button"
          tabIndex={0}
        >
          <img src="/logo.svg" alt="AeroPDF Logo" className="brand-logo" />
          <span className="brand-mark">
            AERO<span className="brand-slash">/</span>PDF
          </span>
        </div>

        {/* Quick Search */}
        <div className="search-wrapper">
          <Search className="search-icon" size={16} />
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder="Cari alat PDF..."
            aria-label="Cari alat PDF"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <span className="search-shortcut" aria-hidden="true">Ctrl+K</span>
        </div>

        {/* Right Actions */}
        <div className="header-actions">
          <span
            className="local-note"
            title="Semua file diproses lokal di browser tanpa diunggah ke server."
          >
            <ShieldCheck size={15} />
            Diproses di perangkat Anda
          </span>

          {/* Theme Toggle */}
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label="Ganti mode tampilan"
            title={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
};
