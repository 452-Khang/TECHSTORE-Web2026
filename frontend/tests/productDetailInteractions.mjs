import assert from 'node:assert/strict';

export async function runProductDetailInteractions({
  call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow, screenshot, setExtendedDetail,
}) {
  const openDetail = () => navigatePage('/san-pham/101', "document.querySelector('#product-detail-title')");
  const selectedImage = () => evaluate("[...document.querySelectorAll('.pd-thumbnails button')].findIndex(button => button.getAttribute('aria-pressed') === 'true')");
  const viewportHeight = () => evaluate("document.querySelector('.pd-description-viewport').getBoundingClientRect().height");

  setExtendedDetail(false);
  await openDetail();
  assert.equal(await evaluate("document.querySelector('.pd-gallery-arrow')"), null, 'A single image needs no navigation');
  assert.equal(await evaluate("document.querySelector('.pd-description-toggle')"), null, 'Short descriptions need no expansion button');
  assert.equal(await viewportHeight(), 320);
  assert.equal(await evaluate("document.querySelector('.detail-description strong').textContent"), 'nội dung giàu định dạng');
  assert.equal(await evaluate("document.querySelector('.detail-description img')"), null);
  assert.equal(await evaluate("Boolean(window.__productDetailXss)"), false);

  setExtendedDetail(true);
  await openDetail();
  await waitFor("document.querySelector('.pd-description-toggle')");
  assert.equal(await evaluate("document.querySelectorAll('.pd-gallery-arrow').length"), 2);
  assert.equal(await selectedImage(), 0);
  await click('.pd-gallery-next');
  await waitFor("document.querySelector('.pd-thumbnails button:nth-child(2)').getAttribute('aria-pressed') === 'true'");
  assert.equal(await selectedImage(), 1);
  assert.equal(await evaluate("document.querySelector('.detail-product-image').src === document.querySelector('.pd-thumbnails button:nth-child(2) img').src"), true);
  await click('.pd-gallery-prev');
  await waitFor("document.querySelector('.pd-thumbnails button').getAttribute('aria-pressed') === 'true'");
  assert.equal(await selectedImage(), 0);
  await click('.pd-gallery-prev');
  await waitFor("document.querySelector('.detail-image-placeholder')");
  assert.equal(await selectedImage(), 3, 'Previous from the first image wraps to the last');
  await click('.pd-gallery-next');
  await waitFor("document.querySelector('.detail-product-image')");
  assert.equal(await selectedImage(), 0, 'Next from the last image wraps to the first');
  await click('.pd-thumbnails button:nth-child(3)');
  assert.equal(await selectedImage(), 2);
  await evaluate("document.querySelector('.pd-gallery-next').focus()");
  await pressKey('ArrowLeft');
  assert.equal(await selectedImage(), 1);
  await pressKey('ArrowRight');
  assert.equal(await selectedImage(), 2);
  await click('.pd-thumbnails button');
  assert.equal(await evaluate("document.querySelector('.pd-gallery-caption').textContent.includes('1 / 4')"), true);
  console.log('PASS product gallery: arrows, wraparound, thumbnails, keyboard, missing images and single-image fallback');

  for (const width of [1366, 861, 768, 360, 320]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await evaluate('document.fonts.ready');
    await waitFor("document.querySelector('.pd-description-toggle')?.getAttribute('aria-expanded') === 'false'");
    assert.equal(await viewportHeight(), 320);
    assert.equal(await evaluate(`(() => {
      const layout = document.querySelector('.detail-layout').getBoundingClientRect();
      const details = document.querySelector('.pd-details-content').getBoundingClientRect();
      const specifications = document.querySelector('[aria-labelledby="detail-specs-title"]').getBoundingClientRect();
      const description = document.querySelector('.pd-description-section').getBoundingClientRect();
      return details.top >= layout.bottom && Math.abs(details.width - layout.width) < 1
        && (innerWidth >= 768
          ? specifications.right <= description.left && Math.abs(specifications.width - description.width) < 1 && Math.abs(specifications.top - description.top) < 1
          : specifications.bottom <= description.top && Math.abs(specifications.width - description.width) < 1);
    })()`), true, 'Specifications must appear left of the description in equal columns, stacked on mobile');
    assert.equal(await evaluate(`(() => {
      const panel = document.querySelector('.detail-image-panel').getBoundingClientRect();
      const prev = document.querySelector('.pd-gallery-prev').getBoundingClientRect();
      const next = document.querySelector('.pd-gallery-next').getBoundingClientRect();
      return prev.width >= 44 && next.width >= 44 && prev.left >= panel.left && next.right <= panel.right
        && prev.right < next.left && Math.abs((prev.top + prev.height / 2) - (panel.top + panel.height / 2)) < 1;
    })()`), true, 'Navigation must remain on the left and right of the main image');
    await click('.pd-description-toggle');
    await waitFor("document.querySelector('.pd-description-toggle').getAttribute('aria-expanded') === 'true'");
    assert.ok(await viewportHeight() > 320);
    assert.equal(await evaluate("Math.abs(document.querySelector('.pd-description-viewport').getBoundingClientRect().height - document.querySelector('.detail-description').getBoundingClientRect().height) < 1"), true, 'Expanded description must show the entire content');
    assert.equal(await evaluate("document.querySelector('.pd-description-toggle').textContent.trim()"), 'Thu gọn');
    await click('.pd-description-toggle');
    await waitFor("document.querySelector('.pd-description-toggle').getAttribute('aria-expanded') === 'false'");
    assert.equal(await viewportHeight(), 320);
    await assertNoOverflow();
    if (width === 1366 || width === 360) await screenshot(`product-detail-interactions-${width}`);
  }
  console.log('PASS product description: equal columns with specifications on the left, fixed 320px preview, expand/collapse, 320–1366px');

  setExtendedDetail(false);
  await openDetail();
  assert.equal(await evaluate("document.querySelector('.pd-description-toggle')"), null, 'Expansion must reset for a short description');
  assert.equal(await viewportHeight(), 320);
  await navigatePage('/san-pham/102', "document.querySelector('#product-detail-title')");
  assert.equal(await evaluate("document.querySelector('.pd-description-section')"), null, 'Empty descriptions must stay hidden');
  assert.equal(await evaluate("document.querySelector('.pd-gallery-arrow')"), null);
}
