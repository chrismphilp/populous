import { expect, test, type Locator } from "@playwright/test";
import { PopulationScale, QuizRules } from "../src/quiz/rules";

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

test("the home screen shows the winter outpost, waving flag and surveyor", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".globe canvas")).toBeVisible();
  await expect(page.locator(".outpost")).toBeVisible();
  await expect(page.locator(".surveyor")).toBeVisible();
  await expect(page.getByText(/5 questions|5,000 points/)).toHaveCount(0);
  const resources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((resource) => new URL(resource.name).pathname)
  );
  expect(resources).toEqual(expect.arrayContaining([
    "/art/globe.png",
    "/art/cloudscape.png",
    "/art/surveyor.png",
    "/art/outpost.png",
    "/art/snowman-and-hat.png",
    "/art/flag.png",
  ]));
});

test("the globe keeps its home position as each countdown appears and disappears", async ({ page }) => {
  await page.goto("/");
  const globe = page.locator(".globe canvas");
  const home = await globe.boundingBox();
  if (!home) throw new Error("Home globe is missing");
  const timer = page.getByRole("timer");
  await page.getByRole("button", { name: "Start Game" }).click();

  for (let round = 1; round <= QuizRules.QuestionsPerDay; round++) {
    await expect(timer).toBeVisible();
    expect(await globe.boundingBox()).toEqual(home);
    expect(await timer.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(home.y);
    await page.getByRole("button", { name: "Lock In" }).click();
    await expect(timer).toHaveCount(0);
    if (round === QuizRules.QuestionsPerDay) break;
    await expect(page.getByRole("status")).toBeVisible();
    expect(await globe.boundingBox()).toEqual(home);
    await page.getByRole("button", { name: "Next Question" }).click();
  }

  await page.getByRole("button", { name: "Play Again" }).click();
  await expect(timer).toBeVisible();
  expect(await globe.boundingBox()).toEqual(home);
});

test("the flag and chimney smoke respect reduced motion on the home screen", async ({ page }) => {
  await page.goto("/");
  const animations = () => page.locator(".sky").evaluate((sky) =>
    sky.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName).sort()
  );
  await expect.poll(animations).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(animations).toEqual(["flutter", "rise", "rise", "rise"]);
});

test("the sprites hold their positions during play and make room for mobile controls", async ({ page, isMobile }) => {
  await page.goto("/");
  const outpost = page.locator(".outpost");
  const surveyor = page.locator(".surveyor");
  const homeOutpost = await outpost.boundingBox();
  const homeSurveyor = await surveyor.boundingBox();
  await page.getByRole("button", { name: "Start Game" }).click();
  await expect(page.getByRole("slider")).toBeVisible();
  if (isMobile) {
    await expect(outpost).toBeHidden();
    await expect(surveyor).toBeHidden();
    return;
  }
  await expect(outpost).toHaveCSS("background-image", /snowman-and-hat\.png/);
  await expect(surveyor).toHaveCSS("background-image", /surveyor\.png/);
  if (!homeOutpost || !homeSurveyor) throw new Error("Home sprites are missing");
  expect(await outpost.boundingBox()).toEqual(homeOutpost);
  expect(await surveyor.boundingBox()).toEqual(homeSurveyor);
  const viewport = page.viewportSize()!;
  expect(homeSurveyor.x).toBeGreaterThan(viewport.width / 2);
  expect(homeSurveyor.y + homeSurveyor.height).toBeGreaterThan(viewport.height * 0.73);
});

test("Populous rotates the globe without moving the population line", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page).toHaveTitle(/Populous/);
  await expect(page.getByRole("heading", { name: "Populous" })).toBeVisible();

  const globe = page.locator(".globe canvas");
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
  const globe = page.locator(".globe canvas");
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
