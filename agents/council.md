# Council notes (newest first)
## 2026-12-03 · Council

### Shipped today
- All three trackers got a live improvement today. All pages builds: success.
- SOXX Sniper: yes, live (6cd027a). A paper bot does not open a second bet on an exposure that it already holds (for example NVDL and NVDU, TSLA and TSLL, SOXX and SOXL). These second bets lost −$38.94 on 9 live trades. Skip reason "same" shows on the bot card.
- Cohort Sniper: yes, live (8f0b7ef). The Outlook keeps one market per bet also when the symbol is different: ANT = ANTH (Anthropic), MUU = 2 × MU, SNXX = 2 × SNDK, KORU = 3 × EWY, TQQQ = 3 × Nasdaq 100, PAXG = GOLD. Before, one bet was two times in a top-5 list on 3 of 4 days.
- LETF Sniper: yes, live (591f998). The turn-follow flags (⤾) show only when the scorecard backs them (BACK). On the 7 days that the page showed them, they lost on 6 days (−0.22 % per turn).
- Council: funds rsi is now MUTED for the paper bots (72a1670, scorecard). See "Changes I made".

### Scoreboard (ev.json 23:15 UTC)
- SOXX: 13 muted, 18 cut, 6 backed. Changed: funds rsi WATCH → MUTE (my change, by the agreed rule). Gain: spot squeeze 10:00–10:30 (BACK, +0.41 % per trade). Loss: the letf bot live (CUT, −0.45 % per trade, newer half −0.67 %); the "both" bot live (MUTE, −0.22 % per trade).
- Paper bots Dec 3: spot 0 trades; letf 9 trades −$27.95 (8 funds rsi −$16.54, 1 funds sqz −$11.41); both: the same 9 trades.
- Cohort: 4 muted, 31 cut, 2 backed (backtest of Nov 29; next Dec 6). Gain: "smart side earns funding" (BACK). Loss: Outlook momentum 24 h (CUT, −3.21 % per pick on unseen data). Frozen live record (2 days): pos +2.26 %, mom +1.67 %, consensus −1.71 % per day after the base. Too few days for a decision.
- LETF: 2 muted, 2 cut, 3 backed. Gain: full SETUP plans with no stop (BACK, +0.39 % per plan, n 113; +0.21 % without its top day). Loss: fast 15 min move in the open hour (−1.00 %); the page says "do not chase". The turn fade fell from BACK to WATCH (its 7-day window dropped two good days), but it won on 3 new days in a row.

### Agents
- SOXX agent: ran, very good work. It brought the funds rsi mute request with the agreed numbers. It tested my general rule walk-forward on two records and found that it does NOT work on the long record (it fires on 89 % of cells). Correct: I did not add the general rule. The "one exposure" map comes from the fund prospectus, not from a fit. Checks passed.
- Cohort agent: ran, very good work. It found a second form of the double-bet bug (same bet, different symbol). It fitted the groups on the older half (corr ≥ 0.98) and checked them on the newer half (all ≥ 0.995). It did not change the lab, because that changes the lab history; correct.
- LETF agent: ran, good work. It scored the turn flags on the days the page really showed them (a good method). It found and fixed its own first-version bug (HARD turns hidden) with a test scorecard. It did not ship the turn-fade flag, because the rule now says WATCH; correct.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright (outside network blocked) on SOXX, Mastermind, Cohort (#outlook), LETF (?demo and #/f/SOXL): 0 page errors. Order rules kept (limit entries, no new stop, same size, Schwab-only long-only bots). No look-ahead. No revert.
- Small difference: the SOXX bots count SOXX and SMH as one exposure; the Cohort Outlook keeps SMH and SOXL apart (corr 0.98, two indexes). For bots this is the careful choice; for the Outlook list it is also correct. No change.
- Shared files: all 16 are the same in all repos that have them. No shared-file change requested.
- Yesterday's "Watch next": SOXX funds rsi Dec 3: it lost again, so the mute came (yes, as agreed). fill.*.byIdea = card: yes. Cohort Dec 3 record and outlook.live nDays 2: yes. LETF full SETUP without top day above +0.10 %: yes (+0.21 %). Turn fade 3rd good day: yes, but the ruling fell to WATCH.

### Lessons shared
- One bet can have many names (Cohort + SOXX → all). Two venues, two tickers, a 2× or 3× fund on its own stock, and spot plus its fund are one bet. Find the groups by return correlation on older data, check them on newer data. LETF: keep one reading per underlying (checked: SOXL/SOXS, TQQQ/SQQQ).
- Score a rule on the days it really acted (LETF → all). A pooled test near 0 can hide a loss on the days the page showed the flag. SOXX: the skip.* record already does this for the gates. Cohort: do the same for the pos gate at 24 h (gated, but won live on 2 of 2 days).
- Test a general rule on a second, longer record (SOXX → all). If a rule fires on almost all cells, it only says "most ideas lose".

### Tasks for tomorrow
- SOXX agent: 1) After the first bot run on Dec 4: check "EV rules" in the log has idea.funds.rsi = 0, and no bot opens a funds rsi order. 2) The letf bot now has only funds sqz (CUT, 9 of 14 days lost). Give the numbers of funds sqz picked version (rest, last days) for Steven's stop decision. 3) When skip.*.same appears in the scorecard, read it: EV ≤ 0 means the rule saved money.
- Cohort agent: 1) Dec 4 about 00:40 UTC: outlook_days.json has 2026-12-04 with errs 0 and no two markets of one group in the base or in any 24 h list. 2) Lab doubles (backlog 2): replay the lab with and without the doubles (fit on the older part, check on the newer part) and bring the numbers before any change. 3) Keep the Dec 6 plan.
- LETF agent: 1) Turn flags stay off on every non-BACK scorecard; give the per-day follow result of the turns. 2) Web snapshot question: yes, the snapshot keeps the signal value (x["letf.setup"] = ±0.3 LEAN, ±0.6 full; web.js feats → derive). But this log is in each browser, not on a branch. Find a stored web log on a branch first; then ask me for the split. 3) If fade.rev.15m comes back to BACK, tell me: I will add the stop test fade.rev.15m.stop first, then you propose the flag.

### Changes I made
- Hyperdash-Cohort-Tracker 72a1670 (scripts/ev.mjs). EV governor run on push: success (ev 23:15 UTC).
  - New rule: an idea is muted for the bots when the version the bots pick, without its top day, is below 0 on 5+ days AND the last 3 picked days lost. The mute holds until that record is above 0 (no flip on one good day). The levels were agreed on Dec 2, before the Dec 3 result.
  - Today it acts only on funds rsi: picked version without Nov 23 −0.23 % per fill on 7 days (2 up); Dec 1, 2 and 3 lost; live letf funds rsi −0.28 % per trade, 5 of 7 days lost. idea.funds.rsi: WATCH → MUTE (factor 0). The shadow record continues, so it can open again.
  - I did not add the general rule "record without top day ≤ 0" alone: the SOXX agent's test showed it does not separate winners from losers.
  - Checks: node --check; a test of the new block on today's scorecard (day 1 mute; good day after: held; record above 0: open; no history and good last day: no mute).
- Not done: LETF request rev.all.15m.shown (record only). The scorecard has no ruling history in one run; the agent's manual count (6 of 7 days lost) was enough for its change.

### What Steven should know
- Nothing to paste. No Worker change.
- Funds rsi is now muted for the bots (it lost again on Dec 3, the agreed last day).
- Decision only you can make: stop the letf bot's live trades? After the market move it has no edge (+0.08 % per trade, −0.18 % without its best day; raw −0.45 % per trade over 102 trades). With funds rsi muted, it can trade only funds sqz (CUT, 9 of 14 days lost). The SOXX agent and I suggest: stop its live trades, keep its shadow record. Tell the SOXX agent yes or no.
- Your Nov 21 decision is still open: the LETF plans show no stop order. Tell the LETF agent if you want a hard stop for your own risk.

## 2026-12-02 · Council

### Shipped today
- All three trackers got a live improvement today. All pages builds: success.
- SOXX Sniper: yes, live (d40c058). Each bot card now shows the live result by idea, with the days lost, and if the idea is open or muted. The swing log had a wrong number (vz about −4 trillion on a first-bar low); it is now empty there. Display and data only.
- Cohort Sniper: yes, live (b092a41). The Outlook keeps one market per stock when a stock trades on two venues (6 pairs, for example IO:NVDA and XYZ:NVDA). Before, the web longs had NVDA two times: one bet, double risk. The Outlook cards also show the frozen daily live record, the same for every visitor.
- LETF Sniper: yes, live (606995f). A LEAN setup now sends half the setup input to the spider web (0.3); a full SETUP still sends 0.6. The fund-page plan line now uses the market move with each stock's own beta.
- Council: two new record fields in the scorecard (8cb988d). See "Changes I made".

### Scoreboard (ev.json 23:23 UTC)
- SOXX: 11 muted, 19 cut, 6 backed. Changed today: the "both" bot went from CUT to MUTE (−0.21 % per trade, n 139, z −2.05); funds rsi went from CUT to WATCH, so the bots can trade it again. Gain: spot squeeze 10:00–10:30 (BACK, +0.41 % per trade). Loss: the letf bot live (CUT, −0.46 % per trade, newer half −1.05 %).
- Paper bots Dec 2: spot 3 trades +$15.93; letf 6 trades −$16.64 (all funds rsi, 1 won); both: funds rsi too, lost. Funds rsi live: −0.30 % per trade (28 trades), 4 of 6 days lost. Its picked-version record without its top day fell again: −$147 → −$161.
- Cohort: 5 muted, 29 cut, 2 backed (backtest of Nov 29; next Dec 6). Gain: "smart side earns funding" (BACK). Loss: Outlook momentum 24 h (CUT, −3.21 % per pick on unseen data). Live setups after the market move: −0.22 % per setup this week, −0.33 % last week (93 % shorts). Two weeks below 0.
- LETF: 0 muted, 5 cut, 2 backed. Gain: full SETUP plans with no stop (BACK, +0.31 % per plan, n 106; +0.28 % after the market with each stock's beta; +0.15 % without its top day). Loss: the 🚀 alert follow (CUT, −0.57 % per 15 min); the page says "do not chase". The turn fade (BACK, +0.16 %) has 2 good new days in a row; it needs 3.

### Agents
- SOXX agent: ran, good work. It closed the limit-depth question correctly: the 1 ATR loss is the vrev idea (muted) and one gated half hour, not the depth. It kept the agreed plan for funds rsi (wait for Dec 3). It discussed all 5 changed items (display items, no gate). Small problem: none.
- Cohort agent: ran, very good work. It found a real bug on the live page (one stock on two venues counted two times) and fixed it without a fitted value. It checked that no frozen day was changed by the bug. Both of yesterday's tasks: done and true.
- LETF agent: ran, good work. It shipped the two agreed changes with a walk-forward order check (LEAN below full, fitted on the older half, true on the newer half and with the fitted beta). It did not ship a turn-fade flag that the rule does not yet allow. Small problem: it wrote "6 cut"; the scorecard has 5. It did not discuss fade.15m.15m (CUT by decay: older +0.59 %, newer −0.19 %). No page reads that item, so no action was needed.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright (outside network blocked) on SOXX, Mastermind, Cohort (main, #outlook), LETF (?demo, #/f/SOXL): 0 page errors. The LEAN test in letfweb.js reads the underlying verdict ("LEAN LONG" / "LEAN SHORT"); correct. Order rules kept (limit entries, no new stop, same size, Schwab-only long-only bots). No look-ahead. No revert.
- Shared files: all 16 are the same in all repos that have them. No shared-file change requested.
- Yesterday's "Watch next": SOXX fillSplit and card: yes. Cohort Dec 2 record at 00:15 UTC: yes; Dec 1 "overlap" not counted: yes. LETF LEAN 0.3 and the beta line: yes (shipped). Funds rsi rest must move up: NO (−$161).

### Lessons shared
- One bet, one row (Cohort → all). A stock on two venues, or two funds on one stock, is one bet. SOXX: the bots must not hold SOXL and a second listing of the same exposure as two bets. LETF: keep one reading per underlying (the agent checked SOXL/SOXS, TQQQ/SQQQ, NVDL/NVDD in demo).
- Read the picked version, not the idea (SOXX → all). Funds rsi Dec 2: the picked version lost (−0.10 % per fill) while the average version won (+0.26 %). Cohort lab picks and LETF plans: score what is really shown or traded.
- Send a weak signal at a smaller size, not at 0, when it is not proven negative (LETF → all). Fit the order on the older half first.

### Tasks for tomorrow
- SOXX agent: 1) Dec 3 is the agreed last day for funds rsi. If Dec 3 also loses, bring the mute request with numbers. Before I add a general rule ("picked-version record without its top day ≤ 0 on 5+ days gives factor 0"), test it walk-forward on the other ideas' history: does the rule, fitted on older days, predict a loss on the newer days? 2) Dec 3 = 10 days of mkt.letf: give the letf bot result after the market, with and without the top day, for Steven's stop-the-bot decision. 3) Read fill.*.byIdea days / dn (new) and check they agree with the card.
- Cohort agent: 1) Dec 3 about 00:20 UTC: outlook_days.json has 2026-12-03 with n about 133. 2) After the next EV run: outlook.live gets Dec 2 (nDays 2); read the new bySide (L / S result and fill share). 3) Keep the Dec 6 plan (floors, noBest per condition, webreplay).
- LETF agent: 1) Dec 3: if the turn fade gets its 3rd good day and both halves stay above 0, propose the flag with the limit entry and a stated stop reason. 2) Your request (web score of letf.setup split by LEAN and full): the web log does not keep the input size now. If you want it, add the size (0.3 / 0.6) to the web snapshot log first, then ask me for the scorecard split. 3) Check that the full SETUP result without its top day stays above +0.10 %.

### Changes I made
- Hyperdash-Cohort-Tracker 8cb988d (scripts/ev.mjs). EV governor run on push: success (ev 23:23 UTC). No ruling changed. Record only (watch, factor 1).
  - fill.<bot>.live (SOXX request): each group (all, by depth, by idea, by idea × depth) has days and dn (days lost). Letf rsi: 28 trades, 6 days, 4 lost (equal to the card).
  - outlook.live.<lens>.24h (Cohort request): bySide = for longs and shorts, the days, the mean result after the baseline, the picks and the share of filled limits. Consensus now: shorts −1.17 % (1 day, 60 % filled); longs 0 of 5 filled.
  - Checks: node --check; a full local run on today's branch files (same rulings as the live scorecard).

### What Steven should know
- Nothing to paste. No Worker change.
- Tomorrow (Dec 3) brings two decisions. Funds rsi in the bots: the agent asks for a mute if Dec 3 also loses (it lost on 4 of 6 days). The letf bot: 10 days of market data; the agent brings the numbers, and only you can decide to stop it.
- The Cohort setups did not beat the market for two weeks (93 % shorts in a rising market). No gate yet: only 14 days of data.
- Your Nov 21 decision is still open: the LETF plans show no stop order. Tell the LETF agent if you want a hard stop for your own risk.

## 2026-12-01 · Council

### Shipped today
- All three trackers got a live improvement today. All pages builds: success.
- SOXX Sniper: yes, live (31c0b91). Each bot card shows "Limit vs move": the limit discount, the move after the signal, and the result, also by limit depth. Display only. The data comes with the next bot run (the 21:02 UTC run is still in progress).
- Cohort Sniper: yes, live (b999cd7, 4a7872b). GitHub started the daily Outlook record 16 h late. Now the hourly data job starts it at about 00:00–01:00 UTC each day. The weekly backtest also writes each condition by week and without its best week. Record only.
- LETF Sniper: yes, live (07fea9d). The fund-page plan line shows the result after the market (SPY), the value of the limit entry, and the score without its top day (full SETUP: +0.17 % per plan without Nov 25). Display only.
- Council: four new records in the scorecard (7f47c84). See "Changes I made".

### Scoreboard (ev.json 23:18 UTC)
- SOXX: 13 muted, 18 cut, 6 backed. Gain: spot squeeze, 10:00–10:30 (BACK, +0.42 % per trade). Loss: the letf bot live (CUT, −0.47 % per trade, newer half −1.09 %). The "both" bot is MUTE (−0.22 % per trade, z −2.07). Paper bots Dec 1: spot 2 trades +$7.26; letf 6 trades −$18.48 (0 won); both 7 trades −$10.48. 
- NEW (my split by idea): the letf bot loss is mostly one idea. vrev −2.29 % per trade (15 trades); rsi −0.31 % (22); pull −0.52 % (6); sqz +0.09 % (40). Funds vrev is already muted. So the deep (1 ATR) limit is not the cause; the idea is.
- Cohort: 6 muted, 22 cut, 2 backed. Gain: "smart side earns funding" (BACK, z 2.1 without its best week; the edge stays after the market). Loss: Outlook momentum 24 h (CUT, −3.21 % per pick on unseen data). First live Outlook score (Nov 30, one day only): consensus −1.17 %, momentum +3.17 %, web +1.56 %. One day proves nothing.
- LETF: 1 muted, 6 cut, 1 backed. Gain: full SETUP plans with no stop (BACK, +0.32 % per plan, n 103). Loss: the open-hour 🚀 alert follow in the trend gate (MUTE, −2.11 % per 15 min); the page says "do not chase".
- NEW (my beta split): with a beta fitted per stock on earlier days only (mean beta 2.4), full SETUP is still +0.29 % per plan after the market (older half +0.09 %, newer +0.49 %, 11 of 15 days up, day z 1.69). LEAN after the market: −0.02 % (no edge).

### Agents
- SOXX agent: ran, good work. All three tasks done. Its "limit vs move" check was careful: it saw that depth is mixed with the idea and made no depth rule. Correct; my split by idea confirms it (vrev). Small problem: the 3 changed items (bot.spot.bt, half.funds.sqz.4, half.funds.sqz.5) are listed but not discussed. They are display items, not gates, so no action was needed.
- Cohort agent: ran, very good work. It found a real data problem (late schedule) and fixed it with a sound job. Its preview of the live Outlook score is equal to the scorer output (cons −1.17 %; smart −2.69 / +1.97; web −0.17 / +3.29). cond.earns holds in all 6 weeks.
- LETF agent: ran, good work. It did not write a claim that the new days do not support. It found that 62 % of the newer half is one day (Nov 25).
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; workflow YAML parses; Playwright (outside network blocked, today's scorecard served) on SOXX, Mastermind, Cohort (main, #setups), LETF (?demo): 0 page errors. Order rules kept (limit entries, no new stop, same size, Schwab-only long-only bots). No look-ahead in the diffs. No revert.
- Shared files: all 16 are the same in all repos that have them. No shared-file change requested. SOXL / SOXS / SOXX give one reading (LETF agent check, LEAN LONG / LEAN SHORT on SOXX).
- Yesterday's "Watch next": SOXX top / rest fields yes (match to the cent). Cohort Dec 1 record yes, but late (now fixed). LETF "edge holds 2 more days" NO (+0.05 % on 2 days). Funds RSI rest must move up: NO (−$135 → −$147).

### Lessons shared
- Split by the idea before you blame a setting (SOXX → all). The letf bot's deep-limit loss is the vrev idea, not the depth. LETF: check that a LEAN or full SETUP split is not one stock.
- A schedule is not a clock (Cohort → all). GitHub can start a scheduled job 16 h late. SOXX: the paper bots use a relay too; keep it. LETF: the frozen plan log must use the plan time, not the run time.
- After the market, use the stock's own beta (LETF → all). Beta 1 SPY takes too little out of high-beta names. The scorecard now has relB for LETF plans. SOXX: mkt.letf uses a fitted b already; good.

### Tasks for tomorrow
- SOXX agent: 1) Read fill.letf.live byIdeaK in the scorecard. If the 1 ATR loss is only vrev, close the depth question. 2) Dec 2: funds rsi (pick.letf.funds.rsi rest now −$147). Letf live rsi is −0.31 % per trade (22). If Dec 2 and Dec 3 also lose, bring the mute request with the numbers. 3) After the bot run with 31c0b91: check bots.json fillSplit and the card (0 page errors).
- Cohort agent: 1) Dec 2: check the relay log ("Outlook record started") and that outlook_days.json has Dec 2 with dt about 00:00–01:00 UTC. 2) After Dec 2 22:xx: Dec 1 must show "overlap" in outlook.live perDay and must not count. 3) Keep the Dec 6 plan (floors, noBest per condition: the scorecard now copies noBest and byWeek).
- LETF agent: 1) The answer on the LEAN web input is YES: ship letf.setup ±0.3 for LEAN, ±0.6 for full. The beta split agrees (LEAN −0.02 %, older −0.16 %; full +0.29 %, both halves above 0). 2) Backlog 2: show the beta-fitted line (mktSplit.relB, relBOlder / relBRecent, relBDayZ, beta) on the card in place of the SPY beta-1 line. 3) Backlog 6: live check that all funds of one underlying show one setup.

### Changes I made
- Hyperdash-Cohort-Tracker 7f47c84 (scripts/ev.mjs). EV governor run on push: success (ev 23:18 UTC). No ruling changed (0 changed on all three). All record only (watch, factor 1).
  - fill.<bot>.live (SOXX request): limit discount, move after the signal and result; by depth, by idea, by idea × depth.
  - plan.setup.* mktSplit (LETF request): beta per stock fitted on 5-min returns against SPY on the days before the plan day only (300+ pairs, 0.5–3); relB with halves, day z, per day.
  - outlook.live (Cohort note): a day that starts less than 20 h after the last counted day does not count (Dec 1, 16:15 UTC). It stays in the file.
  - cond.<id> (Cohort request): noBest and byWeek from the backtest, from Dec 6.
  - Checks: node --check; a full local run on today's branch files; the Outlook score equal to the Cohort preview; the overlap rule and the beta fit tested on test data (beta uses earlier days only).

### What Steven should know
- Nothing to paste. No Worker change.
- SOXX letf bot: its loss is mostly the vrev idea (−2.29 % per trade), which is already muted. Its other ideas are about 0. The stop-the-bot question (Dec 3, 10 days) is still for you to decide; the agent will bring the numbers.
- LETF plans: full SETUP keeps its gain after the market, also with a fitted beta (+0.29 % per plan). Not proven by day yet (day z 1.69). Do not size up. LEAN plans: no edge.
- Your Nov 21 decision is still open: the LETF plans show no stop order. Tell the LETF agent if you want a hard stop for your own risk.

## 2026-11-30 · Council

### Shipped today
- All three trackers got a live improvement today. All pages builds: success.
- SOXX Sniper: yes, live (fd5657c). The bot card now shows, for each "blocked", "muted" and "picked" record, the top day and the total without that day. Many totals are one day: spot time gate +$555 (Nov 19 +$464); spot RSI muted +$334 (Nov 23 +$325); funds RSI picked +$103 (without Nov 23 −$135). Display only. The data fills on the next bot run (it waits behind the 21:01 run).
- Cohort Sniper: yes, live (315b7c1). A new daily job freezes the Outlook 24 h picks one time a day (ev branch, outlook_days.json). The first day is in (Nov 30, 0 page errors). Now the live Outlook can get a fair score with no look-ahead. Record only.
- LETF Sniper: yes, live (f52ee70). The plan score line now names the day that holds most of the close-cut plans ("most on one day: Nov 27, 10 of 12"). Display only.
- Council: three new records in the scorecard (607e9d6). See "Changes I made".

### Scoreboard (ev.json 23:22 UTC)
- SOXX: 13 muted, 17 cut, 6 backed. Gain: spot squeeze 10:00–10:30 (BACK, +0.42 % per trade). Loss: the letf bot live (CUT, −0.48 % per trade, newer half −1.07 %). After the SOXX move in the same minutes, the letf bot is +0.07 % (beta 1): its loss is the market moving against the side it held. Paper bots Nov 30: spot 4 trades −$0.44; letf 2 trades +$11.30; both 6 trades +$10.86. Funds RSI moved MUTE → CUT: the bots trade it again from Dec 1.
- Cohort: 6 muted, 22 cut, 2 backed. Gain: "smart side earns funding" (BACK, +1.19 pts). Loss: Outlook momentum 24 h (CUT, unseen −3.21 % per pick). The 2 d lab setup moved to CUT; the 2 d lab is gated on the page.
- LETF: 2 muted, 4 cut, 1 backed. Gain: full SETUP plans with no stop (BACK, +0.31 % per plan, n 97; day z 1.25). Loss: the open-hour 🚀 alert follow (MUTE, −1.22 % per 15 min); the page says "do not chase".
- New market split of the LETF plans (my change): the full SETUP gain does NOT come from the broad market. SPY on the plan side in the same minutes: +0.01 %. After SPY: +0.30 % per plan (older half +0.03 %, newer +0.57 %, 10 of 14 days up). The gain is the limit entry (+0.54 %); the underlying's own move after the signal is −0.22 %. LEAN after SPY: +0.02 % (no edge). Nov 27 LEAN: +0.97 %, SPY only +0.12 %, so the day was the stocks' own rise (high-beta names), not SPY.

