import Reveal from "../components/Reveal.jsx";
import CTABand from "../components/CTABand.jsx";
import { posts } from "../data/site.js";

export default function Blog() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Insights</span>
          <h1>
            Research Notes &amp;{" "}
            <span className="gradient-text">Market Insights</span>
          </h1>
          <p className="section-sub">
            Perspectives on futures, algorithmic trading, equities and macro from
            the Futurex Insights research desk.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid grid-3">
            {posts.map((p, i) => (
              <Reveal key={p.title} delay={(i % 3) * 90}>
                <article className="card post-card">
                  <div className="post-thumb">{p.tag.toUpperCase()}</div>
                  <div className="post-body">
                    <div className="post-meta">
                      <span>{p.date}</span>
                      <span>·</span>
                      <span>{p.read}</span>
                    </div>
                    <h3>{p.title}</h3>
                    <p>{p.excerpt}</p>
                    <div
                      style={{
                        marginTop: 18,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span className="tag">{p.author}</span>
                      <span className="tag">Read →</span>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABand
        eyebrow="Stay Informed"
        title="Get Research Delivered to Your Inbox"
        text="Talk to our team about a recurring research subscription tailored to the markets you follow."
        primary={{ to: "/contact", label: "Subscribe / Contact Us" }}
        secondary={null}
      />
    </>
  );
}
