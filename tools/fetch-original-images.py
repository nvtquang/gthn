"""Tải ảnh gốc từ trang giaotrinhhanngu.mcbooks.vn/ver4 (CDN LadiPage) và chuyển sang WebP.
Cần: pip install pillow
Chạy:  python tools/fetch-original-images.py
Kết quả: assets/img/original/*.webp, assets/img/gallery/*.webp, assets/img/original/logo-mcbooks.png
"""
import io, os, sys, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CDN = "https://w.ladicdn.com/59a50fed9a9d96e8d5c315a0/"
# (đích, tên file trên CDN, chiều rộng tối đa)
JOBS = [
    ("original/bai-khoa.webp",        "bai-doc-20241211100302-ogqzr.png", 900),
    ("original/tu-moi.webp",          "tu-vung-20241211100302-nom8-.png", 900),
    ("original/chu-thich.webp",       "chu-thich-20241211100302-emr_s.png", 900),
    ("original/ngu-am.webp",          "ngu-am-20241211100301-89kr0.png", 900),
    ("original/ngu-phap.webp",        "ngu-phap-20241211100302-qp-xm.png", 900),
    ("original/tap-viet.webp",        "tap-viet-20241211100301-jz9_u.png", 900),
    ("original/bai-tap.webp",         "bai-tap-20241211100301-wg79t.png", 900),
    ("original/video-bai-giang.webp", "30d89432-2484-4558-8b53-df808b83b8ba-20260808030030-3wl7x.png", 1000),
    ("original/app-luyen-nghe.webp",  "ed684f70-9905-4a27-ad80-5fb919075545-20260808030030-hc6rd.png", 700),
    ("original/bo-6-cuon.webp",       "6-cuon-han-ngu-3-20240103093837-vhxql-20240123033319-fhdf0-1-20240812080400-kclqp.png", 900),
    ("original/logo-mcbooks.webp",    "rbg/logo-mcbooks-20240423090402-qw0l-.png", 480),
    ("gallery/anh-that-1.webp", "p1014610-20230413094122-nbyty-20260808031755-9nomv.jpg", 1200),
    ("gallery/anh-that-2.webp", "p1014615-20230413094124-kiomb-20260808031754-slsdl.jpg", 1200),
    ("gallery/anh-that-3.webp", "p1014614-20230413094123-jh-uu-20260808031754-gtg-f.jpg", 1200),
    ("gallery/anh-that-4.webp", "p1014596-20230413094118-37tsa-20260808031754-ig8yy.jpg", 1200),
    ("gallery/anh-that-5.webp", "p1014616-20230413094125-awnbn-20260808031754-hquq3.jpg", 1200),
    ("gallery/anh-that-6.webp", "p1014617-20230413094127-iiu9z-20260808031754-fyv1a.jpg", 1200),
]

def main():
    if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
    ok = 0
    for dst, name, maxw in JOBS:
        out = os.path.join(ROOT, "assets", "img", dst)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        try:
            req = urllib.request.Request(CDN + name, headers={"User-Agent": "Mozilla/5.0"})
            data = urllib.request.urlopen(req, timeout=60).read()
            im = Image.open(io.BytesIO(data))
            im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
            if im.width > maxw:
                im = im.resize((maxw, round(im.height * maxw / im.width)), Image.LANCZOS)
            im.save(out, "WEBP", quality=80, method=6)
            if dst.endswith("logo-mcbooks.webp"):
                im.save(out.replace(".webp", ".png"), optimize=True)
            print(f"OK  {dst:34s} {im.width}x{im.height}  {os.path.getsize(out)//1024} KB")
            ok += 1
        except Exception as e:
            print(f"ERR {dst}: {e}")
    print(f"{ok}/{len(JOBS)} ảnh")
    sys.exit(0 if ok == len(JOBS) else 1)

if __name__ == "__main__":
    main()
