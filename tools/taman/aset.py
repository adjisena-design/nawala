"""Bakes the garden's pictures (assets/img/taman/) from the Higgsfield originals. Run from the repository root:
   python3 tools/taman/aset.py <folder with the originals>
Originals: daun.png and melati.png (cut-out sheets, 4 x 3), rose.mp4, orch.mp4, dahl.mp4 (a bud opening on flat blue).
Needs Pillow, numpy and ffmpeg.
   atlas.webp        leaves, sprigs, jasmine and petals in one picture; where each sits goes to assets/js/taman-data.js
   <flower>.webp     FR frames side by side, bud to full bloom; -b is the large rose for the trust section
   untai.webp        one swag of jasmine: the line the design cards hang from"""
import glob, json, math, os, random, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], 'assets/img/taman'
os.makedirs(OUT, exist_ok=True)
FR = 20
# sheet, column, row, name, height in the atlas
PIECES = [('daun', 0, 0, 'eukaliptus', 250), ('daun', 1, 0, 'zaitun', 250), ('daun', 2, 0, 'ruskus', 250), ('daun', 3, 0, 'pakis', 240),
          ('daun', 0, 1, 'mawar', 170), ('daun', 1, 1, 'melatih', 170), ('daun', 2, 1, 'bulat', 110), ('daun', 3, 1, 'muda', 130),
          ('daun', 0, 2, 'gipsofila', 230), ('daun', 1, 2, 'lilin', 220), ('daun', 2, 2, 'kuncup', 220), ('daun', 3, 2, 'sulur', 230),
          ('melati', 0, 0, 'k1', 84), ('melati', 2, 0, 'k2', 84), ('melati', 0, 1, 'm1', 110), ('melati', 2, 1, 'm2', 110),
          ('melati', 0, 2, 'p1', 80), ('melati', 1, 2, 'p2', 80), ('melati', 2, 2, 'p3', 80)]


def pieces():
    sheets, out = {}, {}
    for sh, cx, cy, name, h in PIECES:
        im = sheets.setdefault(sh, Image.open(f'{SRC}/{sh}.png').convert('RGBA'))
        w, hh = im.width / 4, im.height / 3
        c = im.crop((int(cx * w), int(cy * hh), int((cx + 1) * w), int((cy + 1) * hh)))
        a = np.array(c); a[..., 3] = np.where(a[..., 3] < 14, 0, a[..., 3]); c = Image.fromarray(a)
        c = c.crop(c.getchannel('A').getbbox())
        # premultiply while shrinking, so no dark rim appears
        out[name] = shrink(c, (round(c.width * h / c.height), h))
    return out


def shrink(im, size):
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255
    pm = np.concatenate([a[..., :3] * al, a[..., 3:]], 2)
    ch = [np.asarray(Image.fromarray(pm[..., i]).resize(size, Image.LANCZOS)) for i in range(4)]
    A = np.clip(ch[3], 0, 255); d = np.maximum(A / 255, 1e-3)
    return Image.fromarray(np.dstack([np.clip(c / d, 0, 255) for c in ch[:3]] + [A]).astype(np.uint8), 'RGBA')


def atlas(p):
    W, x, y, row, at = 1024, 2, 2, 0, {}
    for n in sorted(p, key=lambda n: -p[n].height):
        im = p[n]
        if x + im.width + 2 > W: x, y, row = 2, y + row + 4, 0
        at[n] = [x, y, im.width, im.height]; x += im.width + 4; row = max(row, im.height)
    sheet = Image.new('RGBA', (W, y + row + 2))
    for n, (x, y, *_) in at.items(): sheet.paste(p[n], (x, y))
    sheet.save(f'{OUT}/atlas.webp', quality=84, alpha_quality=90, method=6)
    return at


def key(im):
    """Blue out: how far blue stands above the other two decides what is background; what blue is left on the edge goes too."""
    a = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3)]), 0)
    k = np.clip((b - np.maximum(r, g) - 6) / (bg[2] - max(bg[0], bg[1]) - 40), 0, 1)
    al = 1 - k; al = np.clip((al - .12) / .8, 0, 1)
    d = np.maximum(al, .05)[..., None]; c = np.clip((a - (1 - al[..., None]) * bg) / d, 0, 255)
    R, G = c[..., 0], c[..., 1]
    c[..., 2] = np.minimum(c[..., 2], G + np.maximum(R - G, 0) * .3 + 3)   # the blue screen turned pale petals mauve
    pale = np.clip((R - G) / 60, 0, 1) * np.clip(1 - (R - G) / 130, 0, 1)
    c = 255 * (c / 255) ** (1 - .3 * pale[..., None])                       # and dull: give them their light back
    return Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA')


