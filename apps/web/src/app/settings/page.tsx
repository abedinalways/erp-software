import { ErpShell } from '@/components/layout/erp-shell';
import { AppearanceCard } from '@/components/settings/appearance-card';
import { OrganizationForm } from '@/components/settings/organization-form';

export default function SettingsPage() {
  return (
    <ErpShell>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Organization Settings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Configure ExpoTrims House company profile, document numbering, and workspace appearance.
          </p>
        </div>

        <OrganizationForm />
        <AppearanceCard />
      </div>
    </ErpShell>
  );
}
