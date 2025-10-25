import { useEffect } from "react";

interface StructuredDataProps {
  type?: "Organization" | "WebSite" | "Article" | "BreadcrumbList";
  data?: Record<string, any>;
}

export const StructuredData = ({
  type = "Organization",
  data,
}: StructuredDataProps) => {
  useEffect(() => {
    let defaultData: Record<string, any> = {};

    switch (type) {
      case "Organization":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Akinda",
          url: "https://akinda.com",
          logo: "https://akinda.com/Logomark.png",
          description:
            "Akinda - Halal investment platform specializing in stock analysis, portfolio management, and financial insights.",
          sameAs: [
            // Add social media links here when available
          ],
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "Customer Service",
          },
        };
        break;

      case "WebSite":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Akinda",
          url: "https://akinda.com",
          description:
            "Akinda - Halal investment platform specializing in stock analysis, portfolio management, and financial insights.",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://akinda.com/search?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        };
        break;

      case "Article":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: data?.title || "Akinda - Halal Investment Platform",
          description: data?.description || "Halal investment platform",
          author: {
            "@type": "Organization",
            name: "Akinda",
          },
          publisher: {
            "@type": "Organization",
            name: "Akinda",
            logo: {
              "@type": "ImageObject",
              url: "https://akinda.com/Logomark.png",
            },
          },
        };
        break;

      default:
        break;
    }

    const mergedData = { ...defaultData, ...data };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify(mergedData);
    script.id = `structured-data-${type}`;

    // Remove existing script if any
    const existingScript = document.getElementById(`structured-data-${type}`);
    if (existingScript) {
      existingScript.remove();
    }

    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [type, data]);

  return null;
};
