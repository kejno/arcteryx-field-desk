import React, { useRef, useState } from 'react';
import { ArrowUpRight, Compass, Loader2, Plus, RotateCcw, Send } from 'lucide-react';
import type {
  AgentChatResponse,
  DestinationBrief,
  GearItem,
  SupportedCurrency,
  ToolTraceItem,
  WeatherResult,
} from '../shared/catalog';
import { formatPrice, formatWeight, isSafeHttpUrl } from '../utils/formatters';
import { apiUrl, getApiHeaders } from '../utils/api';
import { MarkdownProse } from './MarkdownProse';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolTraceItem[];
  recommendedSkus?: string[];
  weatherSnapshot?: WeatherResult | null;
  destinationBrief?: DestinationBrief | null;
}

interface FieldConciergeChatProps {
  catalog: GearItem[];
  currency: SupportedCurrency;
  fxRate: number;
  activeLocation: string;
  onWeatherDiscovered: (weather: WeatherResult) => void;
  onAddToKit: (sku: string) => void;
  onInspectItem: (item: GearItem) => void;
}

const EXPEDITION_PROMPTS = [
  {
    label: 'Chamonix 5-Day Alpine Ridge',
    prompt:
      'I am trekking around Chamonix, France for 5 days. Check the live weather forecast, summarize the alpine terrain, and recommend a complete layering kit with total weight.',
  },
  {
    label: 'Olympic Peninsula Rain Trek',
    prompt:
      'Planning a wet 3-day hike near Port Angeles and Olympic National Park. Check current forecast conditions and recommend waterproof shell, footwear, and midlayers.',
  },
  {
    label: 'Torres del Paine in EUR',
    prompt:
      'I am hiking Torres del Paine from Puerto Natales next week. Check the forecast, brief me on the park, and price a wind-and-rain kit in EUR.',
  },
  {
    label: 'Hokkaido Winter Ascent',
    prompt:
      'Heading to Niseko, Japan for cold alpine touring. Check live conditions, recommend sub-zero insulation + shell layers, and convert the kit total to JPY.',
  },
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Ask about any mountain destination, trailhead, or trip duration. I pull live 5-day elevation and weather forecasts from Open-Meteo, geographic context from Wikipedia, and live currency rates from the European Central Bank to assemble an Arc’teryx layering system tailored to real conditions.',
};