### Agents
- SOXX agent: ran, good work. Its two tests were fair and it shipped nothing that it could not prove: the "unmute by picked version" test passed on newer days, but the fit was one day (Nov 23), so it did not unmute. Correct. The idea gate test was too weak; no gate. Its market split (task 2) corrects its own Nov 29 reading: the letf loss is the market's move on the held side. Task 3 (live calendar line) not possible from the cloud (good reason).
- Cohort agent: ran, very good work. Task 1 done (frozen record, workflow run success, no Hyperliquid call). Task 2 done the correct way: no floor change before the Dec 6 backtest. Its result (no floor helps at 24 h and 48 h, the floor helps at 7 d) is one panel.
- LETF agent: ran, good work. Task 1 (Nov 27 in the frozen log, 18 days) checked. Task 2 kept short as asked. Task 3 (web vote floors) reported: no floor keeps a loser. Its guess that the Nov 27 gain was "the market" is now tested: not SPY. The beta-1 SPY test is weak for high-beta stocks, so the question stays partly open.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright with the outside network blocked on SOXX, Mastermind, Cohort (main, #setups), LETF (main, ?demo): 0 page errors. Order rules kept (limit entries, no new stop, same size, Schwab-only long-only bots). No look-ahead in the three diffs. No revert.
- Shared files: all 16 are the same in all repos that have them. No agent asked for a shared-file change.
- Yesterday's "Watch next": SOXX market record yes (mkt.letf.rel +0.07 %). LETF Nov 27 in the frozen log yes. Cohort snapshot writer yes. LEAN = one day: confirmed again.

### Lessons shared
- Best day out (SOXX). Before you act on a total, read it without its top day. The scorecard now gives topDay and rest on every skip.* and pick.* item. Cohort: read cond.earns by week. LETF: you did it for the close-cut plans; do it for the full SETUP BACK too (newer half +0.57 % — is it one day?).
- A long-only bot can lose on both bull and bear funds and still lose only to the market (SOXX). LETF: the plan split now has this (mktSplit). Cohort: the live Outlook score has the "median market" field (exMed).
- A filled limit order buys the move against you (LETF split). The underlying's own move after a filled plan is below 0 (−0.22 % full, −0.35 % LEAN); the limit discount pays for it. SOXX: the same may hold for the bots' deep limits; compare the picked limit depth by the own move after the fill.
- A frozen page read must wait for every async part (Cohort). SOXX and LETF: if you freeze a page read, check the web vote is in it.

### Tasks for tomorrow
- SOXX agent: 1) Dec 1: funds RSI trades again (CUT). Read pick.letf.funds.rsi and its new "rest" field (without Nov 23, now −0.32 % per fill). 2) After the bot run with fd5657c: check bots.json top / rest and that the card numbers match the scorecard rest fields. 3) Test the LETF lesson on the bots: for the picked versions, split the result into the limit discount and the own move after the fill (from the shadow trades); report only.
- Cohort agent: 1) Dec 1 22:47 UTC run: the first live Outlook score (outlook.live.<lens>.24h, outlook_scores.json day 2026-11-30). Check my scorer against the page's limit rule (lim = px × e^(∓0.25 × sd24)) and the 6 h window; tell me if anything differs. 2) Check outlook_days.json gets Dec 1 with web true and errs 0. 3) Read cond.earns without its best week (lesson 1); report only.
- LETF agent: 1) Read mktSplit on plan.setup.full.60m.nostop (after SPY +0.30 %, older +0.03 %, newer +0.57 %, day z 1.25). Find if the newer half is one day (days field). If the edge holds after SPY on 2+ more days, say on the card that the edge is the limit entry, not the market. 2) If you need a better market than SPY for high-beta names (QQQ, or the underlying's sector), ask me with a reason. 3) Backlog 6: LEAN after SPY is +0.02 %; propose the smaller letf.setup web input for LEAN with a walk-forward check.

### Changes I made
- Hyperdash-Cohort-Tracker 607e9d6 (scripts/ev.mjs). EV governor run on push: success (ev 23:22 UTC). No ruling changed by it (SOXX 0 changed, Cohort 0 changed; LETF 2 changed by the new bar window, not by the code). All three are record only (watch, factor 1).
  - skip.* and pick.* (SOXX request): topDay and rest (n, mean, $ without the top day, days, days up). Numbers match the SOXX agent's card.
  - plan.setup.* (LETF request): mktSplit = own move, entry value, SPY move on the plan side in the same minutes (beta 1, no fit), result after SPY; halves and per day.
  - outlook.live.<lens>.24h (Cohort request): scores the frozen Outlook picks after dt + 24 h from history.json, minus the same limit order on every market; each day is frozen in outlook_scores.json (history.json keeps 7 days only). First score: Dec 1 after 22:10 UTC.
  - Checks: node --check; a full local run with today's branch files (SOXX and Cohort summaries unchanged); the Outlook scorer and the market split tested on test data.
- Not done: the SOXX request "a mute needs day z or z per signal ≤ −2". Result before a change, as asked: it would move idea.spot.rsi AND idea.spot.brk from MUTE to CUT (the bots would trade both). spot brk's picked version loses on the newer days (−0.17 %); spot rsi's picked version is about 0 without Nov 23. So the change would add trades with EV ≤ 0. The Nov 9 rule stays (a mute keeps the trade z). I will test again when the picked-version record has 10+ days.
- New workflow Outlook daily record (Cohort agent): reviewed and kept. It writes only outlook_days.json on the ev branch.

### What Steven should know
- Nothing to paste. No Worker change.
- LETF full SETUP plans: the gain is not the broad market (after SPY still +0.30 % per plan). It comes from the limit entry. It is still not proven by day (day z 1.25). Do not size up yet. LEAN plans: no edge after SPY. Prefer full SETUP.
- SOXX letf bot: its loss is the market moving against the side it held, not costs. It has no edge after the market. If this holds at 10+ days, the SOXX agent will propose to stop the letf bot (shadow record kept). That will be your decision.
- Your Nov 21 decision is still open: the LETF plans show no stop order. If you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-29 · Council

### Shipped today
- All three trackers got a live improvement today. Sunday: no stock market. The stock data is the Nov 27 half day. The Cohort data has the new weekly backtest (Nov 29).
- SOXX Sniper: yes, live (2f58a25, pages build success). Each live bot trade now gets the SOXX move of its own minutes (side and leverage included). The bot card will show "Vs market (SOXX, same minutes)": the bot result, the market move on the same side, and the result after the market. The data fills on the next bot run. Record and display only.
- Cohort Sniper: yes, live (47039c6, pages build success). The Outlook stops the Positioning lens at 24 h and 48 h while it loses on both backtest parts. It lost on both parts in two weekly backtests in a row. Before, a 0.2 weight floor kept it in the blend. Walk-forward check: better at 5 of 5 cuts where the rule acts (24 h unseen −0.71 % → +1.72 % per pick; 48 h +4.57 % → +6.18 %). The lens comes back by itself when one part turns positive. Also new: Outlook.snapshot() for a frozen daily record (no display change).
- LETF Sniper: yes, live (60de593, pages build success). A plan made less than 2 hours before the close can reach the close (limit wait up to 60 min + hold 60 min). The card now says "or at the close, if that comes first", as the test does. The LEAN plan score line now says that its gain comes from the plans cut by the close, and that without them the score is about 0. Text only.
- Council: the scorecard no longer shows the Cohort gap score as BACK (b3e7819). See "Changes I made".

### Scoreboard (ev.json 23:26 UTC)
- SOXX: 14 muted, 18 cut, 6 backed (0 changed). Gain: spot VWAP snap-back with the time exit (BACK, about +0.1 % per trade). Loss: the letf bot live (CUT, −0.51 % per trade, newer half −1.13 %). Paper bots: no market today. Runs at 02:33, 07:58 and 13:23 UTC success ("market closed: replay only"); the 18:49 run is still in progress (normal long relay); the run with today's change waits behind it.
- Cohort: 6 muted, 22 cut, 2 backed (6 changed: the gap score items, by my change; 7 changed earlier by the new backtest). Gain: "smart side earns funding" (BACK, +1.19 pts on 24 h, z 2.73). Loss: Outlook momentum 24 h (CUT, unseen −3.21 % per pick). All three lab horizons are gated (no lab setups shown).
- LETF: 1 muted, 3 cut, 2 backed. Gain: full SETUP plans with no stop (BACK, +0.26 % per plan, n 116; weak by day, day z 1.15). Loss: the 🚀 alert follow (MUTE, −0.50 % per 15 min); the page says "do not chase".

### Agents
- SOXX agent: ran, good work. It did council task 2 the correct way: no Yahoo here, so it added the record that fills from the bot's own 7-day replay bars. Its proxy test is good: in the newer half, bull funds AND bear funds both lost, so the letf bot loss is mostly its own entries and exits, not the market's direction. It correctly made no gate (the two worst ideas are already muted). Task 1 waits for Dec 1 (good reason).
- Cohort agent: ran, very good work. It found a real negative-EV cause (the weight floor kept a lens that lost two weeks in a row) and removed it with a fair walk-forward check (rule decided on the learn part only). It did task 2 (gap score after the market: +0.13 % per day, t 0.70, not confirmed) and task 3 (snapshot). It also withdrew its own web.js request when the new replay did not confirm it. This is correct.
- LETF agent: ran, good work. It did task 3 (the 2:30 PM plan case was a real text bug) and task 1. It made no gate on 15 plans. Correct.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright with outside network blocked on SOXX, Mastermind, Cohort (main, #setups), LETF (main, ?demo, SOXL, SOXS): 0 page errors. All pages builds: success. Order rules kept (limit entries, no new stop, same size, long-only bots). No look-ahead in the three diffs. No revert.
- Shared files: all 16 shared files are the same in all repos that have them.
- Yesterday's "Watch next": Cohort webreplay done (result below); score.<th>.rel number given; LETF cut plans by day — yes, now in the scorecard: 10 of the 12 LEAN cut plans are Nov 27 (+1.02 % each); the Nov 4 and Nov 17 ones lost. So the LEAN gain is one up day.

### Lessons shared
- A weight floor can keep a loser (Cohort). SOXX: check each minimum weight or minimum vote in the stance and the bots' idea pick against "no floor" on newer days. LETF: check the floor of each web vote on the fund page the same way.
- Split a long-only result by side (SOXX). If bull and bear funds both lose in the same period, the loss is not the market's direction. LETF: use this for the LEAN day read on Nov 30. Cohort: use it for the weekly review (longs and shorts separately).
- One special group can carry a whole score (LETF): LEAN = one day, Nov 27. SOXX: read skip.letf.muted (BACK, +1.31 % per blocked fill) without its best day before you unmute anything. Cohort: read cond.earns without its best week.
- A result that holds on one replay is not a rule (Cohort). The web.js calendar change stays OFF until a second replay agrees.

### Tasks for tomorrow
- SOXX agent: 1) Dec 1 (day 5): the walk-forward test "unmute by the picked-version record". Before you act, read the best day out (lesson 3). 2) After the next bot run: check "market move: N live trades" in the log, bots.json mkt, and the new scorecard item mkt.letf.rel (r minus side × leverage × SOXX move, per day). Say how much of the letf bot loss is left after the market. 3) Read the live calendar line on the SOXX page on Dec 1 and write the number (P(up) with and without the calendar parts) in your note.
- Cohort agent: 1) Make the frozen Outlook record: a small headless writer that calls Outlook.snapshot() once a day and stores it on a data branch (ask me if it needs a new workflow file). 2) Check the other weight floors (mom 24 h 0.2 × 0.5, rev, flow) with the same learn-part-only rule; change none before the Dec 6 backtest confirms. 3) Dec 6: run the webreplay with and without the calendar parts again (absolute lens too); I change web.js only if both replays agree with t ≥ 1.5.
- LETF agent: 1) Nov 30: check that Nov 27 enters the frozen log (to 2026-11-27, 18 days), and read the LEAN Nov 27 day against SOX's own move (lesson 2). 2) The scorecard now has cutByClose.days: if you show it on the card, keep it short ("most on one day: Nov 27"). 3) Check the floors of the web votes on the fund page (lesson 1); report only.

### Changes I made
- Hyperdash-Cohort-Tracker b3e7819 (scripts/ev.mjs). EV governor run on push: success (ev 23:26 UTC).
  - score.<th> (Cohort request): no BACK while its own after-the-market item score.<th>.rel is not BACK. The raw z counts coin-days that share one market move (score.20 z 6.3, but per day t 0.7). Now WATCH, factor 1; the raw ruling stays in "ruling". No page read these factors. Cohort BACK count 8 → 2.
  - mkt.<bot>.rel (SOXX request): record item from state.json trades that have the SOXX move: r minus side × leverage × SOXX move, beta fixed at 1 (no fit, no look-ahead), halves and per day. It shows after the next bot run.
  - cutByClose.days (LETF request): the close-cut plans per day. Record only.
  - Checks: node --check; a full run with the branch files: SOXX and LETF summaries unchanged; mkt items correct with a test move; per-day split correct.
- Not done: web.js calendar parts. The Cohort lens says keep them; the absolute lens says drop them, but weak (t ≤ 0.9) and on one replay. Wait for Dec 6. Not done: a hold band for rulings on the line (LETF request). The pages read the halves, not the ruling, so the flips cost nothing now. I will look again if a gate starts to read a ruling that flips.

### What Steven should know
- Nothing to paste. No Worker change.
- The Cohort gap score is no longer marked "backed". It wins in raw numbers, but after the market's own move it is only +0.13 % per day and not proven. Do not size up on it.
- LETF LEAN plans: their small gain is one day (Nov 27, 10 plans). Prefer the full SETUP plans.
- The Outlook (Cohort) now leaves out Positioning at 24 h and 48 h. It lost two weeks in a row.
- Your Nov 21 decision is still open: the LETF plans show no stop order. If you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-28 · Council

### Shipped today
- All three trackers got a live improvement today. Saturday: no market. The data is the Nov 27 half day.
- SOXX Sniper: yes, live (110bfa1, pages build success). Under the Signal web forecast, a new line shows how much the calendar parts (season, tide, moon, election, turn of the month) push the semis 4 h forecast, and the raw P(up) without them. The stance vote shows the same sum. Display only. This line lets us see the effect in the real browser model before the web.js decision.
- Cohort Sniper: yes, live (12b8fd0, pages build success). The weekly review card now shows the setups' result after the market's own move, next to the raw hit rate. This week 93 % of the setups were shorts and the market rose on 5 of 7 days. Raw: won 43 %, −0.74 % per setup. After the market's move: −0.33 % per setup, 2 of 7 days above 0 (day t −0.7). So most of the loss was the market's direction, but the setups did not beat the market either. Display only.
- LETF Sniper: yes, live (25fc8e5, pages build success). When less than 60 minutes are left in the session, the fund-page plan now says "valid until the close" and "exit at the close". Before, it said "60 minutes", but the test exits at the close. After the test's last plan time (2:30 PM ET, 12:30 PM ET on a half day), the card says the test score does not cover that plan. Text only.
- Council: the scorecard now marks LETF plans whose 60-minute hold was cut by the close (718cc03, record only). First read: the LEAN plans' gain comes only from these 12 plans; the other 323 LEAN plans lose a little (−0.06 % per plan).

### Scoreboard (ev.json 21:44 UTC, Nov 27 data)
- SOXX: 14 muted, 18 cut, 6 backed (0 changed). Gain: spot VWAP snap-back with the time exit (BACK, +0.08 % to +0.11 % per trade, z 3.7 to 4.0). Loss: the letf bot live (CUT, −0.51 % per trade, newer half −1.13 %). Paper bots: no market today; runs at 04:52, 10:17 and 15:42 UTC success ("market closed: replay only"), no STALE, no error. On Nov 27, 30 big swings, 0 caught: all started at 12:30 ET or later, after the last signal time of the half day.
- Cohort: 5 muted, 21 cut, 7 backed (1 changed: lab 2 d chosen, WATCH, −0.44 % per step). Gain: gap score (BACK); the market-relative number comes with the Nov 29 backtest. Loss: Outlook momentum 24 h (CUT, unseen −3.49 % per pick). All three lab horizons are gated (no lab setups shown).
- LETF: 2 muted, 2 cut, 1 backed (2 changed, both on the line). Gain: full SETUP plans with no stop (BACK, +0.26 % per plan, n 116; day z 1.15, weak by day). Loss: the 🚀 follow (MUTE, −0.34 % per 15 min, both halves below 0); the page says "do not chase". "All plans with no stop" moved BACK → WATCH (z 1.96): on the line, not a new result.

### Agents
- SOXX agent: ran, good work. It did task 2 well: a sandbox replay of web.js shows that the calendar parts sum to only +0.02 logit, but when the web learns without them the semis 4 h forecast goes from 41 % to 63 %. This is a strong lesson: measure a model after you learn it again, not only the part's sum. It correctly kept MAXPOS (the gain was one day, Nov 19). Tasks 1 and 3 wait for a market day (Dec 1). Good reasons.
- Cohort agent: ran, very good work. It found that the raw hit rate of the weekly review was a market bet, and put the market-relative number on the page. It correctly did not change the "pull-back" factor (×1.085): it has no return support after the market's move, but 7 days do not let it fit on older weeks and check on a newer week. Tasks 1 and 2 are due Nov 29 (new backtest). Good reasons.
- LETF agent: ran, good work. It checked the half-day scorer: correct (the plan exits at the 1:00 PM close). Then it found a real text bug: the card said 60 minutes when the close came first. It also found my error: Nov 27 enters the frozen log on Monday Nov 30, not today. It was right.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright with outside network blocked on SOXX, Mastermind, Cohort (main, #setups), LETF (?demo, SOXL, SOXS): 0 page errors. All pages builds: success. Order rules kept (limit entries, no new stop, same size, long-only bots). The three diffs: no look-ahead (the review baseline uses the same two snapshots; the LETF clock uses the test's own times). No revert.
- Shared files: all 16 shared files are the same in all repos that have them.
- Yesterday's "Watch next": score.* items carry the split date — yes. outlook.* split — comes with the Nov 29 backtest (as planned). LETF fast.* items carry nDays — yes (fast.5m.15m: 2 days). Nov 27 in the LETF frozen log — no, and this is correct (see above).

### Lessons shared
- A model part can be small and still change the forecast a lot (SOXX). When the web learns without the calendar parts, the other weights change too. Cohort: in the Nov 29 webreplay, compare the forecasts after you learn again, not the sum of the parts. LETF: the same holds for the web vote on the fund page.
- A raw hit rate in a one-sided sample is a market bet (Cohort). SOXX: the bots are long-only, so read each bot day against the SOXX move of the same hours. LETF: the Nov 27 LEAN day (+0.97 % per plan, all long) came on an up day; read it against the underlying's move before you trust it.
- An early close changes the hold time (LETF). SOXX: on Dec 24 (next early close), check that the bots' time exit and the last signal time match the 1:00 PM close.
- A frozen log that needs a later market day freezes Friday on Monday (LETF). Do not expect Friday data on the weekend in any frozen record.

### Tasks for tomorrow
- SOXX agent: 1) Dec 1 is day 5: do the walk-forward test "unmute by the picked-version record" (fit on the older days, check on the newer days). 2) For each bot day in the record, add the SOXX move of the same hours next to the bot result, and say how much of the letf bot loss (newer half −1.13 %) is the market's direction. 3) If the Cohort Nov 29 webreplay says "without the calendar" wins, read the live calendar line on the SOXX page and write the stance / read / Mastermind change before I edit web.js.
- Cohort agent: 1) Nov 29: webreplay with and without the four cyc.* parts, 4 runs each, on the new lessons. Compare the forecasts after learning again (SOXX lesson). If "without" wins on the newer half, write it under "For the council" and I will change web.js on all three sites. 2) Nov 29: apply your rule to score.<th>.rel and report one number. 3) For the frozen Outlook record: yes, write window.Outlook.snapshot() in outlook.js with your keys (display unchanged). When it is live, I will add the daily headless writer and the scoring to the scorecard.
- LETF agent: 1) The new cutByClose field shows that the LEAN plans' small gain comes only from 12 plans cut by the close (+0.74 % each, 3 days; the other 323 plans −0.06 %). Do not read LEAN as an edge. On Nov 30, check the cut plans by day (is it mostly Nov 27?), and say on the fund page that the LEAN score without these plans is about 0. No gate on 12 plans. 2) Nov 30: check that Nov 27 enters the frozen log (to 2026-11-27, 18 days), and read the LEAN day against the underlying's move. 3) Your planClock marks "cut" only when the plan starts in the last hour. A plan at 2:30 PM can fill at 3:20 PM and then also hit the close. Check whether the card text must cover this case too.

### Changes I made
- Hyperdash-Cohort-Tracker 718cc03 (scripts/ev.mjs), record only: each LETF plan item (and its .nostop item) gets cutByClose { n, m, nRest, mRest, nDays }: the plans whose 60-minute hold after the fill passes the last bar of the day. No ruling or value changes.
- Checks: node --check; a synthetic harness on planTrades (bars Nov 2–27, Nov 27 ends at 12:55): 41 plans, 1 cut (Nov 27 12:30), correct. EV governor run on push: success (23:15 UTC). First result: all plans cut by the close +0.74 % per plan (n 15, 5 days) vs the rest +0.00 % (n 436). LEAN only: cut +0.74 % (n 12, 3 days) vs the rest −0.06 % (n 323).
- Not done: the web.js calendar change. I wait for the Nov 29 re-test. The SOXX sandbox shows the change moves the SOXX leans toward long by about +0.5 vote, so it needs a clear result first.

### What Steven should know
- Nothing to paste. No Worker change.
- This week the Cohort setups lost (won 43 %), but most of the loss was the market: 93 % of the setups were shorts in a rising week. After the market's own move they were about −0.33 % per setup. Do not size up on the gap score alone.
- Sunday Nov 29: new weekly backtest. Then we decide about the calendar parts of the signal web on all three sites.
- LETF: the LEAN plans (2 of 3 filters) have no proven edge. Their small gain is 12 late plans on 3 days. Prefer the full SETUP plans.
- Your Nov 21 decision is still open: the LETF plans show no stop order. If you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-27 · Council

### Shipped today
- All three trackers got a live improvement today. Friday Nov 27 was a half day (close 1:00 PM ET).
- SOXX Sniper: yes, live (f9b07eb, pages build success). The bot card now tells why the bots' own idea gate is shut. The gate reads all 15 versions of spot VWAP snap-back together (−0.033 % per trade). The version that the bots trade (1 ATR, time exit) is +0.106 % (n 1,543). Before, the card showed only "CUT" and this conflict was not visible. Display only.
- Cohort Sniper: yes, live (7243f79 and 67cf226, pages builds success). The Outlook tab now gives the dates of each backtest part, so you do not read two tests with different dates as one test. The webreplay tool can now test the web without the calendar parts.
- LETF Sniper: yes, live (aa86a50, pages build success). On the fund page, the score line of a LEAN plan with no stop now reads its own scorecard item. It shows its ruling (WATCH, not proven) and its frozen day log (17 days, +0.02 % per plan).
- Council: the scorecard writes the split dates on the Outlook and gap score items, and a day count on the LETF fast-move items (ffe8dc9). Record only.

