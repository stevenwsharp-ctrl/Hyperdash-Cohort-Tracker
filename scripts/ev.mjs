// EV governor · one scorecard for SOXX Sniper, Cohort Sniper and LETF Sniper. Runs after the US close (GitHub Actions).
// For every decision, prediction and result that can be scored, it writes: trades, expected value (EV) per trade, the
// z-score, the recent half vs the older half, and a ruling:
//   mute    EV < 0 with z ≤ −2 (a proven loser): factor 0, but only where a page or bot reads that item id
//           (council Nov 24: the SOXX bots read idea.* only; half.* and live.* are shown, not gates)
//   cut     EV < 0 with z ≤ −1, or the recent half lost while the whole won (decay): half weight (factor 0.5)
//   back    EV > 0 with z ≥ 2 and the recent half also > 0: more weight (factor 1.25)
//   watch   not proven either way (factor 1)
// The pages read ev.json (evrules.js) and apply the factors at once: this is the mechanical redirect. The four agents
// (scheduled Claude sessions) read the same file every day and change the code when a ruling asks for more than a weight.
// Sources: SOXX Sniper's paper bots (bots branch), Cohort Sniper's Outlook backtest, signal backtest and bet lab
// (backtest and lab branches), LETF Sniper's hard-reversal and fast-move rules (tested here on 7 days of 1-minute bars).
// Output: the "ev" branch: ev.json (the agents' notes in agents/ are kept).
import fs from "fs";
const OUT = process.argv[2] || "ev", sleep = ms => new Promise(r => setTimeout(r, ms));
const rd = f => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } };
async function getJ(url) { try { const r = await fetch(url, { headers: { "user-agent": "ev-governor" } }); return r.ok ? await r.json() : null; } catch (e) { return null; } }
function rule(x) { const { n, ev, z, recent, older } = x; if (!(n >= 12) || !isFinite(ev) || !isFinite(z)) return { ...x, status: "watch", factor: 1, why: "too few results" };
  if (ev < 0 && z <= -2) return { ...x, status: "mute", factor: 0, why: "proven negative EV" };
  if (ev < 0 && z <= -1) return { ...x, status: "cut", factor: 0.5, why: "negative EV, not yet proven" };
  if (ev > 0 && isFinite(recent) && recent < 0 && isFinite(older) && older > 0) return { ...x, status: "cut", factor: 0.5, why: "decay: the recent half lost" };
  if (ev > 0 && z >= 2 && !(isFinite(recent) && recent < 0)) return { ...x, status: "back", factor: 1.25, why: "proven positive EV" };
  return { ...x, status: "watch", factor: 1, why: ev < 0 ? "negative, weak evidence" : "positive, not proven" }; }
const mean = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : NaN, sd = a => { const m = mean(a); return Math.sqrt(a.reduce((p, q) => p + (q - m) ** 2, 0) / Math.max(1, a.length - 1)); };
const fromList = (id, desc, unit, v) => { const n = v.length, m = mean(v), s = sd(v) || 1e-9, h = Math.floor(n / 2); return rule({ id, desc, unit, n, ev: m, z: m / (s / Math.sqrt(n)), hit: n ? v.filter(x => x > 0).length / n : NaN, older: mean(v.slice(0, h)), recent: mean(v.slice(h)) }); };

