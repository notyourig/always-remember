import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Shop from './pages/Shop';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Lookbook from './pages/Lookbook'; 
import ProductDetail from './pages/ProductDetail'; 
import Checkout from './pages/Checkout'; 

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem('admin_token');
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/lookbook" element={<Lookbook />} /> 
        <Route path="/product/:id" element={<ProductDetail />} /> 
        {/* Guest checkout: Walang harang na ClientRoute */}
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />

        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;