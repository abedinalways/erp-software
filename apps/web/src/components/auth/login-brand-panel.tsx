import { Award, CheckCircle2, ShieldCheck } from 'lucide-react';

const HIGHLIGHTS = [
  '24 dedicated trims & accessories units — 5M meters/month capacity',
  'Order → Processing → Production / Purchase → Delivery → B2B L/C chain',
  'Color/Shade & Dye-Lot raw material ledger with reorder alerts',
  '4-decimal trims pricing, grouped UOM totals & immutable audit logs',
];

const CERTIFICATIONS = [
  'OEKO-TEX® Std 100 (#11-67447)',
  'ISO 9001:2015',
  'amfori BSCI',
  'FSC Certified Inputs',
];

export function LoginBrandPanel() {
  return (
    <div className="hidden flex-col justify-between bg-[#0c2418] p-12 text-white lg:flex">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1e7e4e] text-sm font-bold text-white shadow-sm">
          ET
        </div>
        <div>
          <p className="text-base font-bold tracking-tight">
            ExpoTrims Industries Ltd.
          </p>
          <p className="text-xs text-emerald-300/80">
            ExpoTrims House · A House of Quality Accessories Solution
          </p>
        </div>
      </div>

      <div className="max-w-md space-y-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-200">
          <ShieldCheck className="h-3.5 w-3.5" />
          Garments Trims &amp; Accessories ERP
        </span>
        <h2 className="text-3xl font-bold leading-tight tracking-tight">
          Precision operations from sample costing to L/C realization.
        </h2>
        <ul className="space-y-3 text-sm text-emerald-50/85">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap gap-2 pt-2">
          {CERTIFICATIONS.map((cert) => (
            <span
              key={cert}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/20 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-emerald-100"
            >
              <Award className="h-3 w-3 text-emerald-400" />
              {cert}
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-1 text-xs text-emerald-200/60">
        <p>Head Office: House 482, Rd 03, Sec 12, Uttara, Dhaka-1230</p>
        <p>Factory: 52/1, West Rajashan, Savar, Dhaka-1340 · expobd.net</p>
      </div>
    </div>
  );
}
