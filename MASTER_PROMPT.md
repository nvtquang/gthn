# MASTER PROMPT: Landing page "Giáo trình Hán ngữ phiên bản 3", phong cách thủy mặc giấy dó

> **Cách dùng:** giải nén bộ tài nguyên vào một thư mục dự án (file này nằm cùng cấp với `assets/`, `tools/` và `design-source/`). Mở Claude Code tại thư mục đó rồi gõ:
> `Đọc MASTER_PROMPT.md và thực hiện lần lượt từ Giai đoạn 0 đến hết.`

---

## 1. Vai trò và mục tiêu

Bạn đóng vai một front-end engineer có con mắt của người thiết kế sách. Nhiệm vụ là xây dựng landing page bán bộ **Giáo trình Hán ngữ phiên bản 3 (trọn bộ 6 quyển, MCBooks, hợp tác độc quyền với Đại học Ngôn ngữ Bắc Kinh)** để thay trang LadiPage hiện tại: https://giaotrinhhanngu.mcbooks.vn/ver4

- **Giữ nguyên:** toàn bộ nội dung chữ, thứ tự các mục, các nút kêu gọi hành động, form đặt hàng (đủ trường và đủ 5 combo), thông tin liên hệ, bản đồ, 6 bản đọc thử trên Google Drive và bộ 6 ảnh chụp sách thật. Mục 8 có bản nội dung chuẩn đã trích ra.
- **Làm mới:** toàn bộ phần trình bày, theo phong cách **thủy mặc trên giấy dó, mực tàu, son đỏ**. Ảnh bìa `design-source/hero-banner-original.png` là chuẩn phong cách: mọi màu, font và nhịp khoảng trắng đều phải ăn khớp với ảnh này. Ảnh bìa có thể chỉnh sửa để bảm bảo cân đối cho website landing page
- **Kết quả:** một site tĩnh, nhẹ, tải nhanh, cuộn và thao tác mượt, hiển thị đẹp từ màn 320px (iPhone SE) tới màn 2560px.

## 2. Quy tắc bất biến

1. **Nội dung:** dùng đúng văn bản ở Mục 8. Prompt đã chuẩn hóa sẵn chữ hoa, chữ thường và khoảng trắng; ngoài phần đó không được viết lại câu chữ. **Không thêm** testimonial, số học viên, sao đánh giá, đồng hồ đếm ngược, popup "X vừa mua", hay khuyến mãi nào không có trong Mục 8. Riêng phần "trang sách minh họa" (Mục 8.4) là nội dung minh họa đã được quy định sẵn.
2. **Công nghệ:** HTML, CSS và JavaScript thuần (ES2020). Không framework, không thư viện UI, không Tailwind/Bootstrap, không jQuery. Không bắt buộc bước build.
3. **Không có request bên thứ ba khi mở trang.** Google Drive và Google Maps chỉ được tải khi người dùng bấm. Analytics chỉ tải sau tương tác đầu tiên (Mục 11).
4. **Ngân sách hiệu năng** ở Mục 12 là điều kiện nghiệm thu.
5. **WCAG 2.2 AA:** dùng được hoàn toàn bằng bàn phím và trình đọc màn hình.
6. Tuân thủ danh sách **"chống AI-gen"** ở Mục 7. Đây là yêu cầu quan trọng nhất về thẩm mỹ.
7. `lang="vi"`. Chỉ dùng chữ Hán có trong `tools/cjk-chars.txt`, vì font đã được subset theo danh sách này. Khi cần thêm chữ thì sửa danh sách rồi chạy `python tools/subset-fonts.py`.
8. Chỉ dùng một theme sáng (`color-scheme: light`), không làm dark mode, vì phong cách giấy dó là cố định.

## 3. Công nghệ và lý do chọn

**HTML/CSS/JS thuần là lựa chọn nhanh và ổn định nhất cho trang này:**
- Trang chỉ có một màn, không có đăng nhập hay trạng thái phức tạp. Dùng framework (React/Vue/Next) chỉ khiến trình duyệt phải tải và chạy thêm 40–100 KB JS mà người dùng không được gì thêm.
- Với trang tĩnh, tốc độ hiển thị (LCP) chỉ phụ thuộc vào ảnh bìa và 2 file font. Độ mượt khi thao tác (INP) tốt vì gần như không có JS chạy lúc tải. Cuộn mượt vì không có scroll handler nặng (mọi thứ dùng IntersectionObserver).
- Có thể deploy ở bất kỳ đâu: Cloudflare Pages, Netlify, Vercel, GitHub Pages hoặc hosting của MCBooks, chỉ cần kéo-thả thư mục.
- Các công cụ dưới đây chỉ dùng khi phát triển (`devDependencies`), không đi vào site: `@playwright/test` để kiểm thử, `lighthouse` để đo hiệu năng, `html-validate` để kiểm tra HTML.
- Bước minify là tùy chọn: `npx esbuild js/main.js --minify --outfile=dist/js/main.js` và `npx lightningcss --minify css/main.css -o dist/css/main.css`. Chỉ làm khi đã đạt ngân sách mà muốn nhẹ thêm.

**Cấu trúc thư mục cần tạo:**
```
/
├─ index.html
├─ css/main.css                 # 1 file, có mục lục comment theo section
├─ js/main.js                   # 1 file, defer, các module là các hàm init*()
├─ assets/                      # ĐÃ CÓ: ảnh, font, svg, wards.json, css/fonts.css
├─ tools/                       # ĐÃ CÓ: fetch-original-images.py, subset-fonts.py, cjk-chars.txt
├─ design-source/               # ĐÃ CÓ: ảnh bìa gốc (không deploy)
├─ integrations/google-apps-script.gs
├─ tests/
│   ├─ layout.spec.js
│   ├─ interactions.spec.js
│   ├─ form.spec.js
│   └─ screenshots/             # ảnh chụp tự động
├─ playwright.config.js
├─ package.json                 # chỉ devDependencies + scripts
├─ robots.txt · sitemap.xml · _headers
├─ .gitignore                   # node_modules, test-results, tools/_src
└─ README.md
```

## 4. Tài nguyên có sẵn (đều đã tối ưu, dùng trực tiếp)

| File | Dùng ở đâu, dùng thế nào |
|---|---|
| `assets/img/hero-860/1280/1920.webp` (1920×710) | Ảnh bìa cho màn ≥ 641px. Dùng `srcset` + `sizes="100vw"`. Đây là phần tử LCP. |
| `assets/img/hero-m-600/900.webp` (900×990) | Ảnh bìa cho màn ≤ 640px. Bố cục đã được dựng lại theo chiều dọc: tiêu đề ở trên, 6 cuốn sách ở dưới. Đặt trong `<source media="(max-width: 640px)" width="900" height="990">`. |
| `assets/img/books-cutout(-600).webp` | 6 cuốn sách đã tách nền trong suốt. Dùng ở mục Ưu đãi. |
| `assets/img/wall.webp` | Vạn Lý Trường Thành vẽ mực nhạt, cắt ra từ ảnh bìa. Làm nền mờ phía sau ảnh Video bài giảng. |
| `assets/img/paper.webp` (480×480, lặp liền mạch) | Vân giấy dó gần trắng. Luôn dùng `background: url(paper.webp) var(--mau-nen); background-blend-mode: multiply;`. Dùng được cho cả nền giấy lẫn nền giấy đỏ. |
| `assets/img/og-cover.jpg` | Ảnh chia sẻ, 1200×630. |
| `assets/img/apple-touch-icon.png`, `assets/svg/favicon.svg` | Icon. |
| `assets/svg/seal-hanyu-jiaocheng.svg` | Con dấu son 汉语教程, dùng một lần ở footer và một lần ở mục Giới thiệu. |
| `assets/svg/seal-shidu.svg` | Con dấu 试读, đặt cạnh tiêu đề mục Đọc thử. |
| `assets/svg/brush-stroke.svg` | Hình nét bút màu đen, dùng làm `mask` (`-webkit-mask` + `mask`, `mask-size: 100% 100%`) rồi tô màu bằng `background-color`. Dùng làm gạch chân tiêu đề mục và trạng thái active của menu. |
| `assets/svg/mountains.svg` | Dải núi mực ba lớp, đặt ở đầu footer. Dùng làm `background` với `background-size: cover; background-position: bottom`. |
| `assets/css/fonts.css` + `assets/fonts/*` | Font đã subset. Có thể copy nội dung `@font-face` vào đầu `main.css` (sửa lại đường dẫn) hoặc `<link>` riêng. |
| `assets/wards.json` | `[[tênTỉnh, [phường/xã…]], …]`, gồm 34 tỉnh/thành và 3.321 phường/xã theo NQ 202/2025, thứ tự tỉnh giống form gốc. Chỉ fetch khi người dùng chạm vào ô Tỉnh/thành. |

