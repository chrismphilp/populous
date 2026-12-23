import { expect, test } from "@playwright/test";

const viewports = [
  [280, 653], [320, 568], [320, 900], [390, 844], [568, 320],
  [667, 375], [820, 1180], [1024, 768], [1440, 900], [1920, 1080],
];

test("the answer panel leaves space between the source and the fact on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 860 });
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("button", { name: "Lock In" }).click();
  const feedback = page.getByRole("status");
  await expect(feedback).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const source = await feedback.getByRole("link").boundingBox();
  const fact = await feedback.locator("p").filter({ hasText: "Did you know?" }).boundingBox();
  if (!source || !fact) throw new Error("Missing source or fact");
  expect(fact.y - (source.y + source.height)).toBeGreaterThanOrEqual(16);
});

test("the source, fact and next button fit without clipping long answers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await page.getByRole("textbox").fill("888888888");
  await page.getByRole("button", { name: "Lock In" }).click();
  const feedback = page.getByRole("status");
  const publisher = feedback.getByRole("link").locator("span");
  const next = page.getByRole("button", { name: "Next Question" });
  await expect(publisher).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  // Exercise wrapping independently of which quiz is scheduled today.
  await publisher.evaluate((label) => { label.textContent = "World Population Pyramid"; });
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    const size = width + "x" + height;
    const label = await publisher.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        overflow: style.overflow,
        leading: parseFloat(style.lineHeight) / parseFloat(style.fontSize),
        fits: el.scrollWidth <= el.clientWidth + 1,
      };
    });
    expect(label.overflow, size).toBe("visible");
    expect(label.leading, size).toBeGreaterThanOrEqual(1.25);
    expect(label.fits, size).toBe(true);
    await expect(feedback, size).toBeInViewport({ ratio: 1 });
    await expect(next, size).toBeInViewport({ ratio: 1 });
    const fits = await next.locator("span").evaluate((el) =>
      el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
    );
    expect(fits, size).toBe(true);
  }
});

test("help and statistics fit in portrait and landscape", async ({ page }) => {
  await page.goto("/");
  for (const name of ["How to play", "Statistics"]) {
    await page.getByRole("button", { name }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      const fits = await dialog.evaluate((el) =>
        el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1
      );
      expect(fits, name + " at " + width + "x" + height).toBe(true);
    }
    await dialog.getByRole("button", { name: /Close/ }).click();
  }
});
