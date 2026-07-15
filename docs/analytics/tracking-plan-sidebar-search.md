# Tracking Plan: Sidebar & Search (Akinda Web)

**Project:** Akinda.io (Amplitude app ID `819124`)  
**Owner:** Product / Engineering  
**Last updated:** 2026-05-21  
**SDK:** `@amplitude/unified` via `src/analytics/amplitude.ts`

---

## Naming conventions

| Rule | Value |
|------|--------|
| Event names | Title Case, verb-led (`Sidebar Section Clicked`) |
| Event properties | `snake_case` |
| User properties | `snake_case` (e.g. `user_role` for segmentation) |

Amplitude automatically attaches **device ID**, **session ID**, and **user ID** at the user/session level. We also send `user_id`, `session_id`, and `timestamp` on events for parity with this plan and easier export/debugging.

---

## User properties

| Property | Type | When set | Description |
|----------|------|----------|-------------|
| `user_role` | string | Login / session restore | Role key from auth (`super-admin`, `admin`, `user`, etc.) |

---

## Sidebar events

### `Sidebar Section Clicked`

**Category:** Navigation  
**Trigger:** User clicks a sidebar nav item (desktop or mobile drawer).  
**Implementation:** `Menu.tsx` → `trackSidebarSectionClicked`

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `section_name` | string | Yes | i18n label key (e.g. `nav.dashboard`) |
| `section_position` | number | Yes | 1-based index across all visible sidebar items for the role |
| `section_category` | string | Yes | `labelKey` of the first item in the nav group (parent section) |
| `user_id` | string | No | Amplitude user ID when logged in |
| `session_id` | string | No | Amplitude session ID |
| `timestamp` | string (ISO 8601) | Yes | Client event time |
| `page_url` | string | Yes | Full URL at click time |

---

## Search events (navbar)

All search events use `search_location: "navbar"` unless noted.

### `Search Initiated`

**Category:** Search  
**Trigger:** Debounced query is sent to the stock search API (user typed ≥1 character).  
**Implementation:** `StockSearch.tsx`

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `search_query` | string | Yes | Current input value |
| `query_length` | number | Yes | Character count |
| `search_location` | string | Yes | `"navbar"` (header / mobile header) |
| `page_url` | string | Yes | Full URL |
| `timestamp` | string (ISO 8601) | Yes | Client event time |

### `Search Result Clicked`

**Category:** Search  
**Trigger:** User selects a result from the dropdown (click or Enter).  
**Implementation:** `StockSearch.tsx`

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `search_query` | string | Yes | Query at time of click |
| `result_clicked` | string | Yes | Stock symbol selected |
| `result_position` | number | Yes | 1-based index in results list |
| `time_to_click_ms` | number | Yes | Ms from first character in session to click |
| `search_location` | string | Yes | `"navbar"` |
| `page_url` | string | Yes | Full URL |
| `timestamp` | string (ISO 8601) | Yes | Client event time |

### `Search Abandoned`

**Category:** Search  
**Trigger:** User closes search (click outside / blur) with a non-empty query and no result selected.  
**Implementation:** `StockSearch.tsx`

| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `search_query` | string | Yes | Query when abandoned |
| `query_length` | number | Yes | Character count |
| `time_spent_ms` | number | Yes | Ms from first character to abandon |
| `search_location` | string | Yes | `"navbar"` |
| `page_url` | string | Yes | Full URL |
| `timestamp` | string (ISO 8601) | Yes | Client event time |

---

## Funnels & metrics

| Metric | Definition |
|--------|------------|
| Search-to-click conversion | Users with `Search Initiated` → `Search Result Clicked` (ordered, 30 min window) |
| Active sidebar users | Users with ≥1 `Sidebar Section Clicked` in rolling 7 days |

---

## Dashboards (Amplitude)

| Chart | Type | Config summary |
|-------|------|----------------|
| Most clicked sidebar sections | Bar, Last 30 Days | `Sidebar Section Clicked`, totals, group by `section_name` |
| Sidebar section click trends | Line, Last 30 Days | `Sidebar Section Clicked`, uniques, daily |
| Top search queries | Bar, Last 30 Days | `Search Initiated`, totals, group by `search_query` |
| Search-to-click funnel | Funnel, Last 30 Days | Initiated → Result Clicked |
| Sidebar usage by segment | Table/heatmap | `Sidebar Section Clicked` by `section_name` × `user_role` |

**Cohort:** `Active Sidebar Users` — performed `Sidebar Section Clicked` ≥1 time in last 7 days.

> Charts and the cohort are defined below. Amplitude MCP cannot save them until at least one event is ingested (deploy + smoke test in Live View). Then re-run chart creation or build them in the UI from these specs.

### Chart definitions (project `819124`)

**1. Most clicked sidebar sections** — Events Segmentation, bar, Last 30 Days  
- Event: `Sidebar Section Clicked`  
- Metric: Event totals  
- Group by event property: `section_name`

**2. Sidebar section click trends** — Events Segmentation, line, Last 30 Days  
- Event: `Sidebar Section Clicked`  
- Metric: Uniques  
- Interval: Daily

**3. Top search queries** — Events Segmentation, bar, Last 30 Days  
- Event: `Search Initiated`  
- Metric: Event totals  
- Group by event property: `search_query`

**4. Search-to-click conversion funnel** — Funnel, Last 30 Days, 30 min conversion window  
- Step 1: `Search Initiated`  
- Step 2: `Search Result Clicked`  
- Mode: ordered

**5. Sidebar usage by user segment** — Events Segmentation, table or stacked bar, Last 30 Days  
- Event: `Sidebar Section Clicked`  
- Metric: Uniques  
- Group by event property: `section_name`  
- Segment / breakdown: user property `user_role`

### Cohort: Active Sidebar Users

- Users who performed `Sidebar Section Clicked` **≥ 1** time in the **last 7 days** (rolling).

---

## QA checklist

- [ ] Click each sidebar item → `Sidebar Section Clicked` in Amplitude Live View
- [ ] Type in navbar search → `Search Initiated` (debounced)
- [ ] Select a result → `Search Result Clicked` with `time_to_click_ms`
- [ ] Click away with text in search → `Search Abandoned`
- [ ] Logged-in user has `user_role` user property
