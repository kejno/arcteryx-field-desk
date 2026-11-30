import type { CategoryFilter } from '../../../features/equipment-filter';

interface LayeringArchitectureSectionProps {
  onSelectCategory: (category: CategoryFilter) => void;
}

export function LayeringArchitectureSection({
  onSelectCategory,
}: LayeringArchitectureSectionProps) {
  return (
    <section id="layering" className="border-t border-[#E4E4E0] bg-white py-14 scroll-mt-20">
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
                Hydrophobic gridded textiles pull perspiration off the skin to prevent conductive
                cooling when you pause above treeline.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectCategory('Midlayers')}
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
              onClick={() => onSelectCategory('Insulation')}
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
              onClick={() => onSelectCategory('Hardshells')}
              className="text-left text-xs font-semibold text-[#1E40AF] hover:underline underline-offset-4 cursor-pointer"
            >
              Filter Waterproof Shells
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
