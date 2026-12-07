# Landing page «Giáo trình Hán ngữ phiên bản 3» – MCBooks

Trang tĩnh viết bằng HTML/CSS/JS thuần, không framework, không bước build. Mọi tài nguyên (font, ảnh, SVG) đều nằm trong repo, và khi tải trang không có request nào tới bên thứ ba. Google Maps, Drive và analytics chỉ được tải khi người dùng bấm, hoặc sau tương tác đầu tiên.

```
index.html            toàn bộ nội dung trang
css/main.css          giao diện (mục lục ở đầu file)
js/main.js            tương tác + CONFIG
assets/               font subset, ảnh, SVG, wards.json (phường/xã)
integrations/         google-apps-script.gs – nhận đơn vào Google Sheet
tools/                subset-fonts.py, cjk-chars.txt, fetch-original-images.py
tests/                Playwright, báo cáo Lighthouse, ảnh chụp màn hình
_headers              cache + header bảo mật (Netlify / Cloudflare Pages)
```

## 1. Chạy trên máy

Cần Node.js 18 trở lên.

```bash
npm install
npm run dev            # http://localhost:4173
```

| Lệnh | Việc |
|---|---|
| `npm test` | Toàn bộ test Playwright: 8 project trình duyệt/thiết bị (cài trình duyệt lần đầu: `npx playwright install`) |
| `npm run test:perf` | Test mạng chậm (1.6 Mbps, RTT 150 ms, CPU 4×): LCP, dung lượng và số request màn đầu. Chạy khi máy rảnh |
| `npm run validate` | html-validate |
| `npm run lh` | Lighthouse mobile + desktop, ghi vào `tests/lighthouse/` |
| `npm run dist` | Gom đúng các file cần deploy vào `dist/` |

> **Đo Lighthouse trên máy có phần mềm diệt virus (Kaspersky…):** phần mềm có thể chèn script vào trang và giải nén HTML. Khi đó điểm sẽ thấp sai (Best Practices 81, Performance ~70). Hãy chạy Lighthouse bằng Chrome headless shell của Playwright, vì phần mềm diệt virus không can thiệp vào trình duyệt này:
> ```bash
> # Git Bash; đổi số phiên bản cho khớp thư mục trên máy
> export CHROME_PATH="$LOCALAPPDATA/ms-playwright/chromium_headless_shell-XXXX/chrome-headless-shell-win64/chrome-headless-shell.exe"
> npm run lh
> ```
> Sau khi deploy, nên kiểm tra lại bằng PageSpeed Insights.

## 2. Cấu hình (`js/main.js` → `CONFIG`)

```js
const CONFIG = {
  formEndpoint: '',   // URL Web App Apps Script (mục 3). Để rỗng = chế độ chạy thử
  ga4Id: '',          // ví dụ 'G-XXXXXXX'
  fbPixelId: '',      // ví dụ '1234567890'
  hotlines: ['0971773229'],
  driveIds: { 1: '…', …, 6: '…' },   // file Drive cho «Đọc thử» từng quyển
  minFillMs: 3000,    // chống bot: gửi sớm hơn 3 giây kể từ lúc mở trang thì bỏ qua
  mapEmbed: 'https://www.google.com/maps/embed?pb=…',
};
```

- **Chế độ chạy thử:** khi `formEndpoint` rỗng, form vẫn hiện khối cảm ơn, kèm dòng «Bản chạy thử…», và ghi payload ra `console.info`. Đơn **không** được gửi đi đâu cả.
- **GA4 / Pixel:** chỉ được tải khi có ID, sau tương tác đầu tiên (chạm, phím, cuộn) hoặc sau 4 giây rảnh, nên không ảnh hưởng điểm hiệu năng. Các sự kiện: `click_cta`, `open_preview`, `generate_lead` (Pixel: `Lead`).
- **Có thể ghi đè CONFIG mà không cần sửa file JS**, bằng cách đặt `window.__CONFIG__ = { … }` trong một thẻ `<script>` đứng trước `js/main.js`.
- **Sau khi sửa CSS hoặc JS**, tăng số phiên bản trong `index.html` (`main.css?v=1` → `?v=2`, tương tự với `main.js`), để trình duyệt của khách tải bản mới (cache 1 ngày).

### Tên miền (canonical, Open Graph, sitemap)

Hiện đang dùng tên miền `https://gthn.pages.dev`. Khi đổi tên miền, thay ở tất cả các chỗ sau (tìm chuỗi `gthn.pages.dev`):

- `index.html`: `canonical`, `og:url`, `og:image`, `twitter:image`, và JSON-LD (Product `image`, Organization `logo`)
- `robots.txt`: dòng `Sitemap:`
- `sitemap.xml`: `<loc>`

Sau khi thay, xoá các dòng chú thích `TODO tên miền`.

## 3. Nhận đơn bằng Google Sheet (Apps Script)

