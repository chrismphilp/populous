import { expect, test } from "@playwright/test";
import site from "../package.json" with { type: "json" };

test.use({ javaScriptEnabled: false });

test("the browser and home screen icons load without starting the game", async ({ page }) => {
  await page.goto("/");
  const icons = await page.locator('head link[rel$="icon"]').evaluateAll((links: HTMLLinkElement[]) =>
    Promise.all(links.map(async ({ rel, href }) => {
      const image = new Image();
      image.src = href;
      await image.decode();
      return [rel, new URL(href).pathname, image.naturalWidth, image.naturalHeight];
    }))
  );
  expect(icons).toContainEqual(["icon", "/favicon.ico", 48, 48]);
  expect(icons).toContainEqual(["apple-touch-icon", "/apple-icon.png", 180, 180]);
});

test("shared links expose the wide and square artwork without loading it for players", async ({
  page, request,
}) => {
  const downloads: string[] = [];
  page.on("request", (resource) => downloads.push(new URL(resource.url()).pathname));
  await page.goto("/");

  const openGraph = (field: string) => page.locator(`head meta[property="og:${field}"]`);
  await expect(openGraph("url")).toHaveAttribute("content", site.homepage);
  await expect(openGraph("title")).toHaveAttribute("content", /Populous/);
  await expect(openGraph("description")).toHaveAttribute("content", /\S/);
  const images = await openGraph("image").evaluateAll((tags: HTMLMetaElement[]) =>
    tags.map((tag) => tag.content)
  );
  expect(images).toHaveLength(2);

  for (const [index, width] of [1200, 630].entries()) {
    const url = new URL(images[index]);
    expect(url.origin).toBe(site.homepage);
    expect(downloads).not.toContain(url.pathname);
    await expect(openGraph("image:alt").nth(index)).toHaveAttribute("content", /Populous/);
    await expect(openGraph("image:width").nth(index)).toHaveAttribute("content", String(width));
    await expect(openGraph("image:height").nth(index)).toHaveAttribute("content", "630");

    const image = await request.get(url.pathname);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toBe("image/png");
    const png = await image.body();
    expect(png.length).toBeLessThan(600_000);
    // PNG's IHDR stores the width and height as big-endian 32-bit integers.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width, 630]);
  }

  const twitter = (field: string) => page.locator(`head meta[name="twitter:${field}"]`);
  await expect(twitter("card")).toHaveAttribute("content", "summary_large_image");
  await expect(twitter("image")).toHaveAttribute("content", images[0]);
});
