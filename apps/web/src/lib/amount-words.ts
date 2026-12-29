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

const SCALES = ['', 'Thousand', 'Million', 'Billion'];

function convertChunk(num: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(num / 100);
  const remainder = num % 100;

  if (hundreds > 0) {
    parts.push(`${ONES[hundreds]} Hundred`);
  }
  if (remainder >= 20) {
    const tenWord = TENS[Math.floor(remainder / 10)];
    const oneWord = ONES[remainder % 10];
    parts.push(oneWord ? `${tenWord} ${oneWord}` : tenWord ?? '');
  } else if (remainder > 0) {
    parts.push(ONES[remainder] ?? '');
  }

  return parts.join(' ').trim();
}

function integerToWords(value: number): string {
  if (value === 0) return 'Zero';
  const chunks: string[] = [];
  let remaining = value;
  let scaleIndex = 0;

  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const words = convertChunk(chunk);
      const scale = SCALES[scaleIndex];
      chunks.unshift(scale ? `${words} ${scale}` : words);
    }
    remaining = Math.floor(remaining / 1000);
    scaleIndex += 1;
  }

  return chunks.join(' ');
}

export function numberToUsdWords(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const dollars = Math.floor(safe);
  const cents = Math.round((safe - dollars) * 100);
  const dollarLabel = dollars === 1 ? 'US Dollar' : 'US Dollars';
  const centLabel = cents === 1 ? 'Cent' : 'Cents';

  if (cents === 0) {
    return `${integerToWords(dollars)} ${dollarLabel} Only`;
  }
  return `${integerToWords(dollars)} ${dollarLabel} and ${integerToWords(cents)} ${centLabel} Only`;
}
