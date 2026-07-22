# Akinda — Web Frontend

Akinda's public web app and admin panel: a Halal-investing platform for stock
screening, portfolio tracking, market news, subscriptions, and educational
content.

> This repository is shared publicly for demonstration/portfolio purposes.
> See [`LICENSE`](./LICENSE) for usage terms.

## Tech stack

- **React 19** + **TypeScript** + **Vite**
- **Ant Design 5** for the component library, styled with **React JSS** / CSS Modules
- **TanStack Query** for server state and caching
- **React Router 7** for routing
- **Axios** for HTTP, with a small typed API layer per feature
- **Stripe** for card payments, **SnapTrade** for brokerage linking
- **Amplitude** for product analytics
- **i18next** for localization (English, Russian, Uzbek)
- **Framer Motion** for animation, **Recharts** / **Ant Design Plots** for charts
- **CKEditor 5** for rich-text content (articles, reports)

## Getting started

### Prerequisites

- Node.js 20+
- npm

### Setup

```bash
npm install
cp .env.example .env   # then fill in the values you need (see below)
npm run dev
```

The dev server runs at `http://localhost:5050` by default (see `vite.config.ts`).

### Environment variables

All configurable values are documented in [`.env.example`](./.env.example).
Nothing in the app requires a fully-configured `.env` to boot — features like
Stripe checkout, Google/Apple sign-in, and Amplitude analytics simply disable
themselves gracefully (with a console warning in dev) when their corresponding
variable is unset. The backend API base URL defaults to Akinda's public test
API when unset.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run start` | Start the dev server bound to `0.0.0.0` (useful in containers) |
| `npm run build` | Type-check and build a production bundle to `dist/` |
| `npm run build:fast` | Build without the type-check step |
| `npm run preview` | Preview the production build locally |
| `npm run lint` / `npm run lint:fix` | Run ESLint |
| `npm run type-check` | Run the TypeScript compiler without emitting output |
| `npm test` | Run the unit test suite (Vitest) |
| `npm run generate:sitemap` | Regenerate `public/sitemap.xml` (runs automatically before `build`) |

## Project structure

```
src/
├── api/            # Axios instance, auth context, per-feature API services + hooks
├── analytics/       # Amplitude wrapper and typed tracking events
├── UI/
│   ├── components/  # Reusable UI building blocks
│   ├── layouts/      # Page shells (auth layout, dashboard layout, etc.)
│   └── pages/       # Route-level page components
├── router/          # Route definitions and path constants
├── hooks/           # Shared custom hooks (auth providers, websockets, etc.)
├── i18n/, locales/  # i18next setup and translation strings
├── theme/           # Ant Design theme tokens
└── assets/          # Colors, icons, static assets
```

Additional setup notes and past investigation write-ups live in [`docs/`](./docs).

## Testing

Unit tests use [Vitest](https://vitest.dev/) with
[Testing Library](https://testing-library.com/). Run them with:

```bash
npm test
```

## Contributing

This is an internal Akinda project. If you've been given write access,
please follow the conventions in [`.cursorrules`](./.cursorrules) and open a
pull request for review.
