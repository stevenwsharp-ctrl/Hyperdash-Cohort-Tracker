# Cohort Sniper

A GitHub Pages tracker. It finds Hyperliquid markets (crypto, stocks, indices, ETFs, commodities, FX) where the **smart** Hyperdash cohorts and the **fool** cohorts hold opposite sides.

- Smart (default): Extremely Profitable + Very Profitable (all-time PnL)
- Fools (default): Unprofitable + Very Unprofitable + Rekt
- Red flag: a smart cohort holds the other side (example: Very Profitable is bullish when the setup is smart short)

## How it works

1. `.github/workflows/update.yml` stays on all the time: each run lasts about 55 minutes and checks Hyperdash every 20 seconds. Hyperdash makes a new snapshot every 5 minutes, and each new one is pushed. A new run starts every 20 minutes and waits in the queue, so there is no gap (cancelled queued runs are normal).
2. `scripts/fetch.mjs` gets the cohort data from the Hyperdash API (`api.hyperdash.com/graphql`).
3. The workflow pushes `latest.json`, `history.json` and `status.json` to the `data` branch. It replaces that branch each time, so the repo stays small. History keeps 7 days.
4. `index.html` (GitHub Pages, `main` branch) reads the data from `raw.githubusercontent.com/<owner>/<repo>/data/`.

The browser cannot call the Hyperdash API directly from another site (CORS). That is why the GitHub Action does the fetch.

Site: https://stevenwsharp-ctrl.github.io/Hyperdash-Cohort-Tracker/

## Setup (web only)

1. Make a new **public** repo. Upload all files, with the `.github` and `scripts` folders.
2. Settings → Pages → Deploy from a branch → `main`, `/ (root)`.
3. Actions tab → enable workflows → "Update Hyperdash data" → Run workflow.

## Trade tools

- **Trade with**: the US stock, proxy ETFs and leveraged / inverse ETFs for each market, and which have listed options (Cboe list) and weekly options. Leveraged ETFs are found by name in the Nasdaq Trader list of all US listings, every 12 hours.
- **Option stats** (Cboe, 15-min delay) for the top setups: ATM IV near 30 days, put/call ratios, expiries.
- **Funding**: Hyperliquid funding per year, and if the smart side earns or pays it.
- **Track record** tab: what the price did 4h and 24h after each signal.
- **CSV** button: export the table.
- **Alignment trend**: gap change over 30m / 1h / 4h / 24h / 7d (7d shows only once there is a full 7 days of history), a chart per market, and the **Changes** tab (expert exits, flips, fades, adds, new setups).
- **Trader count**: bias blends $ (60%) and trader count (40%), so a few whales cannot set the side alone; "Whale-driven" flag when they disagree.
- **Rating** = disparity × context (liquidity, funding, trend/exits, momentum, earnings, macro regime from VIX/S&P/BTC, news sentiment).
- **Listing filters**: S&P 500, NYSE, Nasdaq.
- **News**: Hyperdash news stream (Bloomberg, WSJ, CNBC, squawks) + Yahoo Finance per ticker, matched to markets; popups on the page, desktop notifications, and `news` / `macro` alert types.
- **Coin specialists**: for the top 30 setups, the 30 largest holders of each coin are checked: win rate on this coin vs overall (adjusted for few trades), coin PnL, and wallets that look like one trader. "Specialists agree / disagree" adjusts the rating.
- **Leverage, liquidations, stops**: open positions of the top holders from Hyperliquid (leverage, real exposure, entry, liquidation price, stop and target orders), good vs bad traders per side, a price ladder, "liquidation fuel" and "smart near liquidation" rating factors, and a Traders tab with the best and worst traders on these coins.
- **Loss-cut habits and liquidation history**: for each top holder, the median move against them when they close a losing trade (last 100 closed trades), the implied exit for their open position, and how often they were liquidated in 60 days. Shown for good vs bad traders per coin and in the Traders tab.
- **Froth / bloodbath**: per-market heat scores (fast moves vs normal volatility, funding, open interest, liquidations, RSI, stretch, volume), a Heat tab, row badges, popups and `froth` / `bloodbath` alerts (`ALERT_HEAT_MIN`, default 60).
- **Funding card**: next-payment countdown (Hyperliquid pays hourly), cost or income per timeframe, Binance/Bybit comparison, 24h trend; carry over a 72h hold weighed against the backtested edge.
- **Flow / liquidation map / volume profile** (`scripts/flow.mjs`): all traders' long/short flows, taker flow (CVD), resting liquidations ±30% with max-pain zones, options max pain, 30d/7d volume profile.
- **Fidelity filter**: single stocks without a US listing are hidden and get no alerts (toggle in Settings).
- **Live prices**: the page reads Hyperliquid prices and funding directly every 20 seconds.
- **Alerts**: add repo secret `NTFY_TOPIC` (ntfy phone app) and/or `DISCORD_WEBHOOK_URL`. Optional repo variables: `ALERT_MIN_SCORE` (default 65) and `ALERT_TYPES` (default `setup,exit,flip`; also `fade`, `add`, `new`). Test: Actions → Run workflow → tick "Send a test alert".