// ---------- SOXX Sniper: the paper bots ----------
async function soxx() { const B = await getJ("https://raw.githubusercontent.com/stevenwsharp-ctrl/SOXX-Sniper/bots/bots.json?t=" + Date.now()); if (!B) return { err: "bots.json not found" };
  const items = [];
  // Council, Nov 18 2026 (SOXX agent request): bots.json keeps only the last 60 trades (live and replay mixed), so replay trades
  // pushed old live trades out and bot.<bot>.live could fall with no loss. Score live trades from ALL live trades in state.json
  // (bots branch; it does not roll), oldest first; bots.json is the fallback.
  const ST = await getJ("https://raw.githubusercontent.com/stevenwsharp-ctrl/SOXX-Sniper/bots/state.json?t=" + Date.now());
  for (const [k, b] of Object.entries(B.bots || {})) { const T = (b.trades || []).slice().reverse(); /* trades are newest first in the file */
    const sl = ST && ST.bots && ST.bots[k] && (ST.bots[k].trades || []).filter(x => !x.bt && isFinite(x.r) && x.t0).sort((x, y) => x.t0 - y.t0);
    const all = !!(sl && sl.length), live = all ? sl.map(x => x.r) : T.filter(x => !x.bt).map(x => x.r), bt = T.filter(x => x.bt).map(x => x.r);
    // Council, Nov 19 2026 (SOXX agent request): the worst live trade (r, ET date, symbol, idea), because one tail trade
    // (AMDL -18.9 % in 30 min on Nov 19) was larger than all earlier letf live profit and the mean hid it. Display field only.
    const wst = all ? sl.reduce((p, x) => !p || x.r < p.r ? x : p, null) : null;
    if (live.length) items.push({ ...fromList(`bot.${k}.live`, `${b.name}: live paper trades (per $1,000 bet${all ? ", all live trades" : ", last 60 in the file"})`, "ret", live), ...(wst ? { worst: { r: +wst.r.toFixed(5), d: new Date(wst.t0 - 5 * 36e5).toISOString().slice(0, 10), sym: wst.sym, idea: wst.idea, plan: wst.plan } } : {}) });
    if (bt.length) items.push(fromList(`bot.${k}.bt`, `${b.name}: walk-forward backtest trades (last 60 in the file)`, "ret", bt));
    // Council, Dec 1 2026 (SOXX agent request): each live trade split into the limit discount (signal / fill − 1) and the
    // move from the signal to the exit (exit / signal − 1); r ≈ discount + move − cost. All, by limit depth (ATR), by idea, and
    // by idea × depth, so depth and idea are not mixed (live letf 1 ATR −0.62 % per trade, but most of it is one idea). Record only.
    // Council, Dec 2 2026 (SOXX agent request): each group also has days (ET trading days with a trade) and dn (days whose sum r < 0).
    if (all) { const F = sl.filter(x => x.sig > 0 && x.fill > 0 && x.px > 0), g = A => { const dd = {}; for (const x of A) { const d = new Date(x.t0 - 5 * 36e5).toISOString().slice(0, 10); dd[d] = (dd[d] || 0) + x.r; }
        return { n: A.length, disc: +mean(A.map(x => x.sig / x.fill - 1)).toFixed(5), own: +mean(A.map(x => x.px / x.sig - 1)).toFixed(5), r: +mean(A.map(x => x.r)).toFixed(5), days: Object.keys(dd).length, dn: Object.values(dd).filter(v => v < 0).length }; };
      const by = f => { const o = {}; F.forEach(x => (o[f(x)] || (o[f(x)] = [])).push(x)); return Object.fromEntries(Object.keys(o).sort().map(q => [q, g(o[q])])); };
      if (F.length >= 5) { const x = fromList(`fill.${k}.live`, `${b.name}: live trades split into the limit discount and the move after the signal (r ≈ disc + own − cost)`, "ret", F.map(y => y.r));
        items.push({ ...x, ruling: x.status, status: "watch", factor: 1, why: "record only", disc: g(F).disc, own: g(F).own, byK: by(y => y.k), byIdea: by(y => y.idea), byIdeaK: by(y => `${y.idea}@${y.k}`) }); } }
    items.push(rule({ id: `bot.${k}.all`, desc: `${b.name}: all trades (live ${b.all.n}, backtest ${b.bt ? b.bt.n : 0})`, unit: "usd", n: (b.all.n || 0) + (b.bt ? b.bt.n : 0), ev: ((b.all.usd || 0) + (b.bt ? b.bt.usd : 0)) / Math.max(1, (b.all.n || 0) + (b.bt ? b.bt.n : 0)), z: NaN })); }
  // versions grouped by idea and class (shadow trades: the biggest sample)
  const G = {}; (B.arms || []).forEach(a => { const k = `${a.cl === "L" ? "funds" : "spot"}.${a.idea}`, g = G[k] || (G[k] = { n: 0, s: 0, tz: 0 }); g.n += a.n; g.s += a.m * a.n; g.tz += a.t * Math.sqrt(a.n); });
  // Council, Nov 8 2026: each signal is traded by all versions of its idea (3 entry depths × 5 exits), so the version trades
  // are strongly correlated and z over all of them is too large (up to √versions). zSig = z / √versions (the worst case: all
  // versions trade every signal). When dated.json (bots branch) has 8+ days, zDay (a block z over the daily means) is the
  // z for the ruling; until then a "back" also needs zSig ≥ 2, and a mute keeps the trade-level z (a mute only stops
  // trades with a negative estimate; a back adds weight and needs real proof).
  const V = {}; (B.arms || []).forEach(a => { const k = `${a.cl === "L" ? "funds" : "spot"}.${a.idea}`; V[k] = (V[k] || 0) + 1; });
  const DT = await getJ("https://raw.githubusercontent.com/stevenwsharp-ctrl/SOXX-Sniper/bots/dated.json?t=" + Date.now()), DY = {};
  if (DT && DT.days) for (const [d, X] of Object.entries(DT.days)) for (const [kk, v] of Object.entries(X || {})) { const m = /^([SL])\|([a-z0-9]+)@/.exec(kk); if (!m || !Array.isArray(v) || !(v[0] > 0)) continue;
    const k = `${m[1] === "L" ? "funds" : "spot"}.${m[2]}`, a = (DY[k] || (DY[k] = {})), x = a[d] || (a[d] = [0, 0]); x[0] += v[0]; x[1] += v[1]; }
  for (const [k, g] of Object.entries(G)) { const z = g.tz / Math.sqrt(g.n), zSig = z / Math.sqrt(V[k] || 1), dm = Object.keys(DY[k] || {}).sort().map(d => DY[k][d][1] / DY[k][d][0]), D = dm.length, h = Math.floor(D / 2);
    const zDay = D >= 3 ? mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(D)) : NaN, useDay = D >= 8;
    // Council, Nov 9 2026: at 8+ days the day z (8 points, low power) would have lifted the mutes of ideas that lose at every
    // trade-level test (spot pull: z −22 over trades, −5.7 per signal; day z −2.5 → only cut). A mute only stops trades with a
    // negative estimate, so a negative idea keeps the trade-level z. A "back" adds weight and needs proof in BOTH ways:
    // z per signal ≥ 2, and (with 3+ days) day z ≥ 2. Example Nov 9: spot sqz trade z 9.8, per signal 2.5, day z 0.1 → watch.
    const ev0 = g.s / g.n;
    let x = rule({ id: `idea.${k}`, desc: `${B.ideas && B.ideas[k.split(".")[1]] || k} (${k.split(".")[0]}, all 15 versions)`, unit: "ret", n: g.n, ev: ev0, z: useDay && ev0 > 0 ? zDay : z, zTrades: z, zSig, versions: V[k] || 1, days: D, zDay, ...(useDay ? { older: mean(dm.slice(0, h)), recent: mean(dm.slice(h)) } : {}) });
    if (x.status === "back" && !(zSig >= 2 && (D < 3 || zDay >= 2))) x = { ...x, status: "watch", factor: 1, why: `positive, not proven per signal and per day (z per signal ${zSig.toFixed(1)}, day z ${isFinite(zDay) ? zDay.toFixed(1) : "–"})` };
    items.push(x); }
  // Council, Nov 9 2026 (SOXX agent request): the bots' time gate reads the dated record per class × idea × half hour. Score
  // each half hour of every idea that is not muted and has EV > 0 (the ideas the bots trade): per-day means, z over the days (each day counts one time), older half of
  // the days vs the newer half. Only half hours with 30+ trades on 4+ days. Same keys as bots.mjs timeRec().
  const HH = b => { const m = 570 + 30 * b; return `${Math.floor(m / 60) > 12 ? Math.floor(m / 60) - 12 : Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; };
  if (DT && DT.days) for (const it of items.filter(i => /^idea\./.test(i.id) && i.status !== "mute" && i.ev > 0)) { const [, cn, idea] = it.id.split("."), cl = cn === "funds" ? "L" : "S";
    for (let b = 0; b < 13; b++) { const ds = Object.keys(DT.days).sort().map(d => DT.days[d][`${cl}|${idea}@${b}`]).filter(v => Array.isArray(v) && v[0] > 0); const n = ds.reduce((p, v) => p + v[0], 0); if (ds.length < 4 || n < 30) continue;
      const dm = ds.map(v => v[1] / v[0]), h = Math.floor(dm.length / 2);
      items.push(rule({ id: `half.${cn}.${idea}.${b}`, desc: `${cn} ${idea}: trades started ${HH(b)}–${HH(b + 1)} ET (dated record, all versions, z over ${dm.length} days)`, unit: "ret", n, ev: ds.reduce((p, v) => p + v[1], 0) / n, z: mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(dm.length)), days: dm.length, older: mean(dm.slice(0, h)), recent: mean(dm.slice(h)) })); } }
  // Council, Nov 11 2026 (SOXX agent request): the same half-hour record for the MUTED ideas (the bots do not trade them),
  // as WATCH only (shadow: true, factor 1), and only pockets with EV > 0: a pocket of a muted idea is never backed here. The agent unmutes a pocket only after
  // its own walk-forward test on days after the pocket was found (first candidate: half.funds.pull.1, found Nov 11).
  if (DT && DT.days) for (const it of items.filter(i => /^idea\./.test(i.id) && !(i.status !== "mute" && i.ev > 0))) { const [, cn, idea] = it.id.split("."), cl = cn === "funds" ? "L" : "S";
    for (let b = 0; b < 13; b++) { const dd = Object.keys(DT.days).sort().filter(d => Array.isArray(DT.days[d][`${cl}|${idea}@${b}`]) && DT.days[d][`${cl}|${idea}@${b}`][0] > 0), ds = dd.map(d => DT.days[d][`${cl}|${idea}@${b}`]); const n = ds.reduce((p, v) => p + v[0], 0); if (ds.length < 4 || n < 30) continue;
      const dm = ds.map(v => v[1] / v[0]), h = Math.floor(dm.length / 2), r = rule({ id: `half.${cn}.${idea}.${b}`, desc: `${cn} ${idea} (idea muted): trades started ${HH(b)}–${HH(b + 1)} ET (dated record, all versions, z over ${dm.length} days) — shadow, watch only`, unit: "ret", n, ev: ds.reduce((p, v) => p + v[1], 0) / n, z: mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(dm.length)), days: dm.length, older: mean(dm.slice(0, h)), recent: mean(dm.slice(h)), shadow: true, ...(cn === "funds" && idea === "pull" && b === 1 ? { newDays: Object.fromEntries(dd.map((d, i) => [d, i]).filter(([d]) => d >= "2026-11-12").map(([d, i]) => [d, { n: ds[i][0], m: +(ds[i][1] / ds[i][0]).toFixed(5) }])) } : {}) });
      if (r.ev > 0) items.push({ ...r, ruling: r.status, status: "watch", factor: 1, why: `shadow of a muted idea (would be ${r.status}): watch only` }); } }
  // Council, Nov 10 2026 (SOXX agent request): the LIVE bot trades per half hour of the signal (ET), so the page and the agents
  // can see if the live loss after 11:30 stops. Per half hour: all live trades in bots.json (the file keeps the last 60 trades
  // per bot, so this record rolls). live.<bot>.late / .early: the 11:30 ET split was found on the trades up to Nov 10, so these
  // two items count ONLY live trades from Nov 11 on (out of sample for the split and for the Nov 10 day-rule gate).
  const etF = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const etP = t => { const o = Object.fromEntries(etF.formatToParts(new Date(t)).map(x => [x.type, x.value])); return { d: `${o.year}-${o.month}-${o.day}`, m: +o.hour * 60 + +o.minute }; };
  // Council, Nov 11 2026 (SOXX agent request): bots.mjs now writes every LIVE trade to dated.json ("live|<bot>@<half hour>"
  // → [n, sum r, sum r², wins] per signal day, from all live trades in state.json, so it does not roll). When these keys are
  // there, live.<bot>.<b> and live.<bot>.early / .late read them: n and EV over all trades, z over the days (each day counts
  // one time) with 3+ days, else the trade-level z from the sums; older / newer half of the days. early = before 11:30 ET
  // (half hours 0–3), late = 11:30 on; early / late still count only days from Nov 11 2026 (out of sample for the split).
  const LV = {}; if (DT && DT.days) for (const [d, X] of Object.entries(DT.days)) for (const [kk, v] of Object.entries(X || {})) { const m = /^live\|([a-z]+)@(\d+)$/.exec(kk); if (!m || !Array.isArray(v) || !(v[0] > 0)) continue;
    ((LV[m[1]] || (LV[m[1]] = {}))[d] || (LV[m[1]][d] = {}))[+m[2]] = v; }
  const fromDays = (id, desc, rows, ex, min = 3) => { const n = rows.reduce((p, v) => p + v[0], 0); if (n < min) return; const S1 = rows.reduce((p, v) => p + v[1], 0), S2 = rows.reduce((p, v) => p + v[2], 0), m = S1 / n;
    const sdT = Math.sqrt(Math.max(0, (S2 - n * m * m) / Math.max(1, n - 1))) || 1e-9, dm = rows.map(v => v[1] / v[0]), D = dm.length, h = Math.floor(D / 2);
    const z = D >= 3 ? mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(D)) : n >= 2 ? m / (sdT / Math.sqrt(n)) : NaN;   // one trade: no z
    items.push(rule({ id, desc, unit: "ret", n, ev: m, z, zTrades: m / (sdT / Math.sqrt(n)), hit: rows.reduce((p, v) => p + v[3], 0) / n, days: D, ...(D >= 2 ? { older: mean(dm.slice(0, h)), recent: mean(dm.slice(h)) } : {}), src: "dated.json", ...(ex || {}) })); };
  for (const [k, b] of Object.entries(B.bots || {})) { if (!LV[k]) continue; const ds = Object.keys(LV[k]).sort(), sum = (d, f) => { const o = [0, 0, 0, 0]; for (const [bb, v] of Object.entries(LV[k][d])) if (f(+bb)) v.forEach((x, i) => o[i] += x); return o; };
    for (let bb = 0; bb < 13; bb++) fromDays(`live.${k}.${bb}`, `${b.name}: LIVE trades started ${HH(bb)}–${HH(bb + 1)} ET (all live trades, dated record, by day)`, ds.map(d => LV[k][d][bb]).filter(v => v && v[0] > 0));
    for (const [nm, f, tx] of [["early", bb => bb < 4, "before 11:30"], ["late", bb => bb >= 4, "11:30 and later"]]) fromDays(`live.${k}.${nm}`, `${b.name}: LIVE trades started ${tx} ET, from Nov 11 2026 only (split fixed before these trades; dated record, by day)`, ds.filter(d => d >= "2026-11-11").map(d => sum(d, f)).filter(v => v[0] > 0), { from: "2026-11-11" }, 1);
    // Council, Nov 13 2026 (SOXX agent request): the bots pick the best-scored version from Nov 16 2026 (b09fdad, no random
    // draw). live.<bot>.pick = all live trades from Nov 16; live.<bot>.draw = the last random-draw days (Nov 11–13), same form.
    fromDays(`live.${k}.pick`, `${b.name}: LIVE trades from Nov 16 2026 (best-score version pick; dated record, by day)`, ds.filter(d => d >= "2026-11-16").map(d => sum(d, () => true)).filter(v => v[0] > 0), { from: "2026-11-16" }, 1);
    fromDays(`live.${k}.draw`, `${b.name}: LIVE trades Nov 11–13 2026 (random-draw version pick; dated record, by day)`, ds.filter(d => d >= "2026-11-11" && d < "2026-11-16").map(d => sum(d, () => true)).filter(v => v[0] > 0), { from: "2026-11-11", to: "2026-11-13" }, 1); }
  for (const [k, b] of Object.entries(B.bots || {})) { if (LV[k]) continue; const lv = (b.trades || []).filter(x => !x.bt && isFinite(x.r) && x.t0).map(x => ({ ...etP(x.t0), r: x.r, t: x.t0 })).sort((x, y) => x.t - y.t);
    for (let bb = 0; bb < 13; bb++) { const a = lv.filter(x => Math.floor((x.m - 570) / 30) === bb); if (a.length < 3) continue;
      items.push({ ...fromList(`live.${k}.${bb}`, `${b.name}: LIVE trades started ${HH(bb)}–${HH(bb + 1)} ET (last 60 trades in the file)`, "ret", a.map(x => x.r)), days: new Set(a.map(x => x.d)).size }); }
    for (const [nm, f, ds] of [["early", x => x.m < 690, "before 11:30"], ["late", x => x.m >= 690, "11:30 and later"]]) { const a = lv.filter(x => x.d >= "2026-11-11" && f(x));
      if (a.length) items.push({ ...fromList(`live.${k}.${nm}`, `${b.name}: LIVE trades started ${ds} ET, from Nov 11 2026 only (split fixed before these trades)`, "ret", a.map(x => x.r)), days: new Set(a.map(x => x.d)).size, from: "2026-11-11" }); } }
  // Council, Nov 14 2026 (SOXX agent request): LIVE trades by exit kind (stop, time, target, trail, close), from all live trades in
  // state.json (bots branch; it does not roll). Record only: status watch, factor 1 (ruling = what the rule would say). A stop share
  // that loses is normal; read it with the plan's total.
  if (ST && ST.bots) for (const [k, sb] of Object.entries(ST.bots)) { const lv = (sb.trades || []).filter(x => !x.bt && isFinite(x.r) && x.t0 && x.why).sort((x, y) => x.t0 - y.t0), nm = (B.bots && B.bots[k] && B.bots[k].name) || k;
    for (const w of [...new Set(lv.map(x => x.why))].sort()) { const a = lv.filter(x => x.why === w); if (a.length < 3) continue; const r = fromList(`live.${k}.exit.${w}`, `${nm}: LIVE trades that ended on "${w}" (all live trades in state.json) — record only`, "ret", a.map(x => x.r));
      items.push({ ...r, ruling: r.status, status: "watch", factor: 1, why: `record only (would be ${r.status})`, usd: +a.reduce((p, x) => p + (x.usd || 0), 0).toFixed(2), days: new Set(a.map(x => etP(x.t0).d)).size }); } }
  // Council, Nov 29 2026 (SOXX agent request): the live trades against the market of the same minutes. state.json trades with mk
  // (SOXX from the fill bar to the exit bar), sd (side) and lv (leverage), from SOXX-Sniper 2f58a25. mkt.<bot>.rel: per trade
  // r − sd × lv × mk (beta fixed at 1: a SOXX unit on the same side and leverage, no fit, so no look-ahead), oldest first, so
  // older / recent are the halves; perDay = the same per ET day. b = the bot file's fitted beta (shown only). Record only.
  if (ST && ST.bots) for (const [k, sb] of Object.entries(ST.bots)) { const a = (sb.trades || []).filter(x => !x.bt && isFinite(x.r) && x.t0 && isFinite(x.mk) && isFinite(x.sd) && isFinite(x.lv)).sort((x, y) => x.t0 - y.t0); if (a.length < 3) continue;
    const nm = (B.bots && B.bots[k] && B.bots[k].name) || k, rel = x => x.r - x.sd * x.lv * x.mk, r = fromList(`mkt.${k}.rel`, `${nm}: LIVE trades after the market's move in the same minutes (r minus side × leverage × SOXX move; SOXX is a proxy) — record only`, "ret", a.map(rel)), byD = {};
    a.forEach(x => { const d = etP(x.t0).d, y = byD[d] || (byD[d] = [0, 0, 0]); y[0]++; y[1] += x.r; y[2] += rel(x); });
    const dm = Object.values(byD).map(y => y[2] / y[0]), dz = dm.length >= 3 ? mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(dm.length)) : NaN, mb = B.mkt && B.mkt[k];
    items.push({ ...r, ruling: r.status, status: "watch", factor: 1, why: `record only (would be ${r.status}; ${dm.length} day${dm.length === 1 ? "" : "s"})`, raw: +mean(a.map(x => x.r)).toFixed(5), mkt: +mean(a.map(x => x.sd * x.lv * x.mk)).toFixed(5), b: mb && isFinite(mb.b) ? mb.b : null, nDays: dm.length, dayZ: isFinite(dz) ? +dz.toFixed(2) : null,
      perDay: Object.fromEntries(Object.keys(byD).sort().map(d => [d, { n: byD[d][0], m: +(byD[d][1] / byD[d][0]).toFixed(5), rel: +(byD[d][2] / byD[d][0]).toFixed(5) }])) }); }
  (B.arms || []).filter(a => a.n >= 30).sort((a, b) => b.t - a.t).slice(0, 5).forEach(a => items.push(rule({ id: `arm.${a.cl}.${a.idea}.${a.k}.${a.plan}`, desc: `best version: ${a.cl === "L" ? "funds" : "spot"} ${a.idea}, limit ${a.k} ATR, ${a.plan}`, unit: "ret", n: a.n, ev: a.m, z: a.t })));
  for (const cl of ["S", "L"]) (B.times && B.times[cl] || []).filter(x => x.n >= 50).forEach(x => items.push(rule({ id: `time.${cl}.${x.b}`, desc: `${cl === "L" ? "funds" : "spot"} trades started ${x.name} ET`, unit: "ret", n: x.n, ev: x.m, z: NaN })));
  // Council, Nov 30 2026 (SOXX agent request): the best day out. topDay = the day that carries the most of the total (largest
  // day sum of the same sign as the total); rest = n and mean per fill WITHOUT that day; restDays / restUp = days left and days
  // above 0. Nov 30: spot rsi muted +$334, of it +$325 on Nov 23. Record only: no ruling reads it.
  const topRest = byD => { const e = Object.entries(byD).filter(([, v]) => v[0] > 0); if (e.length < 2) return {}; const S = e.reduce((p, [, v]) => p + v[1], 0), N = e.reduce((p, [, v]) => p + v[0], 0);
    const t = e.reduce((a, b) => (S >= 0 ? b[1][1] > a[1][1] : b[1][1] < a[1][1]) ? b : a), rn = N - t[1][0], r = e.filter(x => x[0] !== t[0]);
    return { topDay: { d: t[0], n: t[1][0], m: +(t[1][1] / t[1][0]).toFixed(5), usd: +(t[1][1] * 1000).toFixed(2) }, rest: { n: rn, m: rn ? +((S - t[1][1]) / rn).toFixed(5) : null, usd: +((S - t[1][1]) * 1000).toFixed(2), days: r.length, up: r.filter(([, v]) => v[1] > 0).length } }; };
  // Council, Nov 19 2026 (SOXX agent request): the fills that each live-bot gate BLOCKED, by day, from dated.json
  // ("skip|<bot>|<why>@<half hour>" = [n, sum r, sum r², wins] of the shadow fills the gate skipped). skip.<bot>.<why>: n and
  // EV per blocked fill, z over the days, older / newer half of the days, and n and mean per day. EV > 0 = the gate blocked
  // winners (it cost money); EV < 0 = the gate saved money. Record only (status watch, factor 1): no bot reads it. A new
  // reason written by bots.mjs (for example a split of "time", or "muted.<idea>") is scored with no change here.
  { const SK = {}; if (DT && DT.days) for (const [d, X] of Object.entries(DT.days)) for (const [kk, v] of Object.entries(X || {})) { const m = /^skip\|([a-z]+)\|([a-z0-9_.]+)@(\d+)$/.exec(kk); if (!m || !Array.isArray(v) || !(v[0] > 0)) continue;
      const o = ((SK[m[1] + "|" + m[2]] || (SK[m[1] + "|" + m[2]] = {}))[d] || (SK[m[1] + "|" + m[2]][d] = [0, 0, 0, 0])); v.forEach((x, i) => o[i] += x); }
    for (const [kw, byD] of Object.entries(SK).sort()) { const [k, why] = kw.split("|"), ds = Object.keys(byD).sort(), nm = (B.bots && B.bots[k] && B.bots[k].name) || k, n0 = items.length;
      fromDays(`skip.${k}.${why}`, `${nm}: shadow fills BLOCKED by the "${why}" gate (dated record, by day; EV > 0 = the gate cost money) — record only`, ds.map(d => byD[d]), { from: ds[0] }, 1);
      if (items.length > n0) { const it = items[items.length - 1]; Object.assign(it, { ruling: it.status, status: "watch", factor: 1, why: `record only (would be ${it.status})`, perDay: Object.fromEntries(ds.map(d => [d, { n: byD[d][0], m: +(byD[d][1] / byD[d][0]).toFixed(5), usd: +(byD[d][1] * 1000).toFixed(2) }])), ...topRest(byD) }); } } }
  // Council, Nov 21 2026 (SOXX agent request): the bot's PICKED version at each signal, before any gate, from dated.json
  // ("pick|<bot>|<spot|funds>.<idea>@<half hour>" = [n, sum r, sum r², wins] of the shadow trade of the picked version; it counts
  // only when price touched the limit). pick.<bot>.<spot|funds>.<idea>: n and EV per fill, z over the days, older / newer half of
  // the days, n and mean per day. Next to idea.<class>.<idea> (mean of all 15 versions) this gives the "mute by the picked version"
  // test. Record only (status watch, factor 1): no bot or page reads it. Data from Nov 23 2026.
  { const PK = {}; if (DT && DT.days) for (const [d, X] of Object.entries(DT.days)) for (const [kk, v] of Object.entries(X || {})) { const m = /^pick\|([a-z]+)\|((?:spot|funds)\.[a-z0-9_]+)@(\d+)$/.exec(kk); if (!m || !Array.isArray(v) || !(v[0] > 0)) continue;
      const o = ((PK[m[1] + "|" + m[2]] || (PK[m[1] + "|" + m[2]] = {}))[d] || (PK[m[1] + "|" + m[2]][d] = [0, 0, 0, 0])); v.forEach((x, i) => o[i] += x); }
    for (const [kw, byD] of Object.entries(PK).sort()) { const [k, nmI] = kw.split("|"), ds = Object.keys(byD).sort(), nm = (B.bots && B.bots[k] && B.bots[k].name) || k, n0 = items.length;
      fromDays(`pick.${k}.${nmI}`, `${nm}: shadow fills of the version the bot PICKED for ${nmI.replace(".", " ")} (before any gate; dated record, by day) — record only`, ds.map(d => byD[d]), { from: ds[0] }, 1);
      if (items.length > n0) { const it = items[items.length - 1]; Object.assign(it, { ruling: it.status, status: "watch", factor: 1, why: `record only (would be ${it.status})`, perDay: Object.fromEntries(ds.map(d => [d, { n: byD[d][0], m: +(byD[d][1] / byD[d][0]).toFixed(5) }])), ...topRest(byD) }); } } }
  // Council, Nov 22 2026 (SOXX agent request): the shadow-only idea "twin" (bots.mjs da781a1: buy an inverse fund when its long twin
  // turns down from a stretch up). Dated keys "<S|L>|twin|<limit>|<plan>" = [n, sum r, sum r², wins], all 15 versions pooled per day.
  // twin.<spot|funds>: n and EV per fill, z over the days, older / newer half of the days, and per version (n, mean). Record only
  // (status watch, factor 1): no bot trades it and no page rule reads it. Data from Nov 23 2026.
  { const TW = {}, TV = {}; if (DT && DT.days) for (const [d, X] of Object.entries(DT.days)) for (const [kk, v] of Object.entries(X || {})) { const m = /^([SL])\|twin\|([0-9.]+)\|([a-z0-9]+)$/.exec(kk); if (!m || !Array.isArray(v) || !(v[0] > 0)) continue;
      const c = m[1] === "L" ? "funds" : "spot", o = ((TW[c] || (TW[c] = {}))[d] || (TW[c][d] = [0, 0, 0, 0])); v.forEach((x, i) => o[i] += x);
      const y = ((TV[c] || (TV[c] = {}))[m[2] + " " + m[3]] || (TV[c][m[2] + " " + m[3]] = [0, 0])); y[0] += v[0]; y[1] += v[1]; }
    for (const [c, byD] of Object.entries(TW).sort()) { const ds = Object.keys(byD).sort(), n0 = items.length;
      fromDays(`twin.${c}`, `${c}: shadow idea "twin" (inverse fund when its long twin turns down from a stretch up), all 15 versions pooled (dated record, by day) — record only, no bot trades it`, ds.map(d => byD[d]), { from: ds[0] }, 1);
      if (items.length > n0) { const it = items[items.length - 1]; Object.assign(it, { ruling: it.status, status: "watch", factor: 1, why: `record only (would be ${it.status})`, perDay: Object.fromEntries(ds.map(d => [d, { n: byD[d][0], m: +(byD[d][1] / byD[d][0]).toFixed(5) }])), versions: Object.fromEntries(Object.entries(TV[c]).sort().map(([k, y]) => [k, { n: y[0], m: +(y[1] / y[0]).toFixed(5) }])) }); } } }
  // Council, Nov 25 2026 (SOXX agent request): the fast-move flag at each signal (bots.mjs b7babff). Dated keys
  // "fast|<S|L>|<idea>|<f0|fu|fd>" = [n, sum r, sum r², wins], all versions pooled per day. f0 = no fast move, fu / fd = the
  // 5-min move at the signal bar was 4σ+ up / down (σ of the 1-min moves up to that bar; 4 = the LETF fast.5m.15m value, not
  // fitted). fast.<spot|funds>.<idea>.<f0|fu|fd>: n and EV per fill, z over the days, older / newer half of the days, n and mean
  // per day. Record only (status watch, factor 1): no bot or page reads it. A gate needs a walk-forward test on older days first.
  { const FS = {}; if (DT && DT.days) for (const [d, X] of Object.entries(DT.days)) for (const [kk, v] of Object.entries(X || {})) { const m = /^fast\|([SL])\|([a-z0-9_]+)\|(f0|fu|fd)$/.exec(kk); if (!m || !Array.isArray(v) || !(v[0] > 0)) continue;
      const id = `fast.${m[1] === "L" ? "funds" : "spot"}.${m[2]}.${m[3]}`, o = ((FS[id] || (FS[id] = {}))[d] || (FS[id][d] = [0, 0, 0, 0])); v.forEach((x, i) => o[i] += x); }
    const TX = { f0: "no fast move at the signal", fu: "after a fast move UP (5-min move 4σ+)", fd: "after a fast move DOWN (5-min move 4σ+)" };
    for (const [id, byD] of Object.entries(FS).sort()) { const ds = Object.keys(byD).sort(), [, c, idea, f] = id.split("."), n0 = items.length;
      fromDays(id, `${c} ${idea}: shadow fills ${TX[f]}, all versions pooled (dated record, by day) — record only`, ds.map(d => byD[d]), { from: ds[0] }, 1);
      if (items.length > n0) { const it = items[items.length - 1]; Object.assign(it, { ruling: it.status, status: "watch", factor: 1, why: `record only (would be ${it.status}; ${ds.length} day${ds.length === 1 ? "" : "s"}${ds.length < 5 ? ", too few days for a test" : ""})`, nDays: ds.length, perDay: Object.fromEntries(ds.map(d => [d, { n: byD[d][0], m: +(byD[d][1] / byD[d][0]).toFixed(5) }])) }); } } }
  // swings of the last market day (swingDay): caught = a LIVE bot trade won in the swing; bt = only the replay caught it
  const sw = B.swings || []; return { at: B.at, items, extra: { swingDay: B.swingDay || null, swingsToday: sw.length, caught: sw.filter(x => x.caught).length, caughtBt: sw.filter(x => !x.caught && x.bt).length } }; }

