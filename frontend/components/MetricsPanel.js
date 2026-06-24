// frontend/components/MetricsPanel.js
// Tier A: Data Visualization — displays model performance metrics using Recharts
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

export default function MetricsPanel({ metrics }) {
  if (!metrics) {
    return <div style={styles.loading}>Loading model metrics...</div>;
  }

  // Normalize metrics to 0-1 scale for radar chart
  // R² is already 0-1; MAE & RMSE: invert and normalize (lower is better)
  const radarData = [
    { metric: "R² Score", value: Math.max(0, metrics.r2_score) * 100 },
    { metric: "MAE Score", value: Math.max(0, (1 - metrics.mae / 2)) * 100 },
    { metric: "RMSE Score", value: Math.max(0, (1 - metrics.rmse / 2)) * 100 },
  ];

  const barData = [
    { name: "R²", value: metrics.r2_score, unit: "" },
    { name: "MAE", value: metrics.mae, unit: "" },
    { name: "RMSE", value: metrics.rmse, unit: "" },
  ];

  const BAR_COLORS = ["#c8a96e", "#7a9eca", "#7acea0"];

  return (
    <div>
      {/* ── KPI Cards ── */}
      <div style={styles.kpiRow}>
        {[
          { label: "R² Score", value: metrics.r2_score, desc: "Variance explained", good: metrics.r2_score > 0.5 },
          { label: "MAE", value: metrics.mae + " ($100k)", desc: "Mean Absolute Error", good: metrics.mae < 0.7 },
          { label: "RMSE", value: metrics.rmse + " ($100k)", desc: "Root Mean Sq Error", good: metrics.rmse < 0.9 },
          { label: "Training Set", value: metrics.training_samples?.toLocaleString(), desc: "samples used" },
          { label: "Test Set", value: metrics.test_samples?.toLocaleString(), desc: "samples evaluated" },
        ].map(k => (
          <div key={k.label} style={styles.kpiCard}>
            <div style={{ ...styles.kpiValue, color: k.good === false ? "#d08080" : k.good === true ? "#80d080" : "#c8a96e" }}>
              {k.value}
            </div>
            <div style={styles.kpiLabel}>{k.label}</div>
            <div style={styles.kpiDesc}>{k.desc}</div>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div style={styles.chartsRow}>
        {/* Bar chart */}
        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Metric Values</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: "#605848", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#605848", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#12121a", border: "1px solid #2a2a38", color: "#e8e4d9", fontFamily: "Georgia" }}
                cursor={{ fill: "#1a1a24" }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {barData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Radar chart */}
        <div style={styles.chartBox}>
          <h3 style={styles.chartTitle}>Performance Radar (normalized %)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e1e2e" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: "#605848", fontSize: 11 }} />
              <Radar dataKey="value" stroke="#c8a96e" fill="#c8a96e" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Feature list ── */}
      <div style={styles.featureBox}>
        <h3 style={styles.chartTitle}>Features Used</h3>
        <div style={styles.featureTags}>
          {metrics.feature_names?.map(f => (
            <span key={f} style={styles.tag}>{f}</span>
          ))}
        </div>
      </div>

      <div style={styles.computedAt}>
        Metrics computed at: {metrics.computed_at ? new Date(metrics.computed_at).toLocaleString() : "—"}
      </div>
    </div>
  );
}

const styles = {
  loading: { color: "#605848", fontSize: "1rem", padding: "3rem 0" },
  kpiRow: { display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "2rem" },
  kpiCard: { background: "#0d0d14", border: "1px solid #1e1e2e", borderRadius: "8px", padding: "1.25rem 1.5rem", flex: "1 1 140px", minWidth: "130px" },
  kpiValue: { fontSize: "1.6rem", fontWeight: "bold", marginBottom: "0.25rem" },
  kpiLabel: { color: "#a09880", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase" },
  kpiDesc: { color: "#3a3020", fontSize: "0.75rem", marginTop: "0.2rem" },
  chartsRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" },
  chartBox: { background: "#0d0d14", border: "1px solid #1e1e2e", borderRadius: "8px", padding: "1.5rem" },
  chartTitle: { color: "#605848", fontSize: "0.8rem", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "1rem", fontWeight: "normal" },
  featureBox: { background: "#0d0d14", border: "1px solid #1e1e2e", borderRadius: "8px", padding: "1.5rem", marginBottom: "1rem" },
  featureTags: { display: "flex", gap: "0.5rem", flexWrap: "wrap" },
  tag: { background: "#1a1a24", border: "1px solid #2a2a38", color: "#a09880", padding: "0.3rem 0.8rem", borderRadius: "4px", fontSize: "0.82rem", fontFamily: "monospace" },
  computedAt: { color: "#2a2018", fontSize: "0.75rem", textAlign: "right", fontFamily: "monospace" },
};
