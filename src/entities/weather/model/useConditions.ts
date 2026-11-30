import { useCallback, useEffect, useState } from 'react';
import type {
  FxRateResult,
  SupportedCurrency,
  WeatherResult,
} from '../../../domain/weather/weather.types';
import { fetchJson } from '../../../shared';

export function useConditions(initialLocation = 'Chamonix') {
  const [activeLocation, setActiveLocation] = useState<string>(initialLocation);
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [weatherLoading, setWeatherLoading] = useState<boolean>(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [currency, setCurrency] = useState<SupportedCurrency>('USD');
  const [fxData, setFxData] = useState<FxRateResult | null>({
    base: 'USD',
    target: 'USD',
    rate: 1,
    date: new Date().toISOString().slice(0, 10),
    source: 'Frankfurter ECB Exchange API',
  });
  const [fxLoading, setFxLoading] = useState<boolean>(false);

  const fetchConditions = useCallback(async (locationQuery: string) => {
    setWeatherLoading(true);
    setWeatherError(null);
    setActiveLocation(locationQuery);
    try {
      const data = await fetchJson<WeatherResult>(
        `/conditions?location=${encodeURIComponent(locationQuery)}&days=5`
      );
      setWeather(data);
      setActiveLocation(data.locationName);
    } catch (err) {
      setWeatherError(
        err instanceof Error ? err.message : 'Could not load live trailhead conditions.'
      );
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  const applyDiscoveredWeather = useCallback((nextWeather: WeatherResult) => {
    setWeather(nextWeather);
    setWeatherError(null);
    setActiveLocation(nextWeather.locationName);
  }, []);

  const changeCurrency = useCallback(async (nextCurrency: SupportedCurrency) => {
    setCurrency(nextCurrency);
    if (nextCurrency === 'USD') {
      setFxData({
        base: 'USD',
        target: 'USD',
        rate: 1,
        date: new Date().toISOString().slice(0, 10),
        source: 'Frankfurter ECB Exchange API',
      });
      return;
    }

    setFxLoading(true);
    try {
      const data = await fetchJson<FxRateResult>(
        `/fx?target=${encodeURIComponent(nextCurrency)}`
      );
      setFxData(data);
    } catch {
      setFxData(null);
    } finally {
      setFxLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchConditions(initialLocation);
  }, [fetchConditions, initialLocation]);

  const effectiveFxRate = fxData?.target === currency ? fxData.rate : 1;

  return {
    activeLocation,
    weather,
    weatherLoading,
    weatherError,
    currency,
    fxData,
    fxLoading,
    effectiveFxRate,
    fetchConditions,
    applyDiscoveredWeather,
    changeCurrency,
  };
}
