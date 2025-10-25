# SEO Components

This directory contains components and utilities for managing SEO (Search Engine Optimization) for the Akinda platform.

## Components

### SEO Component

The `SEO` component dynamically updates meta tags for better SEO. It manages:

- Title tags
- Meta descriptions
- Keywords
- Open Graph tags (Facebook)
- Twitter Card tags
- Canonical URLs
- Theme colors

**Usage:**

```tsx
import { SEO } from "./components/SEO";

function MyPage() {
  return (
    <>
      <SEO
        title="My Page Title | Akinda"
        description="Description of my page"
        keywords="keyword1, keyword2"
        url="https://akinda.com/my-page"
      />
      {/* Page content */}
    </>
  );
}
```

### StructuredData Component

The `StructuredData` component adds JSON-LD structured data to help search engines understand the content.

**Supported types:**

- `Organization` - Company/organization information
- `WebSite` - Website information with search functionality
- `Article` - Article/blog post information
- `BreadcrumbList` - Navigation breadcrumbs

**Usage:**

```tsx
import { StructuredData } from "./components/SEO";

function ArticlePage() {
  return (
    <>
      <StructuredData
        type="Article"
        data={{
          headline: "Article Title",
          description: "Article description",
          datePublished: "2024-01-01",
        }}
      />
      {/* Article content */}
    </>
  );
}
```

## Constants

### SEO_CONFIG

Global SEO configuration including:

- Site name
- Site URL
- Default image
- Default description
- Default keywords
- Author
- Twitter handle
- Language

### PAGE_SEO

Pre-configured SEO data for different pages:

- `home` - Homepage
- `stockAnalyses` - Stock analyses page
- `reports` - Reports page
- `portfolios` - Portfolio management page
- `academy` - Academy/education page
- `articles` - Articles page
- `webinars` - Webinars page
- `users` - User management page

**Usage:**

```tsx
import { PAGE_SEO } from "./components/SEO";

function StockAnalysesPage() {
  return (
    <>
      <SEO {...PAGE_SEO.stockAnalyses} />
      {/* Page content */}
    </>
  );
}
```

## Best Practices

1. **Always include SEO component** on each page for better search engine indexing
2. **Use PAGE_SEO** for consistent SEO across similar pages
3. **Customize SEO** for specific pages with unique content
4. **Keep descriptions** under 160 characters for optimal display
5. **Use relevant keywords** naturally in title and description
6. **Include Open Graph and Twitter tags** for better social media sharing

## Implementation

The SEO implementation includes:

- **Dynamic meta tags** managed via native DOM API
- **Open Graph tags** for Facebook/LinkedIn sharing
- **Twitter Card tags** for Twitter sharing
- **JSON-LD structured data** for rich search results
- **Theme color** for mobile browsers
- **Favicon** (Logomark.png) for browser tabs
- **Apple touch icon** for iOS devices

## Files

- `SEO.tsx` - Main SEO component for meta tags
- `StructuredData.tsx` - Component for JSON-LD structured data
- `constants.ts` - SEO configuration and page-specific settings
- `index.ts` - Barrel export for all SEO components