## Cohort Flow page (flow.html)

`flow.html` charts any market with the exact Hyperliquid price and volume, and shows where each Hyperdash cohort buys and sells.
- Compare any two cohorts (default Smart vs Fools; also each PnL cohort, each size cohort, all traders).
- Timeframes 5m to 1w. Flow panes per cohort: net $ bought or sold per candle, bright = opening, pale = closing. Net position pane.
- Cohort profile: at which prices each cohort bought and sold in the visible range. Est. average entry lines. Big-flow markers.
- Range table for all cohorts: long adds, long cuts, short adds, covers, "cut loose" (closed under water), average add price, est. entry, trader count change.
- Orders waiting to be filled: order book heatmap (all resting orders, every 15 min for 24 h on the server and every 10 s while the page is open), the live book, and the entries / stops / targets of the top good and bad holders (from `levels.mjs`).
- Scanner of every market: smart vs fools net flow over 1h / 4h / 24h / 7d.
- The same drawing tools as the market chart.

Data: `scripts/cohortbook.mjs` runs after each new snapshot and pushes `cf/<COIN>.json` and `cf/_index.json` to the `cohort` branch
(5-minute rows for 2 days, 15-minute to 7 days, hourly to 30 days). Flow = change in open positions, price-adjusted. Trades opened and closed inside 5 minutes are not seen.

## Market chart (each market)

Open a market row: the detail starts with a live chart (TradingView Lightweight Charts, candles from Hyperliquid).
- Timeframes 1m, 5m, 15m, 1h, 4h, 1D; updates every few seconds.
- VWAP with ±1σ/±2σ bands, EMA 9/21/50, Bollinger 20/2, volume, volume profile of the visible range.
- Liquidation map as side bars, max pain for longs and shorts, 30-day POC and value area, options max pain (scaled to the perp).
- Smart-money events (exit, flip, fade, add) as markers, and a lower pane with smart bias, fools bias and the gap from the 5-minute snapshots.
- Drawing tools: trend line, extended line, ray, level, alert line (browser alert when price crosses), parallel channel, zone, Fibonacci, long/short position with R:R, measure. Drawings are kept per market in your browser; select one and press Delete to remove it.
- Snapshot (saved and copied to the clipboard) and full screen.

## Site tools

Light and dark mode, page width (fit screen by default), a heartbeat for the live prices, a terms / disclaimer / privacy page, link-preview image (`og.png`) and tab icon. Contact: sniperdesk.tribunal635@passmail.net.

## Backtest

`.github/workflows/backtest.yml` (every Sunday, or Actions → Backtest → Run workflow, 2–3 hours) rebuilds the hourly positions of ~2,400 sampled traders (best and worst by all-time PnL) from their Hyperliquid fills, puts each one in the cohort they were in at that hour, recomputes the smart-vs-fools gap per market, and tests it against the next 4h / 24h / 72h move. Fit = first 60% of the window, check = last 40%. Results go to the `backtest` branch and the **Backtest** tab. Conditions that move the hit rate the same way in both periods set the size of the matching rating factor; the rest are removed.

