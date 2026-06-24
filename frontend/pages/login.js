// frontend/pages/login.js
// CSR — client-side auth flow, no SSR/SSG needed

import { useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { login, register } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");   // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "register") {
        await register(username, password);
        setMode("login");
        setError(""); // switch to login
        alert("Registered! Please sign in.");
      } else {
        const data = await login(username, password);
        localStorage.setItem("token", data.access_token);
        router.push("/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={styles.page}>
      <div style={styles.card}>
        <Link href="/" style={styles.backLink}>← Back</Link>
        <h1 style={styles.title}>IrisAI</h1>
        <p style={styles.sub}>{mode === "login" ? "Sign in to your workspace" : "Create an account"}</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>Username</label>
          <input
            style={styles.input}
            value={username}
            onChange={e => setUsername(e.target.value)}
            required minLength={3}
            autoComplete="username"
          />
          <label style={styles.label}>Password</label>
          <input
            type="password"
            style={styles.input}
            value={password}
            onChange={e => setPassword(e.target.value)}
            required minLength={6}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? "..." : mode === "login" ? "Sign In" : "Register"}
          </button>
        </form>

        <p style={styles.toggle}>
          {mode === "login" ? "No account? " : "Have an account? "}
          <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} style={styles.toggleBtn}>
            {mode === "login" ? "Register" : "Sign In"}
          </button>
        </p>
      </div>
    </main>
  );
}

const styles = {
  page: { display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0a0a0f", fontFamily: "'Georgia', serif" },
  card: { background: "#12121a", border: "1px solid #1e1e2e", borderRadius: "12px", padding: "3rem", width: "100%", maxWidth: "380px" },
  backLink: { color: "#605848", fontSize: "0.85rem", textDecoration: "none", display: "block", marginBottom: "1.5rem" },
  title: { fontSize: "2rem", fontWeight: "normal", color: "#c8a96e", marginBottom: "0.25rem" },
  sub: { color: "#605848", fontSize: "0.9rem", marginBottom: "2rem" },
  error: { background: "#2a1010", border: "1px solid #5a2020", color: "#f08080", padding: "0.75rem 1rem", borderRadius: "6px", marginBottom: "1rem", fontSize: "0.85rem" },
  form: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  label: { color: "#a09880", fontSize: "0.8rem", letterSpacing: "0.1em", textTransform: "uppercase" },
  input: { background: "#0a0a0f", border: "1px solid #2a2a38", borderRadius: "6px", padding: "0.75rem 1rem", color: "#e8e4d9", fontSize: "1rem", fontFamily: "inherit", outline: "none" },
  btn: { marginTop: "0.5rem", background: "#c8a96e", color: "#0a0a0f", border: "none", borderRadius: "6px", padding: "0.9rem", fontSize: "1rem", cursor: "pointer", fontWeight: "bold" },
  toggle: { textAlign: "center", marginTop: "1.5rem", color: "#605848", fontSize: "0.9rem" },
  toggleBtn: { background: "none", border: "none", color: "#c8a96e", cursor: "pointer", fontSize: "0.9rem", textDecoration: "underline" },
};
