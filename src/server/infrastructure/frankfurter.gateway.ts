import type { FxRateResult } from '../../domain/index.ts';

export async function fetchLiveFxRate(
  fromCurrency: string,
  toCurrency: string
): Promise<FxRateResult> {
  const base = fromCurrency.trim().toUpperCase();
  const target = toCurrency.trim().toUpperCase();

  if (base === target) {
    return {
      base,
      target,
      rate: 1,
      date: new Date().toISOString().slice(0, 10),
      source: 'Frankfurter ECB Exchange API',
    };
  }

  const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(
    base
  )}&symbols=${encodeURIComponent(target)}`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Frankfurter FX API error (${res.status}) for ${base}->${target}`);
  }

  const json = (await res.json()) as {
    base: string;
    date: string;
    rates: Record<string, number>;
  };

  const rate = json.rates?.[target];
  if (typeof rate !== 'number') {
    throw new Error(`Unsupported currency conversion ${base} -> ${target}`);
  }

  return {
    base: json.base,
    target,
    rate,
    date: json.date,
    source: 'Frankfurter ECB Exchange API',
  };
}
