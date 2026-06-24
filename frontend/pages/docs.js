// frontend/pages/docs.js
// ── Tier A: SSR (Server-Side Rendering) ──────────────────────────────────────
// Model accuracy documentation page — rendered on the server per request.
// Public page, no auth required.

import Link from "next/link";

export default function DocsPage({ generatedAt }) {
  return (
    <main style={styles.page}>
      <nav style={styles.nav}>
        <Link href="/" style={styles.back}>← IrisAI</Link>
        <span style={styles.badge}>Model Documentation · SSR</span>
      </nav>

      <div style={styles.content}>
        <h1 style={styles.title}>Model Documentation</h1>
        <p style={styles.meta}>Page rendered server-side at: {generatedAt}</p>

        <section style={styles.section}>
          <h2 style={styles.h2}>Dataset</h2>
          <p>The California Housing dataset contains data from the 1990 U.S. Census.
            Each record represents a block group — the smallest geographical unit for which
            the Census Bureau publishes sample data.</p>
          <table style={styles.table}>
            <thead>
              <tr>{["Feature", "Description", "Type"].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[
                ["MedInc", "Median income of households", "float"],
                ["HouseAge", "Median age of houses in block", "float"],
                ["AveRooms", "Average number of rooms", "float"],
                ["AveBedrms", "Average number of bedrooms", "float"],
                ["Population", "Block population", "float"],
                ["AveOccup", "Average household occupants", "float"],
                ["Latitude", "Block group latitude", "float"],
                ["Longitude", "Block group longitude", "float"],
                ["RoomsPerPerson*", "Engineered: AveRooms / AveOccup", "float"],
              ].map(([f, d, t]) => (
                <tr key={f}>
                  <td style={styles.td}><code style={styles.code}>{f}</code></td>
                  <td style={styles.td}>{d}</td>
                  <td style={styles.td}>{t}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>Preprocessing Pipeline</h2>
          <ul style={styles.ul}>
            <li>Remove duplicate rows</li>
            <li>Drop rows with null values</li>
            <li>Outlier removal: <code style={styles.code}>AveRooms &gt; 50</code>, <code style={styles.code}>AveOccup &gt; 20</code></li>
            <li>Target outlier removal: values beyond ±3σ from mean</li>
            <li>MinMax normalization applied to all features before training</li>
          </ul>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>Model: Ridge Regression</h2>
          <p>Ridge regression adds L2 regularization (α=1.0) to ordinary least squares,
            preventing overfitting on correlated features like rooms and bedrooms.</p>
          <p>The trained model is serialized as <code style={styles.code}>model.pkl</code> and
            loaded into FastAPI's <code style={styles.code}>app.state</code> at startup,
            ensuring sub-millisecond inference latency.</p>
        </section>

        <section style={styles.section}>
          <h2 style={styles.h2}>Performance Metrics (Regression)</h2>
          <div style={styles.metricsGrid}>
            {[
              { name: "R² Score", formula: "1 − (SS_res / SS_tot)", meaning: "Variance explained by the model. Closer to 1.0 is better." },
              { name: "MAE", formula: "mean(|y - ŷ|)", meaning: "Average absolute prediction error in $100k units." },
              { name: "RMSE", formula: "√mean((y - ŷ)²)", meaning: "Penalizes large errors more than MAE." },
            ].map((m) => (
              <div key={m.name} style={styles.metricCard}>
                <strong style={styles.metricName}>{m.name}</strong>
                <code style={{ ...styles.code, display: "block", margin: "0.5rem 0" }}>{m.formula}</code>
                <p style={styles.metricDesc}>{m.meaning}</p>
              </div>
            ))}
          </div>
        </section>

        <div style={styles.cta}>
          <Link href="/login" style={styles.ctaBtn}>View Live Metrics in Dashboard →</Link>
        </div>
      </div>
    </main>
  );
}

// ── SSR: runs on EVERY request ────────────────────────────────────────────────
export async function getServerSideProps() {
  return {
    props: {
      generatedAt: new Date().toUTCString(),
    },
  };
}

const styles = {
  page: { fontFamily: "'Georgia', serif", background: "#0a0a0f", color: "#e8e4d9", minHeight: "100vh" },
  nav: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.5rem 3rem", borderBottom: "1px solid #1e1e2e" },
  back: { color: "#c8a96e", textDecoration: "none", fontSize: "0.9rem" },
  badge: { fontSize: "0.75rem", color: "#605848", letterSpacing: "0.1em", textTransform: "uppercase" },
  content: { maxWidth: "800px", margin: "0 auto", padding: "3rem 2rem" },
  title: { fontSize: "2.5rem", fontWeight: "normal", color: "#f0ece0", marginBottom: "0.5rem" },
  meta: { fontSize: "0.8rem", color: "#3a3020", marginBottom: "3rem", fontFamily: "monospace" },
  section: { marginBottom: "3rem" },
  h2: { fontSize: "1.2rem", color: "#c8a96e", fontWeight: "normal", letterSpacing: "0.05em", borderBottom: "1px solid #1e1e2e", paddingBottom: "0.5rem", marginBottom: "1.5rem" },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", padding: "0.75rem 1rem", background: "#12121a", color: "#a09880", fontSize: "0.8rem", letterSpacing: "0.1em", textTransform: "uppercase" },
  td: { padding: "0.75rem 1rem", borderBottom: "1px solid #1a1a24", fontSize: "0.9rem", color: "#c0b89a" },
  code: { fontFamily: "monospace", background: "#1a1a24", padding: "0.1em 0.4em", borderRadius: "3px", fontSize: "0.85em", color: "#c8a96e" },
  ul: { paddingLeft: "1.5rem", lineHeight: 2, color: "#a09880" },
  metricsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" },
  metricCard: { background: "#12121a", border: "1px solid #1e1e2e", borderRadius: "8px", padding: "1.5rem" },
  metricName: { color: "#c8a96e", fontSize: "1rem" },
  metricDesc: { fontSize: "0.85rem", color: "#605848", lineHeight: 1.6, margin: 0 },
  cta: { textAlign: "center", marginTop: "3rem" },
  ctaBtn: { display: "inline-block", background: "#c8a96e", color: "#0a0a0f", padding: "0.9rem 2.5rem", borderRadius: "4px", textDecoration: "none", fontWeight: "bold" },
};
