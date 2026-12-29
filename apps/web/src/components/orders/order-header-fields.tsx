'use client';

import {
  ORDER_PRIORITIES,
  type CompanyRecord,
  type OrderPriority,
} from '@expotrims/shared-types';
import { Card } from '@/components/ui/card';
import { InputField } from '@/components/ui/input-field';
import { SelectField } from '@/components/ui/select-field';
import type { OrderHeaderState } from './use-order-form';

interface OrderHeaderFieldsProps {
  companies: readonly CompanyRecord[];
  header: OrderHeaderState;
  onChange: (next: OrderHeaderState) => void;
}

const PRIORITY_OPTIONS = ORDER_PRIORITIES.map((priority) => ({
  value: priority,
  label: priority.charAt(0) + priority.slice(1).toLowerCase(),
}));

export function OrderHeaderFields({
  companies,
  header,
  onChange,
}: OrderHeaderFieldsProps) {
  const companyOptions =
    companies.length > 0
      ? companies.map((company) => ({ value: company.id, label: company.name }))
      : [{ value: '', label: 'Add an active buyer company first' }];

  return (
    <Card
      title="Order Header"
      description="Buyer details, PO reference, style, and target delivery date."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SelectField
          label="Buyer Company"
          options={companyOptions}
          value={header.companyId}
          onChange={(e) => onChange({ ...header, companyId: e.target.value })}
          required
        />
        <InputField
          label="Buyer PO Number"
          placeholder="PO-2026-441"
          value={header.poNumber}
          onChange={(e) => onChange({ ...header, poNumber: e.target.value })}
        />
        <InputField
          label="End Buyer / Brand"
          placeholder="Best & Less / H&M"
          value={header.endBuyer}
          onChange={(e) => onChange({ ...header, endBuyer: e.target.value })}
        />
        <InputField
          label="Style Number"
          value={header.styleNumber}
          onChange={(e) => onChange({ ...header, styleNumber: e.target.value })}
        />
        <InputField
          label="Job Number"
          placeholder="72-26"
          value={header.jobNumber}
          onChange={(e) => onChange({ ...header, jobNumber: e.target.value })}
        />
        <InputField
          label="Season"
          placeholder="AW26 / SS27"
          value={header.season}
          onChange={(e) => onChange({ ...header, season: e.target.value })}
        />
        <InputField
          label="Delivery Date"
          type="date"
          value={header.deliveryDate}
          onChange={(e) => onChange({ ...header, deliveryDate: e.target.value })}
        />
        <SelectField
          label="Priority"
          options={PRIORITY_OPTIONS}
          value={header.priority}
          onChange={(e) =>
            onChange({ ...header, priority: e.target.value as OrderPriority })
          }
        />
        <InputField
          label="Remarks"
          value={header.remarks}
          onChange={(e) => onChange({ ...header, remarks: e.target.value })}
        />
      </div>
    </Card>
  );
}
