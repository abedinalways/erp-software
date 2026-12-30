import type { OrganizationProfile } from '@expotrims/shared-types';

interface PrintLetterheadProps {
  org?: OrganizationProfile;
  documentTitle: string;
  documentNumber: string;
  action?: React.ReactNode;
}

export function PrintLetterhead({
  org,
  documentTitle,
  documentNumber,
  action,
}: PrintLetterheadProps) {
  return (
    <div className="border-b-2 border-[#1e7e4e] pb-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1e7e4e] text-sm font-extrabold tracking-wider text-white">
            ET
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              {org?.name ?? 'ExpoTrims Industries Ltd. | ExpoTrims House'}
            </h1>
            <p className="text-[11px] font-semibold text-[#1e7e4e]">
              {org?.tagline ?? 'A House of Quality Accessories Solution'}
            </p>
            <p className="mt-1 text-[10px] text-slate-600">
              Head Office:{' '}
              {org?.headOfficeAddress ??
                'House No. 482 (1st Floor), Road No. 03, Sector No. 12, Uttara, Dhaka-1230, Bangladesh'}
            </p>
            <p className="text-[10px] text-slate-600">
              Factory:{' '}
              {org?.factoryAddress ??
                '52/1, West Rajashan, Savar, Dhaka-1340, Bangladesh'}
            </p>
            <p className="text-[10px] text-slate-500">
              Tel: {org?.phone ?? '+8801811-242733, +8801911-317783'} · Email:{' '}
              {org?.email ?? 'info@expobd.net'} · Web:{' '}
              {org?.website ?? 'https://expobd.net'}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1e7e4e]">
            {documentTitle}
          </p>
          <p className="font-mono text-base font-extrabold text-slate-900">
            {documentNumber}
          </p>
          {(org?.binNumber || org?.ercNumber) && (
            <p className="mt-0.5 text-[10px] text-slate-500">
              {org.binNumber ? `BIN: ${org.binNumber}` : ''}
              {org.binNumber && org.ercNumber ? ' · ' : ''}
              {org.ercNumber ? `ERC: ${org.ercNumber}` : ''}
            </p>
          )}
          {action && <div className="mt-2 print:hidden">{action}</div>}
        </div>
      </div>
    </div>
  );
}

export function PrintComplianceFooter() {
  return (
    <div className="mt-8 border-t border-slate-200 pt-3 text-center text-[10px] text-slate-500">
      <p className="font-semibold text-[#1e7e4e]">
        Certified Manufacturing: OEKO-TEX® STANDARD 100 Class I (Cert #11-67447) ·
        ISO 9001:2015 · amfori BSCI · FSC Certified Inputs
      </p>
      <p className="mt-0.5">
        ExpoTrims Industries Ltd. | ExpoTrims House · In-House Dyeing Plant &amp;
        Quality Lab · Dhaka, Bangladesh
      </p>
    </div>
  );
}
