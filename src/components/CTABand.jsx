import { Link } from "react-router-dom";

export default function CTABand({
  eyebrow = "Get Started",
  title = "Ready to Transform Your Financial Intelligence?",
  text = "Join leading global businesses leveraging our independent research and data-driven insights to make strategic decisions with confidence.",
  primary = { to: "/contact", label: "Start Your Research Journey" },
  secondary = { to: "/services", label: "Explore Our Services" },
}) {
  return (
    <section className="section">
      <div className="container">
        <div className="cta-band">
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p className="section-sub center" style={{ margin: "0 auto 26px" }}>
            {text}
          </p>
          <div className="hero-cta">
            <Link to={primary.to} className="btn btn-primary">
              {primary.label}
            </Link>
            {secondary && (
              <Link to={secondary.to} className="btn btn-ghost">
                {secondary.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