**Ảnh cần tải ở Giai đoạn 0:** `python tools/fetch-original-images.py` (cài trước bằng `pip install pillow` nếu chưa có). Script tạo ra:
- `assets/img/original/`: `bai-khoa`, `tu-moi`, `chu-thich`, `ngu-am`, `ngu-phap`, `tap-viet`, `bai-tap` (ảnh chụp trang sách thật), `video-bai-giang` (laptop có giáo viên), `app-luyen-nghe` (điện thoại), `bo-6-cuon`, `logo-mcbooks.webp/.png`.
- `assets/img/gallery/anh-that-1…6.webp`: 6 ảnh chụp sách thật.

Nếu tải lỗi vì mạng chặn: ghi lại trong báo cáo và dùng phương án dự phòng đã nêu ở từng mục (logo dạng chữ, mockup vẽ bằng CSS, ẩn gallery). Không được để ảnh vỡ hay ô trống.

## 5. Ý tưởng thiết kế: một cuốn sách đóng chỉ mở ra trên giấy dó

Trang được trình bày như một ấn phẩm in thật: có lề sách, có dòng chữ nhỏ chạy ở đầu trang, có số trang, có nhãn giấy đỏ dán lên và con dấu son đóng vào. Hai nguyên lý của tranh thủy mặc chi phối toàn bộ bố cục:
- **Lưu bạch (留白):** chừa khoảng trống có chủ đích. Không lấp đầy mọi chỗ, và mỗi màn hình chỉ có một điểm nhìn chính.
- **Mặc phân ngũ sắc (墨分五色):** dùng 4–5 sắc độ đậm nhạt của mực thay cho nhiều màu. Son đỏ chỉ là điểm nhấn, giống con dấu trên một bức tranh.

### 5.1 Màu (lấy mẫu trực tiếp từ ảnh bìa)

```css
:root{
  color-scheme: light;
  --giay:#F4EEDF;      /* nền chính, lấy ở mép trên ảnh bìa */
  --giay-sang:#FAF6EC; /* "tờ sách" minh họa, phiếu đặt hàng */
  --giay-tram:#EAE2D1; /* dải nền phụ, footer */
  --suong:#D1CABC;     /* màu chân núi ở đáy ảnh bìa, dùng cho dải chuyển ngay dưới hero */
  --muc:#1A1917;       /* tiêu đề, chữ Hán */
  --muc-2:#3B3732;     /* chữ thân, tương phản 10.2:1 trên --giay */
  --muc-3:#645D54;     /* chú thích, meta, ≥ 5:1 trên mọi nền giấy */
  --ke:rgba(26,25,23,.14);  /* đường kẻ mảnh */
  --ke-dam:rgba(26,25,23,.32);
  --son:#B3281F;       /* lấy từ con dấu 第3版 và dòng "ĐẠI HỌC NGÔN NGỮ BẮC KINH" */
  --son-dam:#962018;   /* hover */
  --son-nhat:rgba(179,40,31,.08);
  --chu-tren-son:#F8F2E6;   /* chữ trên nền son, 5.8:1 */
  --bia-tap1:#EFE7D6; --bia-tap2:#D8CFBF; --bia-tap3:#2B2825; /* bìa sách đóng chỉ ở mục Đọc thử */
}
```

Quy tắc dùng màu:
- Son đỏ chiếm khoảng **8–10% diện tích** hoặc ít hơn: chỉ dùng cho nút chính, nhãn giấy đỏ, con dấu, dải Ưu đãi và trạng thái active.
- **Không** dùng màu nào ngoài bảng trên. Không gradient trang trí. Ngoại lệ duy nhất là gradient "sương", từ trong suốt hoặc `--suong` sang màu giấy.
- Chữ màu mực đặt trên nền son chỉ có tương phản 2.7:1, nên **chỉ được dùng cho chữ bút lông trang trí cỡ lớn** và phải gắn `aria-hidden="true"`. Chữ đọc được trên nền son luôn dùng màu `--chu-tren-son`.

### 5.2 Chữ

| Vai trò | Font | Cỡ / dòng |
|---|---|---|
| Tiêu đề mục (h2) | Playfair Display 700 (giống chữ "Giáo trình" trên ảnh bìa) | `clamp(32px, 4.2vw, 52px)` / 1.08, `letter-spacing:-.01em`, `text-wrap: balance` |
| Tiêu đề phụ (h3) | Playfair Display 700; chữ nghiêng 700 dùng tiết chế cho 1–2 cụm, như "Hán ngữ" trên ảnh bìa | `clamp(24px, 2.4vw, 30px)` / 1.15 |
| Chữ thân | Be Vietnam Pro 400 | 17px (mobile 16px) / **1.7** (dấu tiếng Việt cần dòng thoáng). Mỗi dòng tối đa 66ch. |
| Nhãn, nút, meta | Be Vietnam Pro 600 | 14–15px |
| Chữ bút lông (trang trí) | Ma Shan Zheng | 28–72px, luôn `aria-hidden="true"` nếu chỉ lặp lại ý của tiếng Việt |
| Chữ Hán in và pinyin trong trang minh họa | "Noto Serif SC Sub" 400/700 | Chữ Hán 18–22px, pinyin 12–14px |

- Chỉ dùng 4 cỡ chữ chính, không dùng chữ nhỏ hơn 13px.
- Tiêu đề viết hoa đầu câu. Riêng chữ trên nút giữ in hoa như trang gốc ("MUA NGAY", "ĐẶT NGAY"…), `letter-spacing:.06em`.
- Font stack dự phòng: `"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`. Chữ Hán: `"Noto Serif SC Sub", "Songti SC", "SimSun", serif`.
- Chỉ preload 2 font: `be-vietnam-pro-400` và `playfair-display-700`.

### 5.3 Chất liệu và họa tiết

- **Giấy dó:** `body{background:url(../assets/img/paper.webp) var(--giay);background-blend-mode:multiply}`. Không dùng `background-attachment:fixed` vì bị giật trên iOS.
- **Nhãn giấy đỏ (dấu mục):** thay cho dòng "eyebrow" chữ in hoa giãn cách. Mỗi mục lớn có một mảnh giấy đỏ dọc, rộng khoảng 44–56px, nền son trộn vân giấy, trên đó viết 2 chữ Hán bút lông màu mực theo chiều dọc (`writing-mode: vertical-rl`). Mép giấy hơi so le: dùng `clip-path: polygon(...)` lệch 1–2px ở các góc. Thêm bóng mảnh `0 1px 1px rgba(0,0,0,.18)` để trông như được dán lên giấy. Các chữ dùng: 简介 (Giới thiệu), 内容 (Nội dung), 试读 (Đọc thử), 优惠 (Ưu đãi), 联系 (Liên hệ). Trên desktop, nhãn treo ở lề trái của tiêu đề; trên mobile, nhãn nằm ngang (`writing-mode: horizontal-tb`) và nhỏ lại, đặt phía trên tiêu đề.
- **Nét bút:** gạch chân dưới mỗi tiêu đề h2, màu son, rộng 120–180px, cao 10–12px.
- **Con dấu:** dùng tiết chế, mỗi con dấu tối đa 1–2 lần trên toàn trang.
- **Núi mực:** đặt ở đầu footer, cao `clamp(140px, 18vw, 260px)`.
- **Đường kẻ:** dùng hairline 1px màu `--ke`. Kẻ đôi (2 đường 1px cách nhau 3px) cho khung phiếu đặt hàng và khung "tờ sách", giống viền in trong sách cũ.
- **Ô điền tự (田字格):** chỉ dùng trong trang minh họa Luyện viết. Khung đỏ son mảnh, đường chéo và đường giữa vẽ nét đứt, độ đậm 35%.

### 5.4 Thành phần giao diện

- **Nút chính (son):** nền `--son` trộn vân giấy, chữ `--chu-tren-son` Be Vietnam Pro 700, 15px, in hoa, `letter-spacing:.06em`. Padding 14px×28px, `border-radius:2px`. Thêm viền trong mảnh `box-shadow: inset 0 0 0 1px rgba(248,242,230,.35), inset 0 0 0 4px var(--son)` để có hiệu ứng viền in kép. Hover: nền `--son-dam` và `translateY(-1px)`. Focus: `outline:2px solid var(--muc); outline-offset:3px`. Chiều cao tối thiểu 48px.
- **Nút phụ (mực):** nền trong suốt, viền 1px `--muc`, chữ `--muc`. Hover: nền `--muc`, chữ `--giay`.
- **Liên kết trong bài:** chữ màu mực, gạch chân 1px màu son, `text-underline-offset: 4px`.
- **"Tờ giấy" (thay cho card):** nền `--giay-sang` trộn vân giấy, viền 1px `--ke`, `border-radius: 2px`, bóng thấp `0 1px 0 rgba(26,25,23,.05), 0 18px 32px -22px rgba(26,25,23,.35)`. Không dùng bo góc lớn, không dùng bóng mềm loang rộng.
- **Ô nhập liệu:** cao 48px, chữ 16px (tránh iOS tự zoom), nền `--giay-sang`, viền 1px `--ke-dam`, bo 2px. Focus: viền `--son` kèm `box-shadow: 0 0 0 3px var(--son-nhat)`. Nhãn luôn hiển thị phía trên ô (không chỉ dựa vào placeholder). Lỗi: chữ `--son` 14px bên dưới ô, kèm `aria-invalid` và `aria-describedby`.
- **Checkbox combo:** cả dòng là vùng bấm. Ô vuông 22px viền mực; khi tick thì ô được lấp màu son, có dấu tick màu giấy (SVG inline). Dòng đang chọn có nền `--son-nhat` và viền trái 2px màu son, chỉ hiện khi đã chọn.
- **Modal:** dùng `<dialog>`. Trên mobile mở toàn màn hình; trên desktop rộng `min(1000px, 92vw)`, cao `86vh`, nền giấy, thanh tiêu đề có nút đóng 44×44.

