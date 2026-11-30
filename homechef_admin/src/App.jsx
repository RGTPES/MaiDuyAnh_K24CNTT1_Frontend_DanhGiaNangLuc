// Page layout and routing for HomeChef Admin
import { Routes, Route } from "react-router-dom";
import ProductList from "./pages/ProductList.jsx";
import ProductForm from "./components/ProductForm.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ProductList />} />
      <Route path="/products/new" element={<ProductForm isEdit={false} />} />
      <Route path="/products/:id/edit" element={<ProductForm isEdit={true} />} />
    </Routes>
  );
}