// ---------- Cohort Sniper: Outlook, signal backtest, bet lab ----------
// Council, Nov 27 2026 (Cohort agent request): record only. outlook.* items carry first / split (the first step and the first
// unseen step of the Outlook backtest, outlook_bt.json hz.<h>.first / .split, from the Nov 29 run); score.* items carry split
// (backtest.json window.split, the first unseen hour of the gap score backtest). No ruling reads them: they say which period
// each unseen number covers, so two tests with different splits are not read as one.
function cohort() { const items = [], O = rd("outlook_bt.json"), K = rd("backtest.json"), L = rd("lab.json");
  if (O && O.hz) for (const [h, X] of Object.entries(O.hz)) for (const [sys, r] of Object.entries(X.res || {})) { if (!r || !r.n) continue; items.push(rule({ id: `outlook.${sys}.${h}h`, desc: `Outlook system "${sys}", ${h} h (limit entries, vs the same order on every market)`, unit: "ret", n: r.n, ev: r.m, z: r.t, hit: r.hit, older: r.learnM, recent: r.unseenM, ...(X.split ? { first: X.first, split: X.split } : {}) })); }
  // Council, Nov 9 2026 (Cohort agent request): the blend WITHOUT each system (outlookbt.mjs hz.<h>.without, weights from the
  // learning part, scored on the unseen part). ev = d (blend without it minus the full blend, % per pick), z = dT (overlap-corrected).
  // A "back" here means: the blend is proven better WITHOUT this system (drop it); a mute means the system is proven to help.
  if (O && O.hz) for (const [h, X] of Object.entries(O.hz)) for (const [sys, r] of Object.entries(X.without || {})) { if (!r || !r.n || !isFinite(r.d)) continue;
    items.push(rule({ id: `outlook.without.${sys}.${h}h`, desc: `Outlook ${h} h: the blend without "${sys}" minus the full blend (unseen part, % per pick; > 0 = better without it)`, unit: "pct", n: r.n, ev: r.d, z: isFinite(r.dT) ? r.dT : NaN, hit: r.dHit })); }
  // a condition earns its place by beating the same setups without it: z of (with − without), from each side's mean and t
  const sdOf = x => x && x.t ? Math.abs(x.avg * Math.sqrt(x.n) / x.t) : NaN, diff = (y, o) => { if (!y || !o || !y.n || !o.n) return null; const se = Math.sqrt(sdOf(y) ** 2 / y.n + sdOf(o) ** 2 / o.n); return { d: y.avg - o.avg, z: se > 0 ? (y.avg - o.avg) / se : NaN }; };
  if (K && K.conditions) K.conditions.forEach(c => { const y = c.test && c.test.yes, o = c.test && c.test.no, D = diff(y, o), Dt = diff(c.train && c.train.yes, c.train && c.train.no); if (!D) return;
    items.push(rule({ id: `cond.${c.id}`, desc: `Signal condition: ${c.label} (unseen part, 24 h: with it minus without it, % move)`, unit: "pct", n: y.n, ev: D.d, z: D.z, hit: y.hit / 100, older: Dt ? Dt.d : NaN, recent: D.d, verdict: c.verdict,
      // Council, Dec 1 2026 (Cohort agent request): the check-period difference without its best 7-day block, and the blocks
      // (backtest.json conditions[].noBest / byWeek, from the Dec 6 backtest on). Record only: the ruling does not read them.
      ...(c.noBest ? { noBest: c.noBest } : {}), ...(Array.isArray(c.byWeek) ? { byWeek: c.byWeek.map(w => ({ from: w.from, part: w.part, d: w.d, dRel: w.dRel, nYes: w.yes && w.yes.n, nNo: w.no && w.no.n })) } : {}) })); });
  if (K && K.thresholds) K.thresholds.forEach(t => { const r = t.test && t.test.r24; if (r) items.push(rule({ id: `score.${t.th}`, desc: `Gap score ≥ ${t.th}, next 24 h (unseen part, %)`, unit: "pct", n: r.n, ev: r.avg, z: r.t, hit: r.hit / 100, older: t.train && t.train.r24 ? t.train.r24.avg : NaN, recent: r.avg, ...(K.window && K.window.split ? { split: K.window.split } : {}) })); });
  // Council, Nov 25 2026 (Cohort agent request): the same gap score AFTER the market's own 24 h move, counted per day
  // (backtest.json thresholds[].test.day24 from the Nov 29 run: one value per day, so t counts days, not coin-days that share
  // one market move). score.<th>.rel: n = days, EV per day (%), z = t over days, older = the learn part, recent = the unseen part.
  // Record only (watch, factor 1, the would-be ruling in "ruling"): the page and the hub still read score.<th>.
  if (K && K.thresholds) K.thresholds.forEach(t => { const r = t.test && t.test.day24; if (!r || !(r.n > 0)) return; const x = rule({ id: `score.${t.th}.rel`, desc: `Gap score ≥ ${t.th}, next 24 h after the market's own move, per day (unseen part, %; t over days)`, unit: "pct", n: r.n, ev: r.avg, z: r.t, hit: r.hit / 100, older: t.train && t.train.day24 ? t.train.day24.avg : NaN, recent: r.avg, longs: t.test.longs, ...(K.window && K.window.split ? { split: K.window.split } : {}) });
    items.push({ ...x, ruling: x.status, status: "watch", factor: 1, why: `record only (would be ${x.status})` }); });
  // Council, Nov 29 2026 (Cohort agent request): score.<th> counts coin-days that share one market move, so its z is too large. No
  // BACK (factor 1.25) for score.<th> while its own score.<th>.rel (per day, after the market's move) is not BACK: then watch, factor 1
  // (the raw ruling stays in "ruling"). A cut or mute stays as it is. No page reads score.* factors today; this keeps the board honest.
  for (const it of items) { const m = /^score\.(\d+)$/.exec(it.id); if (!m || it.status !== "back") continue; const rl = items.find(y => y.id === `score.${m[1]}.rel`);
    if (!rl || rl.ruling !== "back") Object.assign(it, { ruling: "back", status: "watch", factor: 1, why: `raw BACK, but not BACK after the market's own move per day (score.${m[1]}.rel ${rl ? `t ${isFinite(rl.z) ? rl.z.toFixed(2) : "–"} over ${rl.n} days` : "missing"})` }); }
  if (L && L.hyp) for (const [id, H] of Object.entries(L.hyp)) for (const [h, R] of Object.entries(H.h || {})) { const a = R.all; if (!a) continue; items.push(rule({ id: `lab.${id}.${h}d`, desc: `Bet lab: ${H.d.slice(0, 90)} · ${h} d`, unit: "ret", n: a.n, ev: a.m, z: a.t, hit: a.hit, older: R.first && R.first.m, recent: R.second && R.second.m })); }
  // Council, Nov 10 2026 (Cohort agent request): the walk-forward record of the BLENDED setups that the sites show (lab.json wf:
  // idea weights from bets that ended before each day; first = older half of the days, second = newer half). wfGate in lab.json
  // already sets side 0 for a horizon that lost on both halves; this item puts the same record on the scorecard.
  if (L && L.wf) for (const [h, W] of Object.entries(L.wf)) { const a = W && W.all; if (!a || !a.n) continue;
    items.push(rule({ id: `lab.setup.${h}d`, desc: `Bet lab: the blended setups shown on the sites (top 6 long + 6 short, limit entry, vs the same order on every market), walk-forward, ${h} d`, unit: "ret", n: a.n, ev: a.m, z: a.t, hit: a.hit, older: W.first && W.first.m, recent: W.second && W.second.m, fill: W.fill, gated: !!(L.wfGate && L.wfGate[h]) })); }
  // Council, Nov 11 2026 (Cohort agent request): lab.json wfAlt replays 5 idea rules walk-forward (past bets only, one grid per
  // horizon). lab.rule.<h>d.<rule>: each rule's record (older half = first, newer = second). lab.setup.<h>d.chosen: ONLY the
  // newer half of the rule that the lab picked on the older half (wfRule) — the out-of-sample record of what the sites show.
  if (L && L.wfAlt) for (const [h, A] of Object.entries(L.wfAlt)) { if (!A || !A.v) continue;
    for (const [r, W] of Object.entries(A.v)) { const a = W && W.all; if (r === "none" || !a || !a.n) continue;
      items.push(rule({ id: `lab.rule.${h}d.${r}`, desc: `Bet lab idea rule "${r}" (walk-forward, past bets only), ${h} d, per step`, unit: "ret", n: a.n, ev: a.m, z: a.t, hit: a.hit, older: W.first && W.first.m, recent: W.second && W.second.m, live: L.wfRule && L.wfRule[h] === r })); }
    const P = A.pickSecond, pk = A.pick || (L.wfRule && L.wfRule[h]); if (P && P.n) items.push(rule({ id: `lab.setup.${h}d.chosen`, desc: `Bet lab: the setups with the rule picked on the older half ("${pk}"), ${h} d, scored on the newer half only (from ${A.split})`, unit: "ret", n: P.n, ev: P.m, z: P.t, hit: P.hit, rule: pk, gated: !!(L.wfGate && L.wfGate[h]) })); }
  // Council, Nov 14 2026 (Cohort agent request): lab.json wfPick = walk-forward test of the PICK PROCEDURE (each step picks a rule
  // from ended steps only, then the step is scored). lab.pick.<h>d.<procedure>: per step; older / newer = the halves of wfPick.
  // "none" (no setups, 0) is the baseline. Nothing on the sites reads these yet.
  if (L && L.wfPick) for (const [h, P] of Object.entries(L.wfPick)) for (const [pr, W] of Object.entries((P && P.v) || {})) { const a = W && W.all; if (pr === "none" || !a || !a.n) continue;
    items.push(rule({ id: `lab.pick.${h}d.${pr}`, desc: `Bet lab pick procedure "${pr}" (walk-forward, each pick from ended steps only), ${h} d, per step`, unit: "ret", n: a.n, ev: a.m, z: a.t, hit: a.hit, older: W.first && W.first.m, recent: W.second && W.second.m, switches: W.switches, live: pr === "half", from: P.from, split: P.split })); }
  // Council, Nov 15 2026 (Cohort agent request): the DATED result of each pick procedure (lab.json wfHist[].pk, written from
  // Nov 15 2026): one value per step date (the newest wfHist entry for that date wins), so new days are counted, not a full
  // replay. lab.pickday.<h>d.<procedure>: n = step dates, older / newer = halves of the dates; vsHalf = the dates where the
  // procedure did at least as well as "half" (the live procedure). Out of sample: each step is scored after its exit bar closed,
  // with a pick made from ended steps only. Record only: nothing on the sites reads these.
  if (L && Array.isArray(L.wfHist)) { const byH = {};
    for (const e of L.wfHist) for (const [h, x] of Object.entries((e && e.pk) || {})) { if (!x || !x.d || !x.v) continue; (byH[h] || (byH[h] = {}))[x.d] = x; }
    for (const [h, D] of Object.entries(byH)) { const ds = Object.keys(D).sort(), prs = Object.keys(D[ds[ds.length - 1]].v).filter(p => p !== "none");
      for (const pr of prs) { const v = ds.map(d => D[d].v[pr]).filter(isFinite), hv = ds.filter(d => isFinite(D[d].v[pr]) && isFinite(D[d].v.half));
        const it = fromList(`lab.pickday.${h}d.${pr}`, `Bet lab pick procedure "${pr}", ${h} d, DATED record (one closed step per date, from Nov 15 2026)`, "ret", v);
        // Council, Nov 16 2026 (Cohort agent request): filled bets per step date, from wfHist[].pk.<h>.nb.<procedure> (written by
        // lab.mjs at the run that made the dated value; null when that run did not write it). Not from wfPick.det: det is the
        // replay of the CURRENT run, and its bets can differ from the run that wrote the dated value. Record only.
        const bets = Object.fromEntries(ds.map(d => { const nb = D[d].nb && D[d].nb[pr]; return [d, Number.isFinite(nb) ? nb : null]; }));
        items.push({ ...it, bets, live: pr === "half", from: ds[0], to: ds[ds.length - 1], vsHalf: pr === "half" ? null : hv.filter(d => D[d].v[pr] >= D[d].v.half).length, vsHalfOf: pr === "half" ? null : hv.length }); } } }
  // Council, Nov 23 2026 (Cohort agent request): lab.json stepDrift = how much a full replay today would change the logged values
  // of closed steps (the replay fault). lab.drift.<h>d: n = logged values compared, changed = how many moved, mad / max = mean and
  // largest absolute move per step. Record only (watch, factor 1): no page reads it.
  if (L && L.stepDrift) for (const [h, x] of Object.entries(L.stepDrift)) { if (!x) continue;
    items.push({ id: `lab.drift.${h}d`, desc: `Bet lab: closed ${h} d steps whose value a full replay today would change (record of the replay fault; the step log keeps the first value)`, unit: "ret", n: x.values || 0, ev: isFinite(x.mad) ? x.mad : null, z: null, changed: x.changed || 0, logged: x.logged || 0, max: isFinite(x.max) ? x.max : null, seeded: !!x.seeded, status: "watch", factor: 1, why: "record only" }); }
  return { at: (O && O.t) || (L && L.t), items }; }

