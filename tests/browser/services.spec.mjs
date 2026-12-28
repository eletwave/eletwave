import { test, expect } from "@playwright/test";

const photos = ["eletwave-quadro-elettrico.jpg", "eletwave-fotovoltaico-installazione.jpg", "eletwave-wallbox.jpg", "eletwave-videosorveglianza.jpg", "eletwave-dati-rack.jpg", "eletwave-videocitofonia.jpg", "eletwave-assistenza-remota.jpg"];

for (const width of [320, 390, 621, 768, 921, 1024, 1440]) {
  test("service rows enter from alternating sides " + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const cards = page.locator(".service-card");
    await expect(cards).toHaveCount(photos.length);
    await expect(page.locator(".service-chapter, .service-index, .service-gallery, canvas")).toHaveCount(0);
    for (const [index, card] of (await cards.all()).entries()) {
      if (await card.evaluate(el => el.classList.contains("is-pending"))) {
        await expect.poll(() => card.evaluate(el => Math.sign(new DOMMatrixReadOnly(getComputedStyle(el).transform).m41))).toBe(index % 2 ? -1 : 1);
      }
      await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(card).not.toHaveClass(/is-pending/);
      await expect(card).toHaveCSS("opacity", "1");
      await expect.poll(() => card.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41)).toBe(0);
      await expect(card.locator("img")).toHaveCount(1);
      expect(await card.locator("img").getAttribute("src")).toBe("./assets/" + photos[index]);
      await expect.poll(() => card.locator("img").evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
      await expect(card.locator("h3")).toBeVisible();
      await expect(card.locator("span")).toBeVisible();
      const imageSize = await card.locator("img").evaluate(img => ({
        width: img.offsetWidth, height: img.offsetHeight,
      }));
      const expectedWidth = width <= 760 ? Math.min(width - 56, 420) : width <= 980 ? 240 : 420;
      expect(imageSize.width).toBeCloseTo(expectedWidth, 0);
      expect(Math.abs(imageSize.height - expectedWidth / 1.6)).toBeLessThanOrEqual(1);
      await expect(card.locator("img")).toHaveCSS("border-radius", "8px");
      const imageBounds = await card.locator("img").boundingBox();
      const copyBounds = await card.locator("div").boundingBox();
      if (width <= 760) {
        expect(copyBounds.y).toBeGreaterThan(imageBounds.y + imageBounds.height);
      } else if (copyBounds.x < imageBounds.x) {
        expect(copyBounds.x + copyBounds.width).toBeLessThan(imageBounds.x);
      } else {
        expect(imageBounds.x + imageBounds.width).toBeLessThan(copyBounds.x);
      }
      expect((await card.boundingBox()).height).toBeLessThan(width <= 760 ? 460 : 390);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.screenshot({ path: testInfo.outputPath("service-" + index + ".png") });
      const before = await card.boundingBox();
      await page.evaluate(() => scrollBy({ top: 100, behavior: "instant" }));
      expect(Math.abs((await card.boundingBox()).y - before.y + 100)).toBeLessThan(2);
    }
    await cards.first().evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await expect(cards.first()).toHaveCSS("opacity", "1");
  });
}

for (const route of ["/", "/en/", "/sl/"]) {
  test("service photos remain visible without motion " + route, async ({ page }) => {
    await page.goto(route + "#servizi");
    await expect(page.locator(".service-card.is-pending")).toHaveCount(0);
    await expect(page.locator(".service-card img")).toHaveCount(photos.length);
    await expect(page.locator(".service-card img[data-i18n-alt]")).toHaveCount(photos.length);
    for (const img of await page.locator(".service-card img[data-i18n-alt]").all()) {
      await expect(img).toHaveAttribute("alt", /.+/);
    }
  });

  test("photos and plain titles lead to the same service " + route, async ({ page }) => {
    await page.goto(route + "#servizi");
    const cards = page.locator(".service-card");
    const links = await cards.evaluateAll(rows => rows.map(row => {
      const title = row.querySelector("h3 a");
      return {
        href: title.href,
        photo: row.querySelector("img").closest("a")?.href,
        after: getComputedStyle(title, "::after").content,
        linkedDescription: Boolean(row.querySelector("span").closest("a")),
      };
    }));
    expect(links).toHaveLength(photos.length);
    for (const link of links) {
      expect(link.photo).toBe(link.href);
      expect(link.after).toBe("none");
      expect(link.linkedDescription).toBe(false);
    }
    await cards.first().locator("img").click();
    await expect(page).toHaveURL(links[0].href);
    await page.goto(route + "#servizi");
    await cards.last().locator("h3 a").click();
    await expect(page).toHaveURL(links.at(-1).href);
  });
}