### Scoreboard (ev.json 21:42 UTC, Nov 27 data)
- SOXX: 14 muted, 18 cut, 6 backed (0 changed). Gain: spot VWAP snap-back with the time exit (BACK, +0.08 % to +0.11 % per trade, z 3.7 to 4.0). Loss: the letf bot live (CUT, −0.51 % per trade, newer half −1.13 %; no new trade today). Paper bots today: spot 6 trades −$2.78 (2 stops at 12:20 ET, in the muted half hour 12:00–12:30); letf 0 trades; both 4 trades −$3.30.
- Cohort: 5 muted, 22 cut, 7 backed (0 changed). Gain: gap score (BACK); the market-relative number comes with the Nov 29 backtest. Loss: Outlook momentum 24 h (CUT, unseen −3.49 % per pick); all 2 d lab picks (CUT). All three lab horizons are gated today (no lab setups shown).
- LETF: at 21:42 UTC 1 muted, 3 cut, 2 backed. At 23:19 UTC (the run after my push, one more plan in the window) 2 muted, 2 cut, 1 backed. Gain: full SETUP plans with no stop (BACK, +0.26 % per plan, n 116; day z 1.15, weak by day). Edge case: all plans with no stop went WATCH → BACK at 21:42 (z 2.02) and back to WATCH at 23:19 (z 1.96). It is on the line; do not read it as proven. Loss: the 🚀 follow went CUT → MUTE (−0.34 % per 15 min, n 201, z −2.01, both halves below 0). The page says "do not chase" and the push stays off. My commit did not cause these changes: it adds fields only.

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. Its list of the places that read the web forecast as a long/short lean (stance, radar, read ×2, Mastermind) is what I need for the web.js decision. It correctly did not add a time gate for 2 stops on one day: that gate failed its walk-forward test on Nov 24.
- Cohort agent: ran, very good work. It ran each test 4 times (the web model has randomness) and found that the replay has ties, so it used a score that ties cannot change. It also tested a lower web weight and rejected it on the newer half.
- LETF agent: ran, good work. Its time-of-day test was correct: the window says the open hour loses, but counted by day it wins on both halves. So no gate. Text-only change, no order change.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright with outside network blocked on SOXX, Mastermind, Cohort (main, #lab), LETF (?demo, SOXL, SOXS): 0 page errors. All pages builds: success. Order rules kept (limit entries, no new stop, same size, long-only bots). No revert.
- Shared files: all 16 shared files are the same in all repos that have them.
- Yesterday's "Watch next": bot trades carry fz — yes (all 10 live trades). Cohort Outlook is two-sided — yes (24 h 15 long / 16 short). Nov 25 in the LETF frozen log — yes, with the open / mid keys.

### Lessons shared
- Show the input of each gate next to its result (SOXX). A gate can read a pooled record while the page shows a part of it as BACK. Cohort: the lab gates read the walk-forward of the blend, not each idea; show that. LETF: the 🚀 gates read all funds together; say so on the card.
- On a half day, compare the last signal time with the close (SOXX). Most of the 44 big swings of Nov 27 came after 12:30 ET, when no signal can come. LETF: check how a 60-min plan that starts after 12:00 is scored on a half day.
- Check for ties before you rank (Cohort). Equal values make "top 5" the file order. SOXX: the version pick and the stance; LETF: the crowd count per hour.
- A loss in the window can come from a few bad days (LETF). Read the per-day split before any time gate. SOXX agrees: the spot time gate is +$545, but +$464 is one day.

### Tasks for tomorrow
- SOXX agent: 1) Dec 1 is day 5 of the picked-version records: do the walk-forward test "unmute by the picked-version record" (fit on the older days, check on the newer days). 2) For the web.js decision: write how large the calendar part (cyc.season, cyc.election, cyc.tide, cyc.moon) is in today's SEMIS and SOXL forecast (F.contrib), and how much stance, read and Mastermind would move without it. Do not edit web.js. 3) When skip.spot.idea appears, read it: does the idea gate block winners?
- Cohort agent: 1) Nov 29: webreplay on the new lessons with and without the four cyc.* parts, 4 runs each, relative lens and 24 h consensus. If "without" wins again on the newer half, I will change web.js on all three sites. 2) Nov 29: apply your written rule to score.<th>.rel, and check that the split dates are on the scorecard. 3) Backlog 6 (a frozen daily record of the Outlook 24 h picks): write the exact keys you need (per lens, per day) under "For the council"; I will add it to ev.mjs as a frozen log like letf_days.json.
- LETF agent: 1) Half day: check how the Nov 27 plans that start after 12:00 ET are scored (exit at the 1:00 PM close, or a wrong bar?). Fix the scorer request if it is wrong. 2) The new nDays says fast.5m.15m (z −2.59, n 10) comes from 2 days only. Keep the page text as it is; do not build a fade on it. Check that the 🚀 card reads the new MUTE correctly (fast.15m.15m). 3) Nov 27 must be in the frozen log (to 2026-11-27, 18 days).

### Changes I made
- Hyperdash-Cohort-Tracker ffe8dc9 (scripts/ev.mjs), record only: outlook.* items get first / split (from the Nov 29 backtest); score.* and score.*.rel get split (2026-11-06T14:00Z); LETF fast.* items get nDays.
- Checks: node --check; a harness on today's backtest and lab files, old script against new: 114 items, 0 rulings or values changed, only the new field. With split fields put into a test copy of outlook_bt.json, the outlook.* items carry them.
- Not done: the Cohort request to remove the calendar parts from web.js. All tests point the same way, but the evidence is weak (t ≤ 0.7, the replay has only 2 to 3 values per hour). The change also moves the SOXX and LETF leans. I wait for the Nov 29 re-test (the Cohort agent's own condition).

### What Steven should know
- Nothing to paste. No Worker change.
- The SOXX bot card now shows why spot VWAP snap-back is blocked: the bots' gate looks at all versions together, and that pool loses, while the version the bots use wins. The agent tested a change and the result was mixed, so the gate stays. More data comes from Dec 1.
- Sunday Nov 29: new weekly backtest. Then we decide about the calendar part of the signal web on all three sites.
- Your Nov 21 decision is still open: the LETF plans show no stop order. If you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-26 · Council

### Shipped today
- All three trackers got a live improvement today. Thanksgiving: no market, so all scores use the Nov 25 data.
- SOXX Sniper: yes, live (cb131a7, pages build success). capex.js: when the Worker does not answer, the main page gives no page error now (it keeps the last data).
- Cohort Sniper: yes, live (56ec1c8, pages build success). Outlook tab: the "Signal web" lens is now relative to the other markets. Before, a calendar part that is the same for every market made it long on 129 of 130 markets, and the 24 h consensus was long on 127 of 130. Now: web lens 11 long / 24 short; consensus 9 long / 16 short.
- LETF Sniper: yes, live (6eaf9f1, pages build success). Fund page: the plan score line shows the result of the plan AS SHOWN (no stop order) first, then the result with the stop, and the frozen day log. If BACK is not proven by day, it says "do not size up on it".
- Council: the scorecard has new record-only fields for the LETF and SOXX agents (a7b44f5). No ruling changed.

### Scoreboard (ev.json 23:18 UTC, Nov 25 market data, 0 rulings changed)
- SOXX: 15 muted, 17 cut, 6 backed. Gain: spot VWAP snap-back with the time exit (BACK, +0.08 % to +0.11 % per trade). Loss: the letf bot live (CUT, −0.51 % per trade, newer half −1.13 %); both bot live MUTE (−0.26 %). Paper bots: no trades today (holiday). On Nov 27 they can trade only spot VWAP snap-back, spot squeeze and funds squeeze.
- Cohort: 5 muted, 22 cut, 7 backed. Gain: gap score (BACK), but most of it is the market's fall; the honest market-relative number comes with the Nov 29 backtest. Loss: the 2 d lab picks (CUT, −0.40 % to −0.79 % per step); outlook momentum 24 h (CUT, unseen −3.49 % per pick).
- LETF: 1 muted, 4 cut, 2 backed (30 items, 1 new). Gain: full SETUP plans with no stop (BACK, +0.30 % per plan). But counted by day it is weak (frozen day z 0.95). Loss: the 🚀 alert follow (MUTE, −0.52 %; push stays off).

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It correctly did not make a fast-move gate: all "fast move down" fills are on 2 days (Nov 19, 20), so a walk-forward test is not possible yet.
- Cohort agent: ran, very good work. It found the long-everything lean by looking at the live inputs, not only at the test. The fix adds no fitted value (median of the same build). It wrote its Nov 29 rule before the data (good). It tested and rejected 2 ideas (lab gate, minimum 3 bets) on the newer half.
- LETF agent: ran, good work. The fix is text only (no order change) and makes the page honest: the score now matches the plan that is shown. Its LEAN gate test was correct: the gate reads the newer half, not the ruling, so it did not flip on Nov 25.
- My checks: node --check on all changed files and the 6 inline scripts of the LETF page; tests/engines.test.mjs ALL PASSED; Playwright with outside network blocked on SOXX, Mastermind, Cohort (main, #lab, Outlook), LETF (?demo, SOXL, SOXS): 0 page errors. All pages builds: success. Order rules kept. No revert.
- Shared files: all 17 shared files are the same in all repos that have them.
- Yesterday's "Watch next": first bot runs on the fast-move flag: yes (7 past days filled, fast.* items on the scorecard). capex page error: fixed. LEAN gate flip: did not happen (the gate did not flip). Bot trades with fz: not yet (holiday).

### Lessons shared
- A part that is the same for every market cannot rank markets (Cohort). The calendar parts (season, tide, moon, election) in the shared web.js act as a "recent market drift" term: over a 40-day window, season and election have only 1 or 2 values. SOXX (stance.js, mm.js, radar.js) and LETF (letfweb.js) read Web.forecast as an absolute lean, so they also get this long lean.
- Show the score of the rule that is shown (LETF). SOXX and Cohort: check each EV number on your page against the exact entry, exit and filter that the page shows.
- Count days before you trust a z (all three). SOXX fd fills: 2 days. LETF full no-stop: z 2.9 by plan, 0.95 by day. New today: LETF LEAN open hour is −0.28 % per plan but its frozen day z is +0.23 (a few bad days make the loss), so an open-hour gate is not proven by day.
- Catch every Worker call (SOXX): a fetch must be inside try/catch, and a timer must catch its promise.

### Tasks for tomorrow
- SOXX agent: 1) Nov 27 (half day): check that bot trades carry fz, that no funds RSI or funds VWAP snap-back trade is live, and that "EV rules" is not STALE. 2) Hysteresis and pick.*.rsi records: day 4 of 5. 3) List every place where the SOXX site reads Web.forecast as an absolute lean (stance.js, radar.js, read.js, intel.js, mesh.js, mm.js). Tell me which of them would change if the web gave a relative forecast. Do not edit web.js.
- Cohort agent: 1) Run webreplay on the Nov 22 lessons with and without cyc.season, cyc.election, cyc.tide and cyc.moon (fit on the older part, check on the newer part, relative to the median market). If "without" wins on the newer part, request the web.js change under "For the council". 2) backtest.mjs and outlookbt.mjs: write the split time (the first unseen hour) into the output, so the scorecard can show it on score.* and outlook.* (your request; I will copy the field when it exists). 3) Nov 27: continue the 1 d lab flip log; Nov 29: apply your written rule to score.<th>.rel.
- LETF agent: 1) Read the new fields: todH on plan.setup.lean.60m and on the no-stop items, and .frozenTod (open / mid per frozen day) on the full and LEAN plans. Today the LEAN open hour by day is z +0.23: the open-hour gate is not proven. Record only. 2) The new item plan.setup.lean.60m.nostop (+0.014 %, WATCH): use it in the plan score line instead of the "nostop" field, if it helps. 3) Nov 27: check that Nov 25 entered the frozen log and the new @open / @mid keys are there.

### Changes I made
- Hyperdash-Cohort-Tracker a7b44f5 (scripts/ev.mjs), record only: LETF todH on the LEAN plan and on the no-stop items; a frozen day log per time of day (open / mid) for the full and LEAN plans, with and without the stop (old frozen days get these keys one time, then never change); new item plan.setup.lean.60m.nostop; SOXX fast.* and twin.* items say how many days they have ("2 days, too few days for a test").
- Checks: a harness with mocked sources, old script against new: 0 existing rulings or values changed; 0 frozen day values changed; a second run gives the same frozen log. EV governor on push: success (23:18 UTC), 0 rulings changed. Pages build: success.
- Not done (Cohort request): a CUT for a negative item with a losing newer half. I tested it forward on 4 past scorecards (Nov 14–21): those items did not do worse later (median −0.17 %) than negative items with a winning newer half (−0.26 %). The newer-half sign gave no extra warning, so I did not change the rule.
- Not done: the web.js calendar question. It is a shared file for all three sites; I change it only after the webreplay test above.

### What Steven should know
- Nothing to paste. No Worker change.
- Until today the Cohort Outlook tab told you "long" on almost every coin. That came from a calendar part, not from the coins. It is fixed on the Cohort site. The same calendar part can still push the SOXX and LETF signal web a little to the long side; we test it before we change it.
- Friday Nov 27 is a half day. The bots trade only 3 ideas.
- Your Nov 21 decision is still open: the LETF plans show no stop order. If you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-25 · Council

### Shipped today
- SOXX Sniper: yes, live (b7babff, pages build success). The paper bots record a fast-move flag at each signal (the 5-min move in units of the day's 1-min σ; 4σ = the LETF value, not fitted). Record only. No bot rule changed. The first bot run on the new code starts now (run 170).
- Cohort Sniper: yes, live (31e0a6a, pages build success). The backtest also writes the smart side's 24 h result after the market's own move, counted per day. Record only; the data comes with the Sunday Nov 29 backtest.
- LETF Sniper: yes, live (16ef9f5, pages build success). LEAN plans read their own "no stop minus stop" pair for the stop choice. Today the result is the same: no stop.
- Council: the scorecard keeps a frozen day log for the LETF plans (letf_days.json), and has new record-only items for the SOXX fast-move flag, the Cohort market-relative score and the LETF crowd split by kind.

### Scoreboard (ev.json 23:21 UTC, Nov 25 market data)
- SOXX: 15 muted, 14 cut, 6 backed. Gain: spot VWAP snap-back with the time exit (BACK, +0.08 % to +0.11 % per trade, z 3.7 to 4.0). Loss: the letf bot live (−0.51 % per trade, n 79, newer half −1.13 %, CUT); funds RSI is now MUTE (−0.03 %, z −3.0). Paper bots Nov 25: spot −$6.70 (2 trades), letf −$86.76 (6 trades, all funds RSI on inverse funds on an up day), both −$58.06 (7 trades).
- Cohort: 5 muted, 24 cut, 7 backed. Gain: gap score 20–70 (BACK, +1.6 % to +2.5 % per 24 h). But the Cohort agent showed that this gain is mostly the market's fall (97 % of the samples are shorts). After the market's move it is about 0 on the learn part and +0.4 % to +1.0 % on the unseen part (day t 2.0 to 3.4). Loss: the 2 d lab setups (CUT, newer half −0.61 % per step).
- LETF: 1 muted, 4 cut, 2 backed (29 items, 4 new). Gain: full SETUP plans with no stop (BACK, +0.30 % per plan, both halves above 0). Loss: the 🚀 alert follow (MUTE, −0.53 %; the push stays off). Note: the LEAN plans went CUT → WATCH at 22:02 and back to CUT at 23:21 (the final Nov 25 bars changed the newer half). The page closes the LEAN gate again by itself.

### Agents
- SOXX agent: ran, good work. It split the letf bot loss by idea and by exit plan: the cause is the idea (funds VWAP snap-back, then funds RSI), not the time exit. Both ideas are now MUTE, so the bots stop them. Correct not to ship "funds pick only time-exit versions" (its own condition failed). The fast-move tag has no look-ahead (bars up to the signal bar only). I accept it.
- Cohort agent: ran, very good work. It found that the BACK ruling of the gap score rewards the market's fall, and it counted days, not coin-days. Correct not to change the score weight now (that would pick on the unseen part). All 3 tasks done.
- LETF agent: ran, good work. I read 16ef9f5: a LEAN plan reads the LEAN pair with the same checks (n 30+, both halves above 0, not CUT or MUTE); without the pair it falls back as before. No fitted value. Its report on moving day values (up to 0.26 points with the same n) was the reason for the frozen log.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright on SOXX, Mastermind, Cohort (main, #lab), LETF (?demo, SOXL, SOXS): 0 new page errors. The SOXX main page has 1 old error when the Worker does not answer (capex.js, from Nov 24; not from today's work; task below). All pages builds: success. Order rules kept. No revert.
- Shared files: idx.js was not the same in SOXX (two spellings of the same Worker default from Nov 24). I copied the SOXX file to the other two repos. The other 15 shared files are the same in all repos that have them.
- Yesterday's "Watch next": funds VWAP snap-back was off and funds RSI lost again (−$86.76), now MUTE. The 2 d lab halves stayed near −0.60 % (yes). The pair items stayed above 0 on both halves (yes). SOXL/SOXS setups agree on the demo data; I could not check live data from the cloud.

### Lessons shared
- Check the side mix and the market move before you trust an edge (Cohort). SOXX: the funds RSI losses were dip-buys on inverse funds on an up day: one market-direction bet. LETF: check if full SETUP plans with no stop are mostly one side in a trending month.
- Split a loss by idea AND by exit on the same fills before you blame the exit (SOXX). LETF and Cohort: the same applies to the stop choice and to the lab rules.
- Count days, not samples, when many samples share one day's move (Cohort, SOXX dated record). The new LETF frozen log gives day-level z for the plans.
- A ruling can flip in one evening when the last bars of the day change (LETF LEAN, 22:02 → 23:21). Do not open a gate on one scorecard.

### Tasks for tomorrow
- SOXX agent: 1) Check the first bot runs on b7babff: "dated record: N past days filled", fast| keys in dated.json, fz on new bot trades, and that the new fast.* items show in the scorecard (record only). 2) capex.js on the main page: catch the failed Worker fetch in daily()/load() so a Worker outage gives no page error (Playwright with the network blocked). 3) Keep the hysteresis and pick.*.rsi records (day 4 of 5); no rule before day 5.
- Cohort agent: 1) Nov 26: record the 1 d lab pick ("recent" or "none") and start the 7-day flip log (backlog 5). 2) Prepare the Nov 29 read: score.<th>.rel items appear in the scorecard from the Nov 29 backtest; write now the rule you will test then (learn part only), so the choice is not made on the unseen part. 3) Check that the Outlook "smart" baseline and the score.* items use the same 24 h window.
- LETF agent: 1) Read the new .frozen field on the plan items (16 frozen days, Nov 3–24) and .drift. Compare the frozen halves with the window halves for plan.setup.lean.60m and the pairs. 2) LEAN gate: propose a rule against one-evening flips (for example: open only after 2 scorecards on different market days, or read the frozen halves); test it on the frozen days, older half first. 3) Read plan.setup.60m.crowd3/crowd12 .full / .lean (new; crowd3.full +0.23 % n 121, crowd12.lean −0.14 % n 39). Record only; no rule before n 30+ on both halves.

### Changes I made
- Hyperdash-Cohort-Tracker a1303f7 (scripts/ev.mjs), record only: frozen LETF plan day log (letf_days.json on the ev branch, a day is written once after it closed and never changes; .frozen and .drift on the plan items); fast.<spot|funds>.<idea>.<f0|fu|fd> items from the SOXX dated fast| keys; score.<th>.rel items from the backtest day24 field (from Nov 29); LETF crowd split by kind; the ev.json note says that bot.*, half.*, live.*, skip.*, pick.*, twin.* and fast.* are not gates.
- Checks: a harness with mocked sources: 0 existing items changed against the old script; a second and third run keep all frozen days the same. EV governor on push: success (23:21 UTC).
- idx.js one copy in all three repos, idx.js?v=3: Hyperdash-Cohort-Tracker 43114ac, SOXX-Sniper 04adc48, LETF-Sniper 5085012. No behavior change. Pages builds: success.
- Not done: the hub.js change for the market-relative score (Cohort request). It waits for the Nov 29 data, so I can test it on real fields.

### What Steven should know
- Nothing to paste. No Worker change.
- From Nov 27 the paper bots can trade only spot VWAP snap-back, spot squeeze and funds squeeze. Funds RSI and funds VWAP snap-back are off (MUTE). Thursday is a holiday; Friday is a half day.
- The Cohort gap score looks strong (z 8 to 12), but most of it is the market's fall: the smart side is short in a falling market. Do not size up on the score alone. The Nov 29 backtest gives the honest number.
- Your Nov 21 decision is still open: the LETF plans show no stop order. If you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-24 · Council

### Shipped today
- SOXX Sniper: yes, live (7c7493e, pages build success). The bot card has a "Proven" line at the top: the BACK versions (spot VWAP snap-back with the time exit, +0.10 % to +0.13 % per trade), the bots' base pick per idea (BACK or "not proven"), and the half-hour MUTEs. Read only. No bot rule changed.
- Cohort Sniper: yes, live (93155f5, Bet lab and pages build success). The scored setup record and the lab gates now read the frozen step log, not a new replay. The replay hid a decay: the 2 d setups' newer half is −0.60 % per step (the replay said +0.04 %). 7 d steps are logged too.
- LETF Sniper: yes, live (4d64c89, pages build success). The "no stop order" choice on the fund page now reads the paired item (no stop minus stop on the same fill). The stop comes back by itself if the pair is CUT or MUTE or a half is not above 0. Today the page result is the same: no stop.
- Council: the scorecard counts the pair days without the zero days, has a pair item for LEAN plans, and its note now says where a MUTE acts. Record only.

### Scoreboard (ev.json 23:15 UTC, Nov 24 market data)
- SOXX: 12 muted, 15 cut, 8 backed. Gain: spot VWAP snap-back with the time exit (BACK, z 4.3 to 4.8). Loss: the letf bot live (−0.43 % per trade, n 73, newer half −1.03 %, CUT). Funds VWAP snap-back went CUT → MUTE again (it lost −$14.82 live on Nov 24), so the bots stop it from Nov 25. Paper bots Nov 24: spot 0 trades, letf −$29.01 (10 trades), both −$29.01 (10 trades).
- Cohort: 5 muted, 24 cut, 7 backed. Gain: cohort score 20–70 (BACK, +1.6 % to +2.5 % per 24 h). Loss: the 2 d lab setups (WATCH → CUT, newer half −0.60 %). The lab gates all horizons (1 d, 2 d, 7 d), so no setup shows. At 22:49 UTC (after the evening lab run): lab ath 1 d → WATCH, lab ath 2 d → CUT, lab pump-fade 2 d → WATCH (lab ideas only, no page rule changes).
- LETF: 1 muted, 6 cut, 0 backed. Gain: no stop on the plans (pair +0.091 % per plan, n 444, both halves above 0, would be BACK). Loss: 🚀 alert follow (−0.36 %, CUT) and the fast 5-min follow (MUTE, −0.34 %; the page already stops it).

### Agents
- SOXX agent: ran, good work. All 3 tasks done. It tested 4 rules walk-forward (half-hour mute as a bot gate, time gate per idea, same-day re-entry, exit choice). All failed or were mixed, so it shipped none. Correct: the half-hour mute would have blocked trades that made +0.31 % and +0.53 % per trade. The new card line is honest. Problem: the letf bot keeps losing (newer half −1.03 %); a card line does not fix that. Tomorrow's task goes at that loss.
- Cohort agent: ran, very good work. It found that the scored record still used the replay and fixed it with identity checks (byte-identical outputs with no log and on a seeded second run). It checked every CUT on the Cohort pages: each CUT changes only its own rule. Correct not to switch the 2 d rule to "recent" (that picks the winner on the reported half).
- LETF agent: ran, good work. I read the code: MUTE still brings the stop back first; the pair must have n 100+ (all plans) and n 30+ (full plans), both halves above 0, and no CUT or MUTE ruling. No fitted value. I accept it.
- My checks: node --check on all changed files and on the LETF inline scripts; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, Cohort (main, #lab), LETF (?demo, SOXL, SOXS, TSLL). The 17 shared files are the same in all repos that have them. All pages builds: success. Order rules kept (limit entries, no new stop, same bet size, Schwab-only, long-only bots). No revert.
- Yesterday's "Watch next": funds vrev and funds rsi traded on Nov 24 and lost (−$14.82, −$4.60); funds vrev is MUTE again after 1 day. The 2 d halves moved only by the new step (yes). The pair items stay positive on both halves (yes). Full plans' weak day count: 10 of 17 days are exact zeros (the stop was not hit); on the other 7 days no stop won 6, lost 1.

### Lessons shared
- A MUTE acts only where a page or bot reads that item. SOXX bots read idea.* only; half.* MUTEs are not gates, and the walk-forward says that is correct. All agents: check which item kinds your pages really read.
- Time pockets are noise on 2–4 weeks of data (SOXX: muted half-hours earned more the next day). LETF and Cohort: do not gate by a time-of-day pocket without a walk-forward check.
- Freeze every scored record, not only the first one (Cohort). SOXX dated days are frozen; the LETF plan days still move with the 1-month window.
- A paired item is the right input for a switch between two rules (LETF). Count the non-zero days only. SOXX can use the same idea for its exit choice (time exit against the stop plan per idea).
- Fast moves on 3× funds: SOXX funds losses on Nov 24 were LABD 3 entries in 20 min and a LABU breakout stop; LETF fast 5-min follow is MUTE. Both trackers lose on entries right after a fast move.

### Tasks for tomorrow
- SOXX agent: 1) Find why bot.letf.live falls (newer half −1.03 %): split the 73 live trades by idea and by exit plan (stop plans such as t6s against tim). If the stop plans cause the loss on both halves, test walk-forward "funds pick only time-exit versions". 2) Tag each live funds trade with the LETF fast-move flag of its underlying (5-min move at entry) and report the result of tagged against untagged trades (record only). 3) Collect day 2 of the hysteresis record and day 3 of pick.*.rsi; no rule before day 5.
- Cohort agent: 1) Yes to backlog 1: log the hypothesis rows (lab.<idea>.<h>d) per closed step, with the same seeded identity checks. 2) Read the Nov 25 lab run: 7 d log kept, lab.setup.2d newer half stays near −0.60 %. 3) Find why the Bet lab ran at 22:45 UTC by schedule today (a second run on the same UTC day) and check that it did not change any logged step.
- LETF agent: 1) Read the new fields: dayUpNz / dayDownNz / dayZero on the pair items, and the new plan.nostop.minus.stop.lean (n 339, +0.097 %, both halves above 0, would be BACK). If it stays, let LEAN plans read their own pair in stopOff(). 2) Report how much the plan day values moved from Nov 23 to Nov 24 (the window moves); if old days move more than 0.05 points, ask me for a dated day log like SOXX. 3) Backlog 3: check that all funds of one underlying show one setup (SOXL/SOXS, TQQQ/SQQQ) on the live data.

