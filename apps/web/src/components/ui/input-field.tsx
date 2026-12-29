import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function InputField({
  id,
  name,
  label,
  error,
  hint,
  className,
  ...props
}: InputFieldProps) {
  const fieldId = id ?? name ?? label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={fieldId}
        className="block text-xs font-semibold text-slate-700"
      >
        {label}
      </label>
      <input
        id={fieldId}
        name={name ?? fieldId}
        className={cn(
          'w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-400 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-[var(--erp-accent)]/20 disabled:bg-slate-50 disabled:text-slate-500',
          error
            ? 'border-rose-400 focus:border-rose-500'
            : 'border-slate-200 focus:border-[var(--erp-accent)]',
          className,
        )}
        {...props}
      />
      {error ? (
        <p className="text-xs font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}
