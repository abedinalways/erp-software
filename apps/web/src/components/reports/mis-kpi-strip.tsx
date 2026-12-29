import type { ExecutiveMisReport } from '@expotrims/shared-types';

export function MisKpiStrip({ kpis }: { kpis: ExecutiveMisReport['kpis'] }) {
  const cards = [
    {
      label: 'Total Order Book (USD)',
      value: `$${kpis.totalOrderValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      sub: `Active L/C: $${kpis.activeLcValueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    },
    {
      label: 'Billed vs Realized (USD)',
      value: `$${kpis.totalRealizedUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      sub: `of $${kpis.totalBilledUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} billed`,
    },
    {
      label: 'Liquidity (Bank & Cash)',
      value: `৳${kpis.cashAndBankBdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      sub: `+ $${kpis.cashAndBankUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD`,
    },
    {
      label: 'Factory QC Yield & Spend',
      value: `${kpis.averageProductionYieldPct}%`,
      sub: `Month Exp: ৳${kpis.monthlyExpensesBdt.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
        >
          <p className="text-xs font-semibold text-slate-500">{card.label}</p>
          <p className="mt-2 font-mono text-xl font-bold text-slate-900">
            {card.value}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
