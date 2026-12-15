import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

describe("pdf port: exporter", () => {
  it("generates PDF and standalone HTML from a JSON document", { timeout: 180000 }, async () => {
    const dir = mkdtempSync(join(tmpdir(), "doc-export-"));
    const input = join(dir, "doc.json");
    writeFileSync(input, JSON.stringify({
      lang: "en",
      metadata: {
        title: "Export test",
        brand: "TEST",
        publishedAt: "1 de enero de 2026",
        extra: { DOI: "10.1/test" },
      },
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
});
