import type {
  DestinationBrief,
  FxRateResult,
  WeatherForecastDay,
  WeatherResult,
} from '../shared/catalog.ts';

function mapWmoCodeToLabel(code: number): string {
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

function buildLayeringAdvisory(
  minTempC: number,
  maxPrecipProb: number,
  maxWindKmh: number
): WeatherResult['advisory'] {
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

  // If a compound name like "Chamonix, France" fails strict match, retry with primary city token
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
    advisory: buildLayeringAdvisory(minForecastTemp, maxPrecipProb, maxWind),
    source: 'Open-Meteo Live Forecast API',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchDestinationBrief(topic: string): Promise<DestinationBrief> {
  const cleanTopic = topic.trim();
  if (!cleanTopic) {
    throw new Error('Destination topic is required.');
  }

  const headers = {
    Accept: 'application/json',
    'User-Agent': 'ArcteryxFieldDesk/1.0 (https://arcteryx-field-desk.example)',
  };

  // Search Wikipedia first to get the canonical page title
  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    cleanTopic
  )}&srlimit=1&format=json`;

  const searchRes = await fetch(searchUrl, {
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!searchRes.ok) {
    throw new Error(`Wikipedia search error (${searchRes.status})`);
  }

  const searchJson = (await searchRes.json()) as {
    query?: { search?: Array<{ title: string }> };
  };

  const resolvedTitle = searchJson.query?.search?.[0]?.title ?? cleanTopic;
  const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    resolvedTitle.replace(/ /g, '_')
  )}`;

  const summaryRes = await fetch(summaryUrl, {
    headers,
    signal: AbortSignal.timeout(8000),
  });

  if (!summaryRes.ok) {
    throw new Error(`Wikipedia summary not found for "${cleanTopic}".`);
  }

  const summaryJson = (await summaryRes.json()) as {
    title: string;
    description?: string;
    extract?: string;
    content_urls?: { desktop?: { page?: string } };
    coordinates?: { lat: number; lon: number };
  };

  return {
    title: summaryJson.title,
    description: summaryJson.description ?? 'Geographic destination',
    extract: summaryJson.extract ?? 'No summary available.',
    pageUrl:
      summaryJson.content_urls?.desktop?.page ??
      `https://en.wikipedia.org/wiki/${encodeURIComponent(summaryJson.title)}`,
    coordinates: summaryJson.coordinates,
    source: 'Wikipedia REST API',
  };
}

export async function fetchLiveFxRate(
  fromCurrency: string,
  toCurrency: string
): Promise<FxRateResult> {
  const base = fromCurrency.trim().toUpperCase();
  const target = toCurrency.trim().toUpperCase();

  if (base === target) {
    return {
      base,
      target,
      rate: 1,
      date: new Date().toISOString().slice(0, 10),
      source: 'Frankfurter ECB Exchange API',
    };
  }

  const url = `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(
    base
  )}&symbols=${encodeURIComponent(target)}`;

  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    throw new Error(`Frankfurter FX API error (${res.status}) for ${base}->${target}`);
  }

  const json = (await res.json()) as {
    base: string;
    date: string;
    rates: Record<string, number>;
  };

  const rate = json.rates?.[target];
  if (typeof rate !== 'number') {
    throw new Error(`Unsupported currency conversion ${base} -> ${target}`);
  }

  return {
    base: json.base,
    target,
    rate,
    date: json.date,
    source: 'Frankfurter ECB Exchange API',
  };
}
