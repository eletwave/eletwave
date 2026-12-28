import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { load } from "cheerio";
import postcss from "postcss";
import { translations } from "../scripts/translations.mjs";

const pages = ["assistenza-remota/index.html", "index.html", "en/index.html", "sl/index.html", "preventivo.html", "privacy-policy.html", "privacy-calcoli-elettrici.html", "privacy-crossumi.html", "cookie-policy.html", "404.html", "v2/index.html"];
const scripts = ["remote-data.js", "script.js", "preventivo.js", "preventivo-data.js", "analytics.js"];
test("49 branches have valid questions and are reachable from the service navigation", async () => {
  const context = { window: {} };
  vm.runInNewContext(await readFile("preventivo-data.js", "utf8"), context);
  const { branches, categoryOrder, services, intents } = context.window.EletwaveQuoteData;
  assert.equal(categoryOrder.length, 7);
  let count = 0;
  for (const category of Object.values(branches)) {
    for (const branch of Object.values(category.subcategories)) {
      count++;
      assert.equal(new Set(branch.questions.map(q => q.key)).size, branch.questions.length);
      for (const q of branch.questions) {
        assert.ok(q.key && q.title);
        assert.ok(["text", "textarea", "options", "multi"].includes(q.type));
        if (q.options) assert.ok(q.options.length > 0);
        if (q.key === "Upload disponibili") assert.ok(q.body);
      }
    }
  }
  assert.equal(count, 49);
  const reachable = new Set();
  for (const service of Object.values(services)) {
    assert.ok(service.label && service.icon && service.body);
    for (const [intent, ids] of Object.entries(service.routes)) {
      assert.ok(intents[intent]);
      for (const id of ids) {
        assert.ok(branches[intent].subcategories[id], intent + "/" + id);
        reachable.add(intent + "/" + id);
      }
    }
  }
  assert.equal(reachable.size, count);
});

test("published pages have working local references and current asset versions", async () => {
  for (const file of pages) {
    const $ = load(await readFile(file, "utf8"));
    for (const node of $("[href], [src]").toArray()) {
      for (const attr of ["href", "src"]) {
        const value = $(node).attr(attr);
        if (!value || /^(https?:|mailto:|tel:|data:)/.test(value)) continue;
        const parsed = new URL(value, "https://www.eletwave.com/" + file);
        let target = decodeURIComponent(parsed.pathname).slice(1) || "index.html";
        if (target.endsWith("/")) target += "index.html";
        assert.ok((await stat(target)).isFile(), file + ": " + value);
        if (parsed.hash) {
          const targetPage = load(await readFile(target, "utf8"));
          assert.ok(targetPage("[id]").toArray().some(n => targetPage(n).attr("id") === parsed.hash.slice(1)), value);
        }
        if (/\.(js|css)$/.test(target)) {
          const hash = createHash("sha256").update(await readFile(target)).digest("hex").slice(0, 12);
          assert.equal(parsed.searchParams.get("v"), hash, target + " is stale");
        }
      }
    }
  }
});

test("each language has rendered content, canonical and reciprocal alternatives", async () => {
  for (const [lang, file] of Object.entries({ it: "index.html", en: "en/index.html", sl: "sl/index.html" })) {
    const $ = load(await readFile(file, "utf8"));
    assert.equal($("html").attr("lang"), lang);
    assert.equal($("title").text(), translations[lang].title);
    assert.equal($("link[rel=alternate]").length, 4);
    assert.equal($("[data-lang='" + lang + "'][aria-current=page]").length, 2);
    $("[data-i18n]").each((_, node) => assert.equal($(node).text(), translations[lang][$(node).attr("data-i18n")]));
  }
});