// Council, Nov 30 2026 (Cohort agent request): score the FROZEN live Outlook (outlook_days.json on the ev branch, written once a day
// by scripts/outlooksnap.mjs). For each day and lens (cons, smart, web, mom, rev, pos, flow) and side: a pick fills when a
// history.json snapshot price (data branch) touches its limit in (dt, dt + 6 h]; exit at market at the first snapshot at or after
// dt + 24 h (within 2 h); r = side × ln(exit / limit). Baseline = the same limit order (1/4 sigma of 24 h, as the page) on every
// market in base, per side; also the median market move from dt. A day is scored only after dt + 24 h and then frozen in
// outlook_scores.json (history.json keeps 7 days only). outlook.live.<lens>.24h: one value per day = mean over the sides of
// (picks minus the baseline). Record only (watch, factor 1): no page reads it. Snapshots are 15 min to hourly: a touch between
// two snapshots is missed, for picks and baseline alike.
async function outlookLive() { try { const O = rd(`${OUT}/outlook_days.json`); if (!O || !O.days || !Object.keys(O.days).length) return [];
  const FZ = rd(`${OUT}/outlook_scores.json`) || { v: 1, days: {} }, D0 = FZ.days || (FZ.days = {}); let H = null;
  const todo = Object.keys(O.days).filter(d => !D0[d]); if (todo.length) H = rd("history.json") || await getJ("https://raw.githubusercontent.com/stevenwsharp-ctrl/Hyperdash-Cohort-Tracker/data/history.json?t=" + Date.now());
  if (H && Array.isArray(H.snapshots)) { const iP = (H.fields || []).indexOf("price"), SN = H.snapshots.map(x => ({ t: Date.parse(x.t), d: x.d || {} })).filter(x => isFinite(x.t)).sort((a, b) => a.t - b.t), last = SN.length ? SN[SN.length - 1].t : 0;
    const px = (x, c) => { const v = x.d[c]; return Array.isArray(v) && v[iP] > 0 ? v[iP] : null; };
    for (const d of todo.sort()) { const s = O.days[d], dt = Date.parse(s.dt || s.t); if (!isFinite(dt) || iP < 0 || last < dt + 24 * 36e5) continue;
      const W = SN.filter(x => x.t > dt && x.t <= dt + 6 * 36e5), X = SN.find(x => x.t >= dt + 24 * 36e5 && x.t <= dt + 26 * 36e5);
      if (!X || !W.length) { if (last > dt + 26 * 36e5) D0[d] = { dt: s.dt, err: !X ? "no exit snapshot" : "no snapshot in the 6 h limit window" }; continue; }
      const one = (c, sd, lim, p0) => { const e = px(X, c); if (!(e > 0) || !(lim > 0)) return null; const ps = W.map(x => px(x, c)).filter(v => v > 0); if (!ps.length) return null;
        return { L: ps.some(v => v <= lim), S: ps.some(v => v >= lim), e }; };
      const side = (P, dd) => { const r = []; for (const [c, , p0, lim] of P || []) { const o = one(c, null, lim, p0); if (o && o[dd > 0 ? "L" : "S"]) r.push(dd * Math.log(o.e / lim)); } return r; };
      const base = {}, med = {}; for (const dd of [1, -1]) { const r = [], mv = []; for (const [c, p0, sd] of s.base || []) { if (!(p0 > 0) || !(sd > 0)) continue; const lim = p0 * Math.exp(-dd * 0.25 * sd), o = one(c, sd, lim, p0); if (!o) continue; mv.push(dd * Math.log(o.e / p0)); if (o[dd > 0 ? "L" : "S"]) r.push(dd * Math.log(o.e / lim)); }
        base[dd] = r; const z = mv.slice().sort((a, b) => a - b); med[dd] = z.length ? z[Math.floor(z.length / 2)] : NaN; }
      const R = { dt: s.dt, exitT: new Date(X.t).toISOString(), web: s.web, lens: {} };
      for (const [ln, P] of Object.entries(s.h24 || {})) { const y = {}; for (const [sk, dd] of [["L", 1], ["S", -1]]) { const r = side(P[sk], dd), b = base[dd];
          y[sk] = { picks: (P[sk] || []).length, n: r.length, m: r.length ? +mean(r).toFixed(5) : null, nb: b.length, mb: b.length ? +mean(b).toFixed(5) : null, med: isFinite(med[dd]) ? +med[dd].toFixed(5) : null,
            ex: r.length && b.length ? +(mean(r) - mean(b)).toFixed(5) : null, exMed: r.length && isFinite(med[dd]) ? +(mean(r) - med[dd]).toFixed(5) : null }; }
        R.lens[ln] = y; }
      D0[d] = R; }
    fs.writeFileSync(`${OUT}/outlook_scores.json`, JSON.stringify(FZ)); }
  // Council, Dec 1 2026 (Cohort agent note): the frozen days must not share minutes. The Dec 1 record was made 18 h after Nov 30
  // (a late schedule), and Dec 2 comes about 8 h after Dec 1. A day whose dt is less than 20 h after the last counted day is
  // kept in outlook_scores.json but not counted (perDay shows it with "overlap"), so each day in the score is its own 24 h.
  const ds0 = Object.keys(D0).filter(d => D0[d] && D0[d].lens).sort(), skip = new Set(); { let lt = -Infinity; for (const d of ds0) { const t = Date.parse(D0[d].dt); if (isFinite(t) && t - lt < 20 * 36e5) { skip.add(d); continue; } if (isFinite(t)) lt = t; } }
  const items = [], ds = ds0.filter(d => !skip.has(d)), lenses = [...new Set(ds.flatMap(d => Object.keys(D0[d].lens)))];
  for (const ln of lenses) { const v = [], vm = [], pd = {}; for (const d of ds) { const y = D0[d].lens[ln]; if (!y) continue; const e = ["L", "S"].map(k => y[k] && y[k].ex).filter(x => x != null), em = ["L", "S"].map(k => y[k] && y[k].exMed).filter(x => x != null);
      if (e.length) { v.push(mean(e)); pd[d] = { ex: +mean(e).toFixed(5), L: y.L && y.L.ex, S: y.S && y.S.ex, nL: y.L && y.L.n, nS: y.S && y.S.n }; } if (em.length) vm.push(mean(em)); }
    if (!v.length) continue; const x = fromList(`outlook.live.${ln}.24h`, `Live Outlook "${ln}" 24 h, FROZEN daily picks (limit entry, filled on a touch in 6 h, exit at 24 h), minus the same limit order on every market; one value per day (mean of the sides)`, "ret", v);
    for (const d of skip) if (D0[d].lens[ln]) pd[d] = { overlap: true };
    // Council, Dec 2 2026 (Cohort agent request): the result per side over all counted days (mean of the daily side ex, days with
    // filled picks of that side), and the share of picks whose limit filled. 93 % of live setups are shorts, so the side split matters.
    const sd = {}; for (const [sk] of [["L"], ["S"]]) { const e = [], pk = [0, 0]; for (const d of ds) { const y = D0[d].lens[ln] && D0[d].lens[ln][sk]; if (!y) continue; pk[0] += y.picks || 0; pk[1] += y.n || 0; if (y.ex != null) e.push(y.ex); }
      sd[sk] = { days: e.length, ex: e.length ? +mean(e).toFixed(5) : null, picks: pk[0], fill: pk[0] ? +(pk[1] / pk[0]).toFixed(3) : null }; }
    items.push({ ...x, ruling: x.status, status: "watch", factor: 1, why: `record only (would be ${x.status}; ${v.length} day${v.length === 1 ? "" : "s"})`, nDays: v.length, exMed: vm.length ? +mean(vm).toFixed(5) : null, bySide: sd, perDay: pd }); }
  console.log("outlook live: days frozen", ds.length, "of", Object.keys(O.days).length, "items", items.length); return items; } catch (e) { console.log("outlook live failed:", e.message); return []; } }

// ---------- LETF Sniper: hard reversals and fast moves (7 days of 1-minute bars) ----------
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"; let YC = null;
async function ysess() { if (YC) return YC; try { const r = await fetch("https://fc.yahoo.com/", { headers: { "user-agent": UA }, redirect: "manual" }); const ck = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(x => x.split(";")[0]).join("; "); const c = await fetch("https://query2.finance.yahoo.com/v1/test/getcrumb", { headers: { "user-agent": UA, cookie: ck } }); YC = { ck, crumb: c.ok ? (await c.text()).trim() : "" }; } catch (e) { YC = { ck: "", crumb: "" }; } return YC; }
async function bars(sym) { const Y = await ysess(); for (let i = 0; i < 3; i++) { try { const r = await fetch(`https://query${i % 2 ? 2 : 1}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1m&range=7d&includePrePost=false${Y.crumb ? "&crumb=" + encodeURIComponent(Y.crumb) : ""}`, { headers: { "user-agent": UA, ...(Y.ck ? { cookie: Y.ck } : {}) } }); if (!r.ok) throw new Error(r.status); const j = await r.json(), x = j.chart.result[0], q = x.indicators.quote[0]; const B = []; x.timestamp.forEach((t, k) => { if ([q.open[k], q.high[k], q.low[k], q.close[k]].every(v => v > 0)) B.push([t * 1000, q.open[k], q.high[k], q.low[k], q.close[k], q.volume[k] || 0]); }); return B; } catch (e) { await sleep(1500 * (i + 1)); } } return null; }
// the same rule as LETF Sniper's rev.js
  const rsd = a => { const v = a.filter(x => isFinite(x) && x !== 0).map(Math.abs).sort((x, y) => x - y); return v.length >= 8 ? v[Math.floor(v.length / 2)] * 1.4826 : NaN; };
  function detect(S, end) {   // S: {c, h, l, v}; end: index of the last closed minute
    const n = end + 1; if (n < 16) return null; const r = []; for (let i = Math.max(1, n - 120); i < n; i++) r.push(Math.log(S.c[i] / S.c[i - 1]));
    const sg = Math.max(0.0004, rsd(r) || 0); const W = Math.min(30, n - 1), a = n - W, last = S.c[end]; let best = null;
    for (const side of [-1, 1]) {   // −1 = a top (turning down), +1 = a bottom (turning up)
      let e = -1; for (let i = a; i <= end - 1; i++) if (e < 0 || (side < 0 ? S.h[i] > S.h[e] : S.l[i] < S.l[e])) e = i;
      if (e < 0 || end - e > 8 || end - e < 1) continue; const ex = side < 0 ? S.h[e] : S.l[e];
      let b = a; for (let i = a; i <= e; i++) if (side < 0 ? S.l[i] < S.l[b] : S.h[i] > S.h[b]) b = i; const base = side < 0 ? S.l[b] : S.h[b];
      const leg = Math.abs(Math.log(ex / base)), back = side < 0 ? Math.log(ex / last) : Math.log(last / ex); if (leg < Math.max(8 * sg, 0.006) || back <= 0) continue;
      const ret = back / leg; if (ret < 0.5) continue;
      let vf = 1; if (S.v) { const pre = S.v.slice(Math.max(a, b), e + 1), post = S.v.slice(e + 1, end + 1), mu = z => z.length ? z.reduce((p, q) => p + q, 0) / z.length : 0; if (mu(pre) > 0 && post.length) vf = Math.max(0.7, Math.min(1.5, mu(post) / mu(pre))); }
      const score = Math.min(1.5, ret) * Math.min(2.5, back / (4 * sg)) / 1.5 * vf;
      if (!best || score > best.score) best = { side, leg, back, ret, ago: end - e, ex, last, base, legMin: e - b, score, sg, vf }; }
    return best;
  }
  // ---------- the test universe (council, Nov 8 2026) ----------
// One reading per underlying: LETF Sniper's rev.js reads the underlying for every fund, so the turn and fast-move tests run
// on the underlyings, and each underlying counts one time (before: SOXL+SOXS, TQQQ+SQQQ, NVDL+NVDA … counted one move
// two times with the same sign, so z was too large). The 🚀 rule (index.html) reads the FUND's own 15-minute move, so its
// test runs on one long fund per underlying (no inverse funds).
const LETF_U = ["SOXX", "QQQ", "SPY", "IWM", "XBI", "NVDA", "TSLA", "MSTR", "COIN", "PLTR", "AMD", "SMCI", "AXTI", "BE", "HOOD", "OKLO", "IONQ", "RGTI", "APLD", "IREN", "CRWV", "NBIS", "MU", "AVGO"];
const LETF_F = { SOXL: 0.02, TQQQ: 0.02, SPXL: 0.02, TNA: 0.02, LABU: 0.02, NVDL: 0.04, TSLL: 0.04, MSTU: 0.04, CONL: 0.04 };   // 🚀: 2% index funds, 4% single-stock funds
const COST_U = 0.0002, COST_F = 0.0005;   // a round trip: 0.05% on a fund (spread on thin funds) ≈ 0.02% of the underlying on a 2–3× fund
// Council, Nov 14 2026 (LETF agent DATA BUG): the clock was a fixed UTC−5. Before Nov 1 2026 New York was UTC−4 (EDT), so the
// October bars were 1 h late (first hour lost, each "10:25 ET" was 11:25 ET). nyOff = the real New York offset (DST-aware), cached per hour.
const _nyF = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), _nyO = new Map();
const nyOff = t => { const h = Math.floor(t / 36e5); let o = _nyO.get(h); if (o === undefined) { const p = Object.fromEntries(_nyF.formatToParts(new Date(h * 36e5)).map(x => [x.type, x.value])); o = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute) - h * 36e5; _nyO.set(h, o); } return o; };
const nyT = t => t + nyOff(t);   // a UTC-ms value whose UTC fields read as New York wall time
const etMin = t => { const d = new Date(nyT(t)); return d.getUTCHours() * 60 + d.getUTCMinutes(); };   // ET minute of the day (DST-aware)
const tod = t => { const m = etMin(t); return m < 630 ? "open" : m < 900 ? "mid" : "close"; };   // 09:30–10:30, 10:30–15:00, 15:00–16:00
// Council, Nov 17 2026 (LETF agent request): time of day with the same older / newer split as the item (sorted by time, half = floor(n/2)).
// Record only: per time of day n, mean, and the mean of its trades in the older half (o) and the newer half (r) of the whole list.
const splitsH = a => { const s = a.slice().sort((x, y) => x.t - y.t), h = Math.floor(s.length / 2), o = {}, f = v => v.length ? { n: v.length, m: +mean(v).toFixed(5) } : null;
  for (const p of ["open", "mid", "close"]) { const all = s.filter(x => x.p === p).map(x => x.v); o[p] = all.length ? { n: all.length, m: +mean(all).toFixed(5), o: f(s.slice(0, h).filter(x => x.p === p).map(x => x.v)), r: f(s.slice(h).filter(x => x.p === p).map(x => x.v)) } : null; } return o; };
