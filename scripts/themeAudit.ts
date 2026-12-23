import { desktopConfig, startFlow, type UserFlow } from "lighthouse";
import { screenEmulationMetrics } from "lighthouse/core/config/constants.js";
import type { Page } from "puppeteer-core";
import { Theme } from "../src/quiz/theme";

export enum Profile {
  Mobile = "mobile",
  Desktop = "desktop",
}

const buttons: Record<Theme, string> = {
  [Theme.Light]: 'button[aria-label="Light mode"]',
  [Theme.Dark]: 'button[aria-label="Dark mode"]',
};

async function verifyTheme(page: Page, theme: Theme) {
  await page.waitForSelector(`${buttons[theme]}:enabled[aria-pressed="true"]`, { timeout: 5000 });
  const active = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((active ?? Theme.Light) !== theme) throw new Error(`Expected ${theme} mode`);
}

async function loadHome(flow: UserFlow, page: Page, url: string, theme: Theme) {
  // Reset the HTTP cache on both visits. Lighthouse preserves the player's localStorage.
  await flow.navigate(url, {
    name: `Load ${theme} mode`,
    disableStorageReset: false,
    skipAboutBlank: false,
    usePassiveGathering: false,
  });
  await verifyTheme(page, theme);
}

async function switchMode(page: Page, profile: Profile, theme: Theme) {
  if (profile === Profile.Mobile) await page.tap(buttons[theme]);
  else await page.click(buttons[theme]);
  await verifyTheme(page, theme);
}

export async function auditThemes(page: Page, url: string, profile: Profile) {
  const viewport = screenEmulationMetrics[profile];
  if (!viewport) throw new Error(`Missing Lighthouse viewport for ${profile}`);
  const { width, height, deviceScaleFactor, mobile } = viewport;
  const screen = { width, height, deviceScaleFactor, isMobile: mobile, hasTouch: mobile };
  await page.setViewport(screen);
  const options: UserFlow.Options = { name: `Populous themes on ${profile}` };
  if (profile === Profile.Desktop) options.config = desktopConfig;
  const flow = await startFlow(page, options);

  // DevTools throttling records real input events for Interaction to Next Paint.
  for (const [from, to] of [[Theme.Light, Theme.Dark], [Theme.Dark, Theme.Light]]) {
    await loadHome(flow, page, url, from);
    await flow.startTimespan({ name: `Switch ${from} to ${to}`, throttlingMethod: "devtools" });
    await switchMode(page, profile, to);
    await page.waitForNetworkIdle({ idleTime: 500 });
    await flow.endTimespan();
    // Lighthouse releases its device emulation at the end of a timespan.
    // The accessibility snapshot uses the current browser viewport.
    await page.setViewport(screen);
    await verifyTheme(page, to);
    await flow.snapshot({ name: `After switching to ${to}`, onlyCategories: ["accessibility"] });
  }

  await flow.startTimespan({ name: "Six consecutive switches", throttlingMethod: "devtools" });
  for (let cycle = 0; cycle < 3; cycle++) {
    await switchMode(page, profile, Theme.Dark);
    await switchMode(page, profile, Theme.Light);
  }
  await page.waitForNetworkIdle({ idleTime: 500 });
  await flow.endTimespan();
  return flow.createFlowResult();
}
