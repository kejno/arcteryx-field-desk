import { useEffect, useState } from 'react';
import { ArrowRight, Mountain, Plus, ShoppingBag } from 'lucide-react';
import {
  ARCTERYX_CATALOG,
  type FxRateResult,
  type GearCategory,
  type GearItem,
  type SupportedCurrency,
  type WeatherResult,
} from './shared/catalog';
import { apiUrl, assetUrl, getApiHeaders } from './utils/api';
import { formatPrice, formatWeight } from './utils/formatters';
import { EngineeringNoteModal } from './components/EngineeringNoteModal';
import { FieldConciergeChat } from './components/FieldConciergeChat';
import { GearSchematicSvg } from './components/GearSchematicSvg';
import { KitBagDrawer, type KitBagEntry } from './components/KitBagDrawer';
import { LiveConditionsPanel } from './components/LiveConditionsPanel';
import { ProductDetailModal } from './components/ProductDetailModal';

type CategoryFilter = 'All Systems' | GearCategory;

const CATEGORY_TABS: CategoryFilter[] = [
  'All Systems',
  'Hardshells',
  'Insulation',
  'Midlayers',
  'Packs',
  'Alpine & Trail',
];

const HERO_IMAGE_PATH = '/src/assets/images/hero_alpine_expedition_1796032630710.jpg';

