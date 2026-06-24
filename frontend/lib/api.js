// frontend/lib/api.js
const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ── Auth ─────────────────────────────────────────────────────────────────────
export async function register(username, password) {
  const res = await fetch(`${BASE}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error((await res.json()).detail || "Registration failed");
  return res.json();
}

export async function login(username, password) {
  const form = new URLSearchParams({ username, password });
  const res = await fetch(`${BASE}/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  });
  if (!res.ok) throw new Error((await res.json()).detail || "Login failed");
  return res.json(); // { access_token, token_type }
}

// ── Protected AI calls ───────────────────────────────────────────────────────
function authHeaders(token) {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

export async function predict(token, data) {
  const res = await fetch(`${BASE}/predict`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error((await res.json()).detail || "Prediction failed");
  return res.json();
}

export async function getMetrics(token) {
  const res = await fetch(`${BASE}/metrics`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error("Failed to load metrics");
  return res.json();
}

export async function getHistory(token) {
  const res = await fetch(`${BASE}/history`, { headers: authHeaders(token) });
  if (!res.ok) throw new Error("Failed to load history");
  return res.json();
}
