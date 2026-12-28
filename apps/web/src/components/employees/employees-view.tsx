'use client';

import { useState } from 'react';
import type { EmployeeItem } from '@expotrims/shared-types';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable, type DataTableColumn } from '@/components/ui/data-table';
import { StatusBadge } from '@/components/ui/status-badge';
import { TabFilter } from '@/components/ui/tab-filter';
import {
  useGetEmployeesQuery,
  useUpdateEmployeeMutation,
} from '@/store/api/employees.api';
import { EmployeeFormModal } from './employee-form-modal';

type StatusTab = 'active' | 'blocked' | 'all';

const STATUS_TABS = [
  { value: 'active' as const, label: 'Active' },
  { value: 'blocked' as const, label: 'Blocked' },
  { value: 'all' as const, label: 'All' },
];

export function EmployeesView() {
  const [status, setStatus] = useState<StatusTab>('active');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<EmployeeItem | null>(null);

  const { data, isLoading } = useGetEmployeesQuery({
    page,
    limit: 15,
    status,
    search: search.trim() || undefined,
  });
  const [updateEmployee] = useUpdateEmployeeMutation();

  function openCreate() {
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(employee: EmployeeItem) {
    setEditing(employee);
    setModalOpen(true);
  }

  async function toggleBlock(employee: EmployeeItem) {
    await updateEmployee({
      id: employee.id,
      body: { isBlocked: !employee.isBlocked },
    });
  }

  const columns: readonly DataTableColumn<EmployeeItem>[] = [
    {
      key: 'employee',
      header: 'Employee',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.fullName}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'job',
      header: 'Department / Role',
      render: (row) => (
        <div>
          <p className="text-sm text-slate-800">{row.department ?? '—'}</p>
          <p className="text-xs text-slate-500">{row.designation ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'access',
      header: 'Access Level',
      render: (row) => (
        <div>
          <p className="text-xs font-semibold text-slate-800">
            {row.rolePreset.replace(/_/g, ' ')}
          </p>
          <p className="text-xs text-slate-500">
            {row.resolvedPermissionCount} permissions
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <StatusBadge
          label={row.isBlocked ? 'Blocked' : row.isActive ? 'Active' : 'Inactive'}
          tone={row.isBlocked ? 'danger' : row.isActive ? 'success' : 'warning'}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => openEdit(row)}
            className="px-2.5 py-1 text-xs"
          >
            Edit
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => void toggleBlock(row)}
            className="px-2.5 py-1 text-xs"
          >
            {row.isBlocked ? 'Unblock' : 'Block'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Employees &amp; RBAC
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage staff logins, role presets, and granular module permissions.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabFilter
          options={STATUS_TABS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search employees..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-[var(--erp-accent)] focus:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        rowKey={(row) => row.id}
        isLoading={isLoading}
        meta={data?.meta}
        onPageChange={setPage}
        emptyTitle="No employees match your filter"
        emptyDescription="Add a new staff member or switch status tabs."
      />

      <EmployeeFormModal
        open={modalOpen}
        editing={editing}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
