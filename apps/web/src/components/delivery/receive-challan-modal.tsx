'use client';

import { useState, type FormEvent } from 'react';
import type { DeliveryChallanRecord } from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useMarkChallanDeliveredMutation } from '@/store/api/delivery.api';

interface Props {
  challan: DeliveryChallanRecord | null;
  onClose: () => void;
}

export function ReceiveChallanModal({ challan, onClose }: Props) {
  const [markDelivered, { isLoading }] = useMarkChallanDeliveredMutation();
  const [acceptedMap, setAcceptedMap] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  if (!challan) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!challan) return;
    setError(null);

    const rejections = challan.items
      .map((item) => {
        const raw = acceptedMap[item.id];
        const accepted =
          raw !== undefined && raw !== '' ? Number(raw) : item.quantityDelivered;
        const rejectedQty = Number(
          Math.max(0, item.quantityDelivered - accepted).toFixed(2),
        );
        return { challanItemId: item.id, rejectedQty };
      })
      .filter((r) => r.rejectedQty > 0);

    try {
      await markDelivered({ id: challan.id, rejections }).unwrap();
      setAcceptedMap({});
      onClose();
    } catch {
      setError('Unable to confirm receipt. Check accepted quantities.');
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Confirm Buyer Receipt — ${challan.challanNumber}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
          Any quantity not accepted by the factory is automatically logged to{' '}
          <span className="font-semibold">Wastage</span> and flagged under{' '}
          <span className="font-semibold">Issue after delivery</span> in Processing.
        </p>

        <div className="space-y-2">
          {challan.items.map((item) => {
            const raw = acceptedMap[item.id];
            const accepted =
              raw !== undefined && raw !== '' ? Number(raw) : item.quantityDelivered;
            const rejected = Math.max(
              0,
              Number((item.quantityDelivered - accepted).toFixed(2)),
            );

            return (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-slate-900">{item.itemName}</p>
                  <p className="text-[11px] text-slate-500">
                    Sent: {item.quantityDelivered} {item.uom} ({item.orderNumber})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                    Accepted
                    <input
                      type="number"
                      min="0"
                      max={item.quantityDelivered}
                      step="0.01"
                      value={raw ?? String(item.quantityDelivered)}
                      onChange={(e) =>
                        setAcceptedMap((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 text-right font-mono text-xs"
                    />
                  </label>
                  <span
                    className={`w-20 text-right font-mono text-[11px] font-bold ${
                      rejected > 0 ? 'text-rose-600' : 'text-slate-400'
                    }`}
                  >
                    Rej: {rejected}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Confirming...' : 'Confirm Delivered'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