1. Tạo một Google Sheet mới (ví dụ «Đơn Giáo trình Hán ngữ»).
2. **Tiện ích mở rộng → Apps Script**. Xoá code mẫu, dán toàn bộ `integrations/google-apps-script.gs`, rồi bấm Lưu.
3. **Deploy → New deployment →** chọn loại **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Bấm Deploy và cấp quyền cho tài khoản Google.
4. Copy **Web app URL** (dạng `https://script.google.com/macros/s/…/exec`) và dán vào `CONFIG.formEndpoint`.
5. Gửi thử một đơn trên trang. Sheet `Don hang` sẽ tự tạo, kèm hàng tiêu đề và 17 cột (thời gian giờ Việt Nam, họ tên, SĐT, địa chỉ, phường/xã, tỉnh, combo, tạm tính, lời nhắn, 5 trường UTM, referrer, URL trang, trình duyệt).

Mỗi lần sửa code Apps Script: **Deploy → Manage deployments → Edit → Version: New version**. URL giữ nguyên.

Form gửi dữ liệu dạng `application/x-www-form-urlencoded` và chờ tối đa 15 giây. Nếu trình duyệt chặn CORS, form tự gửi lại một lần ở chế độ `no-cors` và coi như thành công. Nếu gửi lỗi, form báo lỗi kèm hotline và giữ nguyên dữ liệu khách đã nhập.

## 4. Deploy

Chỉ deploy các file sau: `index.html`, `css/`, `js/`, `assets/`, `robots.txt`, `sitemap.xml`, `_headers`. Lệnh `npm run dist` sẽ gom sẵn chúng vào `dist/`.

**Netlify (kéo-thả):**
1. Chạy `npm run dist`.
2. Vào app.netlify.com → **Add new site → Deploy manually** → kéo thư mục `dist/` vào.

**Cloudflare Pages:**
1. Chạy `npm run dist`.
2. Vào dash.cloudflare.com → **Workers & Pages → Create → Pages → Upload assets** → chọn thư mục `dist/`.
3. Hoặc nối với repo Git: đặt Build command là `npm run dist` và Build output directory là `dist`.

Cả hai nơi đều tự đọc `_headers`:
- `assets/*` được cache 1 năm (`immutable`)
- `css/` và `js/` được cache 1 ngày
- trang chính `no-cache`
- kèm `nosniff` và `Referrer-Policy`

> **Thay ảnh trong `assets/` thì phải đặt tên file mới** (ví dụ `bia-q1-240.webp` → `bia-q1-240-v2.webp`) rồi sửa đường dẫn trong `index.html`. Nếu giữ nguyên tên, trình duyệt của khách đã từng vào trang sẽ tiếp tục hiện ảnh cũ, có thể tới 1 năm.

Cả hai cũng tự nén gzip/brotli: HTML thực tế truyền khoảng 9KB.

Sau khi deploy, gắn tên miền rồi làm theo mục «Tên miền» ở trên.

## 5. Sửa giá và combo

Mỗi combo là một thẻ `<label class="cb">` trong `#order` (`index.html`):

```html
<label class="cb"><input type="checkbox" name="san_pham_combo"
  value="Combo 6 cuốn giáo trình Hán Ngữ pb 3 + Miễn phí ship - 799k (Giá gốc 1tr040k)"
  data-p="799000" data-o="1040000">
  <span class="cb-name">Combo 6 cuốn giáo trình Hán Ngữ pb 3 + Miễn phí ship</span>
  <span class="cb-pr"><b>799k</b> <s><span class="sr-only">Giá gốc </span>1tr040k</s></span></label>
```

| Thuộc tính | Ý nghĩa |
|---|---|
| `value` | Chuỗi gửi vào Sheet (cột `san_pham_combo`) |
| `data-p` | Giá bán (số, đơn vị đồng), dùng để tính «Tạm tính» |
| `data-o` | Giá gốc, dùng để tính «Tiết kiệm» |
| `.cb-name`, `.cb-pr` | Chữ hiển thị |

Khi đổi giá, cập nhật thêm:
- JSON-LD trong `<head>`: `lowPrice`, `highPrice`, `offerCount`
- Các chuỗi kỳ vọng trong `tests/helpers.js` (`REQUIRED`) và `tests/form.spec.js` (tổng `1.028.000đ`, tiết kiệm `310.000đ`, chuỗi combo), để test vẫn khớp

## 6. Thêm chữ Hán

Font chữ Hán (Ma Shan Zheng, Noto Serif SC) chỉ chứa các ký tự được liệt kê trong `tools/cjk-chars.txt`, nên file rất nhẹ (21–58KB). Chữ không có trong danh sách sẽ hiện bằng font hệ thống.

1. Thêm ký tự vào đúng nhóm trong `tools/cjk-chars.txt`:
   - nhóm BRUSH: chữ thư pháp ở tiêu đề, thẻ dọc, mục lục
   - nhóm SERIF: chữ trong các trang sách mẫu
