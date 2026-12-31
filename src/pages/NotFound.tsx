import { ArrowLeft, Compass } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="tm3-page-shell" style={{ paddingTop: 64, paddingBottom: 80 }}>
      <section className="tm3-panel" style={{ maxWidth: 640, margin: "0 auto", textAlign: "center", padding: "40px 28px" }}>
        <div className="tm3-eyebrow tm3-eyebrow--gold" style={{ justifyContent: "center" }}>
          <Compass size={15} aria-hidden="true" /> Page not found
        </div>
        <h1 style={{ marginTop: 14, marginBottom: 12 }}>We could not find that Academy route.</h1>
        <p style={{ color: "var(--tm3-text-soft)", lineHeight: 1.65, marginBottom: 24 }}>
          The programme, workspace, or document link you opened may have moved or is not available at this address.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="tm3-button tm3-button--dark" to="/">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Home
          </Link>
          <Link className="tm3-button tm3-button--ghost" to="/student">
            Explore Courses
          </Link>
        </div>
      </section>
    </main>
  );
}
