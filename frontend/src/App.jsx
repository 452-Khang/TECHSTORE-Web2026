import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout.jsx';
import LayoutSamplePage from './pages/LayoutSamplePage.jsx';
import IntegrationPreviewPage from './pages/IntegrationPreviewPage.jsx';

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
        {/* 2 là số lượng minh họa theo PDF, không phải dữ liệu giỏ hàng thật. */}
        <Route element={<StoreLayout cartCount={2} />}>
          <Route index element={<LayoutSamplePage />} />
          <Route path="*" element={<IntegrationPreviewPage />} />
        </Route>
      </Routes>
    </>
  );
}
