import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

import { PublicLayout } from './layouts/PublicLayout';
import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { LandingPage } from './pages/public/LandingPage';
import { PublicServicesPage } from './pages/public/PublicServicesPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

import { CustomerHomePage } from './pages/customer/CustomerHomePage';
import { CreateOrderPage } from './pages/customer/CreateOrderPage';
import { CustomerOrdersPage } from './pages/customer/CustomerOrdersPage';
import { CustomerOrderDetailPage } from './pages/customer/CustomerOrderDetailPage';
import { CustomerHistoryPage } from './pages/customer/CustomerHistoryPage';
import { OrderReceiptPage } from './pages/customer/OrderReceiptPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminOrderDetailPage } from './pages/admin/AdminOrderDetailPage';
import { AdminWalkinOrderPage } from './pages/admin/AdminWalkinOrderPage';
import { AdminRekapPage } from './pages/admin/AdminRekapPage';
import { AdminServicesPage } from './pages/admin/AdminServicesPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/layanan" element={<PublicServicesPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Customer Routes (PELANGGAN) */}
          <Route
            path="/app"
            element={
              <ProtectedRoute allowedRole="PELANGGAN">
                <CustomerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CustomerHomePage />} />
            <Route path="layanan" element={<PublicServicesPage isCustomerPortal />} />
            <Route path="order/baru" element={<CreateOrderPage />} />
            <Route path="pesanan" element={<CustomerOrdersPage />} />
            <Route path="pesanan/:id" element={<CustomerOrderDetailPage />} />
            <Route path="riwayat" element={<CustomerHistoryPage />} />
            <Route path="riwayat/:id/nota" element={<OrderReceiptPage />} />
            <Route path="profil" element={<CustomerProfilePage />} />
          </Route>

          {/* Employee Admin Routes (KARYAWAN) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="KARYAWAN">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="order" element={<AdminOrdersPage />} />
            <Route path="order/baru" element={<AdminWalkinOrderPage />} />
            <Route path="order/:id" element={<AdminOrderDetailPage />} />
            <Route path="rekap" element={<AdminRekapPage />} />
            <Route path="layanan" element={<AdminServicesPage />} />
            <Route path="pelanggan" element={<AdminCustomersPage />} />
            <Route path="lainnya" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
