import { cn } from '@/lib/utils';

type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'border-emerald-200/80 bg-emerald-50/90 text-emerald-700',
  warning: 'border-amber-200/80 bg-amber-50/90 text-amber-700',
  danger: 'border-rose-200/80 bg-rose-50/90 text-rose-700',
  neutral: 'border-slate-200 bg-slate-100/80 text-slate-600',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  neutral: 'bg-slate-400',
};

export function StatusBadge({ label, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        TONE_CLASSES[tone],
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT_CLASSES[tone])} />
      {label}
    </span>
  );
}
