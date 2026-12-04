// usage: node record.mjs <video.html path> <name> <out file> [still t]
import { spawn } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [, , html, name, out, stillT] = process.argv;
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", [
  "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "rec-"))}`,
  "--window-size=1080,1920", "--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling",
  "--disable-renderer-backgrounding", "--allow-file-access-from-files", "about:blank"], { stdio: "ignore" });

const sleep = ms => new Promise(r => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(300);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === "page"); } catch {}
}
if (!target) { console.error("no chrome target"); chrome.kill(); process.exit(1); }
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send("Runtime.evaluate", { expression: expr, returnByValue: true })).result?.result?.value;

await send("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
const url = pathToFileURL(html).href + (stillT ? `?still&t=${stillT}` : "") + "#" + name;
await send("Page.navigate", { url });
const start = Date.now();
let st; while ((st = await ev("window.__state")) !== "done") {
  if (st === "error") { console.error("page error", await ev("window.__err")); chrome.kill(); process.exit(1); }
  if (Date.now() - start > 400000) { console.error("timeout, state", await ev("window.__state")); chrome.kill(); process.exit(1); }
  await sleep(500);
}
if (stillT) {
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(out, Buffer.from(shot.result.data, "base64"));
} else {
  const len = await ev("window.__b64.length");
  let b64 = "";
  for (let i = 0; i < len; i += 4_000_000) b64 += await ev(`window.__b64.slice(${i}, ${i + 4_000_000})`);
  writeFileSync(out, Buffer.from(b64, "base64"));
  console.log("mime", await ev("window.__mime"), JSON.stringify(await ev("window.__info")), await ev("window.__err"));
}
console.log("wrote", out);
ws.close(); chrome.kill(); process.exit(0);
