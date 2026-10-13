import { fetchAllQuotes } from "../api/markets.js";
import { marketSymbols } from "../src/data/site.js";

const quotes = await fetchAllQuotes();

if (quotes.length === 0) {
  console.error("Could not fetch any quotes from Google Finance.");
  process.exit(1);
}

const bySymbol = new Map(quotes.map((q) => [q.symbol, q]));

console.log("SYMB   NAME                          LAST       CHANGE      %CHG");
console.log("----   ----------------------------   --------   --------   --------");

for (const item of marketSymbols) {
  const q = bySymbol.get(item.symbol);
  if (!q) {
    console.log(`${item.symbol.padEnd(6)} ${(item.name || "").slice(0, 28).padEnd(29)} --unavailable--`);
    continue;
  }
  const price = Number(q.price ?? q.close ?? 0);
  const change = Number(q.change ?? 0);
  const pct = Number(q.percent_change ?? 0);
  const sign = pct > 0 ? "+" : "";
  console.log(
    `${item.symbol.padEnd(6)} ${(q.name || item.name).slice(0, 28).padEnd(29)} ${price
      .toFixed(2)
      .padStart(9)} ${sign}${change.toFixed(2).padStart(7)}  ${sign}${pct.toFixed(2)}%`
  );
}

console.log(
  `\nFetched ${quotes.length}/${marketSymbols.length} instruments from Google Finance at ${new Date().toISOString()}`
);