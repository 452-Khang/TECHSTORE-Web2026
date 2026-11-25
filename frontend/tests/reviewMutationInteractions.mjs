import assert from 'node:assert/strict';

export async function runReviewMutationInteractions({
  call, evaluate, navigatePage, waitFor, click, pressKey, assertNoOverflow, reviewMutationState, setReviewFixtures,
}) {
  const fixtures = [5, 4, 3, 2, 1, 5, 4].map((rating, index) => ({
    id: index + 1, orderItemId: index + 100, userName: 'Nguyễn Văn An', rating,
    comment: 'Sản phẩm tốt, giao hàng nhanh.', createdAt: `2026-11-${24 - index}T10:00:00Z`,
  }));
  const openPage = () => navigatePage('/san-pham/101', "document.querySelector('#danh-gia .pd-review-list')");
  const openAll = async () => {
    await click('.pd-review-load-more');
    await waitFor("document.querySelector('#pd-all-reviews-dialog')?.open");
  };
  const editText = async (text) => evaluate(`(() => {
    const input = document.querySelector('#pd-review-content');
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(input, ${JSON.stringify(text)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
  await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });
  setReviewFixtures(fixtures);
  reviewMutationState.ownedIds = [5];
  reviewMutationState.requests = [];
  await openPage();
  await openAll();
  assert.equal(await evaluate("document.querySelectorAll('.pd-review-owner-actions').length"), 0, 'Guest users must never see edit/delete actions');
  await click('#pd-all-reviews-dialog .pd-review-modal-close');

  await evaluate(`sessionStorage.setItem('techstore.auth', JSON.stringify({ token: 'customer-test-token', user: { fullName: 'Nguyễn Văn An', role: 'customer' } }))`);
  await openPage();
  await openAll();
  await waitFor("document.querySelector('#pd-all-review-5 .pd-review-edit')");
  assert.equal(await evaluate("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-edit').length"), 1, 'Identical display names must not grant ownership of other reviews');
  assert.equal(await evaluate("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-delete').length"), 0, 'Delete must only appear in the edit dialog');
  assert.equal(await evaluate(`(() => {
    const date = document.querySelector('#pd-all-review-5 time').getBoundingClientRect();
    const edit = document.querySelector('#pd-all-review-5 .pd-review-edit').getBoundingClientRect();
    return edit.top >= date.bottom && Math.abs(edit.right - date.right) < 1;
  })()`), true, 'Edit must sit directly below the review date');
  await click('#pd-all-review-5 .pd-review-edit');
  await waitFor("document.querySelector('#pd-review-dialog')?.open");
  assert.equal(await evaluate("document.querySelector('#pd-review-modal-title').textContent"), 'Sửa đánh giá của bạn');
  assert.equal(await evaluate("document.querySelector('#pd-review-content').value"), fixtures[4].comment);
  assert.equal(await evaluate("document.querySelector('#pd-review-form input[type=radio]:checked').value"), '1');
  assert.equal(await evaluate("document.querySelector('#pd-review-content').disabled"), false, 'Existing authors must be able to edit after submitting');
  assert.equal(await evaluate("document.querySelector('#pd-review-dialog .pd-review-delete') !== null"), true);
  await pressKey('Escape');
  await waitFor("!document.querySelector('#pd-review-dialog')");
  assert.equal(await evaluate("document.querySelector('#pd-all-reviews-dialog').open"), true);
  assert.equal(reviewMutationState.requests.length, 0, 'Closing an unchanged edit must not send a request');

  await click('#pd-all-review-5 .pd-review-edit');
  await waitFor("document.querySelector('#pd-review-dialog')?.open");
  const updatedText = 'Sau một thời gian sử dụng, mình rất hài lòng với sản phẩm.';
  await editText(updatedText);
  await click('#pd-review-form input[type=radio][value="5"]');
  reviewMutationState.fail = true;
  await click('#pd-review-form button[type=submit]');
  await waitFor("document.querySelector('.pd-review-submit-error')?.textContent.includes('Vui lòng thử lại')");
  assert.equal(await evaluate("document.querySelector('#pd-review-content').value"), updatedText);
  assert.equal(await evaluate("document.querySelector('#pd-all-review-5 .pd-review-body').textContent"), fixtures[4].comment);
  assert.equal(reviewMutationState.requests.length, 1);
  reviewMutationState.fail = false;
  reviewMutationState.delay = true;
  await click('#pd-review-form button[type=submit]');
  await waitFor("document.querySelector('#pd-review-form button[type=submit]').disabled");
  await click('#pd-review-form button[type=submit]');
  await waitFor("!document.querySelector('#pd-review-dialog')");
  assert.equal(reviewMutationState.requests.length, 2, 'Repeated submit clicks must not create extra updates');
  assert.deepEqual(reviewMutationState.requests.at(-1), { method: 'PUT', id: 5, payload: { rating: 5, comment: updatedText } });
  assert.equal(await evaluate("document.querySelector('#pd-all-review-5 .pd-review-body').textContent"), updatedText);
  assert.equal(await evaluate("document.querySelector('#pd-all-review-5 time').getAttribute('dateTime')"), fixtures[4].createdAt);
  assert.equal(await evaluate("document.querySelector('.pd-review-score strong').textContent"), '4,0');
  assert.equal(await evaluate("document.body.style.overflow"), 'hidden', 'Closing the editor must preserve the underlying modal scroll lock');
  reviewMutationState.delay = false;

  await click('#pd-all-review-5 .pd-review-edit');
  await waitFor("document.querySelector('#pd-review-dialog')?.open");
  await click('#pd-review-dialog .pd-review-delete');
  await waitFor("document.querySelector('#pd-delete-review-dialog')?.open");
  await click('#pd-delete-review-dialog button:not(.pd-review-modal-close):not(.pd-review-confirm-delete)');
  await waitFor("!document.querySelector('#pd-delete-review-dialog')");
  assert.equal(reviewMutationState.requests.length, 2, 'Canceling deletion must leave the review untouched');
  assert.equal(await evaluate("document.querySelector('#pd-review-dialog').open"), true, 'Canceling deletion must return to the editor');
  assert.equal(await evaluate("document.querySelector('#pd-review-content').value"), updatedText);
  await call('Emulation.setDeviceMetricsOverride', { width: 360, height: 800, deviceScaleFactor: 1, mobile: true });
  await click('#pd-review-dialog .pd-review-delete');
  await waitFor("document.querySelector('#pd-delete-review-dialog')?.open");
  reviewMutationState.fail = true;
  await click('.pd-review-confirm-delete');
  await waitFor("document.querySelector('#pd-delete-review-dialog [role=alert]')?.textContent.includes('Vui lòng thử lại')");
  assert.equal(await evaluate("document.querySelector('#pd-all-review-5') !== null"), true);
  reviewMutationState.fail = false;
  reviewMutationState.delay = true;
  await click('.pd-review-confirm-delete');
  await waitFor("document.querySelector('.pd-review-confirm-delete').disabled");
  await pressKey('Escape');
  assert.equal(await evaluate("document.querySelector('#pd-delete-review-dialog')?.open"), true);
  await waitFor("!document.querySelector('#pd-delete-review-dialog') && !document.querySelector('#pd-review-dialog') && !document.querySelector('#pd-all-review-5')");
  assert.equal(reviewMutationState.requests.filter((request) => request.method === 'DELETE').length, 2, 'Deletion is sent once per explicit attempt');
  assert.equal(await evaluate("document.querySelectorAll('#pd-all-reviews-dialog .pd-review-card').length"), 6);
  await waitFor("!document.querySelector('.pd-review-write').disabled");
  assert.equal(await evaluate("document.querySelector('.pd-review-count').textContent"), 'Từ 6 đánh giá');
  assert.equal(await evaluate("document.querySelectorAll('.pd-review-owner-actions').length"), 0);
  await assertNoOverflow();
  await click('#pd-all-reviews-dialog .pd-review-modal-close');
  await waitFor("!document.querySelector('#pd-all-reviews-dialog')");
  assert.notEqual(await evaluate("document.body.style.overflow"), 'hidden');
  reviewMutationState.delay = false;
  reviewMutationState.ownedIds = [1];
  setReviewFixtures([{ ...fixtures[0] }, { ...fixtures[1] }]);
  await openPage();
  await waitFor("document.querySelector('#pd-review-1 .pd-review-edit')");
  assert.equal(await evaluate("document.querySelectorAll('#danh-gia .pd-review-edit').length"), 1);
  await click('#pd-review-1 .pd-review-edit');
  await waitFor("document.querySelector('#pd-review-dialog')?.open");
  assert.equal(await evaluate("document.querySelector('#pd-review-content').disabled"), false);
  await pressKey('Escape');
  await waitFor("!document.querySelector('#pd-review-dialog')");
  await click('#pd-review-1 .pd-review-edit');
  await waitFor("document.querySelector('#pd-review-dialog')?.open");
  await click('#pd-review-dialog .pd-review-delete');
  await waitFor("document.querySelector('#pd-delete-review-dialog')?.open");
  await click('#pd-delete-review-dialog .pd-review-modal-close');
  await waitFor("!document.querySelector('#pd-delete-review-dialog')");
  assert.equal(await evaluate("document.querySelector('#pd-review-1') !== null"), true);
  assert.equal(await evaluate("document.body.style.overflow"), 'hidden', 'Canceling confirmation must retain the editor scroll lock');
  await pressKey('Escape');
  await waitFor("!document.querySelector('#pd-review-dialog')");
  assert.notEqual(await evaluate("document.body.style.overflow"), 'hidden');
  setReviewFixtures([{ ...fixtures[0], comment: 'Nhận xét chi tiết về trải nghiệm sử dụng sản phẩm. '.repeat(60) }]);
  await openPage();
  await waitFor("document.querySelector('#pd-review-1 .pd-review-edit')");
  assert.equal(await evaluate(`(() => {
    const preview = document.querySelector('.pd-review-preview').getBoundingClientRect();
    const edit = document.querySelector('#pd-review-1 .pd-review-edit').getBoundingClientRect();
    const date = document.querySelector('#pd-review-1 time').getBoundingClientRect();
    return edit.top >= date.bottom && edit.bottom <= preview.bottom && edit.top >= preview.top;
  })()`), true, 'Edit below the date must remain visible even when a long comment is clipped');
  await click('#pd-review-1 .pd-review-edit');
  await waitFor("document.querySelector('#pd-review-dialog')?.open");
  await click('#pd-review-dialog .pd-review-delete');
  await waitFor("document.querySelector('#pd-delete-review-dialog')?.open");
  await click('.pd-review-confirm-delete');
  await waitFor("!document.querySelector('#pd-delete-review-dialog') && !document.querySelector('#pd-review-dialog') && document.querySelector('.pd-review-empty')");
  assert.notEqual(await evaluate("document.body.style.overflow"), 'hidden', 'Deleting from the page editor must release all nested scroll locks');
  setReviewFixtures([{ ...fixtures[0] }, { ...fixtures[1] }]);
  await evaluate("sessionStorage.removeItem('techstore.auth')");
  await openPage();
  assert.equal(await evaluate("document.querySelectorAll('.pd-review-owner-actions').length"), 0);
  console.log('PASS own review editing/deletion: authenticated ownership, prefilled editor, errors/retry, confirmation, updated totals, nested dialogs and mobile');
}
