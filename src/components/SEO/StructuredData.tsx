import { useEffect } from "react";

interface StructuredDataProps {
  type?: "Organization" | "WebSite" | "Article" | "BreadcrumbList" | "FAQPage" | "Course" | "FinancialService";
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
      case "FinancialService":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "FinancialService",
          name: "Akinda",
          alternateName: "Akinda Halal Investment Platform",
          url: "https://akinda.io",
          logo: "https://akinda.io/Logomark.png",
          description:
            "Akinda is a Halal investment platform offering stock analysis, portfolio management, and insights for ethical investments in financial markets.",
          sameAs: [
            // Add social media links here when available
            "https://www.linkedin.com/company/akinda",
            "https://twitter.com/akinda",
          ],
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "Customer Service",
            availableLanguage: ["English"],
          },
          address: {
            "@type": "PostalAddress",
            addressCountry: "US",
          },
          foundingDate: "2020",
          keywords: "halal stocks, islamic finance, halal investing, stock analysis, portfolio management",
        };
        break;

      case "WebSite":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Akinda",
          url: "https://akinda.io",
          description:
            "Akinda - Halal investment platform specializing in stock analysis, portfolio management, and financial insights.",
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: "https://akinda.io/search?q={search_term_string}",
            },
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
            "@type": "Person",
            name: data?.author || "Akinda",
          },
          publisher: {
            "@type": "Organization",
            name: "Akinda",
            logo: {
              "@type": "ImageObject",
              url: "https://akinda.io/Logomark.png",
            },
          },
          datePublished: data?.datePublished || new Date().toISOString(),
          dateModified: data?.dateModified || new Date().toISOString(),
          image: data?.image || "https://akinda.io/Logomark.png",
          mainEntityOfPage: {
            "@type": "WebPage",
            "@id": data?.url || "https://akinda.io",
          },
        };
        break;

      case "BreadcrumbList":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: data?.items || [],
        };
        break;

      case "FAQPage":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: data?.faqs || [],
        };
        break;

      case "Course":
        defaultData = {
          "@context": "https://schema.org",
          "@type": "Course",
          name: data?.name || "Akinda Investment Academy",
          description: data?.description || "Learn about halal investing and portfolio management",
          provider: {
            "@type": "Organization",
            name: "Akinda",
          },
          url: data?.url || "https://akinda.io/academy",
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
