'use client';

import type { SalesOrderDetailRecord } from '@expotrims/shared-types';
import { Card } from '@/components/ui/card';
import { useGetOrderByIdQuery } from '@/store/api/orders.api';
import { OrderDetailHeader } from './order-detail-header';
import { OrderItemsTable } from './order-items-table';
import { OrderMilestoneStepper } from './order-milestone-stepper';

function OrderHistoryCard({ order }: { order: SalesOrderDetailRecord }) {
  return (
    <Card title="Approval & Status Timeline">
      <ul className="space-y-3 text-xs">
        {order.history.map((entry) => (
          <li key={entry.id} className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-900">
                {entry.toStatus.replace(/_/g, ' ')}
              </p>
              <p className="text-slate-500">
                {entry.actorName}
                {entry.note ? ` · ${entry.note}` : ''}
              </p>
            </div>
            <span className="text-slate-400">
              {new Date(entry.createdAt).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function OrderDetailView({ orderId }: { orderId: string }) {
  const { data: order, isLoading } = useGetOrderByIdQuery(orderId);

  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading order...</p>;
  }
  if (!order) {
    return <p className="text-sm text-rose-600">Sales order not found.</p>;
  }

  return (
    <div className="space-y-6">
      <OrderDetailHeader order={order} />
      <OrderMilestoneStepper status={order.status} />
      <OrderItemsTable order={order} />
      <OrderHistoryCard order={order} />
    </div>
  );
}
