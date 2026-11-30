import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface EngineeringNoteModalProps {
  open: boolean;
  onClose: () => void;
}

export function EngineeringNoteModal({ open, onClose }: EngineeringNoteModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const publishedUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://arcteryx-field-desk.run.app';

  const emailTemplate = `To: nikita@agentplace.io
Subject: Application: Full-Stack Engineer

Hi Nikita,

Here is my completed AI Field & Gear Specialist agent built for Arc'teryx Equipment:

- Live Published Agent: ${publishedUrl}
- Architecture & Engineering Note:

1. Architecture (DDD + FSD)
- Frontend follows Feature-Sliced Design (app -> pages -> widgets -> features -> entities -> shared) in React + TypeScript + Tailwind CSS, built for static deployment on GitHub Pages.
- Backend follows Domain-Driven Design (domain -> application -> infrastructure gateways -> HTTP interface) running in a Supabase Edge Function (supabase/functions/field-desk) as well as a local Express composition root (server.ts).
- The AI specialist runs server-side using gemini-3.1-flash-lite with structured function calling (up to 5 tool-execution rounds) so API credentials stay strictly on the server while keeping tool telemetry transparent in the UI.
- External APIs integrated:
  * Open-Meteo Geocoding & Weather Forecast API (live coordinates, elevation, 5-day min/max temp, precipitation probability, wind gusts).
  * Wikipedia REST & Search API (verified mountain park & terrain summaries with canonical reference links).
  * Frankfurter ECB Exchange API (real-time currency conversion across USD, CAD, EUR, GBP, CHF, JPY).
  * Grounded Arc'teryx technical equipment catalog with deterministic weight, fabric, and temperature-band filtering.

2. Production Improvements
- Live Inventory & E-Commerce Sync: Replace the static domain catalog with a real-time headless commerce GraphQL/REST endpoint (e.g., Shopify Storefront API or ERP inventory feed) with regional warehouse stock and sizing availability.
- Caching & Rate-Limit Resilience: Add edge/Redis caching (10-min TTL for Open-Meteo forecasts by rounded lat/lon; 24h TTL for Wikipedia summaries and ECB rates) plus circuit breakers and OpenTelemetry tracing for tool-call latency.
- Streaming & Persistent Sessions: Upgrade /agent/chat to Server-Sent Events (SSE) so tool-call progress and prose stream incrementally, backed by Supabase Postgres session memory and user-saved packing manifests.
- Evaluation Harness: Add automated golden-set tests verifying that every weather-dependent recommendation matches real forecast thresholds without hallucinated SKUs.

3. Platform Limitations
- Serverless & Model Runtime Constraints: Built as a custom GitHub Pages + Supabase Edge Function deployment powered by the free-tier gemini-3.1-flash-lite model via @google/genai. Edge Function cold starts and free-tier RPM limits may slightly add latency on first request.
- External API Dependencies: Open-Meteo, Wikipedia, and Frankfurter are unauthenticated public APIs without SLA guarantees or live trail-closure bulletins; forecasts beyond 7 days are omitted to preserve mountain forecast accuracy.
- Catalog Scope: Product inventory and pricing are modeled from real Arc'teryx specifications rather than live retail checkout, as Arc'teryx does not expose a public unauthenticated retail inventory API.

Best regards`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Architecture and Engineering Note"
    >
      <div className="bg-white border border-[#E4E4E0] rounded-xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4E4E0] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#14181C]">
              Architecture, Production Improvements &amp; Limitations
            </h2>
            <p className="text-xs text-[#5B626A] mt-0.5">
              DDD + FSD technical specification &amp; application submission note
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close engineering note"
            className="p-2 text-[#5B626A] hover:text-[#14181C] rounded-lg hover:bg-[#F3F3EF] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm text-[#2A3036] leading-relaxed">
          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-[#14181C]">
              01. System Architecture (DDD + FSD)
            </h3>
            <p>
              Structured with <strong>Feature-Sliced Design (FSD)</strong> on the React + Vite
              frontend (<code>app → pages → widgets → features → entities → shared</code>) for{' '}
              <strong>GitHub Pages</strong>, paired with <strong>Domain-Driven Design (DDD)</strong>{' '}
              on the backend (<code>domain → application → infrastructure → interfaces</code>)
              running inside a <strong>Supabase Edge Function</strong> (
              <code>supabase/functions/field-desk</code>) and local Express server. The AI
              specialist runs server-side via <code>gemini-3.1-flash-lite</code> function calling
              across <strong>Open-Meteo</strong>, <strong>Wikipedia REST</strong>,{' '}
              <strong>Frankfurter ECB</strong>, and the domain equipment catalog.
            </p>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-[#14181C]">
              02. Production Improvements
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Live Commerce &amp; Sizing Feed:</strong> Connect the catalog repository to
                a headless storefront API with real-time size/color SKU availability and regional
                fulfillment checks.
              </li>
              <li>
                <strong>Caching &amp; Streaming:</strong> Add edge/Redis caching (10-minute TTL for
                weather by rounded coordinates; 24-hour TTL for ECB FX and Wikipedia summaries)
                and Server-Sent Events (SSE) for incremental token and tool-status streaming.
              </li>
              <li>
                <strong>Automated Guardrail Evals:</strong> Add deterministic assertions checking
                that sub-zero or high-precipitation forecasts always surface matching thermal or
                waterproof SKUs without hallucinated part numbers.
              </li>
            </ul>
          </section>

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-semibold text-[#14181C]">
              03. Platform &amp; Environment Limitations
            </h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Model &amp; Serverless Runtime:</strong> Powered server-side by the fast
                free-tier <code>gemini-3.1-flash-lite</code> model via <code>@google/genai</code>{' '}
                inside Supabase Edge Functions. Edge cold starts and free-tier rate limits can add
                brief latency on initial requests.
              </li>
              <li>
                <strong>Upstream Public APIs:</strong> Relies on unauthenticated Open-Meteo,
                Wikipedia, and Frankfurter endpoints, which do not support custom SLA guarantees
                or live trail-closure bulletins.
              </li>
            </ul>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-[#E4E4E0] bg-[#FAFAF8] flex items-center justify-between gap-4">
          <span className="text-xs text-[#5B626A] truncate">
            Submission target: <span className="font-mono text-[#14181C]">nikita@agentplace.io</span>
          </span>
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#14181C] text-white rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied Email Draft' : 'Copy Submission Email'}
          </button>
        </div>
      </div>
    </div>
  );
}
