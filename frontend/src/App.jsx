import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductDetailPage from './pages/ProductDetailPage.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import IntegrationPreviewPage from './pages/IntegrationPreviewPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AdminAccess from './components/auth/AdminAccess.jsx';
import CustomerCheckoutAccess from './components/auth/CustomerCheckoutAccess.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import AdminOrdersPage from './pages/AdminOrdersPage.jsx';
import AdminCategoriesPage from './pages/AdminCategoriesPage.jsx';
import AdminProductsPage from './pages/AdminProductsPage.jsx';
import AdminUsersPage from './pages/AdminUsersPage.jsx';
import AdminReviewsPage from './pages/AdminReviewsPage.jsx';
import AdminCouponsPage from './pages/AdminCouponsPage.jsx';
import AdminStatisticsPage from './pages/AdminStatisticsPage.jsx';
import MyOrdersPage from './pages/MyOrdersPage.jsx';
import MyOrderDetailPage from './pages/MyOrderDetailPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

function RouteScrollReset() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <>
      <RouteScrollReset />
      <Routes>
        <Route path="admin" element={<AdminAccess />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminOrdersPage />} />
            <Route path="danh-muc" element={<AdminCategoriesPage />} />
            <Route path="san-pham" element={<AdminProductsPage />} />
            <Route path="nguoi-dung" element={<AdminUsersPage />} />
            <Route path="danh-gia" element={<AdminReviewsPage />} />
            <Route path="phieu-giam-gia" element={<AdminCouponsPage />} />
            <Route path="thong-ke" element={<AdminStatisticsPage />} />
          </Route>
        </Route>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="san-pham" element={<ProductListPage />} />
          <Route path="san-pham/:slug" element={<ProductDetailPage />} />
          <Route path="gio-hang" element={<CartPage />} />
          <Route path="dat-hang" element={<CustomerCheckoutAccess><CheckoutPage /></CustomerCheckoutAccess>} />
          <Route path="ho-so" element={<ProfilePage />} />
          <Route path="dang-nhap" element={<AuthPage key="login" mode="login" />} />
          <Route path="dang-ky" element={<AuthPage key="register" mode="register" />} />
          <Route path="*" element={<IntegrationPreviewPage />} />
          <Route path="don-hang-cua-toi" element={<MyOrdersPage />} />
          <Route path="don-hang-cua-toi/:id" element={<MyOrderDetailPage />} />
          <Route path="thong-tin-ca-nhan" element={<ProfilePage />} />
        </Route>
      </Routes>
    </>
  );
}
