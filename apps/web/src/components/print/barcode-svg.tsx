function buildBars(code: string): number[] {
  const safe = code.trim() || 'EXPOTRIMS';
  const widths: number[] = [2, 1, 2, 1, 1, 2];
  for (let i = 0; i < safe.length; i += 1) {
    const charCode = safe.charCodeAt(i);
    widths.push((charCode % 3) + 1);
    widths.push(((charCode >> 2) % 2) + 1);
    widths.push(((charCode >> 4) % 3) + 1);
    widths.push(1);
  }
  widths.push(2, 1, 1, 2, 2);
  return widths;
}

export function BarcodeSvg({ value }: { value: string }) {
  const widths = buildBars(value);
  let cursor = 0;
  const rects: { x: number; w: number }[] = [];

  widths.forEach((w, index) => {
    if (index % 2 === 0) {
      rects.push({ x: cursor, w: w * 2 });
    }
    cursor += w * 2;
  });

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${Math.max(cursor, 120)} 56`}
        className="h-14 w-full max-w-[300px]"
        role="img"
        aria-label={`Barcode for ${value}`}
      >
        {rects.map((bar, idx) => (
          <rect
            key={idx}
            x={bar.x}
            y={0}
            width={bar.w}
            height={56}
            fill="#0f172a"
          />
        ))}
      </svg>
      <span className="mt-1 font-mono text-xs font-bold tracking-widest text-slate-900">
        {value}
      </span>
    </div>
  );
}
