import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductListPage from './pages/ProductListPage.jsx';
import IntegrationPreviewPage from './pages/IntegrationPreviewPage.jsx';
import AuthPage from './pages/AuthPage.jsx';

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
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="san-pham" element={<ProductListPage />} />
          <Route path="dang-nhap" element={<AuthPage key="login" mode="login" />} />
          <Route path="dang-ky" element={<AuthPage key="register" mode="register" />} />
          <Route path="*" element={<IntegrationPreviewPage />} />
        </Route>
      </Routes>
    </>
  );
}
