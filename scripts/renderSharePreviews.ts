import { chromium } from "@playwright/test";
import { previewImages } from "../src/app/metadata";
import { StorageKey } from "../src/quiz/storageKey";
import { Theme } from "../src/quiz/theme";
import { renderIcons } from "./renderIcons";

// Reframe the actual landing scene. Keep the logo and Earth inside the
// central square even when a messaging app crops the wide card itself.
const framing = `
  .toolbar, .landing p, .game-button { display: none; }
  .stage { grid-template-rows: 178px 310px 1fr; }
  .landing header { padding-bottom: 28px; }
  .landing h1 { width: 518px; max-width: none; }
  .scene { --globe: 310px; }
  .globe { filter: brightness(1.2) saturate(1.09); }

  .sky { --ground: 14%; --side: 438px; --outpost-width: 326px; --surveyor-width: 264px; }
  .cloudscape { height: 320px; }
  .horizon { height: 63px; }
  .surveyor { right: 12px; }
  .howling-wolf { right: 352px; }
  .stars { top: 26px; height: 70%; }

  /* Pause the three chimney puffs at distinct heights. */
  .outpost .smoke { animation: rise 3.9s -0.4s linear paused !important; }
  .outpost .smoke:nth-child(2) { animation-delay: -1.7s !important; }
  .outpost .smoke:nth-child(3) { animation-delay: -3s !important; }

  @media (aspect-ratio: 1/1) {
    .sky { --side: 243px; --outpost-width: 224px; --surveyor-width: 208px; }
    .howling-wolf { right: 223px; }
    .cloudscape { height: 235px; }
  }
`;

const port = process.argv[2] ?? "3000";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.addInitScript(
    ({ key, theme }) => localStorage.setItem(key, theme),
    { key: StorageKey.Theme, theme: Theme.Dark },
  );
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
  await page.locator(".landing h1").waitFor();
  await page.addStyleTag({ content: framing });

  for (const { url, width, height } of previewImages) {
    await page.setViewportSize({ width, height });
    await page.locator(".game").screenshot({ path: `public${url}` });
  }
  await renderIcons(page);
} finally {
  await browser.close();
}
