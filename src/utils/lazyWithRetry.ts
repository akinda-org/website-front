import { lazy, type LazyExoticComponent, type ComponentType } from "react";

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

type ModuleWithDefault = { default: ComponentType<Record<string, unknown>> };

/**
 * Checks if the error is a chunk loading error (404 after deploy, network failure, etc.)
 */
function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.toLowerCase();
  return (
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("loading chunk") ||
    message.includes("loading css chunk") ||
    message.includes("chunkloaderror") ||
    message.includes("importing a module script failed") ||
    message.includes("error loading dynamically imported module") ||
    error.name === "ChunkLoadError"
  );
}

/**
 * Wraps dynamic import with retry logic for chunk load errors.
 * After deploy, old chunks return 404 — retry gives time for cache to clear.
 */
function retryImport(
  importFn: () => Promise<ModuleWithDefault>,
  retriesLeft = MAX_RETRIES
): Promise<ModuleWithDefault> {
  return importFn().catch((error) => {
    if (isChunkLoadError(error) && retriesLeft > 0) {
      return new Promise<ModuleWithDefault>((resolve, reject) => {
        setTimeout(() => {
          retryImport(importFn, retriesLeft - 1).then(resolve).catch(reject);
        }, RETRY_DELAY_MS);
      });
    }
    throw error;
  });
}

/**
 * Lazy component with retry on chunk load failure.
 * Use instead of React.lazy() to handle 404s after production deploy.
 */
export function lazyWithRetry(
  importFn: () => Promise<ModuleWithDefault>
): LazyExoticComponent<ComponentType<Record<string, unknown>>> {
  return lazy(() => retryImport(importFn));
}