export function FieldConciergeChat({
  catalog,
  currency,
  fxRate,
  activeLocation,
  onWeatherDiscovered,
  onAddToKit,
  onInspectItem,
}: FieldConciergeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const catalogMap = new Map(catalog.map((item) => [item.sku, item]));

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setErrorMsg(null);
    setIsLoading(true);

    requestAnimationFrame(() => {
      scrollContainerRef.current?.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    });

    try {
      const apiMessages = updatedHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch(apiUrl('/agent/chat'), {
        method: 'POST',
        headers: getApiHeaders(true),
        body: JSON.stringify({
          messages: apiMessages,
          activeLocation,
          currency,
        }),
      });

      const payload = (await res.json()) as AgentChatResponse & { error?: string };
      if (!res.ok) {
        throw new Error(payload.error || `Request failed (${res.status})`);
      }

      if (payload.weatherSnapshot) {
        onWeatherDiscovered(payload.weatherSnapshot);
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: payload.reply,
        toolCalls: payload.toolCalls,
        recommendedSkus: payload.recommendedSkus,
        weatherSnapshot: payload.weatherSnapshot,
        destinationBrief: payload.destinationBrief,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      requestAnimationFrame(() => {
        scrollContainerRef.current?.scrollTo({
          top: scrollContainerRef.current.scrollHeight,
          behavior: 'smooth',
        });
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach the Field Specialist service. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg(null);
  };

  return (
    <div className="bg-white border border-[#E4E4E0] rounded-xl flex flex-col h-[680px]">
      <div className="px-6 py-4 border-b border-[#E4E4E0] flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[#14181C]">
            <Compass className="w-4 h-4 text-[#1E40AF] shrink-0" />
            <h2 className="font-display text-lg font-semibold tracking-tight truncate">
              Field &amp; Gear Specialist
            </h2>
          </div>
          <p className="text-xs text-[#5B626A] mt-0.5 truncate">
            Live Open-Meteo weather · Wikipedia terrain context · Frankfurter FX · Catalog SKUs
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#434950] hover:text-[#14181C] hover:bg-[#F3F3EF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          New Trip
        </button>
      </div>

      <div className="px-6 py-3 border-b border-[#EFEFE9] bg-[#FAFAF8] flex flex-wrap gap-2">
        {EXPEDITION_PROMPTS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            disabled={isLoading}
            onClick={() => void sendPrompt(preset.prompt)}
            className="px-3 py-1.5 text-xs font-medium text-[#2A3036] bg-white border border-[#E0E0DA] rounded-md hover:border-[#1E40AF] hover:text-[#1E40AF] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const recommendedItems = (msg.recommendedSkus ?? [])
            .map((sku) => catalogMap.get(sku))
            .filter((item): item is GearItem => Boolean(item));

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              {isUser ? (
                <div className="max-w-[85%] bg-[#14181C] text-white px-4 py-3 rounded-xl text-[14px] leading-relaxed">
                  {msg.content}
                </div>
              ) : (
                <div className="w-full space-y-4">
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="text-[12px] text-[#5B626A] flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-medium text-[#14181C]">Sources checked</span>
                      {msg.toolCalls.map((trace, i) => (
                        <React.Fragment key={`${trace.tool}-${i}`}>
                          <span aria-hidden="true">·</span>
                          <span>
                            {trace.source} ({trace.summary})
                          </span>
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  <div className="bg-[#FAFAF8] border border-[#EAEAE4] rounded-xl p-5">
                    <MarkdownProse content={msg.content} />

                    {msg.destinationBrief && isSafeHttpUrl(msg.destinationBrief.pageUrl) && (
                      <div className="mt-4 pt-3.5 border-t border-[#E6E6DF] flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#5B626A]">
                            Destination Reference · {msg.destinationBrief.source}
                          </div>
                          <div className="text-sm font-semibold text-[#14181C] mt-0.5">
                            {msg.destinationBrief.title}
                          </div>
                          <p className="text-xs text-[#434950] mt-1 line-clamp-2">
                            {msg.destinationBrief.extract}
                          </p>
                        </div>
                        <a
                          href={msg.destinationBrief.pageUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1E40AF] hover:underline whitespace-nowrap shrink-0 mt-1"
                        >
                          Read Brief
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>

                  {recommendedItems.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-[#5B626A]">
                        Recommended Equipment System
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {recommendedItems.map((item) => (
                          <div
                            key={item.sku}
                            className="bg-white border border-[#E4E4E0] rounded-lg p-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onInspectItem(item)}
                                className="text-left text-sm font-semibold text-[#14181C] hover:text-[#1E40AF] transition-colors truncate block w-full cursor-pointer"
                              >
                                {item.name}
                              </button>
                              <div className="text-xs text-[#5B626A] font-mono tabular-nums mt-0.5 truncate">
                                {item.layerRole} · {formatWeight(item.weightGrams)} ·{' '}
                                {formatPrice(item.priceUsd, currency, fxRate)}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onAddToKit(item.sku)}
                              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-[#14181C] text-white rounded-md hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Add
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="flex items-center gap-2.5 text-sm text-[#434950] bg-[#FAFAF8] border border-[#EAEAE4] rounded-xl px-4 py-3.5">
            <Loader2 className="w-4 h-4 animate-spin text-[#1E40AF] shrink-0" />
            <span>Querying live Open-Meteo conditions and matching technical equipment...</span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="text-sm text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-4 py-3"
          >
            {errorMsg}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-[#E4E4E0] bg-white flex items-center gap-3 rounded-b-xl"
      >
        <label htmlFor="concierge-input" className="sr-only">
          Ask about trail conditions or equipment
        </label>
        <input
          id="concierge-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about any mountain route, weather window, or layering kit..."
          disabled={isLoading}
          className="flex-1 min-w-0 px-4 py-2.5 text-sm bg-[#F7F7F5] border border-[#DFDFD9] rounded-lg text-[#14181C] placeholder:text-[#727982] focus:outline-none focus:border-[#1E40AF] focus:bg-white transition-colors"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1E40AF] rounded-lg hover:bg-[#1E3A8A] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Ask Specialist</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
