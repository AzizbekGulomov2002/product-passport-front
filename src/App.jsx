import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import api from "./api";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Onboard from "./pages/Onboard";
import Passport from "./pages/Passport";
import ProductDetail from "./pages/ProductDetail";
import ProductForm from "./pages/ProductForm";
import Products from "./pages/Products";
import Users from "./pages/Users";

function PrivateRoute({ user, children, adminOnly }) {
  const token = localStorage.getItem("access");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  if (!user) {
    return <p>Loading...</p>;
  }
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  function loadUser() {
    const token = localStorage.getItem("access");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get("/auth/me/")
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem("access");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadUser();
  }, []);

  function handleLogout() {
    localStorage.removeItem("access");
    setUser(null);
    navigate("/login");
  }

  function handleAuth(access) {
    localStorage.setItem("access", access);
    api
      .get("/auth/me/")
      .then((res) => {
        setUser(res.data);
        navigate("/dashboard");
      })
      .catch(() => {
        localStorage.removeItem("access");
        setUser(null);
      });
  }

  if (loading) {
    return <main>Loading...</main>;
  }

  return (
    <>
      {user && (
        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/products">Products</Link>
          {user.role === "admin" && <Link to="/users">Users</Link>}
          <span className="spacer" />
          <span className="muted">
            {user.email} ({user.role})
          </span>
          <button type="button" className="secondary" onClick={handleLogout}>
            Logout
          </button>
        </nav>
      )}

      <Routes>
        <Route path="/onboard" element={<Onboard onAuth={handleAuth} />} />
        <Route path="/login" element={<Login onAuth={handleAuth} />} />
        <Route path="/passport/:publicId" element={<Passport />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute user={user}>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/users"
          element={
            <PrivateRoute user={user} adminOnly>
              <Users />
            </PrivateRoute>
          }
        />
        <Route
          path="/products"
          element={
            <PrivateRoute user={user}>
              <Products />
            </PrivateRoute>
          }
        />
        <Route
          path="/products/new"
          element={
            <PrivateRoute user={user}>
              <ProductForm />
            </PrivateRoute>
          }
        />
        <Route
          path="/products/:id"
          element={
            <PrivateRoute user={user}>
              <ProductDetail user={user} />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
