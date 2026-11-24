import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

async function compareCapture(directory, name) {
  const [beforeJson, afterJson, beforePng, afterPng] = await Promise.all([
    readFile(join(directory, 'before', name + '.json'), 'utf8'), readFile(join(directory, 'after', name + '.json'), 'utf8'),
    readFile(join(directory, 'before', name + '.png')), readFile(join(directory, 'after', name + '.png')),
  ]);
  const normalizeClasses = entries => entries.map(entry => ({ ...entry, class: entry.class?.split(/\s+/).filter(value => value && !/^(component|override):/.test(value)).join(' ') || null }));
  const before = normalizeClasses(JSON.parse(beforeJson)), after = normalizeClasses(JSON.parse(afterJson));
  const styleDiffs = after.flatMap((value, index) => JSON.stringify(value) === JSON.stringify(before[index]) ? [] : [{ index, before: before[index], after: value }]);
  const a = PNG.sync.read(beforePng), b = PNG.sync.read(afterPng);
  let changedPixels = -1, rawChangedPixels = -1;
  if (a.width === b.width && a.height === b.height) {
    rawChangedPixels = 0;
    if (!a.data.equals(b.data)) for (let i = 0; i < a.data.length; i += 4) {
      if (a.data[i] !== b.data[i] || a.data[i + 1] !== b.data[i + 1] || a.data[i + 2] !== b.data[i + 2] || a.data[i + 3] !== b.data[i + 3]) rawChangedPixels++;
    }
    // Use the library's documented defaults for perceptual color/anti-aliasing.
    // Geometry, text, DOM classes and computed styles remain exact comparisons.
    changedPixels = rawChangedPixels ? pixelmatch(a.data, b.data, null, a.width, a.height, { threshold: 0.1, includeAA: false }) : 0;
  }
  const result = { name, changedPixels, rawChangedPixels, elements: styleDiffs.length, beforeElements: before.length, afterElements: after.length };
  const failed = changedPixels !== 0 || styleDiffs.length > 0 || before.length !== after.length;
  if (failed) await writeFile(join(directory, 'after', name + '.diff.json'), JSON.stringify(styleDiffs, null, 2));
  else await rm(join(directory, 'after', name + '.diff.json'), { force: true });
  return { ...result, failed };
}

export async function compareSavedVisuals(root) {
  const directory = resolve(root, process.env.VISUAL_OUTPUT_DIR || 'node_modules/.cache/tailwind-migration/visual');
  assert.ok(directory.startsWith(root + sep));
  const names = (await readdir(join(directory, 'before'))).filter(name => name.endsWith('.png')).map(name => name.slice(0, -4));
  assert.ok(names.length, 'Record a visual baseline first');
  const comparisons = [];
  for (const name of names) comparisons.push(await compareCapture(directory, name));
  const failures = comparisons.filter(result => result.failed);
  await writeFile(join(directory, 'report.json'), JSON.stringify({ mode: 'compare', captures: names.length, failures, comparisons }, null, 2));
  assert.equal(failures.length, 0, `${failures.length} visual differences; see ${join(directory, 'report.json')}`);
  console.log(`PASS visual regression: ${names.length} captures; computed styles match exactly, no perceptible image differences`);
}

