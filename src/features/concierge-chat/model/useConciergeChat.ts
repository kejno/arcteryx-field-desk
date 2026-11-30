import { useRef, useState } from 'react';
import type {
  AgentChatResponse,
  DestinationBrief,
  ToolTraceItem,
  WeatherResult,
} from '../../../domain';
import { fetchJson } from '../../../shared';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls?: ToolTraceItem[];
  recommendedSkus?: string[];
  weatherSnapshot?: WeatherResult | null;
  destinationBrief?: DestinationBrief | null;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Ask about any mountain destination, trailhead, or trip duration. I pull live 5-day elevation and weather forecasts from Open-Meteo, geographic context from Wikipedia, and live currency rates from the European Central Bank to assemble an Arc’teryx layering system tailored to real conditions.',
};

export function useConciergeChat(params: {
  activeLocation: string;
  currency: string;
  onWeatherDiscovered: (weather: WeatherResult) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      scrollContainerRef.current?.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    });
  };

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
    scrollToBottom();

    try {
      const apiMessages = updatedHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content }));

      const payload = await fetchJson<AgentChatResponse>('/agent/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: apiMessages,
          activeLocation: params.activeLocation,
          currency: params.currency,
        }),
      });

      if (payload.weatherSnapshot) {
        params.onWeatherDiscovered(payload.weatherSnapshot);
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
      scrollToBottom();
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

  const resetChat = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg(null);
  };

  return {
    messages,
    input,
    setInput,
    isLoading,
    errorMsg,
    scrollContainerRef,
    sendPrompt,
    resetChat,
  };
}