### 5.5 Bố cục

- Container tối đa 1200px, padding ngang `max(20px, 5vw)`, lưới 12 cột với `gap: clamp(16px, 2.5vw, 32px)`.
- Bố cục **bất đối xứng như trang sách**: tiêu đề lệch trái và có nhãn giấy đỏ treo ở lề; không căn giữa mọi thứ.
- Khoảng cách dọc giữa các mục: `clamp(72px, 10vw, 136px)`. Trong một mục dùng thang 8 / 12 / 16 / 24 / 32 / 48 / 64.
- `html{scroll-padding-top: 80px}` để tiêu đề không bị header che. Dùng thêm `scrollbar-gutter: stable`.

### 5.6 Chuyển động (tối thiểu, có chủ đích)

1. Nét bút dưới tiêu đề mục "vẽ ra" từ trái sang phải đúng một lần khi tiêu đề vào khung nhìn: `clip-path: inset(0 100% 0 0)` → `inset(0 0 0 0)`, 700ms, `cubic-bezier(.6,.05,.3,1)`.
2. Header chuyển trạng thái khi cuộn (thêm hairline dưới đáy và giảm chiều cao), 200ms.
3. Modal fade 160ms; thanh CTA dính đáy trượt lên/xuống 200ms.

Tất cả tắt khi `prefers-reduced-motion: reduce`. **Không** fade-up hàng loạt khi cuộn, không parallax, không hiệu ứng nghiêng 3D.

## 6. Hành vi chung của trang

- Header dính trên cùng. Các mục có id: `#gioi-thieu`, `#noi-dung`, `#doc-thu`, `#uu-dai`, `#lien-he`.
- Mọi nút "MUA NGAY", "ĐẶT MUA NGAY" và "ĐẶT NGAY" (ngoài nút submit) cuộn mượt tới `#uu-dai`. Không tự focus vào ô nhập trên mobile vì sẽ bật bàn phím.
- Link liên kết "Bỏ qua đến nội dung" là phần tử đầu tiên của `<body>`.

## 7. Danh sách "chống AI-gen"

**KHÔNG được có:**
- Gradient tím, xanh hay neon; glassmorphism, `backdrop-filter`, blob mờ, glow.
- Emoji làm icon; bộ icon chung chung (lucide/heroicons) đặt trong hình tròn màu; dấu ✓ xanh lá trong vòng tròn.
- Card bo góc lớn có bóng mềm lặp khắp nơi; lưới 3 cột feature đều tăm tắp; viền màu nhấn bên trái card.
- Dòng eyebrow chữ in hoa giãn chữ đặt trên mỗi tiêu đề; số thứ tự kiểu 01/02/03; tô màu riêng một chữ trong tiêu đề.
- Nút dạng viên thuốc (pill), nút gradient, hiệu ứng shine chạy qua nút.
- Testimonial, số liệu, sao đánh giá, đồng hồ đếm ngược hay thông báo "vừa mua" bịa ra.
- Hình minh họa stock, 3D, isometric hay vector "corporate".
- Fade-up mọi phần tử khi cuộn; parallax; hover nghiêng thẻ.
- Các font Inter, Poppins, Montserrat, Roboto (cho phần hiển thị); dùng font Trung không chân cho chữ trang trí.
- Căn giữa toàn bộ trang, đối xứng tuyệt đối; khoảng cách đều chằn chặn như template.
- Lorem ipsum, ảnh placeholder, ô xám trống.

**NÊN có:**
- Lề sách, dòng chữ chạy đầu trang, số trang trong "tờ sách"; nhãn giấy đỏ treo lề; chữ Hán viết dọc.
- Kẻ mảnh và kẻ đôi như sách in; bo góc 0–2px nhất quán.
- Vân giấy thật, nét bút thật, con dấu thật (đều có sẵn trong `assets/`).
- Khoảng trống lớn, có chủ đích; mỗi màn hình một điểm nhìn chính.
- Chi tiết nhỏ cho thấy có người làm thật: căn thẳng cột chữ dưới hero với chữ "Giáo trình" trên ảnh bìa, dấu câu tiếng Trung toàn khổ, pinyin đặt trên chữ bằng `<ruby>`.

## 8. Nội dung và bố cục từng mục

> Văn bản trong ngoặc kép « » là nội dung bắt buộc, giữ nguyên từng chữ.

### 8.0 `<head>`
- `<title>`: «Giáo trình Hán ngữ phiên bản 3 – Trọn bộ 6 quyển | MCBooks»
- `meta description`: «Bộ sách học tiếng Trung giúp bạn giao tiếp tiếng Trung thành thạo, chinh phục mọi kì thi»
- Thẻ OG và Twitter: title «Giáo trình Hán ngữ phiên bản 3», ảnh `assets/img/og-cover.jpg` (URL tuyệt đối lấy từ `SITE_URL` trong README, ghi chú TODO để người dùng thay tên miền).
- `theme-color #F4EEDF`, favicon SVG và apple-touch-icon, canonical (TODO tên miền).
- Preload ảnh hero bằng 2 thẻ `<link rel="preload" as="image">`: một thẻ có `media="(max-width:640px)"` với `imagesrcset` của bản mobile, một thẻ có `media="(min-width:641px)"` với `imagesrcset` của bản desktop. Preload 2 font (`crossorigin`).
- JSON-LD: `Product` (name «Giáo trình Hán ngữ phiên bản 3», brand MCBooks, image, `offers: AggregateOffer` với lowPrice 229000, highPrice 799000, priceCurrency VND, offerCount 5) và `Organization` (tên, email, điện thoại, địa chỉ ở 8.7). **Không** thêm aggregateRating.

### 8.1 Header (dính trên cùng)
- Trái: logo MCBooks (`assets/img/original/logo-mcbooks.webp`, cao 30px desktop, 26px mobile), có link về đầu trang. Nếu không có logo thì dùng chữ "MCBooks" Be Vietnam Pro 700.
- Menu: «Chi tiết bộ sách» → `#gioi-thieu` · «Review» → `#doc-thu` · «Ưu đãi» → `#uu-dai` · nút chính nhỏ «MUA NGAY» → `#uu-dai`.
- Cao 68px; khi cuộn đổi thành 60px kèm hairline dưới đáy (dùng một phần tử sentinel và IntersectionObserver, không lắng nghe scroll). Nền giấy hơi đục (`--giay` 96% opacity, không dùng blur).
- Link đang active (theo scrollspy) có nét bút son ở dưới.
- **< 900px:** logo, nút «MUA NGAY» nhỏ và nút menu (hai nét mực ngang, `aria-expanded`, `aria-controls`). Menu mở thành một tờ giấy phủ dưới header, liệt kê 3 link bằng Playfair 24px. Đóng khi bấm link, bấm ESC hoặc bấm ra ngoài; focus quay lại nút menu.

### 8.2 Hero
- `<h1 class="sr-only">Giáo trình Hán ngữ phiên bản 3 – Trọn bộ 6 quyển – Đại học Ngôn ngữ Bắc Kinh</h1>` (ảnh bìa đã có chữ in sẵn).
- `<picture>`: mobile dùng `hero-m-600/900`, desktop dùng `hero-860/1280/1920`. Ảnh tràn hết chiều ngang, có `width`/`height` để không giật layout. Thêm `fetchpriority="high"`, **không** lazy. Alt: «Bìa bộ Giáo trình Hán ngữ phiên bản 3 – trọn bộ 6 quyển, Đại học Ngôn ngữ Bắc Kinh».
- Ngay dưới ảnh là **dải sương**: nền `linear-gradient(var(--suong), var(--giay))` cao khoảng 160px, nối liền với màu đáy ảnh để không lộ vết cắt. Trong dải có:
  - «Phiên bản hợp tác độc quyền cùng Đại học Ngôn ngữ Bắc Kinh» (Playfair 700 italic, `clamp(20px, 2.2vw, 28px)`).
  - Hai nút: «Tìm hiểu thêm» (nút phụ) → `#gioi-thieu` và «MUA NGAY» (nút chính) → `#uu-dai`.
  - Desktop (≥ 1024px): cột chữ thụt trái `padding-left: 15.6vw` để **thẳng hàng với chữ "Giáo trình" trên ảnh bìa**. Mobile: căn trái, padding 20px, hai nút xếp cạnh nhau, mỗi nút rộng 50%.

