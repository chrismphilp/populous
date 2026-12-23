import { expect, test } from "@playwright/test";

test("a failed quiz request can be retried without refreshing the page", async ({ page }) => {
  await page.goto("/");
  const start = page.getByRole("button", { name: "Start Game" });
  const error = page.getByRole("main").getByRole("alert");
  await page.route("/", (route) => route.abort(), { times: 1 });
  await start.click();
  await expect(error).toContainText("Please try again");
  await expect(start).toBeEnabled();
  await start.click();
  await expect(page.getByRole("slider")).toBeVisible();
  await expect(error).toHaveCount(0);
});
