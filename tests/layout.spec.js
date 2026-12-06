// @ts-check
const { test, expect } = require('@playwright/test');
const { DESKTOP, watch, scrollThrough, REQUIRED } = require('./helpers');

const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560];
const FONTS = ['Be Vietnam Pro', 'Playfair Display', 'Ma Shan Zheng', 'Noto Serif SC Sub'];

// Project desktop quét đủ 14 bề rộng; project thiết bị chạy ở viewport thật của thiết bị
for (const width of WIDTHS) {
  test(`bố cục @ ${width}px`, async ({ page }, info) => {
    const desktop = DESKTOP.includes(info.project.name);
    test.skip(!desktop && width !== WIDTHS[0], 'thiết bị: chỉ chạy một lần ở viewport gốc');
    if (desktop) await page.setViewportSize({ width, height: width < 700 ? 800 : 900 });
    const w = page.viewportSize().width;
    const problems = watch(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    await scrollThrough(page);

    const r = await page.evaluate(async fonts => {
      const img = document.querySelector('.hero-img');
      await document.fonts.ready;
      return {
        sw: document.documentElement.scrollWidth, iw: innerWidth,
        hero: { w: img.naturalWidth, src: img.currentSrc },
        fonts: Object.fromEntries(fonts.map(f => [f, document.fonts.check(`16px "${f}"`, '汉')])),
      };
    }, FONTS);
    expect(r.sw, 'không có cuộn ngang').toBeLessThanOrEqual(r.iw);
    expect(r.hero.w).toBeGreaterThan(0);
    expect(r.hero.src).toContain(w <= 640 ? 'hero-m-' : 'hero-');
    if (w > 640) expect(r.hero.src).not.toContain('hero-m-');
    for (const f of FONTS) expect(r.fonts[f], `font ${f}`).toBe(true);
    expect(problems).toEqual([]);

    await page.screenshot({ path: `tests/screenshots/${info.project.name}-${w}.png`, fullPage: true, scale: 'css' });
  });
}

test('mọi liên kết #… trỏ tới id có thật; tiêu đề không bị header che', async ({ page }) => {
  await page.goto('/');
  const missing = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')]
    .map(a => a.getAttribute('href').slice(1)).filter(id => id && !document.getElementById(id)));
  expect(missing).toEqual([]);

  for (const id of ['gioi-thieu', 'doc-thu', 'uu-dai']) {
    await page.evaluate(id => { const a = document.createElement('a'); a.href = '#' + id; document.body.append(a); a.click(); a.remove(); }, id);
    // cuộn mượt + bước hiệu chỉnh vị trí: chờ tới khi ổn định
    const gap = () => page.evaluate(id => document.querySelector(`#${id} h2`).getBoundingClientRect().top - document.querySelector('#hd').getBoundingClientRect().bottom, id);
    await expect.poll(gap, { message: `#${id}`, timeout: 6000 }).toBeGreaterThanOrEqual(0);
    // đỉnh section dừng đúng scroll-padding-top + scroll-margin-top (sai số 4px)
    const drift = () => page.evaluate(id => {
      const s = document.getElementById(id), px = (el, p) => parseFloat(getComputedStyle(el)[p]) || 0;
      return Math.abs(s.getBoundingClientRect().top - px(document.documentElement, 'scrollPaddingTop') - px(s, 'scrollMarginTop'));
    }, id);
    await expect.poll(drift, { message: `#${id} dừng đúng vị trí`, timeout: 6000 }).toBeLessThanOrEqual(4);
  }
});

test('không chồng lấn ngoài ý muốn ở 320px', async ({ page }, info) => {
  test.skip(!DESKTOP.includes(info.project.name), 'chỉ cần chạy trên project desktop (đặt viewport 320)');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const overlaps = await page.evaluate(async () => {
    const hit = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
    const groups = [
      [...document.querySelectorAll('.mist-btns .btn')],
      [...document.querySelectorAll('.order .fld, .order .cb, .order .sum, #f-submit')],
      [...document.querySelectorAll('.cb-name, .cb-pr')],
      [document.querySelector('.scta-p'), document.querySelector('.scta .btn')],
    ];
    const out = [];
    // hiện thanh CTA để đo
    document.querySelector('#scta').classList.add('is-on');
    for (const g of groups) {
      const rects = g.map(el => el.getBoundingClientRect());
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
        if (g[i].contains(g[j]) || g[j].contains(g[i])) continue;
        if (hit(rects[i], rects[j])) out.push(`${g[i].className} × ${g[j].className}`);
      }
      for (const r of rects) if (r.left < 0 || r.right > innerWidth) out.push('tràn mép: ' + r.left + '–' + r.right);
    }
    return out;
  });
  expect(overlaps).toEqual([]);
});

test('đủ số lượng phần tử và mọi chuỗi nội dung bắt buộc', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#noi-dung article')).toHaveCount(8);
  await expect(page.locator('#doc-thu .book')).toHaveCount(6);
  await expect(page.locator('input[name="san_pham_combo"]')).toHaveCount(5);
  await expect(page.locator('.perks li')).toHaveCount(5);
  await expect(page.locator('#f-state option')).toHaveCount(35);
  await expect(page).toHaveTitle('Giáo trình Hán ngữ phiên bản 3 – Trọn bộ 6 quyển | MCBooks');
  const text = await page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));
  const missing = REQUIRED.filter(s => !text.includes(s));
  expect(missing).toEqual([]);
  for (let n = 1; n <= 6; n++) expect(text).toContain(`QUYỂN ${n}`);
});
