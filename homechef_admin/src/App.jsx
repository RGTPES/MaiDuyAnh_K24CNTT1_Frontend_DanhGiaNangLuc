import { Routes, Route, Navigate } from "react-router-dom";
import ProductList from "./pages/ProductList.jsx";
import ProductForm from "./components/ProductForm.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/products" replace />} />
      <Route path="/products" element={<ProductList />} />
      <Route path="/products/new" element={<ProductForm isEdit={false} />} />
      <Route path="/products/:id/edit" element={<ProductForm isEdit={true} />} />
    </Routes>
  );
}
