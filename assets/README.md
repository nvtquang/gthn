# Bộ tài nguyên – Landing page Giáo trình Hán ngữ PB3 (phong cách thủy mặc)

Tất cả đã nén/subset sẵn, dùng trực tiếp. Chi tiết cách dùng từng file nằm trong `MASTER_PROMPT.md` (Mục 4).

| File | Kích thước | Dùng cho |
|---|---|---|
| img/hero-1920.webp · hero-1280.webp · hero-860.webp | 94 / 55 / 31 KB | Ảnh bìa chính, màn ≥ 641px (srcset), tỉ lệ 1920×710 |
| img/hero-m-900.webp · hero-m-750.webp · hero-m-600.webp | 63 / 48 / 37 KB | Ảnh bìa bản mobile (≤ 640px), đã dựng lại bố cục dọc, tỉ lệ 900×990 |
| img/books-fan-900.webp · books-fan-600.webp | 101 / 54 KB | 6 cuốn sách xếp quạt, ghép từ bìa thật (alpha), 900×370 / 600×247 – mục Ưu đãi |
| img/wall.webp | 9 KB | Vạn Lý Trường Thành mực nhạt (cắt từ ảnh bìa), 780×298 – nền phụ mục Video |
| img/paper.webp | 4 KB | Vân giấy dó lặp liền mạch 480×480, gần trắng → dùng `background-blend-mode: multiply` trên màu nền |
| img/og-cover.jpg | 92 KB | Ảnh chia sẻ Facebook/Zalo 1200×630 |
| img/apple-touch-icon.png | 6 KB | Icon iOS 180×180 |
| svg/favicon.svg | 5 KB | Favicon (con dấu chữ 汉) |
| svg/seal-hanyu-jiaocheng.svg | 28 KB | Con dấu son bạch văn 汉语教程 (chữ đã chuyển thành path) |
| svg/seal-shidu.svg | 16 KB | Con dấu son chu văn 试读 (dọc) – mục Đọc thử |
| svg/brush-stroke.svg | 4 KB | Nét bút khô, hình đen → dùng làm `mask-image`, tô màu bằng `background-color` |
| svg/mountains.svg | 18 KB | 3 lớp núi mực đậm nhạt, viewBox 1440×260, `preserveAspectRatio="xMidYMax slice"` |
| fonts/*.woff2 | 20–58 KB/file | Be Vietnam Pro 400/500/600/700, Playfair Display 700 + 700 italic, Ma Shan Zheng (bút lông), Noto Serif SC 400/700 (chữ in) – đã subset |
| css/fonts.css | – | Khai báo @font-face sẵn |
| wards.json | 65 KB (16 KB gzip) | 34 tỉnh/thành + 3.321 phường/xã theo NQ 202/2025/QH15. Dạng `[[tên tỉnh, [phường/xã…]], …]`, thứ tự tỉnh giống form gốc |

Script trong `tools/`:
- `fetch-original-images.py` – tải ảnh trang sách thật, ảnh video/app, logo, 6 ảnh chụp sách từ CDN của trang gốc → `assets/img/original/`, `assets/img/gallery/`.
- `subset-fonts.py` + `cjk-chars.txt` – tạo lại font khi cần thêm chữ Hán.

`design-source/hero-banner-original.png` – ảnh bìa gốc 1920×710 (chuẩn phong cách, không deploy).
