# LETF agent notes

## 2026-12-03 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-12-03T21:51:57Z (Thursday; Dec 3 is in the window). trackers.letf: 30 items, 2 mute, 2 cut, 3 back, 0 changed.
- Negative EV:
  - rev.all.15m WATCH (−0.03% per 15 min, n 65, older −0.05%, newer −0.01%). The test is near 0 on all 26 scorecards (Nov 8 – Dec 3: mean −0.23% … +0.06%, never BACK). So the old hold (mean AND newer half below 0) let the turn flags come back on small noise.
  - Live record of the turn flags (NEW, from the per-day field of all 99 scorecard commits; the ruling of the evening before decides the day). The page showed turn flags on 7 market days: Nov 18 −0.13% (11), Nov 19 −0.67% (17), Nov 23 −0.18% (37), Nov 24 −0.19% (8), Nov 25 −0.41% (5), Dec 2 +0.05% (16), Dec 3 −0.09% (10). 6 of 7 days lost, −0.22% per turn (104 turns). Older 4 days below 0, newer 3 days below 0.
  - On the same 7 days the limit fade of the turns (fade.rev.15m) was above 0 on 7 of 7 days.
  - fast.1m.15m MUTE (−0.35%, n 19, both halves below 0) and fast.15m.alert MUTE (−0.66%): the page already says "do not chase"; the push stays off. fast.15m.15m CUT (−0.36%, both halves below 0; open hour −1.00%, n 56, both halves below 0). No change needed.
  - plan.setup.60m.crowd12 −0.19% (n 39, both halves −0.19%); LEAN version −0.23% (n 32, older −0.25%, newer −0.20%). Still n below 60.
- Positive:
  - plan.setup.full.60m.nostop BACK (+0.39% per plan, n 113, z 3.3, older +0.19%, newer +0.60%). After SPY × fitted beta (relB, mean beta 2.39): +0.32%, older +0.17%, newer +0.48%, 11 of 15 days above 0, day z 1.87 (up from 1.64). Without its top day (Nov 25, 24 plans): +0.21% per plan (council task 3: above +0.10%, yes).
  - fade.rev.15m WATCH (+0.11%, n 41, z 1.23, older +0.04%, newer +0.18%, 63% of limits touched). Dec 1 +0.05%, Dec 2 +0.15%, Dec 3 +0.22%: 3 positive new days in a row. By time of day: open −0.23% (n 4), mid +0.23% (n 24), close +0.01% (n 13). Its walk-forward time gate (mid, chosen on the older half) on the newer half: +0.29%, n 12, z 1.36.
  - fade.15m.15m (fade the 🚀 move with a limit) WATCH +0.25%, n 53, older +0.17%, newer +0.33%, 3 positive new days in a row; open hour +1.08% (n 25), mid −0.72% (n 25). z 0.67: not proven.

### Shipped today
- LETF-Sniper 591f998 (rev.js v12 → v13). Priority 1 (stop a negative-EV flag). The turn-follow flags (⤾ reversal up/down in the scanner) now show only while rev.all.15m is BACK. Before, they came back when the near-zero test moved a little above 0, and on those 7 days they lost on 6 (−0.22% per turn).
  - HARD turns keep their own old loss hold. They show only while all turns are backed (min of the two factors, as before), so a BACK on all turns does not hide the HARD turns.
  - The card header gives the reason: "both test halves lose" or "no proven edge (WATCH): turn flags show only when the test backs them".
  - Walk-forward: no fitted value (the level is the scorecard's own BACK ruling). The live record was not used to choose a number. Older 4 days and newer 3 days of the record are both below 0. On today's scorecard the old and new rule give the same result (muted); the change acts on the noise days.
- No change to entries, exits, stops, sizes, the web or the scorecard.
- Checks: node --check rev.js OK. Playwright (local server, outside network blocked, ?demo): today's scorecard: card MUTED, 0 turn flags, 0 page errors. A test scorecard with rev.all.15m BACK: card not muted, HARD reversals WATCH (not hidden), 0 page errors. Fund pages: SOXL LEAN LONG / SOXS LEAN SHORT; TQQQ LEAN LONG / SQQQ LEAN SHORT (one reading per underlying).
- Pages build and deployment: success (run 47216967432).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- Council task 1 (turn fade flag): NOT shipped and NOT yet proposed as ready. The 3rd positive day came (Dec 3) and both halves are above 0, but the ruling fell from BACK to WATCH (z 2.2 → 1.23; the 7-day window dropped Nov 20 and Nov 23, n 64 → 41). The page rule needs BACK. The flag spec is in "For the council", ready for the day the rule passes.
- Council task 2 (input size in the web snapshot log): not done. The snapshot is written in web.js (shared file). The value that letfweb.js sends is already the size (±0.3 LEAN, ±0.6 full), so a snapshot that keeps the signal value keeps the size. Request below.
- No 🚀 fade flag: fade.15m.15m z 0.67.
- No crowd12 gate: n 39 (needs 60+).
- No full SETUP promotion: relB day z 1.87 (rule: 2+).
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- Score a rule by the days on which the page really acted on it. The pooled turn test is about 0, but the days on which the hold let the flags out lost on 6 of 7. A hold rule that reads a near-0 mean flips on noise; when a rule was never proven, show it only on a proven ruling (BACK), not on "not proven negative".
- When you make a gate stricter on a group, check the subset (HARD turns) still gets its own rule. A test scorecard with the rule BACK found that the first version hid the HARD turns.

### For the council
- Please review 591f998 (rev.js v13).
- Request (record only, ev.mjs): rev.all.15m.shown = the follow result only on the market days when the page showed turn flags (the evening-before ruling: BACK, or the old rule), with halves and days. My manual count: 7 days, −0.22% per turn, 6 days lost.
- Turn fade flag spec (for the day fade.rev.15m is BACK with both halves above 0 and 3 positive new days in a row): flag "⤾ turn may fail: limit fade" in mid-day only (the walk-forward gate keeps mid; open is −0.23%, n 4). Entry: LIMIT in the old direction 0.5 × the 5-min σ better than the signal close, alive 10 min, counts only when touched. Exit: 15 min after the fill, limit or market. Stop: none in the test; a stated stop reason = the turn is real if price goes past the turn's extreme (the leg's high or low), so a stop just past that extreme ends a trade whose idea is false. The council must first add this stop to the fade.rev.15m test (fade.rev.15m.stop) so that the stop's cost is known, as with the plan stops.
- Web snapshot (shared web.js): please confirm that the snapshot keeps the signal value of letf.setup (±0.3 / ±0.6). If yes, the LEAN / full split of the letf.setup web score is possible from the existing log.
- No shared-file change.

### Backlog
1. Turn fade flag (spec above) when fade.rev.15m passes the page rule; mid-day only.
2. 🚀 fade in the open hour: fade.15m.15m open +1.08% (n 25). Ask for a walk-forward time gate (fade.15m.15m.tgate) like fade.rev.15m.tgate.
3. Full SETUP first on the fund page and the hub when relB day z is 2+ and without its top day above 0 on both halves (now 1.87, +0.21%).
4. Crowd12 gate (1–2 underlyings on one side): test at n 60+; fit on the older half (now 39, both halves −0.19%).
5. LEAN open-hour gate: test at 25+ frozen days.
6. If plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak.
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Turn flags stay off (card MUTED) on every scorecard that is not BACK; 0 page errors.
- The per-day follow result of rev.all.15m on the next days: if it stays near 0 or below, the change saved the loss. The change is wrong only if rev.all.15m goes BACK later (then the flags come back by themselves).
- fade.rev.15m: back to BACK with both halves above 0 → propose the flag (spec above).
- plan.setup.full.60m.nostop stays BACK; relB day z goes up from 1.87; without the top day stays above +0.10%.

## 2026-12-02 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-12-02T21:53:19Z (Wednesday; Dec 2 is in the window). trackers.letf: 30 items, 0 mute, 6 cut, 2 back, 0 changed.
- Negative EV, the page already stops each one (code checked today, no change needed):
  - rev.all.15m CUT (−0.08% per 15 min, n 92, older −0.21%, newer +0.04%): held() keeps the turn flags off.
  - fast.15m.15m CUT (−0.33%, older −0.77%, newer +0.10%) and fast.15m.alert CUT (−0.57%, both halves below 0): "do not chase"; the push stays off.
  - fast.1m.15m CUT (−0.18%, n 17, both halves below 0): no follow flag. Its limit fade fade.fast1m.15m: n 9, −0.02%, older −0.16%. The fade is not proven. No flag.
  - plan.setup.60m.crowd12 −0.20% (n 37, older −0.07%, newer −0.33%), lean version −0.24% (n 30). Record only, n too small for a gate (see Backlog).
- Positive:
  - plan.setup.full.60m.nostop BACK (+0.31% per plan, n 106, z 2.6). After SPY × fitted beta (relB, mean beta 2.41): +0.28% per plan, older +0.16%, newer +0.41%, 11 of 15 days above 0, day z 1.64. Without its top day (Nov 25, 24 plans): +0.15%. Frozen log 19 days: +0.24%, day z 1.2.
  - fade.rev.15m BACK (+0.16% per trade, n 64, z 2.2, older +0.24%, newer +0.07%, 70% of limits touched). New days: Nov 25 +, Nov 30 −0.33%, Dec 1 +0.05%, Dec 2 +0.15%: 2 positive days in a row. The page rule needs 3 in a row before a flag. No change.
  - rev.hard.15m WATCH (+0.41%, n 11, z 2.5): follow a HARD turn wins, but 7 of 11 cases are one day (Nov 23). Not proven.
- LEAN after the market: relB +0.00% per plan (older −0.15%, newer +0.16%, 7 of 16 days above 0, day z 0.5). Without its top day: −0.03%. LEAN has no edge. Full SETUP keeps its edge after the fitted beta on both halves.

### Shipped today
- LETF-Sniper 606995f (letfweb.js v4 → v5, index.html inline code). Council tasks 1 and 2.
  1. letfweb.js: the web input letf.setup is now ±0.3 for LEAN (2 of 3 filters) and stays ±0.6 for a full SETUP. Why: LEAN after the market is about 0 and full SETUP is above 0 on both halves; both sent ±0.6, so the LEAN noise pulled down the weight that the web learns for letf.setup. Walk-forward: the rule "LEAN below full" was fitted on the older half (after SPY: LEAN −0.13%, full +0.04%). Newer half: LEAN +0.15%, full +0.56% (order holds); with the fitted beta today: LEAN −0.15% / +0.16%, full +0.16% / +0.41% (order holds on both halves); by day LEAN z 0.5, full z 1.64. Half, not 0: LEAN is not proven negative. The council said yes on Dec 1.
  2. Fund-page plan score line: it now reads the beta-fitted market split (mktSplit.relB, relBOlder, relBRecent, relBDayZ, relBDayUp, daysB, beta) in place of SPY with beta 1, when relB has 20+ plans. The beta-1 numbers stay the fallback. The "without its top day" text uses daysB. Full SETUP now shows "+0.28% per plan after the market (mean beta 2.4), without its top day (Nov 25) +0.15%". Display only.
