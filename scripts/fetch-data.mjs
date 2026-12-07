// Fetches weekly closes for BTC-USD and QQQ from Yahoo Finance and writes data/*.json.
// Run by the GitHub Action once a day; no dependencies (Node 18+).
import { writeFile } from "node:fs/promises";

const SYMBOLS = { btc: "BTC-USD", qqq: "QQQ" };

async function fetchWeekly(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1wk&period1=1262304000&period2=${Math.floor(Date.now() / 1000)}`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compounding-machine)" } });
  if (!res.ok) throw new Error(`${symbol}: HTTP ${res.status}`);
  const json = await res.json();
  const r = json.chart.result[0];
  const closes = r.indicators.quote[0].close;
  const rows = [];
  r.timestamp.forEach((t, i) => {
    const c = closes[i];
    if (c != null && isFinite(c)) rows.push([new Date(t * 1000).toISOString().slice(0, 10), +c.toFixed(4)]);
  });
  // Replace the last (in-progress) week's close with the live price.
  const live = r.meta.regularMarketPrice;
  const liveDate = new Date(r.meta.regularMarketTime * 1000).toISOString().slice(0, 10);
  // Yahoo may append a partial "live" bar a few days after the last weekly bar; keep it so the
  // chart shows the latest move (e.g. a bounce in the last two days), and stamp it with the live price.
  if (live && rows.length) rows[rows.length - 1] = [rows.at(-1)[0], +live.toFixed(4)];
  return { symbol, updated: new Date().toISOString(), lastPriceDate: liveDate, lastPrice: live, weekly: rows };
}

for (const [key, sym] of Object.entries(SYMBOLS)) {
  const data = await fetchWeekly(sym);
  if (data.weekly.length < 100) throw new Error(`${sym}: too few rows (${data.weekly.length})`);
  await writeFile(new URL(`../data/${key}.json`, import.meta.url), JSON.stringify(data));
  console.log(`${sym}: ${data.weekly.length} weeks, last ${data.lastPriceDate} = ${data.lastPrice}`);
}
