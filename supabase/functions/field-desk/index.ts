// Supabase Edge Function: field-desk
// Deploy with:
//   supabase functions deploy field-desk --no-verify-jwt
// Set secrets in Supabase:
//   supabase secrets set GEMINI_API_KEY=your_key ALLOWED_ORIGIN=https://<user>.github.io

import { GoogleGenAI, ThinkingLevel, Type } from 'npm:@google/genai@1.34.0';

interface GearItem {
  sku: string;
  name: string;
  category: string;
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
  imageFile: string;
}

const PUBLIC_SITE_URL = (
  Deno.env.get('PUBLIC_SITE_URL') || 'https://kejno.github.io/arcteryx-field-desk'
).replace(/\/+$/, '');

const IMAGE_BASE_URL = (
  Deno.env.get('IMAGE_BASE_URL') || `${PUBLIC_SITE_URL}/src/assets/images`
).replace(/\/+$/, '');

function enrichCatalogItem(item: GearItem) {
  return {
    sku: item.sku,
    name: item.name,
    category: item.category,
    layerRole: item.layerRole,
    priceUsd: item.priceUsd,
    weightGrams: item.weightGrams,
    waterproofRating: item.waterproofRating,
    tempRangeC: item.tempRangeC,
    windRating: item.windRating,
    activities: item.activities,
    conditions: item.conditions,
    fabricSpec: item.fabricSpec,
    summary: item.summary,
    imageUrl: `${IMAGE_BASE_URL}/${item.imageFile}`,
    productUrl: `${PUBLIC_SITE_URL}/?sku=${encodeURIComponent(item.sku)}#equipment`,
  };
}

const ARCTERYX_CATALOG: GearItem[] = [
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
    imageFile: 'gear_torrentshell_jacket_1796032630706.jpg',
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
    imageFile: 'gear_alpha_sv_jacket_1796044168609.jpg',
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
    imageFile: 'gear_beta_ar_jacket_1796044495180.jpg',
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
    imageFile: 'gear_norvan_shell_jacket_1796044495781.jpg',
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
    imageFile: 'gear_nano_puff_1796032631033.jpg',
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
    imageFile: 'gear_cerium_down_hoody_1796044165712.jpg',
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
    imageFile: 'gear_thorium_down_hoody_1796044337107.jpg',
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
    imageFile: 'gear_atom_vest_1796044337643.jpg',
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
    imageFile: 'gear_better_sweater_1796032631777.jpg',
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
    imageFile: 'gear_cormac_base_crew_1796044168065.jpg',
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
    imageFile: 'gear_proton_hoody_1796044496405.jpg',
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
    imageFile: 'gear_rho_zip_neck_1796044495847.jpg',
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
    imageFile: 'gear_black_hole_pack_1796032631751.jpg',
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
    imageFile: 'gear_mantis_26_pack_1796044168496.jpg',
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
    imageFile: 'gear_bora_65_pack_1796044338618.jpg',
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
    imageFile: 'gear_norvan_14_vest_1796044339534.jpg',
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
    imageFile: 'gear_gamma_alpine_pant_1796044166830.jpg',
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
    imageFile: 'gear_norvan_trail_shoe_1796044166737.jpg',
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
    imageFile: 'gear_beta_storm_pant_1796044338670.jpg',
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
    imageFile: 'gear_vertex_approach_shoe_1796044339126.jpg',
  },
];

const SUPPORTED_CURRENCIES = ['USD', 'CAD', 'EUR', 'GBP', 'CHF', 'JPY'];

const SYSTEM_INSTRUCTION = `You are the Arc'teryx Field Desk Specialist — an experienced alpine guide and technical equipment advisor for Arc'teryx Equipment (North Vancouver, BC).

Your job:
1. Whenever a user mentions a mountain destination, trail, park, or trip, ALWAYS call \`get_alpine_weather\` first to ground your recommendation in real live forecast data, and call \`get_destination_brief\` when regional/terrain context helps.
2. Always call \`search_equipment_catalog\` to verify exact SKUs, weights (g), fabric specs, \`imageUrl\`, \`productUrl\`, and USD prices before recommending products. Never invent SKUs, URLs, or prices outside the catalog.
3. If the user asks for pricing in a non-USD currency (or when their active currency is non-USD), call \`convert_currency\` to fetch the live exchange rate from Frankfurter ECB API.
4. Structure your final reply cleanly in Markdown:
   - Start with a concise Conditions & Terrain Summary citing the real forecast numbers (temperature range, precipitation probability, wind speed, elevation).
   - Provide a 3-layer or trip-specific Arc'teryx Equipment Kit linking each recommended item directly to its \`productUrl\` in Markdown (e.g. [Beta SL GORE-TEX Jacket](https://kejno.github.io/arcteryx-field-desk/?sku=ARC-BETA-SL#equipment)), citing exact SKUs in brackets like \`[ARC-BETA-SL]\`, weights, and why each item fits the forecast. You may also embed the product photo on its own line with \`![Product Name](imageUrl)\` when helpful.
   - End with a brief Pack Weight & Budget Total (in the requested currency if converted) and one practical field safety tip.
5. Keep tone crisp, knowledgeable, direct, and concise — no marketing hype, no emojis.`;

