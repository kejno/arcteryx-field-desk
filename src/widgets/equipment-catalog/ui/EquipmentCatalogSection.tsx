import type { GearItem, SupportedCurrency } from '../../../domain';
import { EquipmentCard } from '../../../entities/equipment';
import { CategoryFilterBar, type CategoryFilter } from '../../../features/equipment-filter';

interface EquipmentCatalogSectionProps {
  catalog: GearItem[];
  categoryFilter: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  currency: SupportedCurrency;
  fxRate: number;
  justAddedSku: string | null;
  onInspectItem: (item: GearItem) => void;
  onAddToKit: (sku: string) => void;
}

export function EquipmentCatalogSection({
  catalog,
  categoryFilter,
  onCategoryChange,
  currency,
  fxRate,
  justAddedSku,
  onInspectItem,
  onAddToKit,
}: EquipmentCatalogSectionProps) {
  const filteredCatalog =
    categoryFilter === 'All Systems'
      ? catalog
      : catalog.filter((item) => item.category === categoryFilter);

  return (
    <section id="equipment" className="max-w-[1200px] mx-auto px-6 pb-16 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4E4E0]">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#14181C]">
            Technical Equipment Catalog
          </h2>
          <p className="text-sm text-[#5B626A] mt-1 tabular-nums">
            {filteredCatalog.length} items · Verified pack weights, weather membranes, and live {currency} pricing
          </p>
        </div>

        <CategoryFilterBar value={categoryFilter} onChange={onCategoryChange} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
        {filteredCatalog.map((item) => (
          <EquipmentCard
            key={item.sku}
            item={item}
            currency={currency}
            fxRate={fxRate}
            isAdded={justAddedSku === item.sku}
            onInspect={onInspectItem}
            onAdd={onAddToKit}
          />
        ))}
      </div>
    </section>
  );
}
