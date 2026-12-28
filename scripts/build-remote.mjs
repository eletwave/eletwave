import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import catalogue from "../remote-data.js";

export async function remotePage(home) {
  const $ = load(await readFile(new URL("../templates/remote.html", import.meta.url), "utf8"));
  $("footer").replaceWith(load(home)("footer").toString());
  $("footer [href^='./']").each((_, node) => $(node).attr("href", "." + $(node).attr("href")));
  $("[data-starting-price]").text(catalogue.startingPrice);
  for (const [category, group] of Object.entries(catalogue.groups)) {
    if (category === "altro") continue;
    const details = $('<details name="categoria"><summary><svg aria-hidden="true"><use></use></svg><strong></strong></summary></details>');
    details.find("use").attr("href", "../assets/quote-icons.svg#" + group.icon);
    details.find("strong").text(group.label);
    for (const [id, label] of Object.entries(group.items)) {
      const row = $("<a><span></span></a>");
      const params = new URLSearchParams({ modo: "remoto", categoria: category, servizio: id });
      row.attr("href", "../preventivo.html?" + params);
      row.find("span").text(label);
      details.append(row);
    }
    $(".remote-list").append(details);
  }
  return $;
}
