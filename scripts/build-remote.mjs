import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import catalogue from "../remote-data.js";

export async function remotePage(home) {
  const $ = load(await readFile(new URL("../templates/remote.html", import.meta.url), "utf8"));
  const homepage = load(home);
  $("footer").replaceWith(homepage("footer").toString());
  $("footer [href^='./']").each((_, node) => $(node).attr("href", "." + $(node).attr("href")));
  $(".site-footer__links a").last().after(`
        <span aria-hidden="true">·</span>
        <a href="./crediti.txt">Crediti icone</a>`);
  $("[data-starting-price]").text(catalogue.startingPrice);
  const whatsapp = new URL(homepage('.hero__actions a[href^="https://wa.me/"]').attr("href"));
  const message = [
    "Buongiorno, vorrei richiedere un appuntamento per l’assistenza tecnica da remoto.",
    "",
    "Dispositivo o sistema:",
    "Problema o configurazione richiesta:",
    "Giorni e orari disponibili:",
  ].join("\n");
  whatsapp.search = "?text=" + encodeURIComponent(message);
  $("[data-appointment]").attr("href", whatsapp.href);
  return $;
}
