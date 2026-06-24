// frontend/pages/dashboard.js
// ── Tier A: CSR (Client-Side Rendering) ──────────────────────────────────────
// The AI workspace. No getServerSideProps / getStaticProps.
// All data is fetched on the client after JWT auth verification.

import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { predict, getMetrics, getHistory } from "../lib/api";
import MetricsPanel from "../components/MetricsPanel";
import PredictForm from "../components/PredictForm";
import HistoryTable from "../components/HistoryTable";

export default function Dashboard() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [tab, setTab] = useState("predict");   // "predict" | "metrics" | "history"
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── On mount: check auth ─────────────────────────────────────────────────
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (!t) { router.replace("/login"); return; }
    setToken(t);
  }, []);

  // ── Load metrics / history when tab changes ──────────────────────────────
  useEffect(() => {
    if (!token) return;
    if (tab === "metrics" && !metrics) {
      getMetrics(token).then(setMetrics).catch(() => router.replace("/login"));
    }
    if (tab === "history") {
      getHistory(token).then(setHistory).catch(console.error);
    }
  }, [tab, token]);

  // ── Predict handler ──────────────────────────────────────────────────────
  async function handlePredict(formData) {
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await predict(token, formData);
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    router.push("/");
  }

  if (!token) return <div style={styles.loading}>Loading workspace...</div>;

  return (
    <main style={styles.page}>
      {/* ── Sidebar ── */}
      <aside style={styles.sidebar}>
        <div style={styles.logo}>IrisAI</div>
        <nav style={styles.nav}>
          {[
            { key: "predict", label: "Predict" },
            { key: "metrics", label: "Model Metrics" },
            { key: "history", label: "History" },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{ ...styles.navBtn, ...(tab === t.key ? styles.navBtnActive : {}) }}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <button onClick={logout} style={styles.logoutBtn}>Sign Out</button>
      </aside>

      {/* ── Main content ── */}
      <section style={styles.main}>
        <header style={styles.header}>
          <h1 style={styles.pageTitle}>
            {tab === "predict" && "Price Prediction"}
            {tab === "metrics" && "Model Performance"}
            {tab === "history" && "Prediction History"}
          </h1>
          <span style={styles.csrBadge}>CSR</span>
        </header>

        {tab === "predict" && (
          <PredictForm onSubmit={handlePredict} loading={loading} result={result} error={error} />
        )}
        {tab === "metrics" && (
          <MetricsPanel metrics={metrics} />
        )}
        {tab === "history" && (
          <HistoryTable history={history} />
        )}
      </section>
    </main>
  );
}

const styles = {
  page: { display: "flex", minHeight: "100vh", background: "#0a0a0f", fontFamily: "'Georgia', serif", color: "#e8e4d9" },
  loading: { display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "#605848", fontFamily: "Georgia" },
  sidebar: { width: "220px", background: "#0d0d14", borderRight: "1px solid #1e1e2e", display: "flex", flexDirection: "column", padding: "2rem 1rem" },
  logo: { fontSize: "1.3rem", color: "#c8a96e", letterSpacing: "0.1em", marginBottom: "2.5rem", paddingLeft: "0.5rem" },
  nav: { display: "flex", flexDirection: "column", gap: "0.25rem", flex: 1 },
  navBtn: { background: "none", border: "none", color: "#605848", textAlign: "left", padding: "0.75rem 1rem", borderRadius: "6px", cursor: "pointer", fontSize: "0.9rem", fontFamily: "Georgia" },
  navBtnActive: { background: "#1a1a24", color: "#c8a96e" },
  logoutBtn: { background: "none", border: "1px solid #2a2a38", color: "#605848", borderRadius: "6px", padding: "0.6rem", cursor: "pointer", fontSize: "0.85rem", fontFamily: "Georgia" },
  main: { flex: 1, padding: "2.5rem 3rem", overflowY: "auto" },
  header: { display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2.5rem" },
  pageTitle: { fontSize: "1.8rem", fontWeight: "normal", color: "#f0ece0", margin: 0 },
  csrBadge: { fontSize: "0.7rem", letterSpacing: "0.15em", color: "#c8a96e", background: "#1a1808", border: "1px solid #3a2e10", padding: "0.2rem 0.6rem", borderRadius: "4px", textTransform: "uppercase" },
};
