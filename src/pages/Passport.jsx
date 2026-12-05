import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const baseURL = import.meta.env.REACT_API_BASE_URL;

export default function Passport() {
  const { publicId } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await axios.get(`${baseURL}/passport/${publicId}/`);
        if (!cancelled) {
          setProduct(res.data);
        }
        await axios.post(`${baseURL}/passport/${publicId}/scan/`, {
          user_agent: navigator.userAgent,
        });
      } catch {
        if (!cancelled) {
          setError("Passport not found");
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [publicId]);

  if (error) {
    return (
      <main>
        <h1>Digital Product Passport</h1>
        <p className="error">{error}</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main>
        <h1>Digital Product Passport</h1>
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{product.name}</h1>
      <p className="muted">Digital Product Passport</p>
      {product.sku && <p>SKU: {product.sku}</p>}
      {product.description && <p>{product.description}</p>}

      <div className="section">
        <h2>Sustainability</h2>
        <p>Recycled content: {product.recycled_content ?? "-"}%</p>
        <p>Recyclability: {product.recyclability || "-"}</p>
        <p>Energy info: {product.energy_info || "-"}</p>
      </div>

      <div className="section">
        <h2>Materials</h2>
        {(product.materials || []).length === 0 ? (
          <p className="muted">No materials listed</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Quantity</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {product.materials.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>{m.quantity}</td>
                  <td>{m.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="section">
        <h2>Certifications</h2>
        {(product.certifications || []).length === 0 ? (
          <p className="muted">No certifications</p>
        ) : (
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
              {product.certifications.map((c) => (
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
        )}
      </div>

      <div className="section">
        <h2>Documents</h2>
        {(product.documents || []).length === 0 ? (
          <p className="muted">No documents</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                <th>File</th>
              </tr>
            </thead>
            <tbody>
              {product.documents.map((d) => (
                <tr key={d.id}>
                  <td>{d.original_name}</td>
                  <td>{d.file_type}</td>
                  <td>
                    <a href={d.file} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
