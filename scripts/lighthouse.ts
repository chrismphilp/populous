import { execFile } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { chromium } from "@playwright/test";
import type { Result } from "lighthouse";
import next from "next";

enum Profile {
  Mobile = "mobile",
  Desktop = "desktop",
}

async function audit(url: string, profile: Profile) {
  const output = `.lighthouse/${profile}`;
  const command = fileURLToPath(import.meta.resolve("lighthouse/cli/index.js"));
  const args = [
    command,
    url,
    "--quiet",
    "--chrome-flags=--headless",
    "--no-enable-error-reporting",
    "--output=html",
    "--output=json",
    `--output-path=${output}`,
  ];
  if (profile === Profile.Desktop) args.push("--preset=desktop");

  await promisify(execFile)(process.execPath, args, {
    env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() },
  });

  const report: Result = JSON.parse(await readFile(`${output}.report.json`, "utf8"));
  const scores: Record<string, number> = {};
  for (const { title, score } of Object.values(report.categories)) {
    if (score !== null) scores[title] = Math.round(score * 100);
  }
  console.log(`${profile} report saved to ${output}.report.html`);
  return scores;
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
  const mobile = await audit(url, Profile.Mobile);
  const desktop = await audit(url, Profile.Desktop);
  console.table({ mobile, desktop });
} finally {
  server.close();
  await app.close();
}
