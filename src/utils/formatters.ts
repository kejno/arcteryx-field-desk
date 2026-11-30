import { CURRENCY_SYMBOLS, type SupportedCurrency } from '../shared/catalog';

export function formatPrice(
  priceUsd: number,
  currency: SupportedCurrency,
  fxRate: number
): string {
  const converted = priceUsd * fxRate;
  const symbol = CURRENCY_SYMBOLS[currency];
  if (currency === 'JPY') {
    return `${symbol}${Math.round(converted).toLocaleString('en-US')}`;
  }
  return `${symbol}${Math.round(converted).toLocaleString('en-US')}`;
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2)} kg`;
  }
  return `${grams} g`;
}

export function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  return `${monthNames[monthIdx] ?? parts[1]} ${day}`;
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
