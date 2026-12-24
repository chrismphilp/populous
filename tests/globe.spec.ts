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
  await expect(page.locator(".landing p")).toHaveText(
    "5 questions, 30s each, closer answers score more",
  );
  await expect(page.locator(".globe canvas")).toBeVisible();
  await expect(page.locator(".outpost")).toBeVisible();
  await expect(page.locator(".surveyor")).toBeVisible();
  await expect(page.getByText(/^5 questions$|5,000 points/)).toHaveCount(0);
  const resources = await page.evaluate(() =>
    performance.getEntriesByType("resource").map((resource) => new URL(resource.name).pathname)
  );
  expect(resources).toEqual(expect.arrayContaining([
    "/art/globe.webp",
    "/art/atmosphere.webp",
    "/art/cloudscape.png",
    "/art/surveyor.png",
    "/art/outpost.png",
    "/art/snowman-and-hat.png",
    "/art/flag.png",
    "/art/wolf-sleigh.png",
  ]));
  expect(resources.filter((path) => path === "/art/cloudscape.png")).toHaveLength(1);
  expect(resources).not.toContain("/art/world.webp");
});

test("the globe keeps its home position as each countdown appears and disappears", async ({ page }) => {
  await page.goto("/");
  const globe = page.locator(".globe canvas");
  const home = await globe.boundingBox();
  if (!home) throw new Error("Home globe is missing");
  const timer = page.getByRole("timer", { name: "Time remaining" });
  await page.getByRole("button", { name: "Start Game" }).click();
  await expect(timer).toBeVisible();
  const scenery = () => page.locator(".sky, .outpost, .footprints, .surveyor").evaluateAll(
    (elements) => elements.map((element) => element.getBoundingClientRect().toJSON())
  );
  const duringPlay = await scenery();

  for (let round = 1; round <= QuizRules.QuestionsPerDay; round++) {
    await expect(timer).toBeVisible();
    expect(await globe.boundingBox()).toEqual(home);
    expect(await timer.evaluate((el) => el.getBoundingClientRect().bottom)).toBeLessThan(home.y);
    await page.getByRole("button", { name: "Lock In" }).click();
    await expect(timer).toHaveCount(0);
    await expect(page.getByRole("status")).toBeVisible();
    expect(await globe.boundingBox()).toEqual(home);
    if (round === QuizRules.QuestionsPerDay) break;
    await page.getByRole("button", { name: "Next Question" }).click();
  }

  await page.getByRole("button", { name: "Show Results" }).click();
  await expect(page.getByRole("heading")).toHaveText("Daily Complete!");
  expect(await scenery()).toEqual(duringPlay);
  await page.getByRole("button", { name: "Back to home" }).click();
  await expect(page.getByRole("button", { name: "View Results" })).toBeVisible();
  expect(await globe.boundingBox()).toEqual(home);
});

test("the flag, chimney smoke and sleigh respect reduced motion on the home screen", async ({ page }) => {
  await page.goto("/");
  const animations = () => page.locator(".sky").evaluate((sky) =>
    sky.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName).sort()
  );
  await expect.poll(animations).toEqual([]);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(animations).toEqual(["cross-snow", "flutter", "gallop", "rise", "rise", "rise"]);
});

test("the daytime sleigh waits 20 seconds offscreen between crossings", async ({ page }) => {
  await page.goto("/");
  const sleigh = page.locator(".wolf-sleigh");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  await expect(sleigh).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(sleigh).toHaveCSS("animation-name", "cross-snow");

  const [start, middle, exit, waiting, nextPass] = await sleigh.evaluate((team) => {
    const [crossing] = team.getAnimations();
    crossing.pause();
    const cycle = Number(crossing.effect?.getComputedTiming().duration);
    const travel = cycle - 20_000;
    return [0, travel / 2, travel, cycle - 1, cycle + travel / 2].map((time) => {
      crossing.currentTime = time;
      const { left, right, width, top, bottom } = team.getBoundingClientRect();
      return { left, right, width, top, bottom };
    });
  });
  const forest = await page.locator(".horizon").boundingBox();
  if (!forest) throw new Error("The tree line is missing");
  expect(start.left).toBeCloseTo(forest.width);
  expect(middle.left + middle.width / 2).toBeCloseTo(forest.width / 2);
  expect(exit.right).toBeCloseTo(0, 1);
  expect(waiting.right).toBeCloseTo(0, 1);
  expect(nextPass.left).toBeCloseTo(middle.left, 1);
  expect(middle.top).toBeLessThan(forest.y + forest.height);
  expect(middle.bottom).toBeGreaterThan(forest.y + forest.height);

  await toggle.click();
  await expect(sleigh).toBeHidden();
  await toggle.click();
  await expect(sleigh).toBeVisible();
  await page.getByRole("button", { name: "Start Game" }).click();
  await expect(sleigh).toBeHidden();
  await page.getByRole("button", { name: /^Home/ }).click();
  await expect(sleigh).toBeVisible();
});

test("the globe and Start button leave a clear lane for the sleigh", async ({ page }) => {
  await page.goto("/");
  const viewports = [
    [320, 320], [320, 568], [512, 256], [568, 240], [653, 280], [844, 390],
    [768, 2560], [960, 540], [1280, 660], [2560, 1440], [5120, 1440],
  ];
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    const sleigh = await page.locator(".wolf-sleigh").boundingBox();
    const globe = await page.locator(".globe").boundingBox();
    const button = await page.getByRole("button", { name: "Start Game" }).boundingBox();
    const house = await page.locator(".outpost").boundingBox();
    if (!sleigh || !globe || !button || !house) throw new Error("Missing home screen elements");
    expect(sleigh.height).toBeLessThan(house.height / 5);
    expect(sleigh.y).toBeGreaterThan(globe.y + globe.height);
    expect(sleigh.y + sleigh.height).toBeLessThanOrEqual(height);
    expect(button.y + button.height).toBeLessThanOrEqual(height);
    expect(button.y > sleigh.y + sleigh.height || button.y + button.height < sleigh.y).toBe(true);
    if (width > 920) expect(button.x + button.width / 2).toBeCloseTo(width / 2, 0);
  }
});

