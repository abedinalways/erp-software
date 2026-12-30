'use client';

import { useSearchParams } from 'next/navigation';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BarcodeSvg } from './barcode-svg';

export function ThermalLabelPrint() {
  const params = useSearchParams();
  const code = params.get('code') ?? 'ET-LOT-0001';
  const title = params.get('title') ?? 'Carton / Dye-Lot Sticker';
  const subtitle = params.get('subtitle') ?? 'ExpoTrims Industries Ltd.';
  const detail = params.get('detail') ?? '';
  const qty = params.get('qty') ?? '';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6 print:bg-white print:p-0">
      <div className="mb-4 print:hidden">
        <Button onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print Thermal Sticker (100×70mm)
        </Button>
      </div>

      <div className="w-[380px] rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm print:rounded-none print:shadow-none">
        <div className="flex items-center justify-between border-b border-slate-300 pb-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#1e7e4e] text-[10px] font-extrabold text-white">
              ET
            </span>
            <span className="text-xs font-extrabold tracking-tight text-slate-900">
              EXPOTRIMS INDUSTRIES LTD.
            </span>
          </div>
          <span className="font-mono text-[10px] font-semibold text-slate-500">
            OEKO-TEX® #11-67447
          </span>
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-sm font-extrabold text-slate-900">{title}</p>
          <p className="text-xs font-medium text-slate-600">{subtitle}</p>
          {detail && (
            <p className="text-[11px] text-slate-500">{detail}</p>
          )}
          {qty && (
            <p className="inline-block rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-900">
              QTY: {qty}
            </p>
          )}
        </div>

        <div className="mt-4 border-t border-dashed border-slate-300 pt-3">
          <BarcodeSvg value={code} />
        </div>
      </div>
    </div>
  );
}
