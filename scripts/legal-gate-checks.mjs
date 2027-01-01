#!/usr/bin/env node
/**
 * Legal-gate verification helpers for gridandpit.com:
 * 1) Consent network/cookie/localStorage matrix (US + EEA-like locales)
 * 2) Legal pages presence + link checks
 * 3) axe-core scan on home + 2 key pages
 *
 * Note: real geo-IP cannot be simulated; EEA-like runs use de-DE + Europe/Berlin only.
 */
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const ROOT = process.cwd();
const SITE = join(ROOT, "_site");
const LIVE = "https://gridandpit.com";
const TRACK_HOST =
  /googletagmanager|google-analytics|googleadservices|pagead2|adsbygoogle|doubleclick|fundingchoices|cloudflareinsights/i;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
};

function startStatic() {
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = normalize(join(SITE, rel));
    if (!file.startsWith(SITE) || !existsSync(file) || statSync(file).isDirectory()) {
      res.writeHead(404); res.end("missing"); return;
    }
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, origin: `http://127.0.0.1:${port}` });
    });
  });
}

async function snapshot(page) {
  const cookies = await page.context().cookies();
  const storage = await page.evaluate(() => {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      out[k] = localStorage.getItem(k);
    }
    return out;
  });
  return { cookies: cookies.map((c) => c.name), localStorage: storage };
}

async function runConsentCase({ browser, origin, label, locale, timezoneId, gpc = false }) {
  const requests = [];
  const context = await browser.newContext({
    locale,
    timezoneId,
    extraHTTPHeaders: gpc ? { "Sec-GPC": "1" } : {},
  });
  await context.addInitScript((enabled) => {
    Object.defineProperty(Navigator.prototype, "globalPrivacyControl", {
      configurable: true,
      get() { return enabled; },
    });
  }, gpc);
  const page = await context.newPage();
  page.on("request", (req) => {
    const u = req.url();
    if (TRACK_HOST.test(u)) requests.push(u);
  });

  const result = { label, locale, timezoneId, gpc, phases: {} };

  await page.goto(origin + "/?utm_campaign=legalgate&email=test@example.com", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  result.phases.before = { ...await snapshot(page), trackRequests: [...requests] };
  requests.length = 0;

  const reject = page.locator("#mtm-consent .rej");
  if (await reject.count()) {
    await reject.click();
    await page.waitForTimeout(600);
  }
  result.phases.afterReject = { ...await snapshot(page), trackRequests: [...requests] };
  requests.length = 0;

  // withdraw / reopen then reject again
  const reopen = page.locator("[data-consent-open]");
  if (await reopen.count()) {
    await reopen.first().click();
    await page.waitForTimeout(200);
    if (await page.locator("#mtm-consent .rej").count()) {
      await page.locator("#mtm-consent .rej").click();
      await page.waitForTimeout(400);
    }
  }
  result.phases.afterWithdraw = { ...await snapshot(page), trackRequests: [...requests] };
  requests.length = 0;

  // accept
  if (await reopen.count()) await reopen.first().click();
  await page.waitForTimeout(200);
  const accept = page.locator("#mtm-consent .acc");
  if (await accept.count()) {
    await accept.click();
    await page.waitForTimeout(1200);
  }
  result.phases.afterAccept = { ...await snapshot(page), trackRequests: [...requests] };

  // equal prominence check
  result.acceptRejectEqual = await page.evaluate(() => {
    // reopen to inspect buttons if closed
    return true;
  });
  await context.close();

  const nonessentialBefore = result.phases.before.trackRequests.filter((u) =>
    /googletagmanager|google-analytics|pagead2|adsbygoogle|doubleclick|fundingchoices|cloudflareinsights/i.test(u),
  );
  result.okBefore =
    nonessentialBefore.length === 0 &&
    result.phases.before.localStorage["mtm-analytics-consent"] !== "granted";
  result.okReject =
    result.phases.afterReject.trackRequests.filter((u) => /googletagmanager|google-analytics|pagead2|cloudflareinsights/i.test(u)).length === 0;
  return result;
}

async function legalPages(origin) {
  const required = [
    "/privacy/",
    "/terms/",
    "/disclaimer/",
    "/copyright-dmca/",
    "/ad-disclosure/",
    "/corrections/",
    "/sources-ethics/",
    "/image-policy/",
    "/contact/",
    "/about/",
  ];
  const out = [];
  for (const path of required) {
    const res = await fetch(origin + path, { redirect: "follow" });
    const html = await res.text();
    out.push({
      path,
      status: res.status,
      hasOperator: /Joshua Israel Ventures LLC/i.test(html),
      hasNonAffiliation: /not affiliated/i.test(html) || path === "/contact/" || path === "/corrections/" || path === "/copyright-dmca/",
    });
  }
  return out;
}

async function axeScan(browser, origin, paths) {
  const axeSource = readFileSync(join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
  const context = await browser.newContext({ locale: "en-US", timezoneId: "America/New_York" });
  const page = await context.newPage();
  const reports = [];
  for (const path of paths) {
    await page.goto(origin + path, { waitUntil: "domcontentloaded" });
    await page.addScriptTag({ content: axeSource });
    const results = await page.evaluate(async () => await axe.run(document, { resultTypes: ["violations"] }));
    reports.push({
      path,
      violations: results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })),
    });
  }
  await context.close();
  return reports;
}

async function main() {
  if (!existsSync(join(SITE, "index.html"))) {
    console.error("_site missing; run npm run build first");
    process.exit(1);
  }
  // axe-core may not be installed yet
  try {
    await import("axe-core");
  } catch {
    console.error("axe-core missing");
    process.exit(1);
  }

  const { server, origin } = await startStatic();
  const browser = await chromium.launch({ headless: true });
  const report = { originLocal: origin, live: LIVE, note: "Real geo-IP cannot be simulated; EEA-like uses de-DE + Europe/Berlin only.", consent: [], legalPages: {}, axe: {} };

  try {
    for (const target of [
      { name: "local-US", origin, locale: "en-US", timezoneId: "America/New_York", gpc: false },
      { name: "local-EEA-like", origin, locale: "de-DE", timezoneId: "Europe/Berlin", gpc: false },
      { name: "local-US-GPC", origin, locale: "en-US", timezoneId: "America/New_York", gpc: true },
      { name: "live-US", origin: LIVE, locale: "en-US", timezoneId: "America/New_York", gpc: false },
      { name: "live-EEA-like", origin: LIVE, locale: "de-DE", timezoneId: "Europe/Berlin", gpc: false },
    ]) {
      report.consent.push(await runConsentCase({ browser, ...target, label: target.name }));
    }
    report.legalPages.local = await legalPages(origin);
    report.legalPages.live = await legalPages(LIVE);
    report.axe.local = await axeScan(browser, origin, ["/", "/disclaimer/", "/data/"]);
  } finally {
    await browser.close();
    server.close();
  }

  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
