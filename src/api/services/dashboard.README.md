# Dashboard API Service

Сервис для работы с Dashboard API endpoint.

## Endpoint

```
GET /dashboard/stats
```

## Использование

### Базовый пример

```tsx
import { useDashboardStats } from "../../../api/services/dashboard.hooks";

const DashboardPage = () => {
  const { data, isLoading, error } = useDashboardStats();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading data</div>;

  return <div>{data.data.user_stats.total_users}</div>;
};
```

### С фильтрами

```tsx
import { useDashboardStats } from "../../../api/services/dashboard.hooks";

const DashboardPage = () => {
  const { data, isLoading, error } = useDashboardStats({
    filter: "month",
  });

  // или с daterange
  const { data: customData } = useDashboardStats({
    filter: "daterange",
    start_date: "2026-01-01",
    end_date: "2026-01-31",
  });

  return <div>...</div>;
};
```

### Интеграция с nuqs

```tsx
import { useDashboardStats } from "../../../api/services/dashboard.hooks";
import { useQueryStates, parseAsString } from "nuqs";

const DashboardPage = () => {
  const [filterState] = useQueryStates({
    filter: parseAsString.withDefault("month"),
    start_date: parseAsString,
    end_date: parseAsString,
  });

  const { data, isLoading, error } = useDashboardStats({
    filter: filterState.filter as any,
    start_date: filterState.start_date || undefined,
    end_date: filterState.end_date || undefined,
  });

  return <div>...</div>;
};
```

## Типы данных

### DashboardStats

```typescript
interface DashboardStats {
  user_stats: UserStats;
  portfolio_stats: PortfolioStats;
  pricing_plan_stats: PricingPlanStats;
  revenue_stats: RevenueStats;
  analytics_stats: AnalyticsStats;
  notification_stats: NotificationStats;
  feature_usage_stats: FeatureUsageStats;
  system_health: SystemHealth;
}
```

## Кэширование

- **staleTime**: 5 минут - данные считаются свежими в течение 5 минут
- **gcTime**: 10 минут - данные удаляются из кэша через 10 минут неактивности

## Опции фильтров

- `today` - календарный день (сегодня)
- `week` - текущая календарная неделя (пн–вс)
- `month` - текущий календарный месяц (по умолчанию)
- `last_month` - предыдущий календарный месяц
- `year` - текущий календарный год
- `daterange` - произвольный диапазон (требуются start_date и end_date)

