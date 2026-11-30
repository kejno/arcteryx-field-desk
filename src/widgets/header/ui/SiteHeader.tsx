import { ShoppingBag } from 'lucide-react';

interface SiteHeaderProps {
  totalKitCount: number;
  onOpenKitBag: () => void;
}

export function SiteHeader({ totalKitCount, onOpenKitBag }: SiteHeaderProps) {
  return (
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
            onClick={onOpenKitBag}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#14181C] text-white rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">Kit Bag ({totalKitCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
