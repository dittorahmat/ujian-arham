import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/exam';

interface TopBarProps {
  currentView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onQuickStart: () => void;
}

export function TopBar({ currentView, onNavigate, onQuickStart }: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileMenuOpen]);

  const handleNavClick = (view: AppView, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:h-16 md:gap-8 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600"
        >
          Cerdas 5
        </button>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              currentView === 'home'
                ? 'border-sky-600 text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('home', 'daftar-mapel')}
            className="py-1 border-b-2 border-transparent transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
          >
            Pilih Mapel
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('history')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              currentView === 'history'
                ? 'border-sky-600 text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Riwayat Nilai
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('guide')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              currentView === 'guide'
                ? 'border-sky-600 text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Panduan
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onQuickStart();
            }}
            className="min-h-[40px] rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 sm:px-4"
          >
            Mulai Ujian
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden hover:bg-slate-50 active:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi seluler"
          className="border-t border-slate-200 bg-white px-4 py-2.5 shadow-lg md:hidden"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                currentView === 'home' ? 'bg-sky-50 text-sky-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Beranda
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('home', 'daftar-mapel')}
              className="min-h-[44px] rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Pilih Mapel
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('history')}
              className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                currentView === 'history' ? 'bg-sky-50 text-sky-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Riwayat Nilai
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('guide')}
              className={`min-h-[44px] rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                currentView === 'guide' ? 'bg-sky-50 text-sky-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              Panduan
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
