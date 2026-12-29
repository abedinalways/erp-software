import Link from 'next/link';
import type { DashboardRecentOrder } from '@expotrims/shared-types';
import { OrderStatusBadge } from '@/components/orders/order-status-badge';
import { Card } from '@/components/ui/card';
import { formatTrimMoney } from '@/lib/utils';

export function RecentOrdersCard({
  orders,
}: {
  orders: readonly DashboardRecentOrder[];
}) {
  return (
    <Card
      title="Recent Sales Orders"
      description="Latest buyer work orders and approval status"
      action={
        <Link
          href="/orders/new"
          className="text-xs font-semibold text-[var(--erp-accent)] hover:underline"
        >
          + New Order
        </Link>
      }
      className="lg:col-span-2"
    >
      {orders.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-500">
          No sales orders created yet. Create your first order to see live tracking here.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {orders.map((order) => (
            <li
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div>
                <Link
                  href={`/orders/${order.id}`}
                  className="font-mono text-xs font-semibold text-slate-900 hover:text-[var(--erp-accent)] hover:underline"
                >
                  {order.orderNumber}
                </Link>
                <p className="text-xs text-slate-500">
                  {order.companyName}
                  {order.styleNumber ? ` · ${order.styleNumber}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <OrderStatusBadge status={order.status} />
                <span className="text-xs font-bold text-slate-900 tabular-nums">
                  {formatTrimMoney(order.totalAmountUsd, 'USD', 2)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