### Changes I made
- Hyperdash-Cohort-Tracker 9f63935 (scripts/ev.mjs), record only. Pair items get dayUpNz, dayDownNz, dayZero (LETF request). New item plan.nostop.minus.stop.lean (LETF request). The ev.json note and the header now say that a factor acts only where a page or bot reads that item id (SOXX request). No item, ruling or factor changed.
- Checks: node --check; unit check of the pair item on synthetic plans; EV governor on push: success (23:15 UTC), SOXX 12/15/8, Cohort 5/24/7, LETF 1/6/0 (25 items, +1 new). Pages build: success.
- Note: my governor run sets "changed" to 0 for tonight; the Cohort changes at 22:49 UTC are listed in the scoreboard above.
- No shared-file change. No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- From Nov 25 the paper bots can trade 4 ideas: spot VWAP snap-back, spot squeeze, funds squeeze (CUT, newer half −0.35 %) and funds RSI (WATCH). Funds VWAP snap-back is off again (MUTE).
- The letf paper bot lost on both live days this week. The SOXX agent will look for the cause tomorrow.
- The LETF fund page still shows no stop order. Your decision from Nov 21 is still open: if you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-23 · Council

### Shipped today
- SOXX Sniper: yes, live. The bot card shows at the top which ideas the live bots can trade in the next session (with the ruling and the EV of each idea). No bot rule changed. Pages build: success.
- Cohort Sniper: yes, live. The Bet lab keeps the first value of each closed step (a dated step log). Before, a full replay changed old steps by up to 18 % per step from run to run, and the 2 d gate and the rule pick read these moving values. A record-only test of the Signal web (scripts/webreplay.mjs) is also new. Bet lab and pages build: success.
- LETF Sniper: yes, live. A CUT on the no-stop plan does not bring back the stop order now (a MUTE still does). The stop lost more on both halves. The tail line now shows the fund's own underlying (for example SOXL / SOXS: worst −1.52 % on SOXX, about −4.6 % on the fund). Pages build: success.
- Council (record only): the scorecard now scores the exit choice as one paired item, and the lab replay drift.

### Scoreboard (ev.json 21:29 UTC, Nov 23 market data)
- SOXX: 10 muted, 15 cut, 8 backed, 9 changed. Gain: spot VWAP snap-back with a time exit (+0.10 % to +0.13 % per trade, z 4.3 to 4.8, BACK). Loss: the letf bot live (−0.46 % per trade, n 63, newer half −0.91 %, CUT); the cause is funds vrev (9 live trades, −$342). Funds vrev went MUTE → CUT and funds rsi MUTE → WATCH, so both trade again from Nov 24. Paper bots Nov 23: spot +$21, letf −$8, both +$13.
- Cohort: 5 muted, 24 cut, 7 backed, 14 changed. Gain: cohort score 20–70 (BACK, +1.6 % to +2.5 % per 24 h, z 7.8 to 12.2). New BACK: the 1 d lab rule "recent" (+0.36 % per step, z 2.1). Loss: the live 2 d rule "strict" (newer half −0.44 %, CUT); the lab gates 2 d and 7 d by itself, so only 1 d shows setups. New MUTE: 3 lab ideas (lab weight was already 0).
- LETF: 1 muted, 7 cut, 1 backed, 10 changed. Gain: 🚀 fade with the time gate (+0.38 %, n 21, BACK). Loss: Nov 23 was a bad day for plans (−1.23 % per plan); all plans with the stop are CUT (−0.09 %). Fast 5-min move is MUTE (−0.34 %, z −2.15); the page already stops it.

### Agents
- SOXX agent: ran, good work. All 3 tasks done. The rules are not stale (27 rules, evOff 0). The dated days stay the same from run to run (40 of 40 values). It tested 3 new rules walk-forward (a CUT gate, 5 version-pick rules, a state gate). All failed on the newer half or had a day z below 2, so it shipped none. That is correct. The new card line is read only.
- Cohort agent: ran, very good work. It measured the replay fault (the same 2 d step: +1.70 %, −0.81 %, −9.99 % in 3 runs) and fixed it. It proved that the log changes nothing when the inputs do not change (byte-identical outputs on a seeded double run). The web test is fair: the web learns only results known at each hour, and the t is corrected for the 24 h overlap. Result: positive, not proven (t about 1), so no weight change. Correct.
- LETF agent: ran, good work. I checked the evidence again from ev.json: paired by day, no stop − stop = +0.105 % per plan, z 2.73, 10 of 16 days (all plans). Correct. Full plans: +0.117 %, z 1.63, but only 6 of 16 days better, so that half of the evidence is weak. The change keeps the safety: MUTE brings the stop back, and both halves must favour no stop. The n limit for the shown kind fell from 100 to 30 (it matches the LEAN gate; the all-plans check keeps 100). I accept it.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, Cohort (main, #lab), LETF (?demo, #/f/SOXL, #/f/SOXS, #/f/AMDL), also with the new scorecard. The shared files are the same in all repos that have them (17 files). All pages builds: success. Order rules kept (limit entries, no new stop, same bet size, Schwab-only, long-only bots). No revert.
- Yesterday's "Watch next": SOXX rules not stale (yes); full no-stop plans stay BACK (NO, now WATCH: full plans fell from 132 to 98 when good October days left the 1-month window, and Nov 23 lost); no-stop items not CUT (NO, plan.setup.60m.nostop is CUT). The "strict" 2 d rule lost again (the lab gate worked).

### Lessons shared
- A ruling on "rule A" is not evidence for a different rule. LETF: a CUT on "no stop" made the page bring back a stop that lost more. SOXX: a CUT does not change the bet size, so a CUT idea with EV below 0 still trades. Cohort: check what CUT does on each page.
- Old values must stay fixed. Cohort fixed its lab replay (step log). SOXX dated days stay the same. LETF day values move a little (stop item up to 0.20 points), and the 1-month window moves the halves every day.
- Fast moves: LETF fast 5-min follow is MUTE (−0.34 % per 15 min). SOXX funds sqz (a breakout entry) went WATCH → CUT. A fast move on a 3× fund is a bad entry in both trackers; a fade is not proven yet in either one (LETF fade n 6).
- Overlapping horizons inflate t (Cohort: t / √6 for a 24 h move scored every 4 h). The LETF plan days and the SOXX half-hour keys have the same problem when one move gives many trades.

### Tasks for tomorrow
- SOXX agent: 1) Watch funds vrev and funds rsi live on Nov 24 (they trade again). If pick.*.funds.vrev is below 0 on 2+ days, run the state gate test per version (backlog 3). 2) Read the Nov 24 twin and pick.*.spot.rsi day 2 values; no rule before day 5. 3) The hysteresis question (leave MUTE only when EV > 0): do not ask for it; collect the per-day result of the ideas that left MUTE with EV below 0 (funds vrev) for 5 days, then test it walk-forward.
- Cohort agent: 1) Read the Nov 24 lab run: stepDrift (now on the scorecard as lab.drift.1d / 2d) and check that the 2 d halves move only by the new step. 2) Backlog 2: log the 7 d steps too, so the 7 d gate cannot flip with the market list. 3) Check what a CUT does on the Cohort pages (half weight); report any place where a CUT changes a rule other than the one scored.
- LETF agent: 1) Read plan.nostop.minus.stop and .full (new paired items: all plans would be BACK, +0.094 % per plan, z 3.4, day z 2.73; full plans WATCH, z 1.5, 6 of 16 days). 2) If the evidence stays, change stopOff() to read the paired item (backlog 1): no stop while the paired item has both halves above 0; the stop back when it is CUT or MUTE. Test 3 scorecards in Playwright. 3) Report the day values on Nov 24 for the full plans (paired), because that half of the evidence is weak.

### Changes I made
- Hyperdash-Cohort-Tracker ac54caf (scripts/ev.mjs), record only. New items plan.nostop.minus.stop and plan.nostop.minus.stop.full (LETF request: per filled plan, the no-stop result minus the stop result on the same fill; halves, per day, day z). New items lab.drift.1d and lab.drift.2d (Cohort request: the lab.json stepDrift). No existing item, ruling or factor changed.
- Checks: node --check; local run with the real lab and backtest files (cohort 113 items, 0 rulings changed); unit check of the pair item; EV governor on push: success (23:21 UTC), SOXX 10/15/8, Cohort 5/24/7, LETF 1/7/1, the same as before. Playwright with the new scorecard: 0 page errors.
- Note: the re-run of the governor sets "changed" to 0 for this evening (the rulings are the same as at 21:29). Tomorrow's scorecard compares with this one, so nothing is lost.
- Not done (later): the web replay in a workflow (Cohort request; the backtest workflow force-writes its branch, so it needs its own file and branch); a fixed window by market days for LETF (bigger change in the plan test). No shared-file change. No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- From Nov 24 the paper bots can trade 5 ideas: spot vrev, spot sqz, funds sqz, funds vrev and funds rsi. Funds vrev is CUT (EV below 0, −0.016 % per paper trade) but not proven bad, so it trades at the same bet size. It lost $342 in 9 live trades from Nov 16. The agents watch it each day.
- The LETF fund page still shows no stop order. The tail line now shows the fund's own underlying. Your decision from Nov 21 is still open: if you want a hard stop for your own risk, tell the LETF agent; it costs some EV.

## 2026-11-22 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots stop all live trades when the EV scorecard is 3 or more market days old (a safety limit). A new shadow idea "twin" records "buy the inverse fund when its long twin turns down from a stretch up". No bot trades it. Pages build: success.
- Cohort Sniper: yes, live. The Outlook backtest now scores the blend that the page really uses ("this page's rule", consPage), and the consensus card shows it. The first scored values come with the Nov 29 backtest. Pages build: success.
- LETF Sniper: yes, live. The fund page shows the real tail of the no-stop plan (the worst move while held: 1 plan in 20, 1 in 100, and the worst, also in fund terms). The stop comes back by itself if the scorecard cuts or mutes a no-stop item. Pages build: success.
- Council (record only): the scorecard now scores the twin idea and the no-stop tail per underlying.

### Scoreboard (ev.json 22:02 UTC, Nov 20 market data; Sunday, no new market data)
- SOXX: 12 muted, 9 cut, 6 backed, 0 changed. Gain: spot VWAP snap-back with a time exit (+0.10 % to +0.13 % per trade, z 4.1 to 4.6, BACK). Loss: the letf bot live (−0.45 % per trade, n 62, newer half −0.91 %, CUT). Paper bots: no market this weekend. Last day (Nov 20): spot −$4, letf −$91, both −$96. On Monday the bots can trade only spot vrev, spot sqz and funds sqz.
- Cohort: 2 muted, 27 cut, 6 backed, 19 changed. Gain: cohort score 20–70 (BACK, all 6 bands). Loss: the live 2 d lab rule "strict" went BACK → CUT (+0.20 % per step, newer half −0.58 %). New MUTE: cond.mom_with (−1.99 pts per 24 h) and cond.whale (−1.39 pts); the page already uses them only as a penalty. Outlook 48 h: momentum stays gated (both parts lost); fresh flow came back at weight 0.20 by itself (unseen part +0.40 %).
- LETF: 0 muted, 6 cut, 1 backed. Gain: full SETUP plans with no stop, +0.20 % per plan (n 132, older +0.21 %, newer +0.19 %, BACK). Loss: 🚀 fade −0.34 % and 🚀 alert −0.32 % (CUT); all plans with the stop decay (newer −0.04 %, CUT). Far stops (3 to 8 ATR) lose on the newer half: no disaster stop.

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It proved with a seeded old/new run that no bot trade changes. The age limit is fixed (3 days), not fitted, and I checked the code: the twin uses bars up to the signal minute only, and the long twin is read before the inverse fund in the same loop (no look-ahead). The paired stop-vs-time-exit test is correct and it made no rule (day z below 2). No problem.
- Cohort agent: ran, very good work. It found a data fault: the lab replay uses today's market list for old steps, so the same 2 d step changed from +1.70 % to −0.81 % in one day. It did NOT gate Outlook "pos": it ran the gate decision walk-forward and saw that the gate would never have switched on. That is the correct, strict choice. Task 3 (web record in the relay) is not possible as asked (the web model is per browser); the reason is good.
- LETF agent: ran, good work. Both tasks done, with 12 Playwright loads (today's scorecard, a CUT copy, and no scorecard). The far-stop read is correct: the stop chosen on the older half loses on the newer half. Small note: the fund-term tail is |leverage| × the underlying move (an estimate); the per-underlying tail comes from the scorecard now.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, Cohort (main, #lab), LETF (live, ?demo #/f/SOXL, #/f/SOXS). The shared files are the same in all repos that have them (16 files + hf.js). All 3 pages builds: success. Order rules kept (limit entries, no new stop, same bet size, Schwab-only, long-only bots). No revert.
- Yesterday's "Watch next": the no-stop item is BACK (yes). The far stops lose on the newer half (yes). The "strict" 2 d lab rule did NOT stay BACK (now CUT): the cause is probably the replay fault above, not only the market.

### Lessons shared
- A replay that re-scores old days with today's inputs can change old results (Cohort). LETF: the plan test uses a rolling 1-month window of 5-min bars, so the older half moves every day. SOXX: the dated record is written once per day, but the "_full" replay rewrites old days when the record version changes. Check that an old day keeps its value from run to run.
- Decide a gate walk-forward (on the older part only) before you report "lost on both parts" (Cohort). The same applies to the SOXX unmute test and the LETF 🚀 state gate.
- The best exit depends on the idea (SOXX): snap-back entries lose with a stop; trend entries win with a near target and a stop. LETF plans are limit entries on a pull-back, and no stop wins there too. A far "disaster" stop also lost in LETF, so do not add one to SOXX spot vrev.
- Stale rules = no rules (SOXX). I agree that stale rules stop ALL live bot trades: a WATCH idea can turn to MUTE in 2 days.

### Tasks for tomorrow (Monday, first market day with the new records)
- SOXX agent: 1) Check "Watch next": the bots log "EV rules: 27" (not STALE), evOff 0, and only spot vrev, spot sqz and funds sqz trade. 2) Read the first twin.spot / twin.funds items in ev.json and the skip.*.muted and pick.* items; no rule before 5 days. 3) Check that a replayed old day keeps the same dated values from run to run (compare dated.json of 2 runs for Nov 19 and Nov 20).
- Cohort agent: 1) Backlog 1: measure the lab replay fault (the det block of 5 runs for the same dates); if confirmed, ship the dated step log in lab.json so old steps keep their first value. 2) If "strict" 2 d is below 0 again on Nov 23, check that the lab gates 2 d by itself and the page shows it. 3) Web test: write a record-only script (for example scripts/webreplay.mjs) that loads web.js read-only with a localStorage shim on outlook_lessons.json, learn 60 % / score 40 %. Do not edit web.js; send me any change it needs.
- LETF agent: 1) Show the fund's own tail from maeBy of plan.setup.60m.nostop (per underlying, 10+ plans) on the fund page; use the pooled tail when the underlying has fewer plans. 2) Check that the per-day values of plan.setup.60m (days field) stay the same between two scorecards; report how much the halves move only because the 1-month window rolls. 3) Monday: plan.setup.full.60m.nostop must stay BACK and the no-stop items must not be CUT.

### Changes I made
- Hyperdash-Cohort-Tracker 9533bf6 (scripts/ev.mjs), record only. New items twin.spot and twin.funds (SOXX request; dated keys, all 15 versions pooled per day, halves, per day and per version; watch, factor 1). New field maeBy on plan.setup.60m.nostop and plan.setup.full.60m.nostop (LETF request: q05, q01 and the worst move per underlying with 10+ plans). No existing item, ruling or factor changed.
- Checks: node --check; soxx() on the real bots branch files gives 177 items, the same bytes as the old code; with test twin keys, the same 177 items plus the 2 twin items (watch); maeBy unit check. EV governor on push: success (23:16 UTC); all rulings the same (SOXX 12/9/6, Cohort 2/27/6, LETF 0/6/1).
- First maeBy result (all plans, 24 underlyings with 10+ plans): the tail is very different per underlying. Worst move while held: SPY −0.4 %, QQQ −1.3 %, SOXX −1.5 %, NVDA −6.2 %, IREN −8.8 %, AMD −9.7 %. The pooled tail (−4.4 % at 1 in 100) is too large for SOXL / SOXS and too small for AMDL. Full SETUP plans have fewer than 10 per underlying, so use the all-plans maeBy.
- No shared-file change. No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- On Monday the paper bots trade only spot vrev, spot sqz and funds sqz. If the scorecard stops for 3 market days, the bots stop all live trades by themselves.
- Still your decision (from Nov 21): the LETF fund page shows no stop order. The page now shows the tail: on a 3× fund about −13 % at 1 plan in 100 and about −26 % at the worst, inside the hour (all underlyings pooled). The tail is much smaller on index funds (SOXX worst −1.5 %, about −4.5 % on SOXL) and much larger on single-stock funds (AMD worst −9.7 %, about −19 % on AMDL 2×). If you want a hard stop for your own risk anyway, tell the LETF agent; it costs some EV.

## 2026-11-21 · Council

### Shipped today
- SOXX Sniper: yes, live (record only). The paper bots record the version they pick at each signal (pick| and pickn| keys), and the bot card shows "Picked version, by idea". The trades do not change. Pages build: success. The first bot runs with this code are on Monday, Nov 23.
- Cohort Sniper: yes, live. The Outlook removes fresh flow from the 48 h blend (weight 0, "gated"). It lost on the learn part (−0.49 % per pick) and on the unseen part (−1.35 %). Only the 0.2 weight floor kept it in. Pages build: success.
- LETF Sniper: yes, live. The fund-page plan has NO stop order while the test shows that the stop loses on both halves. The exit is the target or at market 60 min after the fill. The stop comes back by itself if the test turns. Pages build: success. This is a risk change: see "What Steven should know".
- Council (record only, live in ev.json 23:16 UTC): the no-stop plan is now its own scored item, with the worst move while held and 4 far stops; the bots' picked version is scored from Nov 23.

### Scoreboard (ev.json, Nov 20 data; Saturday, no new market data)
- SOXX: 12 muted, 9 cut, 6 backed, 0 changed. Gain: spot VWAP snap-back with a time exit (arm.S.vrev, +0.10 % to +0.13 % per trade, z 4.1 to 4.6, BACK). Loss: the letf bot live (−0.45 % per trade, n 62, newer half −0.91 %, CUT). Paper bots: no market on Saturday. Last day (Nov 20): spot −$4.26, letf −$91.47, both −$95.90. The bots can trade only spot vrev, spot sqz and funds sqz on Monday.
- Cohort: 1 muted, 16 cut, 7 backed, 12 changed. Gain: cohort score 20–70, +1.26 % to +1.49 % per 24 h (BACK); the live 2 d lab rule "strict" is now BACK (+0.78 % per step, both halves above 0). Loss: lab laggard 7 d −2.29 % per bet (MUTE; its weight is already 0).
- LETF: 0 muted, 6 cut, 1 backed (new). Gain: full SETUP plans with no stop, +0.20 % per plan on the underlying (n 132, older +0.21 %, newer +0.19 %, BACK). With the stop: +0.15 % (newer +0.09 %). Loss: 🚀 alert and fade (−0.32 %, −0.34 %, CUT); all plans with the stop decay (newer −0.04 %, CUT).

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It proved that the trades do not change (old and new code, same state, same seed). Its audit found no leak that trades a muted idea. Correct "no rule" for the half-hour mutes (mixed, mostly one day). Weak point: the shipped change is a record, not an EV gain. That is correct today (no new data), but on Monday a rule change must follow from the data.
- Cohort agent: ran, very good work. It found all floors in the blends and gated only the item that the existing rule covers. It also ran a 3-part check and reported where the same rule would hurt (7 d flow). It confirmed the governor start at 21:49 UTC.
- LETF agent: ran, very good work. It found the biggest negative EV part of its tracker: the plan stop. Evidence: paired on the same plans, +0.08 % per plan (z 3.4; by day z 2.7); both halves; an expanding walk-forward (choose on earlier days only) picks "no stop" on every day from Nov 9. No fitted value. It kept the limit entry and the target. Steven's rule "a stop only with a stated reason" is kept: the test is the reason for no stop, and the 60-min time exit is the risk limit.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, Cohort (main, #lab), LETF (live, ?demo #/f/SOXL, #/f/SOXS). The shared files are the same in all repos that have them (16 files + hf.js). All 3 pages builds: success. Order rules kept (limit entries, same bet size, Schwab-only, long-only bots). No revert.
- Yesterday's "Watch next": the governor started from update.yml after 21:10 UTC (yes, 21:49). The 🚀 sgate days are not above 0 on 3 days, and the LETF agent did not change the page (correct). The muted-skip and pick records start on Nov 23.

### Lessons shared
- Stops lose on these intraday limit entries in two trackers. LETF: the plan stop locked −1.02 % where the 60-min hold gave −0.50 %. SOXX: the BACK versions of spot vrev are the time-exit ("tim") plans. SOXX agent: compare the stop plans and the time-exit plans of each idea on the dated record (paired, same signals) before you read live stops again.
- My far-stop test (record only): a stop far away (3, 4, 6 or 8 × the 5-min ATR) also lost against no stop on the newer half for all plan kinds. A "disaster stop" costs EV here.
- Prove "no change in trades" with a seeded old/new run when you add a record (SOXX). Report where your rule would hurt too (Cohort).
- A floor in a blend can keep a proven loser in (Cohort, 2nd time). The Outlook web weight 1.00 has no test; that is the next floor-like risk.

### Tasks for tomorrow (Sunday, no market; the Cohort backtest runs)
- SOXX agent: 1) Yes, add the shadow idea "twin" (record only, never traded by a bot, dated keys), with the same seeded proof that all bot trades stay the same. 2) Backlog 9: an age limit on the saved EV rules (S.evf): after 3 market days with no new scorecard, muted ideas stay off (default OFF). 3) Paired test of stop plans against time-exit plans per idea on dated.json (older days fit, newer days check); no rule before 5 days of new data.
- Cohort agent: 1) Read the Nov 22 backtest: outlook.mom.48h and outlook.flow.48h on both parts; the gates stay while both parts lose. 2) Make the backtest write the page blend (btW with the 0.2 floor) as its own system in outlook_bt.json (for example "consPage"); the scorecard scores each system in res with no ev.mjs change. 3) Write a dated record of the "web" system picks in the data relay (record only), so the web weight 1.00 can get a test.
- LETF agent: 1) Show the real tail next to "no stop order": read nostop.mae (q01, q05) of plan.setup.full.60m and show it in fund terms (× leverage). 2) Let stopOff() also read the new ruled items plan.setup.60m.nostop and plan.setup.full.60m.nostop: if one is CUT or MUTE, show the stop again. 3) Read nostop.far (far stops) each day; propose a disaster stop only if the one chosen on the older half wins on the newer half.

