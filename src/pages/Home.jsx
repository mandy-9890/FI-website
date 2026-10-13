import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import CTABand from "../components/CTABand.jsx";
import { services, reasons, stats, venues, tickers, company } from "../data/site.js";

function MarketChart() {
  return (
    <svg
      className="chart"
      viewBox="0 0 460 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustrative market performance chart"
    >
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.35" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
      </defs>
      {[50, 100, 150].map((y) => (
        <line key={y} x1="0" y1={y} x2="460" y2={y} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
      ))}
      <path
        d="M0 172 L46 150 L92 158 L138 120 L184 132 L230 92 L276 104 L322 66 L368 76 L414 40 L460 28 L460 200 L0 200 Z"
        fill="url(#area)"
      />
      <path
        d="M0 172 L46 150 L92 158 L138 120 L184 132 L230 92 L276 104 L322 66 L368 76 L414 40 L460 28"
        stroke="url(#line)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="460" cy="28" r="5" fill="#38bdf8" />
    </svg>
  );
}

const tickerFmt = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function tickerDisplay(item, live) {
  const q = live && live[item.symbol];
  if (!q || !Number.isFinite(Number(q.price))) {
    return { value: item.value, change: item.change, up: item.up };
  }
  const pct = Number(q.percent_change);
  const change = `${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%`;
  return { value: tickerFmt.format(Number(q.price)), change, up: pct >= 0 };
}

export default function Home() {
  const [live, setLive] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/markets");
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        const map = {};
        for (const q of data.quotes || []) map[q.symbol] = q;
        setLive(map);
      } catch {
        /* keep static ticker values */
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
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-inner">
          <Reveal>
            <span className="eyebrow">Futurex Insights LLC</span>
            <h1>
              The New Standard in{" "}
              <span className="gradient-text">Market Intelligence</span>
            </h1>
            <p className="lead">
              Research analysis, algorithmic trading and futures intelligence for
              equities, commodities and global markets — independent insights that
              give you a 360-degree view of the markets.
            </p>
            <div className="hero-cta">
              <Link to="/services" className="btn btn-primary">
                Learn More
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                Get Started
              </Link>
            </div>
          </Reveal>
        </div>

        <div className="ticker-marquee" aria-hidden="true">
          <div className="ticker-track">
            {[...tickers, ...tickers, ...tickers, ...tickers].map((t, i) => {
              const d = tickerDisplay(t, live);
              return (
                <span className="ticker-item" key={`${t.name}-${i}`}>
                  <span className="name">{t.name}</span>
                  <span>{d.value}</span>
                  <span className={d.up ? "up" : "down"}>{d.change}</span>
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center" style={{ marginBottom: 60 }}>
            <span className="eyebrow">What We Do</span>
            <h2 className="section-title">
              Let Your Data Take Your Trading to Higher Grounds
            </h2>
            <p className="section-sub center">
              Independent research and analytical tools that turn complex market
              data into decisions you can act on.
            </p>
          </div>

          <div className="grid grid-4">
            {services.slice(0, 4).map((s, i) => (
              <Reveal key={s.title} delay={(i % 4) * 80}>
                <div className="card" style={{ height: "100%" }}>
                  <div className="card-icon" aria-hidden="true">
                    {s.icon}
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container split">
          <Reveal>
            <span className="eyebrow">Built for Traders</span>
            <h2 className="section-title">Unprecedented Velocity. Impeccable Reliability.</h2>
            <p className="lead">
              From real-time market monitoring to rigorously validated systematic
              models, Futurex Insights delivers research you can trust — fast.
            </p>
            <div className="hero-cta" style={{ justifyContent: "flex-start" }}>
              <Link to="/services" className="btn btn-primary">
                Learn More
              </Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="panel">
              <div className="panel-head">
                <strong>Global Markets</strong>
                <span>● Live coverage</span>
              </div>
              <MarketChart />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center" style={{ marginBottom: 60 }}>
            <span className="eyebrow">Track Record</span>
            <h2 className="section-title">We Take Pride in Our Numbers</h2>
          </div>
          <div className="numbers">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 70}>
                <div className="number">
                  <div className="number-num">{s.num}</div>
                  <div className="number-label">{s.label}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="center" style={{ marginBottom: 44 }}>
            <span className="eyebrow">Coverage</span>
            <h2 className="section-title">Markets &amp; Venues We Cover</h2>
          </div>
          <Reveal>
            <div className="venues">
              {venues.map((v) => (
                <span className="venue" key={v}>
                  {v}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center" style={{ marginBottom: 56 }}>
            <span className="eyebrow">Why Futurex Insights</span>
            <h2 className="section-title">Independent. Data-Driven. Unbiased.</h2>
          </div>
          <div className="grid grid-3">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={(i % 3) * 80}>
                <div className="card" style={{ height: "100%" }}>
                  <div className="card-icon" aria-hidden="true">
                    {r.icon}
                  </div>
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABand
        eyebrow="Get Started"
        title="Are You Ready to Accelerate Your Research?"
        text={`Talk to ${company.name} about independent, data-driven financial research tailored to the markets you follow.`}
        primary={{ to: "/contact", label: "Get Started" }}
        secondary={{ to: "/insights", label: "Read Insights" }}
      />
    </>
  );
}
