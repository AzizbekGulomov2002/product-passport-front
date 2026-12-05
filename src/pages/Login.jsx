import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Login({ onAuth }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await api.post("/auth/login/", { email, password });
      onAuth(res.data.access);
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Login</h1>
      <p className="muted">
        New org? <Link to="/onboard">Create organization</Link>
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={saving}>
          {saving ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </main>
  );
}
