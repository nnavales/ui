/* Runs the DOM behavior harness in headless Chromium.
   Usage: node tests/run.mjs */
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const HARNESS = "file://" + path.join(HERE, "harness.html");

const args = [
    "--headless",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--virtual-time-budget=6000",
    "--dump-dom",
    HARNESS,
];

execFile("chromium", args, { maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
    if (error && !stdout) {
        console.error("Could not run headless Chromium:", error.message);
        process.exit(2);
    }
    const match = stdout.match(/RESULTS_JSON:(\{.*?\})<\/pre>/s);
    if (!match) {
        console.error("Harness did not report results.");
        console.error(stdout.slice(-2000));
        process.exit(2);
    }
    const report = JSON.parse(match[1]);
    for (const result of report.results) {
        const status = result.pass ? "PASS" : "FAIL";
        console.log(`${status}  ${result.name}${result.pass ? "" : " — " + result.detail}`);
    }
    console.log(`\n${report.passed}/${report.total} passed, ${report.failed} failed`);
    process.exit(report.failed ? 1 : 0);
});
