// frontend/components/PredictForm.js
import { useState } from "react";

const DEFAULTS = {
  MedInc: 3.5,
  HouseAge: 20,
  AveRooms: 5.0,
  AveBedrms: 1.1,
  Population: 800,
  AveOccup: 3.0,
  Latitude: 34.0,
  Longitude: -118.0,
};

const FIELD_META = {
  MedInc: { label: "Median Income", hint: "In $10k units (e.g. 3.5 = $35k)" },
  HouseAge: { label: "House Age (years)", hint: "" },
  AveRooms: { label: "Avg Rooms", hint: "" },
  AveBedrms: { label: "Avg Bedrooms", hint: "" },
  Population: { label: "Block Population", hint: "" },
  AveOccup: { label: "Avg Occupants", hint: "People per household" },
  Latitude: { label: "Latitude", hint: "California: 32–42" },
  Longitude: { label: "Longitude", hint: "California: -125 to -114" },
};

export default function PredictForm({ onSubmit, loading, result, error }) {
  const [form, setForm] = useState(DEFAULTS);

  function handleChange(key, val) {
    setForm(prev => ({ ...prev, [key]: parseFloat(val) || 0 }));
  }

  return (
    <div>
      <p style={styles.desc}>Enter block group characteristics to predict the median house price.</p>

      <div style={styles.grid}>
        {Object.keys(DEFAULTS).map(key => (
          <div key={key} style={styles.field}>
            <label style={styles.label}>{FIELD_META[key].label}</label>
            {FIELD_META[key].hint && <span style={styles.hint}>{FIELD_META[key].hint}</span>}
            <input
              type="number"
              step="0.01"
              style={styles.input}
              value={form[key]}
              onChange={e => handleChange(key, e.target.value)}
            />
          </div>
        ))}
      </div>

      <button
        onClick={() => onSubmit(form)}
        style={styles.btn}
        disabled={loading}
      >
        {loading ? "Running inference..." : "Predict Price →"}
      </button>

      {error && <div style={styles.error}>{error}</div>}

      {result && (
        <div style={styles.result}>
          <div style={styles.resultLabel}>Predicted Median House Value</div>
          <div style={styles.resultPrice}>
            ${result.predicted_price_usd.toLocaleString()}
          </div>
          <div style={styles.resultSub}>
            Raw model output: {result.predicted_price.toFixed(4)} (×$100k)
          </div>
          <div style={styles.resultSub}>
            Inference time: {new Date(result.timestamp).toLocaleTimeString()}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  desc: { color: "#605848", fontSize: "0.9rem", marginBottom: "2rem", lineHeight: 1.6 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1.25rem", marginBottom: "2rem" },
  field: { display: "flex", flexDirection: "column", gap: "0.25rem" },
  label: { color: "#a09880", fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase" },
  hint: { color: "#3a3020", fontSize: "0.75rem" },
  input: { background: "#0d0d14", border: "1px solid #2a2a38", borderRadius: "6px", padding: "0.7rem 1rem", color: "#e8e4d9", fontSize: "0.95rem", fontFamily: "Georgia", outline: "none" },
  btn: { background: "#c8a96e", color: "#0a0a0f", border: "none", borderRadius: "6px", padding: "0.9rem 2.5rem", fontSize: "1rem", cursor: "pointer", fontWeight: "bold", fontFamily: "Georgia" },
  error: { marginTop: "1rem", background: "#2a1010", border: "1px solid #5a2020", color: "#f08080", padding: "0.75rem 1rem", borderRadius: "6px", fontSize: "0.85rem" },
  result: { marginTop: "2rem", background: "#0d1a0d", border: "1px solid #1e3a1e", borderRadius: "12px", padding: "2rem", textAlign: "center" },
  resultLabel: { color: "#6a9a6a", fontSize: "0.8rem", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "1rem" },
  resultPrice: { fontSize: "3.5rem", color: "#90d090", fontWeight: "bold", marginBottom: "0.75rem" },
  resultSub: { color: "#3a5a3a", fontSize: "0.82rem", fontFamily: "monospace" },
};
