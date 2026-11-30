// Frozen daily Outlook record (Cohort agent, 2026-11-30; council task of Nov 29).
// The Outlook picks are made in the browser only (outlook.js + web.js). This script loads the page headless ONE time,
// calls window.Outlook.snapshot() and adds today's record to outlook_days.json. A day that is already in the file is never
// changed, so the record cannot be fitted after the fact (no look-ahead: the picks are frozen before their 24 h result exists).
// Network: the page reads the data / backtest / lab / ev branches from LOCAL copies (branchesDir/<branch>/<file>).
// Every other outside request is blocked: no Hyperliquid call, no Worker call (Hyperliquid rate-limits; the page uses the
// snapshot prices of the data branch instead of live prices).
// Usage: node scripts/outlooksnap.mjs <siteDir> <branchesDir> <outlook_days.json> [--force]
//   --force: rewrite today's key (local tests only; the workflow never uses it).
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright";

const [SITE = ".", BR = "branches", OUT = "outlook_days.json", FORCE] = process.argv.slice(2);
const REPO = "stevenwsharp-ctrl/Hyperdash-Cohort-Tracker";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const read = f => { try { return fs.readFileSync(f); } catch (e) { return null; } };

const day = new Date().toISOString().slice(0, 10);
const prev = (() => { try { return JSON.parse(fs.readFileSync(OUT, "utf8")); } catch (e) { return { about: "", days: {} }; } })();
if (prev.days[day] && FORCE !== "--force") { console.log(`outlook record: ${day} is already frozen, nothing to do`); process.exit(0); }

const srv = http.createServer((q, r) => { const p = path.join(SITE, decodeURIComponent(new URL(q.url, "http://x").pathname).replace(/^\/+/, "") || "index.html"), b = read(p);
  if (!b) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TYPES[path.extname(p)] || "application/octet-stream" }); r.end(b); });
await new Promise(ok => srv.listen(0, "127.0.0.1", ok));
const port = srv.address().port, errs = [];
const br = await chromium.launch();
try {
  const pg = await br.newPage();
  pg.on("pageerror", e => errs.push(String(e && e.message || e)));
  await pg.route("**/*", rt => { const u = new URL(rt.request().url());
    if (u.hostname === "127.0.0.1") return rt.continue();
    if (u.hostname === "api.github.com" && /\/git\/ref\/heads\/data$/.test(u.pathname)) return rt.fulfill({ contentType: "application/json", body: JSON.stringify({ object: { sha: "data" } }) });
    if (u.hostname === "raw.githubusercontent.com") { const m = u.pathname.split("/").filter(Boolean); if (m.length >= 4 && `${m[0]}/${m[1]}`.toLowerCase() === REPO.toLowerCase()) { const b = read(path.join(BR, m[2], ...m.slice(3))); if (b) return rt.fulfill({ contentType: TYPES[path.extname(u.pathname)] || "application/octet-stream", body: b }); } return rt.fulfill({ status: 404, body: "" }); }
    return rt.abort(); });
  await pg.goto(`http://127.0.0.1:${port}/index.html?data=${encodeURIComponent(`https://raw.githubusercontent.com/${REPO}/data/`)}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  let snap = null;
  for (let i = 0; i < 60 && !snap; i++) { await pg.waitForTimeout(2000); snap = await pg.evaluate(async () => { try { const s = window.Outlook && await window.Outlook.snapshot(); return s && s.n ? s : null; } catch (e) { return null; } }); }
  // The signal web learns the backtest lessons after the first build (async). Wait (up to 90 s more) until the web lens has
  // picks, so the consensus has the same six systems as the page a visitor sees; if it never comes, keep the five-system record.
  const webOk = s => s && s.h24 && s.h24.web && (s.h24.web.L.length + s.h24.web.S.length) > 0;
  for (let i = 0; i < 45 && snap && !webOk(snap); i++) { await pg.waitForTimeout(2000); const s2 = await pg.evaluate(async () => { try { return await window.Outlook.snapshot(); } catch (e) { return null; } }); if (s2 && s2.n) snap = s2; }
  if (snap) snap.web = webOk(snap);
  if (!snap) throw new Error("Outlook.snapshot() gave no picks in 120 s" + (errs.length ? "; page errors: " + errs.slice(0, 3).join(" | ") : ""));
  const lt = (() => { try { return JSON.parse(read(path.join(BR, "data", "latest.json"))).t || null; } catch (e) { return null; } })();
  snap.dt = lt;   // the time of the data snapshot whose prices the picks use (px); the scorer starts the 6 h limit window here
  snap.errs = errs.length;
  prev.about = "Frozen daily Outlook record (24 h). One key per UTC day, written once at about 00:20 UTC and never changed. h24.<lens>.L/S = top 5 per side as [coin, score, px, lim, sd24]; lim = the page's limit entry (1/4 sigma of 24 h better than px, alive 6 h). base = every ranked market as [coin, px, sd24] (same limit order on every market). dt = time of the data prices. Writer: scripts/outlooksnap.mjs.";
  prev.days[day] = snap;
  fs.writeFileSync(OUT, JSON.stringify(prev));
  const c = snap.h24.cons || { L: [], S: [] };
  console.log(`outlook record ${day}: ${snap.n} markets, consensus ${c.L.length} long / ${c.S.length} short, data ${lt}, page errors ${errs.length}; days in file ${Object.keys(prev.days).length}`);
} finally { await br.close(); srv.close(); }
