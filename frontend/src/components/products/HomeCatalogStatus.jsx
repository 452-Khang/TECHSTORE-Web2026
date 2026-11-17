export default function HomeCatalogStatus({ status, error, retry, empty = false }) {
  if (status === 'loading') {
    return <div className="catalog-empty home-section" role="status"><p>Đang tải sản phẩm…</p></div>;
  }
  if (status === 'error') {
    return <div className="catalog-empty home-section" role="alert">
      <h2>Chưa tải được sản phẩm</h2>
      <p>{error}</p>
      <button type="button" className="primary-button" onClick={retry}>Thử lại</button>
    </div>;
  }
  if (empty) {
    return <div className="catalog-empty home-section" role="status">
      <h2>Chưa có sản phẩm</h2><p>Cửa hàng sẽ cập nhật sản phẩm trong thời gian tới.</p>
    </div>;
  }
  return null;
}
