import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="section" style={{ paddingTop: 140, textAlign: "center" }}>
      <div className="container">
        <span className="eyebrow">404</span>
        <h1 className="gradient-text" style={{ fontSize: "3rem" }}>
          Page not found
        </h1>
        <p className="section-sub" style={{ margin: "0 auto 26px" }}>
          The page you're looking for doesn't exist or has moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    </section>
  );
}
