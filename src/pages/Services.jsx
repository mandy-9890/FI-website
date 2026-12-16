import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import CTABand from "../components/CTABand.jsx";
import { services } from "../data/site.js";

export default function Services() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Our Services</span>
          <h1>
            Comprehensive Financial{" "}
            <span className="gradient-text">Research Solutions</span>
          </h1>
          <p className="section-sub">
            Professional research support and analytical excellence across
            equities, commodities, futures and global markets.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={(i % 3) * 90}>
                <div className="card">
                  <div className="card-icon" aria-hidden="true">
                    {s.icon}
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="card service-tool-card">
              <div>
                <span className="eyebrow" style={{ marginBottom: 10 }}>Client Tool</span>
                <h3 style={{ marginBottom: 8 }}>Invoicing</h3>
                <p style={{ margin: 0 }}>
                  Generate a professional tax invoice with editable fields and calendar date pickers.
                  Matches the Futurex invoice layout and is ready to print or save as PDF.
                </p>
              </div>
              <Link to="/services/invoicing" className="btn btn-primary btn-sm">
                Open Invoicing
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="center" style={{ marginBottom: 48 }}>
            <span className="eyebrow">How We Work</span>
            <h2 className="section-title">A Clear, Repeatable Research Process</h2>
            <p className="section-sub center">
              From scoping to delivery, every engagement follows a disciplined
              workflow so you always know exactly what you are getting.
            </p>
          </div>
          <div className="grid grid-4">
            {[
              { n: "01", t: "Scope", d: "We define objectives, markets and deliverable formats with you." },
              { n: "02", t: "Research", d: "Data collection, modeling and analysis across the relevant markets." },
              { n: "03", t: "Validate", d: "Findings are stress-tested and reviewed for robustness and bias." },
              { n: "04", t: "Deliver", d: "Clear reports and follow-up consultation within 24-48 hours." },
            ].map((step, i) => (
              <Reveal key={step.n} delay={i * 90}>
                <div className="card">
                  <div className="card-stat">{step.n}</div>
                  <h3>{step.t}</h3>
                  <p>{step.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABand title="Request a Consultation" text="Tell us about your markets and objectives, and we'll scope the right research for you." primary={{ to: "/contact", label: "Request a Consultation" }} secondary={{ to: "/insights", label: "Read Insights" }} />
    </>
  );
}
