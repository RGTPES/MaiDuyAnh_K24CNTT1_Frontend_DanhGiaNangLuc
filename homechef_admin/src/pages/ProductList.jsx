import React, { useEffect, useState } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import { categoryNames } from "../data/sample.js";
import useProductSearch from "../hooks/useProductSearch.js";
import ProductTable from "../components/ProductTable.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

const LIMIT = 15;

export default function ProductList() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQ = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlStatus = searchParams.get("status") || "";
  const rawPage = Number(searchParams.get("page") || "1");
  const urlPage = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const [searchText, setSearchText] = useState(urlQ);
  const [categories, setCategories] = useState([]);
  const [confirm, setConfirm] = useState({ open: false, id: null });
  const [toast, setToast] = useState("");

  const {
    data: products,
    total,
    loading,
    error,
    refetch,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page: urlPage,
    limit: LIMIT,
  });

  // Lấy danh sách danh mục từ API cho ô category-filter
  useEffect(() => {
    let active = true;
    api
      .get("/categories")
      .then((res) => {
        if (active) setCategories(res.data || []);
      })
      .catch(() => {
        if (active) {
          setCategories(
            Object.entries(categoryNames).map(([id, name]) => ({ id, name }))
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Đồng bộ ô tìm kiếm khi URL đổi (Back/Forward hoặc mở thẳng URL)
  useEffect(() => {
    setSearchText(urlQ);
  }, [urlQ]);

  // Debounce 450ms khi người dùng gõ từ khoá
  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === urlQ) return;

    const timer = setTimeout(() => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (trimmed) {
          next.set("q", trimmed);
        } else {
          next.delete("q");
        }
        next.set("page", "1");
        return next;
      });
    }, 450);

    return () => clearTimeout(timer);
  }, [searchText, urlQ, setSearchParams]);

  // Nhận toast từ navigation state (sau khi thêm/sửa)
  useEffect(() => {
    if (location.state?.toast) {
      setToast(location.state.toast);
      window.history.replaceState({}, "");
    }
  }, [location.state]);

  // Tự xoá toast sau 3 giây
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set("category", val);
      } else {
        next.delete("category");
      }
      next.set("page", "1");
      return next;
    });
  };

  const handleStatusChange = (e) => {
    const val = e.target.value;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (val) {
        next.set("status", val);
      } else {
        next.delete("status");
      }
      next.set("page", "1");
      return next;
    });
  };

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  const goToPage = (nextPage) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("page", String(clamped));
      return next;
    });
  };

  const confirmDelete = async () => {
    const id = confirm.id;
    setConfirm({ open: false, id: null });
    try {
      await api.delete(`/products/${id}`);
      setToast("Đã xoá sản phẩm");
      refetch();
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
          <button
            className="add-button"
            data-testid="add-button"
            onClick={() => navigate("/products/new")}
          >
            Thêm sản phẩm
          </button>
        </div>

        <div className="filter-bar">
          <input
            type="text"
            className="search-input"
            data-testid="search-input"
            placeholder="Tìm theo tên hoặc SKU..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <select
            className="category-filter"
            data-testid="category-filter"
            value={urlCategory}
            onChange={handleCategoryChange}
          >
            <option value="">Tất cả</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="status-filter"
            data-testid="status-filter"
            value={urlStatus}
            onChange={handleStatusChange}
          >
            <option value="">Tất cả</option>
            <option value="active">Đang bày bán</option>
            <option value="inactive">Tạm ngưng bán</option>
          </select>
        </div>

        {loading && (
          <p className="loading" data-testid="loading">
            Đang tải...
          </p>
        )}

        {error && (
          <div className="error-message" data-testid="error-message">
            <p>{error}</p>
            <button
              className="retry-button"
              data-testid="retry-button"
              onClick={refetch}
            >
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="empty-state" data-testid="empty-state">
            Không có sản phẩm nào.
          </p>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <ProductTable
              products={products}
              onEdit={(id) => navigate(`/products/${id}/edit`)}
              onDelete={(id) => setConfirm({ open: true, id })}
            />
            <div className="pagination">
              <button
                className="page-prev"
                data-testid="page-prev"
                disabled={urlPage <= 1}
                onClick={() => goToPage(urlPage - 1)}
              >
                Trước
              </button>
              <span className="page-current" data-testid="page-current">
                {urlPage} / {totalPages}
              </span>
              <button
                className="page-next"
                data-testid="page-next"
                disabled={urlPage >= totalPages}
                onClick={() => goToPage(urlPage + 1)}
              >
                Sau
              </button>
            </div>
          </>
        )}

        {toast && (
          <div className="toast" data-testid="toast">
            {toast}
          </div>
        )}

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
