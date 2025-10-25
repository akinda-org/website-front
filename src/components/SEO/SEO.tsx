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

export const SEO = ({
  title = "Akinda - Halal Investment Platform | Stock Analysis & Portfolio Management",
  description = "Akinda - Halal investment platform specializing in stock analysis, portfolio management, and financial insights. Discover halal stocks, expert analysis, and build a compliant investment portfolio.",
  keywords = "halal stocks, islamic finance, halal investing, stock analysis, portfolio management, halal investments, Sharia-compliant stocks, financial analysis, investment platform",
  image = "/Logomark.png",
  url = "https://akinda.com/",
  type = "website",
  author = "Akinda",
}: SEOProps) => {
  useEffect(() => {
    // Update title
    document.title = title;

    // Helper function to update or create meta tag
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

    // Update Twitter tags
    updateMetaTag("twitter:title", title);
    updateMetaTag("twitter:description", description);
    updateMetaTag("twitter:image", image);
    updateMetaTag("twitter:url", url);
  }, [title, description, keywords, image, url, type, author]);

  return null;
};
