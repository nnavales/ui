import { describe, it } from "node:test";
import assert from "node:assert/strict";

describe("react port: SSR", () => {
  it("imports the built React entry and the core entry in plain Node", async () => {
    const react = await import("../ports/react/dist/index.js");
    const core = await import("../system/dist/esm/index.js");
    assert.ok(react.Button, "Button export missing");
    assert.ok(react.Select, "Select export missing");
    assert.ok(react.Modal, "Modal export missing");
    assert.ok(react.Chart, "Chart export missing");
    assert.equal(typeof core.Select, "object");
    assert.equal(typeof core.Modal, "object");
  });

  it("server-renders wrappers without touching DOM globals", async () => {
    const { renderToString } = await import("react-dom/server");
    const { createElement: h } = await import("react");
    const ui = await import("../ports/react/dist/index.js");

    const button = renderToString(h(ui.Button, { variant: "action", size: "lg" }, "Hi"));
    assert.match(button, /btn-action/);
    assert.match(button, /btn-lg/);

    const select = renderToString(
      h(ui.Select, { items: [{ value: "a", label: "Apple" }], placeholder: "Pick" }),
    );
    assert.match(select, /select-item/);
    assert.match(select, /data-placeholder/);

    const modal = renderToString(h(ui.Modal, { label: "Title" }, h("p", null, "body")));
    assert.match(modal, /role="dialog"/);
    assert.match(modal, /body/);

    const calendar = renderToString(h(ui.Calendar, { defaultValue: "2026-01-15" }));
    assert.match(calendar, /calendar-basic/);
    assert.match(calendar, /data-value="2026-01-15"/);

    const codeBlock = renderToString(
      h(ui.CodeBlock, { code: "const x = 1;", language: "javascript" }),
    );
    assert.match(codeBlock, /language-javascript/);
    assert.match(codeBlock, /const x = 1;/);
  });
});
