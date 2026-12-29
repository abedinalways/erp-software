'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import type { ReportExportDataset } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { getInMemoryAccessToken } from '@/store/api/token-store';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const EXPORT_ITEMS: { dataset: ReportExportDataset; label: string }[] = [
  { dataset: 'job-profitability', label: 'Job Profitability' },
  { dataset: 'ar-aging', label: 'AR Aging' },
  { dataset: 'buyer-bills', label: 'Buyer Bills' },
  { dataset: 'expenses', label: 'Expenses' },
];

export function ExportToolbar() {
  const [downloading, setDownloading] = useState<ReportExportDataset | null>(
    null,
  );

  async function handleExport(dataset: ReportExportDataset) {
    setDownloading(dataset);
    try {
      const token = getInMemoryAccessToken();
      const response = await fetch(
        `${API_BASE_URL}/reports/export?dataset=${dataset}`,
        {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );
      if (!response.ok) return;
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${dataset}-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {EXPORT_ITEMS.map((item) => (
        <Button
          key={item.dataset}
          variant="secondary"
          disabled={downloading === item.dataset}
          onClick={() => void handleExport(item.dataset)}
          className="px-3 py-1.5 text-xs"
        >
          <Download className="h-3.5 w-3.5" />
          {downloading === item.dataset ? 'Exporting...' : item.label}
        </Button>
      ))}
    </div>
  );
}