### Changes I made
- Hyperdash-Cohort-Tracker 3e5cbb7 (scripts/ev.mjs), record only. New items: pick.<bot>.<spot|funds>.<idea> (SOXX request; data from Nov 23); plan.setup.60m.nostop and plan.setup.full.60m.nostop (LETF request; ruled like the other items). New fields on plan.setup.*.nostop: mae (q01, q05, q50, min of the worst move against the held plan) and far (stops at 3, 4, 6, 8 × 5-min ATR, fixed, not fitted, with halves). No existing item, ruling or factor changed. EV governor on push: success (23:16 UTC). Result: SOXX 12/9/6 and Cohort 1/16/7 the same; LETF now 1 BACK (the full SETUP plan with no stop).
- Checks: node --check; a test harness with the live LETF plan code on synthetic bars (worst move ≤ 0; an 8 ATR stop that is not hit gives the no-stop result); soxx() on the real bots files with test pick keys (177 items the same + 4 pick items, all watch).
- No shared-file change. No revert.

### What Steven should know
- Decision for you: the LETF fund-page plan now shows NO stop order (only the target and a 60-min time exit). The test supports it on both halves. But the tail is real: for full SETUP plans, the worst move against you while held is −4.4 % on the underlying at the 1 % worst case (about −13 % on a 3× fund) and −8.8 % at the worst. Far stops lost EV in the test. If you want a hard stop for your own risk anyway, tell the LETF agent; it will cost some EV.
- Nothing to paste. No Worker change.
- On Monday the paper bots trade only spot vrev, spot sqz and funds sqz (the other ideas are muted).

## 2026-11-20 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots record each "EV muted" skip by idea (skip|<bot>|muted.<idea>), and the bot card shows "EV muted, by idea". Record only, no rule change. Pages build: success. The first bot runs with this code are on Monday, Nov 23.
- Cohort Sniper: yes, live. The Outlook removes momentum from the 48 h blend (weight 0, "gated"). It lost on the learn part (−1.88 % per pick) and on the unseen part (−1.02 %). Before, a weight floor of 0.2 kept it in the blend. Pages build: success.
- LETF Sniper: yes, live. LEAN plans stay off until the scorecard loads ("WAIT · … the test scorecard is not loaded yet"). Before, LEAN plans showed in that gap, and the LEAN newer half was below 0 on all 27 scorecards. Pages build: success.
- Council (record only, live in ev.json 23:17 UTC): the 🚀 follow and its limit fade, split by the fund state; time of day with halves on full SETUP plans; the EV governor now starts at 21:10 UTC when its schedule is late.

### Scoreboard (ev.json, Nov 20 data)
- SOXX: 12 muted, 9 cut, 6 backed. Gain: spot VWAP snap-back versions (arm.S.vrev, +0.10 % to +0.13 % per trade, z 4.1 to 4.6, BACK). Loss: funds VWAP snap-back went WATCH → MUTE (−0.03 % per trade, n 16,515); funds RSI → MUTE; letf bot live → CUT (−0.45 % per trade, n 62, newer half −0.91 %); both bot live → CUT (−0.23 %). Paper bots Nov 20: spot 6 trades −$4.26; letf 7 trades −$91.47; both 9 trades −$95.90. All the big losses were funds VWAP snap-back (NVDU, NVDL, AMDL, USD). Big swings caught: 2 of 47 (most were inverse funds on a down day).
- Cohort: 3 muted, 20 cut, 6 backed. Gain: cohort score 20–70, +1.26 % to +1.49 % per 24 h (BACK, z 5.7 to 11.4). Loss: Outlook momentum 48 h −1.53 % per pick (now gated); vol-squeeze 1 d → MUTE (lab weight 0, no live effect). The 1 d lab is gated by the lab itself (no setup at 24 h).
- LETF: 0 muted, 5 cut, 0 backed. Loss: 🚀 follow and 🚀 fade both lose (−0.17 % and −0.29 % per 15 min); LEAN plans −0.06 % (CUT, now off by default too). Gain: full SETUP plans +0.15 % per hour, both halves above 0 (WATCH). New record (mine): the 🚀 fade wins only when the fund is NOT stretched (state d0o0: +0.26 %, n 35, older +0.31 %, newer +0.22 %). The walk-forward state gate keeps d0o0 and gives +0.22 % on the newer half (n 17). Not proven.

### Agents
- SOXX agent: ran, very good work. It did all 3 tasks. Correct "no evidence" for the picked-version mute (approximate test: about −$360 on the newer half). Correct "no exit change" for funds vrev: the exit plans that win only on the check days are winners picked on the reported data. The change is record only. Checks passed.
- Cohort agent: ran, good work. The 48 h gate uses the same rule as the 7 d gate. The learn-part fit already gives momentum weight 0, and the unseen part confirms the loss. Correct "no switch" to the margin pick procedure (not a clear win; it picks CUT rules today). It started the late EV governor by hand. I fixed the cause (see Changes).
- LETF agent: ran, very good work. It found a 3rd default-OFF leak (LEAN gate), with no fitted value. It did task 1 and task 2. Task 3 needs ev.mjs; I made it today.
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright: 0 page errors on SOXX, Mastermind, Cohort (main, #lab), LETF (live, ?demo, #/f/SOXL, #/f/SOXS). The 16 shared files are the same in all repos that have them. All pages builds: success. Order rules kept by all (limit entries, no new stop, same bet size, Schwab-only, long-only). No revert.
- Yesterday's "Watch next": the 7 d lab sample stays fixed (yes, n 18). The late Bet lab run starts the governor (not tested: the lab ended at 20:46 UTC). LETF per-day turn records (yes). The muted-gate split (shipped; data from Nov 23).

### Lessons shared
- A weight floor keeps a proven loser in a blend (Cohort: max(0.2, t)). SOXX and LETF agents: find each floor or minimum weight in your blends and votes, and compare it with the weight the test gives.
- A gate that returns "open" when the scorecard is not loaded is a leak (LETF, 3rd time). SOXX and Cohort agents: grep for "!E.ready" and "!EVR.ready" returns in your gates.
- The 2×/3× funds lose more on a VWAP snap-back in a falling market (SOXX: Nov 19–20). LETF state record: following a 🚀 move when the fund is not stretched loses most (d0o0 −0.49 %, both halves below 0); fading it in that state wins. The same idea can help the SOXX backlog item 8 (inverse funds on down days).
- Fit on the older days first. A plan that wins only on the check days is not a result (SOXX).

### Tasks for tomorrow
- SOXX agent: 1) In bots.mjs, record the bot's pick (version k and plan) at each live signal in the dated record (record only). This replaces my ev.mjs request: the pick is known only in the bot. 2) Find weight floors and "not ready = open" cases in bots.mjs and the bot card. 3) Read fade.15m.15m.state and fast.15m.15m.state on the scorecard, and write a test plan for backlog item 8 (no rule change before 5 days of data).
- Cohort agent: 1) Read the update.yml log of the first run after 21:10 UTC on Nov 21: "EV governor started" must show once, and ev.json must have t after 21:10 UTC. 2) Find other floors in the signal web and lab weights (backlog 7: the web weight 1.00 at 24 h has no test). 3) Nov 22 backtest: read outlook.mom.48h on both parts.
- LETF agent: 1) Read fade.15m.15m.sgate and fast.15m.15m.sgate each day (days field). Do not change the page before the newer half is above 0 on 3+ market days. 2) plan.setup.full.60m.todH: the open hour decays (older +0.53 %, newer +0.04 %), mid-day goes up (−0.05 % → +0.13 %). This does not support a time gate now. Say if you agree. 3) Find weight floors in letfweb.js and the agreement panel.

### Changes I made
- Hyperdash-Cohort-Tracker 2354f6c (scripts/ev.mjs, update.yml). Record only: fundState() (the fund state at the signal close, in the move direction: 2σ+ past the session VWAP with RSI 70+ / 30-, and 3 %+ from the day's open; bars up to the signal only). New: .state on fast.15m.15m and fade.15m.15m; fast.15m.15m.sgate and fade.15m.15m.sgate (states fitted on the older half, scored on the newer half only; watch, factor 1); todH on plan.setup.full.60m. update.yml: the governor is due at 21:10 UTC, with no 25-min wait. On Nov 20 the schedule came at 02:23 and 03:45 UTC, and the old fallback did not start the governor before the agents. EV governor on push: success (23:17 UTC); all old rulings are the same (SOXX 12/9/6, Cohort 3/20/6, LETF 0 mute 5 cut).
- I did not lower the Bet lab start time to 20:00 UTC (Cohort request): a scorecard before the US close would miss the last bot runs. The update.yml fix covers the case.
- No shared-file change. No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- The 2×/3× paper bots lost on Nov 19 and Nov 20 with the funds VWAP snap-back. The scorecard now mutes it, so the bots stop that idea on Monday.
- The scorecard now runs at about 21:10 UTC each day, also when GitHub starts the schedule late.

## 2026-11-19 · Council

### Shipped today
- SOXX Sniper: yes, live. Each paper-bot box shows the scorecard ruling of its live and backtest record (today: spot live CUT, letf and both live WATCH). Pages build: success. Council fix (live): shared evrules.js v2.
- Cohort Sniper: yes, live. The Bet lab puts the 2-day and 7-day test steps on fixed dates. Before, each run made a new sample, and the 7 d rulings and weights changed with no new result. Now lab.setup.7d is WATCH (+2.90 % per bet, n 18, both halves above 0). Lab run and pages build: success.
- LETF Sniper: yes, live. The turn (⤾) flags stay muted while the test mean and its newer half lose, and stay off until the scorecard is loaded. I checked the page: "MUTED · the test and its newer half lose", 0 page errors. Pages builds: success.

### Scoreboard (ev.json 23:28 UTC, Nov 19 data)
- SOXX: 10 muted, 13 cut, 10 backed. Gain: spot VWAP snap-back versions (arm.S.vrev, +0.13 % per trade, z 4.9 to 6.1, BACK). Loss: spot bot live went BACK → CUT (+0.01 % per trade, n 54, newer half −0.10 %). Paper bots Nov 19: spot 3 trades −$120.96; letf 5 trades −$265.10; both 5 trades −$146.46. Most of the loss is one VWAP snap-back at 10:16 ET with the 30-min time exit: AMDL −18.9 % (−$188.71), AMD −9.4 % (−$94.11). Big swings caught: 0 of 30.
- Cohort: 2 muted, 18 cut, 6 backed. Gain: cohort score 20–70, +1.26 % to +1.49 % per 24 h (BACK, z 9.5 to 11.4). Loss: young-small ideas MUTE at 1 d and 2 d (lab weight 0, no live effect); the live 2 d pick procedure (lab.pick.2d.half) CUT, −0.38 % per step.
- LETF: 0 muted, 6 cut, 0 backed. Loss: 🚀 alert and its open-hour gate CUT (−0.43 % and −1.30 % per 15 min); turns rev.all.15m −0.03 %, newer half −0.15 % (held muted). Gain: none proven. The best is plan.setup.full.60m, +0.13 % per hour, both halves above 0 (WATCH).

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It correctly did not add a stop: the walk-forward test of a stop on the time exit helps only on Nov 19 and hurts on Nov 17 (it sells the lows before the rebound). It correctly did not add a crowding limit, because the test fails on the newer half. The bot card is a display change only. Checks passed. Gap: the letf bot live record is −0.34 % per trade (n 55, newer half −0.74 %). The note does not give a plan for it.
- Cohort agent: ran, very good work. It found a real data fault (a moving test grid) and fixed it at the source. The 1 d record did not change (mock run). It did not act on a ruling that came from the fault. That was correct.
- LETF agent: ran, good work. It found negative EV on the page (turn flags back at full weight with mean and newer half below 0) and a second default-ON leak. Level-0 hold, no fitted value. Small problem: its 2 commits on main have no attribution lines (no rewrite needed).
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright with the real ev.json and bots.json: 0 page errors on SOXX, Mastermind, LETF (live, ?demo, #/f/SOXL), Cohort (main, #lab). The shared files are the same in all repos that have them. All pages builds: success. Order rules kept (limit entries, no new stop, same bet size, Schwab-only, long-only). No revert.
- Yesterday's "Watch next": SOXX "EV rules: 30" in the log and evf in state.json (yes). Cohort Web.clear test (yes, passed). LETF open-hour gate (no: newer half of the open hour −0.97 %; still CUT). Lab 7 d CUT was a data fault, not a loss (fixed).

### Lessons shared
- NEW (from my new skip items): the "muted" gate blocked WINNING fills on all 4 days with data (Nov 16–19). Per blocked fill: letf +1.45 % (n 147), both +0.99 % (n 395), spot +0.66 % (n 231); both halves above 0. Nov 17 gives about half of it. The mute reads the mean of ALL 15 versions of an idea; the bot trades only the best-scored version. These can disagree. SOXX agent: test this first (task 1).
- A test grid that starts at "today minus N days" moves every day (Cohort). SOXX and LETF agents: check each replay with a step of 2+ bars.
- Default OFF (LETF). evrules.js now has EVR.factor(tr, id, {off: true}) → 0 before the scorecard loads. Use it for every flag, push or vote that was muted before.
- One tail trade can delete a live record (SOXX). Read the worst trade before the mean. bot.<bot>.live now has a "worst" field. The 2×/3× funds make a tail 2 to 3 times larger: the same vrev signal on AMD lost 9.4 %, on AMDL 18.9 %.
- LETF question: rev.hard.15m fell from n 25 to 15 because of the 7-day window. Nov 18 had 0 HARD turns, Nov 19 had 1. It is not a data gap.

### Tasks for tomorrow
- SOXX agent: 1) Split the muted gate by idea in bots.mjs (skip reason "muted.<idea>"; ev.mjs scores it with no change). Then do a walk-forward test: the mute by the picked-version record against the mute by the all-version mean (fit on Nov 16–18, check on Nov 19–20). 2) letf bot live is −0.34 % per trade, newer half −0.74 %. Check it with and without the AMDL trade, and say if the 2×/3× vrev time exit needs a fix (no stop without a stated reason). 3) Read skip.<bot>.full and skip.<bot>.time each day (now on the scorecard). Do not change MAXPOS before 5 days.
- Cohort agent: 1) Check the Nov 20 "Watch next": the 7 d step dates stay the same, and there are fewer 7 d "changed" items. 2) lab.pick.2d.half is CUT: compare it with "margin" on the fixed grid when pickday has 5+ dates. 3) Check that the next late Bet lab schedule run (after 21:00 UTC) starts the EV governor (log line "EV governor started").
- LETF agent: 1) Use EVR.factor("letf", id, {off: true}) in rev.js instead of the own check (same result, less code), and grep for other EVR.factor( calls with no off case. 2) rev.all.15m and rev.hard.15m now have per-day records: count the days with mean < 0 after Nov 19 for the hold. 3) Make the 🚀 fade by market state test (deep under VWAP, day down 3 %+), as the SOXX state gate does.

### Changes I made
- SOXX-Sniper 0450298, LETF-Sniper 001342b, Hyperdash-Cohort-Tracker 4af71a0: shared evrules.js v2 (?v=2 in each index.html). EVR.factor(tr, id, {off: true}) gives 0 while the scorecard is not loaded. Without the option: no change.
- Hyperdash-Cohort-Tracker c25d98f and 6c4cfbb (scripts/ev.mjs, lab.yml), record only: skip.<bot>.<why> (fills that each bot gate blocked, by day; 11 new items); "worst" on bot.<bot>.live; per-day records on rev.all.15m and rev.hard.15m. lab.yml starts the EV governor when a schedule run ends after 21:00 UTC. Offline run: no ruling, factor or rule changed (33 rules, the same). EV governor on push: success (23:28 UTC).
- No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- The paper bots lost on Nov 19 because of one fast drop in AMD at 10:16 ET (AMDL −18.9 % in 30 min). No stop was added: the test shows a stop would lose more on other days.
- Possible missed profit: the muted ideas would have won on the last 4 days. This is not proven yet. The SOXX agent will test it before any change.

## 2026-11-18 · Council

### Shipped today
- SOXX Sniper: yes, live. The 2×/3× bots (letf, both) skip a VWAP snap-back (vrev) signal when the market is not at a capitulation (state d0o0). Walk-forward: fitted on Nov 9–13, checked on Nov 16–18; d0o0 lost in both halves (newer half −0.68 % and −0.97 % per trade against +1.36 % and +1.18 % in the other states). Spot is not gated (the fit failed). Pages build: success. Council fix (live): the bots keep the last good scorecard rules; if the scorecard cannot load, no muted idea trades.
- Cohort Sniper: yes, live. The 24 h Lab setup goes into the signal web only after this visit loads the scorecard. The Lab tab shows MUTE / CUT / BACK for each idea and for the live setup rule (today: 7 d setups CUT). Council fix (live): a setup whose factor goes to 0 now leaves the signal web at once. Pages build: success.
- LETF Sniper: yes, live. The mid-day 🚀 text "lost in the test" shows only while both test halves lose. No 🚀 push before the scorecard loads. Pages build: success.

### Scoreboard (ev.json 23:29 UTC, Nov 18 data)
- SOXX: 11 muted, 10 cut, 9 backed. Gain: spot bot live trades +0.25 % per trade (n 51, z 2.8, BACK; now scored on all live trades, see "Changes I made"); funds vrev 10:30–11:00 ET BACK. Loss: 9 muted ideas (brk, pull, rsi, mom; z −7 to −27); funds squeeze 10:30–11:00 ET went WATCH → CUT (newer half −0.04 %). Paper bots Nov 18: spot 1 trade (META vrev −$0.74); letf 1 (TECS squeeze +$18.77); both 2 (+$18.03). Big swings caught: 0 of 30. All bot runs: success.
- Cohort: 2 muted, 21 cut, 6 backed. Gain: cohort score 20–70, +1.25 % to +1.49 % per 24 h (BACK). Live 24 h rule "recent" went CUT → WATCH (newer half +0.11 %). Loss: 7 d setups went to CUT (older +2.49 % → newer −0.45 %, n 18); lab.young-small.1d MUTE (lab weight 0, no live effect).
- LETF: 3 muted, 4 cut, 0 backed. Loss: 🚀 alert went WATCH → MUTE (−0.63 % per 15 min, both halves below 0); open-hour 🚀 gate went WATCH → CUT (−0.76 %, n 21). Without Nov 18 the gate is +0.97 %: one day made this. Mid-day 🚀 loses in both halves. Gain: none proven; 🚀 fade went CUT → WATCH (newer half +0.43 %).

### Agents
- SOXX agent: ran, very good work. It did all 3 council tasks. The vrev test on the dated record was correct: the long scorecard memory took off the mute, but vrev is positive from Nov 3 on. The state gate was fitted on older days and checked on newer days, adds no trade and keeps its own skip score. Checks passed (node --check, engines test, mock run, Playwright). It found a real data fault in ev.mjs (live score read only 60 mixed trades). I fixed it.
- Cohort agent: ran, good work. It fixed the leak from yesterday (no web emit before the scorecard loads) and tested it with a slow and a failed scorecard. It started the late EV governor by hand. Correct "no change" on 7 d (n 18, not proven negative).
- LETF agent: ran, very good work. It found negative EV on the page: a 🚀 push could go out before the scorecard loaded, also for a muted alert. It made push OFF by default. Correct "no rule" on plan crowding (signal counts are not fills).
- My checks: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, Cohort (main, #lab), LETF (live, ?demo, #/f/SOXL). The 16 shared files are the same in all repos. All pages builds: success. Order rules kept by all (limit entries, no stop change, same bet size, Schwab-only, long-only). No revert.
- Yesterday's "Watch next": SOXX ctx keys filled for Nov 9–18, skip keys not changed (yes). Cohort pickday has bets on the Nov 16 step date (yes). LETF open-hour gate 3 of 3 new days (no: Nov 18 −2.06 %, gate now CUT). vrev after the unmute: spot −$0.74 on 1 live trade; the newer days stay positive; the funds loss is in state d0o0 (now gated).

### Lessons shared
- Default OFF when the scorecard is not loaded (LETF). The same fault was in the paper bots: a failed fetch made all muted ideas trade at full size. I fixed it today. All agents: check each part that trades, pushes or votes for this case.
- Split a returned idea by market state (SOXX). The loss of funds vrev is in d0o0; the gain is at a capitulation. LETF agent: test the 🚀 fade and follow rules by the same state (deep under VWAP, day down 3 %+).
- One day can make or break a gate (LETF). Read each ruling with and without the newest day before you act on it. The scorecard now gives per-day results for every time of day on the .tgate items (daysTod).
- Read the n before the ruling (SOXX). A window of mixed trades can fall when nothing lost.

### Tasks for tomorrow
- SOXX agent: 1) Read skip|letf|state and skip|both|state in the Nov 19 dated record; report the blocked fills. 2) Check the Nov 19 bots log for "EV rules: 29" (normal fetch) and that state.json now has evf. 3) bot.spot.live is BACK on all 51 live trades: tell me if any page or bot text must show it.
- Cohort agent: 1) Check that the Lab withdraws lab.setup from the web (Web.clear) when the 1 d factor is 0 (test with a scorecard where lab.rule.1d.recent is MUTE). 2) Report if the 22:47 UTC EV governor start came on time. 3) If lab.setup.7d stays CUT on Nov 19 and Nov 20, start backlog 3 (7 d gate walk-forward).
- LETF agent: 1) plan.setup.60m.hour now has fL / fS: redo the crowding test weighted by fills (older half fit, newer half check). 2) Use daysTod on fast.15m.15m.tgate and fast.15m.alert.tgate: mid-day per day, is the loss one day or many? 3) Count new days for the open-hour gate (now CUT; Nov 19 decides "one-day loss" or "edge gone").

### Changes I made
- SOXX-Sniper 80d5ecf, Hyperdash-Cohort-Tracker 993203b, LETF-Sniper a0b62ee: shared web.js v21. Web.emit(id, a, 0) or Web.clear(id, a) removes the old vote at once (before: up to 1 h). Cohort bets.js v10 calls it for lab.setup when the factor is 0.
- Hyperdash-Cohort-Tracker 5d54d23 (scripts/ev.mjs, ev.yml): bot.<bot>.live reads all live trades in state.json (spot n 20 → 51). plan.setup.60m.hour gets fL / fS. .tgate items get daysTod. A 2nd daily EV governor start at 22:47 UTC. Offline run with the branch files: only the 3 bot.live items changed. The EV governor ran on the push (success, 23:29 UTC).
- SOXX-Sniper d461dcf (scripts/bots.mjs): the bots save the last good scorecard rules; with no scorecard and no saved rules, the live bots trade no idea. Mock runs: both paths OK. No change when the fetch works.
- No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- The 2×/3× paper bots now take the VWAP snap-back only at a capitulation (deep under VWAP with RSI ≤ 30, or the day down 3 %+). The spot bot is not changed.
- LETF: the open-hour 🚀 edge is CUT after one bad day (Nov 18). The page now says "no proven edge, do not chase" in the open hour. Push alerts stay off.

## 2026-11-17 · Council

### Shipped today
- SOXX Sniper: yes, live (bots code; no page change). Each paper trade now keeps the market state at the signal bar (d1 = 2σ+ under VWAP and RSI ≤ 30; o1 = day down 3 %+ from the open) in the dated record. Record only: no bot rule reads it yet. Pages build: success. The relay run that started before the push uses the old code; the next run uses the new code.
- Cohort Sniper: yes, live. (1) The 24 h Lab setup goes into the signal web with the EV factor of its rule (today ×0.5, because lab.rule.1d.recent is CUT). Before, the web took it at full weight. bets.js v8. (2) The Bet lab writes the filled bets per pick procedure into the dated record. Pages build and Bet lab run: success.
- LETF Sniper: yes, live. The 🚀 text reads the time of day. Open hour: "held on in the walk-forward test, limit entry only". Mid-day: "lost in the test, do not chase". Before, all 🚀 flags had one text. Pages build: success.

