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

export interface EquipmentFilterCriteria {
  category?: string;
  condition?: string;
  maxPriceUsd?: number;
}
