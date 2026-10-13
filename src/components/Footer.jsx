import { useState } from "react";
import { Link } from "react-router-dom";
import { company } from "../data/site.js";

const year = new Date().getFullYear();

export default function Footer() {
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [joined, setJoined] = useState(false);

  function handleJoin(e) {
    e.preventDefault();
    setJoined(true);
    setEmail("");
    setAgreed(false);
  }

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand" style={{ marginBottom: 18 }}>
              <img
                src="/futurex-logo.png"
                alt="Futurex Insights LLC logo"
                className="brand-logo brand-logo--footer"
              />
            </div>
            <p>{company.description}</p>
            <div className="socials">
              <a href="#" aria-label="LinkedIn">
                in
              </a>
              <a href="#" aria-label="X">
                X
              </a>
              <a href="#" aria-label="YouTube">
                ▶
              </a>
              <a href="#" aria-label="Email">
                ✉
              </a>
            </div>
          </div>

          <div>
            <h4>Company</h4>
            <ul>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/services">Services</Link>
              </li>
              <li>
                <Link to="/team">Team</Link>
              </li>
              <li>
                <Link to="/insights">Insights</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Services</h4>
            <ul>
              <li>
                <Link to="/services">Market Analysis</Link>
              </li>
              <li>
                <Link to="/services">Algo Trading Strategy</Link>
              </li>
              <li>
                <Link to="/services">Futures Research</Link>
              </li>
              <li>
                <Link to="/services">Custom Reports</Link>
              </li>
            </ul>
          </div>

          <div className="newsletter">
            <h4>Join Our Mailing List</h4>
            <p>Stay updated with our latest research and market insights.</p>
            {joined ? (
              <div className="success" style={{ margin: "6px 0 0" }}>
                Thanks! You're on the list.
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleJoin}>
                <input
                  type="email"
                  required
                  placeholder="Email address*"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-label="Email address"
                />
                <label className="checkbox">
                  <input
                    type="checkbox"
                    required
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  <span>Yes, I agree to receive marketing emails.</span>
                </label>
                <button type="submit" className="btn btn-primary btn-sm">
                  Join Now
                </button>
              </form>
            )}
            <ul style={{ marginTop: 20 }}>
              <li>
                <a href={`mailto:${company.email}`}>{company.email}</a>
              </li>
              <li>
                <a href={company.phoneHref}>{company.phone}</a>
              </li>
              <li>{company.location}</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {year} {company.name}. All rights reserved.
          </span>
          <span style={{ display: "flex", gap: 18 }}>
            <Link to="/contact">Privacy Policy</Link>
            <Link to="/contact">Accessibility Statement</Link>
            <Link to="/contact">Disclaimer</Link>
          </span>
        </div>

        <p className="disclaimer">
          <strong>Disclaimer:</strong> The information provided by {company.name} is
          for informational purposes only and should not be construed as financial
          advice or a solicitation to trade. Trading futures and other leveraged
          instruments involves substantial risk of loss. Past performance and
          backtested results do not guarantee future results. Please consult with
          qualified financial professionals before making investment decisions.
        </p>
      </div>
    </footer>
  );
}
