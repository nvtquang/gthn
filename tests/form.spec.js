// @ts-check
const { test, expect } = require('@playwright/test');

const ENDPOINT = 'http://localhost:4173/__order';

/** Mở trang với cấu hình ghi đè (bỏ ngưỡng chống bot 3 giây cho test) */
async function open(page, cfg = {}) {
  await page.addInitScript(c => { window.__CONFIG__ = c; }, { minFillMs: 0, ...cfg });
  await page.goto('/');
  await page.locator('#order').scrollIntoViewIfNeeded();
}

async function fillValid(page) {
  await page.fill('#f-name', 'Nguyễn Văn A');
  await page.fill('#f-phone', '0986 066 630');
  await page.fill('#f-address', 'Số 1 ngõ 2 phố Huế');
  await page.selectOption('#f-state', 'Thành phố Hà Nội');
  await expect.poll(() => page.locator('#f-ward option').count()).toBeGreaterThan(100);
  await page.selectOption('#f-ward', 'Phường Ba Đình');
  await page.locator('.cb', { hasText: 'Combo 6 cuốn' }).click();
  await page.locator('.cb', { hasText: 'Tập 1 pb 3' }).click();
}

test('submit khi để trống: hiện đủ lỗi, focus ô đầu tiên', async ({ page }) => {
  await open(page);
  await page.locator('#f-submit').click();
  for (const k of ['name', 'phone', 'address', 'state', 'ward', 'combo']) await expect(page.locator('#e-' + k)).toBeVisible();
  await expect(page.locator('#e-name')).toHaveText('Vui lòng nhập họ và tên');
  await expect(page.locator('#e-combo')).toHaveText('Vui lòng chọn ít nhất 1 combo');
  await expect(page.locator('#f-name')).toBeFocused();
  await expect(page.locator('#f-name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#f-name')).toHaveAttribute('aria-describedby', 'e-name');
});

