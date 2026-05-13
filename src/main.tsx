import "./i18n/i18n";
import "./utils/suppressStripeTelemetryConsole";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./theme/theme.css";
import App from "./App.tsx";
import { ThemeProvider } from "./theme/ThemeContext";
import { setupChunkErrorHandler } from "./utils/chunkErrorHandler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "antd/dist/reset.css";
import { AuthProvider } from "./api/auth/AuthProvider.tsx";
import { App as AntApp } from "antd";
import { NuqsAdapter } from "nuqs/adapters/react-router";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { I18nAntdProvider } from "./i18n/I18nAntdProvider";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 0,
    },
  },
});
// test indexing on deploy

// Handle chunk load errors before ErrorBoundary mounts
setupChunkErrorHandler();

// Clean cache-busting param from URL after reload
if (
  typeof window !== "undefined" &&
  window.location.search.includes("_refresh=")
) {
  const url = new URL(window.location.href);
  url.searchParams.delete("_refresh");
  window.history.replaceState({}, "", url.pathname + url.search);
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

console.log(`ENV VARIABLS <<<${JSON.stringify(import.meta.env, null, 2)}>>> `);

const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AntApp>
            <ThemeProvider>
              <I18nAntdProvider>
                <NuqsAdapter>
                  <App />
                </NuqsAdapter>
              </I18nAntdProvider>
            </ThemeProvider>
          </AntApp>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