def flower(name, sizes, start=0.0, end=1.0):
    with tempfile.TemporaryDirectory() as t:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/{name}.mp4', '-vf', 'scale=720:720:flags=lanczos', f'{t}/%04d.png'], check=True)
        fs = sorted(glob.glob(t + '/*.png')); a, b = int(start * (len(fs) - 1)), int(end * (len(fs) - 1))
        full = [key(Image.open(f)) for f in fs[a:b + 1]]
    # equal steps of growth, not of time: the frames are picked so the flower's area rises evenly
    area = np.maximum.accumulate([np.asarray(f.getchannel('A')).astype(float).mean() for f in full]) + np.linspace(0, 6, len(full))
    want = np.linspace(area[0], area[-1], FR); pick = [int(np.argmin(abs(area - w))) for w in want]
    last = full[pick[-1]].getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    half = max(360 - last[0], last[2] - 360, 360 - last[1], last[3] - 360) + 6
    for suffix, px, n, q in sizes:
        idx = [pick[round(i * (FR - 1) / (n - 1))] for i in range(n)]
        s = Image.new('RGBA', (px * n, px))
        for i, k in enumerate(idx): s.paste(shrink(full[k].crop((360 - half, 360 - half, 360 + half, 360 + half)), (px, px)), (i * px, 0))
        s.save(f'{OUT}/{name}{suffix}.webp', quality=q, alpha_quality=80, method=6)
        print(name + suffix, s.size, os.path.getsize(f'{OUT}/{name}{suffix}.webp') // 1024, 'KB', idx)


def swag(p):
    """Jasmine buds threaded close together on a sagging line, open flowers at both ends; tiles sideways every 600 px."""
    S, M, SAG, r = 600, 70, 92, random.Random(4)
    im = Image.new('RGBA', (S + M * 2, 210))
    def put(n, x, y, h, ang):
        s = p[n]; s = shrink(s, (round(s.width * h / s.height), h)).rotate(ang, Image.BICUBIC, expand=True)
        im.alpha_composite(s, (round(x - s.width / 2), round(y - s.height / 2)))
    pts = [(M + S * t, 46 + SAG * (1 - (2 * t - 1) ** 2)) for t in np.linspace(0, 1, 34)]
    for i, (x, y) in enumerate(pts):
        dx, dy = (pts[min(i + 1, 33)][0] - pts[max(i - 1, 0)][0]), (pts[min(i + 1, 33)][1] - pts[max(i - 1, 0)][1])
        a = -math.degrees(math.atan2(dy, dx)) + 90
        put('k1' if i % 2 else 'k2', x, y, 34, a + (180 if i > 16 else 0) + r.uniform(-9, 9))
    for x in (M, M + S):
        put('melatih', x - 22, 62, 58, 150); put('melatih', x + 24, 60, 58, 206); put('m1', x - 14, 44, 52, 10); put('m2', x + 17, 50, 48, 50); put('m1', x + 2, 24, 44, 80)
    put('melatih', M + S / 2 - 26, 46 + SAG + 4, 46, 100); put('melatih', M + S / 2 + 26, 46 + SAG + 4, 46, -100); put('m2', M + S / 2, 46 + SAG, 50, 20)
    im.save(f'{OUT}/untai.webp', quality=80, alpha_quality=88, method=6); print('untai', im.size, os.path.getsize(f'{OUT}/untai.webp') // 1024, 'KB')


p = pieces(); at = atlas(p); swag(p)
with open('assets/js/taman-data.js', 'w') as f:
    f.write('/* Written by tools/taman/aset.py: where each piece sits in assets/img/taman/atlas.webp, and the frames per flower. */\nwindow.NAWALA_TAMAN_DATA = ' + json.dumps({'fr': FR, 'at': at}, separators=(',', ':')) + ';\n')
print('atlas', os.path.getsize(f'{OUT}/atlas.webp') // 1024, 'KB')
for n in ('rose', 'orch', 'dahl'):
    if os.path.exists(f'{SRC}/{n}.mp4'): flower(n, [('', 200, FR, 74)] + ([('-b', 440, FR, 70)] if n == 'rose' else []))
