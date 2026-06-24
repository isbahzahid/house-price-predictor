// frontend/pages/index.js
// ── Tier A: SSG (Static Site Generation) ─────────────────────────────────────
// This public page is pre-rendered at build time — no auth required.
// getStaticProps fetches model docs at build time, not on each request.

import Link from "next/link";

export default function LandingPage({ modelInfo }) {
  return (
    <main style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.logo}>IrisAI</span>
        <div style={styles.navLinks}>
          <Link href="/docs" style={styles.link}>Model Docs</Link>
          <Link href="/login" style={styles.btn}>Sign In</Link>
        </div>
      </nav>

      <section style={styles.hero}>
        <p style={styles.badge}>ML-Powered · JWT Secured · Real-time Inference</p>
        <h1 style={styles.heading}>California Housing<br />Price Predictor</h1>
        <p style={styles.sub}>
          An end-to-end machine learning system — from raw data pipeline to
          secure REST API. Built with FastAPI, scikit-learn, and Next.js.
        </p>
        <Link href="/login" style={styles.ctaBtn}>Launch Dashboard →</Link>
      </section>

      {/* Model accuracy summary — populated via SSG */}
      <section style={styles.statsRow}>
        {[
          { label: "Model", value: modelInfo.model },
          { label: "R² Score", value: modelInfo.r2 },
          { label: "MAE", value: modelInfo.mae },
          { label: "Training Set", value: modelInfo.samples },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <div style={styles.statValue}>{s.value}</div>
            <div style={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </section>

      <section style={styles.pipeline}>
        <h2 style={styles.pipelineTitle}>5-Stage ML Pipeline</h2>
        <div style={styles.stages}>
          {[
            { n: "01", title: "Data Gathering", desc: "California Housing dataset loaded and validated via Pydantic models" },
            { n: "02", title: "Data Cleaning", desc: "Outlier removal, duplicate drops, missing value handling" },
            { n: "03", title: "Feature Engineering", desc: "MinMax scaling + derived RoomsPerPerson feature" },
            { n: "04", title: "Model Training", desc: "Ridge Regression, serialized as model.pkl, loaded at startup" },
            { n: "05", title: "Performance Metrics", desc: "R², MAE, RMSE persisted to MongoDB and served via secure API" },
          ].map((s) => (
            <div key={s.n} style={styles.stage}>
              <span style={styles.stageNum}>{s.n}</span>
              <strong style={styles.stageTitle}>{s.title}</strong>
              <p style={styles.stageDesc}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

// ── SSG: runs at BUILD TIME ───────────────────────────────────────────────────
export async function getStaticProps() {
  // In production, you could fetch from /metrics with a server-side token.
  // Here we use placeholder values since the API requires auth.
  return {
    props: {
      modelInfo: {
        model: "Ridge Regression",
        r2: "~0.61",
        mae: "~0.53",
        samples: "16,512",
      },
    },
    revalidate: 3600, // ISR: re-generate every hour
  };
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  page: { fontFamily: "'Georgia', serif", background: "#0a0a0f", color: "#e8e4d9", minHeight: "100vh" },
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 3rem", borderBottom: "1px solid #1e1e2e" },
  logo: { fontSize: "1.4rem", fontWeight: "bold", letterSpacing: "0.1em", color: "#c8a96e" },
  navLinks: { display: "flex", gap: "2rem", alignItems: "center" },
  link: { color: "#a09880", textDecoration: "none", fontSize: "0.9rem" },
  btn: { background: "transparent", border: "1px solid #c8a96e", color: "#c8a96e", padding: "0.4rem 1rem", borderRadius: "4px", textDecoration: "none", fontSize: "0.9rem" },
  hero: { textAlign: "center", padding: "6rem 2rem 4rem" },
  badge: { fontSize: "0.8rem", letterSpacing: "0.15em", color: "#c8a96e", textTransform: "uppercase", marginBottom: "1rem" },
  heading: { fontSize: "clamp(2.5rem, 6vw, 4.5rem)", fontWeight: "normal", lineHeight: 1.15, marginBottom: "1.5rem", color: "#f0ece0" },
  sub: { fontSize: "1.1rem", color: "#8a8070", maxWidth: "540px", margin: "0 auto 2.5rem", lineHeight: 1.7 },
  ctaBtn: { display: "inline-block", background: "#c8a96e", color: "#0a0a0f", padding: "0.9rem 2.5rem", borderRadius: "4px", textDecoration: "none", fontWeight: "bold", fontSize: "1rem", letterSpacing: "0.05em" },
  statsRow: { display: "flex", justifyContent: "center", gap: "2rem", padding: "2rem 3rem 4rem", flexWrap: "wrap" },
  statCard: { textAlign: "center", padding: "2rem", background: "#12121a", border: "1px solid #1e1e2e", borderRadius: "8px", minWidth: "160px" },
  statValue: { fontSize: "2rem", fontWeight: "bold", color: "#c8a96e", marginBottom: "0.5rem" },
  statLabel: { fontSize: "0.85rem", color: "#605848", letterSpacing: "0.1em", textTransform: "uppercase" },
  pipeline: { padding: "3rem", background: "#0d0d14", borderTop: "1px solid #1e1e2e" },
  pipelineTitle: { textAlign: "center", fontSize: "1.5rem", fontWeight: "normal", color: "#a09880", marginBottom: "2.5rem", letterSpacing: "0.05em" },
  stages: { display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center" },
  stage: { background: "#12121a", border: "1px solid #1e1e2e", borderRadius: "8px", padding: "1.5rem", maxWidth: "200px", flex: "1 1 160px" },
  stageNum: { display: "block", fontSize: "2rem", color: "#1e1e2e", fontWeight: "bold", marginBottom: "0.5rem" },
  stageTitle: { display: "block", color: "#c8a96e", fontSize: "0.9rem", marginBottom: "0.5rem" },
  stageDesc: { fontSize: "0.82rem", color: "#605848", lineHeight: 1.6, margin: 0 },
};
