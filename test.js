import test from "ava";
import detectRuntime, {
  isBrowser,
  isBun,
  isCloudflareWorkers,
  isDeno,
  isEdgeLight,
  isNode,
  isServiceWorker,
} from "./index.js";

test("detectRuntime() returns a string", (t) => {
  const result = detectRuntime();
  t.is(typeof result, "string");
});

test('detectRuntime() returns "node" in Node.js environment', (t) => {
  t.is(detectRuntime(), "node");
});

test("isNode is true in Node.js environment", (t) => {
  t.true(isNode);
});

test("isBun is false in Node.js environment", (t) => {
  t.false(isBun);
});

test("isDeno is false in Node.js environment", (t) => {
  t.false(isDeno);
});

test("isBrowser is false in Node.js environment", (t) => {
  t.false(isBrowser);
});

test("isEdgeLight is false in Node.js environment", (t) => {
  t.false(isEdgeLight);
});

test("isCloudflareWorkers is false in Node.js environment", (t) => {
  t.false(isCloudflareWorkers);
});

test("isServiceWorker is false in Node.js environment", (t) => {
  t.false(isServiceWorker);
});

test("detectRuntime is a function", (t) => {
  t.is(typeof detectRuntime, "function");
});

test("detectRuntime returns one of the known runtime strings", (t) => {
  const validRuntimes = new Set([
    "node",
    "bun",
    "deno",
    "browser",
    "cloudflare-workers",
    "service-worker",
    "edge-light",
    "unknown",
  ]);
  t.true(validRuntimes.has(detectRuntime()));
});

test("boolean flags are all booleans", (t) => {
  t.is(typeof isNode, "boolean");
  t.is(typeof isBun, "boolean");
  t.is(typeof isDeno, "boolean");
  t.is(typeof isBrowser, "boolean");
  t.is(typeof isEdgeLight, "boolean");
  t.is(typeof isCloudflareWorkers, "boolean");
  t.is(typeof isServiceWorker, "boolean");
});

test("exactly one primary runtime flag is true", (t) => {
  const trueFlags = [isNode, isBun, isDeno].filter(Boolean);
  t.is(trueFlags.length, 1);
});

test("detectRuntime() is the default export", (t) => {
  t.is(typeof detectRuntime, "function");
  t.is(detectRuntime.length, 0);
});

test.serial(
  "Node with DOM globals remains Node rather than a browser",
  async (t) => {
    const windowDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "window"
    );
    const documentDescriptor = Object.getOwnPropertyDescriptor(
      globalThis,
      "document"
    );

    try {
      Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: {},
      });
      Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {},
      });
      const isolated = await import("./index.js?test=node-with-dom");

      t.true(isolated.isNode);
      t.false(isolated.isBrowser);
      t.is(isolated.default(), "node");
    } finally {
      for (const [key, descriptor] of [
        ["window", windowDescriptor],
        ["document", documentDescriptor],
      ]) {
        if (descriptor) {
          Object.defineProperty(globalThis, key, descriptor);
        } else {
          Reflect.deleteProperty(globalThis, key);
        }
      }
    }
  }
);

test("does not identify a realm as a service worker from the constructor alone", async (t) => {
  const original = globalThis.ServiceWorkerGlobalScope;
  globalThis.ServiceWorkerGlobalScope = class ServiceWorkerGlobalScope {};

  try {
    const isolated = await import(`./index.js?test=${Date.now()}`);
    t.false(isolated.isServiceWorker);
    t.is(isolated.default(), "node");
  } finally {
    if (original === undefined) {
      globalThis.ServiceWorkerGlobalScope = undefined;
    } else {
      globalThis.ServiceWorkerGlobalScope = original;
    }
  }
});
