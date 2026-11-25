import assert from 'node:assert/strict';

export async function runProductReviewInteractions({
  call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow, setReviewFixtures,
}) {
  const fixtures = [5, 4, 3, 2, 1, 5, 4].map((rating, index) => ({
    id: index + 1, orderItemId: index + 100, userName: 'Nguyễn Văn An', rating,
    comment: 'Sản phẩm tốt, giao hàng nhanh.', createdAt: `2026-11-${24 - index}T10:00:00Z`,
  }));
  const longComment = 'Nhận xét chi tiết về trải nghiệm sử dụng sản phẩm. '.repeat(60);
  const visibleCount = () => evaluate("Number(document.querySelector('#danh-gia .pd-review-list')?.dataset.visibleCount ?? 0)");
  const openPage = async (reviews = fixtures) => {
    setReviewFixtures(reviews);
    await navigatePage('/san-pham/101', "document.querySelector('#danh-gia .pd-review-list')");
    await evaluate('document.fonts.ready');
  };
  const openAll = async () => {
    await evaluate("document.querySelector('.pd-review-load-more').focus({ preventScroll: true })");
    await click('.pd-review-load-more');
    await waitFor("document.querySelector('#pd-all-reviews-dialog')?.open");
  };

  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  await openPage();
  await waitFor("document.querySelector('#danh-gia .pd-review-list').dataset.visibleCount === '3'");
  assert.equal(await visibleCount(), 3);
  assert.equal(await evaluate("document.querySelectorAll('#danh-gia .pd-review-card').length"), 3);
  assert.equal(await evaluate("document.querySelector('.pd-review-preview').clientHeight <= 420"), true);

  await openPage(fixtures.map((review, index) => index === 2 ? { ...review, comment: longComment } : review));
  await waitFor("document.querySelector('#danh-gia .pd-review-list').dataset.visibleCount === '2'");
  assert.equal(await visibleCount(), 2, 'A long third review must be moved into the full list');
  assert.equal(await evaluate("document.querySelector('#pd-review-3').getAttribute('aria-hidden')"), 'true');
  assert.equal(await evaluate("document.querySelector('#pd-review-3').inert"), true);

  await openPage(fixtures.map((review, index) => index === 0 ? { ...review, comment: longComment } : review));
  await waitFor("document.querySelector('#danh-gia .pd-review-list').dataset.visibleCount === '1'");
  assert.equal(await visibleCount(), 1);
  assert.equal(await evaluate("document.querySelector('.pd-review-preview').clientHeight"), 420);
  await openAll();
  assert.equal(await evaluate("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-card').length"), 7);
  assert.equal(await evaluate("document.querySelector('#pd-all-review-1 .pd-review-body').textContent"), longComment, 'The complete comment must remain available in the dialog');
  assert.equal(await evaluate("document.body.style.overflow"), 'hidden');
  assert.equal(await evaluate("document.querySelector('.pd-all-reviews-content').scrollHeight > document.querySelector('.pd-all-reviews-content').clientHeight"), true);
  assert.equal(await evaluate("(() => { const ids = [...document.querySelectorAll('[id]')].map(node => node.id); return new Set(ids).size === ids.length; })()"), true);
  await pressKey('Escape');
  await waitFor("!document.querySelector('#pd-all-reviews-dialog')");
  assert.equal(await evaluate("document.activeElement.classList.contains('pd-review-load-more')"), true);
  assert.notEqual(await evaluate("document.body.style.overflow"), 'hidden');

  await openPage();
  for (const width of [1366, 768, 360, 320, 1366]) {
    await call('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 768 });
    await waitFor("Number(document.querySelector('#danh-gia .pd-review-list').dataset.visibleCount) > 0");
    const count = await visibleCount();
    assert.ok(count >= 1 && count <= 3);
    assert.equal(await evaluate("document.querySelector('.pd-review-preview').clientHeight <= 420"), true);
    await assertNoOverflow();
    await openAll();
    assert.equal(await evaluate("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-card').length"), 7);
    assert.equal(await evaluate("document.querySelector('#pd-all-reviews-dialog').scrollWidth <= document.querySelector('#pd-all-reviews-dialog').clientWidth"), true);
    await click('#pd-all-reviews-dialog .pd-review-modal-close');
    await waitFor("!document.querySelector('#pd-all-reviews-dialog')");
  }
  await waitFor("document.querySelector('#danh-gia .pd-review-list').dataset.visibleCount === '3'");
  await click('.pd-review-distribution button[aria-label^="5 sao:"]');
  await waitFor("document.querySelector('#danh-gia .pd-review-list').dataset.visibleCount === '2'");
  await openAll();
  assert.equal(await evaluate("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-card').length"), 7, 'Opening all reviews must include ratings excluded by the page filter');
  await evaluate("(() => { const select = document.querySelector('#pd-all-reviews-dialog select[aria-label^=\"Lọc\"]'); select.value = '5'; select.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await waitFor("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-card').length === 2");
  await evaluate("(() => { const select = document.querySelector('#pd-all-reviews-dialog select[aria-label^=\"Lọc\"]'); select.value = ''; select.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await evaluate("(() => { const select = document.querySelector('#pd-all-reviews-dialog select[aria-label^=\"Sắp\"]'); select.value = 'lowest'; select.dispatchEvent(new Event('change', { bubbles: true })); })()");
  await waitFor("document.querySelector('#pd-all-reviews-dialog .pd-review-card').id === 'pd-all-review-5'");
  await evaluate("[...document.querySelectorAll('#pd-all-reviews-dialog select')].at(-1).focus()");
  await pressKey('Tab');
  assert.equal(await evaluate("document.activeElement.classList.contains('pd-review-modal-close')"), true);
  await pressKey('Escape');
  await waitFor("!document.querySelector('#pd-all-reviews-dialog')");
  assert.equal(await visibleCount(), 2, 'Dialog filters must not change the page filter');

  setReviewFixtures([]);
  await navigatePage('/san-pham/101', "document.querySelector('.pd-review-empty')");
  assert.equal(await evaluate("document.querySelector('.pd-review-load-more')"), null);
  assert.equal(await evaluate("document.querySelector('#pd-all-reviews-dialog')"), null);
  console.log('PASS review preview: up to 3 complete cards, fewer for long comments, bounded height, responsive resizing');
  console.log('PASS all reviews dialog: complete comments, independent filters and sorting, scrolling, focus trap, Escape and close button');
}
