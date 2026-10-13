import Reveal from "../components/Reveal.jsx";
import CTABand from "../components/CTABand.jsx";
import { values, company } from "../data/site.js";

function AnalysisViz() {
  const bars = [42, 58, 50, 72, 64, 86, 78, 94];
  return (
    <div className="panel">
      <div className="panel-head">
        <strong>Analysis Framework</strong>
        <span>● Quantitative</span>
      </div>
      <svg viewBox="0 0 400 200" width="100%" role="img" aria-label="Analysis visualization">
        {bars.map((h, i) => (
          <rect
            key={i}
            x={16 + i * 47}
            y={190 - h * 1.7}
            width="28"
            height={h * 1.7}
            rx="5"
            fill={i % 2 ? "#6366f1" : "#38bdf8"}
            opacity={0.55 + i * 0.05}
          />
        ))}
        <line x1="0" y1="190" x2="400" y2="190" stroke="#1e2a44" strokeWidth="1.5" />
      </svg>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <span className="tag">DATA</span>
        <span className="tag">MODELS</span>
        <span className="tag">SIGNALS</span>
        <span className="tag">REPORTS</span>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">About Us</span>
          <h1>
            Specialized Financial <span className="gradient-text">Research Excellence</span>
          </h1>
          <p className="section-sub">
            {company.name} provides independent research and analytical services on
            financial markets to businesses worldwide.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <Reveal>
            <h2 className="section-title">Research built on independence and rigor</h2>
            <p>
              We focus on delivering data-driven insights, market analysis and
              customized research reports that support clients in their
              decision-making processes. Our team specializes in detailed analysis
              and strategic guidance, offering professional research support
              designed around client requirements.
            </p>
            <p>
              From equities and commodities to index, currency and commodity
              futures, we combine quantitative methods with disciplined market
              monitoring to give clients a clear, unbiased view of global markets.
            </p>
            <div className="hero-cta">
              <a href={`mailto:${company.email}`} className="btn btn-primary">
                Work With Us
              </a>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <AnalysisViz />
          </Reveal>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="grid grid-3">
            <Reveal>
              <div className="card">
                <div className="card-icon">⚖️</div>
                <h3>Independent &amp; Unbiased</h3>
                <p>
                  Complete research independence ensuring objective analysis free
                  from conflicts of interest.
                </p>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="card">
                <div className="card-icon">📈</div>
                <h3>Data-Driven Approach</h3>
                <p>
                  Advanced analytical methodologies backed by comprehensive data
                  analysis and market research.
                </p>
              </div>
            </Reveal>
            <Reveal delay={180}>
              <div className="card">
                <div className="card-icon">🎯</div>
                <h3>Client-Centric</h3>
                <p>
                  Customized solutions designed around your specific business
                  requirements and objectives.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="center" style={{ marginBottom: 44 }}>
            <span className="eyebrow">What Guides Us</span>
            <h2 className="section-title">Our Core Values</h2>
          </div>
          <Reveal>
            <ul className="value-list">
              {values.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <CTABand
        eyebrow="Experience the Difference"
        title="Experience the Futurex Insights Difference"
        text="Join leading global businesses that trust Futurex Insights for independent, data-driven financial research that drives informed decision-making."
        primary={{ to: "/contact", label: "Schedule a Consultation" }}
        secondary={{ to: "/team", label: "Meet the Team" }}
      />
    </>
  );
}
