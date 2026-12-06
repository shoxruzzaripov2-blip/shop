import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Translations } from '../i18n/translations';
import { Language } from '../types/store';

interface StoreHeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  t: Translations;
  bagCount: number;
  onOpenBag: () => void;
  activePage: 'store' | 'login' | 'admin' | 'orders';
  isAdmin: boolean;
  onNavigate: (page: 'store' | 'login' | 'admin' | 'orders', sectionId?: string) => void;
}

export function StoreHeader({
  lang,
  onChangeLang,
  t,
  bagCount,
  onOpenBag,
  activePage,
  isAdmin,
  onNavigate,
}: StoreHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (page: 'store' | 'login' | 'admin' | 'orders', sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm">
      {/* Slim announcement + language utility strip (<= 36px) */}
      <div className="border-b border-stone-200 bg-slate-900 px-4 text-white sm:px-8">
        <div className="mx-auto flex h-9 max-w-[1200px] items-center justify-between gap-4 text-xs">
          <p className="truncate font-medium text-slate-200">{t.announcement}</p>
          <div
            className="flex shrink-0 items-center gap-1"
            role="group"
            aria-label="Language"
          >
            {(['uz', 'ru', 'en'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`rounded px-2 py-0.5 font-mono text-[11px] font-medium uppercase transition-colors whitespace-nowrap shrink-0 ${
                  lang === code
                    ? 'bg-white text-slate-900'
                    : 'text-slate-300 hover:text-white'
                }`}
                aria-pressed={lang === code}
              >
                {code === 'uz' ? "O'Z" : code === 'ru' ? 'РУ' : 'EN'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main 3-zone Top Bar Contract */}
      <header className="border-b border-stone-200 px-4 sm:px-8">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('store', 'top');
            }}
            className="font-display text-2xl font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </a>

          {/* Zone 2: Concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex"
          >
            <button
              type="button"
              onClick={() => handleLinkClick('store', 'catalog')}
              className={`transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 ${
                activePage === 'store' ? 'text-slate-900' : ''
              }`}
            >
              {t.nav.menu}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('store', 'pickup')}
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {t.nav.pickup}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('store', 'deliveries')}
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {t.nav.deliveries}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('store', 'atelier')}
              className="transition-colors hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              {t.nav.atelier}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('orders')}
              className={`transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 ${
                activePage === 'orders'
                  ? 'font-semibold text-blue-700 underline underline-offset-4'
                  : ''
              }`}
            >
              {t.nav.myOrders}
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick(isAdmin ? 'admin' : 'login')}
              className={`transition-colors hover:text-slate-900 whitespace-nowrap shrink-0 ${
                activePage === 'login' || activePage === 'admin'
                  ? 'font-semibold text-blue-700 underline underline-offset-4'
                  : ''
              }`}
            >
              {isAdmin ? t.nav.adminBadge : t.nav.loginAdmin}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenBag}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span>{t.nav.bag}</span>
              <span className="font-mono text-xs tabular-nums opacity-85">
                ({bagCount})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-slate-700 hover:bg-stone-50 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-stone-200 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => handleLinkClick('store', 'catalog')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-stone-100"
              >
                {t.nav.menu}
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('store', 'pickup')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-stone-100"
              >
                {t.nav.pickup}
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('store', 'deliveries')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-stone-100"
              >
                {t.nav.deliveries}
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('store', 'atelier')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-stone-100"
              >
                {t.nav.atelier}
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('orders')}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-stone-100"
              >
                {t.nav.myOrders}
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick(isAdmin ? 'admin' : 'login')}
                className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-blue-700 hover:bg-blue-50"
              >
                {isAdmin ? t.nav.adminBadge : t.nav.loginAdmin}
              </button>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