### 8.3 Giới thiệu (`#gioi-thieu`), nhãn 简介
- h2 «Giới thiệu về bộ sách»
- Khối 1: tiêu đề nhỏ «Bộ sách này phù hợp với ai?» (Be Vietnam Pro 600, 18px), sau đó là đoạn: «Bộ sách phù hợp với người mới bắt đầu học tiếng Trung, sinh viên, người đi làm và những bạn đang chuẩn bị thi HSK, HSKK, thi chuyên Trung và thi THPTQG»
- Khối 2: «Giáo trình được biên soạn thành 3 tập:», sau đó là 3 "cuộn treo", mỗi cuộn là một dải giấy đứng, đầu và cuối có thanh trục màu mực 4px, hai đầu trục bo tròn:
  - chữ bút lông «一», «Tập 1», «Tập 1 gồm 2 quyển thượng và hạ, mỗi quyển có 15 bài»
  - chữ bút lông «二», «Tập 2», «Tập 2 gồm 2 quyển thượng và hạ, mỗi quyển có 10 bài»
  - chữ bút lông «三», «Tập 3», «Tập 3 gồm 2 quyển thượng và hạ, mỗi quyển có 13 bài»
  
  Câu chữ giữ nguyên; con số "15 bài", "10 bài", "13 bài" được nhấn bằng Playfair 700.
- Nút «ĐẶT MUA NGAY» (nút chính, căn trái theo cột chữ).
- Desktop: nhãn treo ở lề; khối 1 chiếm cột 1–5, khối 2 chiếm cột 7–12 với 3 cuộn đứng cạnh nhau. Con dấu 汉语教程 nhỏ (56px) đóng lệch ở góc dưới khối 1.
- Mobile: xếp chồng; 3 cuộn đổi thành 3 hàng ngang (chữ số ở trái, chữ ở phải) để không quá dài.

### 8.4 Nội dung (`#noi-dung`), nhãn 内容
- h2 «Nội dung của cuốn sách»
- **Desktop ≥ 1100px:** lưới 3 phần: (a) **mục lục dính** rộng 200px, `position: sticky; top: 96px`, liệt kê 8 mục, mỗi mục gồm chữ bút lông, tên tiếng Việt và mục đang xem có chữ màu son cùng một ô vuông son 6px; (b) cột chữ; (c) "tờ sách" minh họa.
- **< 1100px:** bỏ mục lục; mỗi mục xếp thành chữ ở trên, tờ sách ở dưới.
- Mỗi mục là một `<article id="nd-…">` gồm: chữ bút lông lớn (48px, `aria-hidden`), h3 tên mục, đoạn nội dung, nút liên kết «Xem trang thật trong sách» (chỉ hiện khi đã có ảnh `original/…`, bấm vào mở ảnh trang thật trong modal) và `<figure>` tờ sách. Hình có `<figcaption class="sr-only">` mô tả kiểu «Trang minh họa phần Bài khóa». Phía trên hoặc dưới mỗi tờ sách có một dòng nhỏ màu `--muc-3`: «Trang minh họa».
- **Định dạng chung của "tờ sách":** nền `--giay-sang` trộn vân giấy, viền kẻ đôi, padding 28px (mobile 18px). Đầu trang có dòng chữ chạy nhỏ: trái «汉语教程 · 第一册», phải tên phần (vd. «课文 Kèwén»). Cuối trang có số trang nhỏ, căn giữa, kiểu «— 12 —». Chữ Hán dùng `lang="zh-Hans"`, pinyin đặt trong `<ruby><rt>`, nghĩa tiếng Việt dùng Be Vietnam Pro 14px màu `--muc-3`. Ở 320px tờ sách phải vừa khung, không được cuộn ngang.

Nội dung của 8 mục, theo đúng thứ tự (chữ thân giữ nguyên văn):

**① `#nd-bai-khoa`: 课文 · «Bài khóa»**
«Các đoạn hội thoại ngắn, câu từ đơn giản, xoay quanh những tình huống quen thuộc trong cuộc sống. Giúp người mới dễ làm quen với mẫu câu và học đến đâu ứng dụng giao tiếp đến đó.»
*Tờ sách:* tiêu đề «第二课 汉语不太难» kèm pinyin «Dì-èr kè · Hànyǔ bú tài nán» và dòng nhỏ «Bài 2 · Tiếng Hán không khó lắm». Bên dưới là hội thoại 4 dòng. Mỗi dòng có nhãn A hoặc B trong ô vuông viền mực 22px, chữ Hán có ruby pinyin, phía dưới là nghĩa tiếng Việt:
- A: 你(nǐ)忙(máng)吗(ma)？ · Bạn có bận không?
- B: 很(hěn)忙(máng)。 · Rất bận.
- A: 汉(Hàn)语(yǔ)难(nán)吗(ma)？ · Tiếng Hán có khó không?
- B: 不(bú)太(tài)难(nán)。 · Không khó lắm.

**② `#nd-tu-moi`: 生词 · «Từ mới»**
«Mỗi cuốn sẽ có khoảng 1600 từ vựng mới được sắp xếp theo tần suất sử dụng cao, với mỗi từ vựng đều có pinyin, nghĩa Hán Việt, nghĩa tiếng Anh, nghĩa tiếng Việt»
«Các từ mới trong từng bài được kết hợp chặt chẽ với câu và ngữ cảnh giúp người học hiểu sâu và sử dụng chính xác. Từ mới ở đây được phân loại theo từng chủ đề cụ thể, giúp bạn mở rộng vốn từ một cách có hệ thống»
*Tờ sách:* bảng từ với các cột: # · Chữ Hán · Pinyin · Từ loại · Hán Việt (chữ in hoa nhỏ) · English · Tiếng Việt
1 忙 máng 形 MANG busy bận · 2 很 hěn 副 NGẬN very rất · 3 汉语 Hànyǔ 名 HÁN NGỮ Chinese tiếng Hán · 4 难 nán 形 NAN difficult khó · 5 太 tài 副 THÁI too, very quá, lắm · 6 不 bù 副 BẤT not, no không · 7 爸爸 bàba 名 BA BA father bố · 8 妈妈 māma 名 MA MA mother mẹ.
Dưới 600px, mỗi từ chuyển thành một khối 2 dòng: dòng 1 là chữ Hán lớn, pinyin và từ loại; dòng 2 là "Hán Việt · English · Tiếng Việt".

**③ `#nd-chu-thich`: 注释 · «Chú thích»**
«Giải thích các khái niệm về ngữ âm, văn hóa, và bối cảnh ngôn ngữ Trung Quốc, giúp người học nắm bắt kiến thức ngôn ngữ và văn hóa đồng thời»
*Tờ sách:* 2 chú thích, mỗi chú thích đánh số bằng một ô tròn viền mực:
1. «“你好”是最常用的问候语。» (pinyin: “Nǐ hǎo” shì zuì chángyòng de wènhòuyǔ.). Bên dưới: "Lời chào thông dụng nhất trong tiếng Hán, dùng được ở mọi lúc, mọi nơi; người được chào cũng đáp lại bằng “你好”."
2. «不» đọc thanh 2 (bú) khi đứng trước âm tiết thanh 4: 不太 bú tài · 不是 bú shì.

**④ `#nd-ngu-am`: 语音 · «Ngữ âm»**
«Hướng dẫn cách phát âm chuẩn của vận mẫu và ghép vần. Giúp chúng ta nhận diện và phân biệt các âm trong tiếng Hoa»
*Tờ sách:*
- (a) «声调 Thanh điệu»: 4 ô cạnh nhau, mỗi ô có một SVG 44×44 vẽ đường thanh điệu bằng nét mực (`stroke-linecap: round`, nét 3px) trên thang 5 vạch mờ: thanh 1 đi 55, thanh 2 đi 35, thanh 3 đi 214, thanh 4 đi 51. Dưới mỗi ô là «mā 妈», «má 麻», «mǎ 马», «mà 骂».
- (b) «韵母 Vận mẫu»: a o e i u ü.
- (c) «拼音表 Bảng ghép vần» 4×4: hàng b p m f, cột a o i u. Nội dung: ba bo bi bu / pa po pi pu / ma mo mi mu / fa fo — fu.

**⑤ `#nd-ngu-phap`: 语法 · «Ngữ pháp»**
«Các cấu trúc ngữ pháp được trình bày từ dễ đến khó, kèm giải thích và ví dụ minh họa cụ thể. Nhờ đó, người mới có thể hiểu cách dùng và vận dụng vào giao tiếp mà không cần học thuộc máy móc.»
*Tờ sách:* tiêu đề «形容词谓语句» kèm dòng «Câu vị ngữ hình dung từ». Công thức gồm 3 ô kẻ mảnh nối bằng dấu +: [主语 · Chủ ngữ] + [很 / 不太] + [形容词 · Hình dung từ]. Ví dụ (ruby pinyin và nghĩa):
- 我很忙。 Wǒ hěn máng. Tôi rất bận.
- 汉语不太难。 Hànyǔ bú tài nán. Tiếng Hán không khó lắm.
- 爸爸妈妈都很好。 Bàba māma dōu hěn hǎo. Bố mẹ đều khỏe.

