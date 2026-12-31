export interface PrintMetaItem {
  label: string;
  value: string;
}

interface PrintMetaGridProps {
  left: PrintMetaItem[];
  right: PrintMetaItem[];
}

function MetaColumn({ items }: { items: PrintMetaItem[] }) {
  return (
    <div className="space-y-1">
      {items.map((item) => (
        <div key={item.label} className="flex items-start text-xs leading-5">
          <span className="w-28 shrink-0 font-bold text-slate-900">
            {item.label}
          </span>
          <span className="mr-1.5 font-semibold text-slate-900">:</span>
          <span className="min-w-0 flex-1 break-words text-slate-800">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export function PrintMetaGrid({ left, right }: PrintMetaGridProps) {
  return (
    <section className="my-4 grid grid-cols-1 gap-x-10 gap-y-2 sm:grid-cols-2">
      <MetaColumn items={left} />
      <MetaColumn items={right} />
    </section>
  );
}