const splits = a => { const o = {}; for (const p of ["open", "mid", "close"]) { const v = a.filter(x => x.p === p).map(x => x.v); o[p] = v.length ? { n: v.length, m: +mean(v).toFixed(5) } : null; } return o; };
// a LIMIT order (Steven's rule): it counts only when price touches it; exit at market 15 minutes after the fill
function limitTrade(D, S, i, d, k, alive, cost = COST_U) { const L = S.c[i] * Math.exp(-d * k);
  for (let j = i + 1; j <= Math.min(i + alive, D.length - 16); j++) if (d > 0 ? S.l[j] <= L : S.h[j] >= L) return { t: D[i][0], v: d * Math.log(S.c[j + 15] / L) - cost, p: tod(D[i][0]) };
  return null; }
// Council, Nov 10 2026 (LETF agent request, data quality): for the FAST-MOVE tests only (fast.1m/5m and their limit fades),
// a single-bar spike is flattened: a 1-minute bar whose close is more than 10σ (robust σ of that day's 1-minute returns) away
// from BOTH neighbour closes, on the same side, gets the close of the bar before it (the bar stays, so the 3- and 5-minute
// sampling of the tests is not shifted). On Nov 10 the follow tests moved by −3 to −4.5% per event while the limit fades of
// the same events got ≈ 0: the size came from prints that came back inside one bar. The turn tests (rev.*, fade.rev) and the
// 🚀 tests read the raw bars, as before: a first run with the filter on all tests moved rev.all.15m from mute (z −2.4) to cut
// (z −2.0), and a data change must not lift a mute that nobody asked to review. The count of flattened bars is extra.spikes.
function despike(D) { if (D.length < 10) return { D, n: 0 }; const r = []; for (let i = 1; i < D.length; i++) r.push(Math.log(D[i][4] / D[i - 1][4]));
  const v = r.map(Math.abs).filter(x => x > 0).sort((a, b) => a - b), sg = v.length >= 8 ? Math.max(0.0004, v[Math.floor(v.length / 2)] * 1.4826) : 0; if (!sg) return { D, n: 0 };
  const out = D.slice(); let n = 0; for (let i = 1; i < D.length - 1; i++) { const a = Math.log(D[i][4] / D[i - 1][4]), b = Math.log(D[i][4] / D[i + 1][4]);
    if (Math.abs(a) > 10 * sg && Math.abs(b) > 10 * sg && Math.sign(a) === Math.sign(b)) { n++; const c = out[i - 1][4]; out[i] = [D[i][0], c, c, c, c, D[i][5]]; } } return { D: out, n }; }
// Council, Nov 20 2026 (LETF agent request): the market state of the FUND at a 🚀 signal bar i, in the direction of the move
// (d = +1 up, -1 down). Known at the signal close (bars 0..i only). d1 = the close is 2σ+ past the session VWAP in the move
// direction (σ = sd of (close/VWAP - 1) on the bars so far, 30+ bars, floor 0.1%) AND RSI(14, 1-min, Wilder) is 70+ (up) or 30- (down);
// o1 = the fund is 3%+ from the day's first open in the move direction. Key "d0o0" … "d1o1" (as the SOXX state record).
function fundState(D, i, d) { let pv = 0, vv = 0; const dev = []; for (let j = 0; j <= i; j++) { const b = D[j], tp = (b[2] + b[3] + b[4]) / 3, v = b[5] || 0; pv += tp * v; vv += v; if (vv > 0) dev.push(b[4] / (pv / vv) - 1); }
  let d1 = 0; if (dev.length >= 30) { const x = dev[dev.length - 1], s = sd(dev); let g = 0, l = 0; const n = 14;
    for (let j = Math.max(1, i - 59); j <= i; j++) { const c = D[j][4] - D[j - 1][4], up = Math.max(c, 0), dn = Math.max(-c, 0); g = g ? (g * (n - 1) + up) / n : up; l = l ? (l * (n - 1) + dn) / n : dn; }
    const rsi = l === 0 ? 100 : 100 - 100 / (1 + g / l); d1 = d * x >= 2 * Math.max(s, 0.001) && (d > 0 ? rsi >= 70 : rsi <= 30) ? 1 : 0; }
  const o1 = d * (D[i][4] / D[0][1] - 1) >= 0.03 ? 1 : 0; return `d${d1}o${o1}`; }
async function letf() { const R = { rev: [], hard: [], f5: [], f1: [], frev: [], ff5: [], ff1: [], f15: [], f15a: [], ff15: [], ff1q: [], tf1: [] }, tried = { frev: 0, ff5: 0, ff1: 0, ff15: 0 }; let got = 0, gotF = 0, spikes = 0;
  const byDay = B => { const days = new Map(); B.forEach(b => { const d = new Date(nyT(b[0])).toISOString().slice(0, 10); if (!days.has(d)) days.set(d, []); days.get(d).push(b); }); return days; };
  for (let k = 0; k < LETF_U.length; k += 3) { await Promise.all(LETF_U.slice(k, k + 3).map(async s => { const B = await bars(s); if (!B || B.length < 200) return; got++;
    for (const D of byDay(B).values()) { if (D.length < 60) continue; const S = { c: D.map(b => b[4]), h: D.map(b => b[2]), l: D.map(b => b[3]), v: D.map(b => b[5]) }; let skip = -1;
      const X = despike(D), D2 = X.D, S2 = { c: D2.map(b => b[4]), h: D2.map(b => b[2]), l: D2.map(b => b[3]) }; spikes += X.n;
      const r1 = [0], r2 = [0]; for (let i = 1; i < D.length; i++) { r1.push(Math.log(S.c[i] / S.c[i - 1])); r2.push(Math.log(S2.c[i] / S2.c[i - 1])); }
      for (let i = 20; i < D.length - 16; i++) { const f15 = Math.log(S.c[i + 15] / S.c[i]);
        const sg = Math.max(0.0004, rsd(r1.slice(Math.max(1, i - 119), i + 1)) || 0);   // the last 120 minutes only (before: the whole day, a look-ahead)
        if (i >= skip) { const x = detect(S, i); if (x && x.score >= 0.6) { skip = i + 15; R.rev.push({ t: D[i][0], v: x.side * f15 }); if (x.score >= 1) R.hard.push({ t: D[i][0], v: x.side * f15 });
          tried.frev++; const y = limitTrade(D, S, i, -x.side, 0.5 * x.sg * Math.sqrt(5), 10); if (y) R.frev.push(y); } }
        // fast moves: on the bars with single-bar spikes flattened (S2, r2)
        const sg2 = Math.max(0.0004, rsd(r2.slice(Math.max(1, i - 119), i + 1)) || 0), g15 = Math.log(S2.c[i + 15] / S2.c[i]);
        const m5 = Math.log(S2.c[i] / S2.c[i - 5]), m1 = Math.log(S2.c[i] / S2.c[i - 1]);
        if (Math.abs(m5) >= 4 * sg2 * Math.sqrt(5) && i % 5 === 0) { R.f5.push({ t: D[i][0], v: Math.sign(m5) * g15, s, m: m5 }); tried.ff5++; const y = limitTrade(D2, S2, i, -Math.sign(m5), 0.5 * sg2 * Math.sqrt(5), 5); if (y) R.ff5.push(y); }
        if (Math.abs(m1) >= 4 * sg2 && i % 3 === 0) { R.f1.push({ t: D[i][0], v: Math.sign(m1) * g15, s, m: m1 }); tried.ff1++; R.tf1.push(D[i][0]); const y = limitTrade(D2, S2, i, -Math.sign(m1), 0.5 * sg2 * Math.sqrt(5), 5); if (y) R.ff1.push(y);
          const y2 = limitTrade(D2, S2, i, -Math.sign(m1), 0.25 * sg2 * Math.sqrt(5), 5); if (y2) R.ff1q.push(y2); } } } })); }
  for (const [s, th] of Object.entries(LETF_F)) { const B = await bars(s); if (!B || B.length < 200) continue; gotF++;
    for (const D of byDay(B).values()) { if (D.length < 60) continue; const c = D.map(b => b[4]), SF = { c, h: D.map(b => b[2]), l: D.map(b => b[3]) }; let skip = -1, skipA = -1, dv = 0;
      const r1 = [0]; for (let i = 1; i < D.length; i++) r1.push(Math.log(c[i] / c[i - 1]));
      for (let i = 0; i < D.length - 15; i++) { dv += D[i][4] * D[i][5]; if (i < 15 || i % 5) continue; const m15 = c[i] / c[i - 15] - 1;
        // the 🚀 ALERT level (index.html): 5% single-stock / 2.5% index fund, and $1M+ traded so far today (council, Nov 9 2026)
        if (i >= skipA && Math.abs(m15) >= th * 1.25 && dv >= 1e6) { skipA = i + 15; R.f15a.push({ t: D[i][0], v: Math.sign(m15) * Math.log(c[i + 15] / c[i]) - COST_F, p: tod(D[i][0]) }); }
        if (i < skip || Math.abs(m15) < th) continue; skip = i + 15;
        const st = fundState(D, i, Math.sign(m15)); R.f15.push({ t: D[i][0], v: Math.sign(m15) * Math.log(c[i + 15] / c[i]) - COST_F, p: tod(D[i][0]), m: etMin(D[i][0]), st });
        // Council, Nov 10 2026 (LETF agent request): fade the 🚀 move with a LIMIT entry against it, 0.5 × the fund's 5-min σ
        // (σ from the last 120 minutes only) past the signal close, alive 5 min, counts only when touched, exit 15 min after the fill, cost 0.05%
        const sgF = Math.max(0.0004, rsd(r1.slice(Math.max(1, i - 119), i + 1)) || 0); tried.ff15++; const y = limitTrade(D, SF, i, -Math.sign(m15), 0.5 * sgF * Math.sqrt(5), 5, COST_F); if (y) R.ff15.push({ ...y, st }); } } }
  // Council, Nov 27 2026 (LETF agent question): fast.* items also carry nDays (the number of ET days with an event), so a z from
  // few days does not look strong; record only, the ruling still uses n.
  // trim: the mean without the top and bottom 5% (council, Nov 10 2026: a check of the size of fast.* items; the ruling uses ev)
  const trim = v => { const a = v.slice().sort((x, y) => x - y), k = Math.floor(a.length * 0.05); return a.length >= 20 ? +mean(a.slice(k, a.length - k)).toFixed(5) : null; };
  const L = a => a.sort((x, y) => x.t - y.t).map(x => x.v), items = [], add = (id, desc, a, ex) => { if (a.length) { const v = L(a.slice()); items.push({ ...fromList(id, desc, "ret", v), ...(/^fast\./.test(id) ? { trim: trim(v), nDays: new Set(a.map(x => new Date(nyT(x.t)).toISOString().slice(0, 10))).size } : {}), ...(ex || {}) }); } };
  for (const [id, a] of [["fast.1m.15m", R.f1], ["fast.5m.15m", R.f5]]) console.log(id, "largest |15-min result|:", a.slice().sort((x, y) => Math.abs(y.v) - Math.abs(x.v)).slice(0, 5).map(x => `${x.s} ${new Date(nyT(x.t)).toISOString().slice(5, 16)} ET move ${(x.m * 100).toFixed(2)}% next15 ${(x.v * 100).toFixed(2)}%`).join(" | "));
  add("rev.all.15m", "Hard reversal detector, all turns (score ≥ 0.6), on the underlying: trade the new direction, next 15 min", R.rev);
  add("rev.hard.15m", "Hard reversal detector, HARD turns (score ≥ 1), on the underlying, next 15 min", R.hard);
  add("fast.5m.15m", "Fast 5-minute move (4σ+) of the underlying: follow it, next 15 min (negative EV = fade it)", R.f5);
  add("fast.1m.15m", "Fast 1-minute move (4σ+) of the underlying: follow it, next 15 min (negative EV = fade it)", R.f1);
  add("fade.rev.15m", "Fade a turn (score ≥ 0.6): LIMIT entry in the old direction 0.5 × 5-min σ better than the signal close, alive 10 min, counts only when touched; exit 15 min after the fill; cost 0.02% of the underlying", R.frev, { fill: tried.frev ? +(R.frev.length / tried.frev).toFixed(3) : null, tod: splits(R.frev) });
  add("fade.fast5m.15m", "Fade a fast 5-minute move (4σ+): LIMIT entry against the move 0.5 × 5-min σ past the close, alive 5 min, counts only when touched; exit 15 min after the fill; cost 0.02% of the underlying", R.ff5, { fill: tried.ff5 ? +(R.ff5.length / tried.ff5).toFixed(3) : null, tod: splits(R.ff5) });
  add("fade.fast1m.15m", "Fade a fast 1-minute move (4σ+): LIMIT entry against the move 0.5 × 5-min σ past the close, alive 5 min, counts only when touched; exit 15 min after the fill; cost 0.02% of the underlying", R.ff1, { fill: tried.ff1 ? +(R.ff1.length / tried.ff1).toFixed(3) : null, tod: splits(R.ff1) });
  // Council, Nov 11 2026 (LETF agent request): the same fade of a fast 1-minute move with a limit only 0.25 × 5-min σ past the
  // close (a fixed comparison, not a fit: it shows what a closer limit gains in fills and loses in price). fade.fast1m.15m is unchanged.
  // fade.fast1m.15m.k25 (limit 0.25σ) was dropped on Nov 12 2026 (LETF agent): it answered its question (more fills, no edge: Nov 12 −0.63% at 100% fill).
  // Council, Nov 9 2026 (LETF agent requests). (1) fade.rev.15m per market day (ET), for the "3 new market days" rule.
  // (2) A walk-forward time-of-day gate: keep the windows (open / mid / close) whose mean was > 0 on the OLDER half of the
  // trades (8+ trades), and report ONLY the newer half, in the kept windows. No window is picked on the reported trades.
  // Council, Nov 10 2026: the same per-day record for fade.fast1m.15m and fade.fast5m.15m (LETF agent request), and the same
  // walk-forward time gate for the 🚀 follow rule and its alert level (fast.15m.15m.tgate, fast.15m.alert.tgate).
  const perDay = (id, list) => { const byD = {}; list.forEach(x => { const d = new Date(nyT(x.t)).toISOString().slice(0, 10); (byD[d] || (byD[d] = [])).push(x.v); });
    const it = items.find(i => i.id === id); if (it) it.days = Object.fromEntries(Object.entries(byD).sort().map(([d, v]) => [d, { n: v.length, m: +mean(v).toFixed(5) }])); };
  const tgate = (id, list, desc) => { const a = list.slice().sort((x, y) => x.t - y.t), h = Math.floor(a.length / 2), old = a.slice(0, h), keep = ["open", "mid", "close"].filter(p => { const v = old.filter(x => x.p === p).map(x => x.v); return v.length >= 8 && mean(v) > 0; });
    // Council, Nov 18 2026 (LETF agent request): daysTod = n and mean per ET market day of the newer half for EVERY time of day
    // (also the left-out ones), so the "one day made it" check is possible for mid-day too. Record only.
    const daysTod = Object.fromEntries(["open", "mid", "close"].map(p => [p, dayRec(a.slice(h).filter(x => x.p === p))]));
    const nw = a.slice(h).filter(x => keep.includes(x.p)); if (nw.length) items.push({ ...fromList(`${id}.tgate`, `${desc}, only in the times of day that won on the older half (${keep.join(", ")}); scored on the newer half only`, "ret", nw.map(x => x.v)), keep, of: a.length - h, days: dayRec(nw), daysTod });
    // Council, Nov 16 2026 (LETF agent request): when no time of day won on the older half, still write the item (n 0, keep []),
    // so a page can tell "the gate keeps no time of day" from "no data". Watch, factor 1: it changes no page decision.
    else if (a.length) items.push({ id: `${id}.tgate`, desc: `${desc}, only in the times of day that won on the older half (none won); scored on the newer half only; n 0, so the values 0 are not a result`, unit: "ret", n: 0, ev: 0, z: 0, hit: 0, older: 0, recent: 0, status: "watch", factor: 1, why: "no time of day won on the older half (n 8+ and mean above 0)", keep: [], of: a.length - h, days: {}, daysTod }); };
  // Council, Nov 13 2026 (LETF agent request): .tgate items keep n and mean per ET market day of the scored (newer-half) trades,
  // so "3 positive new days" can be read for the 🚀 open-hour gate. Record only; the ruling is unchanged.
  function dayRec(list) { const byD = {}; list.forEach(x => { const d = new Date(nyT(x.t)).toISOString().slice(0, 10); (byD[d] || (byD[d] = [])).push(x.v); });
    return Object.fromEntries(Object.entries(byD).sort().map(([d, v]) => [d, { n: v.length, m: +mean(v).toFixed(5) }])); }
  perDay("fade.rev.15m", R.frev); perDay("fade.fast1m.15m", R.ff1); perDay("fade.fast5m.15m", R.ff5);
  // Council, Nov 19 2026 (LETF agent request): the same per-day record for the two turn items, so the turn hold (rev.js) can
  // be read per day. Record only. (n of these items moves with the 7-day bar window: old days drop, new days come in.)
  perDay("rev.all.15m", R.rev); perDay("rev.hard.15m", R.hard);
  // fill rate per market day of the fast 1-minute fades (council, Nov 11 2026): tried signals per day from R.tf1
  { const tD = {}; R.tf1.forEach(t => { const d = new Date(nyT(t)).toISOString().slice(0, 10); tD[d] = (tD[d] || 0) + 1; });
    for (const id of ["fade.fast1m.15m"]) { const it = items.find(i => i.id === id); if (it && it.days) for (const [d, x] of Object.entries(it.days)) x.fill = tD[d] ? +(x.n / tD[d]).toFixed(3) : null; it && (it.tried = tD); } }
  tgate("fade.rev.15m", R.frev, "Fade a turn (as fade.rev.15m)");
  // Council, Nov 12 2026 (LETF agent request): the 🚀 events of the open hour by 10-minute ET bucket (09:30, 09:40 … 10:20),
  // n and mean per bucket: a record only (no ruling), for the SOXX lesson that big swings cluster at 10:20–10:40 ET.
  const open10 = a => { const o = {}; a.filter(x => x.m >= 570 && x.m < 630).forEach(x => { const b = Math.floor((x.m - 570) / 10) * 10 + 570, k = `${Math.floor(b / 60)}:${String(b % 60).padStart(2, "0")}`; (o[k] || (o[k] = [])).push(x.v); });
    return Object.fromEntries(Object.entries(o).sort().map(([k, w]) => [k, { n: w.length, m: +mean(w).toFixed(5) }])); };
  add("fast.15m.15m", "🚀 rule: the fund moved 4%+ (single-stock fund) or 2%+ (index fund) in 15 min: follow it, next 15 min, cost 0.05% (one long fund per underlying)", R.f15, { tod: splits(R.f15), todH: splitsH(R.f15), open10: open10(R.f15) });
  add("fast.15m.alert", "🚀 ALERT level: the fund moved 5%+ (single-stock fund) or 2.5%+ (index fund) in 15 min with $1M+ traded today: follow it, next 15 min, cost 0.05%", R.f15a, { tod: splits(R.f15a), todH: splitsH(R.f15a) });
  add("fade.15m.15m", "Fade the 🚀 move: LIMIT entry against the move 0.5 × the fund's 5-min σ past the close, alive 5 min, counts only when touched; exit 15 min after the fill; cost 0.05%", R.ff15, { fill: tried.ff15 ? +(R.ff15.length / tried.ff15).toFixed(3) : null, tod: splits(R.ff15) });
  perDay("fade.15m.15m", R.ff15);
  tgate("fast.15m.15m", R.f15, "🚀 rule (as fast.15m.15m)"); tgate("fast.15m.alert", R.f15a, "🚀 alert level (as fast.15m.alert)");
  // Council, Nov 20 2026 (LETF agent request): the 🚀 follow and its limit fade by the fund's state at the signal (fundState).
  // .state on the item = n, mean, older-half and newer-half mean per state (record only). .sgate = a walk-forward state gate:
  // keep the states whose mean was > 0 on the OLDER half (8+ trades), score ONLY the newer half in the kept states. Record
  // only (watch, factor 1): no page reads it yet; a page rule needs the agent's own check of the halves and the days first.
  const byState = a => { const s = a.slice().sort((x, y) => x.t - y.t), h = Math.floor(s.length / 2), f = v => v.length ? { n: v.length, m: +mean(v).toFixed(5) } : null, o = {};
    for (const k of ["d0o0", "d0o1", "d1o0", "d1o1"]) { const w = s.filter(x => x.st === k).map(x => x.v); if (w.length) o[k] = { n: w.length, m: +mean(w).toFixed(5), o: f(s.slice(0, h).filter(x => x.st === k).map(x => x.v)), r: f(s.slice(h).filter(x => x.st === k).map(x => x.v)) }; } return o; };
  const sgate = (id, list, desc) => { const a = list.filter(x => x.st).sort((x, y) => x.t - y.t), h = Math.floor(a.length / 2), old = a.slice(0, h);
    const keep = ["d0o0", "d0o1", "d1o0", "d1o1"].filter(k => { const v = old.filter(x => x.st === k).map(x => x.v); return v.length >= 8 && mean(v) > 0; }), nw = a.slice(h).filter(x => keep.includes(x.st));
    const it = items.find(i => i.id === id); if (it) it.state = byState(a);
    if (nw.length) { const r = fromList(`${id}.sgate`, `${desc}, only in the fund states that won on the older half (${keep.join(", ")}); scored on the newer half only`, "ret", nw.map(x => x.v)); items.push({ ...r, ruling: r.status, status: "watch", factor: 1, why: `record only (would be ${r.status})`, keep, of: a.length - h, days: dayRec(nw) }); }
    else if (a.length) items.push({ id: `${id}.sgate`, desc: `${desc}, only in the fund states that won on the older half (none won); scored on the newer half only; n 0, so the values 0 are not a result`, unit: "ret", n: 0, ev: 0, z: 0, hit: 0, older: 0, recent: 0, status: "watch", factor: 1, why: "no state won on the older half (n 8+ and mean above 0)", keep: [], of: a.length - h, days: {} }); };
  sgate("fast.15m.15m", R.f15, "🚀 rule (as fast.15m.15m)"); sgate("fade.15m.15m", R.ff15, "Fade the 🚀 move (as fade.15m.15m)");
  const PL = await letfPlan(); items.push(...PL.items);
  return { at: new Date().toISOString(), items, extra: { markets: got, of: LETF_U.length, funds: gotF, fundsOf: Object.keys(LETF_F).length, spikes, planMarkets: PL.got } }; }

