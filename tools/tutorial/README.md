# Tutorial films ("Lihat caranya")

One upright film per service: a photographed scene opens and closes it, the real page plays in between.
The scripts expect these folders side by side: `film/` (these scripts, `tut/` = `film/` here, `rec/`, `hf/` with the scenes and the voice) and
`dial/` (a checkout of this repository). Two static servers: port 8790 on `dial/`, port 8791 on the folder that holds both.

1. `rekam-imaji.js`: films a real page, one frame at a time, on a stopped clock (25 fps). `lib.js` hides prices and native tap colours.
   `rekam-buka.js` films the invitation that appears on the photographed phone.
   `rekam-pesan.js` films the order and the couple's room (it copies `chat.html` into the site for the run and removes it), `rekam-pesan-buka.js`
   the finished invitation. In a film's json, `v` on a stretch of footage is its speed.
   `rekam-tamu.js` films the guest list, the message and a guest answering (needs `film/undangan.json`, written by `rekam-pesan.js`);
   `rekam-kamera.js` films the guest camera. Both answer the database themselves with the sample couple; `-buka` films the photographed phone.
   `rekam-kamera*.js` read the pictures the camera "sees" from `film/dekor/` (Higgsfield jobs in CLAUDE.md, not kept here).
2. `track.py` finds the green phone screen in the opening clip; `screenin.py` lays the filmed page on it, behind the finger.
3. `film/main.html` + `film/<name>.json`: titles, camera moves, which frames play when, voice times.
4. `render.js` (stills with a list of times, or all frames), `mix.py` (voice over ducked music), then ffmpeg:
   1080 x 1920 as the master, 720 x 1280 at crf 25 for the site.
