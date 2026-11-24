// Read-only fixtures for comparing the same pages before/after a styling change.
export function visualResponse(path, { categories, products, image }) {
  const user = { id: 1, fullName: 'Nguyễn Văn An', email: 'admin@example.com', phone: '0901234567', address: '123 Nguyễn Trãi, TP. Hồ Chí Minh', role: 'admin', isActive: true };
  const order = { id: 128, customerName: user.fullName, receiverName: user.fullName, receiverPhone: user.phone,
    shippingAddress: user.address, createdAt: '2026-01-15T10:00:00Z', totalAmount: 17490000, status: 'pending', paymentMethod: 'COD',
    items: [{ productId: 101, productTitle: products[0].name, quantity: 1, unitPrice: 17490000, subTotal: 17490000 }] };
  if (path === '/api/auth/profile') return { user };
  if (path === '/api/admin/categories') return categories;
  if (path === '/api/admin/products') return {
    items: products.map((product) => ({ ...product, slug: String(product.id), stockQuantity: 8, isVisible: true, categoryName: categories.find((category) => category.id === product.categoryId).name, imagePath: image })),
    totalCount: products.length, page: 1, pageSize: 10, totalPages: 1,
  };
  if (path === '/api/admin/users') return { items: [user, { ...user, id: 2, role: 'customer', fullName: 'Trần Thị Bình', email: 'binh@example.com', isActive: false }], totalCount: 2, page: 1, pageSize: 10 };
  if (path === '/api/admin/orders') return { success: true, data: { items: [order, { ...order, id: 127, status: 'shipping' }, { ...order, id: 126, status: 'completed' }], totalCount: 3, page: 1, pageSize: 10 } };
  if (path === '/api/admin/orders/summary') return { success: true, data: { totalOrders: 3, pendingOrders: 1, shippingOrders: 1, revenue: 17490000 } };
  if (path === '/api/my-orders') return { success: true, data: [order, { ...order, id: 127, status: 'completed' }] };
  if (path === '/api/my-orders/128') return { success: true, data: order };
}
