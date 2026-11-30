# Arc'teryx Field Desk

An AI-powered alpine equipment specialist and expedition conditions console built for technical mountain trip planning. The agent grounds every gear recommendation in live weather forecasts, regional terrain context, verified catalog weights, and real-time currency exchange rates.

---

## Key Capabilities

- **Live Alpine Weather & Layering Advisory** — Fetches real-time elevation, current weather, and multi-day forecasts (min/max temperature, precipitation probability, wind speed, gusts) via the **Open-Meteo Geocoding & Forecast API**, paired with deterministic domain layering policies.
- **Destination & Terrain Context** — Retrieves geographic and mountain region summaries through the **Wikipedia REST & Search API** to tailor pack and shell recommendations to terrain.
- **Tool-Calling Field Specialist Agent** — Powered by Gemini (`gemini-3.1-flash-lite`) via `@google/genai` with structured function calling (`get_alpine_weather`, `get_destination_brief`, `search_equipment_catalog`, `convert_currency`) and SKU grounding so the assistant never invents prices or specs outside the catalog.
- **20-Item Technical Equipment Catalog** — Structured across 5 core categories (**Hardshells**, **Insulation**, **Midlayers**, **Packs**, **Alpine & Trail** — 4 products each), complete with studio product photography, membrane ratings, operating temperature ranges, gram weights, and technical schematic fallbacks.
- **Live Currency Conversion** — Supports `USD`, `CAD`, `EUR`, `GBP`, `CHF`, and `JPY` backed by European Central Bank rates via the **Frankfurter API**.
- **Interactive Kit Bag & Manifest Export** — Add items directly from catalog cards, inspect detailed technical specs, review total pack weight and cost, and export a formatted expedition manifest.

---

## Architecture (DDD + FSD)

The codebase follows **Domain-Driven Design (DDD)** across shared domain and server layers, paired with **Feature-Sliced Design (FSD)** on the React frontend:

```text
├── server.ts                          # Express + Vite middleware composition root
├── supabase/functions/field-desk/     # Standalone Deno Supabase Edge Function (mirrors /api/*)
├── .github/workflows/deploy-pages.yml # Bun + Vite GitHub Pages CI/CD pipeline
└── src/
    ├── domain/                        # Shared domain entities, catalog & layering policies
    │   ├── equipment/                 # Gear catalog (20 SKUs), filtering & SKU extraction
    │   ├── weather/                   # Weather types, WMO mapping & layering policy engine
    │   └── concierge/                 # Chat turn & tool-trace domain contracts
    ├── server/                        # Server application, gateways & HTTP router
    │   ├── application/               # Gemini tool-calling concierge orchestration
    │   ├── infrastructure/            # Open-Meteo, Wikipedia & Frankfurter HTTP gateways
    │   └── interfaces/                # Express /api router (/health, /catalog, /conditions, /fx, /agent/chat)
    ├── app/                           # Frontend application shell
    ├── pages/field-desk/              # Main workspace page composition
    ├── widgets/                       # Header, Hero, Concierge Panel, Conditions, Catalog, Kit Drawer, Modals
    ├── features/                      # Concierge chat, equipment category filter, manifest export
    ├── entities/                      # Equipment cards/modals, Kit Bag hook, Weather conditions hook
    ├── shared/                        # API client, currency/weight formatters, Markdown renderer
    └── assets/images/                 # Studio product & hero photography
```

### Dual Deployment Topology

1. **Unified Full-Stack Mode** (`npm run dev` / `npm start`): Express serves both the Vite/static frontend and `/api/*` routes on port `3000`.
2. **Decoupled Static + Edge Mode** (GitHub Pages + Supabase):
   - Static frontend built via `vite build` with `VITE_BASE_PATH="./"` and `VITE_API_BASE_URL` pointing to the Supabase Edge Function.
   - Standalone Deno Edge Function in `supabase/functions/field-desk/index.ts` handles `/health`, `/catalog`, `/conditions`, `/fx`, and `/agent/chat` with CORS support.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion
- **Backend / AI**: Node.js 22 / Express (local/unified) & Deno (Supabase Edge Function), `@google/genai` (`gemini-3.1-flash-lite`)
- **Build & Tooling**: Vite 8, `tsx`, Bun (`bun.lock`), TypeScript (`tsc --noEmit`)
- **External APIs** *(no API keys required)*:
  - [Open-Meteo](https://open-meteo.com/) — Geocoding & alpine forecasts
  - [Wikipedia REST API](https://en.wikipedia.org/api/rest_v1/) — Destination terrain briefs
  - [Frankfurter API](https://www.frankfurter.dev/) — Live ECB currency exchange rates

---

## Local Development

### 1. Install Dependencies

```bash
bun install
# or
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set your Gemini API key:

```env
GEMINI_API_KEY="your_gemini_api_key"
VITE_API_BASE_URL=""
VITE_SUPABASE_ANON_KEY=""
VITE_BASE_PATH="./"
```

### 3. Run the App

```bash
npm run dev
```

The server starts on `http://localhost:3000`.

### 4. Type Check & Production Build

```bash
npm run lint
npm run build
npm start
```

---

## Deploying to GitHub Pages + Supabase

1. **Deploy the Edge Function**:
   ```bash
   supabase secrets set GEMINI_API_KEY=your_gemini_api_key ALLOWED_ORIGIN=https://<username>.github.io
   supabase functions deploy field-desk --no-verify-jwt
   ```
2. **Configure GitHub Repository Variables** (`Settings → Secrets and variables → Actions → Variables`):
   - `VITE_API_BASE_URL`: `https://<project-ref>.supabase.co/functions/v1/field-desk`
   - `VITE_SUPABASE_ANON_KEY`: Your public Supabase `anon` key
3. **Push to `main`** — `.github/workflows/deploy-pages.yml` builds the static bundle with Bun and publishes `./dist` to GitHub Pages.