// ---------- LETF Sniper: the setupOf trade plan (council, Nov 12 2026; LETF agent request of Nov 11) ----------
// The fund page's main plan (index.html setupCore on the UNDERLYING's 5-minute bars) had no score. The page code is read
// from LETF-Sniper main at run time (resample … setupCore, and the helpers they use), so the test runs the SAME code as the
// page; no copy can drift. Rule (no fit, no parameter chosen here): one signal per underlying per hour, at the close of
// the 10:25, 11:25, 12:25, 13:25 and 14:25 ET bars, with the last 390 five-minute bars (5 days, as the page's 5d chart) and
// the daily bars of the past days plus today so far. When side ≠ 0 (LONG / SHORT SETUP, or LEAN), the plan's LIMIT entry
// (0.5 × 5-min ATR better than the close, never past the stop) is alive 60 min and counts ONLY when touched (Steven's rule).
// After the fill: exit at the plan's stop or target, or at market 60 min after the fill (or at the last bar of the day).
// A bar that touches both the stop and the target counts as the stop (the worse case); a stop on the fill bar counts too.
// No new signal while a plan is alive or open. Result in the underlying (log return × side), cost 0.02% of the underlying.
async function pageSetup() { try { const r = await fetch("https://raw.githubusercontent.com/stevenwsharp-ctrl/LETF-Sniper/main/index.html?t=" + Date.now()); if (!r.ok) return null; const H = await r.text();
    const a = H.indexOf("function resample("), b0 = H.indexOf("function setupCore("), b = b0 < 0 ? -1 : H.indexOf("\n}\n", b0); if (a < 0 || b0 < a || b < 0) return null;
    const helper = n => { const m = new RegExp(`^const ${n}=.*$`, "m").exec(H); return m ? m[0] : ""; };
    const src = ["fmtPx", "clamp", "isNum", "mean"].map(helper).join("\n") + "\nconst UMAP={},UNI=[],QT={};\n" + H.slice(a, b + 2) + "\nthis.setupCore=setupCore;";
    const vm = await import("vm"), ctx = { console, Math, Date, Infinity, NaN, isFinite }; vm.createContext(ctx); vm.runInContext(src, ctx); return ctx.setupCore; } catch (e) { console.log("setupOf code not read:", e.message); return null; } }
async function barsY(sym, interval, range) { const Y = await ysess(); for (let i = 0; i < 3; i++) { try { const r = await fetch(`https://query${i % 2 ? 2 : 1}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${interval}&range=${range}&includePrePost=false${Y.crumb ? "&crumb=" + encodeURIComponent(Y.crumb) : ""}`, { headers: { "user-agent": UA, ...(Y.ck ? { cookie: Y.ck } : {}) } }); if (!r.ok) throw new Error(r.status); const j = await r.json(), x = j.chart.result[0], q = x.indicators.quote[0]; const B = []; x.timestamp.forEach((t, k) => { if ([q.open[k], q.high[k], q.low[k], q.close[k]].every(v => v > 0)) B.push([t * 1000, q.open[k], q.high[k], q.low[k], q.close[k], q.volume[k] || 0]); }); return B; } catch (e) { await sleep(1500 * (i + 1)); } } return null; }
const etDay = t => new Date(nyT(t)).toISOString().slice(0, 10);
function planTrades(setupCore, B5, BD, cost = COST_U) { const out = [], sigs = [], tried = { n: 0 }, ex = { tgt: 0, stop: 0, time: 0 }; let busy = -1;
  const B = B5.filter(b => { const m = etMin(b[0]); return m >= 570 && m < 960; });
  for (let i = 400; i < B.length; i++) { const m = etMin(B[i][0]); if (![625, 685, 745, 805, 865].includes(m) || i <= busy) continue; const day = etDay(B[i][0]);
    const today = B.filter((b, k) => k <= i && etDay(b[0]) === day), bd = BD.filter(b => etDay(b[0]) < day).slice(-60);
    if (today.length) bd.push([today[0][0], today[0][1], Math.max(...today.map(b => b[2])), Math.min(...today.map(b => b[3])), today[today.length - 1][4], today.reduce((p, b) => p + b[5], 0)]);
    let S; try { S = setupCore({ b5: B.slice(i - 389, i + 1), bd }, B[i][4], null); } catch (e) { continue; } if (!S || !S.side || !S.plan) continue;
    const P = S.plan, d = P.side, end = (() => { let k = i; while (k + 1 < B.length && etDay(B[k + 1][0]) === day) k++; return k; })(); tried.n++; sigs.push({ t: B[i][0], d });
    let f = -1; for (let j = i + 1; j <= Math.min(i + 12, end); j++) if (d > 0 ? B[j][3] <= P.limit : B[j][2] >= P.limit) { f = j; break; }
    if (f < 0) { busy = Math.min(i + 12, end); continue; }
    let px = null, why = "time", k = f; const stopHit = b => d > 0 ? b[3] <= P.stop : b[2] >= P.stop, tgtHit = b => d > 0 ? b[2] >= P.tgt : b[3] <= P.tgt;
    if (stopHit(B[f])) { px = P.stop; why = "stop"; }
    else for (k = f + 1; k <= Math.min(f + 12, end); k++) { const b = B[k];
      if (stopHit(b)) { px = d > 0 ? Math.min(b[1], P.stop) : Math.max(b[1], P.stop); why = "stop"; break; }
      if (tgtHit(b)) { px = P.tgt; why = "tgt"; break; } }
    if (px == null) { k = Math.min(f + 12, end); px = B[k][4]; }
    // Council, Nov 14 2026 (LETF agent request): the same fill with NO stop (exit at the target or 60 min after the fill). Record only.
    let ns = null, nk = Math.min(f + 12, end); for (let q = f + 1; q <= Math.min(f + 12, end); q++) if (tgtHit(B[q])) { ns = P.tgt; nk = q; break; } if (ns == null) ns = B[nk][4];
    // Council, Nov 21 2026 (LETF agent request): the worst move against the no-stop plan while it is held (fill bar to exit bar,
    // in the underlying, log, ≤ 0), and FAR stops (k × 5-min ATR from the limit; k = 3, 4, 6, 8 fixed here, not fitted) with the
    // no-stop exits otherwise (target or 60 min). Same rules as the plan stop: a stop on the fill bar counts; a bar that touches the
    // stop and the target counts as the stop; a gap through the stop fills at the bar open. Record only: no page reads them yet.
    let mae = 0; for (let q = f; q <= nk; q++) mae = Math.min(mae, d > 0 ? Math.log(B[q][3] / P.limit) : -Math.log(B[q][2] / P.limit));
    const far = {}; if (isFinite(S.a5) && S.a5 > 0) for (const kf of [3, 4, 6, 8]) { const st = P.limit - d * kf * S.a5, sh = b => d > 0 ? b[3] <= st : b[2] >= st; let fx = null, hit = false;
      if (sh(B[f])) { fx = st; hit = true; } else for (let q = f + 1; q <= Math.min(f + 12, end); q++) { const b = B[q]; if (sh(b)) { fx = d > 0 ? Math.min(b[1], st) : Math.max(b[1], st); hit = true; break; } if (tgtHit(b)) { fx = P.tgt; break; } }
      if (fx == null) fx = B[Math.min(f + 12, end)][4]; far[kf] = { v: d * Math.log(fx / P.limit) - cost, hit }; }
    ex[why]++; busy = k; out.push({ t: B[i][0], v: d * Math.log(px / P.limit) - cost, ns: d * Math.log(ns / P.limit) - cost, mae, far, p: tod(B[i][0]), full: /SETUP/.test(S.verdict), why, d, cut: f + 12 > end, sc: B[i][4], tV: B[k][0], tN: B[nk][0], xV: px, xN: ns }); }   // council Nov 30: signal close, exit bar times and exit prices (market split)   // council Nov 28: cut = the 60-min hold after the fill passes the last bar of the day
  return { out, tried: tried.n, ex, sigs }; }
