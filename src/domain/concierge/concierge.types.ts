import type { DestinationBrief, FxRateResult, WeatherResult } from '../weather/weather.types.ts';

export interface ChatTurnInput {
  role: 'user' | 'assistant';
  content: string;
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
