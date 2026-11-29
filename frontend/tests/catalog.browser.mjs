// Kiểm tra các trang hiện có trên bản build với API giả lập và Chrome headless.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { access, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { visualResponse } from './visualFixtures.mjs';
import { createAdminReviewFixtures } from './adminReviewsFixtures.mjs';
import { createCheckoutFixtures } from './checkoutFixtures.mjs';
import { createAdminCouponsFixtures } from './adminCouponsFixtures.mjs';
import { createAdminStatisticsFixtures } from './adminStatisticsFixtures.mjs';
import { createPaymentFixtures } from './paymentFixtures.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const visualOnly = process.argv.includes('--visual-only');
const detailOnly = process.argv.includes('--detail-only');
const adminReviewsOnly = process.argv.includes('--admin-reviews-only');
const orderAccessOnly = process.argv.includes('--order-access-only');
const checkoutOnly = process.argv.includes('--checkout-only');
const adminCouponsOnly = process.argv.includes('--admin-coupons-only');
const statisticsOnly = process.argv.includes('--statistics-only');
const paymentsOnly = process.argv.includes('--payments-only');
const catalogOnly = visualOnly || detailOnly || adminReviewsOnly || orderAccessOnly || checkoutOnly || adminCouponsOnly || statisticsOnly || paymentsOnly || process.argv.includes('--catalog-only');
const menuOnly = visualOnly || detailOnly || adminReviewsOnly || orderAccessOnly || checkoutOnly || adminCouponsOnly || statisticsOnly || paymentsOnly || process.argv.includes('--menu-only');
const distRoot = resolve(root, visualOnly && process.env.VISUAL_DIST_DIR ? process.env.VISUAL_DIST_DIR : 'dist');
assert.ok(distRoot.startsWith(root + sep), 'Build under test must stay inside frontend');
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const requests = [];
const authRequests = [];
let momoOrderStatus = 'pending';
let momoRefreshRequests = 0;
let adminOrderStatus = 'pending';
let failCategories = false;
let failProducts = false;
let failProductDetails = false;
let delayProductDetails = false;
let extendedProductDetail = false;
let productReviewFixtures = null;
const reviewMutationState = { ownedIds: [], fail: false, delay: false, requests: [] };
let failBrands = false;
let useNavigationProducts = false;
let failLogout = false;
let expiredLogout = false;
const cartItems = new Map();
const categories = [
  { id: 7, name: 'Tai nghe', slug: 'tai-nghe' }, { id: 42, name: 'Laptop', slug: 'laptop' },
  { id: 11, name: 'Điện thoại', slug: 'dien-thoai' }, { id: 20, name: 'Phụ kiện', slug: 'phu-kien' },
  { id: 30, name: 'Lưu trữ', slug: 'o-cung' },
];
const fixtureImage = async (name) => 'data:image/svg+xml;base64,' + (await readFile(join(root, 'tests/fixtures/products', name + '.svg'))).toString('base64');
const fixtureImages = Object.fromEntries(await Promise.all(['laptop', 'headphones', 'mouse', 'storage', 'phone'].map(async (name) => [name, await fixtureImage(name)])));
const navigationProducts = [
  { id: 101, name: 'Laptop ASUS Vivobook 15', brand: 'ASUS', price: 17490000, categoryId: 42 },
  { id: 102, name: 'Laptop ASUS TUF Gaming', brand: 'ASUS', price: 24990000, categoryId: 42 },
  { id: 103, name: 'Laptop Lenovo IdeaPad Slim 3', brand: 'Lenovo', price: 15990000, categoryId: 42 },
  { id: 104, name: 'Chuột Logitech MX Master 3S', brand: 'Logitech', price: 1690000, categoryId: 20 },
  { id: 105, name: 'Chuột Razer DeathAdder', brand: 'Razer', price: 1490000, categoryId: 20 },
  { id: 106, name: 'SSD Samsung 990 EVO 1TB', brand: 'Samsung', price: 2090000, categoryId: 30 },
  { id: 107, name: 'Tai nghe Sony WH-CH720N', brand: 'Sony', price: 2490000, categoryId: 7 },
  { id: 108, name: 'Samsung Galaxy A55', brand: 'Samsung', price: 8990000, categoryId: 11 },
].map((product) => ({ ...product, imageUrl: fixtureImages[({ 42: 'laptop', 7: 'headphones', 20: 'mouse', 30: 'storage', 11: 'phone' })[product.categoryId]] }));
const products = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, slug: `tai-nghe-${i + 1}`, name: `Tai nghe ${i + 1}`, brand: i % 2 ? 'JBL' : 'Sony', price: (i + 1) * 100000, categoryId: 7, imageUrl: '/missing-image.png' }));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const adminReviewFixtures = createAdminReviewFixtures(navigationProducts);
const checkoutFixtures = createCheckoutFixtures(cartItems);
const adminCouponsFixtures = createAdminCouponsFixtures();
const statisticsFixtures = createAdminStatisticsFixtures();
const paymentFixtures = createPaymentFixtures(cartItems);
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    requests.push(url);
    if (checkoutOnly && await checkoutFixtures.handle(request, response, url)) return;
    if (adminCouponsOnly && await adminCouponsFixtures.handle(request, response, url)) return;
    if (statisticsOnly && await statisticsFixtures.handle(request, response, url)) return;
    if (paymentsOnly && await paymentFixtures.handle(request, response, url)) return;
    if (adminReviewsOnly && url.pathname.startsWith('/api/admin/reviews')) {
      await adminReviewFixtures.handle(request, response, url); return;
    }
    response.setHeader('Content-Type', 'application/json');
    if (orderAccessOnly && ['/api/admin/orders', '/api/admin/orders/128/status', '/api/admin/orders/summary'].includes(url.pathname)) {
      if (url.pathname === '/api/admin/orders/summary') {
        response.end(JSON.stringify(visualResponse(url.pathname, { products: navigationProducts })));
        return;
      }
      const list = visualResponse('/api/admin/orders', { products: navigationProducts });
      const order = list.data.items[0];
      if (url.pathname === '/api/admin/orders/128/status' && request.method === 'PUT') {
        let body = '';
        for await (const chunk of request) body += chunk;
        adminOrderStatus = JSON.parse(body).status;
        response.end(JSON.stringify({ success: true, data: { ...order, status: adminOrderStatus } }));
        return;
      }
      order.status = adminOrderStatus;
      response.end(JSON.stringify(list));
      return;
    }
    if (url.pathname === '/api/payments/methods') {
      const onlinePaymentsEnabled = orderAccessOnly || checkoutOnly;
      response.end(JSON.stringify({ vnpay: onlinePaymentsEnabled, minimumVnpayAmount: 5000,
        momo: onlinePaymentsEnabled, minimumMomoAmount: 1000, maximumMomoAmount: 50000000 }));
      return;
    }
    if (orderAccessOnly && ['/api/my-orders', '/api/my-orders/15', '/api/my-orders/16'].includes(url.pathname)) {
      const items = navigationProducts.slice(0, 2).map((product) => ({ productId: product.id,
        orderItemId: product.id + 100, productTitle: product.name, productSlug: String(product.id),
        quantity: 1, subTotal: product.price }));
      const order = { id: 15, status: 'pending', paymentMethod: 'MOMO', paymentStatus: momoOrderStatus,
        totalAmount: 150000, createdAt: '2026-11-26T00:00:00Z', items: items.slice(0, 1) };
      const completed = { ...order, id: 16, status: 'completed', paymentMethod: 'COD', paymentStatus: 'paid', items };
      const data = url.pathname === '/api/my-orders' ? [order, completed]
        : url.pathname.endsWith('/16') ? completed : order;
      response.end(JSON.stringify({ success: true, data }));
      return;
    }
    if (orderAccessOnly && url.pathname === '/api/payments/momo/status' && request.method === 'POST') {
      if (++momoRefreshRequests > 1) momoOrderStatus = 'failed';
      response.end(JSON.stringify({ refreshed: true }));
      return;
    }
    if (orderAccessOnly && url.pathname === '/api/coupons/check' && request.method === 'POST') {
      let body = '';
      for await (const chunk of request) body += chunk;
      const { code, subtotal } = JSON.parse(body);
      if (code !== 'TECH10') {
        response.writeHead(400).end(JSON.stringify({ message: 'Mã giảm giá không hợp lệ.' }));
        return;
      }
      const discountAmount = Math.min(500000, Math.floor(subtotal * 0.1));
      response.end(JSON.stringify({ code, discountAmount, totalAmount: subtotal - discountAmount }));
      return;
    }
    if (visualOnly) {
      const fixture = visualResponse(url.pathname, { categories, products: navigationProducts, image: fixtureImages.laptop });
      if (fixture !== undefined) { response.end(JSON.stringify(fixture)); return; }
    }
    if (url.pathname.startsWith('/api/auth/')) {
      let body = '';
      for await (const chunk of request) body += chunk;
      const payload = body ? JSON.parse(body) : {};
      authRequests.push({ action: url.pathname, payload, authorization: request.headers.authorization });
      if (url.pathname === '/api/auth/register') {
        if (payload.email === 'duplicate@example.com') {
          response.writeHead(400).end(JSON.stringify({ message: 'Thông tin chưa hợp lệ.', errors: { Email: ['Email này đã được sử dụng.'] } }));
        } else if (payload.email === 'duplicate-message@example.com') {
          response.writeHead(400).end(JSON.stringify({ success: false, message: 'Email này đã được sử dụng.' }));
        } else response.writeHead(201).end(JSON.stringify({ success: true }));
      } else if (url.pathname === '/api/auth/login') {
        if (payload.email === 'locked@example.com') {
          response.writeHead(401).end(JSON.stringify({ message: 'Tài khoản đã bị khóa.' }));
          return;
        }
        if (payload.password !== '123456') {
          response.writeHead(401).end(JSON.stringify({ message: 'Email hoặc mật khẩu không đúng.' }));
          return;
        }
        if (payload.email === 'bad-payload@example.com') {
          response.end(JSON.stringify({ token: 'incomplete-response', user: {} }));
          return;
        }
        const isAdmin = payload.email === 'admin@example.com';
        response.end(JSON.stringify({ token: isAdmin ? 'admin-test-token' : 'customer-test-token',
          user: { fullName: isAdmin ? 'Quản trị viên' : 'Nguyễn Văn A', email: payload.email, role: isAdmin ? 'admin' : 'customer' },
          redirectUrl: isAdmin ? '/admin' : '/' }));
      } else if (failLogout) {
        response.writeHead(500).end(JSON.stringify({ message: 'Test server error' }));
      } else if (expiredLogout) {
        response.writeHead(401).end(JSON.stringify({ message: 'Phiên đăng nhập đã kết thúc.' }));
      } else response.end(JSON.stringify({ success: true }));
      return;
    }
    if (url.pathname === '/api/admin/dashboard') {
      if (request.headers.authorization !== 'Bearer admin-test-token') {
        response.writeHead(403).end(JSON.stringify({ message: 'Không có quyền truy cập.' }));
      } else response.end(JSON.stringify({ message: 'OK', adminName: 'Quản trị viên' }));
      return;
    }
    if (url.pathname === '/api/cart' || url.pathname.startsWith('/api/cart/items')) {
      if (!['Bearer customer-test-token', 'Bearer admin-test-token'].includes(request.headers.authorization)) {
        response.writeHead(401).end(JSON.stringify({ message: 'Vui lòng đăng nhập.' }));
        return;
      }
      let body = '';
      for await (const chunk of request) body += chunk;
      const payload = body ? JSON.parse(body) : {};
      const productId = Number(payload.productId ?? url.pathname.split('/').at(-1));
      if (request.method === 'POST') {
        const product = navigationProducts.find((item) => item.id === productId);
        if (!product) { response.writeHead(400).end(JSON.stringify({ message: 'Sản phẩm không tồn tại.' })); return; }
        const previous = cartItems.get(productId);
        cartItems.set(productId, { productId, productTitle: product.name, imageUrl: product.imageUrl,
          unitPrice: product.price, stock: 100, quantity: (previous?.quantity ?? 0) + payload.quantity });
      } else if (request.method === 'PUT') {
        if (cartItems.has(productId)) cartItems.get(productId).quantity = payload.quantity;
      } else if (request.method === 'DELETE') cartItems.delete(productId);
      const items = [...cartItems.values()].map((item) => ({ ...item, subTotal: item.quantity * item.unitPrice }));
      response.end(JSON.stringify({ success: true, data: { items,
        totalQuantity: items.reduce((total, item) => total + item.quantity, 0),
        totalAmount: items.reduce((total, item) => total + item.subTotal, 0) } }));
      return;
    }
    if ((url.pathname === '/api/categories' && failCategories)
      || (['/api/products', '/api/home'].includes(url.pathname) && failProducts)) {
      response.writeHead(500).end(JSON.stringify({ message: 'Test error' }));
      return;
    }
    if (url.pathname === '/api/categories') {
      response.end(JSON.stringify(categories));
      return;
    }
    if (url.pathname === '/api/products/brands') {
      response.writeHead(failBrands ? 500 : 200).end(JSON.stringify(failBrands ? { message: 'Test brands error' } : ['Sony', 'JBL']));
      return;
    }
    if (productReviewFixtures !== null && (url.pathname === '/api/reviews/mine' || url.pathname === '/api/my-orders')) {
      if (request.headers.authorization !== 'Bearer customer-test-token') {
        response.writeHead(401).end(JSON.stringify({ message: 'Vui lòng đăng nhập.' }));
        return;
      }
      response.end(JSON.stringify(url.pathname.endsWith('/mine')
        ? productReviewFixtures.filter((review) => reviewMutationState.ownedIds.includes(review.id)).map((review) => ({ ...review, productId: 101 }))
        : { data: [{ id: 1, status: 'completed', items: [{ productId: 101, orderItemId: 100 }] }] }));
      return;
    }
    const reviewMutationMatch = url.pathname.match(/^\/api\/reviews\/(\d+)$/);
    if (productReviewFixtures !== null && reviewMutationMatch && ['PUT', 'DELETE'].includes(request.method)) {
      let body = '';
      for await (const chunk of request) body += chunk;
      const payload = body ? JSON.parse(body) : null;
      const reviewId = Number(reviewMutationMatch[1]);
      reviewMutationState.requests.push({ method: request.method, id: reviewId, payload });
      if (reviewMutationState.delay) await pause(400);
      if (request.headers.authorization !== 'Bearer customer-test-token' || !reviewMutationState.ownedIds.includes(reviewId)) {
        response.writeHead(404).end(JSON.stringify({ message: 'Không tìm thấy đánh giá của bạn.' }));
        return;
      }
      if (reviewMutationState.fail) {
        response.writeHead(500).end(JSON.stringify({ message: 'Chưa thể lưu đánh giá. Vui lòng thử lại.' }));
        return;
      }
      if (request.method === 'DELETE') {
        productReviewFixtures = productReviewFixtures.filter((review) => review.id !== reviewId);
        response.writeHead(204).end();
      } else {
        const review = productReviewFixtures.find((item) => item.id === reviewId);
        Object.assign(review, { rating: payload.rating, comment: payload.comment, updatedAt: new Date().toISOString() });
        response.end(JSON.stringify({ ...review, productId: 101 }));
      }
      return;
    }
    const reviewsMatch = url.pathname.match(/^\/api\/products\/(\d+)\/reviews$/);
    if (reviewsMatch && productReviewFixtures !== null) {
      const items = productReviewFixtures.map((review) => ({ ...review, productId: Number(reviewsMatch[1]) }));
      response.end(JSON.stringify({ items, totalCount: items.length,
        averageRating: items.length ? items.reduce((sum, review) => sum + review.rating, 0) / items.length : null,
        page: 1, pageSize: 50 }));
      return;
    }
    if (url.pathname.startsWith('/api/products/slug/')) {
      if (failProductDetails) {
        response.writeHead(500).end(JSON.stringify({ message: 'Test product detail error' }));
        return;
      }
      if (delayProductDetails) await pause(250);
      const slug = decodeURIComponent(url.pathname.slice('/api/products/slug/'.length));
      const source = (useNavigationProducts ? navigationProducts : products)
        .find((item) => String(item.slug ?? item.id) === slug);
      if (!source) {
        response.writeHead(404).end(JSON.stringify({ message: 'Không tìm thấy sản phẩm.' }));
        return;
      }
      const category = categories.find((item) => item.id === source.categoryId);
      const isFeaturedDetail = String(source.id) === '101';
      response.end(JSON.stringify({
        id: source.id,
        slug: source.slug ?? String(source.id),
        name: source.name,
        price: source.price,
        originalPrice: isFeaturedDetail ? 19990000 : null,
        stockQuantity: String(source.id) === '102' ? 0 : 8,
        imagePath: String(source.id) === '102' ? '' : source.imageUrl,
        images: isFeaturedDetail && extendedProductDetail
          ? [fixtureImages.laptop, fixtureImages.phone, fixtureImages.mouse, '/missing-gallery-image.png'] : [],
        categoryId: source.categoryId,
        categorySlug: category?.slug,
        categoryName: category?.name,
        brand: source.brand ?? 'ASUS',
        description: isFeaturedDetail
          ? '<p>Mô tả lấy từ backend với <strong>nội dung giàu định dạng</strong>.</p><script>window.__productDetailXss = true</script><img src="/extra-product-image.jpg" alt="Ảnh phụ">'
            + (extendedProductDetail ? '<p>Nội dung chi tiết về thiết kế, hiệu năng và trải nghiệm sử dụng sản phẩm.</p>'.repeat(24) : '')
          : null,
        specifications: isFeaturedDetail
          ? { 'Màn hình': '15.6 inch', RAM: '16GB', Chip: 'Intel Core Ultra' }
          : null,
      }));
      return;
    }
    if (url.pathname === '/api/home') {
      const brandNames = ['Apple', 'Samsung', 'ASUS', 'Lenovo', 'Sony', 'Logitech'];
      const source = (useNavigationProducts ? navigationProducts : products).map((product, index) => {
        const category = categories.find((item) => item.id === product.categoryId);
        return { ...product, brand: brandNames[index % brandNames.length], stockQuantity: 8,
          categorySlug: category.slug, categoryName: category.name, sold: 0, reviewCount: 0, rating: null,
          imagePath: product.imageUrl === '/missing-image.png' ? fixtureImages.headphones : product.imageUrl };
      });
      response.end(JSON.stringify({ categories: categories.map((category) => {
        const items = source.filter((product) => product.categoryId === category.id);
        return { ...category, totalCount: items.length, products: items.slice(0, 12) };
      }), discountedProducts: [], bestSellingProducts: [], newestProducts: source.slice(0, 12),
      brands: [...new Set(source.map((product) => product.brand))], maximumDiscountPercent: null }));
      return;
    }
    const q = url.searchParams;
    const keyword = (q.get('keyword') || '').toLowerCase();
    let items = (useNavigationProducts ? navigationProducts : products).filter((item) => item.name.toLowerCase().includes(keyword)
      && (!q.has('brands') || q.getAll('brands').includes(item.brand))
      && (!q.has('categoryId') || String(item.categoryId) === q.get('categoryId'))
      && (!q.has('minPrice') || item.price >= Number(q.get('minPrice')))
      && (!q.has('maxPrice') || item.price <= Number(q.get('maxPrice'))));
    if (q.get('sort') === 'price-desc') items.sort((a, b) => b.price - a.price);
    if (q.get('sort') === 'name-asc') items.sort((a, b) => a.name.localeCompare(b.name));
    const page = Number(q.get('page'));
    response.end(JSON.stringify({ items: items.slice((page - 1) * 12, page * 12), totalCount: items.length, page, pageSize: 12 }));
    return;
  }
  try {
    const pathname = decodeURIComponent(url.pathname);
    const file = pathname.startsWith('/assets/') || pathname === '/favicon.svg'
      ? resolve(distRoot, `.${pathname}`) : join(distRoot, 'index.html');
    if (!file.startsWith(distRoot + sep)) throw new Error('Path outside dist');
    response.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
    response.end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = `http://127.0.0.1:${server.address().port}`;
await mkdir(join(root, 'node_modules/.cache'), { recursive: true });
const profile = await mkdtemp(join(root, 'node_modules/.cache/tm02-chrome-'));
const chromeCandidates = [process.env.CHROME_BIN,
  process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
  process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium',
].filter(Boolean);
let chromeBinary;
for (const candidate of chromeCandidates) {
  try { await access(candidate); chromeBinary = candidate; break; } catch { /* Try the next installed browser. */ }
}
if (!chromeBinary) throw new Error('Không tìm thấy Chrome. Đặt CHROME_BIN trỏ tới trình duyệt.');
const chrome = spawn(chromeBinary, [
  '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
  '--disable-component-update', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank',
], { stdio: 'ignore' });
let launchError;
chrome.on('error', (error) => { launchError = error; });
let socket;
const runtimeErrors = [];

try {
  let port;
  for (let attempt = 0; attempt < 300; attempt++) {
    if (launchError) throw launchError;
    if (chrome.exitCode !== null) throw new Error(`Chrome exited with ${chrome.exitCode}`);
    try { port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]; break; } catch { await pause(50); }
  }
  if (!port) throw new Error('Chrome debugging port unavailable');
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  socket = new WebSocket(targets.find((target) => target.type === 'page').webSocketDebuggerUrl);
  await new Promise((done, reject) => { socket.onopen = done; socket.onerror = reject; });
  let sequence = 0;
  let gatewayRequestHandler = null;
  const pending = new Map();
  socket.onmessage = (event) => {
    const value = JSON.parse(event.data);
    if (value.method === 'Fetch.requestPaused' && gatewayRequestHandler) {
      Promise.resolve(gatewayRequestHandler(value.params)).catch(error => runtimeErrors.push({ text: error.message }));
    }
    if (value.method === 'Runtime.exceptionThrown') runtimeErrors.push(value.params.exceptionDetails);
    if (!value.id) return;
    const item = pending.get(value.id);
    pending.delete(value.id);
    if (value.error) item.reject(new Error(value.error.message));
    else item.resolve(value.result);
  };
  function call(method, params = {}) {
    const id = ++sequence;
    return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  }
  async function evaluate(expression) {
    const value = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (value.exceptionDetails) throw new Error(JSON.stringify(value.exceptionDetails));
    return value.result.value;
  }
  async function setInput(selector, value) {
    await evaluate(`(() => {
      const input = document.querySelector(${JSON.stringify(selector)});
      const prototype = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(prototype, 'value').set.call(input, ${JSON.stringify(value)});
      input.dispatchEvent(new Event('input', { bubbles: true }));
    })()`);
  }
  async function pointAt(selector, type = 'mouseMoved') {
    const point = await evaluate(`(() => { const rect = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }; })()`);
    if (type === 'tap') {
      await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, radiusX: 2, radiusY: 2 }] });
      await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await call('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
      if (type === 'click') {
        await call('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
        await call('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
      }
    }
  }
  async function pressKey(key) {
    await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key });
    await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key });
  }
  async function screenshot(name) {
    if (!process.env.SCREENSHOT_DIR) return;
    const directory = resolve(root, process.env.SCREENSHOT_DIR);
    assert.ok(directory.startsWith(root + sep), 'Screenshots must stay inside frontend');
    await mkdir(directory, { recursive: true });
    await evaluate(`document.fonts.ready.then(() => Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => {}); })))`);
    const metrics = await call('Page.getLayoutMetrics');
    const { width, height } = metrics.cssContentSize;
    const result = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } });
    await writeFile(join(directory, name + '.png'), Buffer.from(result.data, 'base64'));
  }
  async function navigatePage(path, expression) {
    await call('Page.navigate', { url: origin + path });
    await waitFor(expression);
  }
  async function waitFor(expression) {
    for (let attempt = 0; attempt < 200; attempt++) {
      if (await evaluate(`Boolean(${expression})`)) return;
      await pause(25);
    }
    throw new Error(`Timeout waiting for: ${expression}\n${await evaluate('document.body.innerText')}`);
  }
  const ready = "document.querySelector('.catalog-results')?.getAttribute('aria-busy') === 'false'";
  const navigate = async (path) => { await call('Page.navigate', { url: origin + path }); await waitFor(ready); };
  const click = async (selector) => evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  const assertNoOverflow = async () => assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  await call('Runtime.enable');
  await call('Page.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

  if (visualOnly) {
    useNavigationProducts = true;
    const { runVisualComparison } = await import('./visualComparison.mjs');
    await runVisualComparison({ root, call, evaluate, navigatePage, waitFor, click, setInput, pause, cartItems, navigationProducts, runtimeErrors });
  }

  if (detailOnly) {
    useNavigationProducts = true;
    const { runProductDetailInteractions } = await import('./productDetailInteractions.mjs');
    try {
      await runProductDetailInteractions({ call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow, screenshot,
        setExtendedDetail: (enabled) => { extendedProductDetail = enabled; } });
      const { runProductReviewInteractions } = await import('./productReviewInteractions.mjs');
      await runProductReviewInteractions({ call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow,
        setReviewFixtures: (reviews) => { productReviewFixtures = reviews; } });
      const { runReviewMutationInteractions } = await import('./reviewMutationInteractions.mjs');
      await runReviewMutationInteractions({ call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow,
        reviewMutationState, setReviewFixtures: (reviews) => { productReviewFixtures = reviews; } });
      assert.deepEqual(runtimeErrors, []);
    } finally {
      extendedProductDetail = false;
      productReviewFixtures = null;
      reviewMutationState.ownedIds = [];
      reviewMutationState.fail = false;
      reviewMutationState.delay = false;
      reviewMutationState.requests = [];
    }
  }

  if (checkoutOnly) {
    useNavigationProducts = true;
    const { runCheckoutInteractions } = await import('./checkoutInteractions.mjs');
    await runCheckoutInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, assertNoOverflow, screenshot,
      cartItems, product: navigationProducts[0], fixtures: checkoutFixtures });
    const { runCouponInteractions } = await import('./couponInteractions.mjs');
    await runCouponInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, pressKey, assertNoOverflow, screenshot,
      cartItems, product: navigationProducts[0], fixtures: checkoutFixtures });
    assert.deepEqual(runtimeErrors, []);
  }

  if (adminCouponsOnly) {
    const { runAdminCouponInteractions } = await import('./adminCouponInteractions.mjs');
    await runAdminCouponInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, pressKey, assertNoOverflow, screenshot, fixtures: adminCouponsFixtures });
    assert.deepEqual(runtimeErrors, []);
  }

  if (statisticsOnly) {
    const { runAdminStatisticsInteractions } = await import('./adminStatisticsInteractions.mjs');
    try {
      await runAdminStatisticsInteractions({ call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow, screenshot, fixtures: statisticsFixtures });
      assert.deepEqual(runtimeErrors, []);
    } finally { statisticsFixtures.release(); }
  }

  if (paymentsOnly) {
    useNavigationProducts = true;
    const { runPaymentInteractions } = await import('./paymentInteractions.mjs');
    await runPaymentInteractions({ call, evaluate, navigatePage, waitFor, click, assertNoOverflow, screenshot,
      fixtures: paymentFixtures, cartItems, product: navigationProducts[0], origin,
      setGatewayHandler: handler => { gatewayRequestHandler = handler; } });
    assert.deepEqual(runtimeErrors, []);
  }

  if (orderAccessOnly) {
    useNavigationProducts = true;
    productReviewFixtures = [];
    const { runOrderAccessInteractions } = await import('./orderAccessInteractions.mjs');
    await runOrderAccessInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, assertNoOverflow, cartItems, product: navigationProducts[0] });
    assert.deepEqual(runtimeErrors, []);
  }

  if (adminReviewsOnly) {
    useNavigationProducts = true;
    const { runAdminReviewInteractions } = await import('./adminReviewInteractions.mjs');
    await runAdminReviewInteractions({ call, evaluate, navigatePage, waitFor, click, setInput, pressKey, assertNoOverflow, fixtures: adminReviewFixtures, screenshot });
    assert.deepEqual(runtimeErrors, []);
  }

  if (!menuOnly) {
  if (!catalogOnly) {
  // The consolidated header keeps its color and remains one row on all screens.
  for (const width of [1366, 1024, 768, 360, 320]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    await navigatePage('/', "document.querySelector('.featured-category-grid')");
    await evaluate("document.querySelector('.home-hero-image').decode()");
    assert.equal(await evaluate("document.querySelectorAll('.hero-floating-badge').length"), 0);
    assert.equal(await evaluate("document.querySelectorAll('[data-marquee-track]').length"), 2);
    assert.equal(await evaluate("document.querySelector('.hero-marquee-background').getAttribute('aria-hidden')"), 'true');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.hero-marquee-background')).pointerEvents"), 'none');
    assert.equal(await evaluate("[...document.querySelectorAll('[data-marquee-layer]')].every(layer => { const opacity = Number(getComputedStyle(layer).opacity); return opacity >= .05 && opacity <= .12; })"), true);
    assert.equal(await evaluate("[...document.querySelectorAll('[data-marquee-track]')].every(track => { const groups = track.querySelectorAll('[data-marquee-group]'); return groups.length === 2 && Math.abs(groups[0].getBoundingClientRect().width - groups[1].getBoundingClientRect().width) < 1; })"), true);
    assert.equal(await evaluate("Number(getComputedStyle(document.querySelector('.home-hero-content')).zIndex) > Number(getComputedStyle(document.querySelector('.hero-marquee-background')).zIndex)"), true);
    assert.equal(await evaluate("document.querySelector('.home-hero-benefits-wrap')"), null);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.commitment-grid')).gridTemplateColumns.split(' ').length"), width >= 768 ? 2 : 1);
    assert.equal(await evaluate("(() => { const cards = [...document.querySelectorAll('.commitment-card')]; const heights = cards.map(card => card.getBoundingClientRect().height); return cards.length === 4 && Math.max(...heights) - Math.min(...heights) < 1 && cards.every(card => card.children.length === 3); })()"), true);
    assert.equal(await evaluate("document.querySelector('.home-hero-secondary')"), null);
    assert.equal(await evaluate("document.querySelector('.home-hero-eyebrow')"), null);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('#home-hero-title')).fontWeight"), '800');
    assert.equal(await evaluate("(() => { const copy = document.querySelector('.home-hero-copy').getBoundingClientRect(); const image = document.querySelector('.home-hero-visual').getBoundingClientRect(); return image.left >= copy.right; })()"), width >= 768);
    const background = await evaluate("getComputedStyle(document.querySelector('.site-header')).backgroundColor");
    assert.equal(background, 'rgb(246, 217, 79)');
    assert.equal(await evaluate("document.querySelector('.site-header').getBoundingClientRect().height < 90"), true);
    assert.equal(await evaluate("document.querySelectorAll('.category-nav').length"), 1);
    await evaluate('window.scrollTo(0, 450)');
    await waitFor("document.querySelector('.site-header').classList.contains('is-scrolled')");
    assert.equal(await evaluate("document.querySelector('.site-header').getBoundingClientRect().top"), 0);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.site-header')).backgroundColor"), background);
    assert.notEqual(await evaluate("getComputedStyle(document.querySelector('.site-header')).boxShadow"), 'none');
    if (width < 1024) {
      await pointAt('.mobile-menu-toggle', 'click');
      assert.equal(await evaluate("getComputedStyle(document.querySelector('.category-nav')).display"), 'block');
      await pressKey('Escape');
      assert.equal(await evaluate("document.querySelector('.mobile-menu-toggle').getAttribute('aria-expanded')"), 'false');
    }
    if (width < 768) {
      await click('.mobile-search-toggle');
      assert.equal(await evaluate('document.activeElement.id'), 'store-search');
      await pressKey('Escape');
    }
    await assertNoOverflow();
  }
  console.log('PASS consolidated header: sticky, unchanged background, scroll shadow, mobile menus and search focus, 320–1366 px');

  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  useNavigationProducts = true;
  await navigatePage('/', "document.querySelector('.featured-categories .category-card')");
  assert.equal(await evaluate("document.querySelector('.featured-categories .category-card').getAttribute('href')"), '/san-pham?categoryId=7');
  await click('.featured-categories .category-card');
  await waitFor("location.pathname === '/san-pham' && document.querySelector('.catalog-results')?.getAttribute('aria-busy') === 'false'");
  assert.equal(await evaluate("new URL(location.href).searchParams.get('categoryId')"), '7');
  assert.equal(await evaluate("document.querySelector('.catalog-heading h1').innerText"), 'Tai nghe');
  assert.ok(requests.some((url) => url.pathname === '/api/products' && url.searchParams.get('categoryId') === '7'));
  console.log('PASS homepage category links navigate to the filtered product catalog');

  const detailPath = '/san-pham/101';
  await call('Emulation.setDeviceMetricsOverride', { width: 1240, height: 900, deviceScaleFactor: 1, mobile: false });
  delayProductDetails = true;
  await call('Page.navigate', { url: origin + detailPath });
  await waitFor("document.querySelector('.detail-skeleton[aria-busy=\"true\"]')");
  assert.equal(await evaluate("document.querySelector('.detail-skeleton[aria-busy=\"true\"]') !== null"), true);
  delayProductDetails = false;
  await waitFor("document.querySelector('#product-detail-title')");
  assert.equal(await evaluate("document.querySelector('#product-detail-title').innerText"), 'Laptop ASUS Vivobook 15');
  assert.equal(await evaluate("document.querySelector('.detail-price strong').innerText.includes('17.490.000')"), true);
  assert.equal(await evaluate("document.querySelector('.detail-savings').innerText"), 'Tiết kiệm 13%');
  assert.equal(await evaluate("document.querySelectorAll('.detail-image-panel img').length"), 1);
  assert.equal(await evaluate("document.querySelector('.detail-product-image').getAttribute('loading')"), 'lazy');
  assert.equal(await evaluate("document.querySelector('.detail-thumbnails, .detail-reviews, .detail-related')"), null);
  assert.equal(await evaluate("document.querySelectorAll('.detail-specs tbody tr').length"), 3);
  assert.equal(await evaluate("document.querySelector('.detail-description strong').innerText"), 'nội dung giàu định dạng');
  assert.equal(await evaluate("document.querySelector('.detail-description img')"), null);
  assert.equal(await evaluate("Boolean(window.__productDetailXss)"), false);
  assert.equal(await evaluate("document.querySelector('.detail-stock').innerText.includes('8 sản phẩm')"), true);
  assert.equal(await evaluate("document.querySelector('meta[name=\"description\"]').content.includes('Mô tả lấy từ backend')"), true);
  assert.equal(await evaluate("new URL(document.querySelector('link[rel=\"canonical\"]').href).pathname"), detailPath);
  await assertNoOverflow();
  await screenshot('product-detail-clean');
  await click('.detail-add-button');
  await waitFor("location.pathname === '/dang-nhap' && document.querySelector('#auth-email')");
  await navigatePage('/san-pham/102', "document.querySelector('#product-detail-title')");
  assert.equal(await evaluate("document.querySelector('.detail-specs')"), null);
  assert.equal(await evaluate("document.querySelector('.detail-description')"), null);
  assert.equal(await evaluate("document.querySelector('.detail-image-placeholder')?.innerText"), 'Ảnh sản phẩm không khả dụng');
  assert.equal(await evaluate("document.querySelector('.detail-stock').classList.contains('is-out-of-stock')"), true);
  assert.equal(await evaluate("document.querySelector('.detail-buy-button').disabled"), true);
  await navigatePage('/san-pham/khong-co-san-pham-nay', "document.querySelector('#product-detail-empty-title')");
  assert.equal(await evaluate("document.querySelector('#product-detail-empty-title').innerText"), 'Không tìm thấy sản phẩm');
  failProductDetails = true;
  await navigatePage('/san-pham/101', "document.querySelector('.detail-state[role=alert]')");
  assert.equal(await evaluate("document.querySelector('.detail-state[role=alert]').innerText.includes('Chưa thể tải sản phẩm')"), true);
  failProductDetails = false;
  await click('.detail-state-actions button');
  await waitFor("document.querySelector('#product-detail-title')?.innerText === 'Laptop ASUS Vivobook 15'");
  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await navigatePage('/san-pham/101', "document.querySelector('#product-detail-title')");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.detail-layout')).gridTemplateColumns.split(' ').length"), 1);
  await assertNoOverflow();
  await screenshot('product-detail-mobile');
  for (const width of [320, 768, 861]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await navigatePage(detailPath, "document.querySelector('#product-detail-title')");
    assert.equal(
      await evaluate("getComputedStyle(document.querySelector('.detail-layout')).gridTemplateColumns.split(' ').length"),
      width <= 860 ? 1 : 2,
    );
    await assertNoOverflow();
  }
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  console.log('PASS product detail: backend data, one image, dynamic specs, sanitized rich text, purchase, empty/error/retry');

  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigatePage('/', "document.querySelector('.home-hero-slide.is-active')");
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 10, y: 10 });
  const firstSlide = await evaluate("document.querySelector('.home-hero-slide.is-active').getAttribute('aria-label')");
  await waitFor("[...document.querySelectorAll('[data-marquee-track]')].every(track => track.style.willChange === 'transform')");
  const readMarqueePositions = () => evaluate("[...document.querySelectorAll('[data-marquee-track]')].map(track => new DOMMatrix(getComputedStyle(track).transform).m41)");
  const beforeMarquee = await readMarqueePositions();
  await pause(250);
  const afterMarquee = await readMarqueePositions();
  assert.equal(afterMarquee.every((x, index) => x < beforeMarquee[index]), true);
  assert.equal(Math.abs(afterMarquee[0] - beforeMarquee[0]) > Math.abs(afterMarquee[1] - beforeMarquee[1]), true);
  await pause(5200);
  assert.notEqual(await evaluate("document.querySelector('.home-hero-slide.is-active').getAttribute('aria-label')"), firstSlide);
  await click('.hero-slide-pause');
  assert.equal(await evaluate("document.querySelector('.hero-slide-pause').getAttribute('aria-pressed')"), 'true');
  await waitFor("[...document.querySelectorAll('[data-marquee-track]')].every(track => track.style.willChange === 'auto')");
  // Native compositor animations commit their paused position on the next frame.
  await pause(80);
  const stoppedMarquee = await readMarqueePositions();
  const pausedSlide = await evaluate("document.querySelector('.home-hero-slide.is-active').getAttribute('aria-label')");
  await pause(5200);
  assert.equal(await evaluate("document.querySelector('.home-hero-slide.is-active').getAttribute('aria-label')"), pausedSlide);
  assert.deepEqual(await readMarqueePositions(), stoppedMarquee);
  await click('.hero-slide-dot:nth-child(3)');
  assert.equal(await evaluate("document.querySelector('.hero-slide-dot:nth-child(3)').getAttribute('aria-pressed')"), 'true');
  await click('.hero-slide-dot');
  assert.equal(await evaluate("document.querySelector('.hero-slide-dot').getAttribute('aria-pressed')"), 'true');
  console.log('PASS hero carousel: automatic advance, pause, manual selection and removed campaign pill/secondary CTA');
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await click('.hero-slide-pause');
  await waitFor("[...document.querySelectorAll('[data-marquee-track]')].every(track => new DOMMatrix(getComputedStyle(track).transform).m41 === 0)");
  await pause(200);
  assert.deepEqual(await readMarqueePositions(), [0, 0]);
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await evaluate('window.scrollTo(0, 1500)');
  await waitFor("[...document.querySelectorAll('[data-marquee-track]')].every(track => track.style.willChange === 'auto')");
  await pause(80);
  const offscreenMarquee = await readMarqueePositions();
  await pause(200);
  assert.deepEqual(await readMarqueePositions(), offscreenMarquee);
  console.log('PASS hero marquee: seamless equal-width copies, two leftward speeds, pause, reduced motion and offscreen suspension');

  for (const width of [1366, 768, 360]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    await navigatePage('/', "document.querySelector('.brand-marquee-track')");
    await evaluate("document.querySelector('.featured-brands').scrollIntoView({ block: 'center' })");
    await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 10, y: 10 });
    await evaluate("Promise.all([...document.querySelectorAll('.brand-logo')].map(image => { image.loading = 'eager'; return image.decode(); }))");
    assert.equal(await evaluate("document.querySelectorAll('.brand-marquee-group:first-child img[alt]').length"), 6);
    assert.equal(await evaluate("document.querySelector('.brand-marquee-group:nth-child(2)').getAttribute('aria-hidden')"), 'true');
    assert.equal(await evaluate("(() => { const groups = document.querySelectorAll('.brand-marquee-group'); return Math.abs(groups[0].getBoundingClientRect().width - groups[1].getBoundingClientRect().width) < 1 && groups[0].getBoundingClientRect().width >= document.querySelector('.brand-marquee-viewport').clientWidth; })()"), true);
    const initialBrandX = await evaluate("new DOMMatrix(getComputedStyle(document.querySelector('.brand-marquee-track')).transform).m41");
    await pause(180);
    assert.equal(await evaluate("new DOMMatrix(getComputedStyle(document.querySelector('.brand-marquee-track')).transform).m41") < initialBrandX, true);
    await click('.brand-marquee-control');
    await pause(80);
    const pausedBrandX = await evaluate("getComputedStyle(document.querySelector('.brand-marquee-track')).transform");
    await pause(180);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.brand-marquee-track')).transform"), pausedBrandX);
    await assertNoOverflow();
  }
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await waitFor("getComputedStyle(document.querySelector('.brand-marquee-track')).animationName === 'none'");
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.brand-marquee-group:nth-child(2)')).display"), 'none');
  assert.equal(await evaluate("[...document.querySelectorAll('.brand-marquee-group:first-child img')].every(image => { const rect = image.closest('li').getBoundingClientRect(); const viewport = document.querySelector('.brand-marquee-viewport').getBoundingClientRect(); return rect.left >= viewport.left && rect.right <= viewport.right; })"), true);
  await assertNoOverflow();
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  console.log('PASS brand marquee: six downloaded logos, seamless leftward loop, manual pause, responsive widths and static reduced-motion layout');

  }
  const initial = '/san-pham?keyword=tai+nghe&categoryId=7&minPrice=0&maxPrice=3000000&sort=price-asc&page=2';
  await navigate(initial);
  await waitFor("document.querySelector('#catalog-category')?.value === '7'");
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 12);
  assert.equal(await evaluate("document.querySelector('.product-card h3').innerText"), 'Tai nghe 13');
  assert.equal(await evaluate("document.querySelector('.product-buy')"), null);
  assert.equal(await evaluate("document.querySelectorAll('.site-footer-full .footer-grid > *').length"), 4);
  assert.equal(await evaluate("Boolean(document.querySelector('.nav-hotline'))"), false);
  await waitFor("document.querySelector('.product-card .product-placeholder')");
  await assertNoOverflow();
  await screenshot('catalog-desktop');
  console.log('PASS desktop: server page 2, 12 cards, category ID, image fallback, no overflow');
  await click('.product-card-link');
  await waitFor("document.querySelector('#product-detail-title')?.innerText === 'Tai nghe 13'");
  assert.equal(await evaluate("document.querySelector('.detail-price strong').innerText.includes('1.300.000')"), true);
  await call('Page.reload');
  await waitFor("document.querySelector('#product-detail-title')?.innerText === 'Tai nghe 13'");
  await evaluate('history.back()');
  await waitFor(ready);
  console.log('PASS API product detail: catalog card passes its actual product and survives reload');


  await click('.catalog-pagination a[rel="next"]');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  assert.equal(await evaluate('new URL(location.href).searchParams.get("page")'), '3');
  assert.equal(await evaluate('new URL(location.href).searchParams.get("minPrice")'), '0');
  assert.equal(await evaluate("document.querySelector('#catalog-sort').value"), 'price-asc');
  await call('Page.reload');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  await evaluate('history.back()');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 12 && new URL(location.href).searchParams.get('page') === '2'`);
  await evaluate('history.forward()');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  console.log('PASS pagination: preserved filters, reload, Back/Forward');

  assert.equal(await evaluate("document.querySelector('.product-filter-dialog').open"), false);
  assert.equal(await evaluate("document.querySelector('.catalog-sidebar')"), null);
  await click('.product-filter-trigger');
  await waitFor("document.querySelector('.product-filter-dialog').open");
  await setInput('.product-filter-dialog [name=minPrice]', '2000000');
  await setInput('.product-filter-dialog [name=maxPrice]', '1000000');
  assert.equal(await evaluate("document.querySelector('.product-filter-dialog [name=maxPrice]').value"), '2000000');
  assert.equal(await evaluate('new URL(location.href).searchParams.get("page")'), '3');
  await setInput('.product-filter-dialog [name=minPrice]', '0');
  await setInput('.product-filter-dialog [name=maxPrice]', '3000000');
  await evaluate("document.querySelector('.product-filter-dialog form').requestSubmit()");
  await waitFor("!document.querySelector('.product-filter-dialog').open");
  await evaluate("document.querySelector('#catalog-sort').value = 'price-desc'; document.querySelector('#catalog-sort').dispatchEvent(new Event('change', { bubbles: true }))");
  await waitFor(`${ready} && document.querySelector('.product-card h3')?.innerText === 'Tai nghe 25'`);
  assert.equal(await evaluate('new URL(location.href).searchParams.has("page")'), false);
  console.log('PASS filters: slider thumbs cannot cross, draft does not apply early, sort sent, reset to page 1');

  await evaluate("document.querySelector('#store-search').value = 'khong-co'; document.querySelector('.search-form').requestSubmit()");
  await waitFor(`${ready} && document.body.innerText.includes('Không tìm thấy sản phẩm phù hợp')`);
  assert.equal(await evaluate('new URL(location.href).searchParams.get("categoryId")'), '7');
  assert.equal(await evaluate('new URL(location.href).searchParams.get("sort")'), 'price-desc');
  console.log('PASS header search: filters retained and empty state rendered');

  await navigate('/san-pham?danhMuc=tai-nghe');
  await waitFor("document.querySelector('#catalog-category')?.value === '7'");
  assert.equal(requests.filter((url) => url.pathname === '/api/products').at(-1).searchParams.get('categoryId'), '7');
  await navigate('/san-pham?danhMuc=unknown');
  assert.equal(await evaluate("document.body.innerText.includes('Danh mục trong đường dẫn không tồn tại')"), true);
  await navigate('/san-pham?categoryId=7&page=99');
  assert.equal(await evaluate("document.body.innerText.includes('Trang này không có sản phẩm')"), true);
  await click('.catalog-empty .primary-button');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 12`);
  console.log('PASS legacy category URL, unknown category, and out of range recovery');

  const beforeInvalidQueries = requests.filter((url) => url.pathname === '/api/products').length;
  for (const [query, message] of [
    ['categoryId=abc', 'Danh mục chưa hợp lệ'],
    ['minPrice=10000000000', '9.999.999.999'],
    ['keyword=' + 'a'.repeat(121), '120 ký tự'],
  ]) {
    await navigate('/san-pham?' + query);
    assert.equal(await evaluate(`document.querySelector('.catalog-empty').innerText.includes(${JSON.stringify(message)})`), true);
  }
  assert.equal(requests.filter((url) => url.pathname === '/api/products').length, beforeInvalidQueries);
  await click('.catalog-empty .catalog-clear');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 12`);
  await navigate('/san-pham?page=2147483648');
  assert.equal(requests.filter((url) => url.pathname === '/api/products').at(-1).searchParams.get('page'), '1');
  assert.equal(await evaluate("document.querySelector('.catalog-pagination [aria-current=page]').innerText"), '1');
  console.log('PASS URL validation: invalid filters do not call products API, clear recovers, overflowing page falls back safely');

  failProducts = true;
  await navigate('/san-pham');
  assert.equal(await evaluate("document.body.innerText.includes('Chưa thể hiển thị sản phẩm')"), true);
  failProducts = false;
  await click('.catalog-empty button');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 12`);
  failCategories = true;
  await navigate('/san-pham?danhMuc=tai-nghe');
  await waitFor("document.querySelector('.catalog-filter-error button')");
  failCategories = false;
  await click('.catalog-filter-error button');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 12`);
  console.log('PASS product/category API errors and retry');

  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await navigate(initial);
  await assertNoOverflow();
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.catalog-grid')).gridTemplateColumns.split(' ').length"), 2);
  assert.equal(await evaluate("document.querySelector('.catalog-sidebar')"), null);
  assert.equal(requests.filter((url) => url.pathname === '/api/products').every((url) => url.searchParams.get('pageSize') === '12'), true);
  assert.deepEqual(runtimeErrors, []);
  console.log('PASS mobile 360 px: two columns, no sidebar, no overflow, pageSize=12, no runtime exceptions');

  await navigate('/san-pham');
  const beforeDraft = await evaluate('location.search');
  const chooseFilter = async (label) => evaluate(`[...document.querySelectorAll('.product-filter-dialog button')].find(button => button.textContent.trim() === ${JSON.stringify(label)}).click()`);
  const panelOpen = "document.querySelector('.product-filter-dialog').open";
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  await pause(220);
  assert.equal(await evaluate("document.querySelectorAll('.product-filter-dialog fieldset').length"), 2);
  assert.equal(await evaluate("document.body.style.overflow"), 'hidden');
  assert.ok(await evaluate("Math.abs(document.querySelector('.product-filter-dialog').getBoundingClientRect().bottom - innerHeight) < 2"));
  await chooseFilter('Sony');
  await chooseFilter('Dưới 5 triệu');
  assert.equal(await evaluate("document.querySelector('.product-filter-dialog [name=maxPrice]').value"), '4999999');
  assert.equal(await evaluate('location.search'), beforeDraft);
  await screenshot('filter-mobile-open');
  for (let index = 0; index < 20; index++) {
    await pressKey('Tab');
    assert.equal(await evaluate("document.querySelector('.product-filter-dialog').contains(document.activeElement)"), true);
  }
  await pressKey('Escape');
  await waitFor('!' + panelOpen);
  assert.equal(await evaluate('document.activeElement.classList.contains("product-filter-trigger")'), true);
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  assert.equal(await evaluate("[...document.querySelectorAll('.product-filter-dialog button')].find(button => button.textContent.trim() === 'Sony').getAttribute('aria-pressed')"), 'false');
  await click('.product-filter-dialog [aria-label="Đóng bộ lọc"]');
  await waitFor('!' + panelOpen);
  console.log('PASS mobile filter: bottom sheet, exactly two sections, draft isolation, presets, focus trap, Escape and focus restoration');

  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  await pause(220);
  assert.ok(await evaluate("Math.abs(document.querySelector('.product-filter-dialog').getBoundingClientRect().width - 760) < 2"));
  assert.ok(await evaluate("Math.abs(document.querySelector('.product-filter-dialog').getBoundingClientRect().top - document.querySelector('.product-filter-trigger').getBoundingClientRect().bottom - 10) < 2"));
  await chooseFilter('Sony');
  await screenshot('filter-desktop-open');
  await chooseFilter('Xem kết quả');
  await waitFor(`${ready} && new URL(location.href).searchParams.get('brands') === 'Sony' && !${panelOpen}`);
  assert.equal(await evaluate("document.querySelector('.catalog-toolbar').innerText.includes('13 sản phẩm')"), true);
  await click('.catalog-pagination [rel=next]');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  assert.equal(await evaluate('new URL(location.href).searchParams.get("brands")'), 'Sony');
  await call('Page.reload');
  await waitFor(ready);
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  await chooseFilter('JBL');
  await chooseFilter('Xem kết quả');
  await waitFor(`${ready} && !${panelOpen} && document.querySelector('.catalog-toolbar').innerText.includes('25 sản phẩm')`);
  assert.deepEqual(await evaluate('new URL(location.href).searchParams.getAll("brands")'), ['Sony', 'JBL']);
  assert.equal(await evaluate('new URL(location.href).searchParams.has("page")'), false);
  console.log('PASS desktop filter: anchored popover, OR brand selection, server pagination and reload preserve multiple brands');

  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  await chooseFilter('Bỏ chọn');
  assert.deepEqual(await evaluate('new URL(location.href).searchParams.getAll("brands")'), ['Sony', 'JBL']);
  await setInput('.product-filter-dialog [name=minPrice]', '1500000');
  await setInput('.product-filter-dialog [name=maxPrice]', '2500000');
  await chooseFilter('Xem kết quả');
  await waitFor(`${ready} && !${panelOpen} && document.querySelector('.catalog-toolbar').innerText.includes('11 sản phẩm')`);
  assert.equal(await evaluate('new URL(location.href).searchParams.get("minPrice")'), '1500000');
  assert.deepEqual(await evaluate('new URL(location.href).searchParams.getAll("brands")'), []);
  await click('.catalog-active-filters [aria-label="Bỏ lọc khoảng giá"]');
  await waitFor(`${ready} && document.querySelector('.catalog-toolbar').innerText.includes('25 sản phẩm')`);
  console.log('PASS filter reset: clears draft only until apply; slider price bounds, active chips and one-click removal');

  failBrands = true;
  await navigate('/san-pham');
  await click('.product-filter-trigger');
  await waitFor("document.querySelector('.product-filter-dialog [role=alert] button')");
  failBrands = false;
  await click('.product-filter-dialog [role=alert] button');
  await waitFor("[...document.querySelectorAll('.product-filter-dialog button')].some(button => button.textContent.trim() === 'Sony')");
  await evaluate("document.querySelector('.product-filter-dialog').click()");
  await waitFor('!' + panelOpen);
  console.log('PASS brands API error: retry restores choices; outside click closes the panel');

  await navigate('/san-pham');
  for (const width of [320, 360, 768, 1366]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 768 });
    await assertNoOverflow();
    await click('.product-filter-trigger');
    await waitFor(panelOpen);
    await pause(220);
    assert.equal(await evaluate("document.querySelector('.product-filter-dialog').getBoundingClientRect().width <= innerWidth"), true);
    assert.equal(await evaluate("document.querySelector('.product-filter-dialog footer').getBoundingClientRect().bottom <= innerHeight + 1"), true);
    await click('.product-filter-dialog [aria-label="Đóng bộ lọc"]');
    await waitFor('!' + panelOpen);
  }
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.product-filter-dialog')).animationDuration"), '0.001s');
  await click('.product-filter-dialog [aria-label="Đóng bộ lọc"]');
  await waitFor('!' + panelOpen);
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  assert.deepEqual(runtimeErrors, []);
  console.log('PASS catalog filter: 320–1366px responsive and reduced motion');

  await navigate('/san-pham');
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  await pause(220);
  assert.equal(await evaluate("document.querySelectorAll('.product-filter-dialog input[type=range]').length"), 2);
  assert.equal(await evaluate("document.querySelectorAll('.product-filter-dialog input[type=text], .product-filter-dialog input[type=number]').length"), 0);
  await evaluate("document.querySelector('.product-filter-dialog [name=minPrice]').scrollIntoView({ block: 'center' })");
  await pause(50);
  const lower = await evaluate("(() => { const rect = document.querySelector('.product-filter-dialog [name=minPrice]').getBoundingClientRect(); return { x: rect.left + 12, y: rect.top + rect.height / 2, width: rect.width - 24 }; })()");
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: lower.x, y: lower.y });
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', x: lower.x, y: lower.y, button: 'left', clickCount: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: lower.x + lower.width * .2, y: lower.y, buttons: 1 });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x: lower.x + lower.width * .2, y: lower.y, button: 'left', clickCount: 1 });
  const draggedMinimum = await evaluate("Number(document.querySelector('.product-filter-dialog [name=minPrice]').value)");
  assert.ok(draggedMinimum >= 9800000 && draggedMinimum <= 10200000, `Dragging the minimum thumb must update the price: ${draggedMinimum}`);
  await pressKey('ArrowRight');
  assert.equal(await evaluate("Number(document.querySelector('.product-filter-dialog [name=minPrice]').value)"), draggedMinimum + 100000);
  await pressKey('Home');
  assert.equal(await evaluate("document.querySelector('.product-filter-dialog [name=minPrice]').value"), '0');
  await evaluate("document.querySelector('.product-filter-dialog [name=maxPrice]').focus()");
  await pressKey('End');
  assert.equal(await evaluate("document.querySelector('.product-price-slider').innerText.includes('Không giới hạn')"), true);
  await chooseFilter('Xem kết quả');
  await waitFor('!' + panelOpen);
  assert.equal(await evaluate('new URL(location.href).searchParams.has("maxPrice")'), false);
  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  await pause(220);
  await evaluate("document.querySelector('.product-filter-dialog [name=maxPrice]').scrollIntoView({ block: 'center' })");
  await pause(50);
  const touchRange = await evaluate("(() => { const r = document.querySelector('.product-filter-dialog [name=maxPrice]').getBoundingClientRect(); return { x: r.right - 12, y: r.top + r.height / 2, center: r.left + r.width / 2 }; })()");
  await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: touchRange.x, y: touchRange.y }] });
  await call('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: touchRange.center, y: touchRange.y }] });
  await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const touchedMaximum = await evaluate("Number(document.querySelector('.product-filter-dialog [name=maxPrice]').value)");
  assert.ok(touchedMaximum >= 24800000 && touchedMaximum <= 25200000, 'Touch dragging must change the maximum price');
  await chooseFilter('Xem kết quả');
  await waitFor('!' + panelOpen);
  await call('Emulation.setTouchEmulationEnabled', { enabled: false });
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigate('/san-pham?maxPrice=75000000');
  await click('.product-filter-trigger');
  await waitFor(panelOpen);
  assert.equal(await evaluate("document.querySelector('.product-filter-dialog [name=maxPrice]').value"), '75000000');
  assert.equal(await evaluate("document.querySelector('.product-filter-dialog [name=maxPrice]').max"), '80000000');
  await click('.product-filter-dialog [aria-label="Đóng bộ lọc"]');
  await waitFor('!' + panelOpen);
  console.log('PASS price slider: mouse/touch dragging, arrow/Home/End keys, unlimited maximum and large URL prices without clipping');

  for (const removedPath of ['/mau-layout', '/mau-bo-loc']) {
    await navigatePage(removedPath, "document.querySelector('#integration-title')");
    assert.equal(await evaluate("document.querySelector('#integration-title').textContent"), 'Không tìm thấy trang');
    assert.equal(await evaluate("document.querySelectorAll('.product-card, .demo-filter-product').length"), 0);
  }
  console.log('PASS removed sample routes: 404 and no sample products');

  if (!catalogOnly) {
  const categoryRequestsBefore = requests.length;
  useNavigationProducts = true;
  await navigatePage('/?danhMuc=laptop', "document.querySelector('#danh-muc-laptop-title')");
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 3);
  assert.equal(await evaluate("[...document.querySelectorAll('.product-card h3')].every(title => title.innerText.includes('Laptop'))"), true);
  assert.equal(await evaluate("document.querySelector('.home-products .view-all').getAttribute('href')"), '/san-pham?categoryId=42');
  await navigatePage('/?danhMuc=san-pham-khac', "document.querySelector('#danh-muc-tai-nghe-title')");
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 4);
  assert.equal(await evaluate("Boolean(document.querySelector('#danh-muc-laptop-title') || document.querySelector('#danh-muc-dien-thoai-title'))"), false);
  await navigatePage('/?danhMuc=tat-ca', "document.querySelector('#danh-muc-laptop-title')");
  assert.equal(await evaluate("document.querySelectorAll('.home-products').length"), 5);
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 8);
  await assertNoOverflow();
  await navigatePage('/?danhMuc=khong-ton-tai', "document.querySelector('#home-category-empty-title')");
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 0);
  assert.ok(requests.slice(categoryRequestsBefore).some((url) => url.pathname === '/api/categories'));
  assert.ok(requests.slice(categoryRequestsBefore).some((url) => url.pathname === '/api/products' && url.searchParams.get('categoryId') === '42'));
  console.log('PASS home categories: API IDs, other categories, all categories, invalid category and full catalog links');

  failProducts = true;
  await navigatePage('/', "document.querySelector('.home-page [role=alert]')");
  assert.equal(await evaluate("document.querySelectorAll('.home-products .product-card').length"), 0);
  assert.equal(await evaluate("Boolean(document.querySelector('#home-hero-title'))"), true);
  failProducts = false;
  await click('.home-page [role=alert] button');
  await waitFor("document.querySelector('#danh-muc-laptop-title')");
  assert.equal(await evaluate("document.querySelectorAll('.home-products .product-card').length"), 12);

  // Home, navigation and forms remain connected after the layout change.
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigatePage('/', "document.querySelector('#danh-muc-laptop-title')");
  assert.equal(await evaluate("document.querySelectorAll('.home-products .product-card').length"), 12);
  assert.equal(await evaluate("document.querySelectorAll('.featured-category-grid a').length"), 5);
  await assertNoOverflow();
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.featured-category-grid a')].map(link => link.innerText)"), categories.map((category) => category.name));
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.home-products .section-title')].map(title => title.innerText)"), ['SẢN PHẨM MỚI NHẤT', 'LAPTOP', 'ĐIỆN THOẠI', 'SẢN PHẨM KHÁC']);
  assert.deepEqual(await evaluate("[...document.querySelector('#san-pham-moi-nhat-title').closest('section').querySelectorAll('.product-card h3')].map(title => title.innerText)"), navigationProducts.slice(0, 4).map((product) => product.name));
  assert.equal(await evaluate("document.querySelector('#home-hero-title').textContent"), 'KHÁM PHÁCÔNG NGHỆCHO MỌI NGÀY');
  assert.equal(await evaluate("document.querySelector('#san-pham-moi-nhat-title').closest('section').querySelector('.view-all').getAttribute('href')"), '/san-pham?sort=newest');
  assert.equal(await evaluate("[...document.querySelectorAll('.home-products .product-card')].every(card => card.querySelector('.product-meta') && !card.querySelector('.product-original-price') && !card.querySelector('.product-discount') && card.innerText.includes('Chưa có đánh giá') && card.innerText.includes('Đã bán 0'))"), true);
  assert.equal(await evaluate("document.querySelectorAll('.home-products .product-buy').length"), 0);
  assert.equal(await evaluate("document.querySelectorAll('.commitment-grid li').length"), 4);
  assert.equal(await evaluate("document.querySelectorAll('.site-footer-full .footer-grid > *').length"), 4);
  assert.equal(await evaluate("Boolean(document.querySelector('.nav-hotline'))"), true);
  await screenshot('home-desktop');
  await click('.featured-category-grid a[href*=laptop]');
  await waitFor("document.querySelector('#danh-muc-laptop-title') && document.querySelectorAll('.product-card').length === 3");
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 3);
  await evaluate('history.back()');
  await waitFor("document.querySelector('#home-hero-title')");


  if (process.env.SCREENSHOT_DIR) {
    await call('Emulation.setDeviceMetricsOverride', { width: 1240, height: 900, deviceScaleFactor: 1, mobile: false });
    await screenshot('home-pdf-desktop');
    await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  }


  }
  }

  if (!catalogOnly) {
  useNavigationProducts = true;
  await navigatePage('/', "document.querySelector('#home-hero-title') && document.querySelectorAll('.category-row-button').length === 5");
  await pointAt('.category-toggle');
  await waitFor("document.querySelector('.category-toggle').getAttribute('aria-expanded') === 'true'");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('.category-row-button span')].map(item => item.textContent)"), categories.map((category) => category.name));
  await pointAt('#category-trigger-42');
  await waitFor("document.querySelector('#category-panel-42 .category-filter-group-brands a')");
  assert.deepEqual(await evaluate("[...document.querySelectorAll('#category-panel-42 .category-filter-group-brands a')].map(item => item.textContent)"), ['ASUS', 'Lenovo']);
  assert.equal(await evaluate("document.activeElement.closest('.category-menu') === null"), true, 'Hover must not steal keyboard focus');
  await pointAt('#category-panel-42 .category-filter-group-brands a');
  assert.equal(await evaluate("document.querySelector('.category-toggle').getAttribute('aria-expanded')"), 'true', 'Moving into the second level must keep the menu open');
  await assertNoOverflow();
  await screenshot('category-dropdown-desktop');
  for (const { id } of categories) {
    await pointAt('#category-trigger-' + id);
    await waitFor(`!document.querySelector('#category-panel-${id}').hidden && document.querySelector('#category-panel-${id} .category-filter-group-brands')?.getAttribute('aria-busy') === 'false'`);
    await assertNoOverflow();
  }
  await call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 1350, y: 890 });
  await waitFor("document.querySelector('.category-toggle').getAttribute('aria-expanded') === 'false'");

  await evaluate("document.querySelector('.category-toggle').focus()");
  await pressKey('ArrowDown');
  await waitFor("document.activeElement.id === 'category-trigger-7'");
  await pressKey('ArrowDown');
  await waitFor("document.activeElement.id === 'category-trigger-42' && !document.querySelector('#category-panel-42').hidden");
  await pressKey('ArrowRight');
  await waitFor("document.activeElement.matches('#category-panel-42 .category-mega-heading a')");
  await pressKey('Escape');
  await waitFor("document.querySelector('.category-toggle').getAttribute('aria-expanded') === 'false'");
  assert.equal(await evaluate("document.activeElement.classList.contains('category-toggle')"), true);
  console.log('PASS mega menu: hover opens, all five submenus, stable second-level navigation, mouse leave, keyboard arrows and Escape');

  useNavigationProducts = true;
  await pointAt('.category-toggle');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  await pointAt('#category-trigger-42');
  await waitFor("document.querySelector('#category-panel-42 .category-filter-group-brands a[href*=ASUS]')");
  await pointAt('#category-panel-42 .category-filter-group-brands a[href*=ASUS]', 'click');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 2`);
  assert.equal(await evaluate("document.querySelectorAll('.product-card')[0].innerText.includes('ASUS')"), true);
  let menuRequest = requests.filter((url) => url.pathname === '/api/products').at(-1).searchParams;
  assert.equal(menuRequest.get('categoryId'), '42');
  assert.deepEqual(menuRequest.getAll('brands'), ['ASUS']);
  assert.equal(menuRequest.has('keyword'), false);
  assert.equal(menuRequest.get('page'), '1');
  assert.equal(menuRequest.has('maxPrice'), false);
  assert.equal(await evaluate("document.querySelector('.category-toggle').getAttribute('aria-expanded')"), 'false');

  await pointAt('.category-toggle');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  await pointAt('#category-trigger-42');
  await pointAt('#category-panel-42 .category-mega-heading a', 'click');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 3`);
  assert.equal(await evaluate("new URL(location.href).searchParams.has('brands')"), false);

  await pointAt('.category-toggle');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  await pointAt('#category-trigger-20');
  await waitFor("document.querySelector('#category-panel-20 .category-filter-group-brands a[href*=Logitech]')");
  await pointAt('#category-panel-20 .category-filter-group-brands a[href*=Logitech]', 'click');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  menuRequest = requests.filter((url) => url.pathname === '/api/products').at(-1).searchParams;
  assert.equal(menuRequest.get('categoryId'), '20');
  assert.deepEqual(menuRequest.getAll('brands'), ['Logitech']);

  await pointAt('.category-toggle');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  await pointAt('#category-trigger-30');
  await waitFor("document.querySelector('#category-panel-30 .category-filter-group-brands a[href*=Samsung]')");
  await pointAt('#category-panel-30 .category-filter-group-brands a[href*=Samsung]', 'click');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1 && document.querySelector('.product-card h3')?.textContent.includes('SSD')`);
  menuRequest = requests.filter((url) => url.pathname === '/api/products').at(-1).searchParams;
  assert.equal(menuRequest.get('categoryId'), '30');
  assert.deepEqual(menuRequest.getAll('brands'), ['Samsung']);
  console.log('PASS database category menu: category-specific brands and exact category + brand filters, view all clears old filters');

  await pointAt('.category-toggle');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  const outside = await evaluate("(() => { const rect = document.querySelector('.catalog-heading').getBoundingClientRect(); return { x: rect.right - 5, y: rect.top + 5 }; })()");
  await call('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...outside });
  await call('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...outside });
  await waitFor("document.querySelector('.category-toggle').getAttribute('aria-expanded') === 'false'");

  // A real touch sequence must open the disclosure without relying on hover.
  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await navigatePage('/', "document.querySelector('#home-hero-title')");
  await pointAt('.mobile-menu-toggle', 'tap');
  await pointAt('.category-toggle', 'tap');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  await waitFor("document.querySelector('#category-trigger-42')");
  await pointAt('#category-trigger-42', 'tap');
  await waitFor("document.querySelector('#category-panel-42 .category-filter-group-brands a[href*=ASUS]')");
  await assertNoOverflow();
  assert.equal(await evaluate("document.querySelector('.category-dropdown').getBoundingClientRect().bottom <= innerHeight"), true);
  await screenshot('category-dropdown-mobile');
  await pointAt('#category-panel-42 .category-filter-group-brands a[href*=ASUS]', 'tap');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 2`);
  assert.equal(await evaluate("document.querySelector('.category-toggle').getAttribute('aria-expanded')"), 'false');
  await pointAt('.mobile-menu-toggle', 'tap');
  await pointAt('.category-toggle', 'tap');
  await waitFor("!document.querySelector('.category-dropdown').hidden");
  await pointAt('.category-toggle', 'tap');
  await waitFor("document.querySelector('.category-dropdown').hidden");
  await call('Emulation.setTouchEmulationEnabled', { enabled: false });
  console.log('PASS mega menu mobile: tap open/close, select category and brand, bounded height, no horizontal overflow and close after navigation');

  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  categories.push({ id: 91, name: 'Màn hình từ CSDL' });
  await navigatePage('/', "document.querySelector('#category-trigger-91')");
  await pointAt('.category-toggle');
  await pointAt('#category-trigger-91');
  await waitFor("document.querySelector('#category-panel-91 .category-menu-status')?.textContent === 'Danh mục này chưa có thương hiệu.'");
  assert.equal(await evaluate("document.querySelector('#category-panel-91 h2').textContent"), 'Màn hình từ CSDL');
  assert.equal(await evaluate("document.querySelector('#category-panel-91 .category-mega-heading a').getAttribute('href')"), '/san-pham?categoryId=91');
  assert.equal(await evaluate("document.querySelectorAll('#category-panel-91 .category-filter-group-brands a').length"), 0);
  await assertNoOverflow();
  categories.pop();

  failProducts = true;
  await navigatePage('/', "document.querySelector('#category-trigger-42')");
  await pointAt('.category-toggle');
  await pointAt('#category-trigger-42');
  await waitFor("document.querySelector('#category-panel-42 [role=alert]')");
  assert.equal(await evaluate("document.querySelectorAll('#category-panel-42 .category-filter-group-brands a').length"), 0);
  failProducts = false;
  await click('#category-panel-42 .category-retry');
  await waitFor("document.querySelector('#category-panel-42 .category-filter-group-brands a[href*=ASUS]')");

  failCategories = true;
  await navigatePage('/', "document.querySelector('.category-list-panel [role=alert]')");
  await pointAt('.category-toggle');
  assert.equal(await evaluate("document.querySelectorAll('.category-row-button').length"), 0);
  failCategories = false;
  await click('.category-list-panel .category-retry');
  await waitFor("document.querySelectorAll('.category-row-button').length === 5");
  console.log('PASS menu data states: new database category without a slug, no brands, category/brand API failures and retry');

  assert.deepEqual(runtimeErrors, []);
  }

  if (!menuOnly && !catalogOnly) {
  useNavigationProducts = false;
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigate('/san-pham?danhMuc=tai-nghe');
  await waitFor("document.querySelector('#catalog-category')?.value === '7'");

  await navigatePage('/admin', "document.querySelector('#auth-email')");
  assert.equal(await evaluate('location.pathname'), '/dang-nhap');
  assert.equal(await evaluate("document.body.innerText.includes('Vui lòng đăng nhập bằng tài khoản quản trị')"), true);

  await navigatePage('/dang-ky', "document.querySelector('#auth-fullName')");
  await screenshot('register-desktop');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("document.querySelector('#auth-email').getAttribute('aria-invalid') === 'true'");
  assert.equal(authRequests.length, 0, 'Invalid form must not call the API');
  assert.equal(await evaluate("document.activeElement.id"), 'auth-fullName');
  assert.equal(await evaluate("document.querySelector('.auth-feedback')"), null);
  await setInput('#auth-fullName', 'Nguyễn Văn A');
  await setInput('#auth-phone', '0901234567');
  await setInput('#auth-email', 'duplicate@example.com');
  await setInput('#auth-password', '123456');
  await setInput('#auth-confirmPassword', '123456');
  await click('.password-toggle');
  assert.equal(await evaluate("document.querySelector('#auth-password').type"), 'text');
  await click('.password-toggle');
  assert.equal(await evaluate("document.querySelector('#auth-password').type"), 'password');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("document.querySelector('#auth-email-error')?.innerText.includes('Email này đã được sử dụng')");
  assert.equal(await evaluate("document.querySelector('#auth-fullName').value"), 'Nguyễn Văn A');
  assert.equal(await evaluate("document.querySelector('.auth-feedback')"), null);
  assert.equal(await evaluate("document.querySelector('#auth-password').value"), '123456');
  await setInput('#auth-email', 'duplicate-message@example.com');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("document.querySelector('#auth-email-error')?.innerText.includes('Email này đã được sử dụng.')");
  assert.equal(await evaluate("document.querySelector('#auth-email').value"), 'duplicate-message@example.com');
  assert.equal(await evaluate("document.querySelector('.auth-feedback')"), null);
  await setInput('#auth-email', 'customer@example.com');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("location.pathname === '/dang-nhap' && document.querySelector('.auth-notice')?.innerText.includes('Đăng ký thành công')");
  assert.equal(await evaluate("document.querySelector('#auth-email').value"), 'customer@example.com');
  await screenshot('login-desktop');
  await setInput('#auth-password', 'wrong-password');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("document.querySelector('#auth-password-error')?.innerText.includes('Email hoặc mật khẩu không đúng.')");
  assert.equal(await evaluate("sessionStorage.getItem('techstore.auth')"), null);
  assert.equal(await evaluate("document.querySelector('.auth-feedback')"), null);
  await setInput('#auth-email', 'locked@example.com');
  await setInput('#auth-password', '123456');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("document.querySelector('#auth-email-error')?.innerText.includes('Tài khoản đã bị khóa.')");
  assert.equal(await evaluate("sessionStorage.getItem('techstore.auth')"), null);
  await setInput('#auth-email', 'bad-payload@example.com');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("document.querySelector('.auth-feedback')?.innerText.includes('Chưa nhận được thông tin đăng nhập')");
  assert.equal(await evaluate("sessionStorage.getItem('techstore.auth')"), null);
  await setInput('#auth-email', 'customer@example.com');
  await setInput('#auth-password', '123456');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("location.pathname === '/' && document.querySelector('.header-user-name')");
  await click('.header-account summary');
  assert.equal(await evaluate("document.querySelector('.header-user-name').innerText"), 'Nguyễn Văn A');
  await call('Page.reload');
  await waitFor("document.querySelector('.header-user-name')?.textContent === 'Nguyễn Văn A'");
  await navigatePage('/admin', "document.querySelector('.admin-access-card[role=alert]')");
  assert.equal(await evaluate("document.body.innerText.includes('Không có quyền truy cập')"), true);
  assert.equal(await evaluate("Boolean(document.querySelector('.admin-orders-table'))"), false);
  await navigatePage('/', "document.querySelector('.header-user-name')");
  failLogout = true;
  await click('.header-account summary');
  await click('.logout-button');
  await waitFor("document.querySelector('.header-auth-error') && !document.querySelector('.logout-button').disabled");
  assert.equal(await evaluate("Boolean(document.querySelector('.header-user-name'))"), true);
  assert.equal(await evaluate("Boolean(sessionStorage.getItem('techstore.auth'))"), true);
  failLogout = false;
  expiredLogout = true;
  await click('.logout-button');
  await waitFor("!document.querySelector('.header-user-name')");
  assert.equal(authRequests.at(-1).authorization, 'Bearer customer-test-token');
  assert.equal(await evaluate("sessionStorage.getItem('techstore.auth')"), null);
  expiredLogout = false;
  console.log('PASS TV3 auth: server field/general errors, wrong password, locked/malformed login, persisted greeting, customer denied admin, logout retry and expired session');
  console.log('PASS account: validation, password visibility, server field errors, registration, login, greeting and logout');

  useNavigationProducts = true;
  await navigate('/san-pham?categoryId=42');
  await click('.catalog-results .product-card-link');
  await waitFor("document.querySelector('#product-detail-title')?.textContent === 'Laptop ASUS Vivobook 15'");
  await click('.detail-add-button');
  await waitFor("location.pathname === '/dang-nhap' && document.querySelector('#auth-email')");
  await setInput('#auth-email', 'customer@example.com');
  await setInput('#auth-password', '123456');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("location.pathname === '/san-pham/101' && document.querySelector('#product-detail-title')");
  await click('[aria-label="Tăng số lượng"]');
  await click('.detail-add-button');
  await waitFor("document.querySelector('.cart-count')?.innerText === '2'");
  await click('.detail-feedback-success button');
  await waitFor("location.pathname === '/gio-hang' && document.querySelector('.cart-item')");
  assert.equal(await evaluate("document.querySelector('.cart-items').innerText.includes('Laptop ASUS Vivobook 15')"), true);
  assert.equal(await evaluate("document.querySelector('.cart-total strong').innerText.includes('34.980.000')"), true);
  await click('.cart-quantity button:last-child');
  await waitFor("document.querySelector('.cart-count')?.innerText === '3'");
  await setInput('.cart-quantity input', '999');
  await evaluate("document.querySelector('.cart-quantity input').dispatchEvent(new FocusEvent('focusout', { bubbles: true }))");
  await waitFor("document.querySelector('.cart-count')?.innerText === '99'");
  assert.equal(await evaluate("document.querySelector('.cart-quantity button:last-child').disabled"), true);
  await setInput('.cart-quantity input', '0');
  await evaluate("document.querySelector('.cart-quantity input').dispatchEvent(new FocusEvent('focusout', { bubbles: true }))");
  await waitFor("document.querySelector('.cart-count')?.innerText === '1'");
  await click('.cart-quantity button:last-child');
  await waitFor("document.querySelector('.cart-count')?.innerText === '2'");
  await setInput('#cart-coupon-code', 'BAD');
  await evaluate("document.querySelector('.cart-coupon').requestSubmit()");
  await waitFor("document.querySelector('#cart-coupon-error')");
  await setInput('#cart-coupon-code', ' tech100 ');
  await evaluate("document.querySelector('.cart-coupon').requestSubmit()");
  await waitFor("document.querySelector('#cart-coupon-notice')");
  assert.equal(await evaluate("document.querySelector('.cart-total strong').innerText.includes('34.880.000')"), true);
  await call('Page.reload');
  await waitFor("document.querySelector('.cart-count')?.innerText === '2' && document.querySelector('#cart-coupon-notice')");
  await navigate('/san-pham?keyword=Logitech');
  await click('.catalog-results .product-card-link');
  await waitFor("document.querySelector('#product-detail-title')?.textContent === 'Chuột Logitech MX Master 3S'");
  await click('.detail-actions .primary-button');
  await waitFor("location.pathname === '/gio-hang' && document.querySelectorAll('.cart-item').length === 2");
  await waitFor("document.querySelector('.cart-count')?.innerText === '3'");
  assert.equal(await evaluate("document.querySelector('.cart-subtotal strong').innerText.includes('36.670.000')"), true);
  assert.equal(await evaluate("document.querySelector('.cart-total strong').innerText.includes('36.570.000')"), true);
  for (const width of [320,360,768,1240,1366]) {
    await call('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768});
    await assertNoOverflow();
  }
  await click('.cart-checkout');
  await waitFor("location.pathname === '/dat-hang' && document.querySelector('#integration-title')");
  await evaluate('history.back()');
  await waitFor("document.querySelectorAll('.cart-item').length === 2");
  await click('.cart-remove');
  await waitFor("document.querySelectorAll('.cart-item').length === 1 && !document.querySelector('.cart-remove').disabled");
  await click('.cart-remove');
  await waitFor("document.querySelector('.cart-empty') && document.querySelector('.cart-count')?.innerText === '0'");
  assert.equal(await evaluate("document.querySelector('.cart-summary')"),null);
  await navigate('/san-pham?keyword=Logitech');
  await click('.catalog-results .product-card-link');
  await waitFor("document.querySelector('#product-detail-title')?.textContent === 'Chuột Logitech MX Master 3S'");
  await click('.detail-actions .primary-button');
  await waitFor("location.pathname === '/gio-hang' && document.querySelector('.cart-item')");
  await click('.header-account summary');
  await click('.logout-button');
  await waitFor("!document.querySelector('.header-user-name') && document.querySelector('.cart-count')?.innerText === '0'");
  console.log('PASS server cart: database product IDs/prices, login return, quantities, persistence, removal, account isolation and responsive layout');

  for (const width of [320, 360, 768, 1366]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    for (const [path, selector, name] of [['/', '#home-hero-title', 'home'], ['/san-pham', '.catalog-results', 'catalog'], ['/dang-nhap', '#auth-email', 'login'], ['/dang-ky', '#auth-fullName', 'register'], ['/?danhMuc=laptop', '#danh-muc-laptop-title', 'home-category'], ['/san-pham/101', '#product-detail-title', 'product-detail'], ['/gio-hang', '#cart-title', 'cart-empty']]) {
      await navigatePage(path, `document.querySelector(${JSON.stringify(selector)})`);
      if (path === '/san-pham') await waitFor(ready);
      if (path === '/') {
        await waitFor("document.querySelector('#danh-muc-laptop-title')");
        const rowCounts = await evaluate(`Array.from(document.querySelectorAll('.home-products')).map(section => {
          const tops = Array.from(section.querySelectorAll('.product-grid > li'))
            .filter(item => getComputedStyle(item).display !== 'none')
            .map(item => Math.round(item.getBoundingClientRect().top));
          return { id: section.getAttribute('aria-labelledby'), rows: new Set(tops).size };
        })`);
        for (const section of rowCounts) {
          assert.ok(section.rows <= (section.id === 'san-pham-khac-title' ? 2 : 1), `Too many rows at ${width}px: ${section.id}`);
        }
      }
      await assertNoOverflow();
      if (width === 360) await screenshot(name + '-mobile');
    }
  }
  console.log('PASS storefront responsive: home, catalog, login and register at 320, 360, 768 and 1366 px');

  await navigatePage('/dang-nhap', "document.querySelector('#auth-email')");
  await setInput('#auth-email', 'admin@example.com');
  await setInput('#auth-password', '123456');
  await evaluate("document.querySelector('.auth-card form').requestSubmit()");
  await waitFor("location.pathname === '/admin' && document.querySelector('.admin-orders-table')");
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await assertNoOverflow();
  assert.equal(await evaluate("document.querySelectorAll('.admin-orders-table tbody tr').length"), 4);
  await screenshot('admin-desktop');
  await click('.admin-orders-table .admin-text-button');
  await waitFor("document.querySelector('.admin-order-dialog').open");
  assert.equal(await evaluate("document.querySelector('#admin-detail-title').innerText"), 'Đơn hàng #DH0128');
  await click('.admin-dialog-close');
  await waitFor("!document.querySelector('.admin-order-dialog').open");
  await setInput('.admin-search input', 'DH0127');
  await waitFor("document.querySelectorAll('.admin-orders-table tbody tr').length === 1");
  assert.equal(await evaluate("document.querySelector('.admin-orders-table tbody').innerText.includes('Trần Thị B')"), true);
  await setInput('.admin-search input', 'khong-co');
  await waitFor("document.querySelector('.admin-empty-state')");
  await click('.admin-empty-state button');
  await waitFor("document.querySelectorAll('.admin-orders-table tbody tr').length === 4");
  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await assertNoOverflow();
  await screenshot('admin-mobile');
  await call('Page.bringToFront');
  await evaluate("document.querySelector('#admin-menu-toggle').focus()");
  await click('#admin-menu-toggle');
  await waitFor("document.querySelector('#admin-menu-toggle').getAttribute('aria-expanded') === 'true'");
  await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
  // Chrome headless có thể mất focus sau khi đổi chế độ chuột/chạm.
  await evaluate("document.querySelector('#admin-menu-toggle').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }))");
  await waitFor("document.querySelector('#admin-menu-toggle').getAttribute('aria-expanded') === 'false'");
  await click('.admin-account summary');
  await click('.admin-account .logout-button');
  await waitFor("location.pathname === '/dang-nhap' && document.querySelector('#auth-email')");
  if (process.env.SCREENSHOT_DIR) {
    useNavigationProducts = true;
    for (const width of [1366, 360]) {
      await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
      const suffix = width === 1366 ? 'desktop' : 'mobile';
      for (const [path, selector, name] of [['/', '#home-hero-title', 'home'], ['/san-pham', '.catalog-results', 'catalog'], ['/dang-nhap', '#auth-email', 'login'], ['/dang-ky', '#auth-fullName', 'register'], ['/?danhMuc=laptop', '#danh-muc-laptop-title', 'home-category'], ['/san-pham/101', '#product-detail-title', 'product-detail'], ['/gio-hang', '#cart-title', 'cart-empty']]) {
        await navigatePage(path, `document.querySelector(${JSON.stringify(selector)})`);
        if (path === '/san-pham') await waitFor(ready);
        await assertNoOverflow();
        await screenshot(name + '-' + suffix);
      }
    }
    console.log('PASS presentation screenshots: clean pages at 360 and 1366 px, using fixture API data');
  }
  assert.deepEqual(runtimeErrors, []);
  console.log('PASS admin: protected route, login redirect, search, empty state, detail dialog, mobile menu and logout; no runtime exceptions');
  }

} finally {
  socket?.close();
  if (chrome.pid && chrome.exitCode === null) {
    await new Promise((done) => { chrome.once('exit', done); chrome.kill(); });
  }
  await new Promise((done) => server.close(done));
  assert.ok(profile.startsWith(join(root, 'node_modules/.cache/')), 'Chrome profile must stay inside frontend cache');
  await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
