import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axiosClient.js";
import ProductTable from "../components/ProductTable.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

export default function ProductList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [toast, setToast] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/products", { params: { page: 1, limit: 15 } });
      setProducts(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Lỗi không xác định");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);

      window.history.replaceState({}, "");
    }
  }, [location.state]);


  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const confirmDelete = async () => {
    const id = confirm.id;
    setConfirm({ open: false, id: null });
    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setToast("Đã xoá sản phẩm");
    } catch (err) {
      setToast(err.response?.data?.message || "Xoá thất bại");
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>HomeChef Admin</h1>
      </header>
      <main>
        <div className="main-header">
          <h1>Sản phẩm</h1>
          <button className="add-button" onClick={() => navigate("/products/new")}>
            Thêm sản phẩm
          </button>
        </div>

        {loading && <p className="loading">Đang tải...</p>}

        {error && (
          <div className="error-message">
            <p>{error}</p>
            <button className="retry-button" onClick={fetchProducts}>Thử lại</button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="empty-state">Không có sản phẩm nào.</p>
        )}

        {!loading && !error && products.length > 0 && (
          <ProductTable
            products={products}
            onEdit={(id) => navigate(`/products/${id}/edit`)}
            onDelete={(id) => setConfirm({ open: true, id })}
          />
        )}

        {toast && <div className="toast">{toast}</div>}

        {confirm.open && (
          <ConfirmDialog
            message="Bạn có chắc muốn xoá sản phẩm này?"
            onConfirm={confirmDelete}
            onCancel={() => setConfirm({ open: false, id: null })}
          />
        )}
      </main>
    </div>
  );
}
