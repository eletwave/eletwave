import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import groups from "../remote-data.js";

export async function remotePage(home) {
  const $ = load(await readFile(new URL("../templates/remote.html", import.meta.url), "utf8"));
  $("footer").replaceWith(load(home)("footer").toString());
  $("footer [href^='./']").each((_, node) => $(node).attr("href", "." + $(node).attr("href")));
  for (const [category, group] of Object.entries(groups)) {
    if (category === "altro") continue;
    const details = $('<details name="categoria"><summary><svg aria-hidden="true"><use></use></svg><strong></strong><span></span></summary></details>');
    details.find("use").attr("href", "../assets/quote-icons.svg#" + group.icon);
    details.find("strong").text(group.label);
    const entries = Object.entries(group.items);
    details.find("span").text("da " + Math.min(...entries.map(([, item]) => item[1])) + " €");
    for (const [id, [label, price]] of entries) {
      const row = $("<a><span></span><b></b></a>");
      const params = new URLSearchParams({ modo: "remoto", categoria: category, servizio: id });
      row.attr("href", "../preventivo.html?" + params);
      row.find("span").text(label);
      row.find("b").text("da " + price + " €");
      details.append(row);
    }
    $(".remote-list").append(details);
  }
  return $;
}
