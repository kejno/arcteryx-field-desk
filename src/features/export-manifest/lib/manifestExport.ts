import type { SupportedCurrency } from '../../../domain';
import type { ResolvedKitItem } from '../../../entities/kit-bag';
import { formatPrice, formatWeight } from '../../../shared';

export function buildManifestText(params: {
  activeLocation: string;
  currency: SupportedCurrency;
  fxRate: number;
  totalWeightGrams: number;
  totalUsd: number;
  items: ResolvedKitItem[];
}): string {
  const lines = [
    "ARC'TERYX FIELD DESK — PACKING MANIFEST",
    `Destination Reference: ${params.activeLocation || 'General Alpine'}`,
    `Currency: ${params.currency} (FX Rate: ${params.fxRate.toFixed(4)})`,
    `Total Base Weight: ${formatWeight(params.totalWeightGrams)} (${params.totalWeightGrams} g)`,
    `Estimated Kit Total: ${formatPrice(params.totalUsd, params.currency, params.fxRate)}`,
    '',
    'EQUIPMENT LIST:',
    ...params.items.map(
      ({ item, quantity }) =>
        `- [${item.sku}] ${item.name} x${quantity} | ${item.layerRole} | ${
          item.weightGrams * quantity
        } g | ${formatPrice(item.priceUsd * quantity, params.currency, params.fxRate)}`
    ),
  ];
  return lines.join('\n');
}

export function downloadManifestFile(manifestText: string): void {
  const blob = new Blob([manifestText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'arcteryx-packing-manifest.txt';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
