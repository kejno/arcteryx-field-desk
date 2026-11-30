import type { GearCategory } from '../../../domain';

export type CategoryFilter = 'All Systems' | GearCategory;

export const CATEGORY_TABS: CategoryFilter[] = [
  'All Systems',
  'Hardshells',
  'Insulation',
  'Midlayers',
  'Packs',
  'Alpine & Trail',
];

interface CategoryFilterBarProps {
  value: CategoryFilter;
  onChange: (category: CategoryFilter) => void;
}

export function CategoryFilterBar({ value, onChange }: CategoryFilterBarProps) {
  return (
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
          aria-selected={value === tab}
          onClick={() => onChange(tab)}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            value === tab
              ? 'bg-white text-[#14181C] shadow-xs'
              : 'text-[#5B626A] hover:text-[#14181C]'
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
