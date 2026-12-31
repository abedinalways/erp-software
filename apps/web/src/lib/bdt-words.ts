const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function convertBelowThousand(num: number): string {
  if (num === 0) return '';
  if (num < 20) return ONES[num] ?? '';
  if (num < 100) {
    const rem = num % 10;
    return `${TENS[Math.floor(num / 10)] ?? ''}${rem ? ` ${ONES[rem] ?? ''}` : ''}`;
  }
  const rem = num % 100;
  return `${ONES[Math.floor(num / 100)] ?? ''} Hundred${rem ? ` ${convertBelowThousand(rem)}` : ''}`;
}

function integerToWords(value: number): string {
  if (value <= 0) return 'Zero';
  const scales = ['', 'Thousand', 'Million', 'Billion'];
  const parts: string[] = [];
  let remaining = Math.floor(value);
  let idx = 0;

  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const label = scales[idx];
      parts.unshift(
        label ? `${convertBelowThousand(chunk)} ${label}` : convertBelowThousand(chunk),
      );
    }
    remaining = Math.floor(remaining / 1000);
    idx += 1;
  }

  return parts.join(' ');
}

export function bdtAmountToWords(amount: number): string {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const taka = Math.floor(safe);
  const paisa = Math.round((safe - taka) * 100);
  if (taka === 0 && paisa === 0) return 'Zero Taka Only';
  if (paisa === 0) return `${integerToWords(taka)} Taka Only`;
  return `${integerToWords(taka)} Taka and ${integerToWords(paisa)} Paisa Only`;
}
