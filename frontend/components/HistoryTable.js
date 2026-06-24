// frontend/components/HistoryTable.js

export default function HistoryTable({ history }) {
  if (!history.length) {
    return <p style={styles.empty}>No predictions yet. Run your first prediction from the Predict tab.</p>;
  }

  return (
    <div>
      <p style={styles.desc}>Your last {history.length} predictions, stored in MongoDB.</p>
      <table style={styles.table}>
        <thead>
          <tr>
            {["Timestamp", "Med.Income", "House Age", "Avg Rooms", "Predicted Price", "USD"].map(h => (
              <th key={h} style={styles.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {history.map((row, i) => (
            <tr key={i} style={i % 2 === 0 ? styles.rowEven : {}}>
              <td style={styles.td}>{new Date(row.timestamp).toLocaleString()}</td>
              <td style={styles.td}>{row.input?.MedInc}</td>
              <td style={styles.td}>{row.input?.HouseAge}</td>
              <td style={styles.td}>{row.input?.AveRooms}</td>
              <td style={styles.td}>{row.predicted_price?.toFixed(4)}</td>
              <td style={{ ...styles.td, color: "#90d090", fontWeight: "bold" }}>
                ${row.predicted_price_usd?.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const styles = {
  empty: { color: "#605848", fontSize: "0.9rem" },
  desc: { color: "#605848", fontSize: "0.85rem", marginBottom: "1.5rem" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" },
  th: { textAlign: "left", padding: "0.75rem 1rem", background: "#0d0d14", color: "#605848", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase", borderBottom: "1px solid #1e1e2e" },
  td: { padding: "0.75rem 1rem", borderBottom: "1px solid #12121a", color: "#c0b89a", fontFamily: "monospace" },
  rowEven: { background: "#0a0a10" },
};
