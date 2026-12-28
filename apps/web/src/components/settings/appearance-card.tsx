'use client';

import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSkin, type ErpSkin } from '@/store/slices/ui.slice';

const SKINS: ReadonlyArray<{ id: ErpSkin; label: string; swatch: string }> = [
  { id: 'denim', label: 'Denim Blue', swatch: 'bg-blue-700' },
  { id: 'mill', label: 'Mill Teal', swatch: 'bg-teal-700' },
  { id: 'swatch', label: 'Swatch Violet', swatch: 'bg-violet-700' },
  { id: 'loom', label: 'Loom Amber', swatch: 'bg-amber-700' },
];

export function AppearanceCard() {
  const dispatch = useAppDispatch();
  const activeSkin = useAppSelector((state) => state.ui.skin);

  return (
    <Card
      title="Workspace Appearance"
      description="Choose a comfortable accent color for your browser session."
    >
      <div className="grid gap-3 sm:grid-cols-4">
        {SKINS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => dispatch(setSkin(option.id))}
            className={cn(
              'flex items-center gap-2.5 rounded-xl border px-3.5 py-3 text-left text-sm font-medium transition-colors',
              activeSkin === option.id
                ? 'border-[var(--erp-accent)] bg-[var(--erp-accent-soft)] text-[var(--erp-accent)]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
            )}
          >
            <span className={cn('h-3.5 w-3.5 rounded-full', option.swatch)} />
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </Card>
  );
}
