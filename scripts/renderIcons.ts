import { writeFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { packFavicon } from "./packFavicon";

// Keep the night globe from the share cards. The home screen icon needs an
// opaque sky while the tab icon sits directly on the browser's own background.
export async function renderIcons(page: Page) {
  await page.addStyleTag({ content: `
    .landing, .sky > div, .howling-wolf, .footprints { display: none; }
    .game { width: 180px; height: 180px; min-height: 0; }
    .stage { grid-template-rows: 0 1fr 0; }
    .scene { --globe: 142px; }
    .sky { --ground: 0%; height: 144%; }
    .stars { width: 150%; height: 100%; left: -40%; top: -50px; }
    .city-lights path { vector-effect: non-scaling-stroke; stroke-width: 1.15; stroke-opacity: .61; }
  ` });
  const homeScreen = await page.locator(".game").screenshot();

  await page.addStyleTag({ content: `
    body { background: transparent; }
    .sky { opacity: 0; }
    .globe { filter: brightness(1.32) contrast(1.2) saturate(.9); }
  ` });
  const globe = page.locator(".globe");
  const frames = [];
  for (const size of [16, 32, 48]) {
    await globe.evaluate((element, pixels) => element.style.setProperty("width", `${pixels}px`), size);
    const png = await globe.screenshot({ omitBackground: true });
    frames.push({ size, png });
  }

  await writeFile("src/app/favicon.ico", packFavicon(frames));
  await writeFile("src/app/apple-icon.png", homeScreen);
}
