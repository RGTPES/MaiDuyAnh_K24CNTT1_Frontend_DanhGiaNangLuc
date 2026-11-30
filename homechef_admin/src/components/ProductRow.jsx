import React from "react";
import { categoryNames } from "../data/sample.js";

export default function ProductRow({ product, onEdit, onDelete }) {
  const { name, sku, category, price, stock, status } = product;
  const catLabel = categoryNames[category] || category;

  return (
    <tr className="product-row" data-id={product.id}>
      <td data-label="Tên">{name}</td>
      <td data-label="SKU">{sku}</td>
      <td data-label="Danh mục">{catLabel}</td>
      <td data-label="Giá">{price.toLocaleString("vi-VN")} ₫</td>
      <td data-label="Tồn kho">
        {stock === 0 ? <span className="stock-out">Cháy hàng</span> : stock}
      </td>
      <td data-label="Trạng thái">
        <span className={status === "active" ? "status-active" : "status-inactive"}>
          {status === "active" ? "Đang bày bán" : "Tạm ngưng bán"}
        </span>
      </td>
      <td data-label="Thao tác">
        <button className="edit-button" onClick={() => onEdit(product.id)}>Sửa</button>
        <button className="delete-button" onClick={() => onDelete(product.id)}>Xoá</button>
      </td>
    </tr>
  );
}
