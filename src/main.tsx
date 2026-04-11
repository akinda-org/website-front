import "./utils/suppressStripeTelemetryConsole";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { setupChunkErrorHandler } from "./utils/chunkErrorHandler";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "antd/dist/reset.css";
import { AuthProvider } from "./api/auth/AuthProvider.tsx";
import { App as AntApp } from "antd";
import { NuqsAdapter } from "nuqs/adapters/react-router";
import { ErrorBoundary } from "./components/ErrorBoundary";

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

const root = createRoot(rootElement);

root.render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <AntApp>
            <NuqsAdapter>
              <App />
            </NuqsAdapter>
          </AntApp>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