test("favicon is a square PNG consistently referenced by published pages", async () => {
  const icon = await readFile("assets/eletwave-favicon.png");
  assert.equal(icon.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  assert.equal(icon.readUInt32BE(16), 528);
  assert.equal(icon.readUInt32BE(20), 528);
  for (const file of pages.filter(file => file !== "v2/index.html" && file !== "privacy-crossumi.html")) {
    const $ = load(await readFile(file, "utf8"));
    const link = $("link[rel=icon]");
    assert.equal(link.length, 1, file);
    assert.equal(link.attr("type"), "image/png", file);
    assert.equal(link.attr("sizes"), "528x528", file);
    const url = new URL(link.attr("href"), "https://www.eletwave.com/" + file);
    assert.equal(url.pathname, "/assets/eletwave-favicon.png", file);
    assert.equal(url.search, "", "favicon URL must remain stable");
  }
});

test("no unused published assets or obsolete V2 code remain", async () => {
  const source = (await Promise.all([...pages, ...scripts, "styles.css", "preventivo.css"].map(f => readFile(f, "utf8")))).join("\n");
  const assets = await readdir("assets", { recursive: true, withFileTypes: true });
  let size = 0;
  for (const asset of assets.filter(a => a.isFile())) {
    assert.ok(source.includes(asset.name) || source.includes(encodeURIComponent(asset.name)), asset.name + " is unused");
    size += (await stat(resolve(asset.parentPath, asset.name))).size;
  }
  assert.ok(size < 2_000_000, "asset budget exceeded");
  assert.deepEqual(await readdir("v2"), ["index.html"]);
  const $ = load(await readFile("v2/index.html", "utf8"));
  assert.match($("meta[name=robots]").attr("content"), /noindex/);
});

test("JavaScript and CSS parse", async () => {
  for (const file of scripts) new vm.Script(await readFile(file, "utf8"), { filename: file });
  postcss.parse(await readFile("styles.css", "utf8"));
  postcss.parse(await readFile("remote.css", "utf8"));
  postcss.parse(await readFile("preventivo.css", "utf8"));
  postcss.parse(await readFile("analytics.css", "utf8"));
});

test("only public website pages include consent-controlled analytics, never a remote Google tag", async () => {
  const included = ["index.html", "en/index.html", "sl/index.html", "preventivo.html", "privacy-policy.html", "cookie-policy.html"];
  for (const file of pages) {
    const $ = load(await readFile(file, "utf8"));
    assert.equal($("script[src*='analytics.js']").length, included.includes(file) ? 1 : 0, file);
    assert.equal($("link[href*='analytics.css']").length, included.includes(file) ? 1 : 0, file);
    assert.equal($("script[src*='googletagmanager'], link[href*='googletagmanager'], script[src*='google-analytics']").length, 0, file);
  }
  const source = await readFile("analytics.js", "utf8");
  assert.match(source, /G-LN42Y4382J/);
  assert.match(source, /send_page_view: false/);
  assert.match(source, /allow_google_signals: false/);
  assert.doesNotMatch(source, /\b(?:link_url|form_destination|user_id|user_data)\s*:/);
});

test("all seven services show photos, titles and descriptions without category labels", async () => {
  const hashes = {
    "templates/home.html": "130f1598df7d49f07072538f134ee015ac51aa5d7c0087a5c2702f9cfb560186",
    "index.html": "3d949bc72602075cf6827d42a0596d5b65d199cfdfe273d87d34673c557d7457",
    "en/index.html": "776fe53adf54c61fcf51a8a2b100934d7c37e74289d6586cbb059f2e860de067",
    "sl/index.html": "4cc962719051792c0ff100f6233789c9230419df00f9eddcc278ad3b87d48927",
  };
  for (const [file, expected] of Object.entries(hashes)) {
    const $ = load((await readFile(file, "utf8")).replace(/\r\n/g, "\n"));
    const remote = $("#servizi .services-stack > .service-card:last-child#remote");
    assert.equal(remote.length, 1, file);
    assert.equal($(".remote-band, section#remote").length, 0);
    assert.equal(remote.find("a").attr("href"), $(".hero .button--remote").attr("href"));
    assert.ok($("#territorio .territory__remote").text().trim());
    assert.match(remote.find("img").attr("src"), /eletwave-assistenza-remota\.jpg$/);
    const cards = $("#servizi .service-card");
    assert.equal(cards.length, 7);
    assert.equal(cards.find("p").length, 0);
    for (const selector of ["img", "h3", "span"]) assert.equal(cards.find(selector).length, 7);
    assert.match($("#hero [data-i18n='hero.body']").text(), /Veneto/);
    assert.match($("#territorio h2").text(), /Veneto/);
    assert.match($("meta[name=description]").attr("content"), /Veneto/);
    const schema = JSON.parse($("script[type='application/ld+json']").text());
    assert.deepEqual(schema.areaServed, ["Friuli Venezia Giulia", "Veneto"]);
    assert.equal(createHash("sha256").update($.html($("#servizi"))).digest("hex"), expected, file);
    assert.equal($(".service-fragments, .services-grid, script[src*='assets/motion/']").length, 0, file);
  }
});

test("service styling and reveal rules stay identical to the public version", async () => {
  const rules = [];
  postcss.parse(await readFile("styles.css", "utf8")).walkRules(rule => {
    if (!/\.service(?:s|-)|\.reveal/.test(rule.selector)) return;
    const context = [];
    let parent = rule.parent;
    while (parent.type !== "root") {
      context.unshift("@" + parent.name + " " + parent.params);
      parent = parent.parent;
    }
    rules.push({
      context,
      selector: rule.selector,
      declarations: rule.nodes.filter(node => node.type === "decl").map(node => [node.prop, node.value, node.important || false]),
    });
  });
  assert.equal(createHash("sha256").update(JSON.stringify(rules)).digest("hex"), "b684c62053d327d56e0ce81890ae04f92e316e5f2f8256e3c1daeb97be747863");
});

test("rebuilding does not change generated files", async () => {
  const files = [...pages, "sitemap.xml"];
  const before = await Promise.all(files.map(file => readFile(file, "utf8")));
  execFileSync(process.execPath, ["scripts/build.mjs"]);
  const after = await Promise.all(files.map(file => readFile(file, "utf8")));
  assert.deepEqual(after, before);
});
