#!/usr/bin/env node
// Tests the shared locale resolver without a DOM: [lang]/[data-timezone] win, <html> is the default.
import assert from "node:assert/strict";
import { resolveLocale } from "../../src/internal/locale.ts";

const makeElement = ({ lang = null, timezone = null } = {}) => ({
  closest: (selector) => {
    if (selector === "[lang]") return lang === null ? null : { getAttribute: () => lang };
    if (selector === "[data-timezone]") return timezone === null ? null : { getAttribute: () => timezone };
    return null;
  },
});

const setHtml = ({ lang = "", timezone = null } = {}) => {
  globalThis.document = {
    documentElement: {
      lang,
      getAttribute: (name) => (name === "data-timezone" ? timezone : null),
    },
  };
};

setHtml({ lang: "es-AR", timezone: "America/Argentina/Buenos_Aires" });
{
  const loc = resolveLocale(makeElement());
  assert.equal(loc.language, "es");
  assert.equal(loc.region, "AR");
  assert.equal(loc.tag, "es-AR");
  assert.equal(loc.timezone, "America/Argentina/Buenos_Aires");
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
{
  const loc = resolveLocale(makeElement({ timezone: "UTC" }));
  assert.equal(loc.timezone, "UTC");
  assert.equal(loc.language, "es"); // inherited from html lang es-AR
}

setHtml({ lang: "", timezone: null });
{
  const loc = resolveLocale(makeElement());
  assert.equal(loc.language, "en");
  assert.equal(loc.region, "US");
  assert.equal(loc.tag, "en-US");
  assert.equal(typeof loc.timezone, "string");
  assert.ok(loc.timezone.length > 0);
}

console.log("check-locale: ok");
