import { useEffect, useState } from "react";
import Reveal from "../components/Reveal.jsx";
import { marketGroups } from "../data/site.js";

const SAMPLE = {
  ES: { price: 7851.25, pct: -0.09 },
  NQ: { price: 30750.25, pct: -0.41 },
  YM: { price: 52097, pct: -0.02 },
  RTY: { price: 2796.6, pct: -0.55 },
  CL: { price: 93.68, pct: -0.06 },
  NG: { price: 3.253, pct: 2.72 },
  RB: { price: 3.2451, pct: -1.42 },
  HO: { price: 4.8327, pct: 2.32 },
  GC: { price: 4195.2, pct: 0.11 },
  SI: { price: 59.855, pct: -1.09 },
  HG: { price: 6.7385, pct: -0.13 },
  PL: { price: 1684.2, pct: -0.55 },
  PA: { price: 1131.5, pct: -1.25 },
};

const fmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function signClass(pct) {
  if (Number.isFinite(pct) && pct > 0) return "mkt-up";
  if (Number.isFinite(pct) && pct < 0) return "mkt-down";
  return "";
}

function formatPct(pct) {
  if (!Number.isFinite(pct)) return "—";
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(2)}%`;
}

function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (!Number.isFinite(s) || s < 0) return "";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m ago`;
}

export default function Markets() {
  const [quotes, setQuotes] = useState({});
  const [updated, setUpdated] = useState(null);
  const [sample, setSample] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/markets");
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `HTTP ${res.status}`);
        }
        const data = await res.json();
        if (!active) return;
        const map = {};
        for (const q of data.quotes || []) map[q.symbol] = q;
        setQuotes(map);
        setUpdated(data.updated);
        setSample(false);
      } catch {
        if (!active) return;
        setSample(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    const id = setInterval(load, 60000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Live Markets</span>
          <h1>
            Futures <span className="gradient-text">Prices</span>
          </h1>
          <p className="section-sub">
            Delayed market quotes for equity index, energy and metals futures
            across CME Group venues.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {loading && <p className="lead">Loading live prices…</p>}

          {!loading && !sample && (
            <div className="market-note">
              <strong>Delayed market data</strong> · via Google Finance · Updated{" "}
              {updated ? new Date(updated).toLocaleTimeString() : "—"}{" "}
              {updated ? (
                <span>({timeAgo(new Date(updated).getTime())})</span>
              ) : null}{" "}
              · refreshes every 60s
            </div>
          )}

          {marketGroups.map((group, gi) => (
            <Reveal key={group.id} delay={gi * 80}>
              <div className="market-group">
                <div className="market-group-head">
                  <span className="card-icon" aria-hidden="true">
                    {group.icon}
                  </span>
                  <h2>{group.name}</h2>
                </div>
                <div className="market-list">
                  {group.symbols.map((s) => {
                    const q = quotes[s.symbol];
                    const sampleVal = SAMPLE[s.symbol];
                    const price = q
                      ? Number(q.price)
                      : sample
                        ? sampleVal?.price
                        : null;
                    const pct = q
                      ? Number(q.percent_change)
                      : sample
                        ? sampleVal?.pct
                        : null;
                    const delayMin =
                      q && q.datetime
                        ? Math.round(
                            (Date.now() - new Date(q.datetime).getTime()) / 60000
                          )
                        : null;
                    return (
                      <div className="mkt-row" key={s.symbol}>
                        <div className="mkt-id">
                          <span className="mkt-sym">{s.symbol}</span>
                          <span className="mkt-name">
                            {s.name}
                            {s.gf ? (
                              <a
                                className="mkt-gf"
                                href={`https://www.google.com/finance/quote/${s.gf}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`View ${s.name} on Google Finance`}
                              >
                                ↗ GF
                              </a>
                            ) : null}
                          </span>
                          <span className="mkt-venue">{s.venue}</span>
                        </div>
                        <div className="mkt-nums">
                          <span className="mkt-price">
                            {Number.isFinite(price) ? fmt.format(price) : "—"}
                          </span>
                          <span className={`mkt-chg ${signClass(pct)}`}>
                            {formatPct(pct)}
                          </span>
                          <span className="mkt-delay">
                            {delayMin !== null && delayMin > 1
                              ? `~${delayMin}m`
                              : ""}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          ))}

          <p className="disclaimer" style={{ marginTop: 40 }}>
            Prices are delayed and provided for informational purposes only. They
            are not executable quotes and do not constitute financial advice.
            Source: Google Finance / CME Group venues.
          </p>
        </div>
      </section>
    </>
  );
}