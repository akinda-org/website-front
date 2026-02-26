# DashboardFilter Component

Компонент фильтрации для Dashboard с использованием nuqs для управления состоянием через URL.

## Особенности

- **URL State Management**: Использует nuqs для сохранения фильтров в URL
- **Date Range Picker**: Выбор произвольного диапазона дат или быстрых фильтров (Today, Week, Month, Year)
- **Compare Options**: Сравнение с предыдущим периодом, предыдущим годом или без сравнения
- **Persistent Filters**: Фильтры сохраняются при переходе между страницами

## Использование

```tsx
import { DashboardFilter } from "../../components/DashboardFilter";

const Page = () => {
  const handleFiltersChange = () => {
    console.log("Filters changed");
    // Refetch data or update UI
  };

  return <DashboardFilter onFiltersChange={handleFiltersChange} />;
};
```

## URL Parameters

Фильтры сохраняются в URL с использованием следующих параметров:

- `filter`: Тип фильтра (today, week, month, year, daterange)
- `start_date`: Начальная дата для daterange (YYYY-MM-DD)
- `end_date`: Конечная дата для daterange (YYYY-MM-DD)
- `compare`: Опция сравнения (none, previous_period, previous_year)

## Примеры URL

```
/dashboard?filter=month&compare=previous_period
/dashboard?filter=daterange&start_date=2026-01-01&end_date=2026-01-31&compare=none
/dashboard?filter=week&compare=previous_year
```

## Чтение фильтров на других страницах

```tsx
import { useQueryStates, parseAsString } from "nuqs";

const OtherPage = () => {
  const [filterState] = useQueryStates({
    filter: parseAsString.withDefault("month"),
    start_date: parseAsString,
    end_date: parseAsString,
  });

  // Use filterState to fetch data
  const { data } = useSomeData(filterState);

  return <div>...</div>;
};
```