## Cycle, Key points, Things to look for

`scripts/cycle.mjs` labels each market's cycle phase from daily candles (moving averages, 90-day range position, RSI, volatility). Each row shows **Key points** (state) and **Things to look for** (levels and events that would confirm or break the setup).

## Notes

- The repo must be public (raw data links and free Pages need this).
- GitHub stops scheduled workflows after 60 days with no repo activity. Push any commit to start it again.
- If the Hyperdash API blocks GitHub servers, the page shows the error from `status.json`. Then run `node scripts/fetch.mjs data` on your own computer and serve the folder.
- The Hyperdash API has no public docs. If they change it, the fetch can stop. The page shows the data age.

## Starred sheet, market overview and help

- Click ☆ next to a market to star it. The **★ Starred** tab (also in the Excel-style sheet tabs at the bottom of the page) shows your starred markets as a worksheet: price, 24h, setup, rating, gap, smart and fools bias, gap change 1h/4h/24h, rank in your filter, funding, smart $, flags, ways to trade, earnings and news. Double-click a row to open the market.
- The top of the sheet shows the market: Dow, S&P 500, Nasdaq, Russell 2000, VIX, 10Y yield, oil, dollar index (through the Worker), and live 24/7 Hyperliquid perps (Nasdaq-100, S&P 500, WTI and Brent oil, gold, silver, BTC, ETH, SOL).
- For each starred market: the last 5 major trades of the best and of the worst traders among its top holders (fills from Hyperliquid, 14 days, refresh every 2 minutes). New trades show in yellow and as a toast.
- Hover any column heading for a floating explanation.
- Light / dark mode: button in the header and in the bottom sheet bar.
- Alignment trend: the top row is the gap change in points (not the rating); the bottom row is the rank by gap size among the markets that pass your filters, and its move in each window.
- **Order changes**: for each starred market, the open orders of its best and worst holders are checked about every 2–3 minutes. A moved price, a changed size, a cancel-and-replace, or a large new or pulled order shows on the card and as a toast.
- **ETF lens**: the SOXX holdings that have a Hyperliquid perp, weighted like the index: smart vs fools bias per holding and for the basket. Plus the leveraged-ETF rebalance estimate and the rebalance / after-hours study from SOXX Sniper (shared in the same browser). `basket.js` is the same file in both repos.
- **Spot**: spot buys, sells and holdings of the best and worst traders (crypto spot only; stocks trade here only as perps).
- **Chart**: same look as SOXX Sniper (session shading, VWAP ±σ bands, PDH / PDL / prev close / pre-market high-low for stock perps, RSI pane). The Starred sheet has its own live chart; click a row or a chip to switch.
- Rate limit: Hyperliquid allows about 1,200 request weight per minute per IP. Live prices refresh every 20 s, the chart every 6 s, and trader reads are spread out; after a 429 the page waits 30–60 s.
- **🕸 Signal web** (`web.js`, the same file in SOXX Sniper): every signal from both sites is a node. Every 30 minutes each market gets a snapshot of its live signals and price; 4 hours later the snapshot is scored and the web learns (online logistic regression): a weight per signal, each signal's own record, and how pairs of signals do when they agree. SOXL / SOXX / SOXS feed one "SEMIS" asset, so both sites train it together. After 100 scored snapshots its forecast becomes a rating factor (up to ±8%). Market-maker inventory is a signal too, with its own 4-hour record.
- **Spot flow** (`scripts/spotflow.mjs` in the data job, `spotflow.js` on the page, shared with SOXX Sniper): every trade on Hyperliquid's 16 biggest spot pairs through the websocket, with both wallets. 5m / 15m / 1h / 4h / 24h: taker buy vs sell per token, big trades ($25K+), the biggest spot traders that take a side (market makers kept apart), newest big trades. Needs Node 22 in the workflow (set).
- **Why they trade** (`why.js`, shared with SOXX Sniper): for each big trade of a starred market's best / worst holders, the belief behind it is read from the context at that moment (buy the dip, chase the breakout, fade the rally, average down, ride the closing rebalance, after-hours bet, bet before earnings, take profit, cut a loser…) and checked 1h / 4h / 24h later. The card shows which beliefs lose money for the worst traders, which work for the best, and what each belief means if you trade the market right now.
- **Signal web v2**: three horizons (1h, 4h, 24h), each with a fast and a slow learner blended by recent loss (it relearns within hours when the market changes); adaptive per-weight steps; "× volatility" copies of every signal (learns which signals work in calm vs wild markets); learned link features for the strongest signal pairs. More nodes: smart $ flow, expert exits, froth / bloodbath, taker flow, smart side near liquidation, news tone (Cohort); every Sniper-read input, radar lean, macro calm, after-hours perp (SOXX). Past data is learned for all three horizons.
- **Rating that learns**: every 30 minutes the top 80 setups and all their factors are saved; after 4h and 24h each factor is graded against what price did for the smart side. Factors that helped gain trust, factors that misled lose it (×0.2–×2.5), and the rating uses factor effect × trust. The rating card shows the live hit rate by rating band. The signal web's influence grows with its measured accuracy (0 at 50%, up to ±12%), and live spot takers on the same coin (Hyperliquid spot) are a factor too.
- **Weekly review** (`review.js`): the page grades every setup of the last 7 days (`history.json`; one per market per day) on the smart side 24h later. Three conditions are tested against the rest: late entry (price already moved 2%+ with the smart side in 24h), pull-back (moved 2%+ against it), and a single stock with a very wide gap (raw 120+, score 60+). A steady condition (30+ setups, same sign on 2 of 3 days) changes the rating (×0.75–1.20); the late-entry / pull-back factor replaces the backtested 24h momentum factor when both agree. The card at the top of Setups shows the table. Week of Nov 1–6, 2026: late entries won 35% vs 62%, pull-backs 75% vs 48%, very wide stock gaps 40% vs 54% (Alibaba: smart short, fools long, price +11%).

