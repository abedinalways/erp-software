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

function convertChunk(num: number): string {
  if (num === 0) return '';
  if (num < 20) return ONES[num] ?? '';
  if (num < 100) {
    const rem = num % 10;
    const tensWord = TENS[Math.floor(num / 10)] ?? '';
    const onesWord = ONES[rem] ?? '';
    return `${tensWord}${rem ? ` ${onesWord}` : ''}`;
  }
  const rem = num % 100;
  const hundredsWord = ONES[Math.floor(num / 100)] ?? '';
  return `${hundredsWord} Hundred${rem ? ` ${convertChunk(rem)}` : ''}`;
}

function integerToWords(value: number): string {
  if (value === 0) return 'Zero';
  const scales = ['', 'Thousand', 'Million', 'Billion'];
  const parts: string[] = [];
  let remaining = Math.floor(value);
  let scaleIndex = 0;

  while (remaining > 0) {
    const chunk = remaining % 1000;
    if (chunk > 0) {
      const label = scales[scaleIndex];
      parts.unshift(label ? `${convertChunk(chunk)} ${label}` : convertChunk(chunk));
    }
    remaining = Math.floor(remaining / 1000);
    scaleIndex += 1;
  }

  return parts.join(' ');
}

export function usdAmountToWords(amount: number): string {
  const safe = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const dollars = Math.floor(safe);
  const cents = Math.round((safe - dollars) * 100);
  const dollarWords = integerToWords(dollars);
  if (cents === 0) {
    return `US Dollars ${dollarWords} Only`;
  }
  return `US Dollars ${dollarWords} and Cents ${integerToWords(cents)} Only`;
}
