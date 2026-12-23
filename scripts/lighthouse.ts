import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { chromium } from "@playwright/test";
import { generateReport, type FlowResult, type Result } from "lighthouse";
import next from "next";
import puppeteer from "puppeteer-core";
import { auditThemes, Profile } from "./themeAudit";

function scores(report: Result) {
  const values: Record<string, number> = {};
  for (const { title, score } of Object.values(report.categories)) {
    if (score !== null) values[title] = Math.round(score * 100);
  }
  return values;
}

async function saveReports(profile: Profile, report: FlowResult) {
  const output = `.lighthouse/${profile}`;
  await writeFile(`${output}.themes.html`, generateReport(report, "html"));
  await writeFile(`${output}.themes.json`, JSON.stringify(report));

  // Keep the original light homepage reports for comparisons with older runs.
  const home = report.steps[0].lhr;
  await writeFile(`${output}.report.html`, generateReport(home, "html"));
  await writeFile(`${output}.report.json`, JSON.stringify(home));
  console.log(`${profile} report saved to ${output}.themes.html`);
}

function printMetrics(report: FlowResult) {
  const categories: Record<string, Record<string, number>> = {};
  const interactions: Record<string, Record<string, number | undefined>> = {};
  for (const { name, lhr } of report.steps) {
    if (lhr.runtimeError) throw new Error(lhr.runtimeError.message);
    if (lhr.gatherMode !== "timespan") {
      categories[name] = scores(lhr);
      continue;
    }

    interactions[name] = {
      "INP (ms)": lhr.audits["interaction-to-next-paint"].numericValue,
      "Blocking (ms)": lhr.audits["total-blocking-time"].numericValue,
      "Layout shift": lhr.audits["cumulative-layout-shift"].numericValue,
      "Transferred (bytes)": lhr.audits["total-byte-weight"].numericValue,
    };
  }
  console.table(categories);
  console.table(interactions);
}

async function audit(url: string, profile: Profile) {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH ?? chromium.executablePath(),
    headless: true,
    defaultViewport: null,
  });
  try {
    const page = await browser.newPage();
    const report = await auditThemes(page, url, profile);
    await saveReports(profile, report);
    printMetrics(report);
  } finally {
    await browser.close();
  }
}

await mkdir(".lighthouse", { recursive: true });
const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler());

try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address() as AddressInfo;
  const url = `http://127.0.0.1:${port}/`;
  await audit(url, Profile.Mobile);
  await audit(url, Profile.Desktop);
} finally {
  server.close();
  await app.close();
}
