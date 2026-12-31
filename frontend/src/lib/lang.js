import { langLocale, moshlyLang } from "@emptytown/moshly-lang";
import { PT } from "./pt";

/**
 * The language of the interface, chosen in Moshly and read once, as Time opens. Texts are written in English where they
 * are used, as t("NYE {year}", { year }), and their Portuguese is in pt.js under the same English (`yarn check:lang`).
 */
export const lang = moshlyLang();
export const locale = langLocale(lang);
const texts = lang === "pt" ? PT : {};

export const t = (english, values = {}) =>
  (texts[english] ?? english).replace(/\{(\w+)\}/g, (whole, name) => String(values[name] ?? whole));
