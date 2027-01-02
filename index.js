/** @param {unknown} value */
const isPresent = (value) => value !== undefined && value !== null;

export const isBun = isPresent(globalThis.Bun);

export const isDeno = isPresent(globalThis.Deno);

const nodeVersion = globalThis.process?.versions?.node;

export const isNode =
  typeof nodeVersion === "string" &&
  nodeVersion.length > 0 &&
  !isBun &&
  !isDeno;

export const isEdgeLight =
  globalThis.EdgeRuntime === undefined
    ? false
    : typeof globalThis.EdgeRuntime === "string";

export const isCloudflareWorkers =
  isPresent(globalThis.caches) && typeof globalThis.HTMLRewriter === "function";

export const isServiceWorker =
  typeof globalThis.ServiceWorkerGlobalScope === "function" &&
  globalThis instanceof globalThis.ServiceWorkerGlobalScope;

export const isBrowser =
  isPresent(globalThis.window) && isPresent(globalThis.document) && !isNode;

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
