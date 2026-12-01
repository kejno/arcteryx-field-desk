import { useEffect, useState } from 'react';
import { ARCTERYX_CATALOG, type GearItem } from '../../../domain';
import { ProductDetailModal } from '../../../entities/equipment';
import { useKitBag } from '../../../entities/kit-bag';
import { useConditions } from '../../../entities/weather';
import type { CategoryFilter } from '../../../features/equipment-filter';
import { FieldConciergeChat } from '../../../widgets/concierge-panel/ui/FieldConciergeChat';
import { LiveConditionsPanel } from '../../../widgets/conditions-panel/ui/LiveConditionsPanel';
import { EngineeringNoteModal } from '../../../widgets/engineering-note/ui/EngineeringNoteModal';
import { EquipmentCatalogSection } from '../../../widgets/equipment-catalog/ui/EquipmentCatalogSection';
import { SiteFooter } from '../../../widgets/footer/ui/SiteFooter';
import { SiteHeader } from '../../../widgets/header/ui/SiteHeader';
import { HeroSection } from '../../../widgets/hero/ui/HeroSection';
import { KitBagDrawer } from '../../../widgets/kit-bag-drawer/ui/KitBagDrawer';
import { LayeringArchitectureSection } from '../../../widgets/layering-guide/ui/LayeringArchitectureSection';

export function FieldDeskPage() {
  const [catalog] = useState<GearItem[]>(ARCTERYX_CATALOG);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All Systems');
  const [kitDrawerOpen, setKitDrawerOpen] = useState<boolean>(false);
  const [inspectedItem, setInspectedItem] = useState<GearItem | null>(null);
  const [noteOpen, setNoteOpen] = useState<boolean>(false);

  const {
    activeLocation,
    weather,
    weatherLoading,
    weatherError,
    currency,
    fxData,
    fxLoading,
    effectiveFxRate,
    fetchConditions,
    applyDiscoveredWeather,
    changeCurrency,
  } = useConditions('Chamonix');

  const {
    resolvedItems,
    totalCount,
    totalWeightGrams,
    totalUsd,
    justAddedSku,
    addItem,
    updateQuantity,
    removeItem,
    clearKit,
  } = useKitBag(catalog);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const skuParam = params.get('sku')?.trim().toUpperCase();
    if (!skuParam) return;
    const matched = catalog.find((item) => item.sku.toUpperCase() === skuParam);
    if (matched) {
      setCategoryFilter(matched.category);
      setInspectedItem(matched);
      window.setTimeout(() => {
        document.getElementById('equipment')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  }, [catalog]);

  const handleInspectItem = (item: GearItem | null) => {
    setInspectedItem(item);
    const url = new URL(window.location.href);
    if (item) {
      url.searchParams.set('sku', item.sku);
    } else {
      url.searchParams.delete('sku');
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  };

  const jumpToLayerCategory = (category: CategoryFilter) => {
    setCategoryFilter(category);
    document.getElementById('equipment')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#14181C]">
      <SiteHeader totalKitCount={totalCount} onOpenKitBag={() => setKitDrawerOpen(true)} />

      <main className="flex-1">
        <HeroSection />

        <section id="concierge" className="max-w-[1200px] mx-auto px-6 pb-16 scroll-mt-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <FieldConciergeChat
                catalog={catalog}
                currency={currency}
                fxRate={effectiveFxRate}
                activeLocation={activeLocation}
                onWeatherDiscovered={applyDiscoveredWeather}
                onAddToKit={addItem}
                onInspectItem={handleInspectItem}
              />
            </div>

            <div id="conditions" className="lg:col-span-5 scroll-mt-20">
              <LiveConditionsPanel
                weather={weather}
                weatherLoading={weatherLoading}
                weatherError={weatherError}
                onSearchLocation={(loc) => void fetchConditions(loc)}
                currency={currency}
                fxData={fxData}
                fxLoading={fxLoading}
                onCurrencyChange={(code) => void changeCurrency(code)}
              />
            </div>
          </div>
        </section>

        <EquipmentCatalogSection
          catalog={catalog}
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          currency={currency}
          fxRate={effectiveFxRate}
          justAddedSku={justAddedSku}
          onInspectItem={handleInspectItem}
          onAddToKit={addItem}
        />

        <LayeringArchitectureSection onSelectCategory={jumpToLayerCategory} />
      </main>

      <SiteFooter
        totalKitCount={totalCount}
        onOpenNote={() => setNoteOpen(true)}
        onOpenKitBag={() => setKitDrawerOpen(true)}
      />

      <KitBagDrawer
        open={kitDrawerOpen}
        onClose={() => setKitDrawerOpen(false)}
        items={resolvedItems}
        totalWeightGrams={totalWeightGrams}
        totalUsd={totalUsd}
        currency={currency}
        fxRate={effectiveFxRate}
        activeLocation={activeLocation}
        onUpdateQty={updateQuantity}
        onRemoveItem={removeItem}
        onClearKit={clearKit}
      />

      <ProductDetailModal
        item={inspectedItem}
        currency={currency}
        fxRate={effectiveFxRate}
        onClose={() => handleInspectItem(null)}
        onAddToKit={addItem}
      />

      <EngineeringNoteModal open={noteOpen} onClose={() => setNoteOpen(false)} />
    </div>
  );
}
