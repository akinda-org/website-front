import { useEffect } from "react";

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  author?: string;
}

const applySEO = ({
  title,
  description,
  keywords,
  image,
  url,
  type,
  author,
}: Required<Omit<SEOProps, "title" | "description">> & {
  title: string;
  description: string;
}) => {
  document.title = title;

  const updateMetaTag = (property: string, content: string) => {
      let element = document.querySelector(
        `meta[property="${property}"]`
      ) as HTMLMetaElement;
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute("property", property);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    const updateMetaName = (name: string, content: string) => {
      let element = document.querySelector(
        `meta[name="${name}"]`
      ) as HTMLMetaElement;
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute("name", name);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    const updateCanonical = (href: string) => {
      let link = document.querySelector(
        'link[rel="canonical"]',
      ) as HTMLLinkElement;
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", href);
    };

    // Update description
    updateMetaName("description", description);

    // Update keywords
    if (keywords) {
      updateMetaName("keywords", keywords);
    }

    // Update author
    if (author) {
      updateMetaName("author", author);
    }

    // Update Open Graph tags
    updateMetaTag("og:title", title);
    updateMetaTag("og:description", description);
    updateMetaTag("og:image", image);
    updateMetaTag("og:url", url);
    updateMetaTag("og:type", type);

    updateCanonical(url);

  updateMetaTag("twitter:title", title);
  updateMetaTag("twitter:description", description);
  updateMetaTag("twitter:image", image);
  updateMetaTag("twitter:url", url);
};

export const DEFAULT_SEO = {
  title:
    "Akinda - Halal Investment Platform | Stock Analysis & Portfolio Management",
  description:
    "Akinda - Halal investment platform specializing in stock analysis, portfolio management, and financial insights. Discover halal stocks, expert analysis, and build a compliant investment portfolio.",
  keywords:
    "halal stocks, islamic finance, halal investing, stock analysis, portfolio management, halal investments, Sharia-compliant stocks, financial analysis, investment platform",
  image: "/Logomark.png",
  url: "https://akinda.io/",
  type: "website",
  author: "Akinda",
} as const;

export { applySEO };

export const SEO = ({
  title = DEFAULT_SEO.title,
  description = DEFAULT_SEO.description,
  keywords = DEFAULT_SEO.keywords,
  image = DEFAULT_SEO.image,
  url = DEFAULT_SEO.url,
  type = DEFAULT_SEO.type,
  author = DEFAULT_SEO.author,
}: SEOProps) => {
  useEffect(() => {
    applySEO({ title, description, keywords, image, url, type, author });
  }, [title, description, keywords, image, url, type, author]);

  useEffect(() => {
    return () => {
      applySEO(DEFAULT_SEO);
    };
  }, []);

  return null;
};