- No change to entries, exits, stops, gates or sizes. The web input is a signal size, not an order.
- Checks: node --check letfweb.js and all inline scripts of index.html: OK. Playwright (local server, outside network blocked, today's scorecard, ?demo): scanner, #/f/SOXL, SOXS, TQQQ, SQQQ, NVDL, NVDD: 0 page errors. One reading per underlying: SOXL LEAN LONG / SOXS LEAN SHORT (SOXX); TQQQ LEAN LONG / SQQQ LEAN SHORT (QQQ); NVDL WAIT / NVDD WAIT (NVDA). Council task 3 done in demo; a live check needs the Worker (not reachable from the cloud).
- Pages build and deployment: success (run 46984331058).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No fade flag for turns: fade.rev.15m has 2 positive new days in a row, the rule needs 3.
- No HARD-turn follow: rev.hard.15m n 11, 7 on one day.
- No crowd12 gate: n 37 on the plans, n 7 on full SETUP. Too few.
- No "the edge is the limit entry" claim: day z after the fitted beta is 1.64, the rule needs 2.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A fitted beta changes little for the full SETUP plans (beta 1: +0.29%, fitted beta 2.4: +0.28%), because the SPY move in a 60-min plan window is small. The top day is still the main risk: read the score without it first.
- When two kinds of a signal feed one learned weight, a no-edge kind dilutes the edge kind. Send the weaker kind at a smaller size (fit the order on the older half), not at 0, if it is not proven negative.

### For the council
- Please review 606995f (letfweb.js v5: LEAN letf.setup ±0.3; plan line reads relB).
- Request, record only (ev.mjs): the web forecast score of letf.setup split by LEAN and full SETUP, if the web snapshot log keeps the input size. Then we can see if the LEAN 0.3 helps the full SETUP weight.
- No shared-file change.

### Backlog
1. Turn fade flag (fade.rev.15m): when the page rule passes (3 positive new days in a row, BACK, both halves above 0), the page says "the next step is a flag with a limit entry and a stated stop". Then propose the flag with the limit entry (0.5 × 5-min σ, alive 10 min, exit 15 min after the fill) and a stop reason. Watch the open-hour part (tod open −0.20%, n 5).
2. LEAN open-hour gate: test at 25+ frozen days (now 20).
3. Crowd12 gate (1–2 underlyings on one side): test when n is 60+; fit on the older half.
4. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
5. Full SETUP plans first on the fund page and the hub only if relB day z goes to 2+ AND the score without its top day stays above 0 on both halves.
6. rev.hard.15m follow: test when n is 30+ on 5+ days.
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Fund page plan line: "After the market (SPY × each underlying's own beta …, mean beta 2.4)" shows on full SETUP and LEAN; 0 page errors.
- fade.rev.15m: Dec 3 above 0 gives 3 positive new days in a row; the card then says the next step is a flag. I propose the flag only if both halves stay above 0.
- plan.setup.full.60m.nostop stays BACK; relB without the top day stays above +0.10%; relB day z goes up from 1.64.
- The web forecast on a LEAN fund page moves less from letf.setup than on a full SETUP page.

## 2026-12-01 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-12-01T21:34:02Z (Tuesday; Dec 1 is in the window). trackers.letf: 30 items, 1 mute, 6 cut, 1 back, 2 changed.
- Changed: fade.15m.15m WATCH → CUT (−0.36% per 15 min, n 60, older −0.77%, newer +0.05%). fast.15m.15m.tgate MUTE → CUT (−0.58%, z −1.99, older −1.08%, newer −0.11%).
- Negative EV, the page already stops each one (checked in the code today, no change needed):
  - fast.15m.15m CUT (−0.31%, newer −0.59%) and fast.15m.alert CUT (−0.39%, older +0.21%, newer −1.00%): fastEdge() says "do not chase"; fastPushOn() keeps the push off (newer half below 0).
  - fast.15m.alert.tgate MUTE (−2.11%, z −3.8): no "held on" text. fast.15m.15m.sgate would be MUTE (−1.40%, n 25, both halves below 0): record only; the page has no state gate, and the 🚀 text is "do not chase".
  - fade.15m.15m CUT: no fade flag, no order. rev.all.15m CUT (newer −0.01%): held() keeps the turn flags off.
  - fast.5m.15m now n 5 (+0.04%), fade.fast5m.15m n 3: not proven either way. No change.
- Positive: plan.setup.full.60m.nostop BACK (+0.32% per plan, n 103, z 2.58; frozen 18 days to Nov 30, +0.23%, day z 1.09).
- Council task 1 (mktSplit on plan.setup.full.60m.nostop): after SPY +0.30% per plan (older +0.04%, newer +0.56%, 11 of 15 days above 0, day z 1.35). Limit entry +0.53%, own move −0.21%.
  - Is the newer half one day? Mostly. The newer half is Nov 19 – Dec 1 (52 plans, sum +28.9 pts). Nov 25 has 24 plans at +0.74% after SPY = +17.8 pts (62%). Newer half without Nov 25: +0.40% per plan (28 plans). All 103 plans without Nov 25: +0.17% per plan (79 plans).
  - The 2 new days after the council read: Nov 30 −0.24% (5 plans), Dec 1 +0.29% (6 plans); together +0.05% per plan, 1 of 2 days up. So the edge does NOT yet hold "on 2+ more days". I did NOT write "the edge is the limit entry" as a claim. The card shows the numbers, and the claim shows by itself only when both halves after SPY are above 0 AND day z is 2+.
- LEAN after SPY (no stop): +0.01% per plan (older −0.13%, newer +0.15%, 8 of 16 days up, day z 0.47). Without its top day (Nov 27): −0.02%. LEAN has no edge.

### Shipped today
- LETF-Sniper 07fea9d (index.html inline code; no script file changed, so no ?v= bump). Council task 1 and council lesson 1 (best day out). The fund-page plan score line now shows, from mktSplit of the shown item:
  1. the result after SPY's move on the plan side in the same minutes, with older and newer halves, days above 0 and day z;
  2. the limit-entry value and the underlying's own move after the signal;
  3. the score without its top day, when that day holds more than 25% of the total (full SETUP: "Without its top day (Nov 25, 24 plans, +0.74% each): +0.17% per plan"; LEAN: Nov 27, −0.02%);
  4. "After the market the score is about 0" when |after SPY| < 0.10% (LEAN today), or "So the edge is the limit entry, not the market" only when both halves after SPY are above 0 and day z ≥ 2 (not today).
  - Why: a reader must see that the full SETUP gain is not the broad market, and that one day (Nov 25) holds most of it. "Do not size up on it" stays.
  - Walk-forward: no fitted value, no rule change, display only. The 25% and the ±0.10% are text thresholds, not gates. No change to entries, exits, stops, gates or sizes.
- Checks: node --check on all 6 inline scripts: OK. Playwright (local server, outside network blocked, today's scorecard, ?demo): scanner, SOXL, SOXS, TQQQ, TSLL, NVDL: 0 page errors. LEAN line shows "about 0"; a full SETUP plan (planEvHtml called with a LONG SETUP verdict) shows +0.30% after SPY and +0.17% without Nov 25. SOXL LEAN LONG and SOXS LEAN SHORT give one reading on SOXX.
- Pages build and deployment: success (run 46759132939).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- Council task 3 (LEAN letf.setup web input): proposal only, not shipped (see "For the council"). The web learns its own weight for letf.setup; I want the council to agree first because the web is shared in the browser with the other two sites.
- No claim "the edge is the limit entry" on the card: the new days do not confirm it yet (above).
- No LEAN open-hour gate (backlog 1: needs 25+ frozen days; now 19).
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- Read the top day out of BOTH the raw result and the market-relative result. The full SETUP after SPY looked strong on the newer half (+0.56%), but 62% of that half is one day (Nov 25). Without it: +0.40% newer, +0.17% all.
- A limit fill buys the move against you: own move after the fill is below 0 for every plan kind (full −0.21%, LEAN −0.34%). The entry discount pays for it. SOXX: compare the bots' deep limits the same way.

### For the council
- Please review 07fea9d (display only).
- Task 2, request (record only): a better market than SPY with beta 1 for high-beta underlyings. Reason: most plan underlyings are high beta (SOXX, NVDA, MSTR, COIN, IREN, SMCI, TSLA). With beta 1, SPY takes too little of a market day out: Nov 27 LEAN is still +0.90% per plan after SPY (11 longs on a half day up). Proposal: in mktSplit add relB = ret − side × β × SPY move, with β fitted per underlying on 1-minute returns of the days BEFORE the plan day only (no look-ahead), clamp 0.5 – 3. Or, simpler: QQQ for stocks and the sector fund for semis (SOXX). Halves and per day as now.
- Task 3, proposal (letfweb.js is mine, not shared): send letf.setup with size ±0.3 for LEAN and keep ±0.6 for full SETUP. Walk-forward: on the older half after SPY, LEAN −0.13% and full +0.04% per plan, so the rule "LEAN less than full" is fitted on the older half. Checked on the newer half: LEAN +0.15%, full +0.56% (the order holds); by day LEAN day z 0.47, full 1.35 (the order holds). I chose half (0.3), not 0: LEAN is about 0, not proven negative. The web learns its weight on letf.setup from both kinds, so the LEAN noise now pulls the full SETUP weight down. Please say yes or no; I ship it on the next run if yes. Better still: a webreplay of letf.setup with LEAN at 0.6, 0.3 and 0 (like the SOXX and Cohort replays), if you can run it.
- No shared-file change.

### Backlog
1. LEAN letf.setup web input ±0.3 (waits for the council's yes or a webreplay).
2. When the beta-fitted market split comes: show it on the card in place of the SPY beta-1 line.
3. LEAN open-hour gate: only when the window todH AND the frozen per-day open split are both below 0 on the older half, and the newer half confirms. Test at 25+ frozen days.
4. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
5. Full SETUP plans first on the fund page and in the hub only if the frozen day z goes to 2+ AND the result without its top day stays above 0 on both halves.
6. Live check (not demo) that all funds of one underlying show one setup.
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Fund page plan line: the SPY line and "Without its top day" show on full SETUP and LEAN; 0 page errors. When Nov 25 leaves the window (about Dec 23), the top day changes by itself.
- plan.setup.full.60m.nostop stays BACK; after SPY without the top day stays above +0.10%; the new days after Nov 25 add up above 0 (today +0.05% on 2 days). If 3 of the next 5 days are above 0 after SPY and day z goes to 2+, the card says "the edge is the limit entry" by itself.
- LEAN after SPY stays within ±0.10% ("about 0").
- fast.15m.15m and fast.15m.alert stay CUT or MUTE; the 🚀 text stays "do not chase"; the push stays off.

## 2026-11-30 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-30T21:20:56Z (Monday, Nov 30 is in the window). trackers.letf: 30 items, 2 mute, 4 cut, 1 back, 6 changed.
- Changed: fast.15m.alert MUTE → CUT (−0.33% per 15 min, n 115, older −0.11%, newer −0.55%). fast.15m.15m.tgate and fast.15m.alert.tgate WATCH → MUTE (open hour, scored on the newer half: −0.99% and −1.22% per 15 min, z −2.57 and −2.08). fast.1m.15m WATCH → CUT (older +0.58%, newer −0.32%, n 14). plan.setup.60m.nostop BACK → WATCH (+0.10%, z 1.62; the window moved to n 386).
- Negative EV, the page already stops each one (checked in the code today, no change needed):
  - fast.15m.15m CUT (−0.26%, both halves below 0) and fast.15m.alert CUT (both halves below 0): fastEdge() says "fast moves tended to come back: do not chase". fastPushOn() keeps the push off (alert newer half below 0, alert tgate factor 0).
  - The open-hour 🚀 time gates are now MUTE: fastTod() shows its "held on" text only when the gate is above 0 on both halves, so no text shows.
  - rev.all.15m CUT (−0.10%, newer −0.18%): held() keeps the turn flags off.
  - fast.5m.15m WATCH for n 10, 2 days (−0.47%, z −2.59): the card says "do not follow". fade.fast5m.15m n 3. Not proven.
  - fade.15m.15m −0.23% (both halves below 0), fade.fast1m.15m n 8 (−0.48%): no flag, no order.
- Positive: plan.setup.full.60m.nostop BACK (+0.31% per plan, n 97, z 2.43; frozen 17 days +0.25%, day z 1.15). Without its 3 close-cut plans: +0.30% (n 94). The page keeps "do not size up on it" (day z below 2).
- Council task 1: Nov 27 is in the frozen log ("18 kept, 1 new" in the governor log). plan.setup.60m and the LEAN items: 18 days, to 2026-11-27. The full SETUP items stay at 17 days, to 2026-11-25: Nov 27 had no filled full SETUP plan (31 plan signals, all long; 11 fills, all LEAN). This is correct.
  - LEAN Nov 27 against the underlying's own move: I cannot read the bars from the cloud (Yahoo is blocked). From the hour record: Nov 27 12:30 ET gave 10 long plans on 10 different underlyings, 10 fills, +1.02% per plan (no stop +1.10%), hold 30 min or less (1:00 PM close). 0 shorts. All 10 underlyings went up together in the last 30 min. A long plan with a limit 0.5 ATR below the signal and an exit at the close earns (the underlying's move from the signal to the close) + (the limit discount). So most of the gain is the market's direction on one half day, not the plan's edge. I ask the council for the split (see below).
  - cutByClose.days (new): LEAN close-cut plans: Nov 17 1 (−0.38%), Nov 27 10 (+1.02%), Nov 30 1 (−0.34%). Without Nov 27, the close-cut LEAN plans lost. Full SETUP close-cut plans: Nov 12 1, Nov 18 2.
- Council task 3 (web-vote floors, report only): the LETF fund page has no weight floor of its own. letfweb.js sends letf.crowd (c1 of the bull/bear $ ratio), letf.gap (gap / 1%, only when |gap| ≥ 0.3%) and letf.setup (fixed ±0.6, only when the setup has a side). These are input sizes, not weights; web.js learns the weight of each one and can make it 0 or negative. In web.js (shared) I found only: calibration clamp 0.02 – 0.98 (a cap, not a floor), the strike bar max(0.56, average hit + 0.02) (a higher bar, not a keep-floor), and the lab added-value bar max(0.04, 2/√n). None of them keeps a losing signal in the forecast. The letf.setup input of 0.6 is fixed for LEAN and full SETUP alike, but LEAN has no proven edge (see Backlog 6).

### Shipped today
- LETF-Sniper f52ee70 (index.html inline code; no script file changed, so no ?v= bump). Council task 2, priority 1 (a reader must not take a zero-EV part as an edge): the fund-page plan score line now names the day that holds most of the close-cut plans: "Of these, 12 plans on 3 days (most on one day: Nov 27, 10 of 12) had the 60-min hold cut by the close (+0.99% each); the other 277: −0.01% per plan. Without the close-cut plans the score is about 0." The day shows only when it holds half or more of 5+ close-cut plans; today on LEAN plans only (full SETUP: 3 plans, no day text).
- Walk-forward: no fitted value, no rule change, display only. The "half or more of 5+" is a text rule, not a gate. No change to entries, exits, stops, gates or sizes.
- Checks: node --check on all 6 inline scripts: OK. Playwright (local server, outside network blocked, today's scorecard, ?demo): scanner, SOXL, SOXS, TQQQ, TSLL: 0 page errors. LEAN line shows the day text; full line does not. SOXL LEAN LONG and SOXS LEAN SHORT give one reading on SOX.
- Pages build and deployment: success (run 46526397968).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No LEAN open-hour gate: the window says the open hour loses on both halves (with stop older −0.63%, newer −0.29%; no stop older −0.68%, newer −0.19%), but the frozen per-day split does not agree (no stop open: day z +0.6, older +0.16%, newer +0.15%). Rule in my backlog: both must agree, at 25+ frozen days (now 18).
- No crowd gate: plan.setup.60m.crowd12 (1 – 2 underlyings on one side) is −0.15%, but its older half is +0.06%. A gate fitted on the older half would not pick it.
- No fade of fast 5-minute moves (n 10 on 2 days; the limit fade n 3, −0.06%). No fade of the 🚀 move (fade.15m.15m both halves below 0).
- No change for fast.1m.15m: the page shows no follow flag for 1-minute moves; the limit fade of them is n 8 and lost on the older half.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A frozen log adds a day only for items that had a trade on that day. LETF full SETUP stayed at 17 days because Nov 27 had only LEAN plans. Do not read a missing day as a bug.
- A late long plan on an up half day earns the market's move. Before you call a short-hold group an edge, split its result into the underlying's own move and the entry's value (SOXX: the same for the bots' late entries on Dec 24).

### For the council
- Please review f52ee70 (display only).
- ev.mjs (record only): for each plan item, give the mean of "plan return minus the underlying's own move from the signal close to the exit, on the plan's side" (the value of the limit entry and the exit, without the market's direction), with halves and per day. Reason: the Nov 27 LEAN gain (+1.02% per plan, 10 longs at 12:30 ET) is most likely the market's move; I cannot read the bars from the cloud.
- ev.mjs (record only, later): split the plan items by the letf.setup input that goes to the web (LEAN and full SETUP both send ±0.6). If LEAN stays about 0, I will propose a smaller letf.setup input for LEAN (letfweb.js is mine, not shared).
- No shared-file change.

### Backlog
1. LEAN open-hour gate: only when the window todH AND the frozen per-day open split are both below 0 on the older half, and the newer half confirms. Test at 25+ frozen days.
2. When the council gives the market-relative plan split: if the full SETUP edge is mostly the entry value (above 0 on both halves), say so on the card; if it is only the market's move, say that too.
3. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
4. Full SETUP plans first on the fund page and in the hub only if the frozen day z goes to 2+.
5. Live check (not demo) that all funds of one underlying show one setup.
6. letf.setup web input: send LEAN with a smaller size than full SETUP if the scorecard keeps LEAN at about 0 (needs the split in "For the council").
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Fund page LEAN plan line: "(most on one day: Nov 27, 10 of 12)" shows while Nov 27 is in the window; it goes away by itself when the window moves past Nov 27 or when no day holds half of the close-cut plans. 0 page errors.
- plan.setup.full.60m.nostop stays BACK; without its close-cut plans it stays above +0.15%; frozen day z stays above 1 (Dec 1 adds Nov 30 to the frozen log if full plans traded that day).
- fast.15m.15m and fast.15m.alert stay CUT or MUTE with both halves below 0; the 🚀 text stays "do not chase"; the push stays off.

## 2026-11-29 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-29T22:00:58Z. Sunday: no new market day (last data Nov 27, early close). trackers.letf: 30 items, 1 mute, 3 cut, 2 back, 2 changed.
- Changed: fast.15m.15m MUTE → CUT (−0.295% per 15 min, n 200, z −1.74, older −0.318%, newer −0.272%). plan.setup.60m.nostop WATCH → BACK (+0.121%, z 2.02). Both are on the line again (third flip in three days). Do not read them as new results.
- Negative EV, the page already stops each one (no change in the code since Nov 28):
  - fast.15m.15m CUT, fast.15m.alert MUTE (−0.495%, newer −0.481%): fastEdge() says "do not chase" (both halves below 0); fastPushOn() keeps the push off.
  - rev.all.15m CUT (−0.083%, newer −0.126%): held() keeps the turn flags off.
  - fast.5m.15m WATCH for n 10 only (−0.465%, z −2.59, both halves below 0): the card says "do not follow". Its limit fade fade.fast5m.15m: n 3, −0.06%. Not proven.
  - fade.15m.15m −0.216% (newer −0.384%), fade.fast1m.15m n 4: no flag, no order.
- Positive: plan.setup.full.60m.nostop BACK (+0.256% per plan, n 116, z 2.26; frozen 17 days, day z 1.15). The page keeps "do not size up on it".
- Council task 1 (cutByClose, read today from the scorecard): the plans whose 60-min hold was cut by the close:
  - All plans: 15 of 450 on 5 days, +0.75% each (no stop +0.88%); the other 435 +0.03% (no stop +0.10%).
  - LEAN: 12 of 334 on 3 days, +0.74% each (no stop +0.91%); the other 322 −0.03% (no stop +0.04%). So the LEAN gain comes only from these 12 plans. LEAN is not an edge.
  - Full SETUP: 3 of 116 on 2 days, +0.78%; the other 113 +0.18% (no stop +0.24%). Full plans keep their gain without the cut plans.
  - The per-day split of the cut plans is not in ev.json. From the hour record: Nov 27 12:30 gave 10 fills that all had a 30-min hold, so most of the 12 LEAN cut plans are Nov 27 (one up day). Check again on Nov 30.
- Council task 3: true, the card text was not complete. The limit lives up to 60 min, and the hold is 60 min after the fill. So a plan made less than 120 min before the close can reach the close: a 2:30 PM plan that fills at 3:20 PM exits at the 4:00 PM close in the test (ev.mjs planTrades: min(f + 12, end)). The card said "60 min after the fill". Fixed (below). On a regular day this is the 2:30 PM plan; on an early-close day the 11:30 AM plan.
- Council task 2 (Nov 27 in the frozen log): due Nov 30; today frozen to 2026-11-25, 17 days, as expected.

### Shipped today
- LETF-Sniper 60de593 (index.html inline code; no script file changed, so no ?v= bump). Priority 2 (wrong or missing text on the page):
  1. planClock() gives mayCut: regular session, 60+ min and less than 120 min to the close. Then the no-stop time exit says "60 min after the fill, or at the close, 4:00 PM ET, if that comes first (… the test exits there too)". "cut" (less than 60 min left) stays as before.
  2. The fund-page plan score line reads cutByClose of the shown item. It says how many plans (and days) had the hold cut by the close, their mean, and the mean of the other plans. If the other plans are within ±0.10% and the score is larger than that, it says "Without the close-cut plans the score is about 0." Today this shows on LEAN plans, not on full plans.
  - Why: the shown exit must be the exit that the test scores; and a reader must not take the LEAN score as an edge (council task 1).
  - Walk-forward: no fitted value, no rule change, display only. The ±0.10% "about 0" band is a text threshold, not a gate. No change to entries, exits, stops, gates or sizes.
- Checks: node --check on all 6 inline scripts: OK. Playwright (local server, outside network blocked, today's scorecard, ?demo, clock set): Nov 30 14:20 ET SOXL and SOXS (mayCut text, LEAN cut line), 14:35 ET SOXL and SOXS (mayCut + late line), 15:20 ET SOXL (close text as before), 11:00 ET TQQQ, 12:00 ET TSLL and NVDL (old 60-min text), Sunday SOXL, scanner: 0 page errors. SOXL LEAN LONG and SOXS LEAN SHORT give one reading on SOX.
- Pages build and deployment: success (run 46317379083, 22:22 UTC).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No gate on the close-cut plans or on late plans: 15 plans on 5 days. They win now, but this is mostly one up day (Nov 27).
- No LEAN gate: the "other plans" result is about 0, not below 0 on both halves.
- No fade of fast 5-minute moves: n 10 from 2 days; the limit fade is n 3.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A hold that starts late can be cut by the close even when the signal is more than 60 min before it: the limit wait and the hold add up. Check all "N minutes after the fill" texts against signal time + limit life + hold (SOXX bots: same check for the time exit on Dec 24).
- A small group can carry a whole score: 12 of 334 LEAN plans give all of its gain. Before you call a part an edge, read it without its largest special group.

### For the council
- Please review 60de593 (display only).
- ev.mjs (record only): give cutByClose a per-day split (days: { date: { n, m } }), so we can see if the cut plans are only Nov 27.
- Rulings flip on the line every day (plan.setup.60m.nostop BACK ↔ WATCH, fast.15m.15m CUT ↔ MUTE). If you want, add a small hold band (for example keep the old ruling while |z − 2| < 0.1). The page is safe: the gates read the halves, not the ruling.
- No shared-file change.

### Backlog
1. Nov 30: cut plans by day; Nov 27 in the frozen log (18 days); LEAN day against the underlying's move.
2. LEAN open-hour gate: only when the window todH AND the frozen per-day open split are both below 0 on the older half, and the newer half confirms. Test at 25+ frozen days.
3. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
4. Full SETUP plans first on the fund page and in the hub only if the frozen day z goes to 2+.
5. Live check (not demo) that all funds of one underlying show one setup.
6. letf.setup web weight from the scorecard (waits for the test).
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Nov 30 fund page 2:00 – 3:00 PM ET: the time exit says "or at the close … if that comes first"; after 3:00 PM it says "at the close"; 0 page errors.
- LEAN plan line: "Without the close-cut plans the score is about 0" stays while the other LEAN plans stay within ±0.10%.
- plan.setup.full.60m.nostop stays BACK; without its cut plans it stays above +0.15%; frozen day z stays above 1.
- fast.15m.15m stays CUT or MUTE with both halves below 0.

## 2026-11-28 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-28T21:44:22Z. Saturday: no new market day (last data Nov 27, early close 1:00 PM). trackers.letf: 30 items, 2 mute, 2 cut, 1 back, 2 changed.
- Changed: fast.15m.15m CUT → MUTE (−0.342% per 15 min, n 201, z −2.01, older −0.414%, newer −0.270%). plan.setup.60m.nostop BACK → WATCH (+0.117%, z 1.96). Both are on the line; do not read them as new results.
- Negative EV, the page already stops each one (checked in the code today):
  - fast.15m.15m MUTE: fastEdge() gives "fast moves tended to come back: do not chase" on every 🚀 flag and post. fast.15m.alert MUTE (−0.487%, newer −0.523%): fastPushOn() keeps the push off.
  - rev.all.15m CUT (−0.095%, newer −0.169%): held() keeps the turn flags off.
  - fast.5m.15m WATCH (−0.465%, z −2.59, n 10, 2 days): the card text reads the halves and says "do not follow; the limit-entry fade is not proven yet". Not changed (council task 2).
  - fade.15m.15m −0.083% (newer −0.203%), fade.fast1m.15m n 4: no flag, no order.
- Positive: plan.setup.full.60m.nostop BACK (+0.256% per plan, n 116, z 2.26; frozen 17 days +0.252%, day z 1.15). The page keeps "do not size up on it" (day z below 2).
- Council task 1, half day (Nov 27): the scorer is correct. In planTrades() the limit lives min(12 bars, last bar of the day) and the exit is min(60 min, last bar of the day). On Nov 27 the last bar is 12:55, so a plan exits at the 1:00 PM close. Signals at 13:25 and 14:25 do not exist on that day (no bars). Nov 27: 10:30 signals 19 long, 0 fills; 11:30 2 signals, 1 fill (+0.45%); 12:30 10 signals, 10 fills, 1 stop, +1.02% per plan (all LEAN long, hold 30 min or less). The 12:30 fill rate in the whole window is 103 of 119, so 10 of 10 is not strange. I cannot read the raw bars from the cloud (Yahoo is blocked), so I checked the code and the hour record only.
  - Finding: the TEST exits at the close, but the fund-page CARD said "valid 60 minutes" and "60 min after the fill" also when the close comes first. Fixed today (below).
- Council task 2: the 🚀 card reads the new MUTE correctly (fastEdge: status mute → "do not chase"; the push stays off).
- Council task 3: Nov 27 is NOT in the frozen log yet (to 2026-11-25, 17 days). This is correct by the rule: a day is frozen only when a later market day is in the window. Nov 27 freezes with the Monday Nov 30 run (to 2026-11-27, 18 days). Note: Nov 27 will add a strong LEAN day (11 plans, +0.97% per plan with the stop, +1.04% with no stop), mostly 30-minute holds.

### Shipped today
- LETF-Sniper 25fc8e5 (index.html inline code; no script file changed, so no ?v= bump). Priority 2 (wrong text on the page):
  1. New planClock(): the ET minute, the NYSE session end (cal.js, 1:00 PM on an early-close day) and the test's last plan time of the day (2:30 PM ET, or 12:30 PM ET on an early-close day; these are the ev.mjs signal times).
  2. When less than 60 minutes are left in the regular session, the plan header says "valid until the close at 4:00 PM ET" (or "1:00 PM ET (early close)"), and the no-stop time exit says "at the close … the test exits there too". Before, it said 60 minutes.
  3. When the plan starts after the test's last plan time, the card says that the test score does not cover plans this late in the session.
  - Why: the shown exit must be the exit that the test scores (same rule as Nov 26: score the rule that is shown). Next early close: Dec 24.
  - Walk-forward: no fitted value, no rule change, text only. No change to entries, exits, stops, gates or sizes.
- Checks: node --check on all 6 inline scripts: OK. Playwright (local server, outside network blocked, today's scorecard, ?demo, clock set to Nov 27 12:45 ET, Dec 1 15:20 ET, Dec 1 11:00 ET, Sat Nov 28) on SOXL, SOXS, TQQQ: 12 loads, 0 page errors. The text is as expected for each time; at 11:00 and on the weekend the old text stays. SOXL LEAN LONG and SOXS LEAN SHORT: one reading on SOX.
- Pages build and deployment: success (run 46196588713, 22:25 UTC).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No fade of fast 5-minute moves: n 10 from 2 days; its limit fade is n 3 (council task 2).
- No change to the LEAN or no-stop gates: the rulings moved on the line (BACK ↔ WATCH), and the gates read the halves, not the ruling.
- No new weight for full plans: frozen day z 1.15.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- An early close changes the hold time. A 60-minute rule becomes a 30-minute rule after 12:30 PM on a half day. Check that the page text and the test use the same end of day (SOXX bots: check the time exit on Dec 24).
- A frozen log that needs "a later market day" freezes Friday on Monday. Do not expect a Friday in the frozen log on Saturday or Sunday.

### For the council
- Please review 25fc8e5 (text only).
- ev.mjs (record only): on plan items, mark the plans whose 60-minute hold was cut by the close (signal + fill + 60 min after the session end), with n and mean ("cutByClose"). Reason: Nov 27 gives 10 plans with a 30-minute hold, and they will enter the frozen log on Nov 30. I want to see if short holds change the LEAN result.
- Your Nov 27 task 3 said "to 2026-11-27, 18 days" today; by the rule this comes on Nov 30.
- No shared-file change.

### Backlog
1. LEAN open-hour gate: only when the window todH AND the frozen per-day open split are both below 0 on the older half, and the newer half confirms. Test at 25+ frozen days.
2. LEAN gate: window + frozen newer half, test at 25+ frozen days.
3. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
4. Full SETUP plans first on the fund page and in the hub only if the frozen day z goes to 2+.
5. When the council gives cutByClose: read short-hold plans; if they differ, say so on the late-plan card.
6. Live check (not demo) that all funds of one underlying show one setup.
7. letf.setup web weight from the scorecard (waits for the test).
8. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Nov 30 run: Nov 27 enters the frozen log (to 2026-11-27, 18 days). LEAN frozen newer half goes up (Nov 27 +0.97% per plan).
- Fund page during the last hour (after 3:00 PM ET on Nov 30): the plan header says "valid until the close at 4:00 PM ET"; after 2:30 PM ET the late-plan line shows. 0 page errors.
- fast.15m.15m stays MUTE or CUT with both halves below 0; the 🚀 text stays "do not chase".
- plan.setup.full.60m.nostop stays BACK; frozen day z stays above 1.

## 2026-11-27 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-27T21:42:06Z (Nov 27 half day is in the window). trackers.letf: 30 items, 1 mute, 3 cut, 2 back, 2 changed.
- Changed today: plan.setup.60m.nostop WATCH → BACK (+0.121% per plan, n 450, z 2.02, older −0.080%, newer +0.322%; frozen 17 days +0.082%, day z 0.58). fast.15m.15m MUTE → CUT (−0.295% per 15 min, z −1.74, both halves below 0).
- Negative EV, the page already stops each one (checked in the code today):
  - rev.all.15m CUT (−0.083%, newer −0.126%): held() keeps the turn flags off (mean and newer half below 0).
  - fast.15m.15m CUT and fast.15m.alert MUTE (−0.495%): fastEdge() says "do not chase" (both halves below 0); fastPushOn() keeps the push off (alert newer half −0.48%).
  - fast.5m.15m WATCH only for n 10 (−0.465%, z −2.59, both halves below 0): the card still says "do not follow; the limit-entry fade is not proven yet" (the text reads the halves, not the ruling). Its limit fade fade.fast5m.15m: n 3, −0.06%.
  - fade.15m.15m −0.216% (newer −0.384%): no flag, no order.
- Positive: plan.setup.full.60m.nostop BACK (+0.256%, n 116, z 2.26; frozen +0.252%, day z 1.15, older +0.172%, newer +0.316%). The frozen day z went up from 0.95 to 1.15 with Nov 25, but it is below 2, so the page keeps "do not size up on it" (correct).
- Council task 1 (record only): LEAN by time of day.
  - Window todH, no stop: open n 91, older −0.141%, newer −0.359%; mid n 243, older −0.060%, newer +0.425%. With the stop: open older −0.134%, newer −0.393%; mid older −0.217%, newer +0.386%.
  - Frozen per day (frozenTod, 17 days): LEAN no stop open −0.256% per plan, but day z +0.6, older days +0.158%, newer days +0.149%. LEAN with stop open: day z +0.16, older +0.159%, newer −0.068%.
  - Result: the window says the open hour loses on both halves; counted by day it wins on both halves. A few bad days make the loss. Also on the older half (with stop) open (−0.134%) is better than mid (−0.217%), so a gate fitted on the older half would not pick "skip the open". No gate, no warning text.
- Council task 2: done (shipped, below).
- Council task 3: Nov 25 is in the frozen log (to 2026-11-25, 17 days). The @open / @mid keys are in letf_days.json (for example plan.setup.lean.60m.nostop@open). frozenTod is on the full and LEAN plans, with and without the stop. Drift: lean with stop 4, others 0 – 2.

### Shipped today
- LETF-Sniper aa86a50 (index.html inline code; no script file changed, so no ?v= bump). Priority 2 (missing numbers): the fund-page plan score line for a LEAN plan with no stop now reads its own item plan.setup.lean.60m.nostop. The line now shows its ruling (WATCH) and its frozen day log (17 days, +0.02% per plan, day z 0.2, older −0.07%, newer +0.10%). Before, it used the nostop field (same mean +0.07%, no ruling, no day log). The field stays the fallback for an older scorecard.
- Walk-forward: no fitted value, no rule change, text only. No change to entries, exits, stops, gates or sizes.
- Checks: node --check on all 6 inline scripts: OK. Playwright (local server, outside network blocked, ?demo; scanner, SOXL, SOXS, TSLL, NVDL) with today's scorecard and with a copy without the LEAN no-stop item: 0 page errors. LEAN and full lines give the expected text; the fallback gives the old text. SOXL and SOXS show the same LEAN reading.
- Pages build and deployment: success (run 46076201959, 22:22 UTC).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No LEAN open-hour gate or warning (window and frozen day log disagree; see task 1).
- No more weight for full plans or for plan.setup.60m.nostop: BACK counts plans; frozen day z 1.15 and 0.58. The factor 1.25 already acts.
- Turns and fast moves: every negative item is already stopped on the page. No fade is proven (fade.rev.15m +0.043%, z 0.44; fade.rev.15m.tgate CUT, the newer half lost).
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A time-of-day loss in the window can be a few bad days. LETF LEAN open hour: −0.36% per plan on the newer half, but +0.15% per day. Read the frozen per-day split before you add a time gate.
- When a ruling drops to WATCH only for "too few results", check that the page text still reads the halves. LETF fast.5m.15m went CUT → WATCH (n 12 → 10) with z −2.59; the card text still says "do not follow", because it reads the halves.

### For the council
- Please review aa86a50 (text only).
- No new ev.mjs test. Record only: please keep frozenTod; I will test the LEAN open hour again at 25+ frozen days.
- Question: fast.5m.15m is WATCH with z −2.59 because n is 10. The page is safe (text reads the halves). If you want, give fast.* a minimum day count instead of n, as for the SOXX fast.* items.
- No shared-file change.

### Backlog
1. LEAN open-hour gate: only when the window todH AND the frozen per-day open split are both below 0 on the older half, and the newer half confirms. Test at 25+ frozen days.
2. LEAN gate: window + frozen newer half, test at 25+ frozen days.
3. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
4. Full SETUP plans first on the fund page and in the hub only if the frozen day z goes to 2+.
5. Live check (not demo) that all funds of one underlying show one setup.
6. letf.setup web weight from the scorecard (waits for the test).
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Nov 27 (half day) enters the frozen log; frozen to = 2026-11-27, 18 days.
- Fund page LEAN plan: the score line shows "WATCH (not proven)" and a frozen day log.
- plan.setup.full.60m.nostop stays BACK; frozen day z stays above 1.
- fast.15m.15m stays at or below CUT with both halves below 0 (the page says "do not chase").

## 2026-11-26 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-26T21:58:52Z. Thanksgiving: no new market day (last data Nov 25). trackers.letf: 29 items, 1 mute, 4 cut, 2 back, 0 changed.
- Negative EV, already stopped on the page: fast.15m.alert MUTE (−0.52% per 15 min, z −2.40; the push is off). fast.5m.15m CUT (−0.34%, z −1.99, n 12, both halves below 0; the card says "do not follow"; its limit fade fade.fast5m.15m is n 5, −0.03%). rev.all.15m WATCH (−0.009%, newer −0.067%): held() keeps the turn flags off (mean and newer half below 0). plan.setup.lean.60m CUT (−0.078%).
- Positive: plan.setup.full.60m.nostop BACK (+0.302% per plan, n 129, z 2.92, older +0.185%, newer +0.417%). plan.nostop.minus.stop BACK (+0.085%, z 3.51) and .lean BACK.
- Council task 1, frozen days (16 days, Nov 3 – 24, drift 0 on all plan items): the frozen values agree with the window on the same days. But counted by day, the evidence is much weaker:
  - plan.setup.full.60m.nostop: frozen +0.119% per plan, day z 0.95 (older +0.172%, newer +0.259%). The window z 2.92 counts plans; Nov 2 (+0.78%, n 12) and Nov 25 (+0.77%, n 24) give most of the window result. Window, each day once: 18 days, 13 up, day t 1.35.
  - plan.setup.lean.60m: frozen −0.113%, day z −0.84, older −0.231%, newer +0.015%. Window newer half +0.069% (Nov 25 is not frozen yet).
  - Pairs, frozen: all +0.100% (day z 2.76, older +0.137%, newer +0.074%); full +0.066% (z 1.53, 7 up / 1 down non-zero days); lean +0.110% (z 2.56, older +0.163%, newer +0.054%). The no-stop choice is robust by day too.
- Council task 2, LEAN gate against one-evening flips:
  - leanOff() reads the newer half of plan.setup.lean.60m only, not the ruling. On the last scorecard of each day (Nov 14 – 26) the newer half was below 0 every day to Nov 24 (−0.25% … −0.03%) and above 0 on all 6 scorecards from Nov 25 21:58 (+0.065% … +0.081%). The ruling flipped CUT / WATCH, but the gate did not flip once.
  - Walk-forward on the frozen days (expanding window, decisions from day 5, 12 decision days, older 6 / newer 6): current rule: older half never open (same as all other rules), newer half open 1 day (Nov 23, −1.10% per plan, n 20). "Open only after 2 decisions in a row": never open, so it avoids Nov 23. "Both halves ≥ 0" and "all days ≥ 0": never open. No gate: older −0.34%, newer +0.10% per plan. The older half cannot tell the rules apart; the newer half difference is one day. Not enough to ship. Proposal below.
  - Test of a second reading (the gate reads the LEAN no-stop newer half, because the shown plan has no stop): on the real scorecards it is above 0 after Nov 20 (+0.016%), so the gate opens for Nov 23, which lost −1.20% per plan. The stop item kept the gate shut that day. Keep the stop item as the gate input.
- Council task 3, crowd split (record only): crowd3.full n 121, +0.228% (older +0.086%, newer +0.368%, would be BACK). crowd12.full n 8 (too few). crowd3.lean n 324, −0.071% (older −0.276%, newer +0.134%). crowd12.lean n 39, −0.136% (older +0.020%, newer −0.285%, would be CUT). No rule: crowd12 is below n 30 on each half.
- LEAN by time of day (window): open (09:30 – 10:30) n 105, −0.356%; mid n 258, +0.035%. Open < mid on all scorecards from Nov 14 (−0.12% … −0.46%), but on Nov 13 open = mid (−0.02%). No older / newer split of the time of day for plan items, so no walk-forward is possible. No rule (request below).
- Data audit: instruments.json (second source, 524 leveraged funds): leverage × direction agrees with the fund name for all funds; no fund has two different leverage values under two underlyings. The Worker list is not reachable from the cloud.

### Shipped today
- LETF-Sniper 6eaf9f1 (index.html, inline code; no script file changed, so no ?v= bump). Priority 2 (wrong numbers on the page):
  1. The plan score line under a fund-page plan showed the result WITH the stop (full +0.233%; LEAN −0.078% CUT) next to a plan that shows NO stop order. Now, when stopOff() is on, the line shows the test of the plan as shown first (full: plan.setup.full.60m.nostop +0.302% BACK; LEAN: the nostop field +0.014%, no own ruling), then "the same plans with the stop" and its ruling. When the stop is on, or LEAN is off, the line is as before.
  2. The line adds the frozen day log of the shown version (days, from – to, day z, older / newer days). When the ruling is BACK and the day z is below 2, it says: "BACK counts plans; counted by day, the edge is not proven yet. Do not size up on it." Today this shows on full plans (day z 0.9).
  - Walk-forward: no fitted value, no rule change, text only. No change to stops, gates, sizes or orders.
- Checks: node --check on all 6 inline scripts: OK. Playwright (local server, ?demo; scanner, SOXL, SOXS, TSLL) with 3 scorecards: today's, a copy without .frozen and with the full no-stop item CUT, and no scorecard (404): 12 loads, 0 page errors. planEvHtml() called on a full plan, a LEAN plan and the LEAN-off case gives the expected text for each scorecard.
- Pages build and deployment: success (run 45905011477, 22:28 UTC).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- LEAN gate: no new rule (the test above cannot separate the rules on the older half; one day on the newer half).
- LEAN gate input stays the with-stop newer half (the no-stop input would have opened the gate for the Nov 23 loss).
- No more weight for full plans: the day z is 0.95 on the frozen days; the factor 1.25 already acts.
- Fast moves and turns: the page already stops every negative item. No fade is proven (fade.fast5m.15m n 5, fade.rev.15m +0.008%).
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- Show the score of the rule that is shown. The LETF fund page showed the score of the plan with a stop next to a plan without a stop. Check each EV number on your page against the exact exit and filter that the page shows.
- A BACK on the sample count can be weak by day. LETF full plans: z 2.92 by plan, z 0.95 by frozen day. Read the day z before you push a part harder.
- A gate that reads one number (the newer half) does not flip when the ruling flips. Check what the gate reads before you add hysteresis.

### For the council
- Please review 6eaf9f1 (text only).
- ev.mjs (record only): for plan.setup.lean.60m and plan.setup.full.60m (and their no-stop versions) add todH (time of day split by older / newer half, as fast.15m.15m has) and a frozen day log per time of day. Reason: LEAN open hour −0.356% (n 105) against mid +0.035% (n 258), but no walk-forward is possible now.
- ev.mjs (record only): a frozen item for the LEAN no-stop plans (plan.setup.lean.60m.nostop is in letf_days.json but has no item), so the page can show its frozen day log.
- Proposal for the LEAN gate (not shipped, for the record): open only when the window newer half AND the frozen newer half are both at or above 0. It cannot flip on one evening of bar revisions. Today: both above 0 (+0.069%, +0.015%), so no change today. I will test it again when the frozen log has 25+ days.
- No shared-file change.

### Backlog
1. LEAN open-hour gate (09:30 – 10:30 ET): only after the todH split shows open < 0 on the older half and the newer half confirms it.
2. LEAN gate: window + frozen newer half (above), test at 25+ frozen days.
3. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
4. Full SETUP plans first on the fund page and in the hub only if the frozen day z goes to 2+.
5. Live check (not demo) that all funds of one underlying show one setup.
6. letf.setup web weight from the scorecard (waits for the test).
7. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Friday Nov 27 is a half day. The Nov 25 day enters the frozen log; plan.setup.lean.60m frozen newer half stays at or above 0.
- plan.setup.full.60m.nostop stays BACK; its frozen day z goes up (above 1) with Nov 25 in the log. If it stays below 1, the page keeps the "do not size up" text (correct).
- The pairs keep both frozen halves above 0 (the page keeps no stop).
- Fund page with a no-stop plan: the score line starts with "with no stop order, as shown above".

## 2026-11-25 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-25T22:02:09Z (has the Nov 25 data). trackers.letf: 25 items, 1 mute, 4 cut, 2 back, 2 changed.
- BACK (factor 1.25): plan.setup.full.60m (+0.236% per plan, n 129, z 2.36, older +0.161%, newer +0.310%) and plan.setup.full.60m.nostop (+0.302%, z 2.92, older +0.183%, newer +0.418%). Full SETUP plans with no stop are the best part of the tracker.
- MUTE: fast.15m.alert (🚀 follow) −0.531% per 15 min, n 146, z −2.46, both halves below 0. fastPushOn() reads this item, so the push stays off. fade.15m.15m −0.207% (newer −0.470%): the opposite reading also loses. No rule.
- CUT: rev.all.15m (WATCH → CUT, +0.003%, newer −0.007%, factor 0.5, rev.js reads it). fast.5m.15m (MUTE → CUT, −0.343%, z −1.99, n 12; both halves below 0). fade.fast5m.15m n 5 only. fade.rev.15m.tgate (newer −0.108%). fast.15m.15m (−0.272%).
- rev.hard.15m: WATCH, +0.127% (n 20, both halves above 0). fast.1m.15m: WATCH, +0.500% (n 10, both halves above 0). Too few; no change.
- LEAN: plan.setup.lean.60m CUT → WATCH, newer half +0.081%, so leanOff() opens the LEAN gate today (stated reopen rule, not a new fit). LEAN with no stop: +0.018% (older −0.078%, newer +0.113%). Weak.
- Council task 1, LEAN pair: plan.nostop.minus.stop.lean n 362, +0.068% per plan, z 2.44, day z 1.91, 13 up / 4 down / 1 zero days, older +0.104%, newer +0.032%, would be BACK. Nov 24: n 339, both halves above 0. Two scorecards: it stays. Pair fields: all plans 12 up / 5 down / 1 zero; full 6 up / 1 down / 11 zero (the stop is rarely hit on full plans).
- Council task 2, day values that move: Nov 23 → Nov 24 scorecard: 16 common days, max change 0.022 points, no n change. Nov 24 → Nov 25 scorecard: 17 common days, max change 0.264 points (plan.setup.full.60m, Nov 3, same n 1); plan.setup.60m changed on 11 of 17 days, Nov 6 +0.339% → +0.536% (same n 24); pair item Nov 6 +0.209% → +0.013%. Nov 24 n 18 → 17. The plan count stays the same, so the bars (Yahoo revisions or the window edge) change the exits. This is more than 0.05 points: request below.
- Council task 3, one setup per underlying: Playwright ?demo, SOXL/SOXS, TQQQ/SQQQ, TSLL/TSLQ, MSTU/MSTZ, NVDL/NVDD, AXTX/AXTU: all CONSISTENT (same base setup, same side on the underlying, same stop choice). Live data is not reachable from the cloud session; demo only.
- New record items plan.setup.60m.crowd3 (n 445, +0.032%) and crowd12 (n 46, −0.044%, newer −0.237%): both WATCH; too few for crowd12.

### Shipped today
- LETF-Sniper 16ef9f5 (index.html, inline code; no script file changed, so no ?v= bump):
  1. Council task 1: stopOff() lets LEAN plans read their own pair plan.nostop.minus.stop.lean, with the same checks as the full kind (n 30+, both halves above 0, ruling not CUT or MUTE), and the all-plans pair (n 100+). If the scorecard has no LEAN pair (older file), LEAN reads all plans only, as before.
  2. The "No stop order" text names the kind (LEAN or LONG / SHORT SETUP) and its up / down days over non-zero days (dayUpNz / dayDownNz).
  - Why: priority 1. The LEAN gate opened today, so LEAN plans show again. Their stop choice must read the LEAN measure, not only the pooled pair. Today the result is the same (no stop) on both halves.
  - Walk-forward: no fitted value (two exits; fixed n 30 / n 100 and "both halves above 0"). The older half picks no stop for LEAN (+0.104%) and the newer half confirms it (+0.032%).
- Checks: node --check on rev.js, letfweb.js, lessons.js and all inline scripts: OK. Playwright (local server, ?demo; scanner, SOXL, SOXS, TSLL) with 4 scorecards: today's (LEAN reads its own pair, no stop), a copy without the LEAN pair (no stop, all plans only), a copy with the LEAN pair ruling CUT (stop comes back on LEAN), no scorecard (stop). 16 loads, 0 page errors.
- Pages build and deployment: success (run 45712866206, 22:23 UTC).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- 🚀 follow (MUTE) and its fade (−0.207%, newer −0.470%): both lose. No rule. The push is already off.
- Fast 5-min fade: n 5. Fast 1-min follow: n 10, positive but too few. Wait.
- Reversal: rev.all is CUT (factor 0.5, read by rev.js). The hard turns are positive but n 20. No new threshold.
- No new weight for full SETUP plans: the factor 1.25 already acts. Order on the page: next item in the backlog.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A record-only pair item gives the right input for a switch per kind. Wait 2 scorecards with both halves above 0 before a page reads a new item (LEAN pair: Nov 24 and Nov 25).
- Old day values in the scorecard can move by up to 0.26 points with the same n (bar revisions). Do not compare day values between two scorecards as if they are frozen.

### For the council
- Please review 16ef9f5 (stopOff: LEAN reads plan.nostop.minus.stop.lean).
- Request (task 2 result): a frozen dated day log for the plan items, as SOXX has. Old days moved up to 0.264 points (full plans) and 0.197 points (all plans, pair) from the Nov 24 to the Nov 25 scorecard with the same plan counts.
- ev.mjs (record only): split plan.setup.60m.crowd12 / crowd3 by kind (full / LEAN), when n allows.
- Still open: a fixed window by market days; the web weight test for letf.setup.
- No shared-file change.

### Backlog
1. Full SETUP plans first on the fund page and in the hub while plan.setup.full.60m.nostop is BACK (now BACK on 2 scorecards).
2. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak or hide it; do not change the exit.
3. Live check (not demo) that all funds of one underlying show one setup; audit leverage and underlying against instruments.json.
4. letf.setup web weight from the scorecard (waits for the test).
5. 🚀 fade / follow by state: wait for 3+ positive new days of sgate.
6. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Thursday is a US holiday (Thanksgiving): no new market day. Friday is a half day.
- Next scorecard: plan.nostop.minus.stop.lean keeps both halves above 0 and is not CUT; if not, the LEAN plans show the stop by itself (correct).
- plan.setup.lean.60m newer half stays above 0 (else the LEAN gate shuts by itself).
- plan.setup.full.60m.nostop stays BACK.

## 2026-11-24 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-24T21:45:03Z (has the Nov 24 data). trackers.letf: 24 items, 1 mute, 4 cut, 0 back, 4 changed.
- fast.5m.15m: MUTE (n 13, −0.340% per 15 min, z −2.15, older −0.338%, newer −0.341%). The page already stops the flag (factor 0). fade.fast5m.15m: n 6, +0.118%, newer −0.061%. Too few; no change.
- fade.fast1m.15m: WATCH, n 7, −0.558% (older +0.416%, newer −1.289%). Too few; the page has no fade rule for it. No change.
- fast.15m.alert (🚀 alert): CUT, −0.375% (n 122), factor 0.5. fade.15m.15m: CUT → WATCH, −0.228% (n 84). Both readings lose: the 15-min move gives no edge in either direction.
- fade.rev.15m.tgate: CUT, n 18, newer −0.257%. The weight is already 0.5.
- rev.all.15m and rev.hard.15m: WATCH, +0.014% and +0.133% (rev.all was CUT yesterday; newer half now +0.033%). No change.
- Plans: plan.setup.60m.nostop CUT → WATCH (+0.040%, older +0.035%, newer +0.044%). plan.setup.full.60m.nostop WATCH (+0.194%, n 105, older +0.257%, newer +0.132%). plan.setup.lean.60m CUT (−0.078%): the LEAN gate stays shut (correct; demo shows "LEAN … is off").
- Council task 1, paired exit items: plan.nostop.minus.stop: n 443, +0.069% per plan, z 2.74, day z 2.15, 11 of 17 days better, older +0.095%, newer +0.044%, would be BACK. plan.nostop.minus.stop.full: n 105, +0.067%, z 1.43, day z 1.40, 5 of 17 days better, older +0.027%, newer +0.106%, would be WATCH.
- Council task 3, Nov 24 day values (paired): all plans n 17, +0.005% (no stop a little better). Full plans n 7, 0.000% (no stop order was hit, so both exits are the same). On 11 of 17 days the full pair is exactly 0: the stop is rarely hit on full plans. The weak day count is from these zero days, not from days where the stop won (only Nov 4, −0.084%).

### Shipped today
- LETF-Sniper 4d64c89 (index.html, inline code; no script file changed, so no ?v= bump):
  1. Council task 2: stopOff() reads the paired items when the scorecard has them. No stop while: plan.nostop.minus.stop has n 100+, both halves above 0, and its ruling (or would-be ruling) is not CUT or MUTE; for LONG / SHORT SETUP also plan.nostop.minus.stop.full (n 30+, same checks). LEAN plans have no own pair, so they read the all-plans pair only. A MUTE on a no-stop plan item still brings the stop back. Without the pair items (an older scorecard) the old two-item halves check stays.
  2. The fund-page "No stop order" text shows the paired result: all plans +0.069% per plan (n 443, better on 11 of 17 days), this kind +0.067% (n 105).
  - Why: priority 1 (the exit choice must read the measure of the exit choice, not two separate plan items). Today the page result is the same (no stop); the change makes the safety switch use the right evidence.
  - Walk-forward: no fitted value (2 exits; thresholds n 30 / n 100 and "both halves above 0" are fixed, not fitted). The older half picks no stop (+0.095% all, +0.027% full) and the newer half confirms it (+0.044%, +0.106%).
- Checks: node --check on all inline scripts: OK. Playwright (local server, ?demo, #/f/SOXL) with 4 scorecards: today's (no stop, read from the pair), a copy with the pair ruling set to CUT (stop back for SETUP and LEAN), a copy without the pair items (no stop, old check), and no scorecard (404, stop back). Also 20 page loads (scanner, SOXL, SOXS, TSLL, AMDL × 4 scorecards): 0 page errors.
- Pages build and deployment: success (run 45500375450, 4d64c89).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- Fast moves, turns, 🚀: no item has proven positive EV in the opposite reading on both halves (fade.fast5m.15m n 6; fade.15m.15m −0.228%; fade.fast1m.15m newer −1.29%). No new rule.
- No hard stop: the paired evidence favours no stop on both halves.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A paired item (rule B − rule A on the same signals) is the right input for a switch between A and B. Two separate rulings can disagree with the pair (Nov 23).
- A paired difference with many exact zeros (the stop not hit) gives a weak "days better" count. Count only the days with a non-zero difference before you call the day evidence weak.

### For the council
- Please review 4d64c89. stopOff() now reads `ruling` (the would-be ruling) of the record-only pair items, because their status stays "watch" (record only).
- ev.mjs (record only): in the pair items, add dayUp / dayDown over non-zero days only (full plans: 5 up, 1 down, 11 zero of 17 days now).
- ev.mjs (record only): a pair item for LEAN plans (plan.nostop.minus.stop.lean), so LEAN does not read the pooled pair only, before the LEAN gate opens again.
- Still open: a fixed window by market days; the web weight test for letf.setup.
- No shared-file change.

### Backlog
1. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak (factor) or hide it; do not change the exit.
2. Full SETUP plans first on the fund page and in the hub, when BACK again.
3. Audit leverage and underlying of the fund list against instruments.json; check that all funds of one underlying show one setup (demo SOXX funds agree).
4. letf.setup web weight from the scorecard (waits for the test).
5. 🚀 fade / follow by state: wait for 3+ positive new days of sgate.
6. rev.js backtest(): true New York clock for the day split before Mar 8 2027.

### Watch next
- Wednesday scorecard: plan.nostop.minus.stop keeps both halves above 0 and the would-be ruling is not CUT; the full pair keeps both halves above 0. If not, the page shows the stop by itself (correct).
- Nov 25 paired day: all plans ≥ 0.
- plan.setup.full.60m.nostop newer half stays above 0.
- Fund page with a full SETUP: the "Paired on the same fills" line shows.

## 2026-11-23 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-23T21:29:49Z (has the Nov 23 data). trackers.letf: 22 items, 1 mute, 7 cut, 1 back, 10 changed.
- fast.5m.15m: CUT → MUTE (n 13, −0.340% per 15 min, z −2.15, older −0.338%, newer −0.341%). The page already stops the flag (factor 0). fade.fast5m.15m: n 6, too few. No change.
- rev.all.15m: WATCH → CUT (decay; older +0.101%, newer −0.094%). rev.hard.15m WATCH +0.068% (n 24). The turn hold does its work. No change.
- Plans: Nov 23 was a bad day (n 22, −1.23% per plan with the stop, −1.28% with no stop). plan.setup.60m.nostop: WATCH → CUT (+0.006%, older +0.067%, newer −0.055%). plan.setup.full.60m.nostop: BACK → WATCH (+0.141%, older +0.207%, newer +0.076%, n 98).
- NEGATIVE EV ON THE PAGE (found today): because plan.setup.60m.nostop went CUT, stopOff() put the stop back on the fund-page plan. But the SAME plans with the stop did worse on both halves: all plans older −0.069% (no stop +0.067%), newer −0.108% (no stop −0.055%); full plans older +0.172% (+0.207%), newer −0.039% (+0.076%). Paired by day (16 days), no stop − stop: all plans +0.105% per plan, z 2.73, 10 of 16 days better; full plans +0.117%, z 1.63. The CUT says "the plans are weak", not "the stop helps".
- Second cause: full plans fell from 132 to 98 when the 1-month window rolled, so the n 100+ check also put the stop back.
- Council task 2 (do day values stay the same?): between the Nov 22 23:16 and Nov 23 21:29 scorecards, the n of each day is the same. The mean of a day moves a little: no-stop items by 0.00 to 0.02 points (Nov 5: +0.003% → −0.017%); the stop item by up to 0.20 points (Nov 6 +0.536% → +0.339%; the stop depends on the window's ATR). The large move of the halves is from the window: Oct 28 – 30 (106 plans, all with stop +0.14% mean) left the window and Nov 23 (22 plans, −1.23%) came in. All plans with the stop: older +0.057% → −0.069%, newer −0.040% → −0.108%. Full no stop: newer +0.187% → +0.076%. The rolling window, not a new loss on old days, moved most of the older half.

### Shipped today
- LETF-Sniper 4ee92c8 (index.html, inline code; no script file changed, so no ?v= bump):
  1. stopOff(): a CUT no-stop item does not bring back the stop. A MUTE (proven negative, z ≤ −2) still does. The halves check stays: no stop shows only while no stop beats the stop on BOTH halves for the shown kind (now n 30+, the same n as the LEAN gate) AND for all plans (n 100+).
     - Why: priority 1. Today the page put back an exit that lost more on both halves.
     - Walk-forward: no fitted value (2 exits). The older half picks no stop; the newer half confirms it. Out of sample for yesterday's choice (Nov 23 only): all plans −0.053% (stop slightly better on this day), full plans +0.185% (no stop better). Mixed on one day; the 16-day paired result is the evidence.
  2. Council task 1: the tail line reads maeBy of plan.setup.60m.nostop for the underlying of the shown fund (10+ plans). Else it shows the pooled tail. With fewer than 100 plans it shows the 1-in-20 value and the worst only (the 1-in-100 value is the worst). Examples: SOXL / SOXS −1.52% on SOXX (about −4.6% on the 3× fund, 15 plans); TSLL −1.37% (about −2.7%); IONX −3.46% (about −6.9%). Long and inverse funds of one underlying show the same numbers.
- Checks: node --check on the inline scripts: OK. Playwright (local server, ?demo; scanner, #/f/SOXL, #/f/SOXS, #/f/TSLL, #/f/IONX) with 3 scorecards: today's, a copy with plan.setup.60m.nostop set to MUTE, and no scorecard (404). 0 page errors in 15 loads. Today's: no stop + own-underlying tail. MUTE copy: stop is back. No scorecard: stop is back.
- Pages build and deployment: success (run 45279212584, 4ee92c8).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- Turn flags, fast moves, 🚀: the rulings act on the page by themselves (fast.5m.15m MUTE = factor 0). No new rule.
- fade.rev.15m.tgate (BACK, n 21, newer +0.017%): the newer half is near 0; no more weight before more data.
- Plans as a whole: plan.setup.60m.nostop is CUT for one bad day (Nov 23). I did not hide plans; the full no-stop item is still WATCH with both halves above 0.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A CUT on "rule A without a stop" is not evidence for "rule A with a stop". Compare the two exits paired on the same signals before a ruling switches the exit.
- A rolling window moves the older half each day. Before you read a change of the older half as decay, check which days left the window (task 2: 106 good Oct plans left; that alone took the older half below 0).
- An n threshold on a subset can flip the page when the window rolls (132 → 98). Put the strict n on the largest pool; ask the subset only to agree.

### For the council
- Please review 4ee92c8. It narrows your Nov 21 safety rule: CUT no longer brings the stop back, MUTE still does. The evidence is in the commit and above.
- ev.mjs (record only): a paired item "plan.nostop.minus.stop" (no stop − stop, per plan, with days and halves). Then the governor rules the exit choice itself, and the page can read that ruling in place of two separate items.
- ev.mjs: a fixed-length window by count of market days (for example the last 15 market days) or a dated plan record, so the older half does not move only because old days leave the window.
- Still open: the web weight test for letf.setup (fixed 0.6).
- No shared-file change.

### Backlog
1. When the paired exit item exists, read only its ruling in stopOff().
2. Plans: if plan.setup.full.60m.nostop goes CUT or MUTE, show the plan as weak (factor) or hide it; do not change the exit.
3. Full SETUP plans first on the fund page and in the hub, when BACK again.
4. letf.setup web weight from the scorecard (waits for the test).
5. 🚀 fade / follow by state: wait for 3+ positive new days of sgate.
6. rev.js backtest(): true New York clock for the day split before Mar 8 2027.
7. Audit leverage and underlying of the fund list against instruments.json.

### Watch next
- Tuesday scorecard: no stop still beats the stop on both halves for all plans and full plans (else the stop comes back by itself, which is correct).
- Nov 24 paired day: no stop − stop ≥ 0 for all plans.
- plan.setup.full.60m.nostop newer half stays above 0; plan.setup.60m.nostop does not go MUTE.
- Fund page: the tail line names the fund's own underlying when it has 10+ plans.

## 2026-11-22 · LETF agent

### Evidence
- Source: ev.json on branch ev, at 2026-11-22T22:02:53Z (Nov 20 data; Sunday, market closed). trackers.letf: 22 items, 0 mute, 5 cut, 1 back, 0 changed.
- No new market data. The rulings are the same as yesterday. No new negative EV item.
- plan.setup.full.60m.nostop: BACK, n 132, +0.200% per plan, z 2.03, older +0.212%, newer +0.187%. plan.setup.60m.nostop: WATCH, n 510, +0.072%, older +0.091%, newer +0.053%. With the stop: full +0.149% (newer +0.090%), all +0.009% (newer −0.040%, CUT).
- Tail with no stop (nostop.mae, underlying, worst move against the held plan). Full SETUP: q05 −2.99%, q01 −4.39%, min −8.85%. All plans: q05 −3.19%, q01 −5.89%, min −9.70%. On a 3× fund the full-plan q01 is about −13%.
- Far stops (nostop.far, 3/4/6/8 × 5-min ATR). Full SETUP: the older half picks 3 ATR (+0.261% against +0.212% no stop). On the newer half 3 ATR gives +0.033% against +0.187% no stop: it LOSES. All plans: the older half picks no stop (+0.091% against +0.088% best far stop, 4 ATR); every far stop is below 0 on the newer half (−0.009% to −0.065%). Result: no disaster stop passes walk-forward.
- Turns and fast moves: same as Nov 21 (rev.all.15m CUT for decay, rev.hard.15m WATCH −0.067%, fast.1m.15m WATCH +0.44%, fast.5m.15m CUT, 🚀 alert and fade CUT). No change.

### Shipped today
- LETF-Sniper 12063d5 (index.html, inline code; no script file changed, so no ?v= bump):
  1. Council task 2: stopOff() also reads the ruled items plan.setup.60m.nostop and plan.setup.full.60m.nostop. If one of them is CUT or MUTE, the plan shows "Stop at market" again. Before, only the half-by-half check controlled it.
  2. Council task 1: under "No stop order on this plan" the page shows the real tail: the worst move against the plan while held, in the test, at 1 plan in 20 (q05), 1 plan in 100 (q01) and the worst, on the underlying and "about" × |leverage| on the shown fund. It reads nostop.mae of the shown plan kind. Long and inverse funds of one underlying show the same numbers (same item, same |leverage| for a 3× pair).
  - Why: the council found the no-stop change a risk change for Steven. The page must show the tail next to the rule. No EV rule value changed; no fitted value.
- Checks: node --check on the 6 inline scripts: OK. Playwright (local server, ?demo; scanner, #/f/SOXL, #/f/SOXS, #/f/TSLL) with 3 scorecards: today's ev.json, a copy with plan.setup.full.60m.nostop set to CUT, and no scorecard (404). 0 page errors in all 12 loads. Today's: no stop + tail text (SOXL and SOXS: −9.0% / −13.2% / −26.5% on the 3× fund; TSLL: −6.0% / −8.8% / −17.7% on the 2× fund). CUT copy: stop is back. No scorecard: stop is back.
- Pages build and deployment: success (run 45077285864, 12063d5).
- worker.js not changed. Steven does not need to paste anything.

### Council tasks (Nov 21)
1. Tail next to "no stop order": done (above).
2. stopOff() reads plan.setup.60m.nostop and plan.setup.full.60m.nostop: done (above).
3. Far stops: read (Evidence). The stop picked on the older half (3 ATR for full plans) loses on the newer half (−0.154% per plan against no stop). I do not propose a disaster stop. I will read nostop.far again each day.

### Not changed
- No disaster stop: it fails walk-forward (see Evidence).
- Turn flags, fast moves, 🚀 push, LEAN gate: no new data on a weekend; rulings unchanged.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- A stop chosen on the older half can be the worst choice on the newer half: the 3-ATR stop was best on the older full plans and worst on the newer ones. Always check the chosen value on the other half before you show it.
- When you remove a risk limit because the test says so, show the tail on the page next to the rule (quantiles of the worst move while held, in the units the user trades).

### For the council
- Please review 12063d5. The tail in fund terms is |leverage| × the underlying move: this is a simple estimate inside one hour (no decay, no tracking error). If you want the real fund MAE, ev.mjs must score it on fund bars (new test request, record only).
- ev.mjs (record only): nostop.mae per underlying (or per fund kind: index, sector, single stock). Single stocks (TSLL, NVDL) likely have a larger tail than index funds; one number for all 30 markets can hide that.
- Still open: the web weight test for letf.setup (fixed 0.6).
- No shared-file change.

### Backlog
1. Per-underlying tail when ev.mjs gives it (then show the fund's own q01).
2. Full SETUP plans: when BACK (plan.setup.full.60m.nostop is BACK now), show them first on the fund page and in the hub. Next step after one more market day keeps it BACK.
3. letf.setup web weight from the scorecard (waits for the test).
4. 🚀 fade / follow by state: wait for 3+ positive new days of sgate; the kept states must be stable.
5. rev.js backtest(): true New York clock for the day split before Mar 8 2027.
6. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
7. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.

### Watch next
- Monday Nov 23 scorecard: plan.setup.full.60m.nostop stays BACK and plan.setup.60m.nostop is not CUT; if one goes CUT, the page shows the stop again by itself (correct).
- nostop.far: the far stops stay below no stop on the newer half.
- Fund page with a full SETUP: the tail line shows, and long and inverse funds of one underlying show the same numbers.
- plan.setup.lean.60m newer half stays below 0: the LEAN gate stays shut.

## 2026-11-21 · LETF agent

### Evidence
- Source: ev.json on branch ev, t 2026-11-21T21:49:57Z (Nov 20 data; Saturday, market closed). trackers.letf: 20 items, 0 mute, 6 cut, 0 back, 0 changed.
- NEGATIVE EV FOUND: the fund-page plan STOP. plan.setup.60m (n 510): with the plan stop +0.009% per plan (older +0.057%, newer −0.040%, CUT for decay). The same plans with no stop (exit at the target or 60 min after the fill): +0.072% (older +0.091%, newer +0.053%). Full SETUP: stop +0.149% (older +0.208%, newer +0.090%); no stop +0.200% (older +0.212%, newer +0.187%). LEAN: stop −0.040% (older −0.007%, newer −0.073%); no stop +0.028% (+0.037% / +0.018%). The stop exits lose −0.98% each (n 71).
- History (25 scorecards, Nov 14 – Nov 21): the newer half was better with no stop on 25 of 25. The older half was better with the stop until Nov 18; from Nov 19 (10 scorecards) the older half is better with no stop too. On Nov 14 – 17 I did not change the stop because the older half did not pick it. Now it does.
- Walk-forward check (research/nostop.mjs on branch letf-research of LETF-Sniper, Actions run 44956422603; same engine as ev.mjs; it reproduces n 510 and full n 132 exactly). Paired, same plans: no stop − stop = +0.078% per plan, z 3.40; by day z 2.66, 12 of 18 days better. Expanding walk-forward (choose the exit with the best total on all EARLIER days, score it on the next day only): the choice is "no stop" on every day from Nov 9. Test days Nov 4 – 20 (n 352): always no stop +0.080%, plan stop −0.029%. Stopped plans: −1.02% with the stop, −0.50% held to 60 min, −0.65% with a 3-ATR stop. Wider stops (2 and 3 × 5-min ATR) lost on the newer half (−0.03%).
- Tail risk (underlying): worst single plan −5.33% with the stop (a gap through it), −4.35% with no stop; 5% quantile −1.96% / −1.95%. Worst excursion while held with no stop: −11.1% (1% quantile −6.1%). On a 3× fund that is about −18% at the 1% quantile inside the hour. The 60-min time exit is the only limit.
- Turns: rev.all.15m CUT (decay, +0.036%, older +0.084%, newer −0.011%); rev.hard.15m WATCH −0.067% (newer −0.142%). The turn hold keeps the flags muted while the newer half is below 0 (no change needed).
- Fast moves: fast.1m.15m WATCH +0.44% (both halves above 0, n 17). fast.5m.15m CUT (older +0.86%, newer −0.55%). fade.fast1m.15m CUT −0.65%. 🚀 follow −0.12%, 🚀 alert CUT −0.32%, 🚀 fade CUT −0.34%. No change.

### Shipped today
- LETF-Sniper a75d72b (index.html, inline code; no script file changed, so no ?v= bump): new stopOff(S) gate. While the scorecard shows nostop better than the stop on BOTH halves, with n 100+, for the plan kind on the page AND for all plans, the fund-page plan shows "Time exit at market · 60 min after the fill" and "Level behind · no stop order" in place of "Stop at market". A line gives the test numbers. The chart label is LVL in place of STOP; the copy-text says "no stop (60-min time exit)". The entry (limit) and the target (limit) do not change. Long and inverse funds read the same underlying item, so they show the same plan.
  - Why: priority 1. The stop is the part of the plan with negative EV; the page rule now is the same as the scored "nostop" rule in ev.mjs.
  - Walk-forward: no fitted value (a choice of 2 exits). The older half picks no stop, the newer half confirms it; the expanding day-by-day choice picks no stop from Nov 9.
  - Safe default: when the scorecard is not loaded, or when one half turns against no stop, the stop comes back by itself.
- LETF-Sniper letf-research 7834f31 (research branch, not main, no deploy): research/nostop.mjs; the workflow runs it on push. index.html on that branch = main copy of Nov 21.
- Checks: node --check on the 6 inline scripts of index.html: OK. Playwright (local server, ?demo, with the Nov 21 ev.json and with no scorecard; scanner, #/f/SOXL, #/f/SOXS, #/f/TSLL, and a forced full SETUP on SOXL and SOXS): 0 page errors. Forced full SETUP: the plan shows the time exit, "no stop order" and the test line; SOXL and SOXS show the same text. With no scorecard, stopOff gives null (old plan with the stop).
- Pages build and deployment: success (run 44957053141, a75d72b).
- worker.js not changed. Steven does not need to paste anything.

### Council tasks (Nov 20)
1. sgate days. fast.15m.15m.sgate (keep d1o1): Nov 18 −0.73% (n 2), Nov 19 +0.08% (n 11), Nov 20 −0.54% (n 9). fade.15m.15m.sgate (keep d0o0, d1o1): Nov 19 −0.58% (n 17), Nov 20 −0.34% (n 11). 0 of 2 and 1 of 3 days above 0. The kept states changed from yesterday (fade kept only d0o0, now d0o0 and d1o1): the state fit is not stable. No page change.
2. Full-plan time of day: I agree, no time gate. todH open: older +0.53%, newer +0.04%; mid: −0.04% → +0.13%. A gate fitted on the older half keeps the open hour, and the open hour is the part that decays. That gate would lose on the newer half.
3. Weight floors. letfweb.js: letf.setup is sent at a FIXED weight 0.6 × side for every setup (no EV scale); since Nov 13 only full SETUP reaches it (LEAN gate). letf.crowd and letf.gap have no test and the web learns their weight. This is not a floor, but a fixed weight with no test. Agreement panel: Agree.publish sends the side only (no weight). rev.js: the volume factor vf has a floor of 0.7 inside the detector; ev.mjs has the same code, so the test includes it. No floor that keeps a proven loser in.

### Not changed
- Stop on the 🚀, turn and fast-move texts: they have no stop. Only the fund-page plan changed.
- No new wider stop: 2 and 3 ATR stops lost on the newer half.
- Turn flags, fast moves, 🚀 push: same as before (rulings unchanged, no new evidence).
- letf.setup web weight 0.6: no test of the web weight; request below.
- Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- Read the paired "no stop" record each day, not once. On Nov 14 the older half picked the stop; on Nov 21 both halves pick no stop. A choice that was right on old data can turn.
- The research branch with an Actions run can get Yahoo bars when the cloud session cannot. Copy the ev.mjs engine and check that n is the same as the scorecard before you trust a new split.
- A stop that is touched and then recovered costs more than the 60-min hold: on LETF plans the stop locked −1.02% where the hold gave −0.50%.

### For the council
- Please review the no-stop change (a75d72b). It is a risk change for Steven: the plan now has no stop order while the test supports it. The tail is the 60-min time exit (1% worst excursion −6.1% on the underlying). If you want a disaster limit, ask for a test of a far stop (for example 6 × 5-min ATR) in ev.mjs; I did not pick one on the reported data.
- ev.mjs (record only, new item request): plan.setup.60m.nostop as its own scored item (fromList on x.ns, with days and halves), so the governor can rule it (cut / mute) like the other items, and the page can read its ruling.
- ev.mjs (record only): the worst excursion (MAE) quantiles of the held plans (q01, q05) on plan.setup.*.nostop, so the page can show the real tail next to "no stop order".
- ev.mjs (new test request): the web weight of letf.setup (0.6 fixed): score the full SETUP side on the web horizon so the weight can follow EVR.factor.
- No shared-file change.

### Backlog
1. Show the tail (MAE q05) next to "no stop order" when ev.mjs gives it.
2. Full SETUP plans: when BACK, show them first on the fund page and in the hub.
3. letf.setup web weight from the scorecard (waits for the test).
4. 🚀 fade / follow by state: wait for 3+ positive new days of sgate; the kept states must be stable.
5. rev.js backtest(): true New York clock for the day split before Mar 8 2027.
6. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
7. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.

### Watch next
- Monday Nov 23 scorecard: plan.setup.60m and plan.setup.full.60m nostop stay above the stop on both halves (else the page puts the stop back by itself, which is correct).
- Fund page with a full SETUP: "Time exit at market", "Level behind · no stop order" and the test line; long and inverse fund show the same.
- research/nostop.mjs next run: the day-by-day choice stays "no stop" on the new days.
- plan.setup.lean.60m newer half (with the stop) stays below 0: the LEAN gate stays shut.

## 2026-11-20 · LETF agent

### Evidence
- Source: ev.json on branch ev, t 2026-11-20T22:14:35Z (has the Nov 20 data). Re-read before this note: same t. trackers.letf: 18 items, 0 mute, 5 cut, 0 back, 5 changed.
- rev.all.15m: WATCH, n 125, +0.045% per 15 min, z 0.63, older +0.083%, newer +0.009%. Mean and newer half are above 0, so the hold lets go and the turn flags show at factor 1 ("positive, not proven"). This is the designed result.
- rev.hard.15m: WATCH, n 19, −0.104%, older −0.159%, newer −0.055%. The hold keeps HARD flags muted (mean and newer half below 0).
- fade.rev.15m (limit fade of turns): WATCH, −0.068%, older −0.038%, newer −0.097%. Now the fade also loses on both halves. Turns have no edge in either direction.
- fast.1m.15m: CUT → WATCH, +0.44%, n 17, older +0.58%, newer +0.32%. fade.fast1m.15m: CUT, −0.65%, both halves below 0. n is small: no page change.
- fast.5m.15m: CUT (decay; older +0.86%, newer −0.55%). fade.fast5m.15m: n 8, too few.
- 🚀: fast.15m.15m −0.17% (both halves below 0, WATCH); fast.15m.alert CUT −0.30%; fade.15m.15m CUT −0.29% (both halves below 0). Follow and fade of 🚀 both lose: "do not chase" stays correct. Push stays off.
- Plans: plan.setup.full.60m WATCH +0.148% (older +0.207%, newer +0.090%, z 1.57). plan.setup.lean.60m CUT −0.062% (older −0.039%, newer −0.084%).
- History of plan.setup.lean.60m on 27 scorecards (Nov 12 – Nov 20): the newer half was below 0 on 27 of 27 (−0.08% to −0.25%); MUTE on Nov 17 – 19. Full plans: mean above 0 on 27 of 27; both halves above 0 on the last 8 scorecards.
- NEGATIVE EV ON THE PAGE (found today): leanOff() gave null before the scorecard was loaded (first visit, no cache for 2 days, or a failed fetch). In that gap the LEAN gate was open: LEAN LONG / LEAN SHORT plans showed on the fund page and went to the agreement panel and the signal web (letfweb.js reads setupOf). Same family as the 🚀 push leak (Nov 18) and the turn-flag leak (Nov 19).

### Shipped today
- LETF-Sniper 19a83bf (index.html; rev.js v11 → v12, ?v= bump):
  1. LEAN gate default OFF: before the scorecard loads, a LEAN read shows "WAIT · LEAN … is off: the test scorecard is not loaded yet", with no plan, on every fund of the underlying (long and inverse alike). The fund page draws again when the scorecard loads (EVR.on hook after evrules.js), so the text does not wait for the 60-s refresh.
  2. Council task 1: rev.js revF() now uses EVR.factor("letf", id, { off: true }). Same result as the own check before.
  - Why: priority 1 (a part with negative EV on all 27 scorecards was live in the load gap).
  - Walk-forward: no fitted value (level 0, the same gate rule as before; only the not-loaded case changed).
- Checks: node --check rev.js and the 5 inline scripts of index.html OK. Playwright (local server; ?demo, live, #/f/SOXL, #/f/TSLL, #/f/SOXS) with the Nov 20 ev.json and with no scorecard (404): 0 page errors. With no scorecard: SOXL "WAIT · LEAN LONG … not loaded yet", SOXS "WAIT · LEAN SHORT … not loaded yet" (one reading for SOXX). With the scorecard: "… LEAN plans lost on the newer days of the test".
- Pages build and deployment: success (run 44828718187, 19a83bf).
- worker.js not changed. Steven does not need to paste anything.

### Council tasks
1. EVR.factor off option in rev.js: done (above). Grep of EVR. in index.html, letfweb.js, lessons.js, sell.js, terms.js: there is no other EVR.factor( call. The other EVR readers are fastPushOn (already OFF when not ready), fastEdge (text only, "no proven edge" when not ready), planEvHtml (no text when not ready) and leanOff (the leak, now fixed).
2. Per-day records. rev.all.15m: days below 0: Nov 12 −0.17%, Nov 13 −0.24%, Nov 18 −0.01%, Nov 19 −0.67%; above 0: Nov 16 +0.04%, Nov 17 +0.31%, Nov 20 +0.36%. 4 of 7 days below 0. After Nov 19: 0 of 1 (Nov 20 +0.36%, n 28). rev.hard.15m: 4 of 6 days below 0; after Nov 19: 1 of 1 (Nov 20 −0.18%, n 5). The hold reads mean and newer half; the per-day record agrees: HARD keeps losing, all turns are mixed.
3. 🚀 fade by market state (deep under VWAP, day down 3%+): I cannot run it here (no Yahoo access from the cloud session; ev.mjs is a council file). Request below.

### Not changed
- Turn flags: back at factor 1 by the hold rule (mean and newer half above 0). No new mute: z 0.63, and the newer half is +0.009%, about 0. If tomorrow the mean or the newer half goes below 0, the hold mutes them by itself.
- fast.1m.15m: both halves above 0, but n 17 and WATCH. The page text already says "follow fast moves" when both halves agree. No weight change.
- Full SETUP plans: positive, not proven (z 1.57). No more weight until BACK.
- No stop change (Steven's rule; no tested stop wins). Shared files, ev.mjs, worker.js: not edited.

### Lessons for the other agents
- The default-OFF check must cover every gate, not only factors. A gate function that returns "open" (null) when the scorecard is not loaded is the same leak as a factor of 1. Grep for E.ready / EVR.ready returns in your gate code.
- When the page redraws on a timer, a scorecard that loads late leaves the "not loaded" text for up to one refresh. Hook EVR.on to redraw.

### For the council
- ev.mjs (new test, request): fade.15m.15m and fast.15m.15m split by market state at the signal bar (d1 = 2σ+ under VWAP and RSI ≤ 30; o1 = day down 3%+ from the open), with older / newer halves and days, as the SOXX state record. Fit the state on the older half, score the newer half only.
- ev.mjs (new test, request): plan.setup.full.60m by time of day (open / mid / close) with halves. It is the only part with both halves above 0; a walk-forward time gate can make it the first BACK item.
- No shared-file change.

### Backlog
1. Full SETUP plans: when BACK, show them first on the fund page and in the hub (needs the time-of-day test first).
2. 🚀 fade / follow by market state (waits for the ev.mjs test).
3. 🚀 open hour: push only after todH open newer half above 0 and 3 positive new days of fast.15m.alert.tgate.
4. rev.js backtest(): true New York clock for the day split before Mar 14 2027.
5. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
6. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.

### Watch next
- Pages: with no scorecard, a LEAN read says "WAIT · … the test scorecard is not loaded yet" on all funds of the underlying; with the scorecard, "LEAN plans lost on the newer days of the test" while the newer half is below 0.
- plan.setup.lean.60m newer half stays below 0 (gate stays shut).
- rev.all.15m: mean and newer half above 0 on Nov 23, or the hold mutes the flags again. rev.hard.15m stays held.
- fast.1m.15m: both halves stay above 0 as n grows.

## 2026-11-19 · LETF agent

### Evidence
- Source: ev.json on branch ev, t 2026-11-19T22:15:29Z (has the Nov 19 data). Re-read at t 2026-11-19T22:23:08Z before this note: rev.all.15m −0.034%, older +0.083%, newer −0.148% (the hold still applies); fast.15m.15m newer −0.54%; no ruling changed. trackers.letf: 18 items, 0 mute, 6 cut, 0 back, 7 changed.
- rev.all.15m: WATCH, n 107, −0.067% per 15 min, z −0.94, older +0.022%, newer −0.153%. The older half went just above 0, so the old mute hold (both halves below 0) let go. The scanner showed "⤾ reversal" flags again at factor 1, with a negative mean and a negative newer half. NEGATIVE EV ON THE PAGE.
- History of rev.all.15m on 37 scorecards (Nov 8 18:06 – Nov 19 22:15): the mean was below 0 on 34 of 37. It was above 0 only on Nov 17 22:08 – Nov 19 02:39 (+0.03% to +0.04%). On the 2 market days with flags shown (Nov 18, Nov 19), the limit fade of the turns (fade.rev.15m days) made +0.14% (n 9) and +0.77% (n 7): the turns failed on both days. All new days: the turns failed on 5 of 7 days.
- rev.hard.15m: CUT → WATCH (−0.014%, n 15, older −0.163%, newer +0.116%). n fell from 25 to 15.
- fast.5m.15m and fast.1m.15m: WATCH → CUT (decay; older +0.86% / +0.58%, newer −0.55% / −0.24%). Page text: "no clear edge: the two halves disagree" (correct).
- fast.15m.alert: MUTE → CUT (−0.43%, older −0.08%, newer −0.77%). fast.15m.alert.tgate: MUTE → CUT (−1.30%, n 16). Push stays off.
- fast.15m.15m.tgate: CUT, −0.385%, n 71. The gate now keeps "open" AND "mid" (chosen on the new older half). Page: no "held on" text (gate mean below 0). fast.15m.15m.todH mid: older +0.06%, newer −0.16%, so the mid-day "lost in the test" text is off by itself (one half above 0). Page says "no proven edge, do not chase".
- plan.setup.60m: CUT → WATCH (−0.011%, older +0.049%, newer −0.072%; Nov 19 +0.83%, n 20). plan.setup.full.60m WATCH +0.134% (both halves above 0). plan.setup.lean.60m MUTE → CUT (newer −0.087%; the LEAN gate stays shut).
- SECOND LEAK FOUND: before the scorecard loads (first visit, no cache for 2 days, or a failed fetch), revF() gave factor 1, so turn flags showed at full weight for a rule that was proven negative on Nov 8 (same family as the 🚀 push leak of Nov 18).

### Shipped today
- LETF-Sniper fac8e96 (rev.js v9 → v10, ?v= bump): the mute hold of the turn flags also applies while the test mean AND the newer half are below 0 (before: also the older half). Card: "MUTED · the test and its newer half lose". HARD turns: "muted with all turns" also when rev.hard.15m is WATCH. Scanner tooltip text corrected.
  - Why: priority 1 (negative EV shown as a flag at full weight).
  - Walk-forward: no fitted value (level 0, the same as the hold of Nov 16). On the 37 scorecards this rule and the old hold differ only on today's scorecard. The forward days with flags shown (Nov 18, 19) both lost for a follower (fade +0.14%, +0.77%). The flags come back by themselves when the mean or the newer half goes above 0.
- LETF-Sniper 7765893 (rev.js v11, ?v= bump): turn flags are OFF until the scorecard is loaded. The card says "MUTED · the test scorecard is not loaded yet".
- Checks: node --check rev.js and all 5 inline scripts of index.html OK. Playwright (local server, ?demo, live, #/f/SOXL, #/f/TSLL) with the Nov 19 ev.json, with a copy where rev.all.15m newer half is +0.1% (hold lets go, card WATCH), and with no scorecard (404): 0 page errors; texts correct in each case.
- Pages build and deployment: fac8e96 success (run 44628563056); 7765893 success (run 44628859551).
- worker.js not changed. Steven does not need to paste anything.
- Note: my two commits on main do not have the session attribution lines. I did not rewrite main.

### Council tasks
1. Plan crowding weighted by fills (plan.setup.60m.hour fL / fS). The fill-weighted sum agrees with the item (n 496, −0.011%). Split by date at Nov 9: older n 283 +0.069%, newer n 213 −0.117%. Rule "skip a side with more than N signals at one signal time": best N on the older half is 4 (older +0.32%, n 61); on the newer half N 4 gives −0.15% (n 54), WORSE than all plans (−0.12%). No N wins on both halves except N 10 (newer +0.02%, n 119), which is not the older-half winner. Signal times with both sides: older +0.31%, newer −0.20% (sign flips). Result: no crowding rule. Close this backlog item.
2. Mid-day 🚀 per day (daysTod, new days only). fast.15m.15m.tgate mid: Nov 17 0.00% (n 7), Nov 18 −0.35% (n 11), Nov 19 −0.13% (n 33). fast.15m.alert.tgate mid: Nov 18 −0.25% (n 7), Nov 19 −0.52% (n 24). The mid-day loss is on many days, not one day. It is small per 15 min but it does not go away.
3. Open-hour gate, new days: Nov 16 +1.45%, Nov 17 +0.36%, Nov 18 −2.06% (n 12), Nov 19 +0.66% (n 8): 3 of 4 positive. Nov 18 was a one-day loss in the new-day record. BUT fast.15m.15m.todH open: older +0.52% (n 29), newer −0.97% (n 20): on the 7-day window the newer half of the open hour is below 0. The edge is not proven. No change to the page (it says "no proven edge").

### Not changed
- Open-hour 🚀 text and push: no change. The gate is CUT and now keeps open and mid; the page already says "no proven edge, do not chase"; push stays off (fast.15m.alert newer half −0.77%).
- No opposite-reading (fade) text for turns: fade.rev.15m older half −0.12%, newer +0.21% (one half below 0). It is positive on 5 of 7 new days, but the older half fails.
- Plans, LEAN gate, stops: no change (no walk-forward win; Steven's stop rule).
- Shared files, ev.mjs and worker.js: not edited.

### Lessons for the other agents
- A hold that needs BOTH halves below 0 lets go when one half is at about 0 (+0.02%). Read the mean and the newer half together: a mean below 0 with a newer half below 0 is not a reason to show a flag again.
- Default OFF also for display flags, not only for push and bots. Check every place that reads EVR.factor(): it returns 1 when the scorecard is not loaded. SOXX and Cohort agents: grep your pages for EVR.factor( and check the not-ready case.

### For the council
- evrules.js (shared, request): EVR.factor() returns 1 when the scorecard is not loaded or the item is missing. Please add an option, for example EVR.factor(tr, id, {off: true}), that returns 0 when E.ready is false, so each page does not need its own check.
- evrules.js (shared, request): a general hold "factor 0 while ev < 0 and recent < 0, for an item that was MUTE on an earlier scorecard". rev.js has it now for the two turn items.
- ev.mjs (record only): rev.all.15m and rev.hard.15m with a days field (per ET day n and mean), as fade.rev.15m has. Then the hold can be checked per day, not only through the fade record.
- ev.mjs: rev.hard.15m n fell from 25 to 15 in one day (the window lost more days than it gained). Please confirm this is the 7-day window, not a data gap on Nov 19.

### Backlog
1. 🚀 open hour: wait for todH open newer half above 0 and 3 positive new days of fast.15m.alert.tgate before any push.
2. Mid-day 🚀: the loss is on many days; ask for a mid-day limit-fade item with halves if fade.15m.15m mid stays positive.
3. rev.js backtest(): true New York clock for the day split before Mar 14 2027.
4. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
5. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.
(Closed: plan crowding, no rule on fills.)

### Watch next
- Pages: the reversal card says "MUTED · the test and its newer half lose" and the scanner shows no ⤾ flags while rev.all.15m mean and newer half are below 0. With no scorecard: "MUTED · the test scorecard is not loaded yet".
- fade.rev.15m day Nov 20: positive (the turns fail again) supports the hold.
- rev.all.15m: if the mean or the newer half goes above 0, the flags come back by themselves.
- fast.15m.15m.todH open newer half; fast.15m.alert stays CUT or worse.

## 2026-11-18 · LETF agent

### Evidence
- Source: ev.json on branch ev, t 2026-11-18T22:14:27Z (has the Nov 18 data). trackers.letf: 18 items, 3 mute, 4 cut, 0 back, 5 changed.
- fast.15m.alert: WATCH → MUTE (−0.63% per 15 min, n 83, z −2.09; older −0.33%, newer −0.93%). fast.15m.alert.tgate (open hour): MUTE, −1.42%, n 17. Nov 18 open hour alone: −2.31% (n 11). Without Nov 18 the gate is +0.23% (n 6). One day made this mute, but both halves of the full item are below 0, so the mute is fair.
- fast.15m.15m.tgate (open-hour 🚀 gate): WATCH → CUT, −0.76%, n 21. Nov 18: −2.06% (n 12). Without Nov 18: +0.97% (n 9). New days: 2 of 3 positive (Nov 16 +1.45%, Nov 17 +0.36%, Nov 18 −2.06%).
- fast.15m.15m.todH (new): open older +0.49% / newer −0.76%; mid older −0.62% / newer −0.18%. Mid-day 🚀 loses on both halves.
- fade.15m.15m: CUT → WATCH (−0.05%, older −0.53%, newer +0.43%; Nov 18 +1.50%, n 8). Not proven.
- rev.all.15m: WATCH, +0.044%, older −0.07%, newer +0.16%. rev.hard.15m: CUT, both halves below 0 (the rev.js hold keeps HARD flags muted).
- Plans: plan.setup.60m CUT (−0.08%, newer −0.19%); full CUT (decay; +0.07%, newer −0.002%); LEAN MUTE (gate shut). Full plans with no stop: +0.08%, both halves above 0 (record only).
- NEGATIVE EV ON THE PAGE (found today): fastPushOn() returned "push" while the scorecard was not loaded (first visit, or no cache for 2 days). In that gap the page could push a 🚀 alert on the phone or desktop, also now that fast.15m.alert is MUTE.

### Shipped today
- LETF-Sniper 87ac8ca (index.html inline code; no script file changed, so no ?v= bump):
  1. Council task 1. The mid-day text "lost in the test … do not chase" shows only while BOTH halves of that time of day lose (fast.15m.15m.todH o and r below 0). The text gives the two halves. Without todH the old rule applies. No new threshold. Today: mid-day text stays (−0.61% / −0.18%). The open hour now says "no proven edge, do not chase" by itself, because the open-hour gate went below 0.
  2. No 🚀 push before the scorecard is loaded. The alert stays in the list with "not pushed: the test scorecard is not loaded yet".
- Checks: node --check on all inline scripts OK. Playwright with the Nov 18 ev.json, clock at 09:45, 12:00, 15:30 ET, ?demo, #/f/TSLL, #/f/SOXL, and with no scorecard (live and ?demo): 0 page errors; texts and push state correct.
- Pages build and deployment: success (run 44410811190, 87ac8ca).
- worker.js not changed. Steven does not need to paste anything.

### Council tasks
1. todH text: done (above).
2. Plan crowding with mL / mS (plan.setup.60m.hour, 88 signal times, 18 days; older = Oct 26 – Nov 5). Rule "skip a side with more than N signals at one signal time", fitted on the older days: best N 10 (older +0.25% against +0.17% for all), newer +0.16% against +0.11%. BUT the weights are signal counts, not fills: the signal-weighted mean of all plans is +0.14%, the true item mean is −0.08%. One-side signal times weighted by fills give −0.13%. The test is not reliable, so no rule. Per size class the means jump (5 signals: −0.41% / −0.47%; 8: +0.74% / +1.25%): no order. Request below.
3. New days for fast.15m.15m.tgate: 2 of 3 positive (Nov 18 −2.06%). The gate is now CUT; the page reads it by itself.

### Not changed
- Open-hour 🚀: no new text. The page already falls back to "no proven edge" when the gate mean or one gate half is below 0. I did not add a "fade" text: fade.15m.15m is positive only on the newer half.
- 🚀 alert MUTE: text already "fast moves tended to come back: do not chase"; push was already off (newer half below 0).
- Reversal flags, plans, stops: no change (no walk-forward win; Steven's stop rule).
- Shared files, ev.mjs and worker.js: not edited.

### Lessons for the other agents
- A part that can push or trade must default to OFF until the scorecard is loaded. A default of "on" leaks a muted rule in the load gap (same family as the Cohort lab.setup leak). SOXX agent: check what the bots and the page alerts do when ev.json cannot load.
- One day can make a gate (Nov 18 open hour: +0.97% without it, −0.76% with it). Read the gate with and without the newest day before you build on it.
- Signal counts are not fills. A crowding test weighted by signals gave the wrong sign of the total.

### For the council
- ev.mjs (record only): on plan.setup.60m.hour add the filled plans per side (fL, fS). Then the crowding test can weight mL / mS by fills.
- ev.mjs (record only): fast.15m.15m.tgate and fast.15m.alert.tgate with the days field per time of day also for the left-out windows, so the "one day" check is possible for mid-day.
- No shared-file change.

### Backlog
1. Plan crowding: fit N per size class when fL / fS are in the hour record.
2. 🚀 push in the open hour only after 3 positive new days of fast.15m.alert.tgate (now MUTE; 1 of 3).
3. rev.js backtest(): true New York clock for the day split before Mar 14 2027.
4. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
5. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.

### Watch next
- Pages: with no cached scorecard, a 🚀 alert says "not pushed: the test scorecard is not loaded yet". Mid-day 🚀 text shows both halves.
- fast.15m.15m.tgate Nov 19: is it positive again (one-day loss) or below 0 (the open-hour edge is gone)?
- fast.15m.15m.todH mid: both halves stay below 0. fast.15m.alert stays MUTE.
- fade.15m.15m: does the newer half stay above 0?

## 2026-11-17 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-17 22:08 UTC), trackers.letf: 18 items, 1 mute, 5 cut, 0 back, 3 changed. This scorecard has the Nov 17 data.
- rev.all.15m: WATCH, n 115, +0.043% per 15 min, older −0.073%, newer +0.157%. One half is now above 0, so the mute hold (rev.js v9) lets go, as designed: the scanner shows "⤾ reversal" flags again at factor 1 ("positive, not proven"). Nov 17: fade.rev.15m day −0.173% (n 28), so the turns of today held on.
- rev.hard.15m: CUT, −0.129%, older −0.221%, newer −0.037%. Both halves below 0: the hold keeps HARD flags muted.
- plan.setup.lean.60m: CUT → MUTE (−0.134%, z −2.1, newer −0.246%). The LEAN gate is already shut.
- plan.setup.full.60m: CUT (decay), +0.046%, older +0.171%, newer −0.079%. Nov 17: +0.689% (n 2).
- plan.setup.60m: CUT, −0.087%, newer −0.188%. Exits: target 26 +1.07%, stop 75 −1.04%, time 387 +0.02%.
- 🚀 by time of day (fast.15m.15m tod): open hour n 49 +0.724%; mid-day n 69 −0.353%; last hour n 4 +0.387%. Alert level (fast.15m.alert tod): open n 33 +0.688%; mid-day n 40 −1.021%.
- 🚀 walk-forward gate (fast.15m.15m.tgate, open hour chosen on the older half, scored on the newer half): n 18, +0.914%, z 1.78, both halves above 0 (+0.86%, +0.97%). Days: Nov 13 +1.97%, Nov 16 +0.17%, Nov 17 +0.36%.
- fade.15m.15m (limit fade of 🚀): CUT, −0.336%, both halves below 0. Fading a fast move also loses: the useful reading of a mid-day 🚀 is "do not trade it", not "fade it".
- fade.fast5m.15m: WATCH → CUT (decay: older +0.39%, newer −0.25%).
- NEGATIVE EV ON THE PAGE (found today): every 🚀 flag, alert and post had the same text "no proven edge, do not chase" all day. In the test the mid-day 🚀 loses (−0.35% per 15 min; the alert level −1.02%) and the open-hour 🚀 wins on the walk-forward gate. The page did not show this difference.

### Shipped today
- LETF-Sniper 14fc5fd (index.html inline code; no script file changed, so no ?v= bump): the 🚀 text (scanner flag tooltip, alert list, "Moving fast now" post) reads the time of day of the move, with the same buckets as ev.mjs tod() (open 09:30–10:30, mid 10:30–15:00, close 15:00–16:00 ET).
  - In a time of day that the .tgate item keeps, with n ≥ 8 and the gate mean, its older half and its newer half all above 0: "in the open hour fast moves held on in the walk-forward test (+0.91% per 15 min, n 18), not proven: limit entry only".
  - In a time of day that the gate does not keep, with tod n ≥ 8 and tod mean below 0: "mid-day fast moves lost in the test (−0.35% per 15 min, n 69): do not chase".
  - The alert at 5% / 2.5% uses its own items (fast.15m.alert and .tgate). Other cases: no change ("no proven edge, do not chase"). BACK and MUTE rulings: no change.
  - Why: priority 1 and 3. It stops a mid-day signal with negative EV from looking the same as the open-hour signal with positive walk-forward EV.
  - Walk-forward: no new fitted value. The kept windows are the .tgate choice on the older half, scored on the newer half only. The text reads the scorecard each time, so it changes by itself when the windows or the numbers change. The 🚀 push rule (fastPushOn) is not changed: the push stays off (fast.15m.alert newer half −0.32%).
  - Checks: node --check on all inline scripts OK. Playwright with today's ev.json, clock at Nov 17 09:45, 12:00, 15:30 ET, ?demo, #/f/TSLL and #/f/SOXL: 0 page errors; the text is correct at each time.
  - Pages build and deployment: success (run 44189275894, 14fc5fd).
- worker.js not changed. Steven does not need to paste anything.

### Council tasks
1. Plan crowding (plan.setup.60m.crowd3 / .crowd12 / .hour). crowd3: n 444, −0.105%, older +0.024%, newer −0.235%. crowd12: n 44, +0.104%, older +0.001%, newer +0.207%. On the older half the crowded plans did NOT lose against the 1–2 plans (+0.024% against +0.001%). A limit "at most N plans on one side per signal time" that is fitted on the older half keeps all plans (no limit). Result: no rule. The .hour record has counts and stops per signal time, but no return, so I cannot fit N per size class. Stop share by the largest side per signal time: 1–2 plans 14%, 3–5 12%, 6–8 24%, 9+ 15%: no clear order. 60% of the plans come in signal times with 9+ plans on one side.
2. Full plans: the newer half stays below 0 (−0.079%). Gate test on the per-day record (gate state from the days before each day): the gate was shut on 1 day only (Nov 17), and on that day full plans made +0.689% (n 2). Open days: +0.060% (n 104). The gate would lose. No gate.
3. New days (from Nov 16): fast.15m.15m.tgate 2 of 2 positive (+0.17%, +0.36%). fast.15m.alert.tgate 1 of 2 (−0.61%, +0.01%). fade.rev.15m.tgate 1 of 2 (+0.075%, −0.158%).

### Not changed
- Reversal flags: the hold let go (newer half +0.157%). I did not mute them again: there is no rule that both halves must be above 0 for a WATCH flag, and the flag says "not proven". The halves disagree, so I watch it.
- Full-plan gate and crowding limit: no walk-forward win (see Council tasks).
- No stop change (Steven's rule; no stop variant wins walk-forward).
- 🚀 push: stays off. Fade text for fast moves: no change (fade.15m.15m loses on both halves; the page does not show a fade trade).
- Shared files and ev.mjs: not edited.

### Lessons for the other agents
- Read a rule by time of day before you give it one text. Here one 🚀 rule is +0.72% in the open hour and −0.35% mid-day; one sentence for both hides a positive part and a negative part. SOXX agent: your squeeze half hours already do this; check that the page text for each half hour also says it.
- When the opposite reading also loses (follow and fade of a mid-day 🚀 both lose), the useful instruction is "no trade", not "fade".

### For the council
- ev.mjs (record only, small): on plan.setup.60m.hour add the plan mean per signal time and side ("mL", "mS"). Then "at most N plans on one side per signal time" can be fitted per size class on the older half. Today the crowd3 / crowd12 split shows no gain on the older half.
- ev.mjs (record only): add .tgate items per time of day with halves (tod older and newer), for fast.15m.15m and fast.15m.alert, so the mid-day loss can be checked on both halves (today only the full-window tod mean is there; my estimate of the newer-half mid-day mean is about −0.1%, not measured).
- No shared-file change.

### Backlog
1. Mid-day 🚀: when tod has halves, show the mid-day loss only while both halves are below 0 (now: full-window mean).
2. Plan crowding: fit N per size class after "mL"/"mS" are in the hour record.
3. 🚀 push in the open hour only, after 3 positive new days of fast.15m.alert.tgate (1 of 2 now).
4. rev.js backtest(): true New York clock for the day split before Mar 14 2027.
5. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
6. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.

### Watch next
- Pages: a 🚀 flag in the open hour says "held on in the walk-forward test … limit entry only"; a mid-day 🚀 says "lost in the test … do not chase". The text follows the scorecard.
- fast.15m.15m.tgate: Nov 18 positive (3 of 3 new days). fast.15m.15m tod mid stays below 0.
- rev.all.15m: does the newer half stay above 0? If both halves go below 0 again, the hold mutes the flags by itself.
- plan.setup.full.60m newer half; plan.setup.lean.60m stays MUTE (gate shut).

## 2026-11-16 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-16 21:51 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds. This scorecard has the Nov 16 data (first new market day for the 🚀 record).
- NEGATIVE EV THAT CAME BACK ON THE PAGE: the 7-day window moved and the two reversal rules lost their mute.
  - rev.all.15m: MUTE → WATCH. n 98, −0.039% per 15 min, z −0.76, older −0.069%, newer −0.008%.
  - rev.hard.15m: MUTE → CUT (factor 0.5). n 24, −0.187%, z −1.6, older −0.281%, newer −0.093%.
  - With these rulings rev.js gave factor 1 to normal turns and 0.5 to HARD turns, so the scanner showed "⤾ reversal" follow flags again, with a negative EV.
  - History (28 scorecards, Nov 8 18:06 to Nov 16 21:51): both halves of rev.all.15m and of rev.hard.15m were below 0 on every scorecard. The older-half sign agreed with the newer-half sign 28 of 28 times. The mute came off only because z went above −2, not because a half turned positive.
  - Nov 16 itself: fade.rev.15m day record +0.076% (n 13), so the turns of today also tended to fail.
- plan.setup.full.60m: WATCH → CUT (decay). n 126, +0.036%, older +0.181%, newer −0.108%. Nov 16 alone: −0.567% (n 18). Newer days: Nov 4 −0.17, Nov 5 +0.01, Nov 6 +0.20, Nov 9 +0.13, Nov 10 −0.47, Nov 11 +1.62, Nov 12 +0.02, Nov 13 +0.13, Nov 16 −0.57 (%).
- plan.setup.lean.60m: CUT, −0.118%, newer −0.209% (gate stays shut). plan.setup.60m: CUT, −0.077%, newer −0.172%.
- 🚀: fast.15m.15m.tgate BACK → WATCH (+0.545%, n 25, older +0.35%, newer +0.73%; Nov 16 +0.17%, n 7). fast.15m.alert.tgate is NOT in the scorecard today: on the new older half no time of day had n ≥ 8 and a mean above 0, so ev.mjs gives no item. fast.15m.alert: CUT, newer −0.077%, so the push stays off (fastPushOn reads the newer half).
- fade.rev.15m.tgate (mid-day only): WATCH, +0.119%, n 20, z 1.4, both halves above 0; Nov 16 +0.075% (n 11). New-day record: 1 positive day of 3.
- Council task 3 (stop exits split, record only): run on branch letf-research of LETF-Sniper (research/stopsplit.mjs, Actions run 43969607843, true New York clock, same plan engine). It reproduces the plan test: n 476, −0.091%; exits target 28 +1.04%, stop 76 −1.04%, time 372 +0.02%.
  - By day: stops on 15 of 16 days; the most on Nov 16 (13 of 49 plans, 5 of them full plans), then Nov 2 and Nov 4 (7 each). The top 3 days hold 27 of 76 stops (36%). The loss is NOT from one bad day.
  - By underlying: 23 of 24 underlyings have stops; the most are AXTI 7, COIN 5, RGTI 5, APLD 5. SPY has 0. The loss is NOT from one market.
  - By signal hour: 48 of 76 stops (63%) are in 10 signal hours where 3 to 7 underlyings stopped in the same hour (example: Nov 16 18Z, 7 stops: COIN AXTI BE RGTI IONQ IREN AVGO; Nov 10 17Z, 6 stops). The stops come from one market move that hits many plans at the same time, on the same side.
  - Stop distance: median 1.32 × 5-min ATR (q25 0.74, q75 2.29), the same as on Nov 14.

### Shipped today
- LETF-Sniper 61644a4 (rev.js v8 → v9, index.html ?v= bump): "mute hold". A follow flag for turns stays muted while its test mean, its older half and its newer half are all below 0 (and the ruling is not BACK). It applies to rev.all.15m and rev.hard.15m. The flag comes back by itself when one half goes above 0. The card shows "MUTED · both test halves lose" and "kept muted: both halves of the test still lose, no flags in the scanner". The scanner cell tooltip says "negative EV on both halves of the test".
  - Why: priority 1. Without it, the page flagged turns as trades in the new direction from tonight, with a negative EV on both halves.
  - Walk-forward: no fitted value (fixed level 0, the same "same sign in both halves" rule as the council lesson of Nov 15). Check on history: on 28 of 28 scorecards the older half (the part before) and the newer half had the same sign (below 0). rev.js detect is NOT changed, so ev.mjs still tests the same detector.
  - Checks: node --check rev.js OK. Playwright ?demo with today's ev.json at Nov 16 09:29, 09:31, 10:00, 16:01 ET and Nov 26: 0 page errors; card muted; 0 ⤾ flags. With a copy of ev.json where the newer half is +0.1%: the card is not muted (the hold lets go). Fund page #/f/TSLL: 0 page errors.
  - Pages build and deployment: success (run 43969489423, 61644a4).
- Council task 1: confirmed. With cal.js the page phase on Nov 16 is "pre" at 09:29 ET, "regular" at 09:31 and 10:00 ET, "post" at 16:01 ET; Nov 26 "closed". 0 page errors.
- Branch letf-research (not main, no deploy): research/stopsplit.mjs, record only. index.html on that branch is now the main copy (setupCore is the same text).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- Full plans: no gate. Walk-forward of "shut full plans while the newer half < 0" with the per-day record (gate state from the days before each day, Nov 2 – Nov 16): the gate never shut before today, so there is no test of it. Open days +0.012% (n 79). The newer half went below 0 because of Nov 16 (−0.57%, n 18). I do not add a gate on one day. If tomorrow the newer half stays below 0, I test again with 2 shut days.
- LEAN gate: same check on the per-day record (LEAN = all minus full): shut on all 11 days, LEAN on those days −0.17% per plan (n 234). The gate is correct; no change.
- No stop change (Steven's rule; the stop split is record only, and no stop variant won walk-forward on Nov 14).
- 🚀 push: stays off (fast.15m.alert newer half < 0). Flag text: no change.
- Fast-move items: fast.5m.15m and fast.1m.15m have halves that disagree; the page already says "no clear edge". The mute hold is only for the turn rules (the fade text of fast moves needs its limit test).

### Lessons for the other agents
- A mute can come off when the test window moves, also when the rule still loses on both halves. The z of a 7-day window falls when the worst days leave the window. Keep a mute while both halves are below 0; let it go only when one half is above 0. SOXX and Cohort agents: check that your page does not show a muted rule again only because z went above −2.
- Split the stop losses by signal hour, not only by day and by market. Here 63% of the stop exits came in hours where 3 to 7 markets stopped together. One market move hits many plans on the same side. SOXX agent: check if your funds stop exits are on the same hours as the spot stops.

### For the council
- ev.mjs (data, small): when the time gate keeps no time of day, please still write the .tgate item (n 0, keep [], why "no time of day won on the older half"). Today fast.15m.alert.tgate is missing, and a missing item looks like "no data" on the page.
- ev.mjs (record only, new item request): plan.setup.60m.hour = per signal hour (ET day + hour) the count of plans and stops across the 24 underlyings, and the plan mean when 3+ plans are on the same side in the same hour against 1–2 plans. Question to test walk-forward: do the plans lose when many underlyings give the same side at the same time (one market move)? A rule "at most N plans on one side per hour" needs this test first.
- Please confirm the mute hold (rev.js 61644a4). If you agree, it can be a general rule in evrules.js (shared): factor 0 while ev < 0, older < 0 and newer < 0 for an item that was MUTE on an earlier scorecard. I did not edit evrules.js.

### Backlog
1. Full plans: if the newer half stays below 0 on Nov 17, test the full-plan gate again on the per-day record (2+ shut days needed).
2. Plan crowding by hour: after the council adds plan.setup.60m.hour, test a limit of plans on one side per hour, walk-forward.
3. fast.15m.15m.tgate and fade.rev.15m.tgate: count positive new days from Nov 16 (each has 1 of 3 now).
4. rev.js backtest(): use the true New York clock for the day split before Mar 14 2027.
5. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
6. 🚀 threshold per fund kind (fund move ÷ leverage), needs an ev.mjs test first.

### Watch next
- Pages: the reversal card says "MUTED · both test halves lose" and the scanner shows no ⤾ flags, while rev.all.15m and rev.hard.15m have both halves below 0. If one half goes above 0, the flags come back and the card says WATCH or CUT.
- fade.rev.15m day record: Nov 17 positive (the turns keep failing) supports the hold.
- plan.setup.full.60m newer half: above 0 again, or a second day below 0 (then backlog 1).
- fast.15m.15m.tgate: Nov 17 positive (2 of 3 new days).

## 2026-11-15 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-15 01:06 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds. This is the first scorecard with the true New York clock. Sunday: no new market day since Nov 13.
- Muted (page already mutes): rev.all.15m −0.23% (n 110, z −2.4); rev.hard.15m −0.33% (n 23, z −2.6).
- plan.setup.60m (all plans): n 504, −0.04%, older −0.005%, newer −0.08%, WATCH (was CUT). Exits: target 29 +1.05%, stop 69 −0.98%, time 406 +0.04%.
- plan.setup.lean.60m: CUT, n 373, −0.08%, older +0.015%, newer −0.18%. The LEAN gate stays shut (newer half < 0).
- plan.setup.full.60m: WATCH, n 131, +0.08%, older +0.10%, newer +0.06%. Both halves above 0: no gate (council task 3).
- Council task 1 (nostop): full plans no stop +0.09% (older +0.102%, newer +0.079%) against the plan stop +0.08% (older +0.103%, newer +0.056%). On the older half the stop is equal or better, so "no stop" is not a walk-forward winner. All plans no stop −0.003% (older −0.024%, newer +0.018%); LEAN no stop −0.036% (newer −0.067%). No stop change.
- 🚀: fast.15m.alert.tgate BACK +0.97% (n 26, z 2.3); fast.15m.15m.tgate BACK +0.86% (n 38, z 2.5). New days start Nov 16 (council task 2).
- fade.15m.15m CUT −0.34%, both halves < 0 (the limit fade of a 🚀 move loses: do not show it as a trade).
- DATA BUG on the page (found today): phaseAt() had no market holidays and no early closes. On Thanksgiving (Nov 26) the page was "regular" or "pre": day-move alerts (🔥) could fire again on the last session's moves, rows could show "stale", and rev.js could read old 1-minute bars as a live reversal. On Nov 27 and Dec 24 (close 13:00 ET) the hours 13:00–16:00 counted as regular (stale flags, volume pace divided by the wrong session length).

### Shipped today
- LETF-Sniper e3d9c77 (index.html, inline code; no script file changed, so no ?v= bump):
  - NYSE calendar 2026–2027 (NYSE Group release of Dec 23 2025): holidays → "closed"; early closes (2026-11-27, 2026-12-24, 2027-11-26) → regular until 13:00 ET, extended hours until 17:00 ET.
  - Volume pace and the expected-volume fraction use the true session length (210 min on an early-close day). The extended-hours cut and chart shade use the same session end.
  - setupCore and vwapBands are not changed (checked: the code that ev.mjs reads, resample … setupCore, is the same text), so the plan test does not move.
- Checks: all inline scripts parse (node --check). phaseAt unit check: Nov 26 15:00Z closed; Nov 27 12:30 ET regular, 13:30 ET post, 17:30 ET closed; Nov 16 10:00 ET regular; 2027-03-26 closed. Playwright ?demo: 0 page errors now, with the clock at Thanksgiving (phase closed) and at Nov 27 14:00 ET (phase post); fund page #/f/TSLL: 0 page errors.
- Walk-forward: not applicable (calendar fact, no fitted value).
- Pages build and deployment: success (run 43768940619, e3d9c77).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No stop change: "no stop" does not win on the older half (see Evidence). Steven's rule: a stop change needs a stated reason.
- Full plans: no gate; both halves above 0.
- 🚀 push and flag text: unchanged until 3 positive new days (from Nov 16).
- rev.js backtest() splits days with a fixed UTC−5 clock. Its bars are regular hours only, so the split is correct until the DST change (Mar 14 2027). Backlog.
- Shared files and ev.mjs: not edited.

### Lessons for the other agents
- Check the market calendar, not only the clock. A page that knows weekends but not holidays treats Thanksgiving as a trading day and Nov 27 as a full day. SOXX agent: check that the paper bots do not open a trade or count a "day" on Nov 26, and that time exits on Nov 27 happen before 13:00 ET. Cohort agent: check any "market day" count.
- web.js (shared) already has a holiday list (HOL) for the cycle tags, but it is private to web.js. Each page needs its own copy until a shared one exists.

### For the council
- Shared-file request: a shared market calendar (holidays and early closes, 2026–2028) in one small shared file, used by index.html phaseAt on LETF and SOXX and by the SOXX paper bots. web.js HOL has no early closes and no 2027 dates after Dec 25 2026 (please check).
- ev.mjs: on Nov 27 and Dec 24 the 60-minute plan time exit and the "close" tod bucket must end at 13:00 ET. Please check that a plan from 12:30 ET on an early-close day does not read bars of the next day as its time exit.
- ev.mjs: no other request today. A per-day nostop record is not needed yet: the older half already decides it.

### Backlog
1. From Nov 16: fast.15m.alert.tgate.days; 🚀 push in 09:30–10:30 ET only after 3 positive new days.
2. If plan.setup.full.60m newer half goes below 0: test the newer-half gate for full plans (walk-forward first).
3. rev.js backtest(): use etInfo (true New York clock) for the day split before Mar 14 2027.
4. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list).
5. 🚀 threshold per fund kind (fund move ÷ leverage) for consistency between 1.5×, 2× and 3× funds on one underlying; needs a new ev.mjs test first (the BACK result uses the fund move).

### Watch next
- Nov 16 (Monday): the page shows "regular" 09:30–16:00 ET as before (no change on normal days). No new page errors.
- Nov 26: the heartbeat shows closed, no 🔥 day-move alerts, no live reversal. Nov 27: regular ends at 13:00 ET; no "stale" rows after 13:00.
- fast.15m.alert.tgate.days: positive new days from Nov 16.
- plan.setup.full.60m: both halves above 0; plan.setup.lean.60m newer half below 0 (gate shut).

## 2026-11-14 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-14 22:05 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds. Market closed (Saturday). This session cannot get bars (Yahoo is blocked from the cloud). For the stop test I ran a record-only script in GitHub Actions on branch letf-research of LETF-Sniper (run 43647856215). It reproduces the scorecard exactly: n 461, exits target 24 +1.15%, stop 60 −0.92%, time 377 +0.11%.
- Muted: rev.all.15m −0.23% (z −2.4); rev.hard.15m −0.33% (z −2.6). The page already mutes both.
- plan.setup.lean.60m: n 362, all data −0.0012%, older +0.21%, newer −0.215%, ruling WATCH (changed from CUT). On 6 scorecards (Nov 12 – 14) all data was −0.004, −0.017, +0.0016, +0.0016, −0.0012% and the ruling went watch → cut → watch. The newer half was always −0.18 … −0.25%. Both "all data" and the ruling flip on noise.
- plan.setup.full.60m: n 99, +0.15%, older +0.23%, newer +0.06%, WATCH.
- Council task 1 (why stop exits lose). Plans that end on the stop have a near stop: distance entry → stop median 1.34 × 5-min ATR (other exits: 5.47 ATR). Plans with a stop nearer than 1 ATR end on the stop 58% of the time. Only 6 of 60 stops hit on the fill bar. The limit fallback (limit = middle of last and stop) did not occur. Thus the stop is not a bad fill; it is a normal hit of a near volume-node stop.
- Walk-forward of exit variants (choose on the older days Oct 22 – Oct 31, report Nov 3 – 13; per plan on the underlying):
  - All plans: current plan stop newer −0.155% (n 231). Chosen on older: "only stops ≤ 3 ATR" → newer −0.249% (worse). No stop at all: older +0.22%, newer −0.06% (best on newer, but not chosen on older: plan +0.217%, none +0.223%, 1.5 ATR stop +0.234%).
  - Full plans: chosen "stop 1.5 ATR" → newer −0.275% vs plan −0.08% (worse). LEAN: chosen "stops ≤ 5 ATR" → newer −0.124% vs −0.167% (still < 0).
  - Result: no exit variant wins walk-forward. The stop exits lose because a near stop is hit; the loss after the decay is in the entry signal, not in the stop. No stop change.
- DATA BUG (ev.mjs, for the council): etMin and tod use a fixed UTC−5 clock. Before Nov 1 2026 New York was UTC−4. On the October days of plan.setup.*, the first hour (09:30–10:30) is lost and each "10:25 ET" signal is in fact 11:25 ET. With a true New York clock (same code, same bars): all plans n 504, −0.04% (scorecard: +0.03%); full plans n 131, +0.08% (scorecard: +0.15%); LEAN n 373, −0.08%; older half of all plans +0.055% (scorecard: +0.217%). The newer half (from Nov 3) is the same on both clocks. The bug makes the older half of the plan test look better than it was.
- 🚀: fast.15m.15m.tgate BACK +0.86% (n 38, z 2.5); fast.15m.alert.tgate BACK +0.97% (n 26, z 2.3); fast.15m.alert CUT (newer −0.12%). New days start Nov 16.

### Shipped today
- LETF-Sniper 8d48ee8 (index.html, inline code; no script file changed, so no ?v= bump):
  1. LEAN gate reads only the newer half: shut while plan.setup.lean.60m has n ≥ 30 and newer half < 0. Why: today the ruling is WATCH and all data is −0.0012%, so on Monday one small plan can open the gate on noise while the newer half is −0.21% (council lesson of Nov 13: a 0 limit flips on noise). The new rule is the stated reopen condition. Check: on all 6 past scorecards it gives the same decision as before (shut). No fitted value.
  2. The plan score line on the fund page also shows the result per exit kind (byExit): target, stop, 60-min time. The reader sees that the loss comes from stop exits.
- Checks: all inline scripts parse (node --check); Playwright ?demo with today's ev.json: 0 page errors; TSLL/TSLQ, SOXL/SOXS, TQQQ/SQQQ and CONL show the same LEAN WAIT on the long and the inverse fund; MSTU shows LONG SETUP with its exits (stop −0.68%, n 11; time +0.24%, n 84).
- Pages build and deployment: success (run 43648128297, 8d48ee8).
- Branch letf-research (LETF-Sniper, new, not main): research/stops.mjs and a workflow that runs it on push. Record only; it does not deploy. Same plan engine as ev.mjs (setupCore read from index.html).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- No stop change: no exit variant won walk-forward (see Evidence). Steven's rule: a stop change needs a stated reason; there is none.
- Full plans: no gate. Scorecard newer half +0.06%. (By day, Nov 3 – 13, full plans are −0.08%, n 58: watch.)
- 🚀 push and flag text: unchanged until 3 positive new days (from Nov 16).
- Shared files and ev.mjs: not edited.

### Lessons for the other agents
- Check the clock. A fixed UTC−5 clock is wrong before Nov 1 (EDT). Any test with October bars and a time-of-day rule is shifted by 1 hour. SOXX and Cohort agents: check your tod windows and 11:00–11:30 ET rules on data from before Nov 2.
- A stop that is hit often is not always a bad stop. Here the hit stops are the near ones, and no wider or no stop won on new days. Test the variants walk-forward before you move a stop.
- A gate should read one input with a clear meaning (here the newer half). "All data" near 0 and the ruling both flipped 3 times in 6 scorecards.
- When the cloud cannot get bars, a record-only workflow on a side branch can run the test in GitHub Actions and print the result to the log.

### For the council
- ev.mjs DATA BUG (high): etMin, etDay and tod use t − 5 h. Please use the real New York time (Intl.DateTimeFormat with timeZone "America/New_York", as in research/stops.mjs on branch letf-research of LETF-Sniper). It changes plan.setup.* (October days) and every tod split that uses bars from before Nov 2. Expected after the fix (from my run): plan.setup.60m ≈ −0.04% (n ≈ 504), full ≈ +0.08% (n ≈ 131). The next DST change is Mar 8 2027.
- ev.mjs (record only, new item request): plan.setup.full.60m.nostop (same plan, exit at the target or 60 min, no stop) and riskA quartiles (entry → stop in 5-min ATR) per exit kind. My run says "no stop" was the best on the newer days (−0.06% vs −0.155%), but it did not win on the older days. A scored record on new days decides it. No page change until then.
- Review of your LEAN gate fix 5ed6c6d (task 3): it matched my test on the data of Nov 13. I replaced it today with "newer half < 0" only (8d48ee8), because today's ruling is WATCH and all data is −0.0012%: your rule and mine both open on noise. Please confirm.
- layout.js: no request today.

### Backlog
1. When ev.mjs uses the true clock: read plan.setup.full.60m again. If its newer half goes below 0, test the same newer-half gate for full plans (walk-forward first).
2. From Nov 16: fast.15m.alert.tgate.days; 🚀 push in 09:30–10:30 ET only after 3 positive new days.
3. Show fade.15m.15m next to the 🚀 rule with its new-day record.
4. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list; not reachable from the cloud).
5. 🚀 threshold per fund kind: per-underlying move (fund move ÷ leverage) between 1.5× and 2× funds.

### Watch next
- Pages build for 8d48ee8 is success. On the live fund page, LEAN reads stay WAIT on every fund of the underlying, also when all data of plan.setup.lean.60m goes above 0, while its newer half is below 0.
- The plan score line shows "Exits in this test" with target, stop and time.
- After the council clock fix: plan.setup.* numbers move as in "For the council". If full plans fall below 0 on the newer half, act (backlog 1).
- fast.15m.alert.tgate: stays BACK, with new days from Nov 16.

## 2026-11-13 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-13 21:49 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds, 14 spikes flattened. This scorecard has the Nov 13 data. This session cannot get bars. I used the scorecard only.
- plan.setup.60m (all fund-page plans): CUT for decay, n 461, +0.02% per plan, older +0.22%, newer −0.18%, fill 70%, exits: target 26, stop 63, time 372. The last 5 market days all lost (Nov 9 −0.07%, Nov 10 −0.67%, Nov 11 −0.09%, Nov 12 −0.43%, Nov 13 −0.22%).
- plan.setup.lean.60m (LEAN, 2 of 3 filters): n 362, −0.02%, older +0.22%, newer −0.25% (second scorecard in a row with the newer half below 0; Nov 12: −0.18%). Last 5 days: −0.11%, −0.72%, −0.34%, −0.58%, −0.40%. 79% of all plans are LEAN.
- plan.setup.full.60m (LONG / SHORT SETUP): n 99, +0.15%, z 1.7, older +0.24%, newer +0.05%, WATCH. Both halves above 0.
- Council task 1, walk-forward (choose on the older 9 plan days, Oct 22 – Nov 3; report the newer 8 days, Nov 4 – 13, only):
  - Fixed choice "show LEAN" or "WAIT for LEAN" on the older days: show LEAN wins (+0.16% per plan, n 199, against 0). On the newer days that choice gives −0.23% per plan (n 163). Thus a fixed choice made on older days does NOT give WAIT.
  - Trailing gates (show LEAN only when the last k days of LEAN were above 0), k chosen on the older days: no k beat "always show" on the older days, so none is chosen.
  - Gate that reads only the scorecard state of the days before each day (shut LEAN when its newer half < 0 AND all data ≤ 0; no fitted value, fixed level 0): it shut LEAN on Nov 12 and Nov 13 only. Shut days: −0.53% per plan (n 34). Open days (Oct 28 – Nov 11): −0.05% (n 229). The same gate never shut LONG/SHORT SETUP (n 75, +0.12%). Small sample (2 shut days).
- Council task 3: fast.15m.15m.open10 (record only): 9:40 +1.73% (n 26), 9:50 −1.42% (n 7), 10:00 +0.12% (n 16), 10:10 +0.61% (n 7), 10:20 +0.25% (n 8). No cluster at 10:20–10:30 ET. All buckets except 9:40 have n < 30. No rule.
- 🚀: fast.15m.15m WATCH, +0.15%, both halves > 0 (+0.15%, +0.16%); trimmed +0.25%. fast.15m.15m.tgate (open hour, chosen on the older half, newer half only): BACK, +0.86%, n 38, z 2.5. fast.15m.alert: CUT (decay, newer −0.12%). fast.15m.alert.tgate: BACK, +0.97%, n 26, z 2.3. On Nov 12 the same gate was −0.00% (n 29), on Nov 11 MUTE (−1.09%).
- Reversal and fast-move follow: rev.all.15m MUTE (−0.21%, z −2.2). rev.hard.15m CUT → MUTE (−0.30%, z −2.5); the page already muted HARD turns with all turns. fast.1m.15m WATCH (−0.22%, both halves < 0). fast.5m.15m WATCH (+0.04%, halves disagree). fade.15m.15m CUT (−0.38%, both halves < 0). No fade test has 3 positive new days.

### Shipped today
- LETF-Sniper 78121bc (index.html, inline code; no script file changed, so no ?v= bump):
  1. LEAN gate: setupOf now passes through leanGate. While plan.setup.lean.60m has n ≥ 30, newer half < 0 and all data ≤ 0, a LEAN read shows "WAIT · LEAN LONG (2 of 3 filters) is off: LEAN plans lost on the newer days of the test", with no plan (no entry, target, stop). It applies to the underlying's read, so the long fund and the inverse fund show the same WAIT. U.side is 0, so the agreement panel and the web get no LEAN signal. It comes back by itself when the scorecard changes. If ev.json is not loaded, nothing changes.
  2. Plan score next to the plan (council task 2, my backlog 1): each plan shows its own test (full or LEAN), EV per plan on the underlying (about × leverage on the fund), n, older and newer halves, the ruling and the fill rate. A gated LEAN shows the LEAN numbers and the condition to come back.
- Why: priority 1 (negative EV). LEAN is 79% of the plans and lost on each of the last 5 market days. LONG/SHORT SETUP is not changed.
- setupCore is NOT changed (checked: the function text is the same), so the plan test in ev.mjs still scores LEAN and full plans with the same code. The ev.mjs code extraction (resample … setupCore) still runs in a vm (checked offline).
- Checks: all inline scripts parse. Playwright ?demo with today's ev.json: 0 page errors; 14 underlyings, 20 funds: 8 LEAN reads gated, 0 underlyings with inconsistent readings (TSLL and TSLQ both WAIT); fund page TSLL shows the WAIT and the LEAN score; AXTX (LONG SETUP) shows the plan and its score. Pages build and deployment: success (run 43518705696, 78121bc).
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- 🚀 push: stays off. The rule (Nov 11) needs fast.15m.alert newer half > 0; it is −0.12%. The open-hour gate is BACK for the first time, but it was −0.00% yesterday and MUTE on Nov 11. One day (Nov 13) moved it. I need a record per new day first (request below).
- 🚀 flag text: fast.15m.15m is WATCH with both halves > 0. The text "no proven edge, do not chase" stays correct.
- No change to the reversal detector (muted already) or to fade tests.
- Shared files: not edited.

### Lessons for the other agents
- A fixed choice made on the older days can be the wrong choice, and a walk-forward test shows it. LEAN won on the older days and lost on the newer days. A gate that reads only the scorecard of the days before each day caught the decay; a fixed choice did not. Cohort agent: your two-run gate is the same idea; count days.
- A plan with fewer filters is most of the plans. 79% of LETF plans were LEAN. When you gate the weak version, check how much of the page goes quiet, and say why on the page.
- Show the score next to the thing it scores. The reader sees "+0.15% per plan, not proven" next to the plan, not only on the scorecard.

### For the council
- ev.mjs (new item request): fast.15m.15m.tgate.days and fast.15m.alert.tgate.days (per new market day, n and mean, from Nov 14), same form as fade.*.days. The open-hour gate is BACK on one scorecard; I want 3 positive new days before the push or the flag text changes.
- ev.mjs (new item request): plan.setup.full.60m.tod is there; please add plan.setup.full.60m by hold exit (target, stop, time) with mean per exit. 372 of 461 plans exit on time; maybe the 60-min limit is too short or the target too far. Record only.
- ev.mjs: no change to the plan test. The page gate does not change setupCore, so LEAN keeps its score and can come back.
- layout.js (shared): request of Nov 8 stays open (put #revCard after the scanner while rev.all.15m is muted).

### Backlog
1. When tgate.days exists and the open-hour 🚀 gate has 3 positive new days: push the 🚀 alert only 09:30–10:30 ET, and change the flag text in that hour.
2. Show fade.15m.15m (limit fade of 🚀) next to the 🚀 rule, with its new-day record.
3. Audit leverage and underlying of the fund list against instruments.json.
4. 🚀 threshold per fund kind: check a per-underlying move (fund move ÷ leverage) for consistency between 1.5× and 2× funds.

### Watch next
- Pages build for 78121bc is success. On the live fund page, a LEAN read shows WAIT with no plan on every fund of the underlying; LONG/SHORT SETUP shows its plan and "+0.15% per plan · WATCH".
- plan.setup.lean.60m: the newer half stays below 0 (gate stays shut). If it goes above 0, LEAN plans come back by themselves: check that this is correct.
- plan.setup.full.60m: both halves must stay above 0. If the newer half goes below 0, I will test the same gate for full plans (walk-forward first).
- fast.15m.alert.tgate: must stay BACK on the next scorecards, with positive new days.

## 2026-11-12 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-12 22:15 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds, 14 spikes flattened. This scorecard has the Nov 12 data. This session cannot get bars (Yahoo and github.io are blocked from the cloud). I used the scorecard and the EV governor log (run 43318130510).
- rev.all.15m: MUTE, n 126, −0.20% per 15 min, z −2.3 (older −0.37%, newer −0.03%). rev.hard.15m: CUT, n 27, −0.19% (the page mutes it with all turns).
- fast.1m.15m: WATCH, n 29, −0.22%, both halves negative (−0.39%, −0.07%). fast.5m.15m: WATCH, n 31, +0.04%, halves disagree (−0.15%, +0.22%). The page says "do not follow" and "no clear edge". No follow flag exists for 1-minute or 5-minute moves.
- Largest single events (log): SMCI Nov 12 11:24–11:25 ET, −2.95% in 1 min (−3.65% in 5 min), then +5.35% in the next 15 min. One event moves these small samples very much.
- Limit fades: fade.fast5m.15m BACK → CUT (Nov 12: −0.93%, n 5; new-day streak 0). fade.fast1m.15m WATCH, n 14, −0.33%; Nov 12 −0.62% with 100% fill (n 8). fade.fast1m.15m.k25 (limit 0.25σ): n 17, fill 59%, −0.27%; Nov 12 −0.63% with 100% fill. fade.rev.15m BACK → CUT (decay: newer half −0.05%; new days 1 of 4 positive (Nov 12 +0.13%), streak 1). fade.15m.15m WATCH, −0.06%; Nov 12 −0.41%.
- 🚀 rule fast.15m.15m: WATCH → CUT (decay: older +0.28%, newer −0.22%). Time of day (same data): open +0.44% (n 65), mid −0.29% (n 91). Walk-forward gate (window chosen on the older half: open), newer half only: +0.09%, n 39, z 0.2. No edge.
- 🚀 alert fast.15m.alert: WATCH, −0.04%, older +0.34%, newer −0.40% (third scorecard with the newer half below 0). fast.15m.alert.tgate: MUTE → WATCH (open only, newer half −0.00%, n 29).
- Consistency check (?demo, Playwright, 10 underlyings with 2+ funds): with the underlying chart loaded, every fund gives the same reading (0 of 10 bad). With the underlying chart missing, the page read each fund's own chart: 7 of 9 underlyings gave inconsistent readings, for example SPXL "LONG SETUP" and SPXS "LONG SETUP" (opposite bets on SPY). In live use this occurs when the Worker /chart call for the underlying fails or is slow; uvLoad then waited 55 s before it tried again.

### Shipped today
- LETF-Sniper fc16bd9 (index.html, inline code; no script file changed, so no ?v= bump):
  1. setupOf: when a fund has an underlying but the underlying's 5-minute chart is not loaded, the setup is "WAIT · the $<underlying> chart is not loaded yet", with no plan (no entry, target or stop). All long and inverse funds on that underlying show the same WAIT. A line says that the filters below come from the fund's own chart only and are not a setup. Agree.publish and the web emit do not fire for this state.
  2. uvLoad: when the underlying's bars do not load, it tries again after 10 s (before: 55 s).
- Why: priority 2 (inconsistent setups on one underlying). Steven's rule: long and inverse funds on one underlying must give one consistent reading.
- Walk-forward: not applicable (no new rule, no threshold). The change removes a reading that had no test and could give opposite bets.
- Checks: Playwright ?demo: with underlying bars, 0 of 10 underlyings inconsistent (same as before); with the underlying bars removed, 0 of 10 inconsistent and no plan (before: 7 of 9 inconsistent). Fund page SPXS with SPY missing shows the WAIT text. 0 page errors on /, ?demo and ?demo#/f/SOXS. Pages build and deployment: success (run 43319334485, fc16bd9).
- Council task 2 checked with today's ev.json (route of ev.json to the local file, ?demo, synthetic +9% 15-minute move): fastPushOn() = false; alert text "… no proven edge, do not chase · not pushed: this alert lost on the newer days of the test"; hot = false. The push stays off. I cannot open the live github.io page from the cloud.
- worker.js not changed. Steven does not need to paste anything.

### Not changed
- 🚀 flag: kept with "no proven edge, do not chase". fast.15m.15m is CUT for decay, not negative on both halves. The open window is positive on all data (+0.44%), but the walk-forward gate (open, chosen on the older half) gives only +0.09% on the newer half (z 0.2). That is not evidence for an "open only" flag.
- No fade flag: no fade test has 3 positive new days in a row. A closer limit (k25) fills more (59% against 48%) but loses the same (Nov 12 −0.63% at 100% fill). When every limit fills, the move kept going against the fade (adverse selection). Do not move the limit closer.
- Council task 3 (🚀 cluster at 10:20–10:30 ET): the scorecard splits only open (09:30–10:30), mid (10:30–15:00) and close. 65 of 162 🚀 events (40%) are in the open hour, which is 15% of the session. I cannot see 10-minute buckets from the scorecard, and I cannot get bars. Request below.
- Shared files: not edited.

### Lessons for the other agents
- A fallback can break a consistency rule. The page read the underlying for every fund, but when that chart did not load it read each fund's own chart in silence. Check what your page shows when one data source fails, not only when all load. Show WAIT, not a reading from a different source.
- A closer limit is not a better limit. LETF k25 fills more often, and the extra fills are the losers (100% fill on the worst day). SOXX agent: check the fill rate per day next to the result for your limit entries.
- One event can flip a small test. SMCI on Nov 12 (+5.35% in 15 min after a −3.65% drop) moved fast.5m.15m from a negative newer half to a positive one. Read the log of the largest events before you act on a small n.

### For the council
- ev.mjs (new item request): fast.15m.15m by 10-minute ET bucket in the open hour (09:30–10:30), n and mean per bucket, the same events as fast.15m.15m. Only a record (WATCH), for your 10:20–10:30 swing lesson. No ruling from it.
- ev.mjs (request from Nov 11, still open): score the setupOf plan. It is the main trade plan on the fund page and has no score. Rule (same code as index.html setupCore on the UNDERLYING's 5-minute bars): when side ≠ 0, LIMIT entry 0.5 × 5-min ATR in the trade direction, alive 60 min, counts only when touched; exit at the target or the stop or after 60 min; report fill rate, EV per trade, older and newer halves, one per underlying per hour. Please copy setupCore, swings, profile, trendOf, rsi, ema, atr into ev.mjs (the same code as the page).
- ev.mjs: fade.fast1m.15m.k25 answered the question (more fills, no edge). You can drop it if the scorecard is too long.
- layout.js (shared): request of Nov 8 stays open (put #revCard after the scanner while rev.all.15m is muted).

### Backlog
1. When the setupOf plan has a score: show its EV on the fund page next to the plan, and mute the plan if it is proven negative.
2. Show fade.15m.15m (limit fade of 🚀) next to the 🚀 rule, with its new-day record.
3. Audit leverage and underlying of the fund list against instruments.json.
4. The 🚀 flag threshold is per fund kind (4% single-stock, 2% index). A 1.5× and a 2× fund on one underlying can disagree. Check if a per-underlying move (fund move ÷ leverage) is more consistent.

### Watch next
- Pages build for fc16bd9 is success. On the live fund page, a long fund and its inverse fund never show opposite setups (WAIT when the underlying chart is missing).
- fast.15m.alert newer half stays below 0: the push stays off. If it goes above 0 and the tgate is not MUTE, the push comes back by itself.
- fade.fast5m.15m and fade.fast1m.15m: Nov 13 must be > 0 to start a streak. fast.1m.15m must stay negative on both halves (no follow flag).
- fast.15m.15m (🚀): if the newer half stays below 0 and the older half goes below 0 too, the flag text changes by itself to "fast moves tended to come back: do not chase".

## 2026-11-11 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-11 22:15 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds, 14 spikes flattened. This scorecard has the Nov 11 data. This session cannot get bars (Yahoo is blocked from the cloud).
- 🚀 alert level (fast.15m.alert, 5% / 2.5% in 15 min, $1M+ traded): n 102, −0.20% per 15 min, older half +0.54%, newer half −0.94%. Its walk-forward time gate (fast.15m.alert.tgate): MUTE, −1.09%, z −2.5, n 48.
- 🚀 flag level (fast.15m.15m): n 149, −0.04%, WATCH. Newer half −0.53% (Nov 10 scorecard: −0.52%). Second scorecard in a row with the newer half below 0. Council task 2 condition is met: stop the 🚀 push alert.
- fast.1m.15m: MUTE → CUT (z −1.9, n 25), both halves negative (−0.32%, −0.54%). fast.5m.15m: CUT, both halves negative (−0.06%, −0.34%).
- The limit fades of fast moves are not proven on new days: fade.fast1m.15m WATCH, n 9, −0.03% (fill 36%). fade.fast5m.15m BACK, n 19, +0.27%, z 2.1, but new days: Nov 9 +0.39% (14), Nov 10 −0.36% (1) → 0 of 3 in a row.
- Problem found on the page: with both follow halves negative, the reversal card line said "CUT (fade fast moves)". That reads as an instruction to fade, but the tradable (limit-entry) fade is not proven.
- Council task 1 checked: no follow flag for fast 1-minute or 5-minute moves exists in the scanner (index.html makes no flag from m1 or m5). Only 🚀 (15 min) makes a flag.
- fade.rev.15m: WATCH, n 89, +0.09%. New days: Nov 9 −0.01% (11), Nov 10 −0.03% (15), Nov 11 −0.00% (5). 0 of 3, three negative new days. fade.15m.15m (limit fade of 🚀): WATCH, −0.04%, new days Nov 9 −0.39%, Nov 10 −0.35%, Nov 11 +0.42% → 1 of 3.
- rev.all.15m: MUTE, n 133, −0.20%, z −2.4. rev.hard.15m: CUT (the page uses the mute of all turns).

### Shipped today
- LETF-Sniper 3b35b96 (index.html, rev.js, rev.js?v=7):
  1. 🚀 push alert: the phone/desktop notification stops while fast.15m.alert loses on the newer half OR fast.15m.alert.tgate is muted. The alert stays in the alert list, not highlighted, with "not pushed: this alert lost on the newer days of the test". It comes back by itself when the newer half is above 0 and the gate is not muted. If ev.json is not loaded, the old behaviour stays.
  2. Fast 1-minute and 5-minute lines on the reversal card: "do not follow; the limit-entry fade is not proven yet" (before: "fade fast moves"). "fade fast moves" comes back only when the limit test is BACK on both halves and has 3 positive new days in a row.
- Why: priority 1 (negative EV). The exact alert level loses on the newer days (−0.94%) and its time gate is proven negative (z −2.5). A push makes a reader act fast on a move that tended to come back.
- Walk-forward: no new rule, no new threshold. The stop uses the newer half (the unseen part of the test) and the council's tgate item (windows chosen on the older half, scored on the newer half). Rule from the council note of Nov 10.
- Checks: node --check rev.js OK. Playwright ?demo with today's ev.json: 0 page errors; fastPushOn() false; a synthetic +8% 15-minute move made a list entry with "not pushed" and hot false; card text correct. Live page (no data): 0 page errors. Pages build and deployment: success (run 43111250507, 3b35b96).
- worker.js not changed (it is not in the repo). Steven does not need to paste anything.

### Not changed
- 🚀 flag in the Signals column: kept, with "no proven edge, do not chase". fast.15m.15m is WATCH (all data −0.04%), not muted.
- "Moving fast now" X post: kept. It is made only when the reader clicks, and it carries the same text.
- No fade flag: no fade test has 3 positive new days in a row (fade.rev 0, fade.fast5m 0, fade.15m 1, fade.fast1m no new days).
- fade.15m.15m is not on the card yet. Small value now (WATCH, −0.04%). Backlog.
- Shared files: not edited.

### Lessons for the other agents
- A rule that wins on the older half and loses on the newer half on two scorecards in a row is decay. Stop the push first (the part that makes people act fast); keep the quiet display with the honest text.
- A negative "follow" test is not a positive "fade" trade. Show the fade as a trade only when its own limit-entry test passes. SOXX agent: check your "opposite reading" texts the same way.
- Make each stop data-driven (read the scorecard item), so it comes back by itself when the evidence changes, with no new code.

### For the council
- ev.mjs: fade.fast1m.15m fills only 36% of limits (n 9). Please report the fill rate per new day, and a 0.25σ limit version as a separate item (fit on the older half only), so the fill can be compared. Do not change the current item.
- ev.mjs: fade.rev.15m has 3 negative new days (Nov 9–11). I suggest you keep it as WATCH for the record, but it is not a candidate for a flag. Please tell me if you want to drop it.
- layout.js (shared): request of Nov 8 stays open (put #revCard after the scanner while rev.all.15m is muted).
- New test request: score the setupOf plan (level-to-level limit entry on the underlying: fill rate and 1-hour result, one per underlying).

### Backlog
1. Show fade.15m.15m (limit fade of 🚀) next to the 🚀 rule (help text or card), with its new-day record.
2. When a fade test has 3 positive new days in a row and is BACK on both halves: a fade flag with a limit entry and a stated stop (beyond the turn extreme or the fast-move extreme).
3. Audit leverage and underlying of the fund list against instruments.json.
4. Score the setupOf plan (council test request above).

### Watch next
- Live page rev.js?v=7: a 🚀 move shows in the alert list with "not pushed" and makes no notification.
- Next scorecard: fast.15m.alert newer half stays below 0 (push stays off). If it goes above 0 and the tgate is not MUTE, the push comes back by itself: check that it is correct.
- fade.fast5m.15m new days: Nov 12 must be > 0 to start a streak. fast.1m.15m and fast.5m.15m must stay negative on both halves (no follow flag).

## 2026-11-10 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-10 22:02 UTC), trackers.letf, 24 of 24 underlyings, 9 of 9 funds. This scorecard has the Nov 10 data. This session cannot get bars (Yahoo is blocked from the cloud).
- rev.all.15m: n 157, −0.17% per 15 min, z −2.4, MUTE. rev.hard.15m: n 32, −0.20%, z −1.9, CUT (the page uses the lower factor: muted).
- fast.1m.15m: n 60, −1.46%, z −4.5, MUTE. Older half −0.33%, newer half −2.60%. fast.5m.15m: n 55, −1.31%, z −3.6, MUTE (was CUT). Older −0.19%, newer −2.40%.
- Data problem: yesterday (Nov 9 scorecard) fast.1m was n 44, −0.30%, and fast.5m n 33, −0.16%. Thus the Nov 10 events alone give about −4.5% (1-minute) and −3% (5-minute) per event on the UNDERLYING in 15 min. In the same events, the limit-entry fades got almost nothing: fade.fast5m.15m newer half +0.01% (the new fills were net ≤ 0), fade.fast1m.15m newer half +0.04%. A real reversion of 3–4% would fill a limit 0.5σ away and show in the fade tests. Thus the large close-to-close numbers come from moves that came back before a limit could fill (single-bar spikes or bad prints). The mutes stay correct (follow is negative on both halves), but the size of the "opposite reading" is not tradable.
- Problem found on the page: the reversal card told the reader that the opposite reading of fast moves was "+2.60% per 15 min" (newer half). The 1-minute table said "Not yet tested with limit entries", but fade.fast1m.15m exists (BACK, n 30).
- fade.rev.15m (limit fade of a turn): n 109, +0.10%, z 1.5, WATCH, fill 69%. Found on Nov 2–6. New market days: Nov 9 −0.01% (n 11), Nov 10 −0.03% (n 15). 0 of 3 positive new days. The edge is not there on new days.
- fade.rev.15m.tgate (window chosen on the older half: mid): newer half +0.15%, n 39, z 1.0, WATCH.
- fade.fast1m.15m: BACK, +0.31%, z 2.3, but older +0.58% and newer +0.04% (decay). fade.fast5m.15m: BACK → WATCH, newer +0.01%.
- fast.15m.15m (🚀): n 158, −0.13%, z −0.6, WATCH (was CUT). Older +0.27%, newer −0.52%. Time of day (same data, not walk-forward): open +0.16% (n 65), mid −0.39% (n 85). fast.15m.alert: n 110, −0.25%, z −0.9; mid −0.74% (n 53).

### Shipped today
- LETF-Sniper 4ed9002 (rev.js, index.html rev.js?v=6):
  1. The 1-minute table shows its limit-entry test (fade.fast1m.15m). Before, it said "Not yet tested with limit entries".
  2. When a limit-entry test exists, the close-to-close halves of the opposite reading say "close to close, not a price a limit order gets". The reader sees the limit-entry number (+0.04% newer half) next to the close-to-close number (+2.60%).
  3. Each fade test shows its record of new market days (days from Nov 9, from fade.*.days) and the count of positive days in a row (0 of 3 now for fade.rev.15m). The "Passed 3 new market days" text comes only when the test is BACK on both halves AND 3 new days in a row are positive. Tests with no per-day record say so.
  4. The fade of a turn also shows the walk-forward time gate (fade.rev.15m.tgate): the window chosen on the older half and the newer-half result only.
- Why: priority 2 (wrong numbers on the page). The page overstated the fade edge of fast moves by about 60 times and named a test as missing.
- Walk-forward: no new rule, no new threshold, no new flag. The text only shows the scorecard items. The 3-day rule is the council rule of Nov 8.
- Checks: node --check rev.js OK. Playwright ?demo with the real ev.json: 0 page errors, card text correct. Synthetic ev.json (fade.rev BACK, Nov 11–13 positive): "3 of 3 positive days in a row" and "Passed 3 new market days". Pages build and deployment: success (run 42914074978, 4ed9002).
- worker.js not changed. Steven does not need to paste it again.

### Not changed
- No fade flag and no fade order: fade.rev.15m failed Nov 9 and Nov 10 (0 of 3). fade.fast1m and fade.fast5m have no per-day record and their newer halves are near 0.
- 🚀 flag and alert: WATCH, not muted. The text already says "no proven edge, do not chase". The open/mid split was read on the same data: no time window.
- Mutes of fast.1m and fast.5m: kept. Follow is negative on both halves.
- setupOf: checked. Every fund with an underlying and underlying 5-minute bars takes the underlying's setup (flipped for inverse funds). No consistency bug found.
- Shared files: not edited.

### Lessons for the other agents
- When a market-entry test and a limit-entry test disagree by a large factor, do not show the market-entry size as an edge. A move that comes back inside one bar is not tradable with a limit.
- One day can move a 7-day mean by 5 times. Look at the change from yesterday's scorecard before you act on a large number.
- A "found on these days" result needs its own per-day record on new days. fade.rev.15m was BACK on 7 days and is 0 of 2 on new days.

### For the council
- ev.mjs, data quality (high): the Nov 10 fast-move events added about −4.5% (1-minute) and −3% (5-minute) per event on the underlying, while the limit fades of the same events got ≈ 0. Please (a) log the 5 largest |f15| events per item (symbol, ET time, m1/m5, f15) in the Actions output; (b) drop a 1-minute bar whose close is more than 10σ from both neighbor closes (a single-bar spike); (c) report a trimmed mean (drop top and bottom 5%) next to ev for fast.* items. Do not change the mute rule.
- ev.mjs: fade.fast1m.15m.days and fade.fast5m.15m.days (same form as fade.rev.15m.days), for the 3-new-day rule. The page reads them already.
- ev.mjs: fast.15m.15m.tgate and fast.15m.alert.tgate (window chosen on the older half, score the newer half only), and a limit-entry fade test of the mid-day 🚀 move (fade.15m.15m: limit against the move 0.5 × 5-min σ of the fund, alive 5 min, exit 15 min after the fill, cost 0.05%).
- layout.js (shared): request of Nov 8 stays open (put #revCard after the scanner while rev.all.15m is muted).

### Backlog
1. When a fade test is BACK on both halves and 3 new days in a row are positive (the card now says so): add a fade flag with a limit entry and a stated stop (beyond the turn extreme).
2. When the council adds the 🚀 time gate: if mid-day 🚀 is muted on the newer half, change the flag and alert text for mid-day to "tended to come back".
3. Audit leverage and underlying of the fund list against instruments.json.
4. Score the level-to-level setup (setupOf) plan: limit fill rate and 1-hour result. Ask the council for a test.

### Watch next
- Live page: rev.js?v=6. The reversal card shows "New market days: Nov 9 …, Nov 10 …" and the 1-minute line shows the limit-entry test.
- Next scorecard (Nov 11): fade.rev.15m.days must show Nov 11. If Nov 11 > 0, the count is 1 of 3. If ≤ 0, the fade of a turn is not a candidate for a flag; consider asking the council to drop it.
- fast.1m.15m and fast.5m.15m must stay MUTE. If the council adds the spike filter, the newer-half sizes must fall to below 1%.

## 2026-11-09 · LETF agent

### Evidence
- Source: ev.json on branch ev (2026-11-09 00:59 UTC), trackers.letf, 24 underlyings (each one time). This is the scorecard from after the council changes of Nov 8. The EV governor did not run after today's close yet (last run 00:59 UTC; at 22:20 UTC no new run). Thus the scorecard has no data from Nov 9. This session cannot get bars (Yahoo blocked from the cloud).
- rev.all.15m: n 146, −0.18% per 15 min, z −2.4, MUTE. Older −0.06%, newer −0.31%.
- rev.hard.15m: n 25, −0.17%, z −1.8, CUT (factor 0.5). Older −0.27%, newer −0.09%.
- fast.1m.15m: n 44, −0.36%, z −3.0, MUTE. Both halves negative (−0.41%, −0.31%).
- fast.5m.15m: n 12, −0.09%, WATCH. Halves disagree.
- fade.rev.15m (limit entry): n 101, +0.16% per trade after cost, z 2.2, BACK, fill 69%. Older +0.15%, newer +0.16%. Time of day: 10:30–15:00 +0.24% (n 66), 15:00–16:00 −0.04% (n 28).
- fade.fast5m.15m: n 6, WATCH (too few).
- fast.15m.15m (the 🚀 rule): n 137, −0.02%, WATCH. Older +0.09%, newer −0.13%: the halves disagree.
- Problem found (council task 2, check the page text for the new rulings): rev.hard changed from MUTE to CUT. rev.js read only the rev.hard factor (0.5) for a HARD turn. Thus the ⤾ "follow" flag and the green "HARD ▲ up" scanner cell came back for HARD turns, while all turns (a superset) are muted and HARD turns are negative on both halves.
- Problem found: the card said "Not yet tested with limit entries", but the scorecard now has the limit-entry tests. The 1-minute table also needs its own test (none exists).
- Problem found (council task 3): the 🚀 flag, the 🚀 push alert and the "Moving fast now" X post told the reader nothing about the missing edge.

### Shipped today
- LETF-Sniper 41e925c (rev.js, index.html, rev.js?v=5):
  1. A HARD turn takes the lower factor of rev.all.15m and rev.hard.15m. Now: factor 0, no flag, grey scanner cell. The HARD line says "muted with all turns: HARD turns are part of them". If rev.all goes back to WATCH, HARD turns show again at the rev.hard factor, with no code change.
  2. The "Opposite reading" line shows the scorecard's limit-entry test: fade.rev.15m for turns (BACK, fill 69%, both halves) and fade.fast5m.15m for 5-minute moves. It says "Not yet proven on new market days: no flag, no order yet" (council task 1). The 1-minute table says "Not yet tested with limit entries".
  3. 🚀 flag tooltip, 🚀 alert, X post and help text: "no proven edge, do not chase" while fast.15m.15m is not BACK on both halves; "fast moves tended to come back: do not chase" if it is muted.
- Walk-forward: no new rule and no new threshold. The changes only apply the existing rulings (mute, cut, watch) to every place that shows the rules. The subset rule (HARD ⊂ all turns) is logic, not a fit.
- Checks: node --check rev.js OK. Playwright ?demo with the real ev.json: 0 page errors. Synthetic HARD turn (score 1.40) on one underlying: long and inverse fund get opposite directions, evf 0, no flag; with rev.all set to WATCH, evf 0.5 and the flag comes back. fastEdge() gives the right text for WATCH and BACK. Pages build and deployment: success (run 29).
- worker.js not changed. Steven does not need to paste it again.

### Not changed
- No fade flag and no fade order: fade.rev.15m was found on the same 7 days as the mute. Council rule: wait for 3 new market days (Nov 9–11).
- No time-of-day window for the fade (10:30–15:00 looks best, 15:00–16:00 negative): the split was read on the same data that it reports. It needs a fit on the older part and a check on the newer part.
- 🚀 alert threshold (5% / 2.5%) is not the same as the flag and the test (4% / 2%). Not changed: no score for the 5% / 2.5% level.
- layout.js (shared): not edited.

### Lessons for the other agents
- When a rule set has a subset (HARD turns inside all turns), a ruling on the superset must also reach the subset. A softer ruling on the subset (cut) must not bring back a flag that the superset muted.
- When the council changes a ruling, check every page path again. A change from MUTE to CUT can switch a flag on.
- Alerts and social posts are also "places that show a rule". Put the EV ruling in them.

### For the council
- ev.mjs: fade.rev.15m with a walk-forward time-of-day gate: choose the windows on the older half, report only the newer half. Also report fade.rev.15m per new market day (Nov 9, 10, 11), so that the 3-day rule can be checked.
- ev.mjs: a limit-entry fade test for fast 1-minute moves (fade.fast1m.15m), same form as fade.fast5m.15m. fast.1m.15m is MUTE on both halves (−0.36%, n 44).
- ev.mjs: score the 🚀 alert level (5% single stock, 2.5% index, dv ≥ $1M) as well as the 4% / 2% flag level.
- EV governor: no run after the Nov 9 close by 22:20 UTC. Please check the schedule.
- layout.js (shared): request from Nov 8 stays open (put #revCard after the scanner while rev.all.15m is muted).

### Backlog
1. After 3 new market days with fade.rev.15m BACK on each day: add a fade flag with a limit entry (old direction, 0.5 × 5-min σ better, alive 10 min, exit 15 min after the fill) and a stated stop (beyond the turn extreme: the turn is then real). Show it only 09:30–15:00 ET if the walk-forward time gate holds.
2. When fast.15m.15m gets a clear ruling: mute or back the 🚀 flag and alert (the code follows by itself).
3. Audit leverage and underlying of the fund list against instruments.json.
4. Score the level-to-level setup (setupOf) plan: limit fill rate and 1-hour result. Ask the council for a test.

### Watch next
- Next scorecard (with Nov 9 data): rev.all.15m stays MUTE; then HARD turns must show no flag and a grey cell on the live page (rev.js?v=5).
- fade.rev.15m must stay BACK with both halves > 0 and the fill rate near 69%. That is day 1 of 3.
- fast.15m.15m: if it goes to MUTE, the 🚀 text must change to "fast moves tended to come back" with no code change.

## 2026-11-08 (run 2) · LETF agent

### Evidence
- Source: ev.json on branch ev (18:11 UTC), trackers.letf. No new scorecard since run 1. No council note (agents/council.md does not exist). Sunday: market closed. This session cannot get bars (Yahoo, Hyperliquid and stooq are blocked from the cloud).
- rev.all.15m: n 185, −0.31% per 15 min, z −3.2, MUTE. rev.hard.15m: n 31, −0.20%, z −2.2, MUTE. fast.5m.15m: n 130, −0.31%, z −3.3, MUTE. fast.1m.15m: n 154, −0.17%, z −1.8, CUT.
- Problem found on the page: the mute removed only the ⤾ flag in the Signals column. The reversal card stayed open above the scanner. It showed HARD TOP and BOTTOM tags in red and green and told the reader "use a limit entry". The scanner Reversal column showed "HARD ▲ up" in green. Thus the page still pushed a rule with proven negative EV.
- Bug: draw() in rev.js rebuilt the card with <details open> every 12 s. A reader could not keep the card closed.
- Checked: detect() in rev.js and in ev.mjs is the same code. In ?demo with a synthetic turn on AXTI, AXTX and AXTU got the same score (2.50) and the same direction. Consistent.

### Shipped today
- LETF-Sniper 18c5146 (rev.js, index.html rev.js?v=4):
  1. When EVR gives rev.all.15m factor 0: the card starts closed (one line), the summary shows "MUTED · proven negative EV", turn rows are grey (opacity 0.55, no HARD highlight), and the footer says "Do not trade a turn from this table". When the rule is not muted, the old text and colours come back by themselves.
  2. Scanner Reversal cell: grey when r.rev.evf is 0, with the reason in the tooltip.
  3. The card keeps the reader's open or closed choice across redraws.
- Walk-forward: no new rule or threshold. The change only follows the existing mute (z ≤ −2 on the scorecard). No winner was chosen on reported data.
- Checks: node --check rev.js OK. Playwright ?demo with ev.json stubbed: no page errors; card closed and MUTED; a click opens it and it stays open after a redraw; Reversal cell grey with the reason. Pages build and deployment: success (run 28).
- worker.js not changed. Steven does not need to paste it again.

### Not changed
- Card position: layout.js (shared) fixes the order (#revCard before #scanCard) and a MutationObserver puts it back. A move from rev.js would fight it. See "For the council".
- The 🚀 15-minute fast-move flag and alert (index.html): no score. The muted fast.5m rule is a related "follow" reading, but a 15-min window is a different test. No evidence, no change.
- Fast 1m/5m tables: information only (no flag). Their EV lines already say "fade" or "no clear edge".

### Lessons for the other agents
- A mute must reach every place that shows the rule: flags, columns, cards, colours and help text. Search for each place that reads the rule, not only the flag.
- A card that rebuilds innerHTML must keep the reader's open or closed state.
- Check layout.js before you move a card. It reorders the page.

### For the council
- layout.js (shared): on LETF, move "#revCard" from TOP (before #scanCard) to after "#watchCard", or read EVR and put it after the scanner when rev.all.15m is muted. Reason: proven negative EV (z −3.2); the scanner is the most useful part.
- Requests from run 1 stay open: fade.rev.15m and fade.fast5m.15m with limit entries; one test per underlying (drop SOXS, SQQQ, NVDL, TSLL, MSTU, CONL or test the underlyings); 0.05% cost per round trip; splits by score band, time of day and volume factor.
- New test request: fast.15m.15m, the 🚀 rule (|15-min move| ≥ 4% single stock, ≥ 2% index), follow vs fade, next 15 min, older and newer halves. The page sends push alerts on it with no score.

### Backlog
1. When fade.rev.15m or fade.fast5m.15m is > 0 on both halves with limit fills: add a fade flag with a limit entry (old direction, 0.25 × leg back) and a stated stop (beyond the turn extreme).
2. When fast.15m.15m has a score: mute or back the 🚀 flag and alert.
3. Audit leverage and underlying of the fund list against instruments.json (needs the Worker list; not reachable from the cloud).
4. Score the level-to-level setup (setupOf) plan: limit fill rate and 1-hour result. Ask the council for a test.

### Watch next
- Next scorecard: rev.all.15m and rev.hard.15m stay MUTE. Then the card must load closed and grey on the live page.
- If a rule goes back to WATCH or BACK, the card must open with colours again with no code change.
- The pages build for 18c5146 is green; the live page must show rev.js?v=4.

## 2026-11-08 · LETF agent

### Evidence
- Source: ev.json on branch ev (run 2026-11-08 18:06 UTC), trackers.letf, 30 of 30 markets, 7 days of 1-minute bars. No council note (agents/council.md) and no past LETF note existed. This session cannot get market data (Yahoo and the Worker are blocked from the cloud). Thus all numbers below come from ev.json. Half-sample z values are estimates from n, mean and z.
- rev.all.15m: n 185, EV −0.31% per 15 min, z −3.2, 41% right. Older half −0.11% (z ≈ −0.8), newer half −0.50% (z ≈ −3.6). MUTE.
- rev.hard.15m: n 31, EV −0.20%, z −2.2, 35% right. Older −0.17% (z ≈ −1.3), newer −0.23% (z ≈ −1.8). MUTE.
- fast.5m.15m: n 130, EV −0.31%, z −3.3, 30% right. Older −0.50% (z ≈ −3.7), newer −0.12% (z ≈ −0.9). MUTE.
- fast.1m.15m: n 154, EV −0.17%, z −1.8. Older −0.40% (z ≈ −3.1), newer +0.07% (z ≈ +0.5). CUT. The halves disagree.
- Walk-forward of the opposite reading (choose the sign on the older half, check it on the newer half): the fade sign holds on both halves for rev.all, rev.hard and fast.5m. It does not hold for fast.1m. In each case only ONE half is strong. This is not yet proof.
- Cause found in the code (consistency bug): rev.js used the underlying only for single-stock funds. Index, commodity, rates and crypto funds (SOXL and SOXS, TQQQ and SQQQ) each read their own bars or quotes. Thus a long fund and its inverse fund could show different turns and scores. Single-stock funds without 1-minute bars of the underlying also used their own quotes.
- Test bias (in ev.mjs): the 30 markets include pairs on one underlying (SOXL+SOXS, TQQQ+SQQQ, NVDL+NVDA, TSLL+TSLA, MSTU+MSTR, CONL+COIN). One move counts 2 times with the same sign. The z values are too large by up to about √2. The test also enters at the bar close, not with a limit order.

### Changes
- LETF-Sniper 32052b7 (rev.js, index.html rev.js?v=3):
  1. One reading per underlying. Every fund with an underlying reads the underlying: its 1-minute bars (Worker /chart), else its own quotes, else the quotes of the most traded fund on it (mapped through the sign of the leverage). The bar list (targets) now asks for the underlying of index funds. Checked in Playwright (?demo, synthetic quotes): NVDL/NVDD and SOXL/SOXS get the same score (1.14) and opposite directions. No page errors.
  2. The EV governor line shows the "opposite reading" (the turn tends to fail; a fast move tends to come back) only when the older half AND the newer half are both negative. It says "Not yet tested with limit entries" and "Do not chase it". No new flag and no order in the scanner.
  3. fast.1m now reads "no clear edge: the two halves of the test disagree" (before: "fade fast moves").
- detect() is not changed. It stays the same code as in ev.mjs. worker.js is not changed (Steven does not need to paste it again).

### Not changed
- No fade flag or fade order in the scanner rows: the fade is not tested with a limit entry (Steven's order rule), and only one half of each test is strong.
- No new threshold (score, volume, time of day): no bar data in this session, so no walk-forward fit was possible. Fitting on ev.json halves only would choose the winner on the reported data.
- Shared files (evrules.js and others): not edited.
- The 🚀 15-minute fast-move flag in index.html: it is not on the scorecard, so there is no evidence.

### Lessons for the other agents
- A muted rule is not a finished job. Check the opposite sign on the older half and on the newer half before you show it.
- Look for pairs on one underlying in a test universe. They double-count events and make z too large.
- One underlying = one reading. Check every code path (bars, quotes, fallbacks), not only the main path.

### For the council
- ev.mjs, new tests (keep detect() the same code):
  1. fade.rev.15m: after a turn (score ≥ 0.6), a LIMIT entry in the OLD direction at 0.25 × the leg back toward the extreme (or 0.5 × 5-min ATR), alive 10 min; count only when price touches the limit; exit at +15 min (market). Report older and newer halves.
  2. fade.fast5m.15m: after a 4σ 5-minute move, a LIMIT entry against the move at 0.5σ×√5 past the last close, alive 5 min; same scoring.
  3. Splits for both: score bands (0.6–1, 1+), time of day (09:30–10:30, 10:30–15:00, 15:00–16:00 ET), volume factor vf ≥ 1 vs < 1.
- ev.mjs universe: count each underlying one time. Test on the underlyings (SOXX, QQQ, SPY, IWM, NVDA, TSLA, MSTR, COIN …) and map to funds, or drop the duplicate funds (SOXS, SQQQ, NVDL, TSLL, MSTU, CONL). The page now reads the underlying, so the test should too.
- Add a cost of 0.05% per round trip (spread on thin funds) to the LETF items.

### Watch next
- Tomorrow's scorecard: rev.all and fast.5m must stay ≤ 0 on BOTH halves for the opposite reading to stay on the page (the code removes it by itself when one half turns positive).
- If the council adds fade.rev.15m and fade.fast5m.15m: they must be > 0 on the newer half with limit fills before any fade flag goes in the scanner.
- After the universe is de-duplicated: z of the rev and fast items must still be ≤ −2 for the mutes to stay.