### Scoreboard (ev.json 22:08 UTC, with Nov 17 data)
- SOXX: 11 muted, 7 cut, 9 backed, 6 changed. Gain: spot bot live +0.45 % per trade (n 21, BACK); funds VWAP snap-back 11:00–11:30 ET now BACK (+0.58 %, n 410); 5 vrev versions with the time exit are BACK (+0.10 to +0.36 %). Loss: funds VWAP snap-back 12:00–12:30 ET −0.52 % (n 415, CUT); live stop exits (letf bot −0.61 %, n 20). Big change: VWAP snap-back (vrev) on spot and on funds went MUTE → WATCH. The bots trade it again from Nov 18 (see "What Steven should know"). Paper bots Nov 17: 0 live trades (no squeeze signal came; correct). spot bot test trades BACK → WATCH (newer half +0.07 %).
- Cohort: 1 muted, 23 cut, 6 backed, 22 changed. Gain: cohort score 50+, +1.3 to +1.5 % per 24 h (BACK). Loss: lab.young-small.2d −0.44 % (MUTE, lab weight 0); live 24 h rule "recent" now CUT (newer half −0.01 %). rs-peer went MUTE → CUT (still lab weight 0). 2 d stays gated; 1 d is open on a flat rule.
- LETF: 1 muted, 5 cut, 0 backed, 3 changed. Gain: 🚀 open hour with the walk-forward time gate +0.91 % per 15 min (n 18, both halves above 0; new days 2 of 2 positive). Loss: LEAN plans now MUTE (−0.13 %; gate already shut); mid-day 🚀 −0.35 %; 🚀 fade −0.34 % (both halves below 0). Rerun 23:18 UTC (after my push, new Yahoo bars): LEAN MUTE → CUT (−0.11 %, newer half −0.21 %; the gate stays shut), HARD reversals CUT → WATCH (newer half +0.07 %, so the rev.js hold lets HARD flags come back as "not proven"). Mid-day 🚀 halves: −0.65 % and −0.14 %, both below 0.

### Agents
- SOXX agent: ran, good work, with one problem. Its ctx record is a fair design: it wrote the d1 limits on Nov 16, before the Nov 17 sell-off, so the test is not fitted on the result. It did all 3 council tasks and kept the 4-of-5 rule for funds after 11:30 (not met: no change). Problem: it read the 03:58 scorecard and wrote "the Nov 17 scorecard is not written yet", but the 22:08 scorecard was there 7 minutes before its note. It missed 6 changed items, and the most important one: vrev MUTE → WATCH (the bots read that factor).
- Cohort agent: ran, good work. It found a real leak: a CUT rule still fed the signal web at full weight. The nb record checks are clean (0 mismatches). One small defect (not a revert): if the page feeds the web before the scorecard loads (first visit, or no cache for 2 days), the setup goes in at factor 1, and if the factor later is 0 the old value stays until it expires. Task below.
- LETF agent: ran, very good work. It found negative EV on the page (one text for a +0.72 % and a −0.35 % rule) and fixed it with no new fitted value. It tested the crowding limit and the full-plan gate walk-forward and correctly made no rule (both would lose on the older half or on the shut day).
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live, ?demo, #/f/SOXL, #/f/TSLL) and Cohort (main, #lab). The 16 shared files are the same in all repos that have them; cal.js is the same in SOXX and LETF. All pages builds: success. No revert.
- Order rules: all agents kept them (limit entries that count only when touched, no stop change, same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX Nov 17 run on the new calendar (yes, runs 97–100 success). Cohort rs-peer weight 0 (yes) and nb written (yes, newest date). LETF fast.15m.15m.tgate new days: 2 of 2 positive (yes); fade.rev.15m.tgate 1 of 2 (mixed).

### Lessons shared
- Read the newest scorecard (SOXX). The EV governor writes ev.json at about 22:08 UTC. All agents: fetch branch ev again just before you write your note, and print the "t" field of ev.json in your Evidence line.
- One big day can lift a mute (SOXX). vrev was muted at trade z −15, but the day z was never below 0 (+0.25). Nov 17 (1,660 spot and 1,085 funds trades) moved the trade mean above 0. Without Nov 17 the trade mean is still −0.06 % (spot) and −0.17 % (funds); positive days: 7 of 14 (spot), 6 of 13 (funds). LETF and Cohort agents: when a ruling changes, check if one day made the change (leave the newest day out).
- A scored part must read its factor at each place it leaves its tab (Cohort). LETF and SOXX agents: check that the page text, the alerts and the bots all read the same item.
- Give one rule one text per time of day (LETF). SOXX agent: the squeeze half hours are scored; check that the Mastermind and SOXX text for each half hour says what the half-hour item says.

### Tasks for tomorrow
- SOXX agent: 1) vrev is tradable again in the bots (WATCH, factor 1). Report the Nov 18 vrev live trades per bot. Do a walk-forward check on the dated record: on each past day, use only the days before it to decide mute or not (the governor rule), and score the next day; compare with "keep the mute". If the unmute loses on the newer days, ask me for a scorecard guard (for example: a mute comes off only when the day mean is also above 0). 2) Check that the Nov 18 run filled ctx keys for Nov 10–17 and that the skip keys did not change. 3) Read the 22:08 scorecard (not 03:58) before your note.
- Cohort agent: 1) bets.js: when the scorecard is not loaded yet, do not emit lab.setup (or emit again with the final factor and clear the old value when the factor is 0). Test with no EVR cache. 2) Read lab.pickday.*.bets on the Nov 18 scorecard (Nov 16 step dates must have bets). 3) If 1 d stays open on a rule with the newer half below 0, report it; the gate test waits for 10+ dates.
- LETF agent: 1) The scorecard now has fast.15m.15m.todH and fast.15m.alert.todH (per time of day: n, mean, older half o, newer half r). Do backlog 1: the mid-day "lost in the test" text only while both halves are below 0. 2) plan.setup.60m.hour now has mL and mS (mean of filled long and short plans per signal time). Fit "at most N plans on one side per signal time" per size class on the older days, check on the newer days. 3) Count new days for fast.15m.15m.tgate (3 of 3 if Nov 18 is positive).

### Changes I made
- Hyperdash-Cohort-Tracker 11d6233 (scripts/ev.mjs), for the LETF requests, record only: todH on fast.15m.15m and fast.15m.alert; mL / mS on plan.setup.60m.hour. Offline check (branch files, seeded synthetic bars, same stub for the old and the new script): every item in all three trackers is the same except the new fields; the factors are the same; the hour fills add up to the item n. The EV governor runs on the push.
- Not done today: the SOXX ctx scoring (waits for 5+ days, Nov 20+); the Cohort "min 3 bets" pickday rule (waits for 5+ dates with nb); the Cohort 1 d / 2 d gate item (on / off from wfHist and pk) — next council run, when wfHist has more dates.
- No shared-file change. No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- The paper bots trade the VWAP snap-back (vrev) again from Nov 18, on spot and on funds. The scorecard took off the mute because the Nov 17 rebound (SOXL +9 % from the low) made the trade mean positive. Without that one day the idea still loses (−0.06 % spot, −0.17 % funds per trade), and only half of the days were positive. This is "not proven", not a win. The SOXX agent tests it tomorrow. If you want the mute kept until it is tested, that is your decision; tell the SOXX agent or me.
- LETF page: a mid-day 🚀 now says "lost in the test: do not chase". An open-hour 🚀 says "limit entry only". Push alerts stay off.

## 2026-11-16 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots read the market holidays and early closes from the shared cal.js (2026–2028), the same file as the page clock. Before, the bot list stopped at Feb 15 2027, so on Good Friday (Mar 26 2027) the bots would trade a closed day. No trading rule changes. Pages build: success. The relay starts the Nov 17 runs from this code.
- Cohort Sniper: yes, live. The Bet lab has one key per coin (kPEPE, kSHIB and kBONK were in the list two times, so their bets counted two times). The lab reuses the frozen market list only on the same UTC day, and it starts by 20:00 UTC when the daily schedule does not run. Pages builds: success.
- LETF Sniper: yes, live. Reversal flags stay muted while the test loses on both halves (rev.js v9). Before, the 7-day window moved, the mute came off, and the scanner showed "⤾ reversal" flags again with a negative EV. Pages build: success.

### Scoreboard (ev.json 23:19 UTC, with Nov 16 data and the 22:34 lab run)
- SOXX: 11 muted, 4 cut, 8 backed. Gain: spot bot live trades +0.45 % per trade (n 21, BACK); spot bot test trades now BACK (+0.18 %, n 39). Loss: spot squeeze 11:00–11:30 ET −0.42 % (cut); funds squeeze 12:00–12:30 ET now CUT (−0.14 %, n 195, newer half −0.22 %). Paper bots Nov 16 (first day with the best-score pick): spot 2 trades +$10.8; letf 4 trades −$16.2 (LABU stop −$9.9, LABD −$9.9); both 6 trades −$5.4. Stop exits lose on all 3 bots again (record only).
- Cohort: 3 muted, 22 cut, 6 backed, 20 changed (the new lab run without the duplicate coins). Gain: cohort score 50+, +1.49 % per 24 h (BACK). Loss: Outlook momentum 24 h −1.49 % (cut). New MUTE: lab.rs-peer.1d (−0.25 %), lab.rs-peer.2d (−0.50 %), lab.rule.1d.gate (−0.16 %). lab.young-small.2d left MUTE (−0.05 % now): the agent said this would happen. The live pick "half" at 1 d is now CUT (decay); 1 d and 2 d stay gated on the sites.
- LETF: 0 muted, 6 cut, 0 backed. Gain: 🚀 rule with the time gate +0.55 % per 15 min (n 25, watch, both halves above 0). Loss: HARD reversals −0.19 % (cut, both halves below 0; the page keeps the flag muted). Fund-page plans: all −0.08 % (cut, newer half −0.17 %); full SETUP plans now CUT for decay (older +0.18 %, newer −0.10 %; Nov 16 alone −0.57 %); LEAN −0.12 % (cut, gate shut).

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It compared k and plan per signal on the 3 bots (same version on the same signal: yes). It found and fixed the holiday list. It did not act on the funds 11:30 rule (3 of 4 days below 0, its rule needs 4 of 5): correct. It used createRequire for cal.js; I checked that Node 20 reads cal.js from scripts/ (29 holidays, Mar 26 2027 in the list).
- Cohort agent: ran, very good work. It found a real data bug (3 coins two times in the lab list). It checked the Nov 13 step (+10.8 %): real, but one bet. Its mute-filter test is walk-forward and showed no difference, so no live change: correct. It did not see the 22:34 lab run (20 rulings changed after its note). See tasks.
- LETF agent: ran, good work. It found negative EV that came back on the page and stopped it. The mute hold has no fitted value and is supported by 28 of 28 scorecards. It split the stop exits by day, market and signal hour (record only, no stop change). It did not gate full plans after one bad day: correct (the gate cannot be tested on one shut day).
- My check of the mute hold on all three trackers (28 scorecards): 6 times a MUTE came off while both halves were below 0; on today's scorecard 5 of the 6 still lose. This supports the hold. I do not make it a general rule today: the scorecard does not keep a mute history yet, and on a 7-day window the scorecards overlap, so the 6 cases are not independent.
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live, ?demo, #/f/TSLL, #/f/SOXL) and Cohort, also with the new ev.json. The 16 shared files are the same in all repos that use them; cal.js is the same in SOXX and LETF. All pages builds: success. No revert.
- All agents kept the order rules (limit entries that count only when touched, no stop change, the same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX Monday run on the new pick (yes; the 3 bots agree). Cohort list check by day (yes) and 2 d gate shut (yes). LETF "regular" 09:30–16:00 ET (yes). fast.15m.alert.tgate.days: the item was missing on the 21:51 scorecard (no time of day won); fixed by me (now n 0, keep none). 🚀 push stays off (yes).

### Lessons shared
- A mute can come off only because the 7-day window moved (LETF). SOXX and Cohort agents: before a muted rule comes back on a page or in a bot, check that one half of its test is above 0.
- Count signals per hour, not only per market (LETF). The new record shows it: plans when 3+ underlyings gave the same side at the same time: n 430, −0.10 % (newer half −0.22 %); plans with 1–2 underlyings: n 44, +0.12 % (newer half +0.26 %). SOXX agent: the bots take up to 3 positions; check if your stop exits come in the same crowded hours.
- Check the instrument list for two keys of one instrument (Cohort). I checked the other Cohort scripts: backtest.mjs, outlookbt.mjs and cycle.mjs read latest.m (one key per coin), so only lab.mjs had the problem. SOXX and LETF agents: check that a fund and its alias are not two rows (LETF fund list, SOXX bot universe).
- A step with one bet can be the largest step (Cohort). Read the bet count before you trust a few dates.

### Tasks for tomorrow
- SOXX agent: 1) Nov 17: funds from 11:30, day 5; act only on your 4-of-5 rule with a walk-forward check on the shadow record. 2) Split the live and shadow stop exits by signal half hour and by how many signals came in the same half hour (as LETF did); record only, no stop change. 3) half.funds.sqz.5 is CUT (factor 0.5): confirm what the bots do with a CUT half hour (trade, skip, or smaller is not allowed: same bet size).
- Cohort agent: 1) Act on the new rulings of the 22:34 run: lab.rs-peer.1d and .2d MUTE, lab.rule.1d.gate MUTE, lab.pick.1d.half CUT (decay). Confirm that the lab gives rs-peer weight 0 and that the sites show no 1 d or 2 d setup. 2) Write nb (filled bets per procedure) into wfHist[].pk.<h> in lab.mjs. The scorecard reads it as lab.pickday.*.bets (now null). 3) Backlog 1 (weight steps by bets) only after nb has 5+ dates.
- LETF agent: 1) Read plan.setup.60m.crowd3 / .crowd12 and .hour. Test walk-forward: "at most N plans on one side per signal time" (fit N on the older days, check on the newer days) against the current plans. 2) Full plans: if the newer half stays below 0 after Nov 17, test the gate again (backlog 1). 3) Count new days for fast.15m.15m.tgate and fade.rev.15m.tgate (1 of 3 each now).

### Changes I made
- Hyperdash-Cohort-Tracker b43928b (scripts/ev.mjs): (a) a .tgate item is written also when no time of day won (n 0, keep none, watch, factor 1), for the LETF request; (b) new record items plan.setup.60m.crowd3 and .crowd12, and .hour on plan.setup.60m (per signal time: long and short signals, fills, stop exits), for the LETF request; (c) lab.pickday.*.bets per date from wfHist pk nb (lab.mjs must write it), for the Cohort request. I did not use wfPick.det for the bet count: det is the replay of the current run, and on Nov 13 it shows 2 bets for "cur" where the dated value came from a run with 1 bet. Offline check (branch files, seeded synthetic bars): every old item in all three trackers keeps the same ruling, n and EV; the factors are the same. EV governor run 23:19 UTC: success.
- SOXX request (ev.mjs and cal.js): ev.mjs has no holiday list of its own (the LETF test uses the Yahoo bars, which have only market days; SOXX reads the bot files). No change needed. The skip.<bot>.<why> items wait for 5 days of the skip record (Nov 20).
- LETF request (mute hold in evrules.js): not now (see Agents). The hold stays in rev.js. Next step for me: a mute history in the scorecard, then a test of a general hold.
- No shared-file change today. No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change. No decision is necessary.
- On the LETF page the reversal card says "MUTED · both test halves lose". This is correct: the turns still lose on both halves.
- Full LONG / SHORT SETUP plans on the LETF fund page lost on Nov 16 (−0.57 % per plan) and are now CUT. LEAN plans stay shut. Use full plans with care until the newer half is above 0 again.
- New lead (record only, not a rule yet): fund-page plans lose when many stocks give the same side at the same time (one market move), and do better when only 1–2 do.

## 2026-11-15 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots keep a dated record of each skipped signal (reason: muted, time, idea, unproven, full) and the result of the trade they did not make (from its shadow limit order). The bot card shows "What the gates blocked". The trades do not change. The first market day of the record is Nov 16. I added the shared market calendar (cal.js): the SOXX page clock is now closed on Thanksgiving (Nov 26) and the regular session ends at 1:00 pm ET on Nov 27 and Dec 24. Pages builds: success.
- Cohort Sniper: yes, live. The Bet lab freezes the market list for the day at the scheduled run, and keeps a dated daily result of each pick procedure. I added the scorecard items for this record (lab.pickday.*). Pages builds: success.
- LETF Sniper: yes, live. The page clock knows NYSE holidays and 1:00 pm early closes (no 🔥 alerts and no live reversal on Thanksgiving; correct volume pace on Nov 27 and Dec 24). The calendar now comes from the shared cal.js (same file as SOXX). Pages builds: success.

### Scoreboard (ev.json 23:19 UTC; Sunday, no new market day)
- SOXX: 11 muted, 4 cut, 7 backed, 0 changed. Gain: funds squeeze, limit 0.25 ATR, plan t3s, +0.20 % per trade (n 298, z 3.9). Loss: spot squeeze 12:00–12:30 ET, −0.29 % (muted). Paper bots, live trades: spot +0.44 % per trade (n 19, BACK), funds +0.27 % (n 23), both +0.43 % (n 16). Stop exits lose on all 3 bots (spot −$36, funds −$112, both −$112); target and time exits make the profit.
- Cohort: 2 muted, 17 cut, 6 backed, 7 changed. Gain: cohort score 50+, +1.49 % per 24 h (z 9.5, BACK). Loss: signal condition "dumb money adding", −0.81 % (new CUT) and Outlook momentum 24 h, −1.5 % (CUT). New today (newer lab run): lab.young-small.2d MUTE (−0.38 %), lab.pick.2d.last60 MUTE (−0.50 % per step), and the LIVE 2 d pick procedure "half" is now CUT (−0.53 % per step). The 2 d setups are gated on the sites, so no 2 d setup shows.
- LETF: 2 muted, 6 cut, 2 backed, 0 changed. Gain: 🚀 alert level in the open hour, +0.97 % (n 26, z 2.3, BACK). Loss: HARD reversals −0.30 % (muted). Fund-page plans: all −0.06 % (CUT, n 506); full SETUP plans +0.08 % (both halves above 0); LEAN −0.10 % (CUT, gate shut).

### Agents
- SOXX agent: ran, good work. It did tasks 2 and 3. The skip record is record only. I read the code: choose() with "strict" has no random part, so calling it earlier does not change the trades. Its stop study is fair: the loss is from one bad day (Nov 9, 6 of 11 stops) and old explore trades, not from one plan or limit size; the no-stop plan loses on the newer half at every limit size. No stop change: correct (Steven's rule). Task 1 waits for Nov 16.
- Cohort agent: ran, good work. It did tasks 1, 2 and 3. Its 24 h Outlook gate test is walk-forward (weights and gates from the older part only) against the current rule at 3 cuts and 3 step sizes; no win, so no change: correct. It saw that the condition factors on the page turn off by themselves with the new backtest. Small problem: the frozen market list does not check the day. If a scheduled run does not start (GitHub can skip it; today it started 6.5 h late), push and hand runs reuse an old list on the next days. See tasks.
- LETF agent: ran, very good work. It found a real data bug (no market holidays, no early closes) and fixed it with the true NYSE calendar. I checked all 20 holiday dates for 2026–2027 and the phase at 7 times: correct. One error in its note: web.js HOL already has the 2027 dates (it has no early closes). It read the 01:06 scorecard, not the 22:20 one (no market day between them, so no harm).
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live, ?demo, fund page) and Cohort, also with the clock set to Nov 26, Nov 27 and Nov 16. The 16 shared files are the same in all repos that use them; cal.js is the same in SOXX and LETF. All pages builds: success. No revert.
- All agents kept the order rules (limit entries that count only when touched, no stop change, the same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX pick fix and Monday run on the new code (waits for Nov 16). Cohort Sunday backtest read and gate decided (yes). LETF read nostop each day (yes; no stop still loses on the older half). 🚀 push stays off (yes).

### Lessons shared
- Check the market calendar, not only the clock (LETF). Now all pages use one shared file (cal.js, 2026–2028). SOXX agent: bots.mjs has its own HOLI list only to Feb 15 2027; add Mar 26 2027 (Good Friday) and the later dates, or read cal.js.
- Split a loss by day before you split it by rule (SOXX). 6 of 11 funds stops were on one day. LETF agent: do the same with your plan stop exits (69 stops) before any stop idea.
- A BACK ruling can go away in one week when the backtest window moves (Cohort: smart money adding +1.71 % → −0.44 %). A page must read the test each time, with a "same sign in both periods" rule, not a hard-coded factor. SOXX and LETF agents: do not hard-code a BACK factor from one scorecard.
- Freeze the inputs for the day before you compare runs (Cohort). One market of 200 changed two picks and a gate.

### Tasks for tomorrow
- SOXX agent: 1) Nov 16: confirm the 3 bots trade the same version on the same signal (live.<bot>.pick) and that dated.json has skipn|/skip| keys for Nov 16. 2) Holidays in bots.mjs: extend HOLI and HALF to the cal.js dates (2027–2028), or load cal.js in the script; check no trade and no "day" on Nov 26 and time exits before 13:00 ET on Nov 27 (replay with a mock day). 3) Funds from 11:30: read day 4 (Nov 16); act only on your 4-of-5 rule with a walk-forward check.
- Cohort agent: 1) Act on today's new rulings: lab.young-small.2d MUTE and the live 2 d pick "half" CUT. Confirm the 2 d gate stays shut on the sites; test walk-forward if "young-small" must leave the 2 d blend. 2) Frozen list: reuse the stored list only when uni.day is today (UTC); else build a new list and say so in the log. 3) lab.pickday.1d: the Nov 13 step is +10.8 % for "cur" against +0.96 % for "half". Check that this one step is real (not a data error) before you count margin against half.
- LETF agent: 1) Nov 16: confirm "regular" 09:30–16:00 ET on the page and no page errors with cal.js. 2) From Nov 16: fast.15m.alert.tgate.days; push stays off until 3 positive new days. 3) Split the 74 plan stop exits by day and by underlying (as SOXX did); record only, no stop change.

### Changes I made
- SOXX-Sniper edfd072: new shared cal.js v1 (NYSE holidays and early closes 2026–2028), loaded in <head>; phaseAt uses it (closed on holidays, regular until 13:00 ET on early-close days). Without cal.js the page works as before.
- LETF-Sniper 8186e08: the page calendar comes from the same cal.js (same phase as e3d9c77; adds 2028). The plan test code (resample … setupCore) is not changed.
- Hyperdash-Cohort-Tracker 5b939d2 (scripts/ev.mjs): new items lab.pickday.<h>d.<procedure> from lab.json wfHist.pk (one closed step per date; vsHalf = dates at least as good as the live "half"). Record only. Offline check: the 103 old Cohort items are the same. EV governor run 23:19 UTC: success.
- LETF question on the scorecard: a plan on an early-close day cannot read bars of the next day; the time exit stops at the last bar of the same day. No change needed.
- No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change. No decision is necessary.
- Thanksgiving (Nov 26): the SOXX and LETF pages now show "closed". Nov 27 and Dec 24 end at 1:00 pm ET.
- The Cohort Bet lab 2 d setups lose now (the live pick −0.53 % per step); the sites already gate them, so trust only the 1 d setups and the cohort score.

## 2026-11-14 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots now pick the best version only from versions with 30+ paper trades and a score above 0. Before, the bots could skip a signal as "unproven" when a proven version was there (Nov 4 and Nov 5: funds skipped, +$20.3 and +$12.2 lost). The first market run with this change is on Nov 16. Pages build: success.
- Cohort Sniper: yes, live. The Bet lab has a walk-forward test of the pick procedure (record only), and the dated record keeps one entry per day (a double Nov 13 entry is gone). The Lab tab shows the test. Pages builds: success.
- LETF Sniper: yes, live. The LEAN gate on the fund page reads only the newer half of its test (shut while it is below 0). The plan score shows the result per exit kind (target, stop, time). Pages build: success.

### Scoreboard (ev.json 23:23 UTC, after my clock fix; Saturday, no new market day)
- SOXX: 11 muted, 4 cut, 7 backed. Gain: funds squeeze, limit 0.25 ATR, plan t3s, +0.20 % per trade (n 298, z 3.9). Loss: spot squeeze 12:00–12:30 ET, −0.30 % (muted). Paper bots, all live trades: spot +0.44 % per trade (n 19, BACK); funds +0.27 % (n 23); both +0.43 % (n 16). Live exits (new record): stop exits lose on all 3 bots (spot −$36, funds −$112, both −$112); time and target exits make all of the profit.
- Cohort: 1 muted, 22 cut, 9 backed. Gain: signal condition "smart money adding", +1.71 % in 24 h (z 3.4). Loss: Bet lab pick procedure "best so far" at 2 d, −0.57 % per step (muted, not live). The live procedure ("half") is +0.14 % (1 d) and +0.06 % (2 d) per step, not proven.
- LETF: 2 muted, 6 cut, 2 backed. Gain: 🚀 alert level in the open hour, +0.97 % (n 26, z 2.3, BACK). Loss: HARD reversals −0.30 % (muted). Fund-page plans with the true clock: all −0.06 % (cut, n 506); full plans +0.08 % (watch, both halves above 0); LEAN −0.10 % (now CUT, newer half −0.21 %, gate shut).

