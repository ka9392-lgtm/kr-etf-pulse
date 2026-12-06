# KR ETF Pulse

**A one-page research studio for Korean and US ETFs.**

Compare 18 representative funds on cost and distribution, model what an expense ratio really costs over 20 years, generate a structured research brief for Grok / ChatGPT / Claude, and wire the whole thing to Korea's public data APIs.

![license](https://img.shields.io/badge/license-MIT-2ee6a8)
![dependencies](https://img.shields.io/badge/runtime%20dependencies-0-2ee6a8)
![build](https://img.shields.io/badge/build-none-2ee6a8)

Static files only — **no build step, no dependencies, no trackers, no network calls.**

---

## Why this exists

A Korean investor comparing *KODEX 200*, *VOO* and *SCHD* is really weighing four things at once: expense ratio, distribution yield, tax treatment, and currency. Most comparison pages show the first two and leave the rest to the reader — or to an AI model that was never told the account, the horizon, or that the investor lives in Korea.

KR ETF Pulse treats those as first-class inputs. The simulator makes the fee visible in won, and the Prompt Studio writes the tax, currency and account context into the question itself.

It is built for **Grok for Builders**: a small, finished tool, written with the web platform only.

---

## Four tools in one page

### 1 · ETF Explorer
- 18 sample funds — 11 Korean-listed, 7 US-listed — across six categories
- search, market chips, category filter, four sort orders
- select up to four funds and a comparison panel builds itself: TER, distribution yield, annual fee in won, projected value, and how much of the fee the distribution covers

### 2 · Fee & distribution simulator
- monthly compounding on a starting amount plus monthly contributions
- reinvest distributions, or take them as cash
- canvas chart of portfolio value against contributions, with a hover readout
- contributed, projected value, net gain, fees paid, distributions, and the money-weighted return (IRR)
- one-click CSV of the year-by-year projection

### 3 · Data & API guide
- the three `data.go.kr` datasets this tool would run on: IDs, endpoints, fields, daily limits
- a minimal fetch client you can copy
- the parts most tutorials skip: the `_V2` endpoint path, the double-encoded service key, CORS on GitHub Pages, and the KOGL Type 4 licence

### 4 · Prompt Studio
- choose funds, analysis focus, account type, horizon, risk tolerance and output format
- focus items cover cost, distribution quality, Korean tax, FX exposure, structural risk, overlap, implementation and backtest design
- produces a markdown brief with an explicit rules block: cite sources and dates, write "unknown" instead of estimating, no buy/sell call
- copy it, download it as `.md`, or open Grok with it on the clipboard
- **Use comparison picks** carries the Explorer selection straight into the brief

---

## The tour (60 seconds)

1. **Open `index.html`.** The Explorer is already sorted by lowest expense ratio: VOO and BND at 0.03%, SPY at 0.0945%.
2. **Type `KODEX`** in the search box — six funds remain. Switch the market chip to *US* and seven remain.
3. **Click KODEX 200, VOO and SCHD.** The comparison panel opens below the table. At ₩10,000,000 per fund and a 7% gross return, VOO's ten-year line reads about **₩19.6M**; SCHD's distribution covers its 0.06% fee more than fifty times over.
4. **The simulator opens on its defaults** — ₩10M upfront, ₩300k a month, 10 years, 7% gross, a 0.09% TER — and projects **₩70.6M** from **₩46M** contributed, at a **6.9%** money-weighted return. Pick a fund from "Load from sample" to fill its TER and yield into the form.
5. **Set TER to 1.00%.** The same plan ends about **₩4.2M** lower. That is the whole argument for this page in one control.
6. **Scroll to Prompt Studio**, set the account to *ISA* and the horizon to 15, then press **Copy**. The brief states the account, the horizon, the currency and the tax question before it asks anything.

Everything persists: theme, language and picks survive a reload.

---

## Run it locally

```bash
cd kr-etf-pulse
python3 -m http.server 8000
# open http://localhost:8000
```

Or just double-click `index.html` — it works from `file://` too. (The clipboard API needs `https` or `localhost`; elsewhere the app falls back to a selection-based copy.)

---

## Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "KR ETF Pulse: ETF research studio"
git branch -M main
git remote add origin https://github.com/<your-username>/kr-etf-pulse.git
git push -u origin main
```

Then **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`**.

The site appears at `https://<your-username>.github.io/kr-etf-pulse/`. No Jekyll configuration is needed (`.nojekyll` is included), and there is nothing to build.

---

## Project structure

```
kr-etf-pulse/
├── index.html   # markup, all four sections, data-i18n hooks
├── style.css    # design tokens, both themes, responsive table-to-card layout
├── app.js       # sample data, i18n, table, comparison, simulator, prompt builder
├── README.md
├── LICENSE
└── .nojekyll
```

About 3,100 lines and 124 KB in total, with zero runtime dependencies.

---

## Data and assumptions

**The sample data is a sample.** `ETFS` at the top of `app.js` holds 18 funds with approximate expense ratios and distribution yields, compiled by hand. They are reference values, not live quotes — the UI says so, and so does the footer. To make it real, replace that array or hydrate it from the ETF price API described in section 3.

**How the simulator works.** It is deliberately conservative and fully disclosed on the page:

- contributions land at the end of each month
- the TER is charged monthly as a fraction of the balance
- the gross return is *total return before fees*, split into price return `(gross − yield)` and distributions
- with reinvesting off, distributions accumulate as idle cash and never compound
- the money-weighted return is the monthly IRR found by bisection, annualised
- no taxes, spreads, brokerage or FX — those depend on the account, which is exactly what the Prompt Studio asks a model (or you) to work out

Reference points from the default plan (₩10M upfront, ₩300k/month, 10 years, 7% gross, 1.5% yield):

| Expense ratio | Projected value | Fees paid |
| --- | --- | --- |
| 0.00% | ₩70.99M | ₩0 |
| 0.09% | ₩70.56M | ₩0.33M |
| 1.00% | ₩66.38M | ₩3.53M |

**API facts, checked 2026-12-06.**

| Dataset | ID | Endpoint | Dev traffic |
| --- | --- | --- | --- |
| 금융위원회_증권상품시세정보 (ETF) | 15094806 | `apis.data.go.kr/1160100/GetSecuritiesProductInfoService_V2/getETFPriceInfo_V2` | 10,000/day |
| 금융위원회_주식시세정보 | 15094808 | `apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V2/getStockPriceInfo_V2` | 10,000/day |
| 국토교통부_아파트 매매 실거래가 자료 | 15126469 | `apis.data.go.kr/1613000/RTMSDataSvcAptTrade/getRTMSDataSvcAptTrade` | 10,000/day |

The FSC datasets are refreshed once a day, after 13:00 on the next business day; the MOLIT data follows its own reporting cycle. The FSC securities datasets are 공공누리 제4유형 (attribution, non-commercial, no derivatives); commercial use needs a licence from the KRX Data Marketplace.

---

## Technical notes

- **One IIFE, ES2017-compatible**, no framework, no bundler, no polyfills.
- **i18n** — 165 keys × 2 languages, driven by `data-i18n`, `data-i18n-html` and `data-i18n-attr` attributes; the browser language picks the first view and the toggle is remembered.
- **Theming** — `data-theme` on `<html>` plus CSS custom properties; the canvas chart re-reads its colours when the theme changes.
- **Charting** — a hand-drawn canvas line/area chart with device-pixel-ratio scaling, resize handling and a hover tooltip, in about 120 lines.
- **Accessibility** — skip link, visible focus rings, labelled controls, `aria-pressed` on the fund chips, a semantic table that becomes labelled cards on small screens, and `prefers-reduced-motion` support.
- **No external requests** — no web fonts, no analytics, no CDN. The favicon is an inline SVG data URI.

---

## Roadmap

- hydrate quotes from a serverless proxy with a daily cache, keeping the key server-side
- NAV premium/discount history from the KRX data
- portfolio mode: weights, overlap, correlation
- export the research brief as JSON for agent tooling

---

## License

MIT © 2026 hotae kim — see [LICENSE](LICENSE).

Educational tool, not investment advice. Verify every figure before you act on it.
