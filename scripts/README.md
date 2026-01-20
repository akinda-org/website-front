# Akinda SEO Scripts

This directory contains scripts for SEO optimization and maintenance.

## Scripts

### `generate-sitemap.js`

Generates a dynamic sitemap.xml file that includes both static pages and dynamic content from the API.

#### Usage

```bash
# Generate sitemap with default settings
node scripts/generate-sitemap.js

# Generate with custom API URL
API_BASE_URL=https://api.akinda.io node scripts/generate-sitemap.js
```

#### What it includes

- **Static Pages**: All main navigation pages
- **Dynamic Content**: Articles, reports, webinars, and stock pages (fetched from API)
- **Metadata**: Priority, changefreq, and lastmod for each URL

#### Integration

Add this to your `package.json`:

```json
{
  "scripts": {
    "generate:sitemap": "node scripts/generate-sitemap.js",
    "prebuild": "npm run generate:sitemap",
    "build": "vite build"
  }
}
```

This will automatically generate the sitemap before each build.

#### Output

The script generates `public/sitemap.xml` which will be deployed with your app.

## Environment Variables

- `API_BASE_URL`: Base URL for your API (default: `https://api.akinda.io`)

## Future Enhancements

1. **Image Sitemap**: Add image URLs for better image SEO
2. **Video Sitemap**: Include webinar videos
3. **News Sitemap**: For timely content like market news
4. **Sitemap Index**: Split into multiple sitemaps if URLs > 50,000
5. **Gzip Compression**: Compress sitemap for faster loading

## Resources

- [Google Sitemap Documentation](https://developers.google.com/search/docs/advanced/sitemaps/overview)
- [Sitemaps XML Format](https://www.sitemaps.org/protocol.html)

