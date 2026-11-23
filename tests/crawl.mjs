/* Loads the single root preview page in headless Chromium and verifies that
   every component section renders without errors or horizontal overflow.
   Usage: node tests/crawl.mjs */
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(HERE);
const URL = "file://" + path.join(ROOT, "index.html");
const PORT = 9333;

const browser = spawn("chromium", [
    "--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
    `--remote-debugging-port=${PORT}`, "--user-data-dir=/tmp/opencode/chrome-crawl",
    "about:blank",
], { stdio: "ignore" });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function endpoint() {
    for (let i = 0; i < 60; i += 1) {
        try {
            const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
            const list = await res.json();
            const target = list.find((t) => t.type === "page");
            if (target) return target.webSocketDebuggerUrl;
        } catch (_) { /* not ready */ }
        await sleep(100);
    }
    throw new Error("Chromium debugging endpoint did not start");
}

let id = 0;
async function main() {
    const ws = new WebSocket(await endpoint());
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

    const pending = new Map();
    const events = [];
    ws.onmessage = (message) => {
        const data = JSON.parse(message.data);
        if (data.id && pending.has(data.id)) {
            pending.get(data.id)(data.result);
            pending.delete(data.id);
        } else if (data.method) events.push(data);
    };
    const send = (method, params = {}) => new Promise((resolve) => {
        const callId = ++id;
        pending.set(callId, resolve);
        ws.send(JSON.stringify({ id: callId, method, params }));
    });

    await send("Runtime.enable");
    await send("Page.enable");
    await send("Log.enable");
    await send("Network.enable");

    let problems = 0;
    await send("Page.navigate", { url: URL });
    await sleep(2500);

    const exceptions = events
        .filter((e) => e.method === "Runtime.exceptionThrown")
        .map((e) => e.params.exceptionDetails.text + ": " +
            (e.params.exceptionDetails.exception?.description || "").split("\n")[0]);
    const failures = events
        .filter((e) => e.method === "Network.loadingFailed")
        .map((e) => e.params.errorText);
    for (const problem of [...new Set([...exceptions, ...failures])]) {
        if (/favicon/i.test(problem)) continue;
        console.log("FAIL " + problem);
        problems += 1;
    }

    const inspect = await send("Runtime.evaluate", {
        expression: `JSON.stringify({
            sections: document.querySelectorAll('section[id]').length,
            charts: document.querySelectorAll('.chart-card').length,
            chartErrors: document.querySelectorAll('.chart-card-error').length,
            thumbs: document.querySelectorAll('.slider-thumb').length
        })`,
        returnByValue: true,
    });
    const state = JSON.parse(inspect.result.value);
    console.log(`Sections: ${state.sections}, charts: ${state.charts}, ` +
        `chart errors: ${state.chartErrors}, ` +
        `slider thumbs: ${state.thumbs}`);
    if (state.sections < 55 || state.charts < 23 || state.chartErrors ||
        !state.thumbs) problems += 1;

    for (const width of [320, 375, 768, 1024, 1366, 1920]) {
        await send("Emulation.setDeviceMetricsOverride", {
            width, height: 900, deviceScaleFactor: 1, mobile: false,
        });
        await sleep(200);
        const result = await send("Runtime.evaluate", {
            expression: "JSON.stringify({s:document.documentElement.scrollWidth," +
                "c:document.documentElement.clientWidth})",
            returnByValue: true,
        });
        const size = JSON.parse(result.result.value);
        if (size.s > size.c) {
            console.log(`FAIL overflow at ${width}px: ${size.s} > ${size.c}`);
            problems += 1;
        }
    }

    console.log(problems ? `\n${problems} problem(s).` : "\nPreview page verified.");
    ws.close();
    browser.kill("SIGKILL");
    process.exit(problems ? 1 : 0);
}

main().catch((error) => {
    console.error(error);
    browser.kill("SIGKILL");
    process.exit(2);
});
