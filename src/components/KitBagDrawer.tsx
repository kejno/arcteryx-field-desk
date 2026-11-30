import { useState } from 'react';
import { Check, Copy, Download, Minus, Plus, Trash2, X } from 'lucide-react';
import type { GearItem, SupportedCurrency } from '../shared/catalog';
import { formatPrice, formatWeight } from '../utils/formatters';

export interface KitBagEntry {
  sku: string;
  quantity: number;
}

interface KitBagDrawerProps {
  open: boolean;
  onClose: () => void;
  entries: KitBagEntry[];
  catalog: GearItem[];
  currency: SupportedCurrency;
  fxRate: number;
  activeLocation: string;
  onUpdateQty: (sku: string, delta: number) => void;
  onRemoveItem: (sku: string) => void;
  onClearKit: () => void;
}

export function KitBagDrawer({
  open,
  onClose,
  entries,
  catalog,
  currency,
  fxRate,
  activeLocation,
  onUpdateQty,
  onRemoveItem,
  onClearKit,
}: KitBagDrawerProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const catalogMap = new Map(catalog.map((item) => [item.sku, item]));
  const resolvedItems = entries
    .map((entry) => {
      const item = catalogMap.get(entry.sku);
      return item ? { item, quantity: entry.quantity } : null;
    })
    .filter((x): x is { item: GearItem; quantity: number } => Boolean(x));

  const totalWeightGrams = resolvedItems.reduce(
    (sum, { item, quantity }) => sum + item.weightGrams * quantity,
    0
  );
  const totalUsd = resolvedItems.reduce(
    (sum, { item, quantity }) => sum + item.priceUsd * quantity,
    0
  );

  const buildManifestText = () => {
    const lines = [
      `ARC'TERYX FIELD DESK — PACKING MANIFEST`,
      `Destination Reference: ${activeLocation || 'General Alpine'}`,
      `Currency: ${currency} (FX Rate: ${fxRate.toFixed(4)})`,
      `Total Base Weight: ${formatWeight(totalWeightGrams)} (${totalWeightGrams} g)`,
      `Estimated Kit Total: ${formatPrice(totalUsd, currency, fxRate)}`,
      '',
      'EQUIPMENT LIST:',
      ...resolvedItems.map(
        ({ item, quantity }) =>
          `- [${item.sku}] ${item.name} x${quantity} | ${item.layerRole} | ${
            item.weightGrams * quantity
          } g | ${formatPrice(item.priceUsd * quantity, currency, fxRate)}`
      ),
    ];
    return lines.join('\n');
  };

  const handleCopyManifest = async () => {
    try {
      await navigator.clipboard.writeText(buildManifestText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked in iframe
    }
  };

  const handleDownloadManifest = () => {
    const blob = new Blob([buildManifestText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'arcteryx-packing-manifest.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Packing Kit Bag"
    >
      <div className="w-full max-w-md bg-white h-full border-l border-[#E4E4E0] flex flex-col">
        <div className="px-6 py-4 border-b border-[#E4E4E0] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#14181C]">
              Expedition Kit Bag
            </h2>
            <p className="text-xs text-[#5B626A] mt-0.5">
              {resolvedItems.length} equipment systems selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close kit bag"
            className="p-2 text-[#5B626A] hover:text-[#14181C] rounded-lg hover:bg-[#F3F3EF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-[#14181C]">
                Your expedition kit is empty
              </p>
              <p className="text-xs text-[#5B626A] max-w-xs mx-auto leading-relaxed">
                Ask the Field Specialist for a trip recommendation or add technical shells,
                insulation, and packs from the catalog below.
              </p>
            </div>
          ) : (
            resolvedItems.map(({ item, quantity }) => (
              <div
                key={item.sku}
                className="border border-[#E4E4E0] rounded-lg p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs text-[#5B626A] font-mono">{item.sku}</div>
                    <h3 className="text-sm font-semibold text-[#14181C] truncate">
                      {item.name}
                    </h3>
                    <div className="text-xs text-[#5B626A] mt-0.5">
                      {item.layerRole} · {formatWeight(item.weightGrams)} each
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.sku)}
                    aria-label={`Remove ${item.name}`}
                    className="p-1.5 text-[#727982] hover:text-[#991B1B] rounded transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EFEFE9]">
                  <div className="inline-flex items-center border border-[#DFDFD9] rounded-md">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.sku, -1)}
                      aria-label="Decrease quantity"
                      className="p-1.5 text-[#434950] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-3 text-xs font-mono font-medium tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.sku, 1)}
                      aria-label="Increase quantity"
                      className="p-1.5 text-[#434950] hover:bg-[#F3F3EF] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right font-mono tabular-nums">
                    <div className="text-sm font-semibold text-[#14181C]">
                      {formatPrice(item.priceUsd * quantity, currency, fxRate)}
                    </div>
                    <div className="text-[11px] text-[#5B626A]">
                      {formatWeight(item.weightGrams * quantity)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t border-[#E4E4E0] bg-[#FAFAF8] space-y-4">
          <div className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between text-[#5B626A]">
              <span>Total Pack Weight</span>
              <span className="font-mono font-medium text-[#14181C] tabular-nums">
                {formatWeight(totalWeightGrams)} ({totalWeightGrams.toLocaleString('en-US')} g)
              </span>
            </div>
            <div className="flex items-center justify-between text-[#14181C] font-semibold">
              <span>Estimated Kit Total ({currency})</span>
              <span className="font-mono text-base tabular-nums">
                {formatPrice(totalUsd, currency, fxRate)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={resolvedItems.length === 0}
              onClick={() => void handleCopyManifest()}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium bg-white border border-[#DFDFD9] text-[#14181C] rounded-lg hover:bg-[#F3F3EF] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#1E40AF]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy List'}
            </button>
            <button
              type="button"
              disabled={resolvedItems.length === 0}
              onClick={handleDownloadManifest}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium bg-[#1E40AF] text-white rounded-lg hover:bg-[#1E3A8A] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Manifest
            </button>
          </div>

          {resolvedItems.length > 0 && (
            <button
              type="button"
              onClick={onClearKit}
              className="w-full py-1.5 text-xs text-[#5B626A] hover:text-[#991B1B] transition-colors cursor-pointer"
            >
              Clear Kit Bag
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
