import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function ProductForm() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [recycled_content, setRecycledContent] = useState("");
  const [recyclability, setRecyclability] = useState("");
  const [energy_info, setEnergyInfo] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const body = {
        name,
        description,
        sku,
        recyclability,
        energy_info,
      };
      if (recycled_content !== "") {
        body.recycled_content = recycled_content;
      }
      const res = await api.post("/products/", body);
      navigate(`/products/${res.data.id}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not create product");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>New product</h1>
      <form onSubmit={handleSubmit}>
        <label>
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label>
          SKU
          <input value={sku} onChange={(e) => setSku(e.target.value)} />
        </label>
        <label>
          Recycled content (%)
          <input
            type="number"
            step="0.01"
            value={recycled_content}
            onChange={(e) => setRecycledContent(e.target.value)}
          />
        </label>
        <label>
          Recyclability
          <input
            value={recyclability}
            onChange={(e) => setRecyclability(e.target.value)}
          />
        </label>
        <label>
          Energy info
          <input
            value={energy_info}
            onChange={(e) => setEnergyInfo(e.target.value)}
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
