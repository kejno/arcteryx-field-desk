import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type Content,
  type FunctionDeclaration,
  type Part,
} from '@google/genai';
import {
  extractCitedSkus,
  filterEquipmentCatalog,
  type AgentChatResponse,
  type ChatTurnInput,
  type DestinationBrief,
  type FxRateResult,
  type ToolTraceItem,
  type WeatherResult,
} from '../../domain/index.ts';
import { fetchLiveFxRate } from '../infrastructure/frankfurter.gateway.ts';
import { fetchLiveAlpineWeather } from '../infrastructure/openMeteo.gateway.ts';
import { fetchDestinationBrief } from '../infrastructure/wikipedia.gateway.ts';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'get_alpine_weather',
    description:
      'Fetch real-time elevation, current weather, and 1-to-7 day forecast (min/max temperature, precipitation probability, wind speed, gusts, UV) for any city, trailhead, or mountain region using the Open-Meteo API.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        location: {
          type: Type.STRING,
          description:
            'City, town, mountain region, or trailhead name (e.g., "Chamonix", "Puerto Natales", "Banff", "Zermatt", "Port Angeles").',
        },
        days: {
          type: Type.NUMBER,
          description: 'Number of forecast days between 1 and 7 (default 5).',
        },
      },
      required: ['location'],
    },
  },
  {
    name: 'get_destination_brief',
    description:
      'Look up verified terrain, elevation, and geographic context for a mountain park, trail, or expedition region using the Wikipedia REST API.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description:
            'Destination, park, or route name (e.g., "Tour du Mont Blanc", "Torres del Paine National Park", "Olympic National Park").',
        },
      },
      required: ['topic'],
    },
  },
  {
    name: 'search_equipment_catalog',
    description:
      "Search the Arc'teryx Field Desk equipment catalog by weather conditions, category, activity, or maximum budget in USD. Returns matching SKUs, weights in grams, waterproof ratings, and pricing.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description:
            'Optional category filter: Hardshells, Insulation, Midlayers, Packs, or Alpine & Trail.',
        },
        condition: {
          type: Type.STRING,
          description:
            'Optional weather or terrain keyword such as rain, wind, cold, freezing, snow, damp, warm, rock, or layering.',
        },
        maxPriceUsd: {
          type: Type.NUMBER,
          description: 'Optional maximum price in USD for individual items.',
        },
      },
    },
  },
  {
    name: 'convert_currency',
    description:
      'Convert an amount from one currency to another using live European Central Bank exchange rates from the Frankfurter API.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        amount: {
          type: Type.NUMBER,
          description: 'Monetary amount to convert.',
        },
        fromCurrency: {
          type: Type.STRING,
          description: 'Three-letter ISO source currency code (e.g., "USD").',
        },
        toCurrency: {
          type: Type.STRING,
          description:
            'Three-letter ISO target currency code (e.g., "EUR", "CAD", "GBP", "CHF", "JPY").',
        },
      },
      required: ['amount', 'fromCurrency', 'toCurrency'],
    },
  },
];

const PUBLIC_SITE_URL = (
  process.env.PUBLIC_SITE_URL || 'https://kejno.github.io/arcteryx-field-desk'
).replace(/\/+$/, '');

const IMAGE_BASE_URL = (process.env.IMAGE_BASE_URL || `${PUBLIC_SITE_URL}/src/assets/images`).replace(
  /\/+$/,
  ''
);

const SYSTEM_INSTRUCTION = `You are the Arc'teryx Field Desk Specialist — an experienced alpine guide and technical equipment advisor for Arc'teryx Equipment (North Vancouver, BC).

Your job:
1. Whenever a user mentions a mountain destination, trail, park, or trip, ALWAYS call \`get_alpine_weather\` first to ground your recommendation in real live forecast data, and call \`get_destination_brief\` when regional/terrain context helps.
2. Always call \`search_equipment_catalog\` to verify exact SKUs, weights (g), fabric specs, \`imageUrl\`, \`productUrl\`, and USD prices before recommending products. Never invent SKUs, URLs, or prices outside the catalog.
3. If the user asks for pricing in a non-USD currency (or when their active currency is non-USD), call \`convert_currency\` to fetch the live exchange rate from Frankfurter ECB API.
4. Structure your final reply cleanly in Markdown:
   - Start with a concise Conditions & Terrain Summary citing the real forecast numbers (temperature range, precipitation probability, wind speed, elevation).
   - Provide a 3-layer or trip-specific Arc'teryx Equipment Kit linking each item directly to its \`productUrl\` in Markdown, e.g. [Beta SL GORE-TEX Jacket](https://kejno.github.io/arcteryx-field-desk/?sku=ARC-BETA-SL#equipment), citing exact SKUs in brackets like \`[ARC-BETA-SL]\`, weights, and why each item fits the forecast.
   - End with a brief Pack Weight & Budget Total (in the requested currency if converted) and one practical field safety tip.
5. Keep tone crisp, knowledgeable, direct, and concise — no marketing hype, no emojis.`;

interface ToolExecutionContext {
  activeLocation?: string;
  currency?: string;
  toolCalls: ToolTraceItem[];
  recommendedSkuSet: Set<string>;
  weatherSnapshot: WeatherResult | null;
  destinationBrief: DestinationBrief | null;
  fxApplied: FxRateResult | null;
}

