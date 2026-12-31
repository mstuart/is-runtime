export const isBun = globalThis.Bun !== undefined && globalThis.Bun !== null;

export const isDeno = globalThis.Deno !== undefined && globalThis.Deno !== null;

export const isNode =
  globalThis.process?.versions?.node !== undefined && !isBun && !isDeno;

export const isEdgeLight =
  globalThis.EdgeRuntime === undefined
    ? false
    : typeof globalThis.EdgeRuntime === "string";

export const isCloudflareWorkers =
  globalThis.caches !== undefined && globalThis.HTMLRewriter !== undefined;

export const isServiceWorker =
  typeof globalThis.ServiceWorkerGlobalScope === "function" &&
  globalThis instanceof globalThis.ServiceWorkerGlobalScope;

export const isBrowser =
  // biome-ignore lint/suspicious/noUnnecessaryConditions: DOM globals vary by runtime despite their ambient types.
  globalThis.window !== undefined &&
  globalThis.document !== undefined &&
  !isNode;

export default function detectRuntime() {
  if (isBun) {
    return "bun";
  }

  if (isDeno) {
    return "deno";
  }

  if (isEdgeLight) {
    return "edge-light";
  }

  if (isCloudflareWorkers) {
    return "cloudflare-workers";
  }

  if (isServiceWorker) {
    return "service-worker";
  }

  if (isNode) {
    return "node";
  }

  if (isBrowser) {
    return "browser";
  }

  return "unknown";
}
