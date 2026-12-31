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
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#eef2f6] p-6 print:bg-white print:p-0">
      <div className="mb-4 print:hidden">
        <Button onClick={() => window.print()} className="bg-[#2d4ea2] text-white hover:bg-[#243f85]">
          <Printer className="h-4 w-4" />
          Print Thermal Sticker (100×70mm)
        </Button>
      </div>

      <div className="w-[380px] rounded-2xl border-2 border-slate-900 bg-white p-5 shadow-sm print:rounded-none print:shadow-none">
        <div className="border-b border-slate-900 pb-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img
                src="/images/expotrims-logo.png"
                alt="ExpoTrims"
                className="h-7 w-auto object-contain"
              />
              <span className="text-[11px] font-extrabold tracking-tight text-slate-900">
                EXPOTRIMS INDUSTRIES LTD.
              </span>
            </div>
            <span className="font-mono text-[9px] font-semibold text-slate-500">
              OEKO-TEX® #11-67447
            </span>
          </div>
          <p className="mt-1 text-[8.5px] leading-3 text-slate-600">
            42/1 South Rajashan, Savar, Dhaka-1340, Bangladesh.
          </p>
          <p className="text-[8.5px] leading-3 text-slate-600">
            Tel: +880 963 8811955 · Mob: +880 1811-242733
          </p>
        </div>

        <div className="mt-3 space-y-1">
          <p className="text-sm font-extrabold text-slate-900">{title}</p>
          <p className="text-xs font-medium text-slate-600">{subtitle}</p>
          {detail && <p className="text-[11px] text-slate-500">{detail}</p>}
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
