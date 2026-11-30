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

export interface LayeringAdvisory {
  severity: 'Mild' | 'Active Weather' | 'Alpine Storm';
  headline: string;
  layeringNote: string;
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
  advisory: LayeringAdvisory;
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

export interface FxRateResult {
  base: string;
  target: string;
  rate: number;
  date: string;
  source: string;
}
