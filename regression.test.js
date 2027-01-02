import { execFile } from "node:child_process";
import process from "node:process";
import { promisify } from "node:util";
import test from "ava";

const execute = promisify(execFile);

test("loads the unmodified module in runtimes without Node built-ins", async (t) => {
  const script = `
    import {readFile} from 'node:fs/promises';
    import {createContext, SourceTextModule} from 'node:vm';
    const source = await readFile(new URL(${JSON.stringify(new URL("./index.js", import.meta.url).href)}), 'utf8');
    const environments = [
      {window: {}, document: {}},
      {window: {}, document: {}, ServiceWorkerGlobalScope: null},
      {EdgeRuntime: 'edge-runtime'},
      {caches: {}, HTMLRewriter: class {}},
      {Bun: {}},
      {Deno: {}},
      {},
      {process: {versions: {node: '22.0.0'}}},
      {Bun: {}, process: {versions: {node: '22.0.0'}}},
      {Deno: {}, process: {versions: {node: '22.0.0'}}},
      {Bun: null, Deno: null, process: {versions: {node: '22.0.0'}}},
      {Bun: null, Deno: null, window: {}, document: {}},
      {window: {}, document: {}, process: {versions: {node: null}}},
      {window: {}, document: {}, process: {versions: {node: ''}}},
      {window: null, document: {}},
      {window: {}, document: null},
      {caches: {}, HTMLRewriter: null},
      {caches: null, HTMLRewriter: class {}},
    ];
    const results = [];
    const nodeFlags = [];
    for (const globals of environments) {
      const module = new SourceTextModule(source, {context: createContext(globals)});
      await module.link((specifier) => {throw new Error('Unavailable built-in: ' + specifier);});
      await module.evaluate();
      results.push(module.namespace.default());
      nodeFlags.push(module.namespace.isNode);
    }
    console.log(JSON.stringify({results, nodeFlags}));
  `;
  const { stdout } = await execute(process.execPath, [
    "--experimental-vm-modules",
    "--input-type=module",
    "--eval",
    script,
  ]);
  const { results, nodeFlags } = JSON.parse(stdout);
  t.deepEqual(results, [
    "browser",
    "browser",
    "edge-light",
    "cloudflare-workers",
    "bun",
    "deno",
    "unknown",
    "node",
    "bun",
    "deno",
    "node",
    "browser",
    "browser",
    "browser",
    "unknown",
    "unknown",
    "unknown",
    "unknown",
  ]);
  t.deepEqual(nodeFlags, [
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
    false,
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);
});