export default function App() {
  const [catalog] = useState<GearItem[]>(ARCTERYX_CATALOG);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All Systems');

  const [activeLocation, setActiveLocation] = useState<string>('Chamonix');
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [fxData, setFxData] = useState<FxRateResult | null>({
    base: 'USD',
    target: 'USD',
    rate: 1,
    date: new Date().toISOString().slice(0, 10),
    source: 'Frankfurter ECB Exchange API',
  });
  const [fxLoading, setFxLoading] = useState<boolean>(false);

  const [kitEntries, setKitEntries] = useState<KitBagEntry[]>([]);
  const [kitDrawerOpen, setKitDrawerOpen] = useState<boolean>(false);
  const [inspectedItem, setInspectedItem] = useState<GearItem | null>(null);
  const [noteOpen, setNoteOpen] = useState<boolean>(false);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);
  const [failedProductImages, setFailedProductImages] = useState<Record<string, boolean>>({});
  const [justAddedSku, setJustAddedSku] = useState<string | null>(null);

  const fetchConditions = async (locationQuery: string) => {
    setWeatherLoading(true);
    setWeatherError(null);
    setActiveLocation(locationQuery);
    try {
      const res = await fetch(
        apiUrl(`/conditions?location=${encodeURIComponent(locationQuery)}&days=5`),
        { headers: getApiHeaders() }
      );
      const data = (await res.json()) as WeatherResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Weather lookup failed (${res.status})`);
      }
      setWeather(data);
      setActiveLocation(data.locationName);
    } catch (err) {
      setWeatherError(
        err instanceof Error ? err.message : 'Could not load live trailhead conditions.'
      );
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleCurrencyChange = async (nextCurrency: SupportedCurrency) => {
    setCurrency(nextCurrency);
    if (nextCurrency === 'USD') {
      setFxData({
        base: 'USD',
        target: 'USD',
        rate: 1,
        date: new Date().toISOString().slice(0, 10),
        source: 'Frankfurter ECB Exchange API',
      });
      return;
    }

    setFxLoading(true);
    try {
      const res = await fetch(apiUrl(`/fx?target=${encodeURIComponent(nextCurrency)}`), {
        headers: getApiHeaders(),
      });
      const data = (await res.json()) as FxRateResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Exchange rate lookup failed');
      }
      setFxData(data);
    } catch {
      // Keep currency selection visible; fall back to 1.0 only if API temporarily fails
      setFxData(null);
    } finally {
      setFxLoading(false);
    }
  };

  useEffect(() => {
    void fetchConditions('Chamonix');
  }, []);

  const handleAddToKit = (sku: string) => {
    setKitEntries((prev) => {
      const existing = prev.find((e) => e.sku === sku);
      if (existing) {
        return prev.map((e) => (e.sku === sku ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { sku, quantity: 1 }];
    });
    setJustAddedSku(sku);
    setTimeout(() => {
      setJustAddedSku((current) => (current === sku ? null : current));
    }, 1200);
  };

  const handleUpdateQty = (sku: string, delta: number) => {
    setKitEntries((prev) =>
      prev
        .map((e) => (e.sku === sku ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemoveItem = (sku: string) => {
    setKitEntries((prev) => prev.filter((e) => e.sku !== sku));
  };

  const filteredCatalog =
    categoryFilter === 'All Systems'
      ? catalog
      : catalog.filter((item) => item.category === categoryFilter);

  const totalKitCount = kitEntries.reduce((sum, item) => sum + item.quantity, 0);
  const effectiveFxRate = fxData?.target === currency ? fxData.rate : 1;

  const jumpToLayerCategory = (category: CategoryFilter) => {
    setCategoryFilter(category);
    document.getElementById('equipment')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#14181C]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#F7F7F5]/95 backdrop-blur-sm border-b border-[#E4E4E0]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#14181C] whitespace-nowrap shrink-0"
          >
            Arc&apos;teryx Field Desk
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#434950]"
          >
            <a
              href="#concierge"
              className="hover:text-[#14181C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Concierge
            </a>
            <a
              href="#conditions"
              className="hover:text-[#14181C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Conditions
            </a>
            <a
              href="#equipment"
              className="hover:text-[#14181C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Equipment
            </a>
            <a
              href="#layering"
              className="hover:text-[#14181C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Layering Guide
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setKitDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#14181C] text-white rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="tabular-nums">Kit Bag ({totalKitCount})</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split */}
        <section className="max-w-[1200px] mx-auto px-6 pt-10 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 bg-white border border-[#E4E4E0] rounded-xl p-8 md:p-10 flex flex-col justify-between space-y-8">
              <div className="space-y-4">
                <p className="text-xs font-medium text-[#5B626A]">
                  North Vancouver, BC · Alpine Technical Equipment System
                </p>
                <h1 className="font-display text-[clamp(2.25rem,4vw,3.35rem)] font-bold tracking-tight leading-[1.08] text-[#14181C] [text-wrap:balance]">
                  Equipment kits calibrated to live mountain weather.
                </h1>
                <p className="text-[15px] text-[#434950] leading-relaxed max-w-[54ch]">
                  Plan any alpine objective or multi-day trek with live Open-Meteo elevation
                  forecasts, verified Wikipedia terrain briefs, and real-time ECB currency
                  pricing across Arc&apos;teryx GORE-TEX shells and Coreloft layers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#concierge"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#1E40AF] text-white rounded-lg hover:bg-[#1E3A8A] transition-colors whitespace-nowrap shrink-0"
                >
                  Open Field Concierge
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#equipment"
                  className="px-4 py-3 text-sm font-medium text-[#14181C] hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  Browse Equipment
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-[#E4E4E0] bg-[#1E242B] min-h-[300px]">
              {!heroImgFailed ? (
                <img
                  src={assetUrl(HERO_IMAGE_PATH)}
                  alt="Mountaineer wearing an Arc'teryx cobalt technical hardshell on an alpine granite ridge"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white/80 gap-3">
                  <Mountain className="w-10 h-10" />
                  <span className="font-display text-lg font-semibold">
                    Arc&apos;teryx Alpine Field System
                  </span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-white/90 font-mono tabular-nums">
                <span>Alpine Ridge · 3,842 m</span>
                <span>3L GORE-TEX ePE Protection</span>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Concierge + Live External API Telemetry */}
        <section
          id="concierge"
          className="max-w-[1200px] mx-auto px-6 pb-16 scroll-mt-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <FieldConciergeChat
                catalog={catalog}
                currency={currency}
                fxRate={effectiveFxRate}
                activeLocation={activeLocation}
                onWeatherDiscovered={(nextWeather) => {
                  setWeather(nextWeather);
                  setWeatherError(null);
                  setActiveLocation(nextWeather.locationName);
                }}
                onAddToKit={handleAddToKit}
                onInspectItem={setInspectedItem}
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
                onCurrencyChange={(code) => void handleCurrencyChange(code)}
              />
            </div>
          </div>
        </section>

        {/* Equipment Catalog Grid */}
        <section
          id="equipment"
          className="max-w-[1200px] mx-auto px-6 pb-16 scroll-mt-20"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E4E4E0]">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#14181C]">
                Technical Equipment Catalog
              </h2>
              <p className="text-sm text-[#5B626A] mt-1">
                Verified pack weights, weather membranes, and live {currency} pricing
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter equipment by category"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#ECECE7] rounded-lg"
            >
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={categoryFilter === tab}
                  onClick={() => setCategoryFilter(tab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    categoryFilter === tab
                      ? 'bg-white text-[#14181C] shadow-xs'
                      : 'text-[#5B626A] hover:text-[#14181C]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {filteredCatalog.map((item) => {
              const showPhoto = Boolean(item.imageUrl) && !failedProductImages[item.sku];
              const isAdded = justAddedSku === item.sku;

              return (
                <article
                  key={item.sku}
                  className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      className="w-full aspect-[4/3] bg-[#F2F2EE] border-b border-[#EFEFE9] overflow-hidden block text-left cursor-pointer"
                    >
                      {showPhoto ? (
                        <img
                          src={assetUrl(item.imageUrl ?? '')}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedProductImages((prev) => ({
                              ...prev,
                              [item.sku]: true,
                            }))
                          }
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
                          onClick={() => setInspectedItem(item)}
                          className="font-display text-base font-semibold text-[#14181C] hover:text-[#1E40AF] text-left transition-colors cursor-pointer"
                        >
                          {item.name}
                        </button>
                        <span className="font-mono text-[15px] font-semibold text-[#14181C] tabular-nums shrink-0">
                          {formatPrice(item.priceUsd, currency, effectiveFxRate)}
                        </span>
                      </div>

                      <p className="text-xs text-[#434950] leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-[#F4F4F0]">
                    <button
                      type="button"
                      onClick={() => setInspectedItem(item)}
                      className="text-xs font-medium text-[#5B626A] hover:text-[#14181C] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Technical Specs
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddToKit(item.sku)}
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
            })}
          </div>
        </section>

        {/* 3-Layer Alpine Architecture */}
        <section
          id="layering"
          className="border-t border-[#E4E4E0] bg-white py-14 scroll-mt-20"
        >
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#14181C]">
                Alpine Three-Layer Architecture
              </h2>
              <p className="text-sm text-[#434950] leading-relaxed">
                Modular garment systems balance sweat vapor transfer during steep ascents with
                windproof weather sealing on exposed ridges.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-[#E4E4E0] rounded-xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-[#14181C]">
                    01. Base &amp; Moisture Transfer
                  </h3>
                  <p className="text-sm text-[#434950] leading-relaxed">
                    Hydrophobic gridded textiles pull perspiration off the skin to prevent
                    conductive cooling when you pause above treeline.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToLayerCategory('Midlayers')}
                  className="text-left text-xs font-semibold text-[#1E40AF] hover:underline underline-offset-4 cursor-pointer"
                >
                  Filter Base &amp; Midlayers
                </button>
              </div>

              <div className="border border-[#E4E4E0] rounded-xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-[#14181C]">
                    02. Active &amp; Static Insulation
                  </h3>
                  <p className="text-sm text-[#434950] leading-relaxed">
                    Pair breathable Coreloft synthetic insulation for damp, active ascents with
                    850-fill goose down for dry sub-zero belays and camp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToLayerCategory('Insulation')}
                  className="text-left text-xs font-semibold text-[#1E40AF] hover:underline underline-offset-4 cursor-pointer"
                >
                  Filter Insulation Systems
                </button>
              </div>

              <div className="border border-[#E4E4E0] rounded-xl p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-display text-base font-semibold text-[#14181C]">
                    03. Storm &amp; Wind Shell
                  </h3>
                  <p className="text-sm text-[#434950] leading-relaxed">
                    28,000 mm 3-layer GORE-TEX ePE membranes block sleet and 60+ km/h gusts while
                    venting excess heat through underarm pit zips.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToLayerCategory('Hardshells')}
                  className="text-left text-xs font-semibold text-[#1E40AF] hover:underline underline-offset-4 cursor-pointer"
                >
                  Filter Waterproof Shells
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E4E4E0] bg-[#F7F7F5] py-8">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5B626A]">
          <div>
            Arc&apos;teryx Field Desk · External APIs: Open-Meteo, Wikipedia REST, Frankfurter ECB
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setNoteOpen(true)}
              className="font-medium text-[#14181C] hover:text-[#1E40AF] hover:underline underline-offset-4 cursor-pointer"
            >
              Architecture &amp; Engineering Note
            </button>
            <button
              type="button"
              onClick={() => setKitDrawerOpen(true)}
              className="hover:text-[#14181C] hover:underline underline-offset-4 cursor-pointer"
            >
              Kit Bag ({totalKitCount})
            </button>
          </div>
        </div>
      </footer>

      <KitBagDrawer
        open={kitDrawerOpen}
        onClose={() => setKitDrawerOpen(false)}
        entries={kitEntries}
        catalog={catalog}
        currency={currency}
        fxRate={effectiveFxRate}
        activeLocation={activeLocation}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearKit={() => setKitEntries([])}
      />

      <ProductDetailModal
        item={inspectedItem}
        currency={currency}
        fxRate={effectiveFxRate}
        onClose={() => setInspectedItem(null)}
        onAddToKit={handleAddToKit}
      />

      <EngineeringNoteModal open={noteOpen} onClose={() => setNoteOpen(false)} />
    </div>
  );
}