Ghi chú nhỏ: "Trong câu khẳng định, trước hình dung từ thường có 很; khi đó 很 không nhất thiết mang nghĩa “rất”."

**⑥ `#nd-bai-tap`: 练习 · «Bài tập và luyện viết»**
«Các bài tập đa dạng bao gồm luyện nói, hoàn thành câu, sửa lỗi sai, điền từ và bài đọc giúp củng cố kỹ năng ngôn ngữ, đồng thời rèn luyện trí nhớ và khả năng giao tiếp»
«Phần tập viết để nhớ phần mặt chữ nhanh hơn»
*Tờ sách:*
- (a) «选词填空 Chọn từ điền vào chỗ trống (很 · 太 · 吗)»: ① 汉语难 ___ ？ ② 我 ___ 忙。 ③ 汉语不 ___ 难。 Có nút nhỏ «Xem đáp án»; bấm vào thì đáp án (吗 · 很 · 太) hiện ra bằng mực son, như được viết tay vào chỗ trống. Đây là `<button aria-pressed>`.
- (b) «写字 Tập viết»: một hàng ô điền tự cho mỗi chữ 你, 好, 汉, 语. Ô đầu có chữ mẫu đậm (Ma Shan Zheng); 2 ô tiếp theo là chữ tô mờ (opacity .22 rồi .10); các ô còn lại để trống. Trên mobile mỗi hàng hiển thị 5 ô, trên desktop 7 ô.
- Nút «Xem trang thật» mở 2 ảnh `tap-viet` và `bai-tap`.

**⑦ `#nd-video`: 视频 · «Video bài giảng»**
«Tặng kèm video hướng dẫn học theo Giáo trình Hán ngữ, giải thích kiến thức đơn giản và dễ hiểu. Giúp người mới tự học đúng trình tự, nắm chắc kiến thức và dễ dàng ôn tập ngay tại nhà.»
*Hình:* ảnh thật `original/video-bai-giang.webp` (laptop đang chiếu bài giảng). Phía sau là `wall.webp` phóng to, opacity .55, mép được mask mờ dần vào nền giấy, để ảnh như đặt trên một bức tranh mực. **Không** vẽ nút play giả. Nếu không có ảnh: dựng khung màn hình 16:9 bằng CSS (viền mực 10px, đế laptop), bên trong là `wall.webp` và dòng chữ «第一课 你好» cùng «Bài 1 · Xin chào».

**⑧ `#nd-app`: 听力 · «App luyện nghe»**
«Giáo trình Hán ngữ phiên bản 3 đi kèm app luyện nghe chuyên biệt, giúp người học rèn phản xạ tiếng Trung mọi lúc mọi nơi. App cung cấp toàn bộ audio bài học và hội thoại chuẩn giọng bản xứ, hỗ trợ người học nghe đúng – phát âm chuẩn – ghi nhớ từ vựng nhanh hơn»
*Hình:* ảnh thật `original/app-luyen-nghe.webp`, kèm một nhãn giấy đỏ dọc 听力 đặt cạnh. Nếu không có ảnh: dựng khung điện thoại bằng CSS (bo 28px, viền mực), bên trong là danh sách bài «第一课 你好», «第二课 汉语不太难», «第三课 明天见», mỗi dòng có một sóng âm vẽ bằng 12 vạch mực cao thấp khác nhau. Không có nút phát giả.

- Kết thúc mục: nút «ĐẶT MUA NGAY».
- Mục lục và scrollspy dùng IntersectionObserver (`rootMargin: "-40% 0px -55% 0px"`).

### 8.5 Đọc thử / Review (`#doc-thu`), nhãn 试读
- h2 «Trải nghiệm đọc thử bộ sách», kèm con dấu `seal-shidu.svg` (40×75) đặt lệch sau tiêu đề.
- Đoạn: «Nhấp vào từng ô để trải nghiệm đọc thử Giáo trình Hán ngữ phiên bản 3 ngay nhé!»
- **6 cuốn sách đóng chỉ (线装书)**: mỗi cuốn là một `<button type="button" data-quyen="n">` tỉ lệ 3:4.2, có:
  - Bìa màu theo tập: Tập 1 (quyển 1–2) dùng `--bia-tap1`, Tập 2 (quyển 3–4) dùng `--bia-tap2`, Tập 3 (quyển 5–6) dùng `--bia-tap3`. Bìa đều trộn vân giấy.
  - Gáy đóng chỉ ở mép phải: 4 lỗ chỉ thẳng hàng, chỉ màu mực vắt qua mép (vẽ bằng CSS gradient hoặc pseudo-element).
  - Nhãn tựa (题签) dọc ở góc trên bên trái, nền `--giay-sang` viền mảnh: chữ bút lông «汉语教程» và chữ nhỏ «第一册 · 上», «第一册 · 下», «第二册 · 上», «第二册 · 下», «第三册 · 上», «第三册 · 下».
  - Dưới cuốn sách là nhãn «QUYỂN 1» … «QUYỂN 6» (Be Vietnam Pro 700) và dòng nhỏ "Tập 1 · Quyển thượng" … "Tập 3 · Quyển hạ".
  - Hover: `translateY(-4px)` kèm bóng đậm hơn. Focus có vòng viền rõ.
  - Lưới: 6 cột trên desktop, 3 cột trên tablet, 2 cột trên mobile (giống bản mobile của trang gốc).
- Bấm vào một cuốn sẽ mở modal «Đọc thử · Quyển n (第…册 · 上/下)». Modal chứa `<iframe src="https://drive.google.com/file/d/{ID}/preview" allow="autoplay" loading="lazy" title="Đọc thử Quyển n">`. Iframe chỉ được **tạo khi mở và gỡ khi đóng**. Trong lúc tải hiện dòng «Đang mở sách…» cùng một nét bút son chạy ngang (nếu bật reduced-motion thì không chạy). Thanh tiêu đề có link «Mở trong Google Drive» (`https://drive.google.com/file/d/{ID}/view`, `target="_blank" rel="noopener"`).
- ID Google Drive:
  1 `15334tx8W9IhyWnGTlQ-uxtGUyFe6UwA9` · 2 `1eNUd4-0pKODZ7g8CecbLIVZ63oFp9Pn2` · 3 `1mI4NcfE88VZKQ0UsH0FC8e0F4mYp5L2g` · 4 `1kVpwqHr-IzPBEZjK7uMyikFqXR0S0lqK` · 5 `1ikAVNXmWBpjA4Psyl7645E8mDRM7R7KK` · 6 `1OtKgsJ7PksCGDNmYPaGiwMlC9EkRXWSe`
- **Ảnh sách thật** (6 ảnh `gallery/anh-that-1…6.webp`): dải ngang dùng `overflow-x: auto; scroll-snap-type: x mandatory`. Mỗi ảnh vuông 280–340px, có viền giấy 8px như ảnh được bồi lên giấy, `loading="lazy"`, đủ `width`/`height`. Có nút Trước/Sau (44×44, viền mực) và điều khiển được bằng phím ←/→. Bấm vào ảnh thì mở ảnh lớn trong modal, có Trước/Sau. Dòng chú thích nhỏ: "Ảnh chụp sách thật". Nếu không có ảnh thì không render khối này.

