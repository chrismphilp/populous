import { expect, test, type Locator } from "@playwright/test";
import { PopulationScale } from "../src/quiz/rules";

function frame(globe: Locator) {
  return globe.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
}

async function expectRotation(globe: Locator) {
  await expect.poll(() => globe.evaluate((canvas: HTMLCanvasElement) => {
    const context = canvas.getContext("2d");
    return context?.getImageData(canvas.width / 2, canvas.height / 2, 1, 1).data[3];
  })).toBe(255);
  const first = await frame(globe);
  await expect.poll(async () => (await frame(globe)) !== first).toBe(true);
}

test("the landing page shows the globe without loading the scene sprites", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  const resources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((resource) => new URL(resource.name).pathname)
  );
  expect(resources).toContain("/art/globe.png");
  expect(resources).not.toContain("/art/sunship.png");
  expect(resources).not.toContain("/art/outpost.png");
  expect(resources).not.toContain("/art/surveyor.png");
});

test("Populous rotates the globe without moving the population line", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page).toHaveTitle(/Populous/);
  await expect(page.getByRole("heading", { name: "Populous" })).toBeVisible();

  const globe = page.locator("canvas");
  await expectRotation(globe);
  await page.getByRole("button", { name: "Start Game" }).click();
  const half = String(PopulationScale.Maximum / 2);
  await page.getByRole("textbox").fill(half);
  const level = () => page.locator("canvas + div").evaluate((mask: HTMLElement) => mask.style.bottom);
  expect(await level()).toBe("50%");
  await expectRotation(globe);
  expect(await level()).toBe("50%");
  await expect(page.getByRole("slider")).toHaveValue(half);
});

test("changing the reduced motion preference pauses rotation", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const globe = page.locator("canvas");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expectRotation(globe);
  await page.emulateMedia({ reducedMotion: "reduce" });
  // The browser delivers the media change independently of the animation clock.
  await expect.poll(async () => {
    const paused = await frame(globe);
    await page.clock.fastForward(2_000);
    return (await frame(globe)) === paused;
  }).toBe(true);
});
