import { CheckCircle2, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
  'Relational Order → Consolidated PI → Back-to-Back L/C chain',
  'Color/Shade & Dye-Lot raw material ledger with reorder alerts',
  '4-decimal trims pricing & grouped UOM precision across print sheets',
  'Rotating HttpOnly sessions, Argon2id hashing & immutable audit logs',
];

export function LoginBrandPanel() {
  return (
    <div className="hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-sm">
          ET
        </div>
        <div>
          <p className="text-base font-bold tracking-tight">ExpoTrims House</p>
          <p className="text-xs text-slate-400">Enterprise Resource Planning</p>
        </div>
      </div>

      <div className="max-w-md space-y-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Garments Trims &amp; Accessories Platform
        </span>
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          Precision operations from sample costing to L/C realization.
        </h2>
        <ul className="space-y-3 text-sm text-slate-300">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-slate-500">
        Uttara Head Office &amp; Savar Factory · Dhaka, Bangladesh
      </p>
    </div>
  );
}