## First Breaths (fb.js · shared by LETF Sniper, SOXX Sniper, Cohort Sniper and Mastermind Investor)

A spider-web intelligence factor that finds the first signs of an inflection point. Open a stock, ETF or crypto (fund page, stock page, an open Cohort row, or a Mastermind search) and the First Breaths card shows two lists:

- **Reversal breaths** (the move may turn): RSI divergence, volume climax, rejection wick, VWAP 2.5σ snap back, failed breakout, structure break, engulfing bar, VWAP lost, squeeze or range break against the move.
- **Continuation breaths** (the move may amplify): range breakout on volume, pullback to EMA 20 held, flag breakout, squeeze release, higher low / lower high, momentum ignition, VWAP reclaimed.

A list with no breath is not shown. Each breath shows the exact bar it flashed on (1m or 5m bar close), when the page pushed it, its price, the ±1 ATR test levels, its learned reliability and how often it repeated.

- Live data: Yahoo 1-minute bars through the Worker every 15 s (stocks and ETFs, with extended hours); Hyperliquid 1-minute candles every 5 s (crypto and Hyperliquid markets). Only closed bars count.
- Learning: every breath is scored when its time is up (1m: 15 bars, 5m: 6 bars): a hit if price went +1 ATR its way before −1 ATR against it. On the first open, the last 3–5 days are scored at once. Reliability = this market's hit rate, pulled toward the same breath's rate on all markets of the same kind. Breaths that fail (under 46% over 30+) are hidden; ★ proven = 30+ scored and 57%+. The ranking favors strong, reliable and repeated breaths.
- Push: new breaths are highlighted; reliable, repeated or confirmed ones also pop up. Sound and browser notifications are buttons on the card.
- The live breaths feed the spider web as `fb.rev` and `fb.cont`, and the scored results go to the knowledge hub.
- No Worker change is needed (it uses the existing `/chart` route).

