import { expect, test } from "@playwright/test";

test("the toolbar waits for event handlers on a slow first visit", async ({ page }) => {
  const scripts = Promise.withResolvers<void>();
  await page.route("**/_next/static/chunks/*.js*", async (route) => {
    await scripts.promise;
    await route.continue();
  });
  const moon = page.getByRole("button", { name: "Dark mode" });
  try {
    await page.goto("/", { waitUntil: "commit" });
    await expect(moon).toBeDisabled();
    await expect(page.getByRole("button", { name: "Start Game" })).toBeDisabled();
  } finally {
    scripts.resolve();
  }
  await moon.click();
  await expect(moon).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a Cerby marker added before hydration stays intact without warnings", async ({ page }) => {
  const marker = "data-cerby-auto-m-f-a-enablement-listener-registered";
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.addInitScript((attribute) => {
    function addMarker() {
      if (!document.documentElement) return;
      document.documentElement.setAttribute(attribute, "1");
      observer.disconnect();
    }
    const observer = new MutationObserver(addMarker);
    observer.observe(document, { childList: true });
    addMarker();
  }, marker);

  await page.goto("/");
  await page.getByRole("button", { name: "Start Game" }).click();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(marker, "1");
  expect(errors).toEqual([]);
});
