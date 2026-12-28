'use client';

import { useState } from 'react';
import type { AuditLogItem } from '@expotrims/shared-types';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { useGetAuditLogsQuery } from '@/store/api/audit.api';

export function AuditLogsView() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAuditLogsQuery({ page, limit: 20 });

  const columns: readonly DataTableColumn<AuditLogItem>[] = [
    {
      key: 'time',
      header: 'Timestamp',
      render: (row) => (
        <span className="whitespace-nowrap text-xs text-slate-600">
          {new Date(row.createdAt).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (row) => (
        <span className="text-xs font-medium text-slate-900">
          {row.actorEmail ?? 'System'}
        </span>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (row) => <StatusBadge label={row.action} tone="neutral" />,
    },
    {
      key: 'entity',
      header: 'Entity',
      render: (row) => (
        <span className="text-xs text-slate-700">
          {row.entityType}
          {row.entityId ? ` · ${row.entityId.slice(0, 10)}` : ''}
        </span>
      ),
    },
    {
      key: 'ip',
      header: 'IP Address',
      render: (row) => (
        <span className="font-mono text-xs text-slate-500">
          {row.ipAddress ?? '—'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Immutable Audit Logs
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Chronological security trail of authentication, role changes, and master data updates.
        </p>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No audit events recorded yet"
        emptyDescription="System activity will appear here automatically."
      />
    </div>
  );
}
