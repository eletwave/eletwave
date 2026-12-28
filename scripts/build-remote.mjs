import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import catalogue from "../remote-data.js";

export async function remotePage(home) {
  const $ = load(await readFile(new URL("../templates/remote.html", import.meta.url), "utf8"));
  $("footer").replaceWith(load(home)("footer").toString());
  $("footer [href^='./']").each((_, node) => $(node).attr("href", "." + $(node).attr("href")));
  $("[data-starting-price]").text(catalogue.startingPrice);
  return $;
}
