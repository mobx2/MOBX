#!/usr/bin/env node
import { spawn } from "node:child_process";
import process from "node:process";
import { chromium } from "playwright";
import {
  createRunner,
  DEFAULT_BASE_URL,
  REPO_ROOT,
  resolveChromiumExecutable,
} from "./helpers.mjs";
import { runAllTiers } from "./tiers.mjs";

async function waitForServer(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = "unknown";
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url, { redirect: "manual" });
      if (res.status >= 200 && res.status < 500) {
        return;
      }
      lastError = `HTTP ${res.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server at ${url} did not become reachable within ${timeoutMs}ms (${lastError})`);
}

async function main() {
  const baseUrl = (process.env.BASE_URL || DEFAULT_BASE_URL).replace(/\/$/, "");
  const startServer = process.env.START_SERVER === "1";
  const executablePath = resolveChromiumExecutable();

  let serverProc = null;
  let browser = null;

  console.log("=== MOBX Portfolio Opaque-Box E2E Suite (Tiers 1-4) ===");
  console.log(`Target BASE_URL: ${baseUrl}`);
  console.log(`Chromium path:   ${executablePath || "playwright default"}`);

  try {
    if (startServer) {
      const parsed = new URL(baseUrl);
      const port = parsed.port || "3000";
      const host = parsed.hostname || "127.0.0.1";
      console.log(`Starting production Next.js server on ${host}:${port}...`);
      serverProc = spawn("npx", ["next", "start", "-H", host, "-p", port], {
        cwd: REPO_ROOT,
        stdio: ["ignore", "pipe", "pipe"],
      });
      serverProc.stderr?.on("data", (chunk) => {
        const msg = chunk.toString().trim();
        if (msg) console.error(`[next start stderr] ${msg}`);
      });
      await waitForServer(baseUrl, 25000);
    } else {
      try {
        await waitForServer(baseUrl, 3000);
      } catch (err) {
        throw new Error(
          `${err instanceof Error ? err.message : String(err)}. Start the production server first (e.g. 'npm run start') or pass START_SERVER=1.`
        );
      }
    }

    const launchOptions = {
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    };
    if (executablePath) {
      launchOptions.executablePath = executablePath;
    }
    browser = await chromium.launch(launchOptions);

    const results = [];
    const testCase = createRunner(results);
    await runAllTiers({ browser, baseUrl, testCase });

    const passed = results.filter((r) => r.status === "PASS").length;
    const failed = results.filter((r) => r.status === "FAIL").length;
    const totalMs = results.reduce((sum, r) => sum + r.durationMs, 0);

    console.log("\n=== E2E Summary ===");
    console.log(`Total: ${results.length} | Passed: ${passed} | Failed: ${failed} | Duration: ${totalMs}ms`);

    if (failed > 0) {
      console.error("\nFailed test cases:");
      for (const item of results.filter((r) => r.status === "FAIL")) {
        console.error(`  - [${item.tier}] ${item.id} (${item.description}): ${item.detail}`);
      }
      process.exitCode = 1;
    } else {
      console.log("ALL E2E TIERS PASSED (100%).");
      process.exitCode = 0;
    }
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
    if (serverProc && !serverProc.killed) {
      serverProc.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error(`\n[FATAL E2E ERROR] ${err instanceof Error ? err.stack || err.message : String(err)}`);
  process.exit(1);
});
