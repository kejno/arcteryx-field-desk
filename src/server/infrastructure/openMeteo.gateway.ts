import {
  evaluateLayeringAdvisory,
  mapWmoCodeToLabel,
  type WeatherForecastDay,
  type WeatherResult,
} from '../../domain/index.ts';

export async function fetchLiveAlpineWeather(
  locationQuery: string,
  days = 5
): Promise<WeatherResult> {
  const cleanLocation = locationQuery.trim();
  if (!cleanLocation) {
    throw new Error('Location name is required for weather lookup.');
  }
  const safeDays = Math.min(Math.max(Math.round(days), 1), 7);

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    cleanLocation
  )}&count=1&language=en&format=json`;

  const geoRes = await fetch(geoUrl, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  if (!geoRes.ok) {
    throw new Error(`Open-Meteo geocoding error (${geoRes.status})`);
  }

  const geoJson = (await geoRes.json()) as {
    results?: Array<{
      name: string;
      country?: string;
      admin1?: string;
      latitude: number;
      longitude: number;
      elevation?: number;
      timezone?: string;
    }>;
  };

  let place = geoJson.results?.[0];

  if (!place && cleanLocation.includes(',')) {
    const primaryToken = cleanLocation.split(',')[0].trim();
    const retryUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      primaryToken
    )}&count=1&language=en&format=json`;
    const retryRes = await fetch(retryUrl, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (retryRes.ok) {
      const retryJson = (await retryRes.json()) as typeof geoJson;
      place = retryJson.results?.[0];
    }
  }

  if (!place) {
    throw new Error(`Could not geocode destination "${cleanLocation}" via Open-Meteo.`);
  }

  const forecastUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    `&current=temperature_2m,apparent_temperature,precipitation,wind_speed_10m,wind_gusts_10m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max` +
    `&timezone=auto&forecast_days=${safeDays}`;

  const forecastRes = await fetch(forecastUrl, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  if (!forecastRes.ok) {
    throw new Error(`Open-Meteo forecast error (${forecastRes.status})`);
  }

  const data = (await forecastRes.json()) as {
    elevation?: number;
    timezone?: string;
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      precipitation: number;
      wind_speed_10m: number;
      wind_gusts_10m: number;
      weather_code: number;
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      precipitation_probability_max: number[];
      wind_speed_10m_max: number[];
      uv_index_max: number[];
    };
  };

  const daily: WeatherForecastDay[] = data.daily.time.map((date, idx) => ({
    date,
    weatherCode: data.daily.weather_code[idx] ?? 0,
    conditionLabel: mapWmoCodeToLabel(data.daily.weather_code[idx] ?? 0),
    tempMaxC: Math.round((data.daily.temperature_2m_max[idx] ?? 0) * 10) / 10,
    tempMinC: Math.round((data.daily.temperature_2m_min[idx] ?? 0) * 10) / 10,
    precipProbMax: Math.round(data.daily.precipitation_probability_max[idx] ?? 0),
    windMaxKmh: Math.round(data.daily.wind_speed_10m_max[idx] ?? 0),
    uvMax: Math.round((data.daily.uv_index_max[idx] ?? 0) * 10) / 10,
  }));

  const minForecastTemp = Math.min(...daily.map((d) => d.tempMinC));
  const maxPrecipProb = Math.max(...daily.map((d) => d.precipProbMax));
  const maxWind = Math.max(...daily.map((d) => d.windMaxKmh));

  return {
    locationName: place.name,
    country: place.country ?? '',
    adminRegion: place.admin1 ?? '',
    latitude: place.latitude,
    longitude: place.longitude,
    elevationMeters: Math.round(data.elevation ?? place.elevation ?? 0),
    timezone: data.timezone ?? place.timezone ?? 'UTC',
    current: {
      tempC: Math.round(data.current.temperature_2m * 10) / 10,
      apparentTempC: Math.round(data.current.apparent_temperature * 10) / 10,
      precipitationMm: data.current.precipitation,
      windSpeedKmh: Math.round(data.current.wind_speed_10m),
      windGustsKmh: Math.round(data.current.wind_gusts_10m),
      weatherCode: data.current.weather_code,
      conditionLabel: mapWmoCodeToLabel(data.current.weather_code),
    },
    daily,
    advisory: evaluateLayeringAdvisory(minForecastTemp, maxPrecipProb, maxWind),
    source: 'Open-Meteo Live Forecast API',
    fetchedAt: new Date().toISOString(),
  };
}
