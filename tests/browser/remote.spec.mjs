import { test, expect } from "@playwright/test";
import catalogue from "../../remote-data.js";
const { groups } = catalogue;

const choose = (page, id) => page.locator('[data-choice="' + id + '"]').click();
const noOverflow = async page => expect(await page.evaluate(() =>
  document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);

const brands = [
  "Philips Hue", "Home Assistant", "Shelly", "SONOFF", "Zigbee", "Matter",
  "Apple Home", "Amazon Alexa", "Google Home", "UniFi", "Apple TV", "HomePod",
];

for (const [width, columns] of [[320, 3], [390, 3], [768, 4], [1440, 6]]) {
  test("recognizable systems with local logos at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/assistenza-remota/");
    const list = page.getByRole("list", { name: "Alcuni dei sistemi che configuriamo" });
    await list.scrollIntoViewIfNeeded();
    await expect(list.getByRole("listitem")).toHaveText(brands);
    await expect(list.locator("a, button")).toHaveCount(0);
    const logos = list.locator("li > img");
    await expect(logos).toHaveCount(brands.length);
    await expect.poll(() => logos.evaluateAll(images => images.every(img =>
      img.complete && img.naturalWidth > 0 && img.alt === "" && new URL(img.src).origin === location.origin
    ))).toBe(true);
    const rows = await list.getByRole("listitem").evaluateAll(items => items.map(item => item.offsetTop));
    expect(new Set(rows).size).toBe(brands.length / columns);
    await noOverflow(page);
  });
}

async function checkAppointmentLinks(page) {
  const links = page.getByRole("link", { name: "Richiedi un appuntamento su WhatsApp" });
  await expect(links).toHaveText(["Richiedi un appuntamento", "Richiedi un appuntamento"]);
  const href = await links.first().getAttribute("href");
  await expect(links.last()).toHaveAttribute("href", href);
  const url = new URL(href);
  expect(url.origin + url.pathname).toBe("https://wa.me/393930036372");
  const draft = url.searchParams.get("text");
  expect(draft).toContain("appuntamento per l’assistenza tecnica da remoto");
  expect(draft).toMatch(/Dispositivo.*\nProblema.*\nGiorni e orari disponibili/);
}

for (const width of [320, 390, 1440]) {
  test("remote appointments and separate preselected quote at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.locator("#remote img").click();
    await expect(page).toHaveURL(/\/assistenza-remota\/$/);
    await expect(page.locator("main h2")).toHaveText(["Cosa possiamo fare per te"]);
    await expect(page.locator("details, summary, select, form, .remote-examples a, main button")).toHaveCount(0);
    await expect(page.locator(".remote-rate")).toContainText("da 20 €");
    expect((await page.locator("main").innerText()).match(/€/g)).toHaveLength(1);
    const topics = Object.entries(groups).filter(([id]) => id !== "altro");
    await expect(page.locator("[data-topic]")).toHaveCount(topics.length);
    for (const [id, topic] of topics) {
      const row = page.locator('[data-topic="' + id + '"]');
      await expect(row.locator("h3")).toHaveText(topic.label);
      const photo = row.locator("img");
      await photo.scrollIntoViewIfNeeded();
      await expect(photo).toHaveAttribute("alt", /.+/);
      await expect.poll(() => photo.evaluate(el => el.naturalWidth)).toBeGreaterThan(0);
    }
    await noOverflow(page);
    await expect(page.locator('[data-topic="smart"]')).toContainText("Philips Hue");
    await checkAppointmentLinks(page);
    await expect(page.getByRole("link", { name: "intervento sul posto" })).toHaveAttribute("href", "../preventivo.html?modo=posto");
    const quote = page.getByRole("link", { name: "Richiedi un preventivo per l’assistenza da remoto" });
    await expect(quote).toHaveAttribute("href", "../preventivo.html?modo=remoto");
    await quote.click();
    await expect(page.locator("#stage-title")).toHaveText("Per cosa ti serve assistenza?");
    await choose(page, "smart");
    await expect(page.locator(".question-counter")).toContainText("Dettaglio 1 di 2 · Home Assistant e domotica");
    await expect(page.locator("#question-input")).toHaveAttribute("placeholder", /Home Assistant/);
    await expect(page.locator("#next-step")).toBeDisabled();
    await noOverflow(page);
    await page.locator("#question-input").fill("Vorrei una vista per ogni stanza");
    await page.locator("#next-step").click();
    await expect(page.locator(".question-counter")).toContainText("Dettaglio 2 di 2");
    await page.locator("#prev-step").click();
    await expect(page.locator("#question-input")).toHaveValue("Vorrei una vista per ogni stanza");
    await page.locator("#next-step").click();
    await choose(page, "Sera (18–21)");
    await expect(page.locator("#city")).toHaveCount(0);
    await page.locator("#name").fill("Test Remote");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#consent").check();
    await page.locator("#next-step").click();
    const message = await page.locator("#message-preview").inputValue();
    expect(message).toContain("Assistenza da remoto");
    expect(message).toContain("Home Assistant e domotica");
    expect(message).toContain("Vorrei una vista per ogni stanza");
    expect(message).not.toContain("Intervento:");
    await expect(page.locator(".quote-aside")).toBeHidden();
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
    await expect(page.locator("#quiz-stage a")).toHaveCount(0);
    await choose(page, "internet");
    await expect(page.locator(".question-counter")).toContainText("Wi-Fi e reti");
    await expect(page.locator("#question-input")).toHaveAttribute("placeholder", /UniFi/);
    await expect(page.locator("#question-input")).toHaveValue("");
  });
}

test("existing remote service bookmarks still work and invalid keys are ignored", async ({ page }) => {
  for (const [category, group] of Object.entries(groups)) {
    for (const [service, label] of Object.entries(group.items)) {
      const query = new URLSearchParams({ modo: "remoto", categoria: category, servizio: service });
      await page.goto("/preventivo.html?" + query, { waitUntil: "domcontentloaded" });
      await expect(page.locator(".question-counter")).toContainText(label);
      await expect(page.locator("#quiz-stage")).not.toContainText("€");
    }
  }
  await page.goto("/preventivo.html?modo=remoto&categoria=__proto__&servizio=constructor");
  await expect(page.locator("#stage-title")).toHaveText("Per cosa ti serve assistenza?");
  await choose(page, "altro");
  await expect(page.locator(".question-counter")).toContainText("Altro o non saprei");
  await page.locator("#restart").click();
  await page.locator('button[value="reset"]').click();
  await expect(page.locator("#stage-title")).toHaveText("Come possiamo aiutarti?");
});

test("remote examples, appointments and quote entry work without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/assistenza-remota/");
  await expect(page.locator(".remote-brands li")).toHaveText(brands);
  await expect(page.locator(".remote-examples h3")).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Home Assistant e domotica" })).toBeVisible();
  await checkAppointmentLinks(page);
  await page.getByRole("link", { name: "Richiedi un preventivo" }).click();
  await expect(page).toHaveURL(/preventivo.html\?modo=remoto$/);
  await expect(page.locator("#load-error")).toBeVisible();
  await page.close();
});

test("each remote topic opens its own description prompt without a second selection", async ({ page }) => {
  await page.goto("/preventivo.html?modo=remoto");
  for (const [id, group] of Object.entries(groups)) {
    await choose(page, id);
    await expect(page.locator("#question-input")).toHaveAttribute("placeholder", "Es. " + group.example);
    await expect(page.locator(".question-counter")).toContainText(group.label);
    await page.locator("#prev-step").click();
    await expect(page.locator("#stage-title")).toHaveText("Per cosa ti serve assistenza?");
  }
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