async function letfPlan() { const setupCore = await pageSetup(); if (!setupCore) return { items: [], got: 0 };
  const all = [], sigAll = [], ex = { tgt: 0, stop: 0, time: 0 }; let tried = 0, got = 0, SPY5 = null; const U5 = {};
  for (let k = 0; k < LETF_U.length; k += 3) await Promise.all(LETF_U.slice(k, k + 3).map(async s => { const [B5, BD] = await Promise.all([barsY(s, "5m", "1mo"), barsY(s, "1d", "6mo")]); if (!B5 || B5.length < 500 || !BD) return; got++;
    U5[s] = B5; if (s === "SPY") SPY5 = B5; const R = planTrades(setupCore, B5, BD); tried += R.tried; for (const w in ex) ex[w] += R.ex[w]; R.out.forEach(x => all.push({ ...x, s })); R.sigs.forEach(x => sigAll.push({ ...x, s })); }));
  const items = [], v = a => a.slice().sort((x, y) => x.t - y.t).map(x => x.v);
  const perD = a => { const o = {}; a.forEach(x => { const d = etDay(x.t); (o[d] || (o[d] = [])).push(x.v); }); return Object.fromEntries(Object.entries(o).sort().map(([d, w]) => [d, { n: w.length, m: +mean(w).toFixed(5) }])); };
  // Council, Nov 13 2026 (LETF agent request): n and mean per exit kind (tgt, stop, time) on each plan item. Record only.
  const byExit = a => Object.fromEntries(["tgt", "stop", "time"].map(w => { const x = a.filter(y => y.why === w).map(y => y.v); return [w, { n: x.length, m: x.length ? +mean(x).toFixed(5) : null }]; }));
  const q = (w, p) => { if (!w.length) return null; const z = w.slice().sort((x, y) => x - y); return +z[Math.min(z.length - 1, Math.floor(p * z.length))].toFixed(5); };
  const noStop = a => { const S0 = a.slice().sort((x, y) => x.t - y.t), w = S0.map(x => x.ns).filter(isFinite), h = Math.floor(w.length / 2), mae = S0.map(x => x.mae).filter(isFinite);
    // council Nov 21 (LETF agent request): mae = quantiles of the worst move against the held no-stop plan (underlying, log);
    // far = far stops (k × 5-min ATR) with the no-stop exits otherwise: n, mean, halves, stop exits. Record only.
    const far = {}; for (const kf of [3, 4, 6, 8]) { const r = S0.filter(x => x.far && x.far[kf]), u = r.map(x => x.far[kf].v), hh = Math.floor(u.length / 2); if (u.length) far[kf] = { n: u.length, m: +mean(u).toFixed(5), older: +mean(u.slice(0, hh)).toFixed(5), recent: +mean(u.slice(hh)).toFixed(5), stops: r.filter(x => x.far[kf].hit).length }; }
    return { n: w.length, m: +mean(w).toFixed(5), older: +mean(w.slice(0, h)).toFixed(5), recent: +mean(w.slice(h)).toFixed(5), mae: mae.length ? { q01: q(mae, 0.01), q05: q(mae, 0.05), q50: q(mae, 0.5), min: +Math.min(...mae).toFixed(5) } : null, far }; };
  // Council, Nov 28 2026 (LETF agent request): plans whose 60-min hold was cut by the close (fill + 60 min after the last bar of the
  // day; on an early close the 12:30 plans hold 30 min or less). n and mean of the cut plans and of the rest, and the days. Record only.
  const cutBy = (a, key) => { const c = a.filter(x => x.cut && isFinite(x[key])), o = a.filter(x => !x.cut && isFinite(x[key])), m = w => w.length ? +mean(w.map(x => x[key])).toFixed(5) : null;
    // Council, Nov 29 2026 (LETF agent request): days = the cut plans per ET day { n, m }, to see if they are one day only. Record only.
    const dd = {}; c.forEach(x => { const d = etDay(x.t), y = dd[d] || (dd[d] = [0, 0]); y[0]++; y[1] += x[key]; });
    return { n: c.length, m: m(c), nRest: o.length, mRest: m(o), nDays: Object.keys(dd).length, days: Object.fromEntries(Object.keys(dd).sort().map(d => [d, { n: dd[d][0], m: +(dd[d][1] / dd[d][0]).toFixed(5) }])) }; };
  // Council, Nov 30 2026 (LETF agent request): split each filled plan into parts. own = the underlying's own move on the plan's side
  // from the signal close to the exit (d × ln(exit / signal close)); entry = plan − own = the value of the limit discount (minus the
  // cost); mkt = SPY's move on the plan's side over the same minutes (signal bar close to exit bar close; beta 1, no fit, no
  // look-ahead); rel = plan − mkt = the result after the market's direction. Halves by time, per ET day, day t of rel (each day
  // counts once). Nov 27: 10 LEAN longs at 12:30 ET on an up half day (+1.02 % each): is that the plans or the market? Record only.
  const spyAt = (() => { if (!SPY5 || !SPY5.length) return null; const T = SPY5.map(b => b[0]); return t => { let lo = 0, hi = T.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (T[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r >= 0 && t - T[r] <= 9e5 ? SPY5[r][4] : null; }; })();
  // Council, Dec 1 2026 (LETF agent request): beta 1 takes too little of a market day out of high-beta names. betaOf(s, t) = the
  // slope of the underlying's 5-min log returns on SPY's over the same bars, fitted ONLY on the ET days before the plan's day
  // (no look-ahead; 300+ pairs, else none), clamped 0.5–3. mktB = beta × mkt; relB = plan − mktB. Record only.
  const betaOf = (() => { if (!SPY5) return () => NaN; const sp = new Map(); for (let i = 1; i < SPY5.length; i++) if (SPY5[i][0] - SPY5[i - 1][0] <= 3e5) sp.set(SPY5[i][0], Math.log(SPY5[i][4] / SPY5[i - 1][4]));
    const C = {}; return (s, t) => { if (s === "SPY") return 1; const B = U5[s]; if (!B) return NaN; let c = C[s]; if (!c) { const byD = {}; for (let i = 1; i < B.length; i++) { const m = sp.get(B[i][0]); if (m === undefined || B[i][0] - B[i - 1][0] > 3e5) continue; const u = Math.log(B[i][4] / B[i - 1][4]), d = etDay(B[i][0]), y = byD[d] || (byD[d] = [0, 0, 0, 0, 0]); y[0]++; y[1] += m; y[2] += u; y[3] += m * m; y[4] += m * u; }
        c = C[s] = { days: Object.keys(byD).sort(), byD, memo: {} }; } const d = etDay(t); if (d in c.memo) return c.memo[d]; const S = [0, 0, 0, 0, 0]; for (const q of c.days) { if (q >= d) break; c.byD[q].forEach((v, j) => S[j] += v); }
      const vx = S[3] - S[1] * S[1] / Math.max(1, S[0]), b = S[0] >= 300 && vx > 0 ? (S[4] - S[1] * S[2] / S[0]) / vx : NaN; return (c.memo[d] = isFinite(b) ? Math.min(3, Math.max(0.5, b)) : NaN); }; })();
  const mktSplit = (a, key) => { try { const tk = key === "ns" ? "tN" : "tV", xk = key === "ns" ? "xN" : "xV";
    const S0 = a.filter(x => isFinite(x[key]) && x.sc > 0 && x[xk] > 0).sort((x, y) => x.t - y.t).map(x => { const own = x.d * Math.log(x[xk] / x.sc), p0 = spyAt && spyAt(x.t), p1 = spyAt && spyAt(x[tk]);
      const mk = p0 > 0 && p1 > 0 ? x.d * Math.log(p1 / p0) : NaN, be = betaOf(x.s, x.t); return { t: x.t, r: x[key], own, entry: x[key] - own, mk, rel: isFinite(mk) ? x[key] - mk : NaN, be, relB: isFinite(mk) && isFinite(be) ? x[key] - be * mk : NaN }; });
    if (!S0.length) return null; const R = S0.filter(x => isFinite(x.rel)), h = Math.floor(R.length / 2), f = w => w.length ? +mean(w).toFixed(5) : null, D = {};
    R.forEach(x => { (D[etDay(x.t)] || (D[etDay(x.t)] = [])).push(x); }); const dm = Object.values(D).map(w => mean(w.map(x => x.rel))), dz = dm.length > 2 ? mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(dm.length)) : NaN;
    return { n: S0.length, ret: f(S0.map(x => x.r)), own: f(S0.map(x => x.own)), entry: f(S0.map(x => x.entry)), nMkt: R.length, mkt: f(R.map(x => x.mk)), rel: f(R.map(x => x.rel)), relOlder: f(R.slice(0, h).map(x => x.rel)), relRecent: f(R.slice(h).map(x => x.rel)),
      relDayZ: isFinite(dz) ? +dz.toFixed(2) : null, nDays: dm.length, relDayUp: dm.filter(v => v > 0).length, ...(() => { const RB = R.filter(x => isFinite(x.relB)), hb = Math.floor(RB.length / 2), DB = {}; RB.forEach(x => { (DB[etDay(x.t)] || (DB[etDay(x.t)] = [])).push(x.relB); });
        const bm = Object.values(DB).map(w => mean(w)), bz = bm.length > 2 ? mean(bm) / ((sd(bm) || 1e-9) / Math.sqrt(bm.length)) : NaN;
        return { nB: RB.length, beta: f(RB.map(x => x.be)), mktB: f(RB.map(x => x.be * x.mk)), relB: f(RB.map(x => x.relB)), relBOlder: f(RB.slice(0, hb).map(x => x.relB)), relBRecent: f(RB.slice(hb).map(x => x.relB)), relBDayZ: isFinite(bz) ? +bz.toFixed(2) : null, relBDayUp: bm.filter(v => v > 0).length,
          daysB: Object.fromEntries(Object.entries(DB).sort().map(([d, w]) => [d, { n: w.length, relB: f(w) }])) }; })(),
      days: Object.fromEntries(Object.entries(D).sort().map(([d, w]) => [d, { n: w.length, ret: f(w.map(x => x.r)), mkt: f(w.map(x => x.mk)), rel: f(w.map(x => x.rel)) }])) }; } catch (e) { return null; } };
  const add = (id, desc, a, extra) => { if (a.length) items.push({ ...fromList(id, desc, "ret", v(a)), tod: splits(a), days: perD(a), byExit: byExit(a), nostop: noStop(a), cutByClose: cutBy(a, "v"), mktSplit: mktSplit(a, "v"), ...(extra || {}) }); };
  add("plan.setup.60m", "Fund page trade plan (setupOf on the underlying's 5-min bars, LONG/SHORT SETUP and LEAN): LIMIT entry 0.5 × 5-min ATR, alive 60 min, counts only when touched; exit at the plan's stop or target or 60 min after the fill; cost 0.02% of the underlying; one per underlying per hour", all, { fill: tried ? +(all.length / tried).toFixed(3) : null, tried, exits: ex, markets: got });
  add("plan.setup.full.60m", "Fund page trade plan, only LONG / SHORT SETUP (all three filters agree): as plan.setup.60m", all.filter(x => x.full), { todH: splitsH(all.filter(x => x.full)) });   // council Nov 20 (LETF agent request): time of day with halves, record only
  add("plan.setup.lean.60m", "Fund page trade plan, only LEAN LONG / LEAN SHORT (2 of 3 filters): as plan.setup.60m", all.filter(x => !x.full), { todH: splitsH(all.filter(x => !x.full)) });   // council Nov 26 (LETF agent request): time of day with halves, record only
  // Council, Nov 21 2026 (LETF agent request): the NO-STOP plan as its own scored item (same fills; exit at the target or at
  // market 60 min after the fill), ruled like the other items, so the governor can cut or mute the no-stop plan the page now shows.
  const addNs = (id, desc, a) => { if (!a.length) return; const S0 = a.slice().sort((x, y) => x.t - y.t); items.push({ ...fromList(id, desc, "ret", S0.map(x => x.ns)), todH: splitsH(S0.filter(x => isFinite(x.ns)).map(x => ({ t: x.t, p: x.p, v: x.ns }))), days: Object.fromEntries(Object.entries(S0.reduce((o, x) => { (o[etDay(x.t)] || (o[etDay(x.t)] = [])).push(x.ns); return o; }, {})).sort().map(([d, w]) => [d, { n: w.length, m: +mean(w).toFixed(5) }])), mae: noStop(a).mae, maeBy: maeBy(a), cutByClose: cutBy(a, "ns"), mktSplit: mktSplit(a, "ns") }); };
  // Council, Nov 22 2026 (LETF agent request): the same worst-move quantiles per underlying (10+ held plans), so the page can show
  // the fund's own tail (a single stock can have a larger tail than an index). Record only: no rule reads it.
  function maeBy(a) { const o = {}; a.forEach(x => { if (isFinite(x.mae)) (o[x.s] || (o[x.s] = [])).push(x.mae); });
    return Object.fromEntries(Object.entries(o).filter(([, w]) => w.length >= 10).sort().map(([s, w]) => [s, { n: w.length, q05: q(w, 0.05), q01: q(w, 0.01), min: +Math.min(...w).toFixed(5) }])); }
  addNs("plan.setup.60m.nostop", "Fund page trade plan with NO stop order (as plan.setup.60m, exit at the target or at market 60 min after the fill)", all);
  addNs("plan.setup.full.60m.nostop", "Fund page trade plan, only LONG / SHORT SETUP, with NO stop order (as plan.setup.full.60m, exit at the target or 60 min after the fill)", all.filter(x => x.full));
  // Council, Nov 26 2026 (LETF agent request): the LEAN no-stop plan as its own item (letf_days.json had it, the scorecard did not).
  addNs("plan.setup.lean.60m.nostop", "Fund page trade plan, only LEAN LONG / LEAN SHORT, with NO stop order (as plan.setup.lean.60m, exit at the target or 60 min after the fill)", all.filter(x => !x.full));
  // Council, Nov 23 2026 (LETF agent request): the exit choice as ONE paired item. plan.nostop.minus.stop<.full> = per filled plan,
  // the no-stop result minus the with-stop result on the SAME fill (> 0 = no stop is better). Halves by time; days = per ET day
  // (n, mean); dayZ = t of the day means (each day counts once). Record only (watch, factor 1, the would-be ruling in "ruling").
  const addPair = (id, desc, a) => { const S0 = a.filter(x => isFinite(x.ns) && isFinite(x.v)).sort((x, y) => x.t - y.t); if (!S0.length) return;
    const r = fromList(id, desc, "ret", S0.map(x => x.ns - x.v)), D = {}; S0.forEach(x => { (D[etDay(x.t)] || (D[etDay(x.t)] = [])).push(x.ns - x.v); });
    const dm = Object.values(D).map(mean), dz = dm.length > 1 ? mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(dm.length)) : NaN;
    items.push({ ...r, ruling: r.status, status: "watch", factor: 1, why: `record only (would be ${r.status})`, dayZ: isFinite(dz) ? +dz.toFixed(2) : null, dayUp: dm.filter(v => v > 0).length, nDays: dm.length,
      // Council, Nov 24 2026 (LETF agent request): day counts over NON-ZERO days only (a day where the stop was never hit has a
      // pair mean of exactly 0 and says nothing about the exit choice). Record only.
      dayUpNz: dm.filter(v => v > 1e-9).length, dayDownNz: dm.filter(v => v < -1e-9).length, dayZero: dm.filter(v => Math.abs(v) <= 1e-9).length,
      days: Object.fromEntries(Object.entries(D).sort().map(([d, w]) => [d, { n: w.length, m: +mean(w).toFixed(5) }])) }); };
  addPair("plan.nostop.minus.stop", "Fund page trade plan: no stop minus the stop, per filled plan on the same fill (> 0 = no stop is better)", all);
  addPair("plan.nostop.minus.stop.full", "Fund page trade plan, only LONG / SHORT SETUP: no stop minus the stop, per filled plan (> 0 = no stop is better)", all.filter(x => x.full));
  // Council, Nov 24 2026 (LETF agent request): the LEAN plans' own pair, so a LEAN plan need not read the pooled pair only. Record only.
  addPair("plan.nostop.minus.stop.lean", "Fund page trade plan, only LEAN LONG / LEAN SHORT: no stop minus the stop, per filled plan (> 0 = no stop is better)", all.filter(x => !x.full));
  // Council, Nov 25 2026 (LETF agent request): a FROZEN day log for the plan items, as the SOXX dated record. The 1-month 5-min
  // bar window moves and old day values moved up to 0.26 points between two scorecards with the same n. letf_days.json (ev
  // branch) keeps per ET day and item [n, sum, sum², wins]. A day is written ONE time, when a later market day exists (the day
  // is closed), it is not the first day with plans in the window (that day can be cut by the 400-bar warm-up), and 90 %+ of the
  // markets gave bars on this run; after that it never changes, and it stays when the bar window drops it. Each plan item gets
  // .frozen: n, EV, z over the days (each day counts once), older / newer half of the days, from / to. .drift = the days where the
  // current window's mean now differs from the frozen mean by more than 0.05 points. Record only: no ruling reads .frozen.
  { const FZ = rd(`${OUT}/letf_days.json`) || { v: 1, days: {} }, D0 = FZ.days || (FZ.days = {});
    const ser = [["plan.setup.60m", all, x => x.v], ["plan.setup.full.60m", all.filter(x => x.full), x => x.v], ["plan.setup.lean.60m", all.filter(x => !x.full), x => x.v],
      ["plan.setup.60m.nostop", all, x => x.ns], ["plan.setup.full.60m.nostop", all.filter(x => x.full), x => x.ns], ["plan.setup.lean.60m.nostop", all.filter(x => !x.full), x => x.ns],
      ["plan.nostop.minus.stop", all, x => x.ns - x.v], ["plan.nostop.minus.stop.full", all.filter(x => x.full), x => x.ns - x.v], ["plan.nostop.minus.stop.lean", all.filter(x => !x.full), x => x.ns - x.v]];
    // Council, Nov 26 2026 (LETF agent request): the same frozen log per time of day (open 09:30-10:30, mid 10:30-15:00) for the
    // full and LEAN plans, with and without the stop: keys "<id>@<open|mid>". Days frozen before Nov 26 get these keys ONE time
    // (marker _tod) from the window, only while the day is still in the window; after that they never change. Record only.
    for (const [id, a, f] of ser.slice(1, 3).concat(ser.slice(4, 6))) for (const p of ["open", "mid"]) ser.push([`${id}@${p}`, a.filter(x => x.p === p), f]);
    const cur = {}; ser.forEach(([id, a, f]) => a.forEach(x => { const r = f(x); if (!isFinite(r)) return; const d = etDay(x.t), o = ((cur[d] || (cur[d] = {}))[id] || (cur[d][id] = [0, 0, 0, 0])); o[0]++; o[1] += r; o[2] += r * r; if (r > 0) o[3]++; }));
    const dsAll = [...new Set(all.map(x => etDay(x.t)))].sort(), first = dsAll[0], last = dsAll[dsAll.length - 1], okRun = got >= 0.9 * LETF_U.length; let added = 0;
    if (okRun) for (const d of dsAll) if (d !== first && d < last && !D0[d]) { D0[d] = Object.fromEntries(Object.entries(cur[d] || {}).map(([id, o]) => [id, [o[0], +o[1].toFixed(6), +o[2].toFixed(8), o[3]]])); D0[d]._tod = 1; added++; }
    if (okRun) for (const d of dsAll) if (d !== first && d < last && D0[d] && !D0[d]._tod) { Object.entries(cur[d] || {}).filter(([id]) => id.includes("@") && !D0[d][id]).forEach(([id, o]) => { D0[d][id] = [o[0], +o[1].toFixed(6), +o[2].toFixed(8), o[3]]; }); D0[d]._tod = 1; }
    const keep = Object.keys(D0).sort().slice(-250); for (const d of Object.keys(D0)) if (!keep.includes(d)) delete D0[d];
    FZ.note = "LETF plan items per ET day: [n, sum r, sum r², wins]; a day is written once after it closed and never changes (council Nov 25 2026)"; FZ.at = new Date().toISOString();
    fs.writeFileSync(`${OUT}/letf_days.json`, JSON.stringify(FZ));
    for (const [id] of ser) { const [pid, p] = id.split("@"), it = items.find(i => i.id === pid), ds = keep.filter(d => D0[d][id] && D0[d][id][0] > 0); if (!it || !ds.length) continue;
      const rows = ds.map(d => D0[d][id]), n = rows.reduce((p, v) => p + v[0], 0), m = rows.reduce((p, v) => p + v[1], 0) / n, dm = rows.map(v => v[1] / v[0]), h = Math.floor(dm.length / 2);
      const drift = ds.filter(d => cur[d] && cur[d][id] && Math.abs(cur[d][id][1] / cur[d][id][0] - D0[d][id][1] / D0[d][id][0]) > 0.0005).length;
      (p ? ((it.frozenTod || (it.frozenTod = {}))[p] = {}) : (it.frozen = {})); Object.assign(p ? it.frozenTod[p] : it.frozen, { n, ev: +m.toFixed(6), days: dm.length, z: dm.length > 1 ? +(mean(dm) / ((sd(dm) || 1e-9) / Math.sqrt(dm.length))).toFixed(2) : null, older: dm.length > 1 ? +mean(dm.slice(0, h)).toFixed(6) : null, recent: dm.length > 1 ? +mean(dm.slice(h)).toFixed(6) : null, from: ds[0], to: ds[ds.length - 1], drift }); }
    console.log("letf frozen plan days:", Object.keys(D0).length, "kept,", added, "new", okRun ? "" : "(not written: fewer than 90 % of the markets)"); }
  // Council, Nov 16 2026 (LETF agent request): plan crowding. "crowd" = the number of underlyings that gave a plan on the SAME side
  // at the SAME signal time (known when the plan shows: it counts signals, not fills). Record only (watch, factor 1):
  // plan.setup.60m.crowd3 = filled plans with crowd 3+, plan.setup.60m.crowd12 = crowd 1-2. .hour = per signal time (ET day hh:mm):
  // signals long / short, filled plans, stop exits. A rule "at most N plans on one side per hour" needs a walk-forward test first.
  { const C = {}; sigAll.forEach(x => { const k = x.t + "|" + x.d; C[k] = (C[k] || 0) + 1; }); all.forEach(x => { x.crowd = C[x.t + "|" + x.d] || 1; });
    const rec = (id, desc, a) => { if (a.length) { const r = fromList(id, desc, "ret", v(a)); items.push({ ...r, ruling: r.status, status: "watch", factor: 1, why: `record only (would be ${r.status})`, days: perD(a), byExit: byExit(a) }); } };
    rec("plan.setup.60m.crowd3", "Fund page trade plan (as plan.setup.60m), only when 3+ underlyings gave a plan on the same side at the same signal time", all.filter(x => x.crowd >= 3));
    rec("plan.setup.60m.crowd12", "Fund page trade plan (as plan.setup.60m), only when 1-2 underlyings gave a plan on the same side at the same signal time", all.filter(x => x.crowd < 3));
    // Council, Nov 25 2026 (LETF agent request): the same crowd split per kind (full SETUP / LEAN). Record only.
    for (const [kn, kf] of [["full", x => x.full], ["lean", x => !x.full]]) {
      rec(`plan.setup.60m.crowd3.${kn}`, `Fund page trade plan (as plan.setup.60m), only ${kn === "full" ? "LONG / SHORT SETUP" : "LEAN"}, when 3+ underlyings gave a plan on the same side at the same signal time`, all.filter(x => kf(x) && x.crowd >= 3));
      rec(`plan.setup.60m.crowd12.${kn}`, `Fund page trade plan (as plan.setup.60m), only ${kn === "full" ? "LONG / SHORT SETUP" : "LEAN"}, when 1-2 underlyings gave a plan on the same side at the same signal time`, all.filter(x => kf(x) && x.crowd < 3)); }
    const H = {}; const hk = t => { const d = new Date(nyT(t)); return d.toISOString().slice(0, 10) + " " + d.toISOString().slice(11, 16); };
    sigAll.forEach(x => { const o = H[hk(x.t)] || (H[hk(x.t)] = { L: 0, S: 0, fill: 0, stop: 0 }); x.d > 0 ? o.L++ : o.S++; });
    all.forEach(x => { const o = H[hk(x.t)]; if (o) { o.fill++; if (x.why === "stop") o.stop++; const k = x.d > 0 ? "sL" : "sS"; o[k] = (o[k] || 0) + x.v; o[x.d > 0 ? "nL" : "nS"] = (o[x.d > 0 ? "nL" : "nS"] || 0) + 1; } });
    // Council, Nov 17 2026 (LETF agent request): mean return of the filled plans per signal time and side (mL long, mS short; record only)
    Object.values(H).forEach(o => { if (o.nL) o.mL = +(o.sL / o.nL).toFixed(5); if (o.nS) o.mS = +(o.sS / o.nS).toFixed(5); o.fL = o.nL || 0; o.fS = o.nS || 0; /* council Nov 18 (LETF): filled plans per side, to weight mL / mS by fills */ delete o.sL; delete o.sS; delete o.nL; delete o.nS; });
    const it = items.find(i => i.id === "plan.setup.60m"); if (it) it.hour = Object.fromEntries(Object.entries(H).sort()); }
  console.log("plan.setup.60m: markets", got, "plans", tried, "filled", all.length, "exits", JSON.stringify(ex));
  return { items, got }; }

