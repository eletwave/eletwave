import { test, expect } from "@playwright/test";
import catalogue from "../../remote-data.js";
const { groups } = catalogue;

const choose = (page, id) => page.locator('[data-choice="' + id + '"]').click();
const noOverflow = async page => expect(await page.evaluate(() =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

for (const width of [320, 390, 1440]) {
  test("remote services and preselected request at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.locator("#remote img").click();
    await expect(page).toHaveURL(/\/assistenza-remota\/$/);
    await page.locator("summary").first().click();
    await noOverflow(page);
    await page.getByRole("link", { name: /Dashboard personalizzata/ }).click();
    await expect(page.locator(".question-counter")).toContainText("Dashboard personalizzata");
    await noOverflow(page);
    await page.locator("#question-input").fill("Home Assistant");
    await page.locator("#next-step").click();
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
    expect(message).not.toMatch(/€|Prezzo indicativo/);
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
    await expect(page.locator(".remote-catalogue")).toHaveAttribute("href", "./assistenza-remota/#listino");
    await choose(page, "internet");
    await choose(page, "unifi");
    await expect(page.locator(".question-counter")).toContainText("Configurazione UniFi");
    await expect(page.locator("#question-input")).toHaveValue("");
  });
}

test("all remote catalogue links match the quote and invalid keys are ignored", async ({ page }) => {
  await page.goto("/assistenza-remota/");
  await expect(page.locator(".remote-rate")).toContainText("da 20 €");
  expect(await page.locator(".remote-list").textContent()).not.toContain("€");
  const links = await page.locator(".remote-list a, .remote-other").evaluateAll(nodes => nodes.map(a => a.href));
  expect(links.length).toBe(Object.values(groups).reduce((n, group) => n + Object.keys(group.items).length, 0));
  for (const href of links) {
    const params = new URL(href).searchParams;
    const label = groups[params.get("categoria")].items[params.get("servizio")];
    await page.goto(href, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".question-counter")).toContainText(label);
    await expect(page.locator("#quiz-stage")).not.toContainText("€");
  }
  await page.goto("/preventivo.html?modo=remoto&categoria=__proto__&servizio=constructor");
  await expect(page.locator("#stage-title")).toHaveText("Per cosa ti serve assistenza?");
  await choose(page, "altro");
  await expect(page.locator(".question-counter")).toContainText("Richiesta personalizzata");
  await page.locator("#restart").click();
  await page.locator('button[value="reset"]').click();
  await expect(page.locator("#stage-title")).toHaveText("Come possiamo aiutarti?");
});

test("every home service links to the correct on-site quote in each language", async ({page}) => {
  for (const route of ["/", "/en/", "/sl/"]) {
    await page.goto(route);
    const links = await page.locator("#servizi h3 a").evaluateAll(nodes => nodes.map(a => a.href));
    const items = ["elettrico", "fotovoltaico", "wallbox", "sicurezza", "rete", "domotica"];
    expect(links.length).toBe(7);
    for (const [i, id] of items.entries()) {
      expect(links[i]).toMatch(new RegExp("/preventivo.html\\?modo=posto&servizio=" + id + "$"));
      if (route !== "/") continue;
      await page.goto(links[i], { waitUntil: "domcontentloaded" });
      await expect(page.locator("#stage-title")).toHaveText("Che cosa vorresti fare?");
      await page.locator("#prev-step").click();
      await expect(page.locator('[data-choice="' + id + '"]')).toHaveAttribute("aria-pressed", "true");
    }
  }
});

for (const width of [320, 390, 1440]) {
  test("quick request without a category or pricing at " + width, async ({page}) => {
    await page.setViewportSize({width, height: 844});
    await page.goto("/preventivo.html");
    await expect(page.locator('[data-choice="remoto"]')).toContainText("da 20 €");
    await noOverflow(page);
    await choose(page, "rapida");
    await expect(page.locator("#next-step")).toBeDisabled();
    await page.locator("#question-input").fill("Vorrei un consiglio per il Wi-Fi");
    await page.locator("#next-step").click();
    await page.locator("#name").fill("Prova");
    await page.locator("#phone").fill("3331234567");
    await page.locator("#consent").check();
    await page.locator("#next-step").click();
    await expect(page.locator("#message-preview")).toHaveValue(/Vorrei un consiglio/);
    await expect(page.locator("#message-preview")).not.toHaveValue(/€|Comune:/);
    await noOverflow(page);
    await page.locator('[data-action="edit-answer"]').click();
    await page.locator("#question-input").fill("Cambio");
    await page.locator("#prev-step").click();
    await expect(page.locator("#message-preview")).toHaveValue(/Vorrei un consiglio/);
  });
}