### 8.6 Ưu đãi và đặt hàng (`#uu-dai`), nhãn 优惠
- **Dải giấy son tràn viền** (padding `clamp(40px, 6vw, 72px)`): h2 «Đặt sách ngay hôm nay để nhận được nhiều ưu đãi nhất!», màu `--chu-tren-son`, rộng tối đa 18ch. Bên phải là chữ bút lông «优惠» rất lớn màu mực, `aria-hidden`, gợi hình câu đối đỏ. Trên desktop, ảnh `books-cutout.webp` đặt ở phía phải, tràn qua mép dưới của dải khoảng 40% chiều cao ảnh (phá khung). Trên mobile, ảnh nằm ngay dưới dải.
- **Bên dưới, trên nền giấy:** lưới 12 cột.
  - **Trái (cột 1–5): danh sách ưu đãi.** Đầu mỗi dòng là một ô vuông son 8px xoay 0–2° (như dấu chấm son), không dùng ✓:
    - «Mua càng nhiều, giảm giá càng sâu **đến 20%**»
    - «Tặng kèm video bài giảng hướng dẫn học cho người mới bắt đầu»
    - «Tặng kèm app luyện nghe chuẩn giọng người bản xứ»
    - «**Miễn phí vận chuyển toàn quốc** cho mọi đơn hàng»
    - «**Được kiểm tra sách trước khi nhận** và thanh toán»
  - **Phải (cột 6–12): phiếu đặt hàng**, là một tờ giấy `--giay-sang` có viền kẻ đôi, padding 32px (mobile 20px):
    - «Họ và Tên*» (`name`, `autocomplete="name"`) và «Số điện thoại*» (`phone`, `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`) nằm cạnh nhau khi màn ≥ 640px.
    - «Địa chỉ cụ thể*» (`address`, `autocomplete="street-address"`).
    - «Tỉnh/thành*» (`state`, `autocomplete="address-level1"`) và «Phường/xã*» (`ward`, `autocomplete="address-level2"`, bị disabled cho tới khi chọn tỉnh). Bản gốc không đánh dấu bắt buộc, ở đây thêm dấu * vì cần cho giao hàng.
    - **5 combo** (checkbox `san_pham_combo`, chọn nhiều, bắt buộc chọn ít nhất 1, không chọn sẵn cái nào). Mỗi dòng hiển thị tên, giá và giá gốc gạch ngang. `value` gửi đi là **nguyên chuỗi gốc**:

      | Tên hiển thị | Giá | Giá gốc | `value` gửi đi |
      |---|---|---|---|
      | Combo 6 cuốn giáo trình Hán Ngữ pb 3 + Miễn phí ship | 799k | 1tr040k | `Combo 6 cuốn giáo trình Hán Ngữ pb 3 + Miễn phí ship - 799k (Giá gốc 1tr040k)` |
      | Combo 4 cuốn giáo trình Hán Ngữ (1,2,3,4) pb 3 + Miễn phí ship | 539k | 646k | `Combo 4 cuốn giáo trình Hán Ngữ ( 1,2,3,4) pb 3 + Miễn phí ship - 539k (Giá gốc 646k)` |
      | Combo 2 cuốn giáo trình Hán Ngữ 1&2 - Tập 1 pb 3 | 229k | 298k | `Combo 2 cuốn giáo trình Hán Ngữ 1&2 - Tập 1 pb 3 - 229k (Giá gốc 298k)` |
      | Combo 2 cuốn giáo trình Hán Ngữ 3&4 - Tập 2 pb 3 | 299k | 348k | `Combo 2 cuốn giáo trình Hán Ngữ 3&4 - Tập 2 pb 3 - 299k (Giá gốc 348k)` |
      | Combo 2 cuốn giáo trình Hán Ngữ 5&6 - Tập 3 pb 3 | 299k | 358k | `Combo 2 cuốn giáo trình Hán Ngữ 5&6 - Tập 3 pb 3 - 299k (Giá gốc 358k)` |

      Giá số dùng để tính: 799000/1040000, 539000/646000, 229000/298000, 299000/348000, 299000/358000.
    - «Để lại lời nhắn cho chúng tôi (nếu có)» (`message`, textarea 3 dòng, tối đa 500 ký tự).
    - Dòng **Tạm tính**: tổng giá các combo đã chọn, định dạng `799.000đ` (`Intl.NumberFormat('vi-VN')`), kèm "Tiết kiệm 241.000đ" tính theo giá gốc. Dùng `aria-live="polite"`. Khi chưa chọn combo thì hiện "—".
    - Nút submit «ĐẶT NGAY», rộng hết khung.
    - Dòng nhỏ dưới nút: "Cần hỗ trợ? Gọi 0986066630 hoặc 0395565628" (số điện thoại là link `tel:`).
    - Có trường honeypot ẩn `website` (`tabindex="-1"`, `autocomplete="off"`, ẩn bằng CSS chứ không dùng `type=hidden`).
    - `<noscript>`: «Trình duyệt đang tắt JavaScript. Vui lòng gọi 0986066630 hoặc 0395565628 để đặt sách.»
- Mobile: thứ tự là dải son → ảnh sách → danh sách ưu đãi → phiếu đặt hàng.

### 8.7 Footer (`#lien-he`), nhãn 联系
- Đầu footer là dải `mountains.svg`; nền footer là `--giay-tram` trộn vân giấy, nối liền với chân núi.
- Cột trái: logo; «CÔNG TY CỔ PHẦN SÁCH MCBOOKS» (Playfair 700, 22px).
  - «HỖ TRỢ KHÁCH HÀNG» · «Hotline: 0986066630 và 0395565628 (Hỗ trợ CSKH)» (mỗi số là link `tel:`) · «Email: cskh01@mcbooks.vn» (link `mailto:`)
  - «LIÊN HỆ» · «Trụ sở chính: Ô số E34, khu đấu giá 3ha, Phường Phú Diễn, Thành phố Hà Nội, Việt Nam» · «Website: mcbooks.vn» (link `https://mcbooks.vn`)
- Cột phải: **bản đồ dạng facade**. Mặc định là một tờ giấy tỉ lệ 16:10 có con dấu 汉语教程 nhỏ, địa chỉ, nút «Xem bản đồ» và link «Mở Google Maps» (`https://www.google.com/maps/search/?api=1&query=MCBooks%2C%20E34%20khu%20%C4%91%E1%BA%A5u%20gi%C3%A1%203ha%2C%20Ph%C3%BA%20Di%E1%BB%85n%2C%20H%C3%A0%20N%E1%BB%99i`). Khi bấm «Xem bản đồ» thì thay tờ giấy bằng iframe có `src` sau, `title="Bản đồ MCBooks"`, `referrerpolicy="no-referrer-when-downgrade"`:
  `https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d465.4474225388759!2d105.75354777732501!3d21.049509616113916!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x313455916f602ef3%3A0xd63d9fb94c04f913!2sMCBooks!5e0!3m2!1sen!2sus!4v1711687051040!5m2!1sen!2sus`
- Tùy chọn (có thể bỏ): một dòng chữ bút lông dọc «学而时习之 不亦说乎», cỡ lớn, opacity .18, `aria-hidden`, đặt ở lề phải.
- Dòng cuối: "© {năm hiện tại} MCBooks", chữ nhỏ màu `--muc-3`.

### 8.8 Thanh CTA dính đáy (chỉ khi màn < 900px)
- Cố định ở đáy, cao 64px cộng `env(safe-area-inset-bottom)`. Nền giấy, có hairline ở trên. Bên trái: "Trọn bộ 6 cuốn" (13px), «799k» (Playfair 22px) và «1tr040k» gạch ngang. Bên phải: nút chính «ĐẶT MUA NGAY» → `#uu-dai`.
- Chỉ hiện khi hero đã ra khỏi khung nhìn **và** cả phiếu đặt hàng lẫn footer đều chưa vào khung nhìn (dùng IntersectionObserver). Dùng `transform` để ẩn/hiện. Thêm khoảng đệm cuối trang để thanh không che nội dung footer.

## 9. JavaScript (`js/main.js`, một file, `defer`, gói trong `{ }` hoặc IIFE)

Đầu file là khối cấu hình:
```js
const CONFIG = {
  formEndpoint: '',  // URL Web App Google Apps Script (hoặc API riêng). Để rỗng = chế độ chạy thử
  ga4Id: '',         // vd 'G-XXXX'
  fbPixelId: '',
  hotlines: ['0986066630', '0395565628'],
  driveIds: { 1:'15334tx8W9IhyWnGTlQ-uxtGUyFe6UwA9', 2:'1eNUd4-0pKODZ7g8CecbLIVZ63oFp9Pn2', 3:'1mI4NcfE88VZKQ0UsH0FC8e0F4mYp5L2g', 4:'1kVpwqHr-IzPBEZjK7uMyikFqXR0S0lqK', 5:'1ikAVNXmWBpjA4Psyl7645E8mDRM7R7KK', 6:'1OtKgsJ7PksCGDNmYPaGiwMlC9EkRXWSe' },
  mapEmbed: 'https://www.google.com/maps/embed?pb=…',  // như 8.7
};
```

Các hàm `init*()` cần viết:
- `initHeader()`: sentinel và IntersectionObserver để đổi trạng thái header; menu mobile (focus trap nhẹ, ESC).
- `initScrollSpy()`: đánh dấu active cho menu header và mục lục mục Nội dung.
- `initSmoothAnchors()`: dùng `scrollIntoView({behavior: reduced ? 'auto' : 'smooth'})`, cập nhật hash bằng `history.replaceState`.
- `initDialog()`: một component `<dialog>` dùng chung cho 3 việc: đọc thử Drive, ảnh trang thật, ảnh gallery. Cần có: `showModal()`, đặt `inert` cho phần còn lại của trang nếu trình duyệt cũ cần, khóa cuộn body bằng `overflow: hidden` + `scrollbar-gutter` để không giật layout, ESC hoặc bấm nền để đóng, trả focus về nút đã mở, gỡ iframe khi đóng.
- `initGallery()`: nút Trước/Sau gọi `scrollBy` theo bề rộng một ảnh, phím ←/→ khi dải ảnh đang có focus.
- `initExercise()`: nút «Xem đáp án».
- `initBrushReveal()`: thêm class khi tiêu đề vào khung nhìn (mỗi tiêu đề một lần).
- `initMapFacade()`.
- `initStickyCta()`.
- `initOrderForm()`: xem Mục 10.
- `initAnalytics()`: chỉ chạy khi có ID, tải script sau tương tác đầu tiên (`pointerdown`, `keydown` hoặc `scroll`) hoặc sau 4 giây rảnh (`requestIdleCallback`). Các sự kiện: `click_cta` (kèm vị trí nút), `open_preview` (quyển n), `generate_lead` / FB `Lead` khi gửi đơn thành công.

