import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axiosClient.js";
import { categoryNames } from "../data/sample.js";

export default function ProductForm({ isEdit }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: "",
    price: "",
    stock: "",
    status: "active",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Lấy danh mục cho ô select
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch {
        setCategories(
          Object.entries(categoryNames).map(([catId, name]) => ({ id: catId, name }))
        );
      }
    };
    fetchCategories();
  }, []);

  // Nếu là sửa, tải thông tin sản phẩm
  useEffect(() => {
    if (isEdit && id) {
      const loadProduct = async () => {
        try {
          const res = await api.get(`/products/${id}`);
          const p = res.data;
          setForm({
            name: p.name || "",
            sku: p.sku || "",
            category: p.category || "",
            price: p.price?.toString() || "",
            stock: p.stock?.toString() || "",
            status: p.status || "active",
          });
        } catch (err) {
          if (err.response?.status === 404) {
            setNotFound(true);
            setApiError("Không tìm thấy sản phẩm");
          } else {
            setApiError(err.response?.data?.message || "Không tải được sản phẩm");
          }
        }
      };
      loadProduct();
    }
  }, [isEdit, id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const newErrors = {};
    const nameTrim = form.name.trim();
    if (!nameTrim) newErrors.name = "Tên sản phẩm là bắt buộc";
    else if (nameTrim.length < 3 || nameTrim.length > 100)
      newErrors.name = "Tên phải từ 3 tới 100 ký tự";

    if (!form.sku) newErrors.sku = "SKU là bắt buộc";
    else if (!/^[A-Z]{3}\d{5}$/.test(form.sku))
      newErrors.sku = "SKU phải có dạng ABC12345 (3 chữ in hoa + 5 số)";

    if (!form.category) newErrors.category = "Vui lòng chọn danh mục";

    const priceNum = Number(form.price);
    if (form.price === "") newErrors.price = "Giá là bắt buộc";
    else if (Number.isNaN(priceNum) || priceNum <= 0)
      newErrors.price = "Giá phải là số lớn hơn 0";

    const stockNum = Number(form.stock);
    if (form.stock === "") newErrors.stock = "Tồn kho là bắt buộc";
    else if (!Number.isInteger(stockNum) || stockNum < 0)
      newErrors.stock = "Tồn kho phải là số nguyên không âm";

    if (!["active", "inactive"].includes(form.status))
      newErrors.status = "Trạng thái không hợp lệ";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    if (!validate()) return;
    setLoading(true);
    setApiError(null);
    try {
      const payload = {
        name: form.name.trim(),
        sku: form.sku,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        status: form.status,
      };
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        navigate("/products", { state: { toast: "Đã cập nhật sản phẩm" } });
      } else {
        await api.post("/products", payload);
        navigate("/products", { state: { toast: "Đã thêm sản phẩm" } });
      }
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      if (err.response?.status === 409) {
        setErrors((prev) => ({ ...prev, sku: serverMsg || "SKU đã tồn tại" }));
      } else if (err.response?.status === 404) {
        setApiError("Không tìm thấy sản phẩm");
      } else {
        setApiError(serverMsg || "Lỗi khi lưu sản phẩm");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>HomeChef Admin</h1>
      </header>
      <main>
        <div className="main-header">
          <h1>{isEdit ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm"}</h1>
        </div>
        {apiError && (
          <div className="error-message" data-testid="error-message">
            {apiError}
          </div>
        )}
        {notFound ? (
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/products")}
          >
            Quay lại danh sách
          </button>
        ) : (
          <form
            className="product-form"
            data-testid="product-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="form-group">
              <label htmlFor="name">Tên</label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
              />
              {errors.name && (
                <div
                  className="field-error"
                  id="field-error-name"
                  data-testid="field-error-name"
                >
                  {errors.name}
                </div>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="sku">SKU</label>
              <input
                id="sku"
                name="sku"
                type="text"
                value={form.sku}
                onChange={handleChange}
              />
              {errors.sku && (
                <div
                  className="field-error"
                  id="field-error-sku"
                  data-testid="field-error-sku"
                >
                  {errors.sku}
                </div>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="category">Danh mục</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">--- Chọn danh mục ---</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.category && (
                <div
                  className="field-error"
                  id="field-error-category"
                  data-testid="field-error-category"
                >
                  {errors.category}
                </div>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="price">Giá</label>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                value={form.price}
                onChange={handleChange}
              />
              {errors.price && (
                <div
                  className="field-error"
                  id="field-error-price"
                  data-testid="field-error-price"
                >
                  {errors.price}
                </div>
              )}
            </div>
            <div className="form-group">
              <label htmlFor="stock">Tồn kho</label>
              <input
                id="stock"
                name="stock"
                type="number"
                step="1"
                value={form.stock}
                onChange={handleChange}
              />
              {errors.stock && (
                <div
                  className="field-error"
                  id="field-error-stock"
                  data-testid="field-error-stock"
                >
                  {errors.stock}
                </div>
              )}
            </div>
            <div className="form-group">
              <label>Trạng thái</label>
              <div className="status-options">
                <label>
                  <input
                    type="radio"
                    name="status"
                    value="active"
                    checked={form.status === "active"}
                    onChange={handleChange}
                  />
                  Đang bày bán
                </label>
                <label>
                  <input
                    type="radio"
                    name="status"
                    value="inactive"
                    checked={form.status === "inactive"}
                    onChange={handleChange}
                  />
                  Tạm ngưng bán
                </label>
              </div>
              {errors.status && (
                <div
                  className="field-error"
                  id="field-error-status"
                  data-testid="field-error-status"
                >
                  {errors.status}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="submit-button"
              data-testid="submit-button"
              disabled={loading}
            >
              {loading ? "Đang lưu..." : "Lưu"}
            </button>
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/products")}
              disabled={loading}
            >
              Hủy
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
