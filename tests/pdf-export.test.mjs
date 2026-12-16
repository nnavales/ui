import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

describe("pdf port: exporter", () => {
  const failsWith = async (promise, pattern) => {
    await assert.rejects(promise, (error) => {
      assert.match(String(error.stderr ?? error.message), pattern);
      return true;
    });
  };

  const writeDoc = (doc) => {
    const dir = mkdtempSync(join(tmpdir(), "doc-export-"));
    const input = join(dir, "doc.json");
    writeFileSync(input, JSON.stringify(doc));
    return { dir, input, out: join(dir, "doc.pdf") };
  };

  it("generates PDF and standalone HTML from a JSON document", { timeout: 180000 }, async () => {
    const dir = mkdtempSync(join(tmpdir(), "doc-export-"));
    const input = join(dir, "doc.json");
    writeFileSync(input, JSON.stringify({
      lang: "en",
      metadata: {
        brand: "TEST",
        publishedAt: "1 de enero de 2026",
        extra: { DOI: "10.1/test" },
      },
      header: { title: "Export test" },
      sections: [
        { title: "One", children: [{ type: "paragraph", text: "Hello export." }] },
      ],
    }));
    const out = join(dir, "doc.pdf");
    await run("node", ["ports/pdf/export.mjs", "--input", input, "--out", out, "--html"], {
      timeout: 120000,
    });
    const pdf = readFileSync(out);
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    const html = readFileSync(out.replace(/\.pdf$/, ".html"), "utf8");
    assert.ok(html.includes("doc-web-header"), "web copy carries the header chrome");
    assert.ok(html.includes("data:application/pdf;base64,"), "download is embedded");
    assert.ok(!html.includes('class="pdf-cover"'), "web copy omits the cover");
    assert.ok(html.includes("10.1/test"), "extra metadata reaches the panel");
    assert.ok(!existsSync(join(dir, ".doc-export-input.html")), "temporary input page is cleaned up");
  });

  it("fails loudly instead of producing a blank PDF for a broken page", { timeout: 180000 }, async () => {
    const dir = mkdtempSync(join(tmpdir(), "doc-export-broken-"));
    const input = join(dir, "broken.html");
    writeFileSync(input, "<!doctype html><html><body><script>throw new Error('boom')</script></body></html>");
    const out = join(dir, "broken.pdf");
    await assert.rejects(
      run("node", ["ports/pdf/export.mjs", "--input", input, "--out", out], { timeout: 120000 }),
      /Page failed to render: boom/,
    );
    assert.ok(!existsSync(out), "no PDF is written on failure");
  });

  it("rejects unknown fields by name", { timeout: 60000 }, async () => {
    const { input, out } = writeDoc({
      header: { title: "T" },
      sections: [],
      bogus: 1,
    });
    await failsWith(
      run("node", ["ports/pdf/export.mjs", "--data", input, "--out", out], { timeout: 30000 }),
      /"document" has unknown field\(s\): bogus/,
    );
    assert.ok(!existsSync(out), "no PDF is written on failure");
  });

  it("rejects an unknown block type by path", { timeout: 60000 }, async () => {
    const { input, out } = writeDoc({
      header: { title: "T" },
      sections: [{ title: "S", children: [{ type: "wat", text: "x" }] }],
    });
    await failsWith(
      run("node", ["ports/pdf/export.mjs", "--data", input, "--out", out], { timeout: 30000 }),
      /sections\[0\]\.children\[0\]\.type.*not a known block type/,
    );
    assert.ok(!existsSync(out), "no PDF is written on failure");
  });

  it("rejects a missing header", { timeout: 60000 }, async () => {
    const { input, out } = writeDoc({
      metadata: {},
      sections: [{ title: "S", children: [{ type: "paragraph", text: "x" }] }],
    });
    await failsWith(
      run("node", ["ports/pdf/export.mjs", "--data", input, "--out", out], { timeout: 30000 }),
      /"header" is required/,
    );
    assert.ok(!existsSync(out), "no PDF is written on failure");
  });

  it("rejects an unknown accent token", { timeout: 60000 }, async () => {
    const { input, out } = writeDoc({
      header: { title: "T" },
      metadata: { accent: "var(--accent-wat)" },
      sections: [],
    });
    await failsWith(
      run("node", ["ports/pdf/export.mjs", "--data", input, "--out", out], { timeout: 30000 }),
      /"metadata\.accent" must be a hex color or a var\(--accent-\*\) token/,
    );
    assert.ok(!existsSync(out), "no PDF is written on failure");
  });

  it("rejects a code language outside the bundled Prism set", { timeout: 60000 }, async () => {
    const { input, out } = writeDoc({
      header: { title: "T" },
      sections: [
        { title: "S", children: [{ type: "code", language: "bibtex", code: "@article{x,}" }] },
      ],
    });
    await failsWith(
      run("node", ["ports/pdf/export.mjs", "--data", input, "--out", out], { timeout: 30000 }),
      /sections\[0\]\.children\[0\]\.language.*not in the bundled Prism set/,
    );
    assert.ok(!existsSync(out), "no PDF is written on failure");
  });

  it("renders subtitle, kicker and an accent token", { timeout: 180000 }, async () => {
    const { input, out } = writeDoc({
      header: { kicker: "KickMarker123", title: "T" },
      metadata: { subtitle: "SubMarker123", accent: "var(--accent-sky)" },
      sections: [
        { title: "One", children: [{ type: "paragraph", text: "Hello export." }] },
      ],
    });
    await run("node", ["ports/pdf/export.mjs", "--data", input, "--out", out, "--html"], {
      timeout: 120000,
    });
    const pdf = readFileSync(out);
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
    const html = readFileSync(out.replace(/\.pdf$/, ".html"), "utf8");
    assert.ok(html.includes("KickMarker123"), "kicker reaches the web copy");
  });

  it("exports through the ui CLI with --data", { timeout: 180000 }, async () => {
    const { input, out } = writeDoc({
      header: { title: "CLI test" },
      sections: [
        { title: "One", children: [{ type: "paragraph", text: "Hello CLI." }] },
      ],
    });
    await run("node", ["cli.mjs", "pdf", "--data", input, "--out", out], {
      timeout: 120000,
    });
    const pdf = readFileSync(out);
    assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  });
});