Yêu cầu chung: listener dùng `passive` khi phù hợp; không có scroll handler nặng; không có long task nào trên 50ms lúc tải; không có lỗi console.

## 10. Form đặt hàng: kiểm tra, dữ liệu, gửi đi

**Tỉnh/thành và phường/xã:** 34 tỉnh viết sẵn trong HTML (thứ tự giống `wards.json`). Lần đầu người dùng `focus` hoặc `change` ô Tỉnh/thành thì `fetch('assets/wards.json')` (cache trong biến). Khi đổi tỉnh: đổ danh sách phường/xã của tỉnh đó, bật ô ward, đặt lại giá trị. Nếu fetch lỗi thì đổi ô ward thành `<input type="text">` với placeholder «Phường/xã».

**Kiểm tra (khi blur và khi submit):**
- Họ và tên: bắt buộc, sau khi trim còn ≥ 2 ký tự. Lỗi: "Vui lòng nhập họ và tên".
- SĐT: bỏ khoảng trắng, dấu chấm và gạch; đổi `+84` hoặc `84` ở đầu thành `0`; phải khớp `/^0(3|5|7|8|9)\d{8}$/`. Lỗi: "Số điện thoại chưa đúng (10 số, bắt đầu bằng 03/05/07/08/09)".
- Địa chỉ: bắt buộc, ≥ 5 ký tự. Tỉnh/thành và phường/xã: bắt buộc.
- Combo: chọn ít nhất 1. Lỗi: "Vui lòng chọn ít nhất 1 combo".
- Khi submit lỗi: focus vào ô lỗi đầu tiên. Honeypot có giá trị, hoặc thời gian từ lúc tải trang tới lúc submit dưới 3 giây, thì lặng lẽ bỏ qua.

**Payload:** gửi `POST` với body `new URLSearchParams(...)` (là simple request nên không bị CORS preflight), timeout 15 giây bằng AbortController, tự thử lại 1 lần nếu lỗi mạng. Các trường gồm:
`name, phone (đã chuẩn hóa), address, ward, state, san_pham_combo (các value nối bằng " | "), total_estimate, message, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer, page_url, submitted_at (giờ Việt Nam dạng YYYY-MM-DD HH:mm:ss), user_agent`. UTM được đọc từ URL lúc mở trang và lưu vào `sessionStorage` (bọc try/catch).

**Các trạng thái:**
- Đang gửi: nút disabled, chữ "Đang gửi…".
- Thành công: thay phiếu bằng khối cảm ơn (focus vào tiêu đề của khối): «Đã nhận đơn của bạn!» và "MCBooks sẽ gọi điện xác nhận đơn hàng qua số {SĐT}." (nhờ người dùng xác nhận câu chữ này trong báo cáo). Kèm tóm tắt các combo, tạm tính và nút «Đặt thêm đơn khác».
- Lỗi: "Chưa gửi được đơn. Vui lòng thử lại hoặc gọi 0986066630 / 0395565628." Giữ nguyên dữ liệu đã nhập.
- **Chế độ chạy thử** (`formEndpoint` rỗng): vẫn hiện khối cảm ơn nhưng thêm dòng "(Bản chạy thử – đơn chưa được gửi đi. Cấu hình CONFIG.formEndpoint để nhận đơn.)" và in payload ra `console.info`.

**`integrations/google-apps-script.gs`** (ghi đủ hướng dẫn trong README: tạo Google Sheet → Tiện ích mở rộng → Apps Script → dán code → Deploy → New deployment → Web app, Execute as: Me, Who has access: Anyone → copy URL vào `CONFIG.formEndpoint`):
```js
const SHEET = 'Don hang';
const COLS = ['submitted_at','name','phone','address','ward','state','san_pham_combo','total_estimate','message','utm_source','utm_medium','utm_campaign','utm_content','utm_term','referrer','page_url','user_agent'];
function doPost(e){
  const lock = LockService.getScriptLock(); lock.tryLock(10000);
  try{
    const p = e.parameter || {};
    if (p.website) return out({ok:true});
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) sh.appendRow(COLS);
    sh.appendRow(COLS.map(c => c === 'phone' ? "'" + (p.phone||'') : (p[c] || '')));
    return out({ok:true});
  } catch(err){ return out({ok:false, error:String(err)}); }
  finally { lock.releaseLock(); }
}
function out(o){ return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
```
Phía client: coi phản hồi `ok:true`, hoặc phản hồi 200 không đọc được (opaque), là thành công.

## 11. SEO, chia sẻ, đo lường
- Thứ bậc heading: h1 (ẩn, trong hero) → h2 mỗi mục → h3 các mục con.
- `robots.txt` cho phép tất cả và trỏ tới sitemap. `sitemap.xml` có 1 URL (TODO tên miền).
- File `_headers` (Netlify/Cloudflare Pages): `/assets/*` → `Cache-Control: public, max-age=31536000, immutable`; `/css/*` và `/js/*` → `max-age=86400`, tham chiếu kèm `?v=1` để chủ động làm mới cache; `/` → `no-cache`.
- Analytics: xem `initAnalytics()` ở Mục 9. Không tải gì khi chưa có ID.

## 12. Hiệu năng: ngân sách (điều kiện nghiệm thu)

| Chỉ số | Ngưỡng |
|---|---|
| HTML | ≤ 32 KB (gzip ≤ 10 KB) |
| CSS | ≤ 36 KB (gzip ≤ 9 KB) |
| JS | ≤ 22 KB (gzip ≤ 8 KB) |
| Tổng tải màn đầu trên mobile (HTML + CSS + JS + ảnh hero mobile + 2 font + vân giấy + logo) | ≤ 200 KB |
| Số request màn đầu | ≤ 12, **0 request bên thứ ba** |
| Lighthouse mobile | Performance ≥ 95 · Accessibility ≥ 95 · Best Practices ≥ 95 · SEO = 100 |
| Lighthouse desktop | Performance ≥ 98 |
| LCP (mobile, giả lập 4G) | ≤ 2.0s · CLS ≤ 0.02 · TBT ≤ 50ms |

Các kỹ thuật bắt buộc: ảnh hero được preload theo media và có `fetchpriority="high"`; mọi ảnh có `width`/`height`; ảnh dưới màn đầu dùng `loading="lazy" decoding="async"`; font dùng `font-display: swap` và chỉ preload 2 file; iframe chỉ tạo khi bấm; `wards.json` chỉ tải khi chạm ô tỉnh; không dùng `backdrop-filter`, không dùng `filter` trên vùng lớn, không dùng `background-attachment: fixed`. Có thể cân nhắc `content-visibility: auto` + `contain-intrinsic-size` cho gallery và footer, nhưng chỉ giữ lại nếu đo thấy lợi và không làm hỏng anchor hay scrollspy.

## 13. Khả năng truy cập
- Landmark đầy đủ (`header`, `nav`, `main`, `footer`), skip link, `:focus-visible` rõ ràng ở mọi nơi.
- Vùng bấm tối thiểu 44×44px; ô nhập 16px.
- Chữ Hán trang trí đặt `aria-hidden="true"`; chữ Hán là nội dung (trong tờ sách) đặt `lang="zh-Hans"`.
- `<dialog>`: có `aria-labelledby`, giữ focus bên trong, ESC đóng được, trả focus về chỗ cũ.
- Thông báo lỗi form gắn `aria-describedby`; dòng tạm tính và trạng thái gửi dùng `aria-live="polite"`.
- Phóng to 200% và đổi giãn chữ (WCAG 1.4.12) không làm mất nội dung. Trang vẫn đọc được khi tắt JS.

## 14. Lộ trình thực hiện

Làm lần lượt từng giai đoạn. **Cuối mỗi giai đoạn:** chụp màn hình ở 390px và 1440px (dùng Playwright), tự xem lại ảnh, sửa nếu lệch, `git commit -m "Giai đoạn N: …"`, rồi báo cáo 3–5 dòng.

