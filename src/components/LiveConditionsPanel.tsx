import React, { useState } from 'react';
import {
  AlertTriangle,
  CloudRain,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  Wind,
} from 'lucide-react';
import {
  SUPPORTED_CURRENCIES,
  type FxRateResult,
  type SupportedCurrency,
  type WeatherResult,
} from '../shared/catalog';
import { formatShortDate } from '../utils/formatters';

interface LiveConditionsPanelProps {
  weather: WeatherResult | null;
  weatherLoading: boolean;
  weatherError: string | null;
  onSearchLocation: (location: string) => void;
  currency: SupportedCurrency;
  fxData: FxRateResult | null;
  fxLoading: boolean;
  onCurrencyChange: (currency: SupportedCurrency) => void;
}

const PRESET_TRAILHEADS = [
  'Chamonix',
  'Zermatt',
  'Banff',
  'Port Angeles',
  'Puerto Natales',
  'Niseko',
];

export function LiveConditionsPanel({
  weather,
  weatherLoading,
  weatherError,
  onSearchLocation,
  currency,
  fxData,
  fxLoading,
  onCurrencyChange,
}: LiveConditionsPanelProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearchLocation(query.trim());
    }
  };

  const advisory = weather?.advisory;
  const isStorm = advisory?.severity === 'Alpine Storm';
  const isActive = advisory?.severity === 'Active Weather';

  return (
    <div className="bg-white border border-[#E4E4E0] rounded-xl p-6 flex flex-col justify-between space-y-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#14181C] tracking-tight">
              Live Trailhead Telemetry
            </h2>
            <p className="text-xs text-[#5B626A] mt-0.5">
              Open-Meteo Elevation &amp; 5-Day Forecast
            </p>
          </div>
          <span className="text-xs font-mono text-[#5B626A] tabular-nums">
            {weather ? `${weather.elevationMeters} m` : '—'}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label htmlFor="location-search" className="sr-only">
            Search trailhead or mountain city
          </label>
          <div className="relative flex-1 min-w-0">
            <Search className="w-3.5 h-3.5 text-[#727982] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="location-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="City or trailhead (e.g. Chamonix)"
              className="w-full pl-8 pr-3 py-2 text-sm bg-[#F7F7F5] border border-[#DFDFD9] rounded-lg text-[#14181C] placeholder:text-[#727982] focus:outline-none focus:border-[#1E40AF] focus:bg-white transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={weatherLoading || !query.trim()}
            className="px-3.5 py-2 text-xs font-medium bg-[#14181C] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Check
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_TRAILHEADS.map((place) => {
            const isSelected =
              weather?.locationName.toLowerCase() === place.toLowerCase();
            return (
              <button
                key={place}
                type="button"
                onClick={() => onSearchLocation(place)}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#14181C] text-white font-medium'
                    : 'bg-[#F3F3EF] text-[#434950] hover:text-[#14181C] hover:bg-[#E8E8E2]'
                }`}
              >
                {place}
              </button>
            );
          })}
        </div>

        {weatherLoading && (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#5B626A]">
            <Loader2 className="w-4 h-4 animate-spin text-[#1E40AF]" />
            <span>Fetching live coordinates and forecast...</span>
          </div>
        )}

        {!weatherLoading && weatherError && (
          <div
            role="alert"
            className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3.5"
          >
            {weatherError}
          </div>
        )}

        {!weatherLoading && !weatherError && weather && (
          <div className="space-y-4">
            <div className="bg-[#FAFAF8] border border-[#EAEAE4] rounded-lg p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-[#5B626A]">
                    <MapPin className="w-3.5 h-3.5 text-[#1E40AF] shrink-0" />
                    <span className="truncate">
                      {weather.locationName}
                      {weather.adminRegion ? `, ${weather.adminRegion}` : ''}
                      {weather.country ? ` · ${weather.country}` : ''}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-semibold text-[#14181C] tabular-nums">
                      {weather.current.tempC}°C
                    </span>
                    <span className="text-xs text-[#5B626A] font-mono tabular-nums">
                      Feels {weather.current.apparentTempC}°C
                    </span>
                  </div>
                  <div className="text-xs font-medium text-[#2A3036] mt-1">
                    {weather.current.conditionLabel}
                  </div>
                </div>

                <div className="text-right font-mono text-xs text-[#434950] space-y-1 tabular-nums shrink-0">
                  <div className="flex items-center justify-end gap-1">
                    <Wind className="w-3.5 h-3.5 text-[#5B626A]" />
                    <span>{weather.current.windSpeedKmh} km/h</span>
                  </div>
                  <div>Gusts {weather.current.windGustsKmh} km/h</div>
                  <div className="flex items-center justify-end gap-1">
                    <CloudRain className="w-3.5 h-3.5 text-[#5B626A]" />
                    <span>{weather.current.precipitationMm} mm</span>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`rounded-lg p-3.5 border ${
                isStorm
                  ? 'bg-[#FFF7ED] border-[#FED7AA] text-[#9A3412]'
                  : isActive
                    ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
                    : 'bg-[#F4F6F4] border-[#D8E0D8] text-[#1F3A28]'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                {isStorm ? (
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>
                  {weather.advisory.severity} · {weather.advisory.headline}
                </span>
              </div>
              <p className="text-xs mt-1 leading-relaxed opacity-90">
                {weather.advisory.layeringNote}
              </p>
            </div>

            <div className="divide-y divide-[#EFEFE9] border border-[#E4E4E0] rounded-lg overflow-hidden">
              {weather.daily.map((day) => (
                <div
                  key={day.date}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs bg-white"
                >
                  <span className="font-mono text-[#14181C] w-14 shrink-0 tabular-nums">
                    {formatShortDate(day.date)}
                  </span>
                  <span className="text-[#434950] truncate flex-1">{day.conditionLabel}</span>
                  <span className="font-mono text-[#5B626A] w-12 text-right tabular-nums shrink-0">
                    {day.precipProbMax}%
                  </span>
                  <span className="font-mono font-medium text-[#14181C] w-20 text-right tabular-nums shrink-0">
                    {Math.round(day.tempMinC)}° / {Math.round(day.tempMaxC)}°
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-[#E4E4E0] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#14181C]">
            Live Catalog Currency
          </span>
          <span className="text-[11px] font-mono text-[#5B626A] tabular-nums">
            {fxLoading
              ? 'Updating ECB rate...'
              : fxData
                ? `1 USD = ${fxData.rate.toFixed(4)} ${fxData.target} (${fxData.date})`
                : '1 USD = 1.0000 USD'}
          </span>
        </div>

        <div className="grid grid-cols-6 gap-1 bg-[#F3F3EF] p-1 rounded-lg">
          {SUPPORTED_CURRENCIES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onCurrencyChange(code)}
              className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                currency === code
                  ? 'bg-white text-[#14181C] shadow-xs'
                  : 'text-[#5B626A] hover:text-[#14181C]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
