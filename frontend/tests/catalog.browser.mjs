// Smoke test trên bản build với API giả lập, không cần dependency trình duyệt.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
const requests = [];
let failCategories = false;
let failProducts = false;
const categories = [{ id: 7, name: 'Tai nghe', slug: 'tai-nghe' }, { id: 42, name: 'Laptop', slug: 'laptop' }];
const products = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, slug: `tai-nghe-${i + 1}`, name: `Tai nghe ${i + 1}`, price: (i + 1) * 100000, categoryId: 7, imageUrl: '/missing-image.png' }));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) {
    requests.push(url);
    response.setHeader('Content-Type', 'application/json');
    if ((url.pathname === '/api/categories' && failCategories) || (url.pathname === '/api/products' && failProducts)) {
      response.writeHead(500).end(JSON.stringify({ message: 'Test error' }));
      return;
    }
    if (url.pathname === '/api/categories') {
      response.end(JSON.stringify(categories));
      return;
    }
    const q = url.searchParams;
    const keyword = (q.get('keyword') || '').toLowerCase();
    let items = products.filter((item) => item.name.toLowerCase().includes(keyword)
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
      ? resolve(root, 'dist', `.${pathname}`) : join(root, 'dist/index.html');
    if (!file.startsWith(join(root, 'dist/'))) throw new Error('Path outside dist');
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
const chrome = spawn(process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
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
  const pending = new Map();
  socket.onmessage = (event) => {
    const value = JSON.parse(event.data);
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

  const initial = '/san-pham?keyword=tai+nghe&categoryId=7&minPrice=0&maxPrice=3000000&sort=price-asc&page=2';
  await navigate(initial);
  await waitFor("document.querySelector('#catalog-category')?.value === '7'");
  assert.equal(await evaluate("document.querySelectorAll('.product-card').length"), 12);
  assert.equal(await evaluate("document.querySelector('.product-card h3').innerText"), 'Tai nghe 13');
  await waitFor("document.querySelector('.product-card .product-placeholder')");
  await assertNoOverflow();
  console.log('PASS desktop: server page 2, 12 cards, category ID, image fallback, no overflow');

  await click('.catalog-pagination a[rel="next"]');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  assert.equal(await evaluate('new URL(location.href).searchParams.get("page")'), '3');
  assert.equal(await evaluate("document.querySelector('#catalog-min-price').value"), '0');
  assert.equal(await evaluate("document.querySelector('#catalog-sort').value"), 'price-asc');
  await call('Page.reload');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  await evaluate('history.back()');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 12 && new URL(location.href).searchParams.get('page') === '2'`);
  await evaluate('history.forward()');
  await waitFor(`${ready} && document.querySelectorAll('.product-card').length === 1`);
  console.log('PASS pagination: preserved filters, reload, Back/Forward');

  await evaluate("document.querySelector('#catalog-min-price').value = '2000000'; document.querySelector('#catalog-max-price').value = '1000000'; document.querySelector('.catalog-filters').requestSubmit()");
  await waitFor("document.querySelector('#catalog-price-error')");
  assert.equal(await evaluate('new URL(location.href).searchParams.get("page")'), '3');
  assert.equal(await evaluate('document.activeElement.id'), 'catalog-min-price');
  await evaluate("document.querySelector('#catalog-min-price').value = '0'; document.querySelector('#catalog-max-price').value = '3000000'; document.querySelector('#catalog-sort').value = 'price-desc'; document.querySelector('.catalog-filters').requestSubmit()");
  await waitFor(`${ready} && document.querySelector('.product-card h3')?.innerText === 'Tai nghe 25'`);
  assert.equal(await evaluate('new URL(location.href).searchParams.has("page")'), false);
  console.log('PASS filters: invalid range blocked, focus restored, sort sent, reset to page 1');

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
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.catalog-grid')).gridTemplateColumns.split(' ').length"), 1);
  assert.equal(await evaluate("getComputedStyle(document.querySelector('.catalog-layout')).gridTemplateColumns.split(' ').length"), 1);
  assert.equal(requests.filter((url) => url.pathname === '/api/products').every((url) => url.searchParams.get('pageSize') === '12'), true);
  assert.deepEqual(runtimeErrors, []);
  console.log('PASS mobile 360 px: one column, no overflow, pageSize=12, no runtime exceptions');
} finally {
  socket?.close();
  if (chrome.pid && chrome.exitCode === null) {
    await new Promise((done) => { chrome.once('exit', done); chrome.kill(); });
  }
  await new Promise((done) => server.close(done));
  await rm(profile, { recursive: true, force: true });
}
