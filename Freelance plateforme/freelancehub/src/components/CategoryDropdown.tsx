'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export const DEFAULT_CATEGORIES = [
  'Développement',
  'Design',
  'Marketing',
  'Rédaction',
  'DevOps',
  'Data Science',
];

export function mergeCategories(categories: string[]) {
  const seen = new Set<string>();

  return [...DEFAULT_CATEGORIES, ...categories]
    .map((category) => category.trim())
    .filter((category) => {
      const key = category.toLowerCase();
      if (!category || seen.has(key)) return false;

      seen.add(key);
      return true;
    });
}

export function normalizeSearch(value?: string | null) {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function CategoryDropdown({
  categories,
  value,
  onChange,
}: {
  categories: string[];
  value: string;
  onChange: (category: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const selectedLabel = value || 'Toutes les catégories';

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const options = ['', ...categories];

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-12 w-full items-center justify-between rounded-xl bg-slate-100 px-5 text-left text-base font-bold text-slate-950 outline-none transition hover:bg-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-100"
        aria-expanded={isOpen}
      >
        <span>{selectedLabel}</span>
        <ChevronDown className={`h-5 w-5 text-slate-400 transition ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen ? (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          <div className="max-h-80 overflow-y-auto p-2">
            {options.map((category) => {
              const isSelected = value === category;
              const label = category || 'Toutes les catégories';

              return (
                <button
                  key={category || 'all'}
                  type="button"
                  onClick={() => {
                    onChange(category);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-base transition ${
                    isSelected ? 'bg-slate-100 font-bold text-slate-950' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{label}</span>
                  {isSelected ? <Check className="h-5 w-5 text-slate-500" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