async function main() {
  fs.mkdirSync(OUT, { recursive: true }); const prev = rd(`${OUT}/ev.json`);
  const T = { soxx: await soxx(), cohort: cohort(), letf: await letf() };
  if (T.cohort && T.cohort.items && T.cohort.items.length) T.cohort.items.push(...await outlookLive());   // council Nov 30: frozen live Outlook record
  // a source that failed today (no file, or Yahoo gave fewer than half of the markets) must not lift its mutes:
  // keep the last good block, marked stale (council, Nov 8 2026)
  const bad = { soxx: x => !x.items || !x.items.length, cohort: x => !x.items || !x.items.length, letf: x => !x.items || !x.items.length || !(x.extra && x.extra.markets >= LETF_U.length / 2) };
  for (const k of Object.keys(T)) { const p = prev && prev.trackers && prev.trackers[k]; if (bad[k](T[k]) && p && p.items && p.items.length) { console.log(k, "source failed: keep the last good block", JSON.stringify(T[k].err || T[k].extra || "")); T[k] = { ...p, stale: true, staleSince: p.staleSince || p.at || prev.t, items: p.items.map(i => ({ ...i, changed: false })) }; } else if (T[k]) delete T[k].stale; }
  // Council, Dec 3 2026 (SOXX agent request; condition agreed on Dec 2 before the Dec 3 result was known): mute an idea by the
  // version the bots really PICK. Enter: a pick.<bot>.<class>.<idea> record WITHOUT its top day (rest) is below 0 on 5+ days AND
  // its last 3 picked days all lost. Hold (no flip on one good day): the mute stays while the rest is below 0 with 5+ days. It
  // reopens by itself when the rest turns above 0 (the shadow keeps the pick record, before any gate). No fitted value (levels
  // 0, 5 and 3 were set before the test day). Dec 3: only funds rsi meets it (rest −$172, 2 of 7 rest days up; Dec 1, 2, 3 lost;
  // live letf funds rsi −0.28 % per trade, 5 of 7 days lost). The general rule "rest ≤ 0" alone did not separate on 236 cell-days
  // (SOXX agent, Dec 3), so the 3-lost-days entry is required.
  if (T.soxx && T.soxx.items && !T.soxx.stale) { const I = T.soxx.items, P = prev && prev.trackers && prev.trackers.soxx;
    I.forEach((it, j) => { if (!/^idea\./.test(it.id) || it.status === "mute") return; const c = it.id.slice(5);
      const pk = I.filter(i => /^pick\./.test(i.id) && i.id.endsWith("." + c) && i.rest && i.rest.days >= 5 && i.rest.m < 0 && i.perDay);
      const l3 = x => { const d = Object.keys(x.perDay).sort().slice(-3); return d.length === 3 && d.every(k => x.perDay[k].m < 0) ? d : null; };
      const o = P && P.items && P.items.find(y => y.id === it.id), was = !!(o && o.pickMute);
      const hit = pk.find(x => l3(x)) || (was ? pk[0] : null); if (!hit) return;
      I[j] = { ...it, ruling: it.status, status: "mute", factor: 0, pickMute: { by: hit.id, rest: hit.rest, last3: l3(hit), held: !l3(hit) },
        why: `muted by the picked version: ${hit.id} without its top day ${(hit.rest.m * 100).toFixed(2)} % per fill on ${hit.rest.days} days (${hit.rest.up} up)${l3(hit) ? ", last 3 picked days lost" : ", held until the rest turns above 0"}` }; }); }
  for (const [k, x] of Object.entries(T)) { const p = prev && prev.trackers && prev.trackers[k]; if (!x.items || x.stale) continue;
    x.items.forEach(it => { const o = p && p.items && p.items.find(y => y.id === it.id); if (o) { it.prev = o.status; it.changed = o.status !== it.status; if (it.rule != null && o.rule != null) { it.rulePrev = o.rule; it.ruleChanged = o.rule !== it.rule; } } });
    x.summary = { n: x.items.length, mute: x.items.filter(i => i.status === "mute").length, cut: x.items.filter(i => i.status === "cut").length, back: x.items.filter(i => i.status === "back").length, changed: x.items.filter(i => i.changed).length };
    x.rules = Object.fromEntries(x.items.filter(i => i.factor !== 1).map(i => [i.id, i.factor])); }
  const ev = { t: new Date().toISOString(), note: "factor 0 = mute, 0.5 = cut, 1.25 = back; a factor acts only where a page or bot reads that item id (SOXX bots: idea.* only; bot.*, half.*, live.*, skip.*, pick.*, twin.* and fast.* are shown, not gates); agents read this file every market day", trackers: T };
  fs.writeFileSync(`${OUT}/ev.json`, JSON.stringify(ev, null, 1));
  for (const [k, x] of Object.entries(T)) console.log(k, JSON.stringify(x.summary || x.err), x.extra ? JSON.stringify(x.extra) : "");
}
main().catch(e => { console.error(e); process.exit(1); });
