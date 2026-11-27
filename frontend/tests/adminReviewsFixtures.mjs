export function createAdminReviewFixtures(sourceProducts) {
  const products = [...sourceProducts, ...Array.from({ length: 18 }, (_, i) => ({ id: 200 + i, name: `Z Sản phẩm ${i + 1}`, slug: `product-${200 + i}` }))]
    .map(product => ({ ...product, slug: product.slug || String(product.id), isVisible: product.id !== 102 }));
  const reviews = Array.from({ length: 23 }, (_, i) => {
    const product = products.find(p => p.id === (i < 15 ? 101 : i < 20 ? 102 : 107));
    return { id: i + 1, productId: product.id, productName: product.name, productSlug: product.slug,
      userId: i + 10, userName: `Khách hàng ${i + 1}`, orderId: 100 + i, orderCode: `TEST-${100 + i}`,
      rating: i % 5 + 1, comment: i === 0 ? 'Nhận xét đầy đủ để xem chi tiết. '.repeat(25) : `Nhận xét sản phẩm số ${i + 1}.`,
      isVisible: i % 4 !== 0, isDeleted: false, createdAt: new Date(Date.UTC(2026, 10, 24, 12, 0, -i)).toISOString(), updatedAt: '2026-11-24T12:00:00Z' };
  });
  const state = { fail: false, failMutation: false, mutations: [] };
  const productDto = product => {
    const items = reviews.filter(r => !r.isDeleted && r.productId === product.id);
    return { ...product, reviewCount: items.length, averageRating: items.length ? items.reduce((sum, r) => sum + r.rating, 0) / items.length : null };
  };
  const paginate = (items, query) => {
    const pageSize = Number(query.get('pageSize') || 10);
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const page = Math.min(Number(query.get('page') || 1), totalPages);
    return { items: items.slice((page - 1) * pageSize, page * pageSize), totalCount: items.length, page, pageSize, totalPages };
  };
  async function handle(request, response, url) {
    response.setHeader('Content-Type', 'application/json');
    const auth = request.headers.authorization;
    if (auth !== 'Bearer admin-test-token') { response.writeHead(auth ? 403 : 401).end(JSON.stringify({ message: 'Không có quyền quản trị.' })); return; }
    if (state.fail) { response.writeHead(500).end(JSON.stringify({ message: 'Chưa thể tải đánh giá.' })); return; }
    if (url.pathname === '/api/admin/reviews/products') {
      const items = products.filter(p => p.name.toLowerCase().includes((url.searchParams.get('keyword') || '').toLowerCase())).sort((a, b) => a.name.localeCompare(b.name)).map(productDto);
      response.end(JSON.stringify(paginate(items, url.searchParams))); return;
    }
    if (url.pathname === '/api/admin/reviews') {
      const q = url.searchParams;
      const items = reviews.filter(r => !r.isDeleted && (!q.has('productId') || r.productId === Number(q.get('productId')))
        && (!q.has('rating') || r.rating === Number(q.get('rating'))) && (!q.has('isVisible') || String(r.isVisible) === q.get('isVisible'))
        && [r.comment, r.userName, r.productName].join(' ').toLowerCase().includes((q.get('keyword') || '').toLowerCase()));
      response.end(JSON.stringify({ ...paginate(items, q), visibleCount: items.filter(r => r.isVisible).length, hiddenCount: items.filter(r => !r.isVisible).length,
        averageRating: items.length ? items.reduce((sum, r) => sum + r.rating, 0) / items.length : null,
        selectedProduct: q.has('productId') ? productDto(products.find(p => p.id === Number(q.get('productId')))) : null })); return;
    }
    const id = Number(url.pathname.split('/')[4]);
    const review = reviews.find(r => r.id === id && !r.isDeleted);
    let body = ''; for await (const chunk of request) body += chunk;
    state.mutations.push({ method: request.method, id, body });
    if (state.failMutation) { response.writeHead(500).end(JSON.stringify({ message: 'Chưa thể lưu đánh giá.' })); return; }
    if (!review) { response.writeHead(404).end(JSON.stringify({ message: 'Không tìm thấy đánh giá.' })); return; }
    if (request.method === 'DELETE') { review.isDeleted = true; review.isVisible = false; response.writeHead(204).end(); }
    else { review.isVisible = JSON.parse(body).isVisible; response.end(JSON.stringify(review)); }
  }
  return { handle, state, reviews };
}
