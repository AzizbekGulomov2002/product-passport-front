import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/products/")
      .then((res) => setProducts(res.data))
      .catch(() => setError("Could not load products"));
  }, []);

  return (
    <main>
      <div className="row">
        <h1>Products</h1>
        <Link to="/products/new">
          <button type="button">Create product</button>
        </Link>
      </div>
      {error && <p className="error">{error}</p>}
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>SKU</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>
                <Link to={`/products/${p.id}`}>{p.name}</Link>
              </td>
              <td>{p.sku || "-"}</td>
              <td>{p.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
