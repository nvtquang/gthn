// @ts-check
const { test, expect } = require('@playwright/test');
const { blockThirdParty } = require('./helpers');

const isNarrow = page => page.viewportSize().width < 900;

test.beforeEach(async ({ page }) => { await blockThirdParty(page); });

test('menu mobile: mở, ESC, bấm link thì đóng và cuộn tới mục', async ({ page }) => {
  test.skip(!isNarrow(page), 'menu thu gọn chỉ có ở < 900px');
  await page.goto('/');
  const btn = page.locator('#menu-btn');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(btn).toBeFocused();
  await btn.click();
  await page.locator('#nav a[href="#doc-thu"]').click();
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#doc-thu').getBoundingClientRect().top))).toBeLessThan(120);
});

test('scrollspy: mục lục active khi tới #nd-ngu-phap', async ({ page }) => {
  test.skip(page.viewportSize().width < 1100, 'mục lục chỉ hiện ở ≥ 1100px');
  await page.goto('/');
  await page.evaluate(() => document.querySelector('#nd-ngu-phap').scrollIntoView({ block: 'center' }));
  await expect(page.locator('.toc a[href="#nd-ngu-phap"]')).toHaveClass(/is-active/);
});

test('đọc thử: dialog Drive mở/đóng, iframe tạo và gỡ, focus trả về', async ({ page }) => {
  await page.goto('/');
  const q3 = page.locator('.book[data-quyen="3"]');
  await q3.scrollIntoViewIfNeeded();
  await q3.click();
  const dlg = page.locator('#dlg');
  await expect(dlg).toBeVisible();
  await expect(dlg.locator('iframe')).toHaveAttribute('src', /1mI4NcfE88VZKQ0UsH0FC8e0F4mYp5L2g\/preview/);
  await expect(page.locator('#dlg-t')).toHaveText('Đọc thử · Quyển 3 (第二册 · 上)');
  await page.keyboard.press('Escape');
  await expect(dlg).toBeHidden();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(q3).toBeFocused();
  // Bàn phím: Enter trên nút đang focus mở lại, ESC đóng
  await page.keyboard.press('Enter');
  await expect(dlg.locator('iframe')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(page.locator('iframe')).toHaveCount(0);
  // Tab tới quyển 4 rồi Enter
  await page.keyboard.press('Tab');
  await expect(page.locator('.book[data-quyen="4"]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(dlg.locator('iframe')).toHaveAttribute('src', /1kVpwqHr-IzPBEZjK7uMyikFqXR0S0lqK/);
  await page.keyboard.press('Escape');
});

test('gallery: nút Sau, phím →, bấm ảnh mở lightbox', async ({ page }) => {
  await page.goto('/');
  const track = page.locator('#gal-track');
  await track.scrollIntoViewIfNeeded();
  const left = () => track.evaluate(e => e.scrollLeft);
  await page.locator('#gal-next').click();
  await expect.poll(left).toBeGreaterThan(0);
  const a = await left();
  await track.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(left).toBeGreaterThan(a);
  await page.locator('.gal-it').first().click({ force: true });
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.locator('#dlg-body img')).toHaveAttribute('src', /anh-that-\d\.webp/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#dlg-count')).toContainText('/ 6');
  await page.keyboard.press('Escape');
});

test('bản đồ: bấm «Xem bản đồ» thì iframe xuất hiện', async ({ page }) => {
  await page.goto('/');
  // scrollIntoView chuẩn (WebKit không cuộn tới khối content-visibility bằng scrollIntoViewIfNeeded)
  await page.evaluate(() => document.querySelector('#map-btn').scrollIntoView({ block: 'center' }));
  await page.locator('#map-btn').click();
  const f = page.locator('#map iframe');
  await expect(f).toHaveAttribute('title', 'Bản đồ MCBooks');
  await expect(f).toHaveAttribute('src', /google\.com\/maps\/embed/);
});

test('thanh CTA dính đáy: ẩn ở hero, hiện khi qua hero, ẩn ở phiếu đặt hàng', async ({ page }) => {
  test.skip(!isNarrow(page), 'chỉ có ở < 900px');
  await page.goto('/');
  const bar = page.locator('#scta');
  await expect(bar).not.toHaveClass(/is-on/);
  await page.evaluate(() => document.querySelector('#gioi-thieu').scrollIntoView());
  await expect(bar).toHaveClass(/is-on/);
  await expect(bar).toBeVisible();
  await page.evaluate(() => document.querySelector('#order-w').scrollIntoView({ block: 'center' }));
  await expect(bar).not.toHaveClass(/is-on/);
});

test.describe('giảm chuyển động', () => {
  test.use({ reducedMotion: 'reduce' });
  test('mọi animation/transition đều tắt', async ({ page }) => {
    await page.goto('/');
    await page.locator('.book').first().click();
    const bad = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('*')) {
        for (const pseudo of [null, '::before', '::after']) {
          const cs = getComputedStyle(el, pseudo);
          const anim = cs.animationName !== 'none' && cs.animationDuration.split(',').some(d => parseFloat(d) > 0);
          const tr = cs.transitionDuration.split(',').some(d => parseFloat(d) > 0) && cs.transitionProperty !== 'none';
          if (anim || tr) out.push((el.id || el.className || el.tagName) + (pseudo || ''));
        }
      }
      return out;
    });
    expect(bad).toEqual([]);
  });
});

test.describe('tắt JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('nội dung đọc được, anchor hoạt động, noscript hiện hotline', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h2#gt-h')).toBeVisible();
    await expect(page.locator('.ns')).toContainText('0986066630');
    await expect(page.locator('.ns')).toBeVisible();
    await page.locator('a[href="#uu-dai"]:visible').first().click();
    await expect(page).toHaveURL(/#uu-dai$/);
    await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector('#uu-dai').getBoundingClientRect().top))).toBeLessThan(120);
  });
});
