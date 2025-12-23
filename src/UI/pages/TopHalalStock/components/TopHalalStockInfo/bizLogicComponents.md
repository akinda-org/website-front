## Компоненты с бизнес-логикой на фронтенде (TopHalalStock)

Этот файл описывает компоненты вокруг `TopHalalStockInfo`, в которых сейчас есть существенная бизнес-логика/форматирование данных на фронтенде и которые можно постепенно выносить на бэкенд для более чистой архитектуры.

### 1. Summary Tab

1. **KeyStatsTable**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Summary/component/KeyStatsTable.tsx`

   - Форматирование чисел (trillion/billion/million/thousand) — `formatNumber`.
   - Форматирование объема (billion/million/thousand shs) — `formatVolume`.
   - Расчет средних значений диапазонов: \((low + high) / 2\) для Today / 50-Day / 52-Week Range.
   - Конвертация Dividend Yield в проценты и форматирование (`dividendYield * 100`).

2. **CompanyProfile**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Summary/component/CompanyProfile.tsx`

   - Формирование адреса из отдельных полей (`address`, `city`, `state`, `zip`, `country`) в одну строку.
   - Нормализация URL сайта (удаление `http/https`, добавление `https://` при необходимости).

3. **SwotAnalyzTable**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Summary/component/SwotAnalyzTable.tsx`

   - Формирование данных для графика SWOT: маппинг в массив `{ name, value, color }`.
   - Ограничение описаний для превью: `descriptions.slice(0, 4)` + логика "View all".

### 2. Ranking Tab

4. **AkindaRankingScore**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Ranking/components/AkindaRankingScore.tsx`

   - Маппинг названий метрик: `scoreNameToMetricMap` (API → отображаемое имя).
   - Сортировка метрик: `metricOrder` — фиксированный порядок вывода.
   - Определение цвета прогресс-бара по рейтингу/скору: `getScoreColor`.
   - Фильтрация `average score` из списка метрик.
   - Форматирование среднего скора в заголовке: `averageScore.toFixed(2)`.

### 3. Ratings Tab

5. **AmazonStockForecast**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Ratings/components/AmazonStockForecast.tsx`

   - Расчет дат прогноза: генерация точек через `lastDate.add(4/8/12/18, "month")`.
   - Расчет процентного изменения цены относительно текущей: `calculateChange`.
   - Форматирование цен: `formatPrice` (`$XXX.XX`).
   - Форматирование изменений: `formatChange` (`+X.XX%` / `-X.XX%`).
   - Форматирование дат: `formatDate` (`MMM YYYY`).
   - Ограничение исторических данных: `historical.slice(-12)`.

### 4. Peers Tab

6. **ProfileTable**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Peers/components/ProfileTable.tsx`

   - Форматирование чисел с суффиксами (B/M/K): `formatNumberWithSuffix`.
   - Форматирование чисел с пробелами как разделителями тысяч: `formatNumberWithSpaces`.
   - Дедупликация профилей по symbol (Map/filter).
   - Трансформация API-структуры в табличный формат `ProfileRow`.

7. **IncomeStatementTable**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Peers/components/IncomeStatementTable.tsx`

   - Форматирование чисел (B/M/K): локальный `formatNumber`.
   - Фильтрация и нормализация данных по выбранным символам и периодам.
   - Трансформация в строки таблицы (attribute → значения по символам).

8. **BalanceSheetTable**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Peers/components/BalanceSheetTable.tsx`

   - Расчет процентного изменения (`calculatePercentageChange`) для некоторых полей (например, cash grows).
   - Форматирование процентов: `formatPercentage` (`XX.XX%`).
   - Форматирование чисел (B/M/K): `formatNumber`.

9. **CashFlowTable**  
   `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Peers/components/CashFlowTable.tsx`

   - Форматирование чисел (B/M/K) для показателей cash flow.
   - Трансформация данных по символам в табличный формат.

10. **DividendsTable**  
    `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Peers/components/DividendsTable.tsx`

    - Форматирование чисел: `formatNumber`.
    - Форматирование дивидендных процентов: `formatPercentage`.
    - Маппинг структуры дивидендов по символам в табличный вид.

11. **AnnualizedReturnTable**  
    `src/UI/pages/TopHalalStock/components/TopHalalStockInfo/components/Peers/components/AnnualizedReturnTable.tsx`

    - Форматирование годовой доходности в проценты: `formatPercentage`.
    - Сборка строк по периодам (`1Y/3Y/5Y/...`) и символам.

### 5. TopHalalStock Table

12. **TopHalalStockTable**  
    `src/UI/pages/TopHalalStock/components/TopHalalStockTable/TopHalalStockTable.tsx`

    - Форматирование изменения цены: `formattedChange` (`+1.23%` / `-1.23%`).
    - Форматирование консенсус-цены: `formattedTargetConsensus` (`$150.00`).
    - Форматирование рейтинга: `formattedRanking` (`8.5/10`).
    - Трансформация `TopHalalStockData` в данные для таблицы (колонки, строки).

---

Эти компоненты — кандидаты на вынесение бизнес-логики (форматирование, агрегирование, расчеты) на бекенд через:

- добавление параметра `?formatted=true` к существующим endpoint’ам или
- создание отдельных BFF/aggregation endpoint’ов, возвращающих уже подготовленные к отображению поля.
