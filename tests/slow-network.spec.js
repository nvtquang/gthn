// @ts-check
const { test, expect } = require('@playwright/test');

// Mạng chậm (CDP): 1.6 Mbps, RTT 150ms, CPU 4x — LCP phải < 3.5s; màn đầu ≤ 12 request, 0 bên thứ ba, ≤ 200KB
test('mạng chậm: LCP < 3.5s, màn đầu ≤ 12 request và ≤ 200KB, 0 bên thứ ba', async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium' || info.project.name !== 'pixel-7', 'chỉ chạy trên Chromium mobile (pixel-7)');
  // throttle CPU 4x chỉ chính xác khi máy rảnh: chạy riêng bằng `npm run test:perf`
  test.skip(!process.env.PERF, 'đặt PERF=1 (npm run test:perf) để chạy');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const bytes = new Map();
  cdp.on('Network.loadingFinished', e => bytes.set(e.requestId, e.encodedDataLength));
  const urls = new Map();
  let t0 = 0;
  cdp.on('Network.requestWillBeSent', e => { if (!t0) t0 = e.timestamp; urls.set(e.requestId, { u: e.request.url, t: (e.timestamp - t0) * 1000 }); });
  await page.addInitScript(() => {
    window.__lcp = 0; window.__fcp = 0;
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__fcp = e.startTime; }).observe({ type: 'paint', buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForTimeout(1500);
  const { lcp, fcp } = await page.evaluate(() => ({ lcp: window.__lcp, fcp: window.__fcp }));
  const all = [...urls].filter(([id]) => bytes.has(id)).map(([id, r]) => ({ ...r, b: bytes.get(id), p: r.u.replace(/^https?:\/\/localhost:4173/, '') }));
  // Màn đầu theo Mục 12: HTML + CSS + JS + ảnh hero mobile + 2 font preload + vân giấy + logo
  const CORE = [/^\/$/, /main\.css/, /main\.js/, /hero-m-/, /be-vietnam-pro-400/, /playfair-display-700\.woff2/, /paper\.webp/, /logo-mcbooks/];
  const core = all.filter(r => CORE.some(re => re.test(r.p)));
  const coreKB = core.reduce((s, r) => s + r.b, 0) / 1024;
  // request màn đầu = mọi request trừ tài nguyên chỉ dùng dưới màn hình (font chữ Hán của trang sách mẫu, con dấu lazy, icon form/bài tập).
  // Font Noto tải sớm vì content-visibility render trước các article trong khoảng 150% viewport — không thuộc màn đầu.
  const BELOW = [/noto-serif-sc/, /seal-/, /tzg\.svg/, /chevron\.svg/, /tick\.svg/, /gallery\//, /original\/(?!logo)/, /wards/];
  const first = all.filter(r => !BELOW.some(re => re.test(r.p)));
  console.log(`LCP ${Math.round(lcp)}ms · màn đầu ${coreKB.toFixed(1)}KB (${core.length} file) · ${first.length} request màn đầu · tổng tới load ${all.length} request`);
  all.forEach(r => console.log(`  ${String(Math.round(r.t)).padStart(5)}ms ${(r.b / 1024).toFixed(1).padStart(6)}KB ${r.p}`));
  expect(lcp).toBeLessThan(3500);
  expect(all.filter(r => !r.u.startsWith('http://localhost')), 'bên thứ ba').toEqual([]);
  expect(core.length).toBe(8);
  expect(coreKB).toBeLessThanOrEqual(200);
  expect(first.length).toBeLessThanOrEqual(12);
});
