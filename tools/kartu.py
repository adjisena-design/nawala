"""Bakes the clean card of every design that has an invitation: assets/img/kartu/<slug>.webp (300 x 534) and
undangan/kartu-data.js (the ink that reads on it). The dial in the Ruang Imajinasi writes the couple's own names and puts
their own photo on these, so they carry no couple of their own.
Run from the repository root after adding a design: python3 tools/kartu.py [slug ...]   (needs Pillow)"""
import glob, json, os, re, sys
from PIL import Image

W, H = 300, 534
OUT = 'assets/img/kartu'


def plates():
    out = {}
    for css in ('undangan/dasar.css', 'undangan/hidup.css'):
        for slug, body in re.findall(r'\[data-theme="([a-z0-9-]+)"\]\{([^}]*)\}', open(css).read()):
            m = re.search(r'--plate:url\("\.\./([^"]+)"\)', body)
            if m:
                main = re.search(r'--main:(#[0-9A-Fa-f]{6})', body)
                out[slug] = (m.group(1), main.group(1) if main else '#3A3035')
    for css in glob.glob('undangan/theme-*.css'):
        slug = os.path.basename(css)[6:-4]
        if slug == 'umum':
            continue
        text = open(css).read()
        m = re.search(r'\[data-scene="sky"\]\{--plate:url\("\.\./([^"]+)"\)', text)
        main = re.search(r'--main:(#[0-9A-Fa-f]{6})', text)
        out[slug] = (m.group(1), main.group(1) if main else '#3A3035')
    return out


def light(im):
    """How bright the part behind the names is, 0 to 255."""
    part = im.crop((int(W * .15), int(H * .1), int(W * .85), int(H * .36))).convert('L').resize((1, 1), Image.BOX)
    return part.getpixel((0, 0))


def main(only):
    os.makedirs(OUT, exist_ok=True)
    ink = {}
    for slug, (src, dark) in sorted(plates().items()):
        im = Image.open(src).convert('RGB')
        k = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = (im.width - W) // 2, (im.height - H) // 2
        im = im.crop((x, y, x + W, y + H))
        lum = light(im)
        r, g, b = (int(dark[i:i + 2], 16) for i in (1, 3, 5))
        if r * .299 + g * .587 + b * .114 > 120:   # a palette written for a dark page
            dark = '#3A3035'
        ink[slug] = '' if lum < 128 else dark.upper()   # empty: ivory writing
        if not only or slug in only:
            im.save(f'{OUT}/{slug}.webp', quality=66, method=6)
    with open('undangan/kartu-data.js', 'w') as f:
        f.write('/* Written by tools/kartu.py: the ink that reads on each design\'s card ("" = ivory). */\nwindow.NAWALA_KARTU = ' + json.dumps(ink, separators=(',', ':')) + ';\n')
    print(len(ink), 'cards')


main(set(sys.argv[1:]))
