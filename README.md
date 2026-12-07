# The Compounding Machine

A static dashboard that backtests a log-trend strategy on Bitcoin and QQQ: fixed-dollar adds when price falls N σ below its log-regression trend, optional "lifestyle chip" sells when it rises N σ above.

- `index.html`: the whole dashboard (Plotly from CDN, no build step).
- `scripts/fetch-data.mjs`: pulls weekly closes from Yahoo Finance into `data/`.
- `.github/workflows/update-data.yml`: runs the fetch once a day and commits new data; GitHub Pages serves the result.

Run locally: `python3 -m http.server` and open http://localhost:8000.

Backtest for education only, not financial advice.