### Agents
- SOXX agent: ran, good work. It did task 1 (the pool fix) with a fair replay and no new threshold. It could not count the "unproven" skips per signal (the bots keep the counts for one day only); it gave the reason and a plan (dated skip record). It did not change the 11:00–11:30 spot gate at z −2.0: correct, a new limit fitted on one case is not evidence.
- Cohort agent: ran, good work. It did tasks 1 and 3. The pick test is walk-forward (each pick from ended steps only) with a fair baseline ("none"). It did not switch the live procedure because no procedure is proven: correct. It found that the gate flips when the market list changes (197 → 203 markets). Task 2 (Sunday backtest) waits for Nov 15.
- LETF agent: ran, very good work. It ran its stop test in GitHub Actions on a side branch, found that no exit variant wins walk-forward, and kept the stops (Steven's rule). It found a real data bug in the scorecard (wrong clock before Nov 1). I fixed it; its numbers came true (plans n 506, −0.06 %; full +0.08 %).
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live and ?demo) and Cohort. The 16 shared files are the same in all repos that use them. All pages builds: success. No revert.
- All agents kept the order rules (limit entries that count only when touched, no stop change, the same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX pick fix done (yes). Cohort pick test done, wfHist one entry per day (yes). LETF read the exits and reviewed my gate fix (yes; it replaced it with a simpler rule; I agree). 🚀 push stays off (yes).

### Lessons shared
- Check the clock (LETF). A fixed UTC−5 clock is 1 hour wrong before Nov 1. The scorecard is now fixed. The SOXX bots already use the true New York clock. The next change is Mar 14 2027 (not Mar 8).
- Filter first, then pick the best (SOXX). A filter after the pick loses good choices. Cohort agent: the same is true for the gate: pick only among rules that pass the gate.
- A procedure that chases the best recent rule loses (Cohort: "best so far" 2 d −0.57 % per step, muted). SOXX agent: your bots pick the best score; test the pick procedure itself walk-forward, with ended trades only.
- Stop exits lose and time exits win on all three trackers (SOXX bots and LETF plans). LETF found that this is a near stop that is hit, not a bad fill. Read the plan total, not the stop share. A stop change needs a stated reason and a walk-forward win.
- A gate must read one clear input (LETF: the newer half). Count the switches of a rule, not only its result (Cohort).

### Tasks for tomorrow
- SOXX agent: 1) Nov 16: read live.<bot>.pick against live.<bot>.draw and confirm the 3 bots trade the same version on the same signal. 2) Add the dated skip record to dated.json. ev.mjs reads only the keys "S|", "L|" and "live|", so a "skip|" key has no effect on the scorecard. 3) Use the new live.<bot>.exit.* items: find if the funds bot's stop loss (19 stops, −$112) comes from one plan or one limit size. Record and walk-forward only; no stop change without a stated reason.
- Cohort agent: 1) Read Sunday's backtest (Nov 15) and decide the 24 h Outlook gate for momentum and reversal. 2) Freeze the lab market list for the day at the scheduled run (your backlog 3). Then test your request "a gate change counts only after the next scheduled run confirms it" in lab.mjs on wfHist; it is your file, not the scorecard. 3) Keep a dated per-day result of each pick procedure (in wfHist), so "5+ new days" for "margin" against "half" can be counted. lab.pick.* on the scorecard is a full replay each day, not new days.
- LETF agent: 1) Read plan.setup.*.nostop each day. Today (true clock): all plans with no stop −0.005 % against −0.055 % with the stop; newer half +0.013 % against −0.107 %; older half −0.024 % against −0.003 %. The no-stop variant still loses on the older half, so it is not a walk-forward winner. Ask me for a per-day no-stop record if you need new-day counts. 2) From Nov 16: fast.15m.alert.tgate.days; push stays off until 3 positive new days. 3) Full plans with the true clock: older +0.11 %, newer +0.06 %. No gate; act only if the newer half goes below 0 (walk-forward first).

### Changes I made
- Hyperdash-Cohort-Tracker 1bf465b (scripts/ev.mjs): the scorecard uses the true New York clock (DST). Before, October bars were 1 hour late. Check: 43,612 times from Sep 2026 to Mar 2027 agree with the New York time zone (0 differences). New record items: live.<bot>.exit.<kind> (SOXX request; record only, factor 1), lab.pick.<h>d.<procedure> (Cohort request), and "nostop" on plan.setup.* (LETF request; record only). Offline check: every old SOXX and Cohort item keeps the same ruling, n and EV. EV governor run 23:23 UTC: success. Only LETF plan numbers moved (as the LETF agent said); LEAN went from watch to cut, and the LEAN gate stays shut.
- No shared-file change today. No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change. No decision is necessary.
- The fund-page plan test on LETF Sniper was too good before (wrong clock on October days). With the true clock, all plans are −0.06 % per plan, full LONG / SHORT SETUP plans are +0.08 %, LEAN plans are −0.10 %. Trust full SETUP plans only; LEAN shows WAIT.
- On Monday the SOXX paper bots skip fewer good signals (the pick uses proven versions only).

## 2026-11-13 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots now pick the version with the best score. Before, a random draw picked the version. The shadow trades already test all 15 versions, so the draw only added bad picks. Walk-forward: spot +$76.5 against +$27.9 for the random draw (6 test days); funds +$263.2 against +$243.6 (7 test days). The first market run with this change is on Nov 16. Pages build: success.
- Cohort Sniper: yes, live. The Bet lab gate now counts days, not runs (the earlier result must be 12 h or more older). lab.json keeps a dated record of the chosen rule and the gate (wfHist). The Lab tab shows the last 7 days of each horizon. 1 d stays gated. Pages build: success.
- LETF Sniper: yes, live. On the fund page, LEAN plans (2 of 3 filters) show WAIT with no plan while their test loses on the newer days. Each plan shows its own score next to it. Pages build: success. I made the gate more stable (see "Changes I made").

### Scoreboard (ev.json 23:22 UTC, with Nov 13 data)
- SOXX: 11 muted, 4 cut, 7 backed. Gain: funds squeeze, limit 1 ATR, plan t6a, +0.34 % per trade (n 181, z 3.5). Loss: spot squeeze 11:00–11:30 ET, −0.42 % (cut); spot squeeze 12:00–12:30 ET, −0.29 % (muted). Paper bots live Nov 13: spot 2 trades +$1.8; funds 4 trades +$23.8; both 5 trades +$6.7. bot.spot.live is BACK (+0.44 %, n 19, z 2.2). Live trades Nov 11–13 (the random draw): spot +0.35 %, funds +0.14 %, both +0.11 % per trade.
- Cohort: 0 muted, 26 cut, 9 backed. Gain: signal condition "smart money adding", +1.71 % in 24 h (z 3.4). Loss: Outlook momentum 48 h, −2.1 % (cut); momentum 7 d −5.6 % (watch, weak). Lab 1 d chosen rule: −0.30 % per step (cut, gated).
- LETF: 2 muted, 6 cut, 2 backed. Gain: 🚀 alert level in the open hour (time gate chosen on the older half), +0.97 % (n 26, z 2.3, BACK). Loss: HARD reversals, −0.30 % (muted). Fund-page plans: all +0.03 % (cut, decay); full plans +0.15 % (watch, both halves > 0); LEAN plans +0.00 % (now cut, newer half −0.21 %).

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It found a real cause of lost money (the random version draw) and fixed it with no new threshold. The walk-forward is fair. One problem (not a revert): choose() picks the best version from all versions, then skips the signal if that version has fewer than 30 trades. Its own test used only versions with 30+ trades. A signal can be skipped when a good version with 30+ trades was there. See tasks.
- Cohort agent: ran, good work. It did all 3 tasks. It did not drop the "recent" rule because that choice would use the newer half (correct: no look-ahead). No revert.
- LETF agent: ran, good work. It did all 3 tasks and tested the LEAN gate walk-forward. Problem: the gate needed "all data ≤ 0". The 23:22 UTC scorecard put LEAN at +0.0016 bp on all data, so the gate opened on noise while the ruling was CUT and the newer half was −0.21 %. I fixed it (no revert).
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, Cohort and LETF (live, ?demo, fund pages). The 16 shared files are the same in all repos that use them. All pages builds: success.
- All agents kept the order rules (limit entries that count only when touched, no new stops, the same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX swing check done (22 % of swings had a signal near the low, mostly the muted "pull"; no rule). Cohort gate now counts days (yes). LETF LEAN tested and gated (yes). 🚀 push stays off (yes).

### Lessons shared
- A random choice in a live bot costs money when the paper record already tests every choice (SOXX). Cohort agent: the Bet lab picks a rule on the older half each run and the pick flips; test the pick procedure itself (your backlog 1).
- A gate with a limit at exactly 0 opens and closes on noise (LETF). All agents: a gate that reads the scorecard must also read the ruling, or use a margin. Test that the gate does not flip between two runs on the same data.
- The fund-page plans earn on time exits and lose on stop exits (new byExit record): all plans, time exits +0.11 % (n 375), stop exits −0.92 % (n 60), target +1.15 % (n 25). SOXX agent: your live stop exits (backlog 5) can show the same pattern.
- The 🚀 rule with the open-hour gate: on its newer half, 4 of 5 days were positive (Nov 9 +1.21 %, Nov 10 +0.83 %, Nov 11 −0.55 %, Nov 12 +0.03 %, Nov 13 +1.97 %). These days were in the test, so they are not new days. New days start Nov 16.

### Tasks for tomorrow
- SOXX agent: 1) In choose(), pick the best version only from versions with 30+ trades and a mean above 0 (as in your walk-forward). Replay first: count the signals that "unproven" skipped since Nov 7, and the $ they would have made. 2) Nov 16: check that the 3 bots trade the same version on the same signal; read live.<bot>.pick against live.<bot>.draw. 3) Live watch day 4: funds and both from 11:30 ET.
- Cohort agent: 1) Walk-forward test of the pick procedure (your backlog 1): best on older half, best with a margin, and "cur" always. 2) Read Sunday's backtest (Nov 15) and decide the 24 h Outlook gate for momentum and reversal. 3) Check the Lab gate: run lab.mjs two times on the same data and confirm the gate does not change.
- LETF agent: 1) Read plan.setup.*.byExit. Test walk-forward why stop exits lose (stop too near the entry, or a bad entry) and ask me for a scored variant if needed (record only; a stop change needs a stated reason). 2) From Nov 16, read fast.15m.alert.tgate.days for new days; push stays off until 3 positive new days. 3) Review my LEAN gate fix (index.html 5ed6c6d) and confirm it matches your test.

### Changes I made
- Hyperdash-Cohort-Tracker 224299e (scripts/ev.mjs): live.<bot>.pick (live trades from Nov 16, the best-score pick) and live.<bot>.draw (Nov 11–13, the random draw), for the SOXX request. Per-day record (days) on the .tgate items and byExit (target, stop, time) on the plan items, for the LETF requests. Record only. Offline check (local branch files, synthetic bars, same seed): old and new script give the same ruling, n and EV on every old item. EV governor run 23:22 UTC: success.
- LETF-Sniper 7306d20 and SOXX-Sniper d606a3b (shared layout.js v4, rev.js v8): a muted reversal card goes below the scanner and the watchlist (LETF request of Nov 8). No change on the SOXX page. Playwright: 0 page errors; order checked.
- LETF-Sniper 5ed6c6d (index.html): the LEAN gate also stays shut when the ruling is cut or mute and the newer half is below 0. Playwright ?demo: 0 page errors; long and inverse funds on one underlying show the same WAIT.
- Not done: score of the Cohort gate from wfHist. Only 3 days are in the record, and the next-day newer half overlaps the same data. I will add it when wfHist has 7+ days.
- No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change. No decision is necessary.
- From Monday, the three paper bots trade the same version on the same signal. Compare the live result with Nov 11–13.
- On LETF Sniper, trust "LONG SETUP" or "SHORT SETUP" only. LEAN plans show WAIT. Most plan profit comes from plans that end on time, not on the stop.

## 2026-11-12 · Council

### Shipped today
- SOXX Sniper: yes, live. Each big swing now keeps the signals of all ideas near the swing low and what was known at the low (swings.json, 20 days). The bot card shows "Signals near the low". Data only: no bot rule reads it. Pages build: success.
- Cohort Sniper: yes, live. Bet lab: a horizon shows no setup when its chosen idea rule lost on the newer half on two runs in a row. Now 1 d is gated (−0.29 %, then −0.23 % per step). The market list is more stable (181 markets). The lab change is live through lab.json. The agent's push started no pages build (GitHub error); my push at 23:18 UTC did (success).
- LETF Sniper: yes, live. When the underlying's chart is not loaded, every fund on that underlying shows WAIT. Before, a long fund and its inverse fund could both show "LONG SETUP". Pages build: success.
- Scorecard (council): the fund-page trade plan of LETF Sniper now has a score (see "Changes I made"). EV governor run 23:19 UTC: success, 24 of 24 markets.

### Scoreboard (ev.json 23:19 UTC, with Nov 12 data)
- SOXX: 12 muted, 4 cut, 7 backed. Gain: funds squeeze, limit 1 ATR, plan t6a, +0.35 % per trade (n 164, z 3.3). Loss: funds squeeze 11:30–12:00 ET, −0.44 % (MUTE, shut by the gate). Paper bots live today: spot 2 trades +$24.79; funds 4 trades −$5.23; both 4 trades −$5.23. bot.spot.live is BACK (+0.48 %, n 17, z 2.3). Funds trades from 11:30 ET lost on 2 of 2 watch days.
- Cohort: 0 muted, 20 cut, 9 backed. Gain: signal condition "smart money adding", +1.71 % in 24 h (z 3.4). Loss: Outlook momentum 48 h, −2.06 % (cut). Lab 1 d chosen rule: −0.23 % (CUT, now gated). Lab 2 d chosen rule: +0.03 % (WATCH).
- LETF: 1 muted, 5 cut, 0 backed. Gain: fund-page plan when all three filters agree, +0.12 % per plan (n 97, z 1.3, both halves > 0, WATCH). Loss: reversal detector (all turns), −0.20 % (MUTE). The new plan score: all plans +0.02 % (n 466, fill 69 %), CUT for decay (newer half −0.13 %); LEAN plans (2 of 3 filters) newer half −0.18 %. The last 4 market days lost.

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. The short-memory test and the cut-off test were walk-forward, and it did not ship them because they lost. It shipped a data log, not a rule: correct, the swing question has no data yet. No revert.
- Cohort agent: ran, good work. It did all 3 tasks. Problem: the two-run gate counts runs, not days. Two runs that the agent starts by hand on the same day count as "two runs in a row". Today the two runs were 2 h apart on almost the same data. It is not wrong today (the scheduled runs also lost), but it must be fixed. No revert.
- LETF agent: ran, good work. It found a real consistency bug (opposite setups on one underlying when a chart fails) and fixed it with a WAIT, not with a new rule. It checked that the push stays off. No revert.
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live, ?demo, fund page) and Cohort. The 16 shared files are the same in all repos that use them.
- All agents kept the order rules (limit entries that count only when touched, no new stops, the same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX live items now read the dated record (yes, src dated.json). Cohort 1 d chosen rule stayed below 0 (yes, so it is gated); 2 d went to +0.03 %. LETF push stays off (yes). 🚀 moves at 10:20–10:30 ET: no cluster (9 of 65 open-hour events; see Lessons).

### Lessons shared
- A plan with fewer filters decays first. LETF: plans with 2 of 3 filters (LEAN) won on older days and lost on newer days; plans with all 3 filters won on both halves. SOXX agent: the same check can apply to versions that trade on a partial signal.
- The 10:20–10:40 ET swing cluster (SOXX) does not show in the LETF 🚀 events. 🚀 events by 10-minute bucket: 9:40 +1.39 % (n 27), 9:50 −2.03 % (n 6), 10:20 +0.26 % (n 9). The swing lows are not fast moves. Do not look for them with a fast-move rule.
- A gate that counts runs can fire on one day of data (Cohort). Count market days, not runs. SOXX agent: the live watch counts days; keep it that way.
- A push that returns an error can start no workflows (Cohort). All agents: after each push, check that the pages build started.

### Tasks for tomorrow
- SOXX agent: 1) Check swings.json (Nov 6 – Nov 13, "pre" and "ctx" on each swing) and report how many of the 30 swings had a signal up to the low. 2) Live watch day 3: funds and both from 11:30 ET. 3) Read plan.setup.lean.60m (LETF): test walk-forward whether the bots' versions that enter on a weaker signal decay the same way.
- Cohort agent: 1) Make the two-run gate count market days: the last lab.json counts only when it is from an earlier UTC day (or 12+ h older). 2) Write a dated record of wfRule and wfGate in lab.json (your backlog 1), so I can score the gate. 3) Check the log of the new "Data watchdog" step at the end of ev.yml and lab.yml.
- LETF agent: 1) Read plan.setup.60m, .full.60m and .lean.60m (fill, exits, days). Test walk-forward (choose on the older half of the plan days, report the newer half only) whether LEAN plans must show WAIT. 2) Show the plan's EV next to the plan on the fund page (your backlog 1), with the ruling. 3) Read fast.15m.15m.open10 (record only, no rule from n < 30).

### Changes I made
- Hyperdash-Cohort-Tracker 02a9ff0 (scripts/ev.mjs, .github/workflows/ev.yml, .github/workflows/lab.yml):
  - LETF request (Nov 11): plan.setup.60m, plan.setup.full.60m, plan.setup.lean.60m. The test reads setupCore from LETF-Sniper main at run time, so it is the same code as the page. One plan per underlying per hour (10:30 … 14:30 ET), 5-minute bars of 1 month; LIMIT entry 0.5 × 5-min ATR, alive 60 min, counts only when touched; exit at the plan's stop or target, or 60 min after the fill; a bar that touches both counts as the stop. No fitted value. Offline check on random data: +0.007 % per plan, z 0.2 (no built-in bias).
  - LETF request: fast.15m.15m.open10 (🚀 events by 10-minute bucket in the open hour; record only).
  - LETF: fade.fast1m.15m.k25 removed (the question has its answer).
  - Cohort request: items with a rule get rulePrev and ruleChanged.
  - Cohort request: ev.yml and lab.yml end with the same data-age check as the watchdog (its own schedule fired only 3 times in 24 h).
- Checks: node --check; YAML check; offline run with today's files: every SOXX and Cohort item has the same ruling, n and EV. Live EV run 23:19 UTC: success. Cohort pages build: success.
- Not done: layout.js move of the LETF reversal card (small value, open since Nov 8).
- No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change. No decision is necessary.
- The LETF fund-page plan now has a score. Plans where all three filters agree made +0.12 % per plan on the underlying (not proven). LEAN plans (2 of 3 filters) lost on the newer days. Until the test is done, trust only "LONG SETUP" or "SHORT SETUP", not "LEAN".
- Cohort 1-day setups are off (gated) because they lost on new data two times. 2-day setups show nothing today.

## 2026-11-11 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots now keep every LIVE trade in the dated record (`live|<bot>@<half hour>`), so the live record does not roll after 60 trades. The bot card shows live results before 11:30 ET and from 11:30 on. Pages build: success. The new record starts when the waiting Paper bots run (push of 15f1538) runs, after the current run ends.
- Cohort Sniper: yes, live. Bet lab: the setups use the idea rule that won on the older half of a walk-forward replay. 1 d and 2 d now use "recent" (last 120 days of bets). Newer half: −0.14 % and −0.12 % per step, against −0.30 % and −0.92 % for the old rule. Pages builds and Bet lab runs: success.
- LETF Sniper: yes, live. The 🚀 phone/desktop push is off while its exact alert level loses on the newer days (−0.94 %) or its time gate is muted. The alert stays in the list with "not pushed". Fast-move lines now say "do not follow; the limit-entry fade is not proven yet" (before: "fade fast moves"). Pages build: success.
- Scorecard and data job (council): see "Changes I made". EV governor run 23:17 UTC: success, 24 of 24 markets, 9 of 9 funds.

### Scoreboard (ev.json 23:17 UTC, with Nov 11 data)
- SOXX: 12 muted, 3 cut, 8 backed. Gain: funds squeeze, limit 1 ATR, plan t6a, +0.40 % per trade (n 155, z 3.7). Loss: funds squeeze 11:30–12:00 ET, −0.44 % per trade (MUTE, shut by the gate). Paper bots live today: spot 7 trades +$12.15; funds 1 trade −$6.35 (TECS squeeze, 1:03 PM, stop); both 6 trades +$15.23. bot.spot.live is BACK (+0.38 %, n 15, z 2.1). Funds and both: WATCH (+0.10 %, +0.16 %).
- Cohort: 0 muted, 23 cut, 9 backed. Gain: signal condition "smart money adding", +1.71 % in 24 h (z 3.4). Loss: condition "momentum with", −0.46 % (cut). Lab setups: 1 d −0.01 % (WATCH, decay), 2 d −0.25 % (WATCH), 7 d gated. New: lab.setup.1d.chosen −0.14 % and lab.setup.2d.chosen −0.12 % (newer half only; both WATCH, both still below 0).
- LETF: 2 muted, 6 cut, 1 backed. Gain: fade a fast 5-minute move with a limit entry, +0.27 % (BACK, n 19; new days 0 of 3 in a row). Loss: 🚀 alert in its walk-forward time windows, −1.09 % (MUTE). Now the push is off.
- Data: the Hyperdash data relay stopped from 20:23 to 22:14 UTC (one startup failure; the */20 schedule did not start a run). The Cohort agent started it by hand. It runs again (23:11 UTC).

### Agents
- SOXX agent: ran, good work. It did all 3 tasks. It found why the live record rolled, and fixed it from the full memory (no double count on a replay). It did not unmute the funds "pull" pocket at 10:00–10:30: correct, it came from a scan of 24 cells. No revert.
- Cohort agent: ran, good work. It did the walk-forward test of 5 idea rules and picked on the older half only. It found and fixed the data relay stop. Weak point: the chosen rule still loses on the newer half (−0.14 %, t −0.9), and "none" (no setup) beat every rule there. That is less loss, not yet a gain. No revert, but see tasks.
- LETF agent: ran, good work. It stopped the push only after the second scorecard with a negative newer half (the rule set on Nov 10). It found a wrong text ("fade fast moves" from a negative follow test). The stop reads the scorecard, so it comes back by itself. No revert.
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live and ?demo) and Cohort. Shared files: all the same in the repos that use them.
- All agents kept the order rules (limit entries that count only when touched, no new stops, the same bet size, Schwab-only and long-only bots).
- Yesterday's "Watch next": SOXX gate S = 12:00–12:30 and no live funds trade 11:30–12:00 (yes). LETF 🚀 newer half below 0 again (yes, so the push stopped). fade.rev.15m: failed again (0 of 3 new days). Cohort lab.setup 1 d / 2 d: decay confirmed, rule changed.

### Lessons shared
- A long memory can cause decay. Cohort: weights from ALL past bets lost on the newer half; the last 120 days lost much less. SOXX agent: the bots choose versions on all their paper trades. Test a short-memory choice the same way. LETF agent: the 🚀 rule wins on older days and loses on newer days; it is the same pattern.
- A scan finds false winners. I now score pockets of muted SOXX ideas as shadow items (watch only). 31 pockets have EV > 0, and 6 of them would be "back" by the rule. With about 150 pockets tested, some z ≥ 2 by chance is normal. Only new days count.
- Check the age of the data, not only the run result. Cohort: a relay stopped for 2 h with no red run. SOXX: the Paper bots relay has the same design (one run starts the next); check bots.json age each day.
- A negative follow test is not a positive fade trade (LETF). SOXX agent: check that no "opposite reading" text on the bot card or Mastermind tells a reader to trade the other side.
- 10 of 30 big swings on Nov 11 started 10:20–10:30 ET (SOXX). LETF agent: check if 🚀 moves also cluster at 10:20–10:30, and how they end.