2. Cài công cụ: `pip install fonttools brotli`
3. Chạy `python tools/subset-fonts.py`. Lần đầu script sẽ tải font gốc vào `tools/_src/` (Noto Serif SC khoảng 25MB; thư mục này không đưa vào git).
4. Font mới ghi đè vào `assets/fonts/`. **Đổi tên file** (ví dụ thêm `-v2`) và sửa `@font-face` cùng thẻ preload trong `index.html` và `css/main.css`, vì `assets/` được cache vĩnh viễn trên trình duyệt khách.

## 7. Thay ảnh

- Giữ đúng kích thước và tỉ lệ ảnh cũ. Cập nhật `width`/`height` trong HTML nếu tỉ lệ thay đổi, để trang không bị giật bố cục.
- Dùng định dạng WebP, chất lượng khoảng 70.
  - Ảnh hero desktop: `hero-860/1280/1920.webp` (tỉ lệ 1920×710)
  - Ảnh hero mobile: `hero-m-600/750/900.webp` (tỉ lệ 900×990). Đây là phần tử LCP, nên giữ bản 900 dưới khoảng 65KB.
- **Luôn đặt tên file mới** (ví dụ `hero-1920-v2.webp`) và sửa mọi chỗ tham chiếu (`<picture>`, thẻ preload ở `<head>`, `srcset`). Nếu chỉ ghi đè file cũ, khách đã từng vào trang sẽ tiếp tục thấy ảnh cũ trong tối đa 1 năm.
- Ảnh sách thật (`assets/img/original/`) có thể tải lại bằng `python tools/fetch-original-images.py`.

## 8. Checklist kiểm tra trên máy thật

Kiểm tra trên từng môi trường sau trước khi chạy quảng cáo:

| Môi trường | Ghi chú |
|---|---|
| iPhone – Safari | |
| Android – Chrome | |
| **Trình duyệt trong app Facebook** (iOS và Android) | Nguồn traffic quảng cáo chính |
| **Trình duyệt trong app Zalo** (iOS và Android) | |
| Windows – Chrome và Edge | |
| macOS – Safari | |

Với mỗi môi trường, kiểm tra các việc sau:

- [ ] Trang mở nhanh. Ảnh bìa và chữ Hán hiển thị đúng font, không có ô vuông.
- [ ] Menu (mobile) mở và đóng được. Bấm từng mục thì trang cuộn tới đúng chỗ, tiêu đề không bị header che.
- [ ] «Đọc thử»: bấm từng quyển 1–6 → sách Drive hiện được. Bấm nút «Mở trong Google Drive» hoạt động. Đóng dialog bằng nút ✕.
- [ ] «Xem trang thật trong sách» và gallery «Ảnh chụp sách thật»: mở ảnh, chuyển ảnh, đóng.
- [ ] Thanh «ĐẶT MUA NGAY» dính đáy (mobile): hiện khi cuộn qua ảnh bìa, ẩn khi tới phiếu đặt hàng. Thanh không che nút, và không bị thanh Home của iPhone che.
- [ ] Phiếu đặt hàng:
  - Chọn tỉnh → danh sách phường/xã hiện ra.
  - Tích combo → «Tạm tính» và «Tiết kiệm» đúng.
  - Bàn phím số hiện khi nhập SĐT.
- [ ] **Gửi một đơn thật** → khối cảm ơn hiện ra, và đơn xuất hiện trong Google Sheet với đủ cột, SĐT giữ số 0 ở đầu, UTM đúng khi mở bằng link có `?utm_source=…`.
- [ ] «Xem bản đồ» → bản đồ hiện ra. «Mở Google Maps» mở đúng địa điểm.
- [ ] Bấm số hotline thì mở trình gọi điện. Bấm email thì mở trình thư.

## 9. Kết quả kiểm thử (lần đo gần nhất)

| | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Mobile (giả lập 4G chậm) | 100 (dao động 94–100) | 100 | 100 | 100 | 1.9 s | 20 ms (10–270 ms tùy tải máy) | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0.001 |

| File | Raw | Gzip | Ngân sách |
|---|---|---|---|
| `index.html` | 35.2 KB | 8.9 KB | ≤ 32 KB / ≤ 10 KB (raw vượt, xem dưới) |
| `css/main.css` | 34.1 KB | 8.9 KB | ≤ 36 KB / ≤ 9 KB |
| `js/main.js` | 21.0 KB | 8.0 KB | ≤ 22 KB / ≤ 8 KB |
| Màn đầu mobile (HTML + CSS + JS + hero + 2 font + vân giấy + logo) | | 165 KB | ≤ 200 KB |
| Số request màn đầu | | 12, 0 bên thứ ba | ≤ 12 |

HTML raw vượt ngân sách vì bản thân nội dung đã nặng: 6 trang sách mẫu dựng bằng HTML thật, có chữ Hán, pinyin và bảng từ vựng, chiếm khoảng 16KB. Kích thước thực tế truyền qua mạng (gzip/brotli) chỉ khoảng 9KB.

Ảnh chụp toàn trang của mọi project và bề rộng được tạo vào `tests/screenshots/` khi chạy `npm test`. Các ảnh này không đưa vào git.