## Human Factor (hf.js · shared by SOXX Sniper, LETF Sniper and Cohort Sniper)

The Human Factor card shows where the crowd's money goes. It is at the top of the main page, below the price strip. It is a part of the spider web intelligence.

1. **Bullseye.** A dart board with 20 places for money: 11 sectors (XLK, XLC, XLY, XLF, XLI, XLE, XLB, XLV, XLP, XLU, XLRE), 5 themes (semis SMH, software IGV, biotech IBB, small caps IWM, speculative growth ARKK) and 4 havens or alternatives (long bonds TLT, gold GLD, US dollar UUP, Bitcoin). Each wedge has 3 rings: inner = today, middle = this week, outer = 1–3 months. Green = money in. Red = money out. The center shows the #1 place for money today. The darts 1, 2 and 3 show the top 3 places today. Tap a wedge to see its details.
2. **Sector Pulse.** A table of the 20 places with a score from −100 to +100 for each time frame: low (today), medium (5 days) and high (1–3 months), plus a blend. Each row shows a trend label (Pouring in, Fresh money, Bottom fishing, Buying the dip, Profit-taking, Fresh selling, Draining out), the speed (speeding up or slowing), the volume today against normal, and the leveraged ETFs that ride it (bull / bear). Sort by any time frame. Filter by sectors, themes or havens.
3. **What money is doing.** The crowd mood (Panic, Fear, Calm, Greed, Euphoria) from risk-on flow against haven flow, the number of places that are up, and the VIX. The places money goes INTO and comes OUT OF today, the rotation (from → to), what the crowd does (chasing, fleeing, hiding, risk-on, herding, rotating, bottom fishing, taking profits, loud or quiet), the leaders on each time frame, and what it means for this site (semis for SOXL, the leveraged funds for LETF Sniper, Bitcoin and the mood for Cohort Sniper).

**Score.** Relative move = the return of the place minus the return of SPY, in units of its normal daily move. Money flow = Chaikin money flow (where each bar closed in its range, weighted by volume). Crowd size = dollar volume against normal. Score = (0.6 × tanh(relative move / 1.2) + 0.4 × money flow × 2.5) × (1 + 0.5 × (crowd size − 1)), limited to ±100. Today uses 5-minute bars with pre-market and after-hours. Week uses 5 daily bars. 1–3 months = 0.6 × 21 days + 0.4 × 63 days.

**Honest check.** "Does following the flow pay?" tests the last ~6 months: the top 3 places of the week against the bottom 3, on the next day and the next 5 days. The **Daily bullseye log** keeps the top 3 and bottom 3 of each day for 30 days (in this browser).

**Spider web.** The card sends `hf.low`, `hf.med` and `hf.high` for each place to its ETF, to its leveraged funds (bear funds with the sign flipped) and to its large stocks (for example NVDA, AMD and TSM get the semis flow). It sends `hf.mood` to the main risk assets (SOXL, TQQQ, SPXL, BTC, ETH and others; SOXS, SQQQ, SPXS with the sign flipped). The web learns the weights. The EV governor can cut or mute each part (`EVR.factor(site, "hf.low")`).

**Data.** Yahoo bars through the same Cloudflare Worker (`/chart`): daily bars every 30 minutes, 5-minute bars every 2 minutes (slower when the tab is hidden). You do not have to change the Worker. Test: `node tests/hf.test.mjs` (SOXX Sniper repo). It is context, not advice.

## Why use Hyperdash

- **See the smart money.** Hyperdash sorts Hyperliquid traders into cohorts by all-time profit and size. You see what the most profitable and the least profitable traders hold now.
- **Follow any wallet.** See open positions, entry prices, leverage and liquidation prices.
- **Check a signal at the source.** This tracker uses Hyperdash data. Open Hyperdash to look at the same cohorts and wallets.
- **One place for many markets.** Crypto, stocks, indices, commodities and FX that trade on Hyperliquid.

**[Join Hyperdash](https://hyperdash.com/join/shaaarrrp)**

_Referral link: the owner of this repo can get a reward when you join._
