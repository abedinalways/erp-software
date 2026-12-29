'use client';

import Link from 'next/link';
import { PERMISSIONS, type SalesOrderDetailRecord } from '@expotrims/shared-types';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatTrimMoney, summarizeByUom } from '@/lib/utils';
import { useTransitionOrderStatusMutation } from '@/store/api/orders.api';
import { useAppSelector } from '@/store/hooks';
import { OrderStatusBadge } from './order-status-badge';

export function OrderDetailHeader({ order }: { order: SalesOrderDetailRecord }) {
  const user = useAppSelector((state) => state.auth.user);
  const [transition, { isLoading }] = useTransitionOrderStatusMutation();

  const canApprove =
    user?.rolePreset === 'SUPER_ADMIN' ||
    Boolean(user?.permissions.includes(PERMISSIONS.ORDERS_APPROVE));

  async function moveTo(
    status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'CANCELLED',
  ) {
    await transition({ id: order.id, body: { status } });
  }

  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-1">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sales Orders
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-mono text-2xl font-semibold text-slate-900">
            {order.orderNumber}
          </h1>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="text-sm text-slate-600">
          <Link
            href={`/companies/${order.companyId}`}
            className="font-medium text-[var(--erp-accent)] hover:underline"
          >
            {order.companyName}
          </Link>{' '}
          · {summarizeByUom(order.uomSummary)} ·{' '}
          <span className="font-semibold text-slate-900">
            {formatTrimMoney(order.totalAmountUsd, 'USD', 2)}
          </span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/print/order/${order.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <Printer className="h-4 w-4" />
          Print Order Sheet
        </Link>

        {order.status === 'DRAFT' && (
          <Button
            type="button"
            isLoading={isLoading}
            onClick={() => void moveTo('PENDING_APPROVAL')}
          >
            Submit for Approval
          </Button>
        )}

        {order.status === 'PENDING_APPROVAL' && canApprove && (
          <>
            <Button
              type="button"
              isLoading={isLoading}
              onClick={() => void moveTo('APPROVED')}
            >
              Approve
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={isLoading}
              onClick={() => void moveTo('REJECTED')}
            >
              Reject
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