function corsHeaders(req: Request): Record<string, string> {
  const configuredOrigin = Deno.env.get('ALLOWED_ORIGIN')?.trim();
  const reqOrigin = req.headers.get('origin') || '*';
  const allowOrigin = configuredOrigin || reqOrigin || '*';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };
}

function jsonResponse(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(req),
    },
  });
}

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

function buildLayeringAdvisory(minTempC: number, maxPrecipProb: number, maxWindKmh: number) {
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

async function fetchLiveAlpineWeather(locationQuery: string, days = 5) {
  const cleanLocation = locationQuery.trim();
  if (!cleanLocation) throw new Error('Location name is required.');
  const safeDays = Math.min(Math.max(Math.round(days), 1), 7);

  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      cleanLocation
    )}&count=1&language=en&format=json`,
    { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }
  );
  if (!geoRes.ok) throw new Error(`Open-Meteo geocoding error (${geoRes.status})`);

  const geoJson = await geoRes.json();
  let place = geoJson.results?.[0];
  if (!place && cleanLocation.includes(',')) {
    const retryRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        cleanLocation.split(',')[0].trim()
      )}&count=1&language=en&format=json`,
      { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }
    );
    if (retryRes.ok) {
      const retryJson = await retryRes.json();
      place = retryJson.results?.[0];
    }
  }
  if (!place) throw new Error(`Could not geocode "${cleanLocation}" via Open-Meteo.`);

  const forecastRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,precipitation,wind_speed_10m,wind_gusts_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max&timezone=auto&forecast_days=${safeDays}`,
    { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }
  );
  if (!forecastRes.ok) throw new Error(`Open-Meteo forecast error (${forecastRes.status})`);

  const data = await forecastRes.json();
  const daily = (data.daily.time as string[]).map((date, idx) => ({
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

async function fetchDestinationBrief(topic: string) {
  const cleanTopic = topic.trim();
  if (!cleanTopic) throw new Error('Destination topic is required.');
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'ArcteryxFieldDesk/1.0 (https://arcteryx-field-desk.example)',
  };

  const searchRes = await fetch(
    `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      cleanTopic
    )}&srlimit=1&format=json`,
    { headers, signal: AbortSignal.timeout(8000) }
  );
  if (!searchRes.ok) throw new Error(`Wikipedia search error (${searchRes.status})`);
  const searchJson = await searchRes.json();
  const resolvedTitle = searchJson.query?.search?.[0]?.title ?? cleanTopic;

  const summaryRes = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      resolvedTitle.replace(/ /g, '_')
    )}`,
    { headers, signal: AbortSignal.timeout(8000) }
  );
  if (!summaryRes.ok) throw new Error(`Wikipedia summary not found for "${cleanTopic}".`);
  const summaryJson = await summaryRes.json();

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

async function fetchLiveFxRate(fromCurrency: string, toCurrency: string) {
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
  const res = await fetch(
    `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(base)}&symbols=${encodeURIComponent(
      target
    )}`,
    { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) throw new Error(`Frankfurter FX API error (${res.status})`);
  const json = await res.json();
  const rate = json.rates?.[target];
  if (typeof rate !== 'number') throw new Error(`Unsupported currency conversion ${base} -> ${target}`);
  return {
    base: json.base,
    target,
    rate,
    date: json.date,
    source: 'Frankfurter ECB Exchange API',
  };
}

function filterCatalog(args: Record<string, unknown>) {
  const category = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
  const condition = typeof args.condition === 'string' ? args.condition.trim().toLowerCase() : '';
  const maxPriceUsd = typeof args.maxPriceUsd === 'number' ? args.maxPriceUsd : undefined;

  const matches = ARCTERYX_CATALOG.filter((item) => {
    if (category && !item.category.toLowerCase().includes(category)) return false;
    if (typeof maxPriceUsd === 'number' && item.priceUsd > maxPriceUsd) return false;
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
      if (!haystack.includes(condition)) return false;
    }
    return true;
  });
  return matches.length > 0 ? matches : ARCTERYX_CATALOG;
}

