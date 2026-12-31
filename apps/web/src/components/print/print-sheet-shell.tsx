'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface PrintSheetShellProps {
  children: ReactNode;
}

export function PrintSheetShell({ children }: PrintSheetShellProps) {
  const router = useRouter();

  function handleClose() {
    window.close();
    if (!window.closed) {
      router.back();
    }
  }

  return (
    <div className="min-h-screen bg-[#eef2f6] py-6 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-4xl items-center justify-between gap-4 px-2 print:hidden">
        <p className="text-sm text-slate-600">
          Check the page, then print or save as PDF.
        </p>
        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            className="border border-slate-300 bg-white px-4 text-slate-800 hover:bg-slate-50"
          >
            Close
          </Button>
          <Button
            type="button"
            onClick={() => window.print()}
            className="bg-[#2d4ea2] px-5 text-white hover:bg-[#243f85]"
          >
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      <article className="mx-auto max-w-4xl border border-slate-200 bg-white px-10 py-9 shadow-sm print:max-w-none print:border-0 print:p-0 print:shadow-none">
        {children}
      </article>
    </div>
  );
}
