import { useState } from 'react';
import { Check, Link2, Plus, X } from 'lucide-react';
import type { GearItem } from '../../../domain/equipment/equipment.types';
import type { SupportedCurrency } from '../../../domain/weather/weather.types';
import { assetUrl, formatPrice, formatWeight } from '../../../shared';
import { GearSchematicSvg } from './GearSchematicSvg';

interface ProductDetailModalProps {
  item: GearItem | null;
  currency: SupportedCurrency;
  fxRate: number;
  onClose: () => void;
  onAddToKit: (sku: string) => void;
}

export function ProductDetailModal({
  item,
  currency,
  fxRate,
  onClose,
  onAddToKit,
}: ProductDetailModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!item) return null;

  const handleCopyProductLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?sku=${encodeURIComponent(
      item.sku
    )}#equipment`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Fallback ignored if clipboard permissions are restricted
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div className="bg-white border border-[#E4E4E0] rounded-xl max-w-2xl w-full overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E4E0] flex items-center justify-between gap-4">
          <div className="text-xs font-mono text-[#5B626A] truncate">
            {item.sku} · {item.category} · {item.layerRole}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopyProductLink()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#434950] hover:text-[#14181C] rounded-lg hover:bg-[#F3F3EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedLink ? (
                <Check className="w-3.5 h-3.5 text-[#15803D]" />
              ) : (
                <Link2 className="w-3.5 h-3.5" />
              )}
              {copiedLink ? 'Link Copied' : 'Copy Link'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product specification"
              className="p-1.5 text-[#5B626A] hover:text-[#14181C] rounded-lg hover:bg-[#F3F3EF] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/3] md:aspect-auto bg-[#F2F2EE] border-b md:border-b-0 md:border-r border-[#E4E4E0] overflow-hidden">
            {item.imageUrl ? (
              <img
                src={assetUrl(item.imageUrl)}
                alt={item.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <GearSchematicSvg item={item} />
            )}
          </div>

          <div className="p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <h3 className="font-display text-xl font-semibold text-[#14181C]">
                {item.name}
              </h3>
              <div className="font-mono text-lg font-semibold text-[#14181C] tabular-nums">
                {formatPrice(item.priceUsd, currency, fxRate)}
              </div>
              <p className="text-sm text-[#434950] leading-relaxed">{item.summary}</p>

              <dl className="pt-3 border-t border-[#EFEFE9] space-y-2 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5B626A]">Weight</dt>
                  <dd className="font-mono text-[#14181C] tabular-nums">
                    {formatWeight(item.weightGrams)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5B626A]">Protection</dt>
                  <dd className="font-mono text-[#14181C] text-right">
                    {item.waterproofRating}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5B626A]">Wind Rating</dt>
                  <dd className="font-mono text-[#14181C] text-right">{item.windRating}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#5B626A]">Operating Range</dt>
                  <dd className="font-mono text-[#14181C] tabular-nums">
                    {item.tempRangeC[0]}°C to {item.tempRangeC[1]}°C
                  </dd>
                </div>
                <div className="pt-1">
                  <dt className="text-[#5B626A] mb-1">Material Architecture</dt>
                  <dd className="text-[#2A3036] leading-relaxed">{item.fabricSpec}</dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              onClick={() => {
                onAddToKit(item.sku);
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#14181C] text-white rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add to Expedition Kit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