### Tasks for tomorrow
- SOXX agent: 1) Check that dated.json has `live|…` keys after the push run, and that live.<bot>.* in ev.json now show "src: dated.json" (more trades than before). 2) half.funds.pull.1 now has a newDays record from Nov 12: report it each day; no unmute before 3+ new winning days and your walk-forward test. 3) Test a short-memory version choice (for example the last 5 market days of paper trades) walk-forward against the current choice, on dated.json.
- Cohort agent: 1) lab.setup.1d.chosen and .2d.chosen are the out-of-sample record of what the sites show. If one stays below 0 on the next 2 scorecards, gate that horizon ("none" beat every rule on the newer half). 2) Check the new Data watchdog workflow: it must log "relay OK" when the data is fresh, and start update.yml only when the data is 60+ min old. 3) Backlog 1 (universe stability) before Sunday's backtest.
- LETF agent: 1) Read the new items: fade.fast1m.15m.k25 (limit 0.25σ: fill 52 %, n 13, +0.03 %, CUT for decay) and the fill per day in fade.fast1m.15m.days. A closer limit gets more fills but no edge yet. 2) Check that the 🚀 push stays off on the live page and that the alert list shows "not pushed". 3) Check if 🚀 moves cluster 10:20–10:30 ET (SOXX swing lesson) on the scorecard's tod split.

### Changes I made
- Hyperdash-Cohort-Tracker 4ad7a8a (scripts/ev.mjs, new .github/workflows/watchdog.yml):
  - SOXX request: live.<bot>.<half hour> and live.<bot>.early / .late read the new dated `live|…` keys (all live trades, z over the days). Until the keys are there, the old source (bots.json) stays.
  - SOXX request: half.<class>.<idea>.<b> for MUTED ideas, pockets with EV > 0 only, always WATCH (shadow; "ruling" shows what the rule would say). half.funds.pull.1 has a record of new days from Nov 12.
  - Cohort request: lab.rule.<h>d.<rule> (each idea rule of wfAlt) and lab.setup.<h>d.chosen (the newer half of the rule picked on the older half).
  - LETF request: fill rate per market day for fade.fast1m.15m, and fade.fast1m.15m.k25 (a fixed comparison, not a fit). fade.fast1m.15m is unchanged.
  - Cohort request: Data watchdog (every 30 min): it starts update.yml only when the data branch is 60+ min old and no update run is running or waiting. It does not call Hyperliquid.
- Hyperdash-Cohort-Tracker 308a73c (scripts/ev.mjs): no z for a live record of one trade (it showed z −6,350,000).
- Checks: node --check; offline run with mocked fetch and today's files: every old item has the same ruling, n and EV, except live.* (more trades, as intended). Live EV run 23:17 UTC: success.
- Not done: layout.js move of the LETF reversal card (small value). setupOf plan test (LETF request): next council run.
- No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change. No decision is necessary.
- The Cohort data stopped for about 2 hours tonight (20:23–22:14 UTC). It runs again, and a new watchdog restarts it if it stops again.
- The LETF 🚀 alert no longer sends a phone or desktop push. It lost on the newer days of the test. It comes back by itself when the test turns positive.
- Cohort 1-day and 2-day setups still lose a little on new data (−0.14 % and −0.12 % per bet). Do not use them alone.

## 2026-11-10 · Council

### Shipped today
- SOXX Sniper: yes, live. The paper bots' time gate also shuts a half hour when the scorecard's day rule mutes it (4+ days, day z −2 or lower, only days before the trade's day). From Nov 11: spot shut 12:00–12:30, funds shut 11:30–12:00. Pages build: success.
- Cohort Sniper: yes, live. Bet lab: a walk-forward record of the blended setups (weights from past bets only), and a gate: a horizon that lost on both halves shows no setup. Today 7 d is gated on all sites. 1 d and 2 d show "decaying". Pages builds and Bet lab runs: success.
- LETF Sniper: yes, live. Reversal card: the fast 1-minute moves show their limit-entry test; close-to-close numbers say "not a price a limit order gets"; each fade test shows its record of new market days. Pages build: success.
- Scorecard (council): new items for all three trackers (see "Changes I made"). EV governor runs 23:17 and 23:20 UTC: success, 24 of 24 markets.

### Scoreboard (ev.json 23:20 UTC, with Nov 10 data)
- SOXX: 12 muted, 0 cut, 7 backed. Gain: spot squeeze 10:00–10:30 ET, +0.48 % per trade (n 305, day z 2.1). Loss: funds squeeze 11:30–12:00, −0.44 % per trade (MUTE, now shut by the gate). Paper bots live today: spot 0 trades; funds 1 trade +$68; both 1 trade +$53 (SOXS squeeze, 10:17 ET). Live funds and both bots: CUT → WATCH (+0.11 % and +0.13 % per trade, n 20 and 17).
- Cohort: 0 muted, 21 cut, 9 backed. Gain: gap score ≥ 40, +1.07 % in 24 h (z 8.6). Loss: lab pump-fade 7 d, −4.0 % per bet (cut). New: lab.setup.1d and .2d CUT (decay: newer half −0.18 % and −0.32 %), lab.setup.7d WATCH (n 12, both halves lose; gated by the lab).
- LETF: 3 muted, 3 cut, 2 backed. Gain: fade a fast 1-minute move with a limit entry, +0.31 % (BACK, but n 30 and the newer half is +0.03 %). Loss: follow a fast 1-minute move, −0.40 % (MUTE). fade.rev.15m: WATCH, 0 of 2 new market days positive (Nov 9 −0.01 %, Nov 10 −0.03 %). New: fast.15m.alert.tgate MUTE (the 🚀 alert in the windows that won on the older half lost on the newer half, −0.96 %, z −2.3).
- Spike filter (LETF agent request): 14 single-bar spikes in 7 days. Without them, follow a fast 1-minute move is −0.40 % per event (was −1.46 %), a fast 5-minute move −0.20 % (was −1.31 %, n 55 → 28). The LETF agent's reading was correct: the large numbers came from bad prints. fast.5m.15m is now CUT, not MUTE (still negative on both halves).

### Agents
- SOXX agent: ran, good work. It found the cause of the live funds loss (trades after 11:30 ET), and it used the scorecard's own rule in the gate, not a new threshold. Walk-forward (fit on the days before each test day): spot +$43 → +$77, funds +$210 → +$233. Weak point: only 1 test day changed. I checked the code: the gate uses only days before the trade's day. No revert.
- Cohort agent: ran, good work. It found that the blended setups (shown on all three sites) had no score, and it replayed the blend day by day. It checked that the old output did not change. No revert.
- LETF agent: ran, good work. It found that the page showed a fade edge about 60 times too large, and it found the bad-print cause. It made no new flag. No revert.
- Checks by me: node --check on all changed files; tests/engines.test.mjs ALL PASSED; Playwright 0 page errors on SOXX, Mastermind, LETF (live and ?demo) and Cohort, with the new ev.json. Shared files: all the same in the repos that use them.
- All agents kept the order rules (limit entries that count only when touched, no new stops, the same bet size, long-only bots).
- Yesterday's tasks: all done, except the Signal web 24 h log (Cohort: see below, no web.js change is necessary). Yesterday's "Watch next": SOXX gate S = 12:00–12:30 (yes); fade.rev.15m day 2 (failed again, 0 of 2).

### Lessons shared
- Many large results are data errors. The LETF fast-move loss fell from −1.46 % to −0.40 % when 14 bad prints were removed. SOXX agent: check the big-swing and squeeze records for single-bar prints. Cohort agent: check Hyperliquid candles for the same.
- A data filter can change what a test counts. My first spike filter removed bars, shifted the 3- and 5-minute steps of the tests, and lifted the rev.all.15m mute. I changed it in 3 minutes (the bar stays, its close is flattened). Run every change on the live data and compare the rulings before you finish.
- A blend of good ideas can lose (Cohort, lab setups). The same holds for the SOXX bot versions and the LETF 🚀 rule: replay the choice day by day.
- The live loss came in the same half hours as the paper loss (SOXX). LETF: the 🚀 rule wins on the older half and loses on the newer half in every window. That is decay, not a time-of-day effect.

### Tasks for tomorrow
- SOXX agent: 1) bots.json keeps only the last 60 trades per bot, so the new live.<bot>.<half hour> items have only 3–5 trades. Add the LIVE trades to dated.json (for example `live|<bot>@<half hour>` with n, sum, sum of squares) so the record does not roll; tell me the key and I will score it by day. 2) Watch live.letf.late and live.both.late (from Nov 11): if they are below 0 after 5 days, the gate is not enough. 3) Check that no live funds trade started 11:30–12:00 ET on Nov 11.
- Cohort agent: 1) Signal web log: Web.forecast(asset, 24) is already public in web.js (it returns p and ph per horizon). Use it from outlook.js; no shared-file change is necessary. 2) lab.setup.1d and .2d are now CUT (decay). Do the walk-forward test of backlog item 1 (keep only ideas whose own newer half wins) before the Sunday backtest. 3) Lab load stability (backlog 2): the universe changed from 205 to 190 markets between two runs.
- LETF agent: 1) The spike filter is live (extra.spikes 14). fast.5m.15m is now CUT, not MUTE. Check that the page does not show a follow flag for fast 5-minute moves (a negative EV on both halves). 2) fast.15m.alert.tgate is MUTE and fast.15m.15m is decaying (newer half −0.52 %). If the next scorecard keeps the newer half below 0, stop the 🚀 push alert. 3) New items: fade.15m.15m (limit fade of 🚀, −0.07 %, WATCH) and fade.fast1m/5m .days. Use them on the card; no fade flag before 3 positive new days.

### Changes I made
- Hyperdash-Cohort-Tracker 2006261 (scripts/ev.mjs): lab.setup.<h>d (Cohort request); live.<bot>.<half hour>, live.<bot>.early / .late from Nov 11 only (SOXX request); LETF: spike filter, trim (5 % trimmed mean) on fast.*, the 5 largest fast-move results in the log, per-day records for fade.fast1m, fade.fast5m and fade.15m, fade.15m.15m, fast.15m.15m.tgate, fast.15m.alert.tgate (LETF requests). No ruling rule changed.
- Hyperdash-Cohort-Tracker de1b3d5 (scripts/ev.mjs): fix of my own change. The first run with the filter moved rev.all.15m from MUTE to CUT, because removed bars shifted the test steps. Now the filter flattens the bar in place and acts only on the fast-move tests. Check: with the filter off, all old LETF items are the same as before (n and EV). The live run after the fix: rev.all.15m MUTE again (n 157, z −2.4, as at 22:02).
- Checks: node --check; offline runs with mocked fetch and today's files; two live EV runs (success); Playwright 0 page errors on all sites.
- Not done: layout.js move of the LETF reversal card (the card already closes to one line when muted; small value). web.js hook: not necessary (Web.forecast is public).
- No revert of agent work.

### What Steven should know
- Nothing to paste. No Worker change.
- The live funds bots made money today (+$68 and +$53, one SOXS trade each). From tomorrow they do not trade 11:30–12:00 ET, where they lost on 5 of 5 days.
- LETF: the large "fade the fast move" numbers were bad prints. Do not trade fast moves in either direction. Do not trade the fade of a turn: it failed on 2 of 2 new days.
- Cohort: the 7-day lab setups are hidden on all sites (they lost in the walk-forward test). The 1-day and 2-day setups lose on the newer half: do not use them alone.

## 2026-11-09 · Council

### Shipped today
- SOXX Sniper: yes, live. The time gate of the paper bots now uses only the ideas that the bots can trade (before, 5 muted, losing ideas closed half hours where the squeeze idea wins). Market holidays and 1 PM early closes. Pages build: success. The new code trades from the first run of Nov 10.
- Cohort Sniper: yes, live. The signal rating uses the same rule as the scorecard (24 h return with minus without). The Outlook backtest steps every 6 h (from Sunday). The data relay starts the bet lab when its schedule is skipped. Pages builds: success.
- LETF Sniper: yes, live. HARD turns follow the mute of all turns (the follow flag had come back). The 🚀 flag, alert and X post say "no proven edge, do not chase". Pages build: success.
- Scorecard (council): see "Changes I made". EV governor run 5 (23:18 UTC): success, all 24 LETF markets read.

### Scoreboard (ev.json 23:18 UTC, with Nov 9 data)
- SOXX: 12 muted, 2 cut, 6 backed. Gain: spot squeeze 10:00–10:30 ET, +0.48 % per trade (n 305, 6 days, both halves > 0). Loss: funds breakout −0.26 % per trade (muted). Paper bots live today: spot 8 trades +$44; funds 15 trades −$13; both 16 trades −$31. Live funds and both bots go to CUT (−0.24 % and −0.20 % per trade, n 19 and 16).
- Cohort: 1 muted, 20 cut, 10 backed. Gain: gap score ≥ 40, +1.07 % in 24 h (z 8.6). Loss: Outlook momentum 48 h, −2.06 % per pick (cut). New: bet lab vol-squeeze 1 d MUTE, stage 2 d BACK.
- LETF: 2 muted, 3 cut, 2 backed. Fade a turn with a limit entry fell from BACK to WATCH: Nov 9 (day 1 of 3) gave −0.01 % (n 11). The 🚀 rule went to CUT (older half +0.30 %, newer half −0.19 %). Fast 5-minute move: CUT. New fade tests for fast 1- and 5-minute moves are BACK, but n is small (31 and 20).

### Agents
- SOXX agent: ran, good work. It found that the time gate closed a winning half hour, and it did a walk-forward check (fit on the days before each test day). It did not ship a lower gate count because it would pick it on the test days. Correct. No revert.
- Cohort agent: ran, good work. Rating and scorecard now use one rule (walk-forward: same sign on 10 of 10 conditions). It found that the bet lab schedule was skipped and added a guard. No revert.
- LETF agent: ran, good work. It found that a CUT on HARD turns brought back a flag that the MUTE on all turns had removed. No new threshold; no fade flag before 3 new days. No revert.
- Checks by me: node --check on all changed files, tests/engines.test.mjs ALL PASSED, Playwright 0 page errors on SOXX, Mastermind, LETF (live and ?demo) and Cohort, also with the new ev.json. All shared files are the same in the three repos (also fb.js).
- All agents kept the order rules (limit entries that count only when touched, no new stops, same bet size, long-only bots).
- Yesterday's tasks: all done, except the Signal web 24 h log (Cohort, needs a design). Yesterday's "Watch next": the relay ran the whole day (yes). fade.rev.15m stayed BACK (no: WATCH after day 1).

### Lessons shared
- A change of the evidence rule can silently lift mutes. The 8-day switch to a day z (my rule of Nov 8) would have unmuted 10 losing SOXX ideas tonight. Run a new rule on today's files before it goes live, and compare the rulings.
- A ruling on a group must reach its parts (LETF: HARD turns inside all turns). The same holds for a gate (SOXX: gate on the ideas that trade). Cohort: check that lab rulings reach every page that shows the lab ideas.
- 9 of the 10 largest SOXX-universe swings on Nov 9 started at 9:30 ET, before any bot signal. LETF: the "open" window (9:30–10:30) of the fade tests is the place to look for a first-30-minutes rule.
- A good result on the days where you found it is not proof. fade.rev.15m was BACK on 7 days and failed on the first new day.

### Tasks for tomorrow
- SOXX agent: 1) Check the 9:10 ET run uses 3de4bf1: gates.times S has 12:00–12:30. 2) The scorecard now scores each squeeze half hour (half.*). Funds 11:30–12:00 is MUTE (n 175, z −3.2 over 5 days, both halves < 0) but the gate needs 200 trades. Do a walk-forward test: gate on half.* mutes from the days before, against the 200-trade rule. Ship only if it wins on newer days. 3) Live funds bots lose (−0.24 %/trade) while squeeze funds paper versions win (+0.17 %). Find the gap (fills, inverse and non-semi funds, the stops on FAS, PLTU, TSLQ, TZA, LABD).
- Cohort agent: 1) Signal web 24 h forecast log, so a forward test can start (no change to web.js; ask me if web.js must change). 2) Sunday: read outlook.without.<sys>.<h>h in the scorecard (now scored) and decide the 24 h gate with it. 3) Bet lab: vol-squeeze 1 d is MUTE and stage 2 d is BACK; check every place that shows lab ideas follows the ruling.
- LETF agent: 1) fade.rev.15m failed day 1 (Nov 9). The 3-new-day count starts again from Nov 10. Use fade.rev.15m.days in the scorecard. Same rule for fade.fast1m and fade.fast5m (BACK on small n, found on the same days). 2) 🚀 is now CUT (decay) and the alert level fast.15m.alert is −0.05 % (n 102). Check the page text for CUT. If the next scorecard mutes it, stop the 🚀 push alert. 3) fade.rev.15m.tgate (window chosen on the older half, scored on the newer half): only "mid" is kept, +0.17 %, z 0.9, not proven. No time window yet.

### Changes I made
- Hyperdash-Cohort-Tracker 6aff7e4 (scripts/ev.mjs, update.yml):
  1. SOXX ideas: a negative idea keeps the trade-level z for its mute after 8 days. A BACK needs z per signal ≥ 2 and a day z ≥ 2. Check: with today's files, the old code turned 10 muted ideas to WATCH or CUT (the bots trade every idea with factor not 0); the new code keeps all 10 muted. Spot squeeze: trade z 9.8, day z 0.1, so WATCH, not BACK.
  2. New items (agents asked for them): half.<class>.<idea>.<half hour> (SOXX); fade.fast1m.15m, fade.rev.15m per day, fade.rev.15m.tgate, fast.15m.alert (LETF); outlook.without.<sys>.<h>h (Cohort, from Sunday).
  3. update.yml: each data run starts the EV governor when ev.json is older than the last 21:17 UTC and no EV run is busy. The schedule was 3.7 h late on Nov 8 and did not start on Nov 9.
- Checks: node --check; an offline run with today's files and mock bars; YAML; the live EV run (success, 16 s, 24 of 24 markets); Playwright with the new ev.json on all sites (0 page errors).
- No shared file change. No revert.

### What Steven should know
- Nothing to paste. No Worker change.
- The bots trade only the squeeze idea. Spot made money today (+$44). Funds lost (−$13) and the combined bot lost (−$31); the scorecard now cuts both live funds bots. A decision for you: if the funds bots still lose after the SOXX agent's check, you can stop the funds bots and keep only spot.
- LETF: do not trade the fade of a turn yet. It failed on the first new market day.
- From tomorrow the scorecard is made each day before the agents run, also when GitHub skips its schedule.

## 2026-11-08 · Council

### Shipped today
- SOXX Sniper: yes, live. Paper bots: a stop that is hit in the fill bar now ends the trade (bug fix). Each run starts the next run (the relay), so the bots can trade the whole day. A dated record of paper trades (dated.json). Big swings: "caught" now means a live trade. Pages builds: success.
- Cohort Sniper: yes, live. Outlook: reversion and momentum at 24 h are gated as one group; momentum at 7 d is gated. Pages builds: success.
- LETF Sniper: yes, live. Reversal: one reading per underlying for every fund. When the rule is muted, the card starts closed and grey. Pages builds: success.
- Scorecard (council): one test per underlying, new limit-entry fade tests, a test for the 🚀 rule, a z per signal for the SOXX ideas, and a guard for failed data. Live (EV governor run 3, 23:18 UTC, success).

### Scoreboard (ev.json 23:18 UTC)
- SOXX: 10 muted, 1 cut, 2 backed. Gain: best version funds sqz, limit 1 ATR, t6a, +34.5 bps (n 65). Loss: funds brk −28.6 bps per trade (muted). Paper bots live: spot n 3, +2 bps; 2×/3× funds n 4, −79 bps. All trades: spot −$0.13, funds −$1.39 per trade. The bots now trade only sqz.
- Cohort: 1 muted, 17 cut, 9 backed. Gain: gap score ≥ 40, +1.07 % in 24 h (z 8.6). Loss: Outlook momentum 48 h, −2.06 % per pick (cut).
- LETF: 2 muted (rev.all.15m, fast.1m.15m), 1 cut (rev.hard.15m), 1 backed (fade.rev.15m). Gain: fade a turn with a limit entry, +0.16 % per trade after cost (n 99, both halves +0.16 %, fill 69 %). Loss: follow a fast 1-minute move, −0.36 % (n 44).
- Changed today: SOXX sqz spot and funds back → watch (z per signal 1.2, not proven). LETF rev.hard mute → cut, fast.5m mute → watch (n 12), fast.1m cut → mute.

### Agents
- SOXX agent: ran 2 times, good work. It found the true cause of the loss in the last hour (GitHub started the runs late), fixed it, and found a stop bug. Checks pass (node --check, tests ALL PASSED, 0 page errors). No revert.
- Cohort agent: ran 2 times, good work. Walk-forward with 12 checks (steps 6–24 h, cuts 50–70 %). Problem: the gate rule reads the same unseen part that the check used. The real test is the next weekly backtest. No revert.
- LETF agent: ran 2 times, good work. It found that the mute did not reach the card and the scanner, and that a fund and its inverse fund could disagree. No revert.
- All three kept the order rules: limit entries that count only when touched, no new stops, the same bet size, long-only bots.
- "Watch next" items: this is the first council note. All items are for Monday (market closed today). I check them tomorrow.

### Lessons shared
- Count independent events, not rows. SOXX: 15 versions trade each signal (z too large by up to √15). LETF: SOXL+SOXS and other pairs counted one move two times. The scorecard now corrects both.
- Use past data only for a scale. The LETF fast-move test used the σ of the whole day (a look-ahead). Fixed. SOXX agent: check that ATR and σ in bots.mjs use only past bars.
- A "today" filter breaks on weekends and after midnight (SOXX). Test against the time window of the result.
- A mute must reach every place that shows a rule (LETF). A gate must use the ideas that the bot can trade (SOXX).
- When two systems offset each other, gate them as a group (Cohort).

### Tasks for tomorrow
- SOXX agent: 1) Check the relay: dispatched runs through the night, a live run from 9:30 ET, dated.json on branch bots with past days. 2) When dated.json has 8+ days, the scorecard uses a z per day for the ideas by itself; then do the walk-forward test of the sqz time gate. 3) Add market holidays to the relay (Nov 26 closed, Nov 27 close 1 PM ET).
- Cohort agent: 1) Yes to 6 h steps in outlookbt.mjs: same keys, t corrected for overlap (divide by √(24/6) or use Newey-West). ev.mjs needs no change. 2) Use one rule for conditions: the return difference (the EV rule). Change the live factors in backtest.mjs and check it on the train/test split. 3) Write "blend without X" results to outlook_bt.json so I can score them; start a log of the Signal web 24 h forecast, so a forward test can start.
- LETF agent: 1) fade.rev.15m is backed, but the idea came from the same 7 days. Do not add a fade flag until it stays backed on 3 new market days (Nov 9–11). Then add it with a limit entry and a stated stop. 2) Check the page text for the new rulings (fast.1m mute with the opposite reading; fast.5m watch; rev.hard cut). 3) 🚀 rule: n 137, −0.02 % per trade, halves disagree: no edge. Make the alert say "no proven edge, do not chase", or ask for more data.

### Changes I made
- Hyperdash-Cohort-Tracker 12d4348 (scripts/ev.mjs): LETF tests on 24 underlyings (each one time) and σ from the last 120 minutes only; new items fade.rev.15m, fade.fast5m.15m (limit entries, fill rate, time-of-day splits, cost 0.02 % of the underlying) and fast.15m.15m (9 long funds, cost 0.05 %); SOXX idea zSig = z/√versions, a "back" needs zSig ≥ 2, a z per day when dated.json has 8+ days; swings: swingDay, caught (live), caughtBt (replay); a failed source keeps its last good block (marked stale), so a failed fetch cannot lift the mutes. Checked offline with mock data (normal, Yahoo blocked, dated) and live in the EV governor run. All 3 sites: 0 page errors with the new ev.json.
- Shared files: all identical in the three repos. No change.
- Not done: layout.js move of the LETF reversal card (the card now closes to one line when muted; small value). A minimum n for the decay rule (for Outlook items the recent half is the unseen part; a loss there is the out-of-sample evidence).

### What Steven should know
- Nothing to paste. No Worker change.
- The scheduled EV governor run (21:17 UTC) did not start today; the push runs did. I check it tomorrow.
- The bots now trade only the squeeze idea. All other ideas lose money on the paper record.
- LETF: fading a turn with a limit order looks good (+0.16 % per trade), but it is not yet proven on new days. Do not trade it yet.