export async function runVisualComparison({ root, call, evaluate, navigatePage, waitFor, click, setInput, pause, cartItems, navigationProducts, runtimeErrors }) {
  const baseline = process.argv.includes('--record-visual-baseline');
  // Native overlay scrollbars fade on a browser timer rather than a CSS timer.
  // Hide that browser chrome equally for baseline and comparison captures.
  await call('Emulation.setScrollbarsHidden', { hidden: true });
  const directory = resolve(root, process.env.VISUAL_OUTPUT_DIR || 'node_modules/.cache/tailwind-migration/visual');
  assert.ok(directory.startsWith(root + sep));
  await mkdir(join(directory, baseline ? 'before' : 'after'), { recursive: true });
  const failures = [];
  const comparisons = [];
  let count = 0;
  // Fixture dates and data are fixed; animation timing is frozen at capture time.
  const session = { token: 'admin-test-token', user: { id: 1, fullName: 'Nguyễn Văn An', email: 'admin@example.com', role: 'admin' } };
  await call('Page.addScriptToEvaluateOnNewDocument', { source: `
    // Keep carousel timers from advancing between style capture and screenshot.
    window.setInterval = () => 0;
    sessionStorage.setItem('techstore.auth', ${JSON.stringify(JSON.stringify(session))});
    document.addEventListener('DOMContentLoaded', () => {
      const style=document.createElement('style'); style.textContent='* { caret-color: transparent !important; }'; document.head.append(style);
    });
  ` });
  const cases = [
    ['home', '/', '#home-hero-title'], ['home-category', '/?danhMuc=laptop', '#danh-muc-laptop-title'],
    ['catalog', '/san-pham', '.catalog-results[aria-busy="false"]'],
    ['product', '/san-pham/101', '#product-detail-title'], ['product-out-of-stock', '/san-pham/102', '#product-detail-title'],
    ['login', '/dang-nhap', '#auth-email'], ['register', '/dang-ky', '#auth-fullName'],
    ['cart', '/gio-hang', '.cart-item'], ['checkout', '/dat-hang', '#checkout-title'],
    ['profile', '/ho-so', '.profile-card input:not(:disabled)'],
    ['orders', '/don-hang-cua-toi', '.my-order-card'], ['order-detail', '/don-hang-cua-toi/128', '.my-order-items'],
    ['admin-orders', '/admin', '.admin-orders-table tbody tr'], ['admin-categories', '/admin/danh-muc', '.category-table tbody tr'],
    ['admin-products', '/admin/san-pham', '.product-table tbody tr'], ['admin-users', '/admin/nguoi-dung', '.admin-users-table tbody tr'],
    ['integration', '/lien-he', '#integration-title'],
  ];

  async function capture(name) {
    await evaluate(`document.fonts.ready.then(() => Promise.all([...document.images].map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); })))`);
    // Header cart feedback lasts 650 ms; capture after transient UI has settled.
    await pause(800);
    await evaluate(`(async () => {
      for (const animation of document.getAnimations()) {
        if (!Number.isFinite(animation.effect.getComputedTiming().endTime)) {
          animation.pause(); animation.currentTime = 0; await animation.ready;
          try { animation.commitStyles(); } catch { /* A pseudo-element has no inline style target. */ }
        }
        animation.cancel();
      }
      if (!document.getElementById('visual-freeze')) {
        const style=document.createElement('style'); style.id='visual-freeze';
        style.textContent='*,::before,::after,::backdrop { animation: none !important; transition: none !important; caret-color: transparent !important; }';
        document.head.append(style);
      }
      document.activeElement?.blur();
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    })()`);
    await pause(30);
    const styles = await evaluate(`(() => {
      const properties = ['display','position','width','height','min-width','max-width','padding','gap','grid-template-columns','flex-direction','align-items','justify-content','font-family','font-size','font-weight','line-height','letter-spacing','color','background-color','border','border-radius','box-shadow','overflow','scrollbar-width','scrollbar-color','opacity','transform'];
      return [...document.querySelectorAll('body *')].filter(el => !['SCRIPT','STYLE','LINK'].includes(el.tagName)).map(el => {
        const style=getComputedStyle(el), rect=el.getBoundingClientRect();
        return { tag:el.tagName, class:el.getAttribute('class'), box:[rect.x,rect.y,rect.width,rect.height].map(n=>Math.round(n*100)/100), style:Object.fromEntries(properties.map(p=>[p,style.getPropertyValue(p)])) };
      });
    })()`);
    const screenshot = await call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: (await call('Page.getLayoutMetrics')).cssContentSize.width, height: (await call('Page.getLayoutMetrics')).cssContentSize.height, scale: 1 } });
    const output = join(directory, baseline ? 'before' : 'after', name);
    await writeFile(output + '.png', Buffer.from(screenshot.data, 'base64'));
    await writeFile(output + '.json', JSON.stringify(styles));
    if (!baseline) {
      const comparison = await compareCapture(directory, name);
      comparisons.push(comparison);
      if (comparison.failed) failures.push(comparison);
    }
    count++;
  }

  const widths = process.env.VISUAL_WIDTHS ? process.env.VISUAL_WIDTHS.split(',').map(Number) : [1366, 1024, 768, 360, 320];
  assert.ok(widths.every(width => Number.isInteger(width) && width >= 320 && width <= 3840), 'Visual widths must be 320–3840 px');
  for (const width of widths) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    for (const [name, path, selector] of cases) {
      cartItems.clear();
      for (const product of navigationProducts.slice(0, 2)) cartItems.set(product.id, { productId: product.id, productSlug: String(product.id), productTitle: product.name, imageUrl: product.imageUrl, unitPrice: product.price, stock: 8, quantity: 1, isAvailable: true });
      await navigatePage(path, `document.querySelector(${JSON.stringify(selector)})`);
      if (name === 'home') await waitFor("document.querySelector('#danh-muc-laptop-title')");
      if (name === 'profile') await waitFor("document.querySelector('.profile-card input')?.value === 'Nguyễn Văn An'");
      await capture(`${name}-${width}`);
      if (name === 'catalog') {
        await click('.product-filter-trigger');
        await waitFor("document.querySelector('.product-filter-dialog').open");
        await capture(`filter-open-${width}`);
        await evaluate("document.querySelector('.product-filter-dialog').close()");
        await evaluate("document.querySelectorAll('img.product-image').forEach(image => { image.src = '/missing-image.png'; })");
        await waitFor("document.querySelector('.catalog-grid .image-placeholder')");
        await capture(`catalog-missing-images-${width}`);
      }
      if (name === 'product') {
        await click('.pd-review-write');
        await waitFor("document.querySelector('#pd-review-dialog')?.open");
        await capture(`review-dialog-${width}`);
        await evaluate("document.querySelector('#pd-review-form').requestSubmit()");
        await waitFor("document.querySelector('#pd-review-rating-error')");
        await capture(`review-errors-${width}`);
      }
      if (name === 'cart' || name === 'checkout') {
        await evaluate("document.querySelectorAll('.cart-product-image img').forEach(image => { image.src = '/missing-image.png'; })");
        await waitFor("document.querySelector('.cart-product-image .image-placeholder')");
        await capture(`${name}-missing-images-${width}`);
      }
      if (name === 'home') {
        if (width < 1024) await click('.mobile-menu-toggle');
        await click('.category-toggle');
        await waitFor("document.querySelector('#category-trigger-42')");
        await click('#category-trigger-42');
        await waitFor("document.querySelector('#category-panel-42 .category-filter-group-brands a')");
        await capture(`category-menu-${width}`);
      }
      if (name === 'register') {
        await evaluate("document.querySelector('.auth-card form').requestSubmit()");
        await waitFor("document.querySelector('[aria-invalid=true]')");
        await capture(`register-errors-${width}`);
      }
      if (name === 'admin-categories') {
        await evaluate("[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Thêm danh mục')).click()");
        await waitFor("document.querySelector('.category-form')");
        await capture(`admin-category-form-${width}`);
      }
      if (name === 'admin-products') {
        await evaluate("[...document.querySelectorAll('button')].find(button=>button.textContent.includes('Thêm sản phẩm')).click()");
        await waitFor("document.querySelector('.product-form')");
        await capture(`admin-product-form-${width}`);
      }
      if (name === 'admin-orders') {
        await click('.admin-orders-table .admin-text-button');
        await waitFor("document.querySelector('.admin-order-dialog').open");
        await capture(`admin-order-dialog-${width}`);
      }
    }
    console.log(`Captured visual ${baseline ? 'baseline' : 'comparison'}: ${width}px (${count} captures)`);
  }
  await writeFile(join(directory, 'report.json'), JSON.stringify({ mode: baseline ? 'baseline' : 'compare', captures: count, failures, comparisons }, null, 2));
  assert.deepEqual(runtimeErrors, [], 'No browser runtime errors');
  assert.equal(failures.length, 0, `${failures.length} visual differences; see ${join(directory, 'report.json')}`);
  console.log(`PASS visual ${baseline ? 'baseline' : 'regression'}: ${count} captures${baseline ? '' : ', exact computed styles and no perceptible image differences'}`);
}

if (process.argv.includes('--compare-existing') && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await compareSavedVisuals(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
}
