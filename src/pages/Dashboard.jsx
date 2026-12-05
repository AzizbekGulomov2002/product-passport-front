import { useEffect, useState } from "react";
import api from "../api";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/analytics/")
      .then((res) => setData(res.data))
      .catch(() => setError("Could not load analytics"));
  }, []);

  if (error) {
    return (
      <main>
        <h1>Dashboard</h1>
        <p className="error">{error}</p>
      </main>
    );
  }

  if (!data) {
    return (
      <main>
        <h1>Dashboard</h1>
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main>
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="stat">
          Total products
          <strong>{data.total_products}</strong>
        </div>
        <div className="stat">
          Published
          <strong>{data.published_count}</strong>
        </div>
        <div className="stat">
          Unpublished
          <strong>{data.unpublished_count}</strong>
        </div>
        <div className="stat">
          Total scans
          <strong>{data.total_scans}</strong>
        </div>
      </div>
    </main>
  );
}
