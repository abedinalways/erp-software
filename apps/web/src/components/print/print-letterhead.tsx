import type { ReactNode } from 'react';
import type { OrganizationProfile } from '@expotrims/shared-types';

export const DEFAULT_FACTORY_ADDRESS =
  '42/1 South Rajashan, Savar, Dhaka-1340, Bangladesh.';
export const DEFAULT_TEL = '+880 963 8811955';
export const DEFAULT_MOBILE = '+880 1811-242733, +880 1911-317783';
export const DEFAULT_EMAIL = 'expotrims@hotmail.com';

interface PrintLetterheadProps {
  org?: OrganizationProfile;
  documentTitle: string;
  documentNumber: string;
  action?: ReactNode;
}

function resolveFactoryAddress(org?: OrganizationProfile): string {
  const raw = org?.factoryAddress?.trim();
  if (!raw || raw.includes('52/1')) {
    return DEFAULT_FACTORY_ADDRESS;
  }
  return raw;
}

function resolvePhoneParts(org?: OrganizationProfile): {
  tel: string;
  mobile: string;
} {
  const raw = org?.phone?.trim();
  if (!raw) {
    return { tel: DEFAULT_TEL, mobile: DEFAULT_MOBILE };
  }
  if (raw.includes('|')) {
    const parts = raw.split('|').map((s) => s.trim());
    const telPart = parts[0] ?? '';
    const mobilePart = parts[1] ?? '';
    return {
      tel: telPart.replace(/^Tel:\s*/i, '') || DEFAULT_TEL,
      mobile: mobilePart.replace(/^Mobile:\s*/i, '') || DEFAULT_MOBILE,
    };
  }
  if (raw.includes('242733') && !raw.includes('8811955')) {
    return { tel: DEFAULT_TEL, mobile: raw };
  }
  return { tel: raw, mobile: DEFAULT_MOBILE };
}

export function PrintLetterhead({
  org,
  documentTitle,
  documentNumber,
  action,
}: PrintLetterheadProps) {
  const factoryAddress = resolveFactoryAddress(org);
  const { tel, mobile } = resolvePhoneParts(org);
  const email =
    !org?.email || org.email === 'info@expobd.net' ? DEFAULT_EMAIL : org.email;

  return (
    <header className="border-b-2 border-slate-900 pb-3.5">
      <div className="flex items-start justify-between gap-6">
        <div className="flex items-start gap-3.5">
          <img
            src="/images/expotrims-logo.png"
            alt="ExpoTrims Logo"
            className="h-14 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0">
            <img
              src="/images/expotrims-wordmark.png"
              alt={org?.name ?? 'ExpoTrims Industries Ltd | ExpoTrims House'}
              className="h-[17px] w-auto object-contain object-left"
            />
            <p className="mt-0.5 text-[11px] font-medium text-slate-600">
              {org?.tagline ?? 'A House of Quality Accessories Solution'}
            </p>
            <p className="mt-0.5 text-[10.5px] leading-4 text-slate-700">
              Factory: {factoryAddress}
            </p>
            <p className="text-[10.5px] leading-4 text-slate-700">
              Tel: {tel} · Mobile: {mobile} · {email}
            </p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-base font-extrabold uppercase tracking-wide text-slate-900">
            {documentTitle}
          </p>
          <p className="mt-0.5 font-mono text-xs font-bold text-slate-900">
            {documentNumber}
          </p>
          {(org?.binNumber || org?.ercNumber) && (
            <p className="mt-0.5 text-[10px] text-slate-600">
              {org.binNumber ? `BIN: ${org.binNumber}` : ''}
              {org.binNumber && org.ercNumber ? ' · ' : ''}
              {org.ercNumber ? `ERC: ${org.ercNumber}` : ''}
            </p>
          )}
          {action && <div className="mt-2 print:hidden">{action}</div>}
        </div>
      </div>
    </header>
  );
}

export function PrintComplianceFooter() {
  return (
    <footer className="mt-7 border-t border-slate-300 pt-2.5 text-center text-[10px] text-slate-500">
      <p className="font-semibold text-[#1e7e4e]">
        Certified Manufacturing: OEKO-TEX® STANDARD 100 Class I (Cert #11-67447) ·
        ISO 9001:2015 · amfori BSCI · FSC Certified Inputs
      </p>
      <p className="mt-0.5">
        ExpoTrims Industries Ltd. | ExpoTrims House · {DEFAULT_FACTORY_ADDRESS} ·
        Tel: {DEFAULT_TEL} · Mobile: {DEFAULT_MOBILE}
      </p>
    </footer>
  );
}
