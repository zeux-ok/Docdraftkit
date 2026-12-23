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

function twoDigits(n: number): string {
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return `${TENS[t]}${o ? ` ${ONES[o]}` : ''}`;
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  const hStr = h ? `${ONES[h]} Hundred` : '';
  const rStr = rem ? twoDigits(rem) : '';
  return [hStr, rStr].filter(Boolean).join(' ');
}

export function numberToIndianWords(amount: number): string {
  const clean = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
  if (clean === 0) return 'Rupees Zero Only';

  let n = clean;
  const parts: string[] = [];

  const crore = Math.floor(n / 10000000);
  n %= 10000000;
  if (crore > 0) parts.push(`${twoDigits(crore)} Crore`);

  const lakh = Math.floor(n / 100000);
  n %= 100000;
  if (lakh > 0) parts.push(`${twoDigits(lakh)} Lakh`);

  const thousand = Math.floor(n / 1000);
  n %= 1000;
  if (thousand > 0) parts.push(`${twoDigits(thousand)} Thousand`);

  if (n > 0) parts.push(threeDigits(n));

  return `Rupees ${parts.join(' ')} Only`;
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(safe);
}

export interface RentPeriodEntry {
  index: number;
  label: string;
  startStr: string;
  endStr: string;
  amount: number;
  receiptNo: string;
}

export function generateRentPeriods(
  startYearMonth: string,
  frequency: 'monthly' | 'quarterly',
  count: number,
  monthlyRent: number
): RentPeriodEntry[] {
  const [yStr, mStr] = (startYearMonth || '2026-04').split('-');
  const startYear = Number(yStr) || 2026;
  const startMonth = (Number(mStr) || 4) - 1;
  const step = frequency === 'quarterly' ? 3 : 1;
  const maxCount = frequency === 'quarterly' ? Math.min(Math.max(count, 1), 4) : Math.min(Math.max(count, 1), 12);
  const results: RentPeriodEntry[] = [];

  for (let i = 0; i < maxCount; i++) {
    const firstDay = new Date(startYear, startMonth + i * step, 1);
    const lastDay = new Date(startYear, startMonth + (i + 1) * step, 0);

    const startStr = firstDay.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const endStr = lastDay.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const label =
      frequency === 'quarterly'
        ? `${firstDay.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })} – ${lastDay.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`
        : firstDay.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

    results.push({
      index: i + 1,
      label,
      startStr,
      endStr,
      amount: (Number.isFinite(monthlyRent) ? monthlyRent : 0) * step,
      receiptNo: `HRA-${firstDay.getFullYear()}-${String(firstDay.getMonth() + 1).padStart(2, '0')}${frequency === 'quarterly' ? 'Q' : ''}-${String(i + 1).padStart(2, '0')}`,
    });
  }

  return results;
}