- **Giai đoạn 0, khởi tạo:** kiểm tra đủ file theo Mục 4. Chạy `python tools/fetch-original-images.py` (hoặc `py` trên Windows). Chạy `git init`, tạo `.gitignore`, `npm init -y`, `npm i -D @playwright/test html-validate lighthouse serve`, `npx playwright install chromium webkit firefox`. Thêm các script `"dev": "serve -l 4173 ."`, `"test": "playwright test"`, `"lh": "…"`, `"validate": "html-validate index.html"`.
- **Giai đoạn 1, khung:** HTML ngữ nghĩa cho toàn trang với nội dung thật; tokens, reset, font; header; hero và dải sương. Đặt sẵn khung CSS theo mục.
- **Giai đoạn 2, nội dung:** mục Giới thiệu và mục Nội dung, gồm 8 tờ sách minh họa đúng Mục 8.4 và mục lục dính.
- **Giai đoạn 3, đọc thử:** 6 cuốn đóng chỉ, dialog đọc thử Drive, gallery cùng lightbox.
- **Giai đoạn 4, đặt hàng:** dải son, danh sách ưu đãi, phiếu đặt hàng với kiểm tra dữ liệu, tỉnh/phường, tạm tính, gửi đi và các trạng thái; file Apps Script.
- **Giai đoạn 5, footer và hoàn thiện chức năng:** núi mực, thông tin liên hệ, facade bản đồ, thanh CTA dính đáy, SEO/OG/JSON-LD, analytics hook, `robots.txt`, `sitemap.xml`, `_headers`.
- **Giai đoạn 6, đánh bóng:** rà từng mục theo danh sách chống AI-gen (Mục 7); căn thẳng hàng (cột chữ dưới hero với ảnh bìa, đáy các cột trong lưới); kiểm tra khoảng trắng và nhịp; chuyển động; trạng thái hover và focus.
- **Giai đoạn 7, kiểm thử tương thích:** làm theo Mục 15 cho tới khi đạt hết.
- **Giai đoạn 8, bàn giao:** viết README và báo cáo cuối (Mục 16).

## 15. Kiểm thử tương thích desktop và mobile

**Chạy local:** `npm run dev` → http://localhost:4173

**Cấu hình Playwright (`playwright.config.js`):** `baseURL` là địa chỉ trên; `webServer` tự chạy `npm run dev`. Các project:
- `desktop-chrome` 1440×900 · `desktop-firefox` 1280×800 · `desktop-safari` (WebKit) 1440×900
- `iphone-se` (WebKit, 375×667) · `iphone-14` (WebKit, devices['iPhone 14']) · `pixel-7` (devices['Pixel 7']) · `ipad` (devices['iPad (gen 7)'])
- `edge`: `channel: 'msedge'`, chỉ chạy nếu máy có Edge (Windows).

**`tests/layout.spec.js`:**
- Quét các bề rộng 320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560. Với mỗi bề rộng:
  - `scrollWidth <= innerWidth` (không có cuộn ngang).
  - Không có lỗi console và không có request 4xx/5xx.
  - Ảnh hero đã tải (`naturalWidth > 0`) và đúng nguồn (bản mobile khi ≤ 640px).
  - `document.fonts.check('16px "Be Vietnam Pro"')`, cùng Playfair, Ma Shan Zheng và Noto Serif SC Sub, đều trả về true sau khi cuộn hết trang.
  - Chụp toàn trang vào `tests/screenshots/{project}-{width}.png`.
- Mọi `href="#…"` đều trỏ tới id có thật. Tiêu đề không bị header che sau khi bấm anchor (đỉnh của h2 ≥ chiều cao header).
- Không có phần tử nào chồng lên nhau ngoài ý muốn ở 320px: kiểm tra bounding box của các nút trong hero, phiếu đặt hàng và thanh CTA.
- Đủ 8 article trong `#noi-dung`, 6 cuốn trong `#doc-thu`, 5 combo và 5 dòng ưu đãi. So khớp từng chuỗi nội dung bắt buộc trong Mục 8 (đặt danh sách chuỗi trong test).

**`tests/interactions.spec.js`:**
- Menu mobile: mở, ESC, bấm link thì đóng và cuộn tới đúng mục.
- Scrollspy: cuộn tới `#nd-ngu-phap` thì mục lục tương ứng active (desktop).
- Đọc thử: chặn mạng tới Drive bằng `page.route('**/drive.google.com/**', r => r.fulfill({body:'<html>ok</html>'}))`. Bấm QUYỂN 3 → dialog mở, iframe chứa ID của quyển 3 → ESC → dialog đóng, iframe bị gỡ, focus quay về nút QUYỂN 3. Lặp lại bằng phím Tab và Enter.
- Gallery: nút Sau làm thay đổi `scrollLeft`; phím → hoạt động; bấm ảnh mở lightbox.
- Bản đồ: bấm «Xem bản đồ» (đã chặn mạng Google) thì iframe xuất hiện.
- Thanh CTA dính đáy (mobile): ẩn ở hero, hiện khi cuộn qua hero, ẩn khi tới phiếu đặt hàng.
- Bật `reducedMotion: 'reduce'`: các phần tử có animation đều có `animation-name: none` hoặc thời gian 0.
- Tắt JS (`javaScriptEnabled: false`): nội dung vẫn đọc được, anchor vẫn hoạt động, `<noscript>` hiện số hotline.

**`tests/form.spec.js`:**
- Submit khi để trống: hiện đủ lỗi và focus vào ô đầu tiên.
- SĐT không hợp lệ (`0123456789`, `098606663`, `abc`, `0986-066-6301`) bị từ chối. SĐT hợp lệ (`0986 066 630`, `+84986066630`, `0395.565.628`) được chấp nhận và chuẩn hóa thành `0986066630`…
- Chọn "Thành phố Hà Nội" → ô phường/xã có hơn 100 lựa chọn, chọn được "Phường Ba Đình". Chọn "Tỉnh Cà Mau" → danh sách thay đổi.
- Chọn combo 6 cuốn và combo Tập 1 → tạm tính hiển thị `1.028.000đ`, tiết kiệm `310.000đ`.
- Đặt `CONFIG.formEndpoint` qua `page.addInitScript` hoặc tham số test, chặn mạng trả `{ok:true}` → khối cảm ơn hiện, payload đủ trường, `san_pham_combo` đúng chuỗi gốc. Chặn mạng trả 500 → hiện lỗi kèm hotline, dữ liệu vẫn còn. Honeypot có giá trị → không có request nào.

**Lighthouse** (lưu báo cáo HTML vào `tests/lighthouse/`):
```
npx lighthouse http://localhost:4173 --form-factor=mobile --screenEmulation.mobile --throttling-method=simulate --only-categories=performance,accessibility,best-practices,seo --output=html --output-path=tests/lighthouse/mobile.html
npx lighthouse http://localhost:4173 --preset=desktop --output=html --output-path=tests/lighthouse/desktop.html
```
Phải đạt các ngưỡng ở Mục 12. Nếu chưa đạt thì sửa rồi đo lại.

**Kiểm tra khác:**
- `npm run validate` không có lỗi.
- Bảng kích thước file thực tế so với ngân sách ở Mục 12.
- Giả lập mạng chậm: dùng Chrome DevTools Protocol trong Playwright, 1.6 Mbps và 150ms RTT; LCP phải dưới 3.5s.

**Tự rà mắt** (xem lại các ảnh trong `tests/screenshots/`):
- Dấu tiếng Việt không bị cắt (nhất là chữ hoa có dấu như "Ộ", "Ẫ" trong Playfair).
- Chữ Hán hiển thị bằng đúng font, không có ô vuông (tofu).
- Không có tiêu đề nào chỉ còn một chữ ở dòng cuối.
- Lượng màu đỏ không vượt mức cho phép.
- Bo góc nhất quán; không có phần tử nào dính mép màn hình ở 320px.
- Thanh CTA không che nội dung; đã tính safe-area trên iPhone.

**Người dùng tự kiểm tra trên máy thật** (ghi thành checklist trong README): iPhone Safari; Android Chrome; **trình duyệt trong app Facebook và Zalo** (nguồn traffic quảng cáo chính, cần thử gửi form và mở đọc thử); Chrome và Edge trên Windows; Safari trên macOS.

## 16. Tiêu chí hoàn thành và báo cáo cuối

Chỉ coi là xong khi:
- [ ] Đủ mọi mục và mọi chuỗi nội dung ở Mục 8 (test so khớp đều đạt).
- [ ] Toàn bộ test Playwright đạt trên mọi project; có đủ ảnh chụp màn hình.
- [ ] Lighthouse đạt ngưỡng; ngân sách dung lượng đạt.
- [ ] `html-validate` không có lỗi; console không có lỗi.
- [ ] Đã rà hết danh sách chống AI-gen; không vi phạm điểm nào.
- [ ] README có: cách chạy local; cấu hình `CONFIG` (endpoint, GA4, Pixel, tên miền cho canonical/OG/sitemap); hướng dẫn tạo Google Apps Script; hướng dẫn deploy (Cloudflare Pages hoặc Netlify kéo-thả, kèm `_headers`); cách sửa giá và combo; cách thêm chữ Hán (`tools/subset-fonts.py`); cách thay ảnh; checklist kiểm tra trên máy thật.

**Báo cáo cuối** gồm: tóm tắt những gì đã làm; bảng điểm Lighthouse (mobile và desktop); bảng dung lượng file; đường dẫn ảnh chụp; danh sách vấn đề còn tồn tại (nếu có); và **những gì người dùng cần cung cấp**: URL nhận đơn (Apps Script), tên miền, ID GA4/Pixel, xác nhận câu chữ trong khối cảm ơn.
