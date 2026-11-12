import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './components/layout/StoreLayout.jsx';
import HomePage from './pages/HomePage.jsx';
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
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="*" element={<IntegrationPreviewPage />} />
        </Route>
      </Routes>
    </>
  );
}