async function handleAgentChat(body: {
  messages?: unknown;
  activeLocation?: unknown;
  currency?: unknown;
}) {
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    throw new Error('Messages array is required.');
  }

  const sanitizedMessages = body.messages
    .slice(-12)
    .filter(
      (m): m is { role: 'user' | 'assistant'; content: string } =>
        Boolean(
          m &&
            typeof m === 'object' &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0 &&
            m.content.trim().length <= 2000
        )
    )
    .map((m) => ({ role: m.role, content: m.content.trim() }));

  if (sanitizedMessages.length === 0) {
    throw new Error('At least one valid non-empty message is required.');
  }

  const activeLocation =
    typeof body.activeLocation === 'string' ? body.activeLocation.slice(0, 100) : undefined;
  const currency =
    typeof body.currency === 'string' &&
    SUPPORTED_CURRENCIES.includes(body.currency.toUpperCase())
      ? body.currency.toUpperCase()
      : 'USD';

  const geminiApiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
  if (!geminiApiKey) {
    throw new Error('GEMINI_API_KEY secret is not configured in Supabase Edge Function secrets.');
  }

  const ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const tools = [
    {
      functionDeclarations: [
        {
          name: 'get_alpine_weather',
          description:
            'Fetch real-time elevation, current weather, and 1-to-7 day forecast using Open-Meteo API.',
          parameters: {
            type: Type.OBJECT,
            properties: {
              location: { type: Type.STRING, description: 'City, town, or mountain trailhead.' },
              days: { type: Type.NUMBER, description: 'Forecast days (1-7, default 5).' },
            },
            required: ['location'],
          },
        },
        {
          name: 'get_destination_brief',
          description: 'Fetch verified mountain park and terrain context via Wikipedia REST API.',
          parameters: {
            type: Type.OBJECT,
            properties: {
              topic: { type: Type.STRING, description: 'Destination, park, or route name.' },
            },
            required: ['topic'],
          },
        },
        {
          name: 'search_equipment_catalog',
          description:
            "Search the Arc'teryx technical equipment catalog by category, weather condition, or max USD price.",
          parameters: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              condition: { type: Type.STRING },
              maxPriceUsd: { type: Type.NUMBER },
            },
          },
        },
        {
          name: 'convert_currency',
          description: 'Convert currency using live Frankfurter ECB rates.',
          parameters: {
            type: Type.OBJECT,
            properties: {
              amount: { type: Type.NUMBER },
              fromCurrency: { type: Type.STRING },
              toCurrency: { type: Type.STRING },
            },
            required: ['amount', 'fromCurrency', 'toCurrency'],
          },
        },
      ],
    },
  ];

  const contextBanner = [
    activeLocation ? `Active conditions panel location: ${activeLocation}` : '',
    currency ? `User preferred display currency: ${currency}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const contents = sanitizedMessages.map((m, idx) => {
    const isLastUser = idx === sanitizedMessages.length - 1 && m.role === 'user';
    const text =
      isLastUser && contextBanner ? `${m.content}\n\n[Context: ${contextBanner}]` : m.content;
    return {
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text }],
    };
  });

  const toolCalls: Array<{ tool: string; source: string; summary: string; status: 'ok' | 'error' }> = [];
  const recommendedSkuSet = new Set<string>();
  let weatherSnapshot: unknown = null;
  let destinationBrief: unknown = null;
  let fxApplied: unknown = null;
  let finalText = '';

  for (let round = 0; round < 5; round++) {
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
      },
    });

    const candidateContent = response.candidates?.[0]?.content;
    const calls = response.functionCalls;

    if (!calls || calls.length === 0) {
      finalText = (response.text ?? '').trim();
      break;
    }

    if (candidateContent) {
      contents.push(candidateContent);
    }

    const parts = await Promise.all(
      calls.map(async (call) => {
        const args = (call.args ?? {}) as Record<string, unknown>;
        try {
          if (call.name === 'get_alpine_weather') {
            const weather = await fetchLiveAlpineWeather(
              String(args.location ?? activeLocation ?? 'Chamonix'),
              typeof args.days === 'number' ? args.days : 5
            );
            weatherSnapshot = weather;
            toolCalls.push({
              tool: 'get_alpine_weather',
              source: 'Open-Meteo API',
              summary: `${weather.locationName}${weather.country ? `, ${weather.country}` : ''} · ${weather.current.tempC}°C (${weather.elevationMeters}m)`,
              status: 'ok',
            });
            return { functionResponse: { id: call.id, name: call.name, response: { weather } } };
          }
          if (call.name === 'get_destination_brief') {
            const brief = await fetchDestinationBrief(String(args.topic ?? ''));
            destinationBrief = brief;
            toolCalls.push({
              tool: 'get_destination_brief',
              source: 'Wikipedia REST API',
              summary: brief.title,
              status: 'ok',
            });
            return { functionResponse: { id: call.id, name: call.name, response: { brief } } };
          }
          if (call.name === 'search_equipment_catalog') {
            const items = filterCatalog(args).map(enrichCatalogItem);
            items.forEach((item) => recommendedSkuSet.add(item.sku));
            toolCalls.push({
              tool: 'search_equipment_catalog',
              source: "Arc'teryx Equipment Catalog",
              summary: `${items.length} technical items matched`,
              status: 'ok',
            });
            return { functionResponse: { id: call.id, name: call.name, response: { items } } };
          }
          if (call.name === 'convert_currency') {
            const amount = typeof args.amount === 'number' ? args.amount : 100;
            const fx = await fetchLiveFxRate(
              String(args.fromCurrency ?? 'USD'),
              String(args.toCurrency ?? currency)
            );
            fxApplied = fx;
            toolCalls.push({
              tool: 'convert_currency',
              source: 'Frankfurter ECB API',
              summary: `1 ${fx.base} = ${fx.rate.toFixed(4)} ${fx.target}`,
              status: 'ok',
            });
            return {
              functionResponse: {
                id: call.id,
                name: call.name,
                response: {
                  ...fx,
                  originalAmount: amount,
                  convertedAmount: Math.round(amount * fx.rate * 100) / 100,
                },
              },
            };
          }
          return {
            functionResponse: {
              id: call.id,
              name: call.name ?? 'tool',
              response: { error: `Unknown tool ${call.name}` },
            },
          };
        } catch (err) {
          const message = err instanceof Error ? err.message : 'External API error';
          toolCalls.push({
            tool: call.name ?? 'tool',
            source: 'External API',
            summary: message,
            status: 'error',
          });
          return {
            functionResponse: {
              id: call.id,
              name: call.name ?? 'tool',
              response: { error: message },
            },
          };
        }
      })
    );

    contents.push({ role: 'user', parts });
  }

  const citedSkus = ARCTERYX_CATALOG.map((item) => item.sku).filter((sku) =>
    finalText.includes(sku)
  );
  const recommendedSkus =
    citedSkus.length > 0 ? citedSkus : Array.from(recommendedSkuSet).slice(0, 4);

  return {
    reply:
      finalText ||
      'I gathered the live destination conditions, though I could not synthesize a final response.',
    toolCalls,
    recommendedSkus,
    weatherSnapshot,
    destinationBrief,
    fxApplied,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(req) });
  }

  const url = new URL(req.url);
  // Strip "/functions/v1/field-desk" or "/field-desk" prefix
  const route = url.pathname.replace(/^.*\/field-desk/, '') || '/';

  try {
    if (req.method === 'GET' && route === '/health') {
      return jsonResponse(req, { ok: true, runtime: 'supabase-edge', timestamp: new Date().toISOString() });
    }

    if (req.method === 'GET' && route === '/catalog') {
      const skuParam = (url.searchParams.get('sku') ?? '').trim().toUpperCase();
      const categoryParam = (url.searchParams.get('category') ?? '').trim().toLowerCase();
      const qParam = (url.searchParams.get('q') ?? '').trim().toLowerCase();

      const items = ARCTERYX_CATALOG.filter((item) => {
        if (skuParam && item.sku.toUpperCase() !== skuParam) return false;
        if (categoryParam && !item.category.toLowerCase().includes(categoryParam)) return false;
        if (qParam) {
          const haystack = [
            item.sku,
            item.name,
            item.category,
            item.layerRole,
            item.fabricSpec,
            item.summary,
            ...item.activities,
            ...item.conditions,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(qParam)) return false;
        }
        return true;
      }).map(enrichCatalogItem);

      return jsonResponse(req, { items });
    }

    if (req.method === 'GET' && route === '/conditions') {
      const location = (url.searchParams.get('location') ?? '').trim();
      const daysRaw = Number(url.searchParams.get('days') ?? '5');
      if (!location || location.length > 120) {
        return jsonResponse(req, { error: 'Please provide a valid location name (1-120 chars).' }, 400);
      }
      const weather = await fetchLiveAlpineWeather(location, Number.isFinite(daysRaw) ? daysRaw : 5);
      return jsonResponse(req, weather);
    }

    if (req.method === 'GET' && route === '/fx') {
      const target = (url.searchParams.get('target') ?? 'USD').trim().toUpperCase();
      if (!SUPPORTED_CURRENCIES.includes(target)) {
        return jsonResponse(req, { error: `Unsupported currency "${target}".` }, 400);
      }
      const rate = await fetchLiveFxRate('USD', target);
      return jsonResponse(req, rate);
    }

    if (req.method === 'POST' && route === '/agent/chat') {
      const body = await req.json();
      const result = await handleAgentChat(body);
      return jsonResponse(req, result);
    }

    return jsonResponse(req, { error: `Route not found: ${route}` }, 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse(req, { error: message }, 500);
  }
});