test('số điện thoại: từ chối số sai, chấp nhận và chuẩn hóa số đúng', async ({ page }) => {
  await open(page, { formEndpoint: ENDPOINT });
  for (const bad of ['0123456789', '098606663', 'abc', '0986-066-6301']) {
    await page.fill('#f-phone', bad);
    await page.locator('#f-name').focus();
    await expect(page.locator('#e-phone'), bad).toHaveText('Số điện thoại chưa đúng (10 số, bắt đầu bằng 03/05/07/08/09)');
  }
  for (const [good, norm] of [['0986 066 630', '0986066630'], ['+84986066630', '0986066630'], ['0395.565.628', '0395565628']]) {
    await page.fill('#f-phone', good);
    await page.locator('#f-name').focus();
    await expect(page.locator('#e-phone'), good).toBeHidden();
  }
  // kiểm tra chuẩn hóa qua payload
  let body = '';
  await page.route('**/__order', r => { body = r.request().postData() || ''; return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await fillValid(page);
  await page.fill('#f-phone', '+84986066630');
  await page.locator('#f-submit').click();
  await expect(page.locator('.thanks')).toBeVisible();
  expect(new URLSearchParams(body).get('phone')).toBe('0986066630');
});

test('tỉnh/thành → phường/xã', async ({ page }) => {
  await open(page);
  await expect(page.locator('#f-ward')).toBeDisabled();
  await page.selectOption('#f-state', 'Thành phố Hà Nội');
  await expect.poll(() => page.locator('#f-ward option').count()).toBeGreaterThan(100);
  await page.selectOption('#f-ward', 'Phường Ba Đình');
  await expect(page.locator('#f-ward')).toHaveValue('Phường Ba Đình');
  const before = await page.locator('#f-ward option').nth(1).textContent();
  await page.selectOption('#f-state', 'Tỉnh Cà Mau');
  await expect.poll(() => page.locator('#f-ward option').nth(1).textContent()).not.toBe(before);
  await expect(page.locator('#f-ward')).toHaveValue('');
});

test('tạm tính: combo 6 cuốn + combo Tập 1', async ({ page }) => {
  await open(page);
  await expect(page.locator('#sum-v')).toHaveText('—');
  await page.locator('.cb', { hasText: 'Combo 6 cuốn' }).click();
  await page.locator('.cb', { hasText: 'Tập 1 pb 3' }).click();
  await expect(page.locator('#sum-v')).toHaveText('1.028.000đ');
  await expect(page.locator('#sum-s')).toHaveText('Tiết kiệm 310.000đ');
});

test('gửi thành công: khối cảm ơn, payload đủ trường, chuỗi combo gốc', async ({ page }) => {
  let body = '';
  await page.route('**/__order', r => { body = r.request().postData() || ''; return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await open(page, { formEndpoint: ENDPOINT });
  await fillValid(page);
  await page.locator('#f-submit').click();
  await expect(page.locator('.thanks h3')).toHaveText('Đã nhận đơn của bạn!');
  await expect(page.locator('.thanks h3')).toBeFocused();
  await expect(page.locator('.thanks')).toContainText('MCBooks sẽ gọi điện xác nhận đơn hàng qua số 0986066630.');
  const p = new URLSearchParams(body);
  for (const k of ['name', 'phone', 'address', 'ward', 'state', 'san_pham_combo', 'total_estimate', 'message', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'referrer', 'page_url', 'submitted_at', 'user_agent']) {
    expect(p.has(k), k).toBe(true);
  }
  expect(p.get('san_pham_combo')).toBe('Combo 6 cuốn giáo trình Hán Ngữ pb 3 + Miễn phí ship - 799k (Giá gốc 1tr040k) | Combo 2 cuốn giáo trình Hán Ngữ 1&2 - Tập 1 pb 3 - 229k (Giá gốc 298k)');
  expect(p.get('total_estimate')).toBe('1.028.000đ');
  expect(p.get('submitted_at')).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
  // Đặt thêm đơn khác
  await page.getByRole('button', { name: 'Đặt thêm đơn khác' }).click();
  await expect(page.locator('#order')).toBeVisible();
  await expect(page.locator('#sum-v')).toHaveText('—');
});

test('UTM từ URL đi kèm payload', async ({ page }) => {
  let body = '';
  await page.route('**/__order', r => { body = r.request().postData() || ''; return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
  await page.addInitScript(c => { window.__CONFIG__ = c; }, { minFillMs: 0, formEndpoint: ENDPOINT });
  await page.goto('/?utm_source=facebook&utm_campaign=hsk');
  await fillValid(page);
  await page.locator('#f-submit').click();
  await expect(page.locator('.thanks')).toBeVisible();
  expect(new URLSearchParams(body).get('utm_source')).toBe('facebook');
  expect(new URLSearchParams(body).get('utm_campaign')).toBe('hsk');
});

test('lỗi máy chủ 500: báo lỗi kèm hotline, giữ dữ liệu', async ({ page }) => {
  await page.route('**/__order', r => r.fulfill({ status: 500, body: 'err' }));
  await open(page, { formEndpoint: ENDPOINT });
  await fillValid(page);
  await page.locator('#f-submit').click();
  await expect(page.locator('#f-status')).toHaveText('Chưa gửi được đơn. Vui lòng thử lại hoặc gọi 0986066630 / 0395565628.');
  await expect(page.locator('.thanks')).toHaveCount(0);
  await expect(page.locator('#f-name')).toHaveValue('Nguyễn Văn A');
  await expect(page.locator('#f-submit')).toBeEnabled();
});

test('honeypot có giá trị: không gửi request nào', async ({ page }) => {
  let n = 0;
  await page.route('**/__order', r => { n++; return r.fulfill({ status: 200, body: '{"ok":true}' }); });
  await open(page, { formEndpoint: ENDPOINT });
  await fillValid(page);
  await page.evaluate(() => { document.querySelector('#f-website').value = 'spam'; });
  await page.locator('#f-submit').click();
  await page.waitForTimeout(600);
  expect(n).toBe(0);
  await expect(page.locator('.thanks')).toHaveCount(0);
});

test('chế độ chạy thử (chưa có endpoint): vẫn cảm ơn và ghi payload ra console', async ({ page }) => {
  const infos = [];
  page.on('console', m => { if (m.type() === 'info') infos.push(m.text()); });
  await open(page);
  await fillValid(page);
  await page.locator('#f-submit').click();
  await expect(page.locator('.thanks-demo')).toContainText('Bản chạy thử');
  expect(infos.some(t => t.includes('Payload'))).toBe(true);
});
