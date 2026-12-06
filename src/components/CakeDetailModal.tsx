import { Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  formatUzs,
  formatWeight,
  getCakeDesc,
  getCakeTitle,
} from '../data/starterCakes';
import { Translations } from '../i18n/translations';
import { Cake, Language } from '../types/store';

interface CakeDetailModalProps {
  cake: Cake | null;
  lang: Language;
  t: Translations;
  onClose: () => void;
  onAddToBag: (cake: Cake, quantity: number) => void;
}

export function CakeDetailModal({
  cake,
  lang,
  t,
  onClose,
  onAddToBag,
}: CakeDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setImgFailed(false);
  }, [cake]);

  useEffect(() => {
    if (!cake) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [cake, onClose]);

  if (!cake) return null;

  const title = getCakeTitle(cake, lang);
  const desc = getCakeDesc(cake, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/3] bg-stone-100 md:aspect-auto md:h-full">
          {!imgFailed ? (
            <img
              src={cake.imageUrl}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-stone-100 p-6 text-center">
              <span className="font-display text-2xl text-slate-700">{title}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-500">
                  {t.catalog.categories[cake.category]} ·{' '}
                  <span className="tabular-nums">
                    {formatWeight(cake.weightGrams, lang)}
                  </span>
                </div>
                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-slate-900">
                  {title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-stone-100 hover:text-slate-700"
                aria-label={t.detail.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 font-mono text-xl font-semibold tabular-nums text-slate-900">
              {formatUzs(cake.priceUzs, lang)}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-600">{desc}</p>

            <div className="mt-6 space-y-2 border-t border-stone-200 pt-4 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">{t.detail.weight}</span>
                <span className="font-medium tabular-nums text-slate-800">
                  {formatWeight(cake.weightGrams, lang)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <span className="shrink-0 text-slate-400">
                  {t.detail.fulfillment}
                </span>
                <span className="text-right font-medium text-slate-800">
                  {t.detail.fulfillmentNote}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 border-t border-stone-200 pt-5">
            <div className="inline-flex h-11 items-center rounded-lg border border-stone-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="inline-flex h-full w-10 items-center justify-center text-slate-600 hover:bg-stone-50"
                aria-label="Decrease quantity"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="inline-flex h-full w-10 items-center justify-center text-slate-600 hover:bg-stone-50"
                aria-label="Increase quantity"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!cake.available}
              onClick={() => {
                onAddToBag(cake, quantity);
                onClose();
              }}
              className="flex-1 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-slate-500"
            >
              {cake.available
                ? `${t.detail.add} · ${formatUzs(cake.priceUzs * quantity, lang)}`
                : t.catalog.soldOut}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
