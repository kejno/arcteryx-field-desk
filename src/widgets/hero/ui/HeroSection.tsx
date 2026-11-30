import { useState } from 'react';
import { ArrowRight, Mountain } from 'lucide-react';
import { assetUrl } from '../../../shared';

const HERO_IMAGE_PATH = '/src/assets/images/hero_alpine_expedition_1796032630710.jpg';

export function HeroSection() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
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
              forecasts, verified Wikipedia terrain briefs, and real-time ECB currency pricing
              across Arc&apos;teryx GORE-TEX shells and Coreloft layers.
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
  );
}
