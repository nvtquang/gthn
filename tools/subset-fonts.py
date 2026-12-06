"""Tạo lại font subset cho landing page.
Cần: pip install fonttools brotli
Font gốc tự tải từ github.com/google/fonts nếu chưa có trong tools/_src/.
Chạy:  python tools/subset-fonts.py
"""
import io, os, sys, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "tools", "_src")
OUT = os.path.join(ROOT, "assets", "fonts")
GH = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
FILES = {
    "BeVietnamPro-Regular.ttf": "bevietnampro/BeVietnamPro-Regular.ttf",
    "BeVietnamPro-Medium.ttf": "bevietnampro/BeVietnamPro-Medium.ttf",
    "BeVietnamPro-SemiBold.ttf": "bevietnampro/BeVietnamPro-SemiBold.ttf",
    "BeVietnamPro-Bold.ttf": "bevietnampro/BeVietnamPro-Bold.ttf",
    "Playfair.ttf": "playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf",
    "PlayfairItalic.ttf": "playfairdisplay/PlayfairDisplay-Italic%5Bwght%5D.ttf",
    "MaShanZheng.ttf": "mashanzheng/MaShanZheng-Regular.ttf",
    "NotoSerifSC.ttf": "notoserifsc/NotoSerifSC%5Bwght%5D.ttf",  # ~25 MB
}
LATIN_VI = "0020-007E,00A0-00FF,0102-0103,0110-0111,0128-0129,0168-0169,01A0-01A1,01AF-01B0,0300-0301,0303-0304,0308-0309,0323,0329,1EA0-1EF9,2010-2027,2030-203A,20AB,20AC,2122,2190-2193,2212"
PINYIN = "0020-007E,00B7,00DC,00E0-00E1,00E8-00E9,00EC-00ED,00F2-00F3,00F9-00FA,00FC,0101,0113,011B,012B,014D,016B,01CE,01D0,01D2,01D4,01D6,01D8,01DA,01DC,2013-2014,2026"


def rng(spec):
    s = set()
    for p in spec.split(","):
        a, _, b = p.partition("-")
        s |= set(range(int(a, 16), int(b or a, 16) + 1))
    return s


def groups():
    g, cur = {}, None
    for line in open(os.path.join(ROOT, "tools", "cjk-chars.txt"), encoding="utf-8"):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("["):
            cur = line.strip("[]"); g[cur] = set(); continue
        g[cur] |= {ord(c) for c in line if ord(c) > 0x2000 and not c.isspace()}
    return g


def src(name):
    os.makedirs(SRC, exist_ok=True)
    p = os.path.join(SRC, name)
    if not os.path.exists(p):
        print("tải", name); urllib.request.urlretrieve(GH + FILES[name], p)
    return p


def build(name, out, unicodes, axis=None):
    f = TTFont(src(name), lazy=False)
    if axis:
        f = instancer.instantiateVariableFont(f, axis)
        b = io.BytesIO(); f.save(b); b.seek(0); f = TTFont(b, lazy=False)
    o = subset.Options(); o.flavor = "woff2"; o.layout_features = ["*"]; o.name_IDs = ["*"]
    s = subset.Subsetter(o); s.populate(unicodes=unicodes); s.subset(f)
    f.flavor = "woff2"; f.save(os.path.join(OUT, out))
    print(f"{out:40s} {os.path.getsize(os.path.join(OUT, out))/1024:6.1f} KB")


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    g, lv = groups(), rng(LATIN_VI)
    for w, n in [(400, "Regular"), (500, "Medium"), (600, "SemiBold"), (700, "Bold")]:
        build(f"BeVietnamPro-{n}.ttf", f"be-vietnam-pro-{w}.woff2", lv)
    build("Playfair.ttf", "playfair-display-700.woff2", lv, {"wght": 700})
    build("PlayfairItalic.ttf", "playfair-display-700-italic.woff2", lv, {"wght": 700})
    build("MaShanZheng.ttf", "ma-shan-zheng-sub.woff2", g["BRUSH"])
    build("NotoSerifSC.ttf", "noto-serif-sc-400-sub.woff2", g["PRINT"] | rng(PINYIN), {"wght": 400})
    build("NotoSerifSC.ttf", "noto-serif-sc-700-sub.woff2", g["PRINT"] | rng(PINYIN), {"wght": 700})
