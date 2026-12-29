'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import { useCreateDeliveryChallanMutation } from '@/store/api/delivery.api';
import { useGetOrderByIdQuery, useGetOrdersQuery } from '@/store/api/orders.api';

interface ChallanFormModalProps {
  open: boolean;
  onClose: () => void;
}

export function ChallanFormModal({ open, onClose }: ChallanFormModalProps) {
  const { data: companies } = useGetCompaniesQuery({ page: 1, limit: 100, status: 'ACTIVE' });
  const [companyId, setCompanyId] = useState('');
  const [orderId, setOrderId] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: orders } = useGetOrdersQuery(
    { page: 1, limit: 100, companyId: companyId || undefined },
    { skip: !companyId },
  );
  const { data: orderDetail } = useGetOrderByIdQuery(orderId, { skip: !orderId });
  const [createChallan, { isLoading }] = useCreateDeliveryChallanMutation();

  useEffect(() => {
    if (open && !companyId && companies?.items[0]?.id) {
      setCompanyId(companies.items[0].id);
    }
  }, [open, companyId, companies]);

  useEffect(() => {
    setOrderId('');
    setQuantities({});
  }, [companyId]);

  useEffect(() => {
    if (!orderDetail) return;
    const defaults: Record<string, string> = {};
    for (const item of orderDetail.items) {
      const rem = Math.max(0, Number((item.quantity - item.deliveredQty).toFixed(2)));
      if (rem > 0) defaults[item.id] = String(rem);
    }
    setQuantities(defaults);
  }, [orderDetail]);

  const deliverableOrders = (orders?.items ?? []).filter(
    (o) => o.status === 'APPROVED' || o.status === 'IN_PROGRESS',
  );

  const deliverableItems = (orderDetail?.items ?? []).filter(
    (item) => item.quantity - item.deliveredQty > 0,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const payloadItems = deliverableItems
      .map((item) => ({
        salesOrderItemId: item.id,
        quantityDelivered: Number(quantities[item.id]) || 0,
      }))
      .filter((entry) => entry.quantityDelivered > 0);

    if (!companyId || payloadItems.length === 0) {
      setErrorMessage('Select an approved order and enter at least one delivery quantity.');
      return;
    }

    try {
      await createChallan({
        companyId,
        vehicleNumber: vehicleNumber.trim() || null,
        driverName: driverName.trim() || null,
        driverPhone: driverPhone.trim() || null,
        items: payloadItems,
      }).unwrap();
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not dispatch delivery challan.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Dispatch Delivery Challan & Gate Pass"
      description="Create a partial or full shipment against an approved buyer order."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Buyer Company"
            options={
              companies?.items.length
                ? companies.items.map((c) => ({ value: c.id, label: c.name }))
                : [{ value: '', label: 'Add a buyer company first' }]
            }
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
          />
          <SelectField
            label="Approved / Active Order"
            options={[
              { value: '', label: 'Select order...' },
              ...deliverableOrders.map((o) => ({
                value: o.id,
                label: `${o.orderNumber}${o.styleNumber ? ` · ${o.styleNumber}` : ''}`,
              })),
            ]}
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
          />
        </div>

        {deliverableItems.length > 0 && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-xs font-semibold text-slate-700">Dispatch Quantities</p>
            {deliverableItems.map((item) => {
              const remaining = Number((item.quantity - item.deliveredQty).toFixed(2));
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.itemName}</p>
                    <p className="text-slate-500">
                      Remaining: {remaining} {item.uom}
                    </p>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max={remaining}
                    step="0.01"
                    value={quantities[item.id] ?? ''}
                    onChange={(e) =>
                      setQuantities((prev) => ({ ...prev, [item.id]: e.target.value }))
                    }
                    className="w-28 rounded-lg border border-slate-300 px-2.5 py-1.5 text-right text-xs"
                  />
                </div>
              );
            })}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-3">
          <InputField label="Vehicle #" placeholder="Dhaka Metro-T-11..." value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} />
          <InputField label="Driver Name" value={driverName} onChange={(e) => setDriverName(e.target.value)} />
          <InputField label="Driver Phone" value={driverPhone} onChange={(e) => setDriverPhone(e.target.value)} />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>Dispatch Challan</Button>
        </div>
      </form>
    </Modal>
  );
}
