#!/usr/bin/env node
// Tests the shared locale resolver without a DOM: [lang] wins, <html> is the default.
import assert from "node:assert/strict";
import { resolveLocale } from "../../src/internal/locale.ts";

const makeElement = ({ lang = null } = {}) => ({
  closest: (selector) => {
    if (selector === "[lang]") return lang === null ? null : { getAttribute: () => lang };
    return null;
  },
});

const setHtml = ({ lang = "" } = {}) => {
  globalThis.document = {
    documentElement: { lang },
  };
};

setHtml({ lang: "es-AR" });
{
  const loc = resolveLocale(makeElement());
  assert.equal(loc.language, "es");
  assert.equal(loc.region, "AR");
  assert.equal(loc.tag, "es-AR");
}
{
  const loc = resolveLocale(makeElement({ lang: "en-US" }));
  assert.equal(loc.language, "en");
  assert.equal(loc.region, "US");
  assert.equal(loc.tag, "en-US");
}
{
  const loc = resolveLocale(makeElement({ lang: "es-AR" }));
  assert.equal(loc.language, "es");
  assert.equal(loc.region, "AR");
  assert.equal(loc.weekStart, 1);
}
{
  const loc = resolveLocale(makeElement({ lang: "en-US" }));
  assert.equal(loc.weekStart, 1);
}
{
  const loc = resolveLocale(makeElement({ lang: "fr-FR" }));
  assert.equal(loc.language, "en");
  assert.equal(loc.region, "FR");
}

setHtml({ lang: "" });
{
  const loc = resolveLocale(makeElement());
  assert.equal(loc.language, "en");
  assert.equal(loc.region, "US");
  assert.equal(loc.tag, "en-US");
}

console.log("check-locale: ok");
