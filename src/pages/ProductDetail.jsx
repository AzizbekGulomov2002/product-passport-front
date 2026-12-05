import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import api from "../api";

export default function ProductDetail({ user }) {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [recycled_content, setRecycledContent] = useState("");
  const [recyclability, setRecyclability] = useState("");
  const [energy_info, setEnergyInfo] = useState("");

  const [matName, setMatName] = useState("");
  const [matQuantity, setMatQuantity] = useState("");
  const [matDescription, setMatDescription] = useState("");

  const [certName, setCertName] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certIdentifier, setCertIdentifier] = useState("");
  const [certValidFrom, setCertValidFrom] = useState("");
  const [certValidTo, setCertValidTo] = useState("");

  const [docFile, setDocFile] = useState(null);
  const [docFileType, setDocFileType] = useState("file");

  function fillForm(p) {
    setProduct(p);
    setName(p.name || "");
    setDescription(p.description || "");
    setSku(p.sku || "");
    setRecycledContent(p.recycled_content ?? "");
    setRecyclability(p.recyclability || "");
    setEnergyInfo(p.energy_info || "");
  }

  function loadProduct() {
    api
      .get(`/products/${id}/`)
      .then((res) => fillForm(res.data))
      .catch(() => setError("Could not load product"));
  }

  useEffect(() => {
    loadProduct();
  }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setMessage("");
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
      const res = await api.patch(`/products/${id}/`, body);
      fillForm(res.data);
      setMessage("Product saved");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save product");
    }
  }

  async function handleSetReady() {
    setError("");
    setMessage("");
    try {
      const res = await api.patch(`/products/${id}/`, { status: "ready" });
      fillForm(res.data);
      setMessage("Status set to ready");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not set ready");
    }
  }

  async function handlePublish() {
    setError("");
    setMessage("");
    try {
      const res = await api.post(`/products/${id}/publish/`);
      fillForm(res.data);
      setMessage("Product published");
    } catch (err) {
      setError(err.response?.data?.detail || "Publish failed");
    }
  }

  async function handleAddMaterial(e) {
    e.preventDefault();
    setError("");
    try {
      await api.post(`/products/${id}/materials/`, {
        name: matName,
        quantity: matQuantity,
        description: matDescription,
      });
      setMatName("");
      setMatQuantity("");
      setMatDescription("");
      loadProduct();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not add material");
    }
  }

  async function handleAddCertification(e) {
    e.preventDefault();
    setError("");
    try {
      const body = {
        name: certName,
        issuer: certIssuer,
        identifier: certIdentifier,
      };
      if (certValidFrom) body.valid_from = certValidFrom;
      if (certValidTo) body.valid_to = certValidTo;
      await api.post(`/products/${id}/certifications/`, body);
      setCertName("");
      setCertIssuer("");
      setCertIdentifier("");
      setCertValidFrom("");
      setCertValidTo("");
      loadProduct();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not add certification");
    }
  }

  async function handleAddDocument(e) {
    e.preventDefault();
    setError("");
    if (!docFile) {
      setError("Choose a file");
      return;
    }
    try {
      const formData = new FormData();
      formData.append("file", docFile);
      formData.append("file_type", docFileType);
      await api.post(`/products/${id}/documents/`, formData);
      setDocFile(null);
      setDocFileType("file");
      e.target.reset();
      loadProduct();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not upload document");
    }
  }

  if (!product) {
    return (
      <main>
        <h1>Product</h1>
        {error ? <p className="error">{error}</p> : <p>Loading...</p>}
      </main>
    );
  }

  const passportPath = product.public_id ? `/passport/${product.public_id}` : "";
  const passportUrl = passportPath ? `${window.location.origin}${passportPath}` : "";

  return (
    <main>
      <p>
        <Link to="/products">Back to products</Link>
      </p>
      <h1>{product.name}</h1>
      <p>
        Status: <strong>{product.status}</strong>
      </p>
      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}

      <div className="row">
        {product.status !== "ready" && product.status !== "published" && (
          <button type="button" onClick={handleSetReady}>
            Set ready
          </button>
        )}
        {user.role === "admin" && product.status === "ready" && (
          <button type="button" onClick={handlePublish}>
            Publish
          </button>
        )}
      </div>

      {product.status === "published" && product.public_id && (
        <div className="section">
          <h2>Passport</h2>
          <p className="passport-url">
            URL: <Link to={passportPath}>{passportUrl}</Link>
          </p>
          <QRCodeSVG value={passportUrl} size={160} />
        </div>
      )}

      <div className="section">
        <h2>Edit product</h2>
        <form onSubmit={handleSave}>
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
          <button type="submit">Save</button>
        </form>
      </div>

      <div className="section">
        <h2>Materials</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Quantity</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {(product.materials || []).map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.quantity}</td>
                <td>{m.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <form onSubmit={handleAddMaterial}>
          <label>
            Name
            <input
              value={matName}
              onChange={(e) => setMatName(e.target.value)}
              required
            />
          </label>
          <label>
            Quantity
            <input
              type="number"
              step="0.01"
              value={matQuantity}
              onChange={(e) => setMatQuantity(e.target.value)}
              required
            />
          </label>
          <label>
            Description
            <input
              value={matDescription}
              onChange={(e) => setMatDescription(e.target.value)}
            />
          </label>
          <button type="submit">Add material</button>
        </form>
      </div>

      <div className="section">
        <h2>Certifications</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Issuer</th>
              <th>Identifier</th>
              <th>Valid from</th>
              <th>Valid to</th>
            </tr>
          </thead>
          <tbody>
            {(product.certifications || []).map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.issuer}</td>
                <td>{c.identifier}</td>
                <td>{c.valid_from || "-"}</td>
                <td>{c.valid_to || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <form onSubmit={handleAddCertification}>
          <label>
            Name
            <input
              value={certName}
              onChange={(e) => setCertName(e.target.value)}
              required
            />
          </label>
          <label>
            Issuer
            <input
              value={certIssuer}
              onChange={(e) => setCertIssuer(e.target.value)}
              required
            />
          </label>
          <label>
            Identifier
            <input
              value={certIdentifier}
              onChange={(e) => setCertIdentifier(e.target.value)}
              required
            />
          </label>
          <label>
            Valid from
            <input
              type="date"
              value={certValidFrom}
              onChange={(e) => setCertValidFrom(e.target.value)}
            />
          </label>
          <label>
            Valid to
            <input
              type="date"
              value={certValidTo}
              onChange={(e) => setCertValidTo(e.target.value)}
            />
          </label>
          <button type="submit">Add certification</button>
        </form>
      </div>

      <div className="section">
        <h2>Documents</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Size</th>
              <th>File</th>
            </tr>
          </thead>
          <tbody>
            {(product.documents || []).map((d) => (
              <tr key={d.id}>
                <td>{d.original_name}</td>
                <td>{d.file_type}</td>
                <td>{d.size}</td>
                <td>
                  <a href={d.file} target="_blank" rel="noreferrer">
                    Open
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <form onSubmit={handleAddDocument}>
          <label>
            File
            <input
              type="file"
              onChange={(e) => setDocFile(e.target.files[0] || null)}
              required
            />
          </label>
          <label>
            File type
            <select
              value={docFileType}
              onChange={(e) => setDocFileType(e.target.value)}
            >
              <option value="file">file</option>
              <option value="image">image</option>
            </select>
          </label>
          <button type="submit">Upload document</button>
        </form>
      </div>
    </main>
  );
}
