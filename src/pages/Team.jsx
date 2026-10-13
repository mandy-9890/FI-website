import Reveal from "../components/Reveal.jsx";
import CTABand from "../components/CTABand.jsx";
import { team, company } from "../data/site.js";

export default function Team() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Our Team</span>
          <h1>
            The People Behind the{" "}
            <span className="gradient-text">Research</span>
          </h1>
          <p className="section-sub">
            Deep market experience paired with a disciplined, data-driven approach
            to equities, commodities and futures.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {team.map((m) => (
            <Reveal key={m.name}>
              <div className="profile">
                <div className="profile-avatar">
                  <img src="/mandar.png" alt={`${m.name} portrait`} />
                </div>
                <div className="profile-body">
                  <span className="eyebrow" style={{ marginBottom: 6 }}>
                    {m.role}
                  </span>
                  <h2 className="section-title" style={{ marginBottom: 12 }}>
                    {m.name}
                  </h2>
                  <p className="lead" style={{ maxWidth: 640 }}>
                    {m.bio}
                  </p>
                  <div className="hero-cta" style={{ marginTop: 6 }}>
                    <a
                      href={`mailto:${company.email}`}
                      className="btn btn-primary btn-sm"
                    >
                      Email Mandar
                    </a>
                    <a href={company.phoneHref} className="btn btn-ghost btn-sm">
                      {company.phone}
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <CTABand
        eyebrow="Work With Us"
        title="Interested in Working With Futurex Insights?"
        text="Whether you're a client or a prospective collaborator, we'd be glad to hear from you."
        primary={{ to: "/contact", label: "Contact Us" }}
        secondary={{ to: "/services", label: "View Services" }}
      />
    </>
  );
}
