'use client';

import { useEffect, useState } from 'react';
import { extractApiErrorMessage } from '@/lib/api-error';
import { useGetCompaniesQuery } from '@/store/api/companies.api';
import { useGetOrdersQuery } from '@/store/api/orders.api';
import { useCreateProformaInvoiceMutation } from '@/store/api/pi.api';

export function usePiForm(open: boolean, onSuccess: () => void) {
  const { data: companies } = useGetCompaniesQuery({
    page: 1,
    limit: 100,
    status: 'ACTIVE',
  });
  const [companyId, setCompanyId] = useState('');
  const { data: buyerOrders } = useGetOrdersQuery(
    { page: 1, limit: 100, companyId: companyId || undefined },
    { skip: !companyId },
  );
  const [createPi, { isLoading }] = useCreateProformaInvoiceMutation();

  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [hsCode, setHsCode] = useState('5806.20.00');
  const [tolerancePercent, setTolerancePercent] = useState('5');
  const [ourBankName, setOurBankName] = useState('');
  const [ourBankSwift, setOurBankSwift] = useState('');
  const [ourBankAccountNo, setOurBankAccountNo] = useState('');
  const [advisingBank, setAdvisingBank] = useState('');
  const [offerValidity, setOfferValidity] = useState('15 Days from PI Date');
  const [paymentTerms, setPaymentTerms] = useState(
    '90 Days Deferred Back-to-Back L/C at Sight',
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open && !companyId && companies?.items[0]?.id) {
      setCompanyId(companies.items[0].id);
    }
  }, [open, companyId, companies]);

  useEffect(() => {
    setSelectedOrderIds([]);
  }, [companyId]);

  const eligibleOrders = (buyerOrders?.items ?? []).filter(
    (order) =>
      order.status === 'APPROVED' ||
      order.status === 'PENDING_APPROVAL' ||
      order.status === 'IN_PROGRESS',
  );

  function toggleOrder(orderId: string) {
    setSelectedOrderIds((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId],
    );
  }

  const selectedTotalUsd = eligibleOrders
    .filter((o) => selectedOrderIds.includes(o.id))
    .reduce((sum, o) => sum + o.totalAmountUsd, 0);

  async function submit() {
    setErrorMessage(null);
    if (!companyId || selectedOrderIds.length === 0) {
      setErrorMessage('Select a buyer and at least one eligible order.');
      return;
    }

    try {
      await createPi({
        companyId,
        orderIds: selectedOrderIds,
        hsCode: hsCode.trim() || null,
        tolerancePercent: Number(tolerancePercent) || 5,
        ourBankName: ourBankName.trim(),
        ourBankSwift: ourBankSwift.trim() || null,
        ourBankAccountNo: ourBankAccountNo.trim() || null,
        advisingBank: advisingBank.trim(),
        offerValidity: offerValidity.trim(),
        paymentTerms: paymentTerms.trim(),
      }).unwrap();
      setSelectedOrderIds([]);
      onSuccess();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not create PI.'));
    }
  }

  return {
    companies: companies?.items ?? [],
    companyId,
    setCompanyId,
    eligibleOrders,
    selectedOrderIds,
    toggleOrder,
    selectedTotalUsd,
    hsCode,
    setHsCode,
    tolerancePercent,
    setTolerancePercent,
    ourBankName,
    setOurBankName,
    ourBankSwift,
    setOurBankSwift,
    ourBankAccountNo,
    setOurBankAccountNo,
    advisingBank,
    setAdvisingBank,
    offerValidity,
    setOfferValidity,
    paymentTerms,
    setPaymentTerms,
    submit,
    isLoading,
    errorMessage,
  };
}
