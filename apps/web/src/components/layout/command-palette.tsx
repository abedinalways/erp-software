'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCommandPaletteOpen } from '@/store/slices/ui.slice';
import { ALL_NAV_ITEMS } from './nav-config';

export function CommandPalette() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.commandPaletteOpen);
  const user = useAppSelector((state) => state.auth.user);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        dispatch(setCommandPaletteOpen(!open));
      } else if (event.key === 'Escape' && open) {
        dispatch(setCommandPaletteOpen(false));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, open]);

  const filteredItems = useMemo(() => {
    const granted = new Set(user?.permissions ?? []);
    const normalized = query.trim().toLowerCase();

    return ALL_NAV_ITEMS.filter((item) => {
      const permitted =
        !item.permission ||
        user?.rolePreset === 'SUPER_ADMIN' ||
        granted.has(item.permission);
      if (!permitted) return false;
      if (!normalized) return true;
      const haystack = [item.label, item.href, ...(item.keywords ?? [])]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query, user]);

  if (!open) {
    return null;
  }

  function handleSelect(href: string) {
    setQuery('');
    dispatch(setCommandPaletteOpen(false));
    router.push(href);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/45 px-4 pt-24 backdrop-blur-[1px]"
      onClick={() => dispatch(setCommandPaletteOpen(false))}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Jump to a module or page..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="max-h-72 overflow-y-auto p-2">
          {filteredItems.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">
              No matching modules found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleSelect(item.href)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 hover:bg-[var(--erp-accent-soft)] hover:text-[var(--erp-accent)]"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <span className="text-xs text-slate-400">{item.href}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
