import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import IntegrationPreviewPage from './pages/IntegrationPreviewPage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import AdminAccess from './components/auth/AdminAccess.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import AdminOrdersPage from './pages/AdminOrdersPage.jsx';
import AdminCategoriesPage from './pages/AdminCategoriesPage.jsx';
import LayoutExamplePage from './pages/LayoutExamplePage.jsx';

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
          </Route>
        </Route>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="san-pham" element={<ProductListPage />} />
          <Route path="mau-layout" element={<LayoutExamplePage />} />
          <Route path="dang-nhap" element={<AuthPage key="login" mode="login" />} />
          <Route path="dang-ky" element={<AuthPage key="register" mode="register" />} />
          <Route path="*" element={<IntegrationPreviewPage />} />
        </Route>
      </Routes>
    </>
  );
}
