export type GearCategory =
  | 'Hardshells'
  | 'Insulation'
  | 'Midlayers'
  | 'Packs'
  | 'Alpine & Trail';

export interface GearItem {
  sku: string;
  name: string;
  category: GearCategory;
  layerRole: string;
  priceUsd: number;
  weightGrams: number;
  waterproofRating: string;
  tempRangeC: [number, number];
  windRating: string;
  activities: string[];
  conditions: string[];
  fabricSpec: string;
  summary: string;
  imageUrl: string | null;
}

export interface WeatherForecastDay {
  date: string;
  weatherCode: number;
  conditionLabel: string;
  tempMaxC: number;
  tempMinC: number;
  precipProbMax: number;
  windMaxKmh: number;
  uvMax: number;
}

export interface WeatherResult {
  locationName: string;
  country: string;
  adminRegion: string;
  latitude: number;
  longitude: number;
  elevationMeters: number;
  timezone: string;
  current: {
    tempC: number;
    apparentTempC: number;
    precipitationMm: number;
    windSpeedKmh: number;
    windGustsKmh: number;
    weatherCode: number;
    conditionLabel: string;
  };
  daily: WeatherForecastDay[];
  advisory: {
    severity: 'Mild' | 'Active Weather' | 'Alpine Storm';
    headline: string;
    layeringNote: string;
  };
  source: string;
  fetchedAt: string;
}

export interface DestinationBrief {
  title: string;
  description: string;
  extract: string;
  pageUrl: string;
  coordinates?: {
    lat: number;
    lon: number;
  };
  source: string;
}

export interface FxRateResult {
  base: string;
  target: string;
  rate: number;
  date: string;
  source: string;
}

export interface ToolTraceItem {
  tool: string;
  source: string;
  summary: string;
  status: 'ok' | 'error';
}

export interface AgentChatResponse {
  reply: string;
  toolCalls: ToolTraceItem[];
  recommendedSkus: string[];
  weatherSnapshot: WeatherResult | null;
  destinationBrief: DestinationBrief | null;
  fxApplied: FxRateResult | null;
}

export const SUPPORTED_CURRENCIES = ['USD', 'CAD', 'EUR', 'GBP', 'CHF', 'JPY'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  USD: '$',
  CAD: 'CA$',
  EUR: '€',
  GBP: '£',
  CHF: 'CHF ',
  JPY: '¥',
};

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
    imageUrl: null,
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
    imageUrl: null,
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
    imageUrl: null,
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
    imageUrl: null,
  },
];
