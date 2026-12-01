#!/usr/bin/env node
// Tests the shared locale resolver without a DOM: [lang] wins, <html lang> is the global default.
import assert from "node:assert/strict";
import { resolveLocale } from "../../src/internal/locale.ts";

const elementWithLang = (lang) => ({
  closest: () => (lang === null ? null : { getAttribute: () => lang }),
});
const setHtmlLang = (lang) => {
  globalThis.document = { documentElement: { lang } };
};

setHtmlLang("es");
assert.equal(resolveLocale(elementWithLang(null)), "es");
assert.equal(resolveLocale(elementWithLang("en")), "en");
assert.equal(resolveLocale(elementWithLang("es-AR")), "es");
assert.equal(resolveLocale(elementWithLang("en-US")), "en");
assert.equal(resolveLocale(elementWithLang("fr")), "en");

setHtmlLang("");
assert.equal(resolveLocale(elementWithLang(null)), "en");
assert.equal(resolveLocale(elementWithLang("es-AR")), "es");

console.log("check-locale: ok");
