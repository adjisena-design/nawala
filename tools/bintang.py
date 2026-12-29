"""The star list of the exhibition "Langit Kalian": python3 tools/bintang.py <hygdata_v41.csv> <constellations.lines.json>
Stars: HYG database v4.1 (astronexus, CC BY-SA 4.0). Constellation figures: d3-celestial (Olaf Frohn, BSD 3-clause).
Nine bytes a star: ra, dec (uint16), magnitude, colour (uint8), distance in tenths of a light year (uint16, 0 = too uncertain), constellation (uint8)."""
import csv, json, struct, base64, sys
rows = [r for r in csv.DictReader(open(sys.argv[1])) if r['id'] != '0' and float(r['mag']) <= 6.0]
rows.sort(key=lambda r: float(r['mag']))
cons = sorted({r['con'] for r in rows if r['con']})
b = b''
for r in rows:
    ly = float(r['dist']) * 3.26156
    b += struct.pack('<HHBBHB', round(float(r['ra']) / 24 * 65535), round((float(r['dec']) + 90) / 180 * 65535), round((float(r['mag']) + 2) * 30),
                     max(0, min(255, round((float(r['ci'] or .6) + .4) * 100))), round(ly * 10) if ly < 600 else 0, cons.index(r['con']) if r['con'] else 255)
L = {}
for f in json.load(open(sys.argv[2]))['features']:
    L[f['id']] = [[[round(p[0] % 360, 1), round(p[1], 1)] for p in l] for l in f['geometry']['coordinates']]
open('undangan/pameran/langit-kalian/bintang.js', 'w').write(
    '/* Written by tools/bintang.py. Stars: HYG database v4.1, CC BY-SA 4.0. Figures: d3-celestial, Copyright (c) 2015 Olaf Frohn, BSD 3-clause (docs/licenses/). */\n'
    "window.BINTANG = { n: %d, rasi: %s, garis: %s,\n  isi: '%s' };\n" % (len(rows), json.dumps(cons, separators=(',', ':')), json.dumps(L, separators=(',', ':')), base64.b64encode(b).decode()))
print(len(rows), 'stars')
