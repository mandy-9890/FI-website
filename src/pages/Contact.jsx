import { useState } from "react";
import Reveal from "../components/Reveal.jsx";
import { company, services } from "../data/site.js";

const initial = {
  name: "",
  email: "",
  company: "",
  interest: services[0].title,
  message: "",
};

export default function Contact() {
  const [form, setForm] = useState(initial);
  const [sent, setSent] = useState(false);

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const subject = encodeURIComponent(
      `Research enquiry from ${form.name || "website"}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company}\nInterest: ${form.interest}\n\n${form.message}`
    );
    window.location.href = `mailto:${company.email}?subject=${subject}&body=${body}`;
    setSent(true);
    setForm(initial);
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Contact Us</span>
          <h1>
            Let's Talk About Your{" "}
            <span className="gradient-text">Research Needs</span>
          </h1>
          <p className="section-sub">
            Tell us about your markets and objectives. Our team typically responds
            within one business day.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container contact-grid">
          <Reveal>
            <h2 className="section-title" style={{ fontSize: "1.6rem" }}>
              Get in touch
            </h2>
            <p>
              Reach out for research requests, algorithmic strategy work, futures
              coverage or general enquiries.
            </p>

            <div className="info-row">
              <div className="card-icon">✉️</div>
              <div>
                <strong>Email</strong>
                <span>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </span>
              </div>
            </div>
            <div className="info-row">
              <div className="card-icon">📞</div>
              <div>
                <strong>Phone</strong>
                <span>
                  <a href={company.phoneHref}>{company.phone}</a>
                </span>
              </div>
            </div>
            <div className="info-row">
              <div className="card-icon">🌐</div>
              <div>
                <strong>Operations</strong>
                <span>{company.location}</span>
              </div>
            </div>
            <div className="info-row">
              <div className="card-icon">🕒</div>
              <div>
                <strong>Availability</strong>
                <span>24/7 market monitoring · 24-48h report delivery</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <form className="card" onSubmit={handleSubmit}>
              {sent && (
                <div className="success">
                  Thanks! Your email client should now be open. If not, email us
                  directly at {company.email}.
                </div>
              )}
              <div className="field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  required
                  value={form.name}
                  onChange={update("name")}
                  placeholder="Jane Doe"
                />
              </div>
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@company.com"
                />
              </div>
              <div className="field">
                <label htmlFor="company">Company (optional)</label>
                <input
                  id="company"
                  value={form.company}
                  onChange={update("company")}
                  placeholder="Company name"
                />
              </div>
              <div className="field">
                <label htmlFor="interest">Area of interest</label>
                <select id="interest" value={form.interest} onChange={update("interest")}>
                  {services.map((s) => (
                    <option key={s.title} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  rows="5"
                  required
                  value={form.message}
                  onChange={update("message")}
                  placeholder="Tell us about your markets, instruments and objectives..."
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
                Send Message
              </button>
              <p className="form-note">
                By submitting, you agree to be contacted about your enquiry. We do
                not share your information with third parties.
              </p>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
