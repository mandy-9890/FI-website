const GOOGLE_FINANCE_RPC =
  "https://www.google.com/finance/_/GoogleFinanceUi/data/batchexecute";
const RPC_ID = "xh8wxf";
const CONCURRENCY = 6;

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const INSTRUMENTS = [
  { symbol: "ES", name: "E-mini S&P 500", venue: "CME", gf: ["ESW00", "CME_EMINIS"] },
  { symbol: "NQ", name: "E-mini Nasdaq-100", venue: "CME", gf: ["NQW00", "CME_EMINIS"] },
  { symbol: "YM", name: "E-mini Dow", venue: "CBOT", gf: ["YMW00", "CBOT"] },
  { symbol: "RTY", name: "E-mini Russell 2000", venue: "CME", gf: ["RTYW00", "CME"] },
  { symbol: "CL", name: "WTI Crude Oil", venue: "NYMEX", gf: ["CLW00", "NYMEX"] },
  { symbol: "NG", name: "Natural Gas", venue: "NYMEX", gf: ["NGW00", "NYMEX"] },
  { symbol: "RB", name: "RBOB Gasoline", venue: "NYMEX", gf: ["RBW00", "NYMEX"] },
  { symbol: "HO", name: "Heating Oil", venue: "NYMEX", gf: ["HOW00", "NYMEX"] },
  { symbol: "GC", name: "Gold", venue: "COMEX", gf: ["GCW00", "COMEX"] },
  { symbol: "SI", name: "Silver", venue: "COMEX", gf: ["SIW00", "COMEX"] },
  { symbol: "HG", name: "Copper", venue: "COMEX", gf: ["HGW00", "COMEX"] },
  { symbol: "PL", name: "Platinum", venue: "NYMEX", gf: ["PLW00", "NYMEX"] },
  { symbol: "PA", name: "Palladium", venue: "NYMEX", gf: ["PAW00", "NYMEX"] },
];

function toNum(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

async function fetchGoogleQuote(symbol, market, signal) {
  const envelope = [RPC_ID, JSON.stringify([[[null, [symbol, market]]], 1]), null, "1"];
  const url =
    `${GOOGLE_FINANCE_RPC}?rpcids=${RPC_ID}` +
    `&source-path=${encodeURIComponent(`/finance/quote/${symbol}`)}&hl=en&gl=us&rt=c`;
  const res = await fetch(url, {
    method: "POST",
    signal,
    headers: {
      "User-Agent": UA,
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
      Cookie: "CONSENT=YES+cb",
      Origin: "https://www.google.com",
      Referer: `https://www.google.com/finance/quote/${symbol}`,
    },
    body: "f.req=" + encodeURIComponent(JSON.stringify([[envelope]])),
  });
  if (!res.ok) throw new Error(`Google Finance HTTP ${res.status}`);
  const txt = (await res.text()).replace(/\r/g, "");
  const line = txt.split("\n").find((l) => l.trim().startsWith('[["wrb.fr'));
  if (!line) throw new Error(`No quote for ${symbol}`);
  const arr = JSON.parse(line.trim());
  const inner = JSON.parse(arr[0][2]);
  let q = inner[0];
  while (q && Array.isArray(q) && typeof q[2] !== "string") q = q[0];
  if (!q || typeof q[2] !== "string") throw new Error(`Parse failed for ${symbol}`);
  return {
    name: q[2],
    price: toNum(q[5] && q[5][0]),
    change: toNum(q[5] && q[5][1]),
    percent: toNum(q[5] && q[5][2]),
    prevClose: toNum(q[7]),
    ts: q[11] && q[11][0] ? toNum(q[11][0]) : null,
  };
}

function toQuote(item, g) {
  return {
    symbol: item.symbol,
    name: g.name || item.name,
    venue: item.venue,
    currency: "USD",
    exchange: item.gf[1],
    datetime: g.ts ? new Date(g.ts * 1000).toISOString() : null,
    price: g.price,
    close: g.price,
    open: null,
    high: null,
    low: null,
    previous_close: g.prevClose,
    change: g.change,
    percent_change: g.percent,
    volume: null,
    is_market_open: null,
    source: "Google Finance",
  };
}

async function mapConcurrent(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

export async function fetchAllQuotes(signal = null) {
  const results = await mapConcurrent(INSTRUMENTS, CONCURRENCY, async (item) => {
    try {
      const raw = await fetchGoogleQuote(item.gf[0], item.gf[1], signal);
      return toQuote(item, raw);
    } catch {
      return null;
    }
  });
  return results.filter(Boolean);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 11000);

  try {
    const quotes = await fetchAllQuotes(controller.signal);
    if (quotes.length === 0) {
      res
        .status(502)
        .json({ error: "Markets data is temporarily unavailable. Please try again shortly." });
      return;
    }
    res.setHeader("Cache-Control", "public, max-age=45, s-maxage=45");
    res.status(200).json({ quotes, updated: new Date().toISOString() });
  } catch (err) {
    res.status(502).json({ error: err.message || "Failed to fetch market data" });
  } finally {
    clearTimeout(timer);
  }
}