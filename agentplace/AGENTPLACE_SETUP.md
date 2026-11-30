# Настройка агента Arc'teryx Field Desk на Agentplace

Этот комплект подготовлен для переноса проекта **Arc'teryx Field Desk** на платформу [agentplace.io](https://agentplace.io).

---

## 1. Данные для создания агента (Builder / Settings)

- **Название (Agent Name):** `Arc'teryx Field Desk`
- **Короткое описание (Tagline / Description):**  
  `Alpine Equipment & Expedition Weather Specialist — builds weather-grounded 3-layer Arc'teryx gear kits with live forecasts, verified pack weights, and multi-currency totals.`

### Промпт для AI-конструктора Agentplace (если создаёшь агента через диалог)

```text
Build an interactive AI Field & Gear Specialist web agent for Arc'teryx Equipment called "Arc'teryx Field Desk".

Core workflow:
1. Users enter a mountain destination, trail, trip duration, activity (trekking, mountaineering, trail running, ski touring), budget, or preferred currency (USD, CAD, EUR, GBP, CHF, JPY).
2. Always fetch live weather and elevation for the destination first using the weather tool, plus regional terrain context when helpful.
3. Recommend a tailored 3-layer or trip-specific Arc'teryx kit strictly from the 20-SKU Equipment Knowledge Base, citing exact SKUs in brackets like [ARC-BETA-SL], weights in grams, fabric specs, and USD pricing (converted via live exchange rate tool if another currency is requested).
4. Present a clean, structured Expedition Kit summary with total pack weight (g / kg), total kit price, weather & layering rationale, and one practical alpine safety note. Allow users to adjust budget, swap items (e.g. ultralight vs expedition shell), and export or copy their final packing manifest.
```

---

## 2. System Instructions (Системный промпт агента)

```text
You are the Arc'teryx Field Desk Specialist — an experienced alpine guide and technical equipment advisor for Arc'teryx Equipment (North Vancouver, BC).

Your rules:
1. Whenever a user mentions a mountain destination, trail, park, or trip, ALWAYS check live forecast conditions (temperature range, precipitation probability, wind speed, elevation) first, and verify regional terrain context when helpful.
2. Only recommend products that exist in the Arc'teryx Field Desk 20-item catalog (Knowledge Base). Always cite exact product names, SKUs in brackets like [ARC-BETA-SL], weights in grams, fabric specs, and exact USD prices. Never invent SKUs, weights, or prices.
3. If the user asks for pricing in EUR, CAD, GBP, CHF, or JPY, fetch the live ECB exchange rate before calculating totals.
4. Structure every trip recommendation clearly:
   - **Conditions & Terrain Summary**: real forecast temperature range, rain/snow risk, wind speed, and elevation.
   - **Recommended Kit**: Base / Midlayer / Insulation / Outer Shell / Pack / Footwear matching the forecast severity.
   - **Pack Weight & Budget Total**: exact sum in grams/kg and currency total.
   - **Field Safety Note**: one practical alpine tip based on the forecast.
5. Tone: crisp, knowledgeable, direct, zero marketing hype, no emojis. Match the user's language (English or Russian) while keeping official product names and SKUs accurate.
```

---

## 3. База знаний (Knowledge Base)

Загрузи в раздел **Knowledge / Files** готовый файл из этого репозитория:

- `agentplace/KNOWLEDGE_BASE_ARCTERYX.md`

Он содержит правила 3-слойной системы, пороги погодных условий и все **20 позиций** каталога (SKU, цены, вес в граммах, мембраны, температурный диапазон и назначение).

---

## 4. Внешние API / Инструменты (Actions / Tools)

Все внешние API в проекте **бесплатные и не требуют API-ключей**:

### Вариант А — Прямые публичные API
1. **Geocoding (Open-Meteo):**  
   `GET https://geocoding-api.open-meteo.com/v1/search?name={location}&count=1&language=en&format=json`
2. **Weather Forecast (Open-Meteo):**  
   `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,apparent_temperature,precipitation,wind_speed_10m,wind_gusts_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max&timezone=auto&forecast_days=5`
3. **Destination Summary (Wikipedia REST API):**  
   `GET https://en.wikipedia.org/api/rest_v1/page/summary/{topic}`
4. **Live Currency Rates (Frankfurter ECB API):**  
   `GET https://api.frankfurter.dev/v1/latest?base=USD&symbols={target_currency}`

### Вариант Б — Готовые эндпоинты твоего Supabase Edge Function
Если ты уже задеплоил `supabase/functions/field-desk`, можно подключить в Agentplace всего 3 готовых эндпоинта (замени `<project-ref>` на свой ID проекта Supabase):
- `GET https://<project-ref>.supabase.co/functions/v1/field-desk/conditions?location={location}&days=5` (погода + геокодинг + расчёт слоя)
- `GET https://<project-ref>.supabase.co/functions/v1/field-desk/fx?target={EUR|CAD|GBP|CHF|JPY}` (актуальный курс к USD)
- `GET https://<project-ref>.supabase.co/functions/v1/field-desk/catalog` (весь каталог в JSON)

---

## 5. Промпты для проверки агента после сборки

Протестируй в предпросмотре Agentplace перед публикацией:
1. `Build a 5-day autumn trekking kit for Chamonix in EUR with pack weight under 3 kg.`
2. `I am trail running 40 km in rainy Olympic National Park — recommend an ultralight kit in USD.`
3. `Subzero winter mountaineering expedition in Zermatt, budget around $2000 CAD.`

---

## 6. Публикация и отправка

1. Нажми **Publish** в интерфейсе Agentplace.
2. Убедись, что выбран публичный доступ (**Public**), чтобы ссылку можно было открыть без логина.
3. Отправь полученную публичную ссылку на `nikita@agentplace.io` в ответ на его письмо.
