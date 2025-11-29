import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "antd/dist/reset.css";
import { AuthProvider } from "./api/auth/AuthProvider.tsx";
import { App as AntApp } from "antd";
import { NuqsAdapter } from "nuqs/adapters/react-router";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 0,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AntApp>
          <NuqsAdapter>
            <App />
          </NuqsAdapter>
        </AntApp>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>
);
