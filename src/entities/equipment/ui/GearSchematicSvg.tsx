import type { GearItem } from '../../../domain/equipment/equipment.types';

export function GearSchematicSvg({ item }: { item: GearItem }) {
  const isShell = item.category === 'Hardshells';
  const isInsulation = item.category === 'Insulation';
  const isMidlayer = item.category === 'Midlayers';
  const isPack = item.category === 'Packs';
  const isPant = item.sku.endsWith('-PT');
  const isFootwear = item.sku === 'ARC-NORVAN-LD' || item.sku === 'ARC-VERTEX-AP';

  return (
    <div className="relative w-full h-full bg-[#EFEFE9] flex flex-col justify-between p-5 select-none overflow-hidden">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#5B626A] tabular-nums">
        <span>{item.sku}</span>
        <span>{item.weightGrams} g</span>
      </div>

      <div className="flex items-center justify-center my-2">
        {item.sku === 'ARC-BETA-AR' && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <path
              d="M72 22 C74 10, 126 10, 128 22 L156 44 L144 64 L130 55 L130 112 L70 112 L70 55 L56 64 L44 44 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <path d="M74 26 L100 32 L126 26" stroke="currentColor" strokeWidth="1.3" />
            <line x1="100" y1="32" x2="100" y2="112" stroke="currentColor" strokeWidth="1.3" />
            <path d="M62 40 L78 52 M138 40 L122 52" stroke="#1E40AF" strokeWidth="1.4" />
            <path d="M74 68 L88 68 M112 68 L126 68" stroke="currentColor" strokeWidth="1.2" />
            <line x1="70" y1="96" x2="130" y2="96" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" />
          </svg>
        )}

        {item.sku === 'ARC-NORVAN-SH' && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <path
              d="M78 24 C82 14, 118 14, 122 24 L154 42 L146 60 L126 52 L126 108 L74 108 L74 52 L54 60 L46 42 Z"
              stroke="currentColor"
              strokeWidth="1.65"
              fill="#E5E5DE"
            />
            <line x1="100" y1="24" x2="100" y2="108" stroke="currentColor" strokeWidth="1.1" />
            <path d="M84 46 L116 46" stroke="#1E40AF" strokeWidth="1.2" strokeDasharray="2 2" />
            <path d="M76 82 C88 85, 112 85, 124 82" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="114" cy="58" r="7" stroke="#1E40AF" strokeWidth="1.1" strokeDasharray="2 2" />
          </svg>
        )}

        {item.sku === 'ARC-PROTON-HD' && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <path
              d="M72 24 C74 12, 126 12, 128 24 L152 44 L142 62 L128 54 L128 110 L72 110 L72 54 L58 62 L48 44 Z"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="#E5E5DE"
            />
            <line x1="100" y1="24" x2="100" y2="110" stroke="currentColor" strokeWidth="1.25" />
            <rect x="80" y="42" width="14" height="20" stroke="#1E40AF" strokeWidth="1.15" />
            <rect x="106" y="42" width="14" height="20" stroke="#1E40AF" strokeWidth="1.15" />
            <path d="M78 74 L122 74 M78 86 L122 86 M78 98 L122 98" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 3" />
          </svg>
        )}

        {item.sku === 'ARC-RHO-LT' && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <path
              d="M84 18 L116 18 L118 28 L152 46 L142 64 L124 54 L124 110 L76 110 L76 54 L58 64 L48 46 L82 28 Z"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="#E5E5DE"
            />
            <line x1="100" y1="18" x2="100" y2="56" stroke="#1E40AF" strokeWidth="1.6" />
            <rect x="84" y="64" width="32" height="34" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 2" />
            <path d="M84 76 L116 76 M84 88 L116 88" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 2" />
          </svg>
        )}

        {!['ARC-BETA-AR', 'ARC-NORVAN-SH', 'ARC-PROTON-HD', 'ARC-RHO-LT'].includes(item.sku) &&
          (isShell || isInsulation || isMidlayer) && (
            <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
              <path
                d="M72 24 C74 14, 126 14, 128 24 L152 44 L142 62 L128 54 L128 110 L72 110 L72 54 L58 62 L48 44 Z"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="#E5E5DE"
              />
              <line x1="100" y1="24" x2="100" y2="110" stroke="currentColor" strokeWidth="1.2" />
              <line x1="72" y1="62" x2="128" y2="62" stroke="currentColor" strokeWidth="0.9" strokeDasharray="3 3" />
            </svg>
          )}

        {!['ARC-BETA-AR', 'ARC-NORVAN-SH', 'ARC-PROTON-HD', 'ARC-RHO-LT'].includes(item.sku) && isPack && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <rect x="68" y="20" width="64" height="92" rx="10" stroke="currentColor" strokeWidth="1.75" fill="#E5E5DE" />
            <path d="M68 42 L132 42" stroke="currentColor" strokeWidth="1.25" />
            <line x1="86" y1="42" x2="86" y2="112" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="114" y1="42" x2="114" y2="112" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          </svg>
        )}

        {!['ARC-BETA-AR', 'ARC-NORVAN-SH', 'ARC-PROTON-HD', 'ARC-RHO-LT'].includes(item.sku) && isPant && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <path
              d="M72 18 L128 18 L136 112 L110 112 L100 58 L90 112 L64 112 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <line x1="72" y1="26" x2="128" y2="26" stroke="currentColor" strokeWidth="1.25" />
          </svg>
        )}

        {!['ARC-BETA-AR', 'ARC-NORVAN-SH', 'ARC-PROTON-HD', 'ARC-RHO-LT'].includes(item.sku) && isFootwear && (
          <svg viewBox="0 0 200 130" className="w-44 h-28 text-[#1E293B]" fill="none">
            <path
              d="M36 86 L48 48 L74 50 L96 66 L148 74 C158 76, 162 88, 156 94 L36 94 Z"
              stroke="currentColor"
              strokeWidth="1.75"
              fill="#E5E5DE"
            />
            <path d="M36 94 L156 94 L154 102 L36 102 Z" stroke="currentColor" strokeWidth="1.5" fill="#D5D5CC" />
          </svg>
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
