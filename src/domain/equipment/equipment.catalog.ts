import type { EquipmentFilterCriteria, GearItem } from './equipment.types.ts';

export const ARCTERYX_CATALOG: GearItem[] = [
  {
    sku: 'ARC-BETA-SL',
    name: 'Beta SL GORE-TEX Jacket',
    category: 'Hardshells',
    layerRole: 'Outer Shell',
    priceUsd: 500,
    weightGrams: 340,
    waterproofRating: '28,000 mm GORE-TEX ePE 3L',
    tempRangeC: [-15, 16],
    windRating: '100% Windproof',
    activities: ['alpine', 'trekking', 'mountaineering', 'rain'],
    conditions: ['rain', 'heavy-rain', 'wind', 'snow', 'storm'],
    fabricSpec: '3L GORE-TEX ePE membrane with C-KNIT backer and pit zips',
    summary:
      'Packable 3-layer alpine waterproof hardshell built for sustained mountain rain, exposed ridgeline wind, and fast-moving ascents.',
    imageUrl: '/src/assets/images/gear_torrentshell_jacket_1796032630706.jpg',
  },
  {
    sku: 'ARC-ALPHA-SV',
    name: 'Alpha SV GORE-TEX PRO Jacket',
    category: 'Hardshells',
    layerRole: 'Expedition Shell',
    priceUsd: 900,
    weightGrams: 485,
    waterproofRating: '28,000 mm GORE-TEX PRO Most Rugged',
    tempRangeC: [-30, 8],
    windRating: '100% Severe Stormproof',
    activities: ['mountaineering', 'ice-climbing', 'expedition', 'winter-alpine'],
    conditions: ['storm', 'blizzard', 'heavy-rain', 'gale', 'snow', 'freezing'],
    fabricSpec: 'N100d 3L GORE-TEX PRO Most Rugged with WaterTight chest zips and RECCO',
    summary:
      'Flagship high-alpine storm armor engineered for severe rock, ice, and prolonged severe-weather expeditions.',
    imageUrl: '/src/assets/images/gear_alpha_sv_jacket_1796044168609.jpg',
  },
  {
    sku: 'ARC-BETA-AR',
    name: 'Beta AR GORE-TEX PRO Jacket',
    category: 'Hardshells',
    layerRole: 'All-Round Shell',
    priceUsd: 600,
    weightGrams: 461,
    waterproofRating: '28,000 mm GORE-TEX PRO Most Rugged',
    tempRangeC: [-22, 12],
    windRating: '100% Windproof',
    activities: ['mountaineering', 'ski-touring', 'alpine', 'trekking'],
    conditions: ['storm', 'snow', 'rain', 'wind', 'mixed-alpine'],
    fabricSpec: 'Hybrid N40d / N80d 3L GORE-TEX PRO with helmet-compatible DropHood collar',
    summary:
      'All-mountain hardshell balancing packability with reinforced shoulders and an articulated DropHood collar for four-season alpine crossings.',
    imageUrl: '/src/assets/images/gear_beta_ar_jacket_1796044495180.jpg',
  },
  {
    sku: 'ARC-NORVAN-SH',
    name: 'Norvan Shell Running Jacket',
    category: 'Hardshells',
    layerRole: 'Ultralight Shell',
    priceUsd: 400,
    weightGrams: 190,
    waterproofRating: '28,000 mm GORE-TEX 3L C-KNIT',
    tempRangeC: [-5, 18],
    windRating: '100% Windproof',
    activities: ['trail-running', 'fastpacking', 'mountain-running'],
    conditions: ['rain', 'wind', 'mist', 'fast-ascent'],
    fabricSpec: '13d nylon ripstop 3L GORE-TEX membrane with soft C-KNIT backer',
    summary:
      'Sub-200g waterproof alpine running shell stowing into a hydration vest pocket for sudden mountain squalls.',
    imageUrl: '/src/assets/images/gear_norvan_shell_jacket_1796044495781.jpg',
  },
  {
    sku: 'ARC-ATOM-HD',
    name: 'Atom Insulated Hoody',
    category: 'Insulation',
    layerRole: 'Insulated Midlayer',
    priceUsd: 300,
    weightGrams: 370,
    waterproofRating: 'FC0 DWR Mist-Resistant',
    tempRangeC: [-10, 12],
    windRating: 'Wind-resistant Tyono 20',
    activities: ['hiking', 'alpine', 'climbing', 'everyday'],
    conditions: ['cold', 'wind', 'cool', 'damp', 'alpine'],
    fabricSpec: 'Coreloft Compact 60 g/m² synthetic insulation with stretch fleece side panels',
    summary:
      'Breathable synthetic insulated hoody that retains warmth even when damp during high-output climbs and chilly camp evenings.',
    imageUrl: '/src/assets/images/gear_nano_puff_1796032631033.jpg',
  },
  {
    sku: 'ARC-CERIUM-HD',
    name: 'Cerium 850-Fill Down Hoody',
    category: 'Insulation',
    layerRole: 'High-Loft Thermal',
    priceUsd: 400,
    weightGrams: 338,
    waterproofRating: 'Arato 15 DWR Shell',
    tempRangeC: [-22, 4],
    windRating: 'Windproof outer nylon',
    activities: ['mountaineering', 'winter-trek', 'bivouac', 'ski'],
    conditions: ['freezing', 'snow', 'subzero', 'cold'],
    fabricSpec: '850-fill RDS European white goose down + Coreloft mapping in moisture zones',
    summary:
      'Ultralight high-warmth-to-weight alpine down belay hoody for freezing summits, dry subzero ridgelines, and backcountry camp.',
    imageUrl: '/src/assets/images/gear_cerium_down_hoody_1796044165712.jpg',
  },
  {
    sku: 'ARC-THORIUM-HD',
    name: 'Thorium 750-Fill Down Hoody',
    category: 'Insulation',
    layerRole: 'Expedition Down',
    priceUsd: 500,
    weightGrams: 520,
    waterproofRating: 'Arato 30 Abrasion-Resistant DWR',
    tempRangeC: [-28, 0],
    windRating: '100% Wind-Blocking Shell',
    activities: ['winter-expedition', 'belay', 'basecamp', 'winter-trek'],
    conditions: ['subzero', 'freezing', 'blizzard', 'cold', 'camp'],
    fabricSpec: '750-fill RDS grey goose down with Coreloft shoulder/cuff mapping and Arato 30 face',
    summary:
      'High-volume cold-weather down parka built with tougher Arato 30 face fabric for subzero belays and frozen basecamps.',
    imageUrl: '/src/assets/images/gear_thorium_down_hoody_1796044337107.jpg',
  },
  {
    sku: 'ARC-ATOM-VEST',
    name: 'Atom Coreloft Insulated Vest',
    category: 'Insulation',
    layerRole: 'Core Thermal Vest',
    priceUsd: 200,
    weightGrams: 230,
    waterproofRating: 'FC0 DWR Mist-Resistant',
    tempRangeC: [-4, 15],
    windRating: 'Wind-resistant Tyono 20',
    activities: ['hiking', 'ski-touring', 'climbing', 'trail-running'],
    conditions: ['cool', 'wind', 'layering', 'damp'],
    fabricSpec: 'Coreloft Compact 60 g/m² core insulation with fleece side gussets',
    summary:
      'Minimalist packable insulated core vest maintaining chest warmth under a hardshell while leaving arms unrestricted.',
    imageUrl: '/src/assets/images/gear_atom_vest_1796044337643.jpg',
  },
  {
    sku: 'ARC-KYAN-QZ',
    name: 'Kyanite Polartec Fleece Pullover',
    category: 'Midlayers',
    layerRole: 'Midlayer',
    priceUsd: 180,
    weightGrams: 345,
    waterproofRating: 'Breathable Moisture-Wicking',
    tempRangeC: [-5, 15],
    windRating: 'Low-medium',
    activities: ['trekking', 'ski-touring', 'hiking', 'camp'],
    conditions: ['cold', 'cool', 'dry', 'layering'],
    fabricSpec: 'Polartec Power Stretch Pro 247 g/m² nylon-faced fleece',
    summary:
      'Abrasion-resistant four-way stretch thermal fleece midlayer designed to vent moisture smoothly beneath a hardshell.',
    imageUrl: '/src/assets/images/gear_better_sweater_1796032631777.jpg',
  },
  {
    sku: 'ARC-CORMAC-LS',
    name: 'Cormac Merino-Grid Base Crew',
    category: 'Midlayers',
    layerRole: 'Base Layer',
    priceUsd: 90,
    weightGrams: 135,
    waterproofRating: 'Rapid Moisture Transfer (UPF 40+)',
    tempRangeC: [-10, 28],
    windRating: 'Breathable',
    activities: ['running', 'hiking', 'climbing', 'multi-day'],
    conditions: ['warm', 'humid', 'sun', 'layering', 'all-weather'],
    fabricSpec: 'Phasic LT 100% recycled gridded polyester wicking jersey',
    summary:
      'Ultralight next-to-skin base layer engineered for high-output sun protection in summer and rapid sweat transfer under shells.',
    imageUrl: '/src/assets/images/gear_cormac_base_crew_1796044168065.jpg',
  },
  {
    sku: 'ARC-PROTON-HD',
    name: 'Proton Breathable Fleece Hoody',
    category: 'Midlayers',
    layerRole: 'Active Midlayer',
    priceUsd: 320,
    weightGrams: 395,
    waterproofRating: 'PFAS-free DWR + Air-Permeable',
    tempRangeC: [-14, 10],
    windRating: 'Controlled CFM Airflow',
    activities: ['ice-climbing', 'ski-touring', 'alpine', 'mountaineering'],
    conditions: ['cold', 'high-output', 'wind', 'layering', 'snow'],
    fabricSpec: 'Fortius Air 20 face fabric over Octa Loft breathable knit insulation',
    summary:
      'Self-regulating active alpine midlayer built to stay on continuously during sustained climbs without clammy overheating.',
    imageUrl: '/src/assets/images/gear_proton_hoody_1796044496405.jpg',
  },
  {
    sku: 'ARC-RHO-LT',
    name: 'Rho Lightweight Zip Neck',
    category: 'Midlayers',
    layerRole: 'Thermal Base Layer',
    priceUsd: 150,
    weightGrams: 215,
    waterproofRating: 'Brushed Moisture-Wicking',
    tempRangeC: [-20, 8],
    windRating: 'Next-to-Skin Thermal',
    activities: ['ski-touring', 'winter-trek', 'mountaineering', 'snowshoeing'],
    conditions: ['freezing', 'cold', 'subzero', 'layering'],
    fabricSpec: 'Torrent 190 brushed stretch microfleece with Polygiene finish and deep chest zip',
    summary:
      'Trim-fit cold-weather base layer with a high collar and deep venting zip for winter ascents and multi-day cold routes.',
    imageUrl: '/src/assets/images/gear_rho_zip_neck_1796044495847.jpg',
  },
  {
    sku: 'ARC-KONS-32',
    name: 'Konseal 32 Alpine Pack',
    category: 'Packs',
    layerRole: 'Carry System',
    priceUsd: 260,
    weightGrams: 910,
    waterproofRating: 'Weather-resistant TPU-coated Cordura',
    tempRangeC: [-30, 40],
    windRating: 'N/A',
    activities: ['alpine', 'climbing', 'day-hike', 'hut-to-hut'],
    conditions: ['all-weather', 'rock', 'snow', 'rain'],
    fabricSpec: '210d high-tenacity Cordura ripstop with dual-density shoulder harness',
    summary:
      'Structured 32-liter roll-top mountain pack engineered for alpine approaches, technical gear carriage, and multi-day hut routes.',
    imageUrl: '/src/assets/images/gear_black_hole_pack_1796032631751.jpg',
  },
  {
    sku: 'ARC-MANTIS-26',
    name: 'Mantis 26 Technical Daypack',
    category: 'Packs',
    layerRole: 'Daypack',
    priceUsd: 160,
    weightGrams: 840,
    waterproofRating: 'DWR Recycled Ripstop',
    tempRangeC: [-20, 40],
    windRating: 'N/A',
    activities: ['day-hike', 'fastpacking', 'travel', 'trekking'],
    conditions: ['all-weather', 'dry', 'cool', 'warm'],
    fabricSpec: '100% recycled 420d ripstop nylon with aluminum frame sheet and hydration sleeve',
    summary:
      'Balanced 26-liter drawbridge-opening trail daypack with external stretch pockets for layers, poles, and hydration.',
    imageUrl: '/src/assets/images/gear_mantis_26_pack_1796044168496.jpg',
  },
  {
    sku: 'ARC-BORA-65',
    name: 'Bora 65 Expedition Backpack',
    category: 'Packs',
    layerRole: 'Expedition Load Hauler',
    priceUsd: 550,
    weightGrams: 2180,
    waterproofRating: 'AC² Weatherproof Lid & Kangaroo Pocket',
    tempRangeC: [-35, 40],
    windRating: 'N/A',
    activities: ['expedition', 'multi-day', 'backpacking', 'winter-trek'],
    conditions: ['all-weather', 'storm', 'snow', 'rain', 'heavy-load'],
    fabricSpec: '420d Cordura + AC² 420d nylon composite with RotoGlide pivoting hipbelt',
    summary:
      'Full-suspension 65-liter expedition pack featuring a dynamic pivoting hipbelt and weatherproof storm lid for week-long traverses.',
    imageUrl: '/src/assets/images/gear_bora_65_pack_1796044338618.jpg',
  },
  {
    sku: 'ARC-NORVAN-14',
    name: 'Norvan 14 Hydration Trail Vest',
    category: 'Packs',
    layerRole: 'Running Hydration Vest',
    priceUsd: 220,
    weightGrams: 285,
    waterproofRating: 'Water-Resistant Ripstop Rear Compartment',
    tempRangeC: [-10, 35],
    windRating: 'N/A',
    activities: ['trail-running', 'fastpacking', 'ultra-marathon', 'day-hike'],
    conditions: ['all-weather', 'warm', 'rain', 'fast-ascent'],
    fabricSpec: '70d Mini-Ripstop Cordura + breathable WarpKnit stretch mesh with twin 500ml flasks',
    summary:
      'Bounce-free 14-liter alpine trail running vest housing two 500ml chest flasks, poles, and an emergency waterproof shell.',
    imageUrl: '/src/assets/images/gear_norvan_14_vest_1796044339534.jpg',
  },
  {
    sku: 'ARC-GAMMA-PT',
    name: 'Gamma Softshell Alpine Pant',
    category: 'Alpine & Trail',
    layerRole: 'Leg Protection',
    priceUsd: 200,
    weightGrams: 355,
    waterproofRating: 'PFAS-free DWR Weather Shedding',
    tempRangeC: [-8, 18],
    windRating: 'High Wind Resistance',
    activities: ['hiking', 'scrambling', 'trekking', 'mountaineering'],
    conditions: ['wind', 'cool', 'rock', 'mist'],
    fabricSpec: 'Fortius DW 2.0 four-way stretch double-weave nylon/elastane',
    summary:
      'Breathable abrasion-resistant softshell pant built for granite scrambles, windy traverses, and sustained mountain mileage.',
    imageUrl: '/src/assets/images/gear_gamma_alpine_pant_1796044166830.jpg',
  },
  {
    sku: 'ARC-NORVAN-LD',
    name: 'Norvan LD 4 GORE-TEX Trail Shoe',
    category: 'Alpine & Trail',
    layerRole: 'Footwear',
    priceUsd: 195,
    weightGrams: 280,
    waterproofRating: 'GORE-TEX Invisible Fit Membrane',
    tempRangeC: [-5, 25],
    windRating: '100% Windproof Upper',
    activities: ['trail-running', 'fastpacking', 'hiking', 'wet-trail'],
    conditions: ['rain', 'mud', 'wet', 'technical-trail'],
    fabricSpec: 'Vibram Megagrip Litebase 4mm lugs with dual-density EVA midsole',
    summary:
      'Waterproof long-distance mountain trail footwear delivering reliable wet-rock traction on slick roots, scree, and muddy passes.',
    imageUrl: '/src/assets/images/gear_norvan_trail_shoe_1796044166737.jpg',
  },
  {
    sku: 'ARC-BETA-PT',
    name: 'Beta GORE-TEX Waterproof Pant',
    category: 'Alpine & Trail',
    layerRole: 'Storm Shell Pant',
    priceUsd: 350,
    weightGrams: 325,
    waterproofRating: '28,000 mm GORE-TEX 3L C-KNIT',
    tempRangeC: [-20, 14],
    windRating: '100% Windproof',
    activities: ['alpine', 'trekking', 'mountaineering', 'rain'],
    conditions: ['rain', 'heavy-rain', 'storm', 'snow', 'wind'],
    fabricSpec: 'N70p 3L GORE-TEX with C-KNIT backer, full 3/4 WaterTight side zips, and Keprotec cuffs',
    summary:
      'Packable waterproof alpine overtrousers with full side zippers for pulling on swiftly over trail shoes or crampons in a squall.',
    imageUrl: '/src/assets/images/gear_beta_storm_pant_1796044338670.jpg',
  },
  {
    sku: 'ARC-VERTEX-AP',
    name: 'Vertex Alpine GTX Approach Shoe',
    category: 'Alpine & Trail',
    layerRole: 'Approach Footwear',
    priceUsd: 240,
    weightGrams: 336,
    waterproofRating: 'GORE-TEX Waterproof Liner',
    tempRangeC: [-12, 22],
    windRating: '100% Windproof + Cordura Upper',
    activities: ['scrambling', 'climbing', 'mountaineering', 'alpine'],
    conditions: ['rock', 'snow', 'wet', 'scree', 'technical-trail'],
    fabricSpec: 'Vibram XS Flash 2 climbing-zone outsole with TPU shank and 360° rubber rand',
    summary:
      'Precision waterproof approach shoe combining sticky rock-climbing edging control with ankle support on steep talus and ridges.',
    imageUrl: '/src/assets/images/gear_vertex_approach_shoe_1796044339126.jpg',
  },
];

export function filterEquipmentCatalog(criteria: EquipmentFilterCriteria): GearItem[] {
  const category = criteria.category?.trim().toLowerCase() ?? '';
  const condition = criteria.condition?.trim().toLowerCase() ?? '';
  const maxPriceUsd = criteria.maxPriceUsd;

  const matches = ARCTERYX_CATALOG.filter((item) => {
    if (category && !item.category.toLowerCase().includes(category)) {
      return false;
    }
    if (typeof maxPriceUsd === 'number' && item.priceUsd > maxPriceUsd) {
      return false;
    }
    if (condition) {
      const haystack = [
        ...item.conditions,
        ...item.activities,
        item.waterproofRating,
        item.fabricSpec,
        item.summary,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(condition)) {
        return false;
      }
    }
    return true;
  });

  return matches.length > 0 ? matches : ARCTERYX_CATALOG;
}

export function extractCitedSkus(text: string, fallbackSkus: string[]): string[] {
  const cited = ARCTERYX_CATALOG.map((item) => item.sku).filter((sku) => text.includes(sku));
  return cited.length > 0 ? cited : fallbackSkus.slice(0, 4);
}