test("city lights follow the rotating map only at night and pause with it", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const lights = page.locator(".city-lights");
  const positions = () => lights.locator("path").getAttribute("d");
  await expect(lights).toBeHidden();
  await toggle.click();
  await expect(lights).toBeVisible();
  const initial = await positions();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(positions).not.toBe(initial);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => {
    const before = await positions();
    await page.clock.fastForward(1_000);
    return (await positions()) === before;
  }).toBe(true);
  const paused = await positions();
  await toggle.click();
  await expect(lights).toBeHidden();
  await toggle.click();
  expect(await positions()).toBe(paused);
});

test("only the pole light blinks at night and reduced motion keeps it steady", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const beacon = page.locator(".surveyor-beacon");
  await expect(beacon).toBeHidden();
  await toggle.click();
  await expect(beacon).toBeVisible();
  await expect(beacon).toHaveCSS("animation-name", "none");
  await expect(beacon).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(beacon).toHaveCSS("animation-name", "beacon");
  const movingParts = await page.locator(".surveyor").evaluate((robot) =>
    robot.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName)
  );
  expect(movingParts).toEqual(["beacon"]);
  await toggle.click();
  await expect(beacon).toBeHidden();
  await expect(beacon).toHaveCSS("animation-name", "none");
});

test("the wolf howls only at night and stays still with reduced motion", async ({ page, isMobile }) => {
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Dark mode" });
  const wolf = page.locator(".howling-wolf");
  const animations = () => wolf.evaluate((el) =>
    el.getAnimations({ subtree: true }).map((a) => (a as CSSAnimation).animationName).sort()
  );
  await expect(wolf).toBeHidden();
  await toggle.click();
  await expect(wolf).toBeVisible();
  expect(await animations()).toEqual([]);
  await expect(wolf.locator(".wolf-breath")).toHaveCSS("opacity", "0");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(animations).toEqual(["breath", "howl"]);
  await toggle.click();
  await expect(wolf).toBeHidden();
  await expect.poll(animations).toEqual([]);
  await toggle.click();
  await page.getByRole("button", { name: "Start Game" }).click();
  await expect(page.getByRole("slider")).toBeVisible();
  await expect(wolf).toBeVisible({ visible: !isMobile });
});

test("the wolf shares the surveyor's night colours and pixel scale at the snowline", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Dark mode" }).click();
  const wolfSprite = page.locator(".howling-wolf");
  const surveyor = page.locator(".surveyor .night-sprite");
  await expect(wolfSprite).toHaveCSS("filter", await surveyor.evaluate((el) => getComputedStyle(el).filter));
  for (const [width, height] of [[1440, 960], [1024, 768], [390, 844], [563, 320], [568, 320]]) {
    await page.setViewportSize({ width, height });
    const wolf = await wolfSprite.boundingBox();
    const robot = await surveyor.boundingBox();
    const globe = await page.locator(".globe").boundingBox();
    const trees = await page.locator(".horizon").boundingBox();
    if (!wolf || !robot || !globe || !trees) throw new Error("Missing night scenery");
    expect(wolf.width / 28).toBeCloseTo(Math.max(1, robot.width / 114), 2);
    expect(wolf.x).toBeGreaterThan(globe.x + globe.width / 2);
    expect(wolf.y).toBeGreaterThan(globe.y + globe.height / 2);
    expect(wolf.x + wolf.width).toBeLessThanOrEqual(width);
    expect(wolf.y + wolf.height * 15 / 20).toBeCloseTo(trees.y + trees.height, 0);
  }
});

test("the footprints lead from the lower left to the boots as the scene resizes", async ({ page }) => {
  await page.goto("/");
  const trail = page.locator(".footprints");
  await expect(trail).toHaveCSS("opacity", "0.3");
  for (const { width, height, boots } of [
    { width: 1440, height: 900, boots: 152 },
    { width: 320, height: 656, boots: 152 },
    { width: 844, height: 390, boots: 33 },
  ]) {
    await page.setViewportSize({ width, height });
    const outpost = await page.locator(".outpost").boundingBox();
    const path = await trail.boundingBox();
    if (!outpost || !path) throw new Error("The trail or outpost is missing");
    expect(path.x).toBe(0);
    expect(path.y + path.height).toBeCloseTo(height, 0);
    expect(path.width).toBeCloseTo(outpost.x + outpost.width * boots / 185, 0);
    expect(path.y).toBeCloseTo(outpost.y + outpost.height * 91 / 102, 0);

    await expect.poll(() => trail.evaluate((canvas: HTMLCanvasElement) => {
      const context = canvas.getContext("2d");
      function hasPrint(x: number, y: number) {
        return context?.getImageData(x, y, 15, 15).data.some((value) => value > 0);
      }
      return hasPrint(0, canvas.height - 15) && hasPrint(canvas.width - 15, 0);
    })).toBe(true);
  }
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
    await expect(page.locator(".footprints")).toBeHidden();
    await expect(surveyor).toBeHidden();
    return;
  }
  await expect(outpost).toHaveCSS("background-image", /snowman-and-hat\.png/);
  await expect(page.locator(".footprints")).toBeVisible();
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
  const level = () => page.locator(".population-line").evaluate((mask: HTMLElement) => mask.style.bottom);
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
