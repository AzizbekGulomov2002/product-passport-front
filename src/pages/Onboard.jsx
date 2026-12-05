import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Onboard({ onAuth }) {
  const [organization_name, setOrganizationName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const res = await api.post("/organizations/", {
        organization_name,
        email,
        password,
      });
      onAuth(res.data.access);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create organization");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Create organization</h1>
      <p className="muted">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          Organization name
          <input
            value={organization_name}
            onChange={(e) => setOrganizationName(e.target.value)}
            required
          />
        </label>
        <label>
          Admin email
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
            minLength={8}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={saving}>
          {saving ? "Creating..." : "Create"}
        </button>
      </form>
    </main>
  );
}
