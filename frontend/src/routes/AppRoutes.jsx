import { Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from '../pages/dashboard/Dashboard.jsx'
import Login from '../pages/auth/Login.jsx'
import Register from '../pages/auth/Register.jsx'
import VerifyOtp from '../pages/auth/VerifyOtp.jsx'
import NotFound from '../pages/NotFound.jsx'
import GuestRoute from './GuestRoute.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import ProductDetail from '../pages/dashboard/ProductDetail.jsx'
import Workshops from '../pages/dashboard/Workshops.jsx'
import CustomOrders from '../pages/dashboard/CustomOrders.jsx'
import Cart from '../pages/dashboard/Cart.jsx'
import SellerStudio from '../pages/dashboard/SellerStudio.jsx'
import AdminDashboard from '../pages/dashboard/AdminDashboard.jsx'

function AppRoutes() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/products/:productId" element={<ProductDetail />} />
        <Route path="/workshops" element={<Workshops />} />
        <Route path="/custom-orders" element={<CustomOrders />} />
        <Route element={<ProtectedRoute roles={['buyer', 'admin']} />}>
          <Route path="/cart" element={<Cart />} />
        </Route>
        <Route element={<ProtectedRoute roles={['seller', 'admin']} />}>
          <Route path="/seller-studio" element={<SellerStudio />} />
        </Route>
        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes
