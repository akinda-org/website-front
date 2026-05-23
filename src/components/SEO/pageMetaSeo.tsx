import { useEffect } from "react";
import { SEO_CONFIG } from "./constants";
import { getPageSEO, type PageSEOKey } from "./pageSEO";
import { applySEO, DEFAULT_SEO, SEO } from "./SEO";

const toSeoProps = (page: PageSEOKey) => {
  const config = getPageSEO(page);
  if (!config) return null;

  return {
    title: config.title,
    description: config.description,
    keywords: config.keywords,
    image: config.ogImage,
    url: config.canonical ?? SEO_CONFIG.siteUrl,
    type: config.ogType ?? SEO_CONFIG.ogType,
    author: DEFAULT_SEO.author,
  };
};

export function usePageSEO(page: PageSEOKey) {
  useEffect(() => {
    const seo = toSeoProps(page);
    if (!seo) return;
    applySEO(seo);
  }, [page]);

  useEffect(() => {
    return () => {
      applySEO(DEFAULT_SEO);
    };
  }, []);
}

export function PageSEO({ page }: { page: PageSEOKey }) {
  const seo = toSeoProps(page);
  if (!seo) return null;

  return <SEO {...seo} />;
}