async function executeAgentTool(
  toolName: string,
  args: Record<string, unknown>,
  ctx: ToolExecutionContext
): Promise<Record<string, unknown>> {
  try {
    if (toolName === 'get_alpine_weather') {
      const location = String(args.location ?? ctx.activeLocation ?? 'Chamonix');
      const days = typeof args.days === 'number' ? args.days : 5;
      const weather = await fetchLiveAlpineWeather(location, days);
      ctx.weatherSnapshot = weather;
      ctx.toolCalls.push({
        tool: 'get_alpine_weather',
        source: 'Open-Meteo API',
        summary: `${weather.locationName}${weather.country ? `, ${weather.country}` : ''} · ${weather.current.tempC}°C (${weather.elevationMeters}m)`,
        status: 'ok',
      });
      return { weather };
    }

    if (toolName === 'get_destination_brief') {
      const topic = String(args.topic ?? '');
      const brief = await fetchDestinationBrief(topic);
      ctx.destinationBrief = brief;
      ctx.toolCalls.push({
        tool: 'get_destination_brief',
        source: 'Wikipedia REST API',
        summary: brief.title,
        status: 'ok',
      });
      return { brief };
    }

    if (toolName === 'search_equipment_catalog') {
      const items = filterEquipmentCatalog({
        category: typeof args.category === 'string' ? args.category : undefined,
        condition: typeof args.condition === 'string' ? args.condition : undefined,
        maxPriceUsd: typeof args.maxPriceUsd === 'number' ? args.maxPriceUsd : undefined,
      }).map((item) => {
        const fileName = item.imageUrl ? item.imageUrl.split('/').pop() : '';
        return {
          ...item,
          imageUrl: fileName ? `${IMAGE_BASE_URL}/${fileName}` : item.imageUrl,
          productUrl: `${PUBLIC_SITE_URL}/?sku=${encodeURIComponent(item.sku)}#equipment`,
        };
      });
      items.forEach((item) => ctx.recommendedSkuSet.add(item.sku));
      ctx.toolCalls.push({
        tool: 'search_equipment_catalog',
        source: "Arc'teryx Equipment Catalog",
        summary: `${items.length} technical items matched`,
        status: 'ok',
      });
      return { items };
    }

    if (toolName === 'convert_currency') {
      const amount = typeof args.amount === 'number' ? args.amount : 100;
      const fromCurrency = String(args.fromCurrency ?? 'USD');
      const toCurrency = String(args.toCurrency ?? ctx.currency ?? 'USD');
      const fx = await fetchLiveFxRate(fromCurrency, toCurrency);
      ctx.fxApplied = fx;
      const convertedAmount = Math.round(amount * fx.rate * 100) / 100;
      ctx.toolCalls.push({
        tool: 'convert_currency',
        source: 'Frankfurter ECB API',
        summary: `1 ${fx.base} = ${fx.rate.toFixed(4)} ${fx.target}`,
        status: 'ok',
      });
      return {
        base: fx.base,
        target: fx.target,
        rate: fx.rate,
        date: fx.date,
        originalAmount: amount,
        convertedAmount,
      };
    }

    return { error: `Unknown tool: ${toolName}` };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'External API call failed';
    ctx.toolCalls.push({
      tool: toolName || 'tool',
      source: 'External API',
      summary: message,
      status: 'error',
    });
    return { error: message };
  }
}

export async function executeConciergeChat(params: {
  messages: ChatTurnInput[];
  activeLocation?: string;
  currency?: string;
}): Promise<AgentChatResponse> {
  const ai = createGeminiClient();

  const ctx: ToolExecutionContext = {
    activeLocation: params.activeLocation,
    currency: params.currency,
    toolCalls: [],
    recommendedSkuSet: new Set<string>(),
    weatherSnapshot: null,
    destinationBrief: null,
    fxApplied: null,
  };

  const recentMessages = params.messages.slice(-10);
  const contextBanner = [
    params.activeLocation ? `Active conditions panel location: ${params.activeLocation}` : '',
    params.currency ? `User preferred display currency: ${params.currency}` : '',
  ]
    .filter(Boolean)
    .join(' | ');

  const contents: Content[] = recentMessages.map((m, idx) => {
    const isLastUser = idx === recentMessages.length - 1 && m.role === 'user';
    const text =
      isLastUser && contextBanner ? `${m.content}\n\n[Context: ${contextBanner}]` : m.content;
    return {
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text }],
    };
  });

  const tools = [{ functionDeclarations: TOOL_DECLARATIONS }];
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

    const functionResponseParts: Part[] = await Promise.all(
      calls.map(async (call) => {
        const args = (call.args ?? {}) as Record<string, unknown>;
        const output = await executeAgentTool(call.name ?? 'tool', args, ctx);
        return {
          functionResponse: {
            id: call.id,
            name: call.name ?? 'tool',
            response: output,
          },
        };
      })
    );

    contents.push({
      role: 'user',
      parts: functionResponseParts,
    });
  }

  return {
    reply:
      finalText ||
      'I gathered the live destination conditions, though I could not synthesize a final response. Please try rephrasing your trip details.',
    toolCalls: ctx.toolCalls,
    recommendedSkus: extractCitedSkus(finalText, Array.from(ctx.recommendedSkuSet)),
    weatherSnapshot: ctx.weatherSnapshot,
    destinationBrief: ctx.destinationBrief,
    fxApplied: ctx.fxApplied,
  };
}
