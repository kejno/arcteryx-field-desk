import type { LayeringAdvisory } from './weather.types.ts';

export function mapWmoCodeToLabel(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1 || code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Freezing Fog / Mist';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain / Wet Precip';
  if (code >= 71 && code <= 77) return 'Snowfall';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code >= 95) return 'Thunderstorm';
  return 'Variable Alpine Conditions';
}

export function evaluateLayeringAdvisory(
  minTempC: number,
  maxPrecipProb: number,
  maxWindKmh: number
): LayeringAdvisory {
  if (maxPrecipProb >= 60 || maxWindKmh >= 45 || minTempC <= -5) {
    return {
      severity: 'Alpine Storm',
      headline: 'Full 3-Layer Storm Protection Recommended',
      layeringNote:
        'Forecast shows high precipitation probability, strong ridgeline wind, or sub-freezing temperatures. Pack a 3L GORE-TEX shell and synthetic/down thermal insulation.',
    };
  }
  if (maxPrecipProb >= 30 || maxWindKmh >= 25 || minTempC <= 6) {
    return {
      severity: 'Active Weather',
      headline: 'Weather-Ready Modular Layering',
      layeringNote:
        'Variable mountain conditions expected. Pair a breathable wicking base layer with synthetic insulation and carry a packable waterproof hardshell.',
    };
  }
  return {
    severity: 'Mild',
    headline: 'Lightweight Breathable Kit + Emergency Shell',
    layeringNote:
      'Mild, settled forecast. Prioritize UPF base layers, stretch softshell pants, and keep a lightweight rain shell stowed for afternoon squalls.',
  };
}
