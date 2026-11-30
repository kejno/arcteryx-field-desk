import type { GearItem } from '../../../domain/equipment/equipment.types';

export function GearSchematicSvg({ item }: { item: GearItem }) {
  const code = item.sku.replace('ARC-', '');

  return (
    <div className="relative w-full h-full bg-[#EFEFE9] flex flex-col justify-between p-5 select-none overflow-hidden">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#5B626A] tabular-nums">
        <span>{item.sku}</span>
        <span>{item.weightGrams} g</span>
      </div>

      <div className="flex items-center justify-center my-2">
        {item.sku === 'ARC-CERIUM-HD' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 text-[#1E293B]" fill="none">
            <path
              d="M64 26 C64 16, 116 16, 116 26 L140 44 L130 62 L118 54 L118 102 L62 102 L62 54 L50 62 L40 44 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <line x1="90" y1="22" x2="90" y2="102" stroke="currentColor" strokeWidth="1.25" />
            <line x1="62" y1="48" x2="118" y2="48" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="62" y1="66" x2="118" y2="66" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="62" y1="84" x2="118" y2="84" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
        )}

        {item.sku === 'ARC-GAMMA-PT' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 text-[#1E293B]" fill="none">
            <path
              d="M66 18 L114 18 L122 104 L98 104 L90 54 L82 104 L58 104 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <line x1="66" y1="26" x2="114" y2="26" stroke="currentColor" strokeWidth="1.25" />
            <path d="M68 42 L78 52" stroke="currentColor" strokeWidth="1.25" />
            <path d="M112 42 L102 52" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        )}

        {item.sku === 'ARC-NORVAN-LD' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 text-[#1E293B]" fill="none">
            <path
              d="M32 82 L44 46 L68 48 L88 64 L138 72 C148 74, 152 84, 146 90 L32 90 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <path d="M32 90 L146 90 L144 96 L32 96 Z" stroke="currentColor" strokeWidth="1.5" fill="#D5D5CC" />
            <path d="M74 52 L84 60 M82 56 L92 64 M90 60 L100 68" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        )}

        {item.sku === 'ARC-CORMAC-LS' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 text-[#1E293B]" fill="none">
            <path
              d="M72 24 C78 30, 102 30, 108 24 L144 46 L134 62 L116 52 L116 100 L64 100 L64 52 L46 62 L36 46 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <path d="M72 24 C80 28, 100 28, 108 24" stroke="currentColor" strokeWidth="1.25" />
            <rect x="74" y="46" width="32" height="36" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" />
          </svg>
        )}

        {!['ARC-CERIUM-HD', 'ARC-GAMMA-PT', 'ARC-NORVAN-LD', 'ARC-CORMAC-LS'].includes(item.sku) && (
          <div className="font-display text-2xl font-semibold tracking-tight text-[#1E293B]">
            {code}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono text-[#5B626A] border-t border-[#DFDFD7] pt-2.5">
        <span className="truncate max-w-[65%]">{item.layerRole}</span>
        <span className="tabular-nums">
          {item.tempRangeC[0]}°C to {item.tempRangeC[1]}°C
        </span>
      </div>
    </div>
  );
}
