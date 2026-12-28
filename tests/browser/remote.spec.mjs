import { test, expect } from "@playwright/test";
import groups from "../../remote-data.js";

const choose = (page, id) => page.locator('[data-choice="' + id + '"]').click();
const noOverflow = async page => expect(await page.evaluate(() =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

for (const width of [320, 390, 1440]) {
  test("remote price list and preselected request at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.locator("#remote a").click();
    await expect(page).toHaveURL(/\/assistenza-remota\/$/);
    await page.locator("summary").first().click();
    await noOverflow(page);
    await page.getByRole("link", { name: /Dashboard personalizzata/ }).click();
    await expect(page.locator(".question-counter")).toContainText("Dashboard personalizzata · Da 99 €");
    await noOverflow(page);
    await page.locator("#question-input").fill("Home Assistant");
    await page.locator("#next-step").click();
    await choose(page, "Funziona, vorrei migliorarlo");
    await page.locator("#question-input").fill("Una vista per ogni stanza");
    await page.locator("#next-step").click();
    await choose(page, "Sera (18–21)");
    await expect(page.locator("#city")).toHaveCount(0);
    await page.locator("#name").fill("Test Remote");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#consent").check();
    await page.locator("#next-step").click();
    const message = await page.locator("#message-preview").inputValue();
    expect(message).toContain("Assistenza da remoto");
    expect(message).toContain("Dashboard personalizzata");
    expect(message).toContain("Prezzo indicativo: Da 99 € IVA inclusa");
    expect(message).toContain("Disponibilità: Sera");
    expect(message).not.toContain("Comune:");
    for (const [channel, key] of [["whatsapp", "text"], ["email", "body"]]) {
      const url = new URL(await page.locator('[data-send="' + channel + '"]').getAttribute("href"));
      expect(url.searchParams.get(key)).toBe(message);
    }
    await noOverflow(page);
    await page.locator('#quiz-stage [data-action="edit-service"]').click();
    await page.locator("#prev-step").click();
    await choose(page, "posto");
    await expect(page.locator("#stage-title")).toHaveText("Di quale impianto hai bisogno?");
    await page.locator("#prev-step").click();
    await choose(page, "remoto");
    await choose(page, "internet");
    await choose(page, "unifi");
    await expect(page.locator(".question-counter")).toContainText("Da 69 €");
    await expect(page.locator("#question-input")).toHaveValue("");
  });
}

test("all remote catalogue links match the quote and invalid keys are ignored", async ({ page }) => {
  await page.goto("/assistenza-remota/");
  const links = await page.locator(".remote-list a, .remote-other").evaluateAll(nodes => nodes.map(a => a.href));
  expect(links.length).toBe(Object.values(groups).reduce((n, group) => n + Object.keys(group.items).length, 0));
  for (const href of links) {
    const params = new URL(href).searchParams;
    const [label, price] = groups[params.get("categoria")].items[params.get("servizio")];
    await page.goto(href, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".question-counter")).toContainText(label + " · " + (price ? "Da " + price + " €" : "Su preventivo"));
  }
  await page.goto("/preventivo.html?modo=remoto&categoria=__proto__&servizio=constructor");
  await expect(page.locator("#stage-title")).toHaveText("Per cosa ti serve assistenza?");
  await choose(page, "altro");
  await expect(page.locator(".question-counter")).toContainText("Su preventivo");
  await page.locator("#restart").click();
  await page.locator('button[value="reset"]').click();
  await expect(page.locator("#stage-title")).toHaveText("Come possiamo aiutarti?");
});
