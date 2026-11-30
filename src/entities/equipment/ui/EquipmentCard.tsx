import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { GearItem } from '../../../domain/equipment/equipment.types';
import type { SupportedCurrency } from '../../../domain/weather/weather.types';
import { assetUrl, formatPrice, formatWeight } from '../../../shared';
import { GearSchematicSvg } from './GearSchematicSvg';

interface EquipmentCardProps {
  item: GearItem;
  currency: SupportedCurrency;
  fxRate: number;
  isAdded: boolean;
  onInspect: (item: GearItem) => void;
  onAdd: (sku: string) => void;
}

export function EquipmentCard({
  item,
  currency,
  fxRate,
  isAdded,
  onInspect,
  onAdd,
}: EquipmentCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(item.imageUrl) && !imgFailed;

  return (
    <article className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5">
      <div>
        <button
          type="button"
          onClick={() => onInspect(item)}
          className="w-full aspect-[4/3] bg-[#F2F2EE] border-b border-[#EFEFE9] overflow-hidden block text-left cursor-pointer"
        >
          {showPhoto ? (
            <img
              src={assetUrl(item.imageUrl ?? '')}
              alt={item.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <GearSchematicSvg item={item} />
          )}
        </button>

        <div className="p-5 space-y-2.5">
          <div className="text-xs text-[#5B626A] font-mono tabular-nums">
            {item.category} · {item.layerRole} · {formatWeight(item.weightGrams)}
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <button
              type="button"
              onClick={() => onInspect(item)}
              className="font-display text-base font-semibold text-[#14181C] hover:text-[#1E40AF] text-left transition-colors cursor-pointer"
            >
              {item.name}
            </button>
            <span className="font-mono text-[15px] font-semibold text-[#14181C] tabular-nums shrink-0">
              {formatPrice(item.priceUsd, currency, fxRate)}
            </span>
          </div>

          <p className="text-xs text-[#434950] leading-relaxed">{item.summary}</p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-[#F4F4F0]">
        <button
          type="button"
          onClick={() => onInspect(item)}
          className="text-xs font-medium text-[#5B626A] hover:text-[#14181C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Technical Specs
        </button>
        <button
          type="button"
          onClick={() => onAdd(item.sku)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isAdded
              ? 'bg-[#1E40AF] text-white'
              : 'bg-[#14181C] text-white hover:bg-[#1E40AF]'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          {isAdded ? 'Added to Kit' : 'Add to Kit'}
        </button>
      </div>
    </article>
  );
}
