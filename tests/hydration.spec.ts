import { expect, test } from "@playwright/test";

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
