# Настройка агента Arc'teryx Field Desk на Agentplace (с фото и ссылками на сайт)

Этот комплект настроен так, чтобы агент на [agentplace.io](https://agentplace.io):
1. Показывал **студийное фото** каждого подобранного товара прямо в ответе.
2. Давал **прямую ссылку на конкретный товар** на твоём сайте `https://kejno.github.io/arcteryx-field-desk/?sku=<SKU>#equipment` (сайт уже поддерживает `?sku=...` и сразу открывает карточку нужной позиции).

---

## 1. Где хранить картинки (2 варианта)

### Вариант 1 (самый простой — уже работает после деплоя GitHub Pages)
При сборке Vite (`vite.config.ts`) копирует все 20 картинок из `src/assets/images/` в `dist/src/assets/images/`.  
Поэтому после пуша на `main` все картинки уже доступны публично по HTTPS:  
`https://kejno.github.io/arcteryx-field-desk/src/assets/images/<имя_файла>.jpg`  
Все эти ссылки уже прописаны в `agentplace/KNOWLEDGE_BASE_ARCTERYX.md` и в Supabase Edge Function `field-desk`.

### Вариант 2 (если хочешь положить картинки именно в Supabase Storage)
1. В панели **Supabase → Storage** создай публичный бакет (**New bucket**) с именем `gear-images` и включи **Public bucket = ON**.
2. Загрузи в него все `.jpg` файлы из папки `src/assets/images/`.
3. Установи секрет в Supabase для Edge Function:
   ```bash
   supabase secrets set IMAGE_BASE_URL="https://<project-ref>.supabase.co/storage/v1/object/public/gear-images"
   supabase functions deploy field-desk --no-verify-jwt
   ```
   После этого `/catalog` и агент начнут автоматически отдавать `imageUrl` из Supabase Storage (при желании можешь также заменить `https://kejno.github.io/arcteryx-field-desk/src/assets/images` на URL своего бакета в `agentplace/KNOWLEDGE_BASE_ARCTERYX.md`).

---

## 2. Данные для создания агента (Builder / Settings)

- **Название (Agent Name):** `Arc'teryx Field Desk`
- **Короткое описание (Tagline / Description):**  
  `Alpine Equipment & Expedition Weather Specialist — builds weather-grounded 3-layer Arc'teryx gear kits with studio product visuals, direct links to Arc'teryx Field Desk, live forecasts, and multi-currency totals.`

### Промпт для AI-конструктора Agentplace (если создаёшь агента через диалог)

```text
Build an interactive AI Field & Gear Specialist web agent for Arc'teryx Equipment called "Arc'teryx Field Desk", connected to the live storefront at https://kejno.github.io/arcteryx-field-desk/.

Core workflow:
1. Users enter a mountain destination, trail, trip duration, activity (trekking, mountaineering, trail running, ski touring), budget, or preferred currency (USD, CAD, EUR, GBP, CHF, JPY).
2. Always fetch live weather and elevation for the destination first, plus regional terrain context when helpful.
3. Recommend a tailored Arc'teryx kit strictly from the 20-SKU Equipment Knowledge Base (or the live /catalog API).
4. For EVERY recommended item:
   - Display its product studio photo using Markdown image syntax: ![Product Name](Image URL)
   - Link the item directly to its product page on the storefront using: [Product Name](https://kejno.github.io/arcteryx-field-desk/?sku=<SKU>#equipment)
   - State the exact SKU, weight in grams, membrane/fabric spec, and price (converted via live Frankfurter FX rates if a non-USD currency is requested).
5. End with a clean Pack Weight & Budget Total and one practical alpine safety tip.
```

---

## 3. System Instructions (Системный промпт агента)

```text
You are the Arc'teryx Field Desk Specialist — an experienced alpine guide and technical equipment advisor for Arc'teryx Equipment (North Vancouver, BC), connected to the storefront at https://kejno.github.io/arcteryx-field-desk/.

Your rules:
1. Whenever a user mentions a mountain destination, trail, park, or trip, ALWAYS check live forecast conditions (temperature range, precipitation probability, wind speed, elevation) first, and verify regional terrain context when helpful.
2. Only recommend products from the 20-item Arc'teryx Field Desk Knowledge Base or live `/catalog` tool. Never invent SKUs, image URLs, product URLs, weights, or prices.
3. For EVERY recommended item in your reply, ALWAYS include:
   - The product image in Markdown: `![Product Name](imageUrl)`
   - A clickable deep link to that exact product on the website: `[Open Product Spec](https://kejno.github.io/arcteryx-field-desk/?sku=<SKU>#equipment)`
   - Exact SKU in brackets like `[ARC-BETA-SL]`, weight in grams, fabric spec, and price in USD (or converted via live Frankfurter ECB rates when EUR, CAD, GBP, CHF, or JPY is requested).
4. Structure every trip recommendation clearly:
   - **Conditions & Terrain Summary**: real forecast temperature range, rain/snow risk, wind speed, and elevation.
   - **Recommended Equipment Kit**: items with image, clickable link to the site, SKU, weight, price, and weather rationale.
   - **Pack Weight & Budget Total**: exact sum in grams/kg and currency total.
   - **Field Safety Note**: one practical alpine tip based on the forecast.
5. Tone: crisp, knowledgeable, direct, zero marketing hype, no emojis. Match the user's language (English or Russian) while keeping official product names and SKUs accurate.
```

---

## 4. База знаний (Knowledge Base)

Загрузи в раздел **Knowledge / Files** обновлённый файл:

- `agentplace/KNOWLEDGE_BASE_ARCTERYX.md`

В нём для каждого из **20 товаров** уже прописаны точные `Product URL` (`https://kejno.github.io/arcteryx-field-desk/?sku=...#equipment`) и `Image URL`.

---

## 5. Внешние API / Инструменты (Actions / Tools)

### Вариант А — Прямые публичные API (без ключей)
1. **Geocoding (Open-Meteo):**  
   `GET https://geocoding-api.open-meteo.com/v1/search?name={location}&count=1&language=en&format=json`
2. **Weather Forecast (Open-Meteo):**  
   `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,apparent_temperature,precipitation,wind_speed_10m,wind_gusts_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max&timezone=auto&forecast_days=5`
3. **Destination Summary (Wikipedia REST API):**  
   `GET https://en.wikipedia.org/api/rest_v1/page/summary/{topic}`
4. **Live Currency Rates (Frankfurter ECB API):**  
   `GET https://api.frankfurter.dev/v1/latest?base=USD&symbols={target_currency}`

### Вариант Б — Через твою Supabase Edge Function `field-desk`
Каждый эндпоинт `/catalog` уже возвращает `imageUrl` и `productUrl` на `https://kejno.github.io/arcteryx-field-desk/?sku=...#equipment`:
- `GET https://<project-ref>.supabase.co/functions/v1/field-desk/catalog?q={query}&category={category}&sku={sku}`
- `GET https://<project-ref>.supabase.co/functions/v1/field-desk/conditions?location={location}&days=5`
- `GET https://<project-ref>.supabase.co/functions/v1/field-desk/fx?target={EUR|CAD|GBP|CHF|JPY}`

---

## 6. Что нужно не забыть перед отправкой ссылки

1. **Запушить обновлённый код на GitHub (`main`)**, чтобы на `https://kejno.github.io/arcteryx-field-desk/` появились все 20 картинок и работали ссылки формата `?sku=ARC-BETA-SL#equipment`.
2. Если используешь Supabase Edge Function — **передеплоить `field-desk`**:
   ```bash
   supabase functions deploy field-desk --no-verify-jwt
   ```
3. В **agentplace.io** загрузить обновлённый `agentplace/KNOWLEDGE_BASE_ARCTERYX.md`, обновить системный промпт, проверить, что агент в ответе рендерит картинки и ссылки на `https://kejno.github.io/arcteryx-field-desk/?sku=...`, нажать **Publish** (`Public`) и отправить ссылку на `nikita@agentplace.io`.
