import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import './App.css';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { CategoryNav } from './components/CategoryNav';
import { ToolGrid } from './components/ToolGrid';
import { ToolWorkspace } from './components/ToolWorkspace';
import { PdfViewerModal } from './components/PdfViewerModal';
import { ToastContainer } from './components/Toast';
import type { ToastMessage } from './components/Toast';
import { TOOLS_DATA } from './data/toolsData';
import type { ToolDefinition, ToolCategory } from './types';
import { ShieldCheck, Heart } from 'lucide-react';
import { safeRevokeUrl } from './utils/urlUtils';

export function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [selectedTool, setSelectedTool] = useState<ToolDefinition | null>(null);
  const [activeCategory, setActiveCategory] = useState<ToolCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewFileName, setPreviewFileName] = useState<string | undefined>(undefined);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const previewCreatedUrlRef = useRef<string | null>(null);
  const toastTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Apply theme attribute to root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Cleanup any self-created preview URL and toast timers when App unmounts
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      if (previewCreatedUrlRef.current) {
        safeRevokeUrl(previewCreatedUrlRef.current);
        previewCreatedUrlRef.current = null;
      }
      timers.forEach((timerId) => clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const toggleTheme = () => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  const removeToast = useCallback((id: string) => {
    const timerId = toastTimersRef.current.get(id);
    if (timerId !== undefined) {
      clearTimeout(timerId);
      toastTimersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message: string, type: 'error' | 'success' = 'error') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);

    // Auto dismiss after 4.5 seconds
    const timerId = setTimeout(() => {
      toastTimersRef.current.delete(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
    toastTimersRef.current.set(id, timerId);
  }, []);

  const handleError = useCallback(
    (msg: string) => {
      addToast(msg, 'error');
    },
    [addToast]
  );

  const handlePreviewPdf = useCallback((fileOrUrl: string | File, fileName?: string) => {
    if (previewCreatedUrlRef.current) {
      safeRevokeUrl(previewCreatedUrlRef.current);
      previewCreatedUrlRef.current = null;
    }
    if (typeof fileOrUrl === 'string') {
      setPreviewFileName(fileName);
      setPreviewUrl(fileOrUrl);
    } else {
      const objUrl = URL.createObjectURL(fileOrUrl);
      previewCreatedUrlRef.current = objUrl;
      setPreviewFileName(fileName || fileOrUrl.name);
      setPreviewUrl(objUrl);
    }
  }, []);

  const handleClosePreview = useCallback(() => {
    setPreviewUrl(null);
    setPreviewFileName(undefined);
    if (previewCreatedUrlRef.current) {
      safeRevokeUrl(previewCreatedUrlRef.current);
      previewCreatedUrlRef.current = null;
    }
  }, []);

  // Filtered tools based on search and active category
  const filteredTools = useMemo(() => {
    return TOOLS_DATA.filter((tool) => {
      const matchCategory = activeCategory === 'all' || tool.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        q === '' ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.shortDesc.toLowerCase().includes(q);

      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div>
      {/* Top Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={(query) => {
          setSearchQuery(query);
          if (selectedTool && query.trim() !== '') {
            setSelectedTool(null);
            handleClosePreview();
          }
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogoClick={() => {
          setSelectedTool(null);
          handleClosePreview();
        }}
      />

      <main className="app-container">
        {selectedTool ? (
          /* Active Tool Workspace */
          <ToolWorkspace
            tool={selectedTool}
            onBack={() => {
              setSelectedTool(null);
              handleClosePreview();
            }}
            onPreviewPdf={handlePreviewPdf}
            onError={handleError}
          />
        ) : (
          /* Dashboard Home */
          <>
            <Hero />

            <CategoryNav
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
            />

            <ToolGrid
              tools={filteredTools}
              onSelectTool={(tool) => {
                setSelectedTool(tool);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </main>

      {/* Global Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-subtle)',
          padding: '40px 24px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          marginTop: '60px',
        }}
      >
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
            <ShieldCheck size={16} style={{ color: '#10b981' }} />
            <span>Semua file diproses sepenuhnya di browser pengguna tanpa transfer data ke server (Zero-Knowledge Privacy).</span>
          </div>
          <div>
            © 2026 <strong>AeroPDF Studio</strong> • Dibuat dengan <Heart size={13} style={{ display: 'inline', color: '#ec4899', verticalAlign: 'middle' }} /> menggunakan React, Vite & PDF-Lib.
          </div>
        </div>
      </footer>

      {/* PDF Modal Viewer */}
      <PdfViewerModal
        url={previewUrl}
        fileName={previewFileName}
        onClose={handleClosePreview}
      />

      {/* Toast System */}
      <ToastContainer
        toasts={toasts}
        onDismiss={removeToast}
      />
    </div>
  );
}

export default App;
