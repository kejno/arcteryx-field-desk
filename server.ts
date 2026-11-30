import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCTERYX_CATALOG, SUPPORTED_CURRENCIES } from './src/shared/catalog.ts';
import { runFieldAgentChat, type ChatTurnInput } from './src/server/agent.ts';
import { fetchLiveAlpineWeather, fetchLiveFxRate } from './src/server/externalApis.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT ?? 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/catalog', (_req: Request, res: Response) => {
    res.json({ items: ARCTERYX_CATALOG });
  });

  app.get('/api/conditions', async (req: Request, res: Response) => {
    const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
    const daysRaw = typeof req.query.days === 'string' ? Number(req.query.days) : 5;
    if (!location || location.length > 120) {
      res.status(400).json({ error: 'Please provide a valid location name (1-120 chars).' });
      return;
    }

    try {
      const weather = await fetchLiveAlpineWeather(location, Number.isFinite(daysRaw) ? daysRaw : 5);
      res.json(weather);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to fetch live weather conditions.';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/fx', async (req: Request, res: Response) => {
    const targetRaw =
      typeof req.query.target === 'string' ? req.query.target.trim().toUpperCase() : 'USD';
    const isSupported = (SUPPORTED_CURRENCIES as readonly string[]).includes(targetRaw);
    if (!isSupported) {
      res.status(400).json({ error: `Unsupported currency "${targetRaw}".` });
      return;
    }

    try {
      const rate = await fetchLiveFxRate('USD', targetRaw);
      res.json(rate);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to fetch exchange rate.';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/agent/chat', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      messages?: unknown;
      activeLocation?: unknown;
      currency?: unknown;
    };

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    const sanitizedMessages: ChatTurnInput[] = [];
    for (const item of body.messages.slice(-12)) {
      if (
        item &&
        typeof item === 'object' &&
        ('role' in item) &&
        ('content' in item) &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string'
      ) {
        const trimmed = item.content.trim();
        if (trimmed.length > 0 && trimmed.length <= 2000) {
          sanitizedMessages.push({ role: item.role, content: trimmed });
        }
      }
    }

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'At least one valid non-empty message is required.' });
      return;
    }

    const activeLocation =
      typeof body.activeLocation === 'string' ? body.activeLocation.slice(0, 100) : undefined;
    const currency =
      typeof body.currency === 'string' &&
      (SUPPORTED_CURRENCIES as readonly string[]).includes(body.currency.toUpperCase())
        ? body.currency.toUpperCase()
        : 'USD';

    try {
      const result = await runFieldAgentChat({
        messages: sanitizedMessages,
        activeLocation,
        currency,
      });
      res.json(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Field specialist agent request failed.';
      const status =
        message.includes('API_KEY') || message.includes('PERMISSION_DENIED') ? 500 : 502;
      res.status(status).json({ error: message });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Arc'teryx Field Desk server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
