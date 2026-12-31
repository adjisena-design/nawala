"""Bakes the wedding venue's pieces (assets/img/pesta/) from the Higgsfield cut-outs. Run from the repository root:
   python3 tools/taman/pesta.py <folder with the originals>
Each piece is trimmed, shrunk without a dark rim and saved as WebP (-s: the half-size file for phones). Every candle's wick is
looked for (a small dark mark with wax right under it) and written, in shares of the picture, to assets/js/pesta-data.js: that is
where assets/js/pesta.js puts a flame. Needs Pillow, numpy and scipy."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = sys.argv[1], 'assets/img/pesta'
os.makedirs(OUT, exist_ok=True)
# name, file, height, quality, crop in shares (None = trim), has candles
P = [('awan', 'awan', 800, 74, None, 0), ('tirai', 'tirai', 1000, 74, None, 0), ('lampu', 'lampu', 900, 80, None, 1), ('pilar', 'pilar', 960, 78, None, 0),
     ('kandil', 'kandil', 680, 80, None, 1), ('lilin1', 'lilin', 300, 82, (0, 0, .235, 1), 1), ('lilin2', 'lilin', 360, 82, (.235, 0, .475, 1), 1),
     ('lilin3', 'lilin', 440, 82, (.475, 0, .72, 1), 1), ('gelas-lilin', 'lilin', 260, 82, (.72, 0, 1, 1), 1), ('lentera', 'lentera', 680, 78, None, 1),
     ('kue', 'kue', 680, 78, None, 0), ('papan', 'papan', 960, 78, None, 0), ('kursi', 'kursi', 560, 78, None, 0), ('gelas', 'gelas', 620, 78, None, 0), ('altar', 'altar', 680, 72, None, 1)]
# read off by eye where the search takes a petal for a wick
HAND = {'lentera': [[.1264, .73, .0626], [.2845, .5376, .0712], [.4679, .3782, .0743], [.5017, .752, .0804], [.5791, .67, .0882], [.6625, .5812, .0699], [.672, .834, .083], [.8493, .7176, .0508]],
        'altar': [[.1454, .6647, .04], [.1829, .8044, .037], [.3049, .7493, .038], [.4869, .8471, .032], [.6983, .75, .038], [.8033, .7875, .037], [.9259, .6184, .042]],
        'gelas-lilin': [[.505, .212, .7]]}


def shrink(im, size):
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255
    pm = np.concatenate([a[..., :3] * al, a[..., 3:]], 2)
    ch = [np.asarray(Image.fromarray(pm[..., i]).resize(size, Image.LANCZOS)) for i in range(4)]
    A = np.clip(ch[3], 0, 255); d = np.maximum(A / 255, 1e-3)
    return Image.fromarray(np.dstack([np.clip(c / d, 0, 255) for c in ch[:3]] + [A]).astype(np.uint8), 'RGBA')


def wicks(im):
    a = np.asarray(im).astype(int); lum = a[..., :3].mean(2); al = a[..., 3]; sat = a[..., :3].max(2) - a[..., :3].min(2)
    lab, n = nd.label((lum < 105) & (sat < 60) & (al > 110)); H, W = lab.shape; out = []
    wax = (a[..., 0] > 205) & (a[..., 1] > 190) & (a[..., 2] > 150) & (al > 220)
    for i, (sy, sx) in enumerate(nd.find_objects(lab)):
        h, w = sy.stop - sy.start, sx.stop - sx.start
        if not (H * .004 < h < H * .035 and w < h * 1.3 and w > 1): continue
        x = (sx.start + sx.stop) // 2; b = wax[min(H - 1, sy.stop + 4):sy.stop + int(H * .022), max(0, x - int(H * .006)):x + int(H * .006)]
        side = al[sy.start + h // 3, [max(0, x - int(H * .012)), min(W - 1, x + int(H * .012))]]
        if b.size and b.mean() > .9:
            row = wax[min(H - 1, sy.stop + int(H * .02))]; l = r = x
            while l > 0 and row[l]: l -= 1
            while r < W - 1 and row[r]: r += 1
            out.append([round(x / W, 4), round(sy.start / H, 4), round((r - l) / W, 4)])
    return out


data = {}
for name, f, h, q, box, lit in P:
    im = Image.open(f'{SRC}/{f}.png').convert('RGBA')
    if box: im = im.crop((int(box[0] * im.width), 0, int(box[2] * im.width), im.height))
    a = np.array(im); a[..., 3] = np.where(a[..., 3] < 12, 0, a[..., 3])
    if name == 'tirai':   # the silk came out peach: back to warm ivory, the ribbon and roses keep their blush
        c = a[..., :3].astype(np.float32); y = c.mean(2, keepdims=True); pink = np.clip((c[..., :1] - c[..., 1:2] - 34) / 26, 0, 1); green = np.clip((c[..., 1:2] - c[..., :1]) / 8, 0, 1)
        k = .5 + .5 * np.maximum(pink, green); a[..., :3] = np.clip(255 * ((y + (c - y) * k) / 255) ** (.55 + .45 * np.maximum(pink, green)), 0, 255)
    if name == 'gelas-lilin':   # grey glass stands on a white page: lighter and clearer
        c = a[..., :3].astype(np.float32); k = np.clip(1 - (c.max(2) - c.min(2)) / 22, 0, 1) * (c.mean(2) > 110); a[..., :3] = (c + (255 - c) * .5 * k[..., None]).astype(np.uint8); a[..., 3] = (a[..., 3] * (1 - .45 * k)).astype(np.uint8)
    lab, n = nd.label(a[..., 3] > 0)                                # specks off the piece go
    if n > 1: s = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); a[..., 3] *= np.isin(lab, [i + 1 for i, v in enumerate(s) if v > 260])
    im = Image.fromarray(a); im = im.crop(im.getchannel('A').getbbox())
    data[name] = {'r': round(im.width / im.height, 4)}
    if lit: data[name]['api'] = HAND.get(name) or [w for w in wicks(im) if w[1] < .5 or name == 'lampu']
    for suf, k in (('', 1), ('-s', .5)):
        o = shrink(im, (round(im.width * h * k / im.height), round(h * k))); o.save(f'{OUT}/{name}{suf}.webp', quality=q, alpha_quality=80, method=6)
    print(name, o.size, len(data[name].get('api', [])), [os.path.getsize(f'{OUT}/{name}{s}.webp') // 1024 for s in ('', '-s')], 'KB')
with open('assets/js/pesta-data.js', 'w') as f:
    f.write('/* Written by tools/taman/pesta.py: each piece\'s width over height, and where its wicks are (x, y, candle width; shares). */\nwindow.NAWALA_PESTA_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
