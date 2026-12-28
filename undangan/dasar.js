/* Nawala Dasar engine: the scroll invitation. No libraries.
   Same couple file as the Premium walk; themes are picked with ?tema=<slug> (see THEMES).
   Reads one couple file (window.NAWALA_INVITE) and brings the skeleton to life:
   the opening with the guest's name, wording sets, events, countdown, calendar, gallery, RSVP by WhatsApp,
   wishes, digital envelope, music, language and the three levels.
   Link options: ?to=Nama+Tamu  ?tema=<slug>  ?lang=en  ?level=1|2|3  ?salam=umum|islam */
(function () {
  'use strict';

  var D = window.NAWALA_INVITE;
  if (!D) return;

  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var params = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { params[k] = v; }); } catch (e) {}
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- Wording sets: chosen per couple ---------- */
  var WORDING = {
    umum: {
      hello: ['Salam bahagia', 'With joy'],
      intro: ['Dengan penuh syukur, kami mengundang Bapak, Ibu, dan Saudara sekalian untuk hadir dan memberi restu pada hari pernikahan kami.',
              'With grateful hearts, we invite you to be with us and to give your blessing on our wedding day.'],
      verse: null, verseRef: null,
      ceremony: ['Upacara pernikahan', 'Wedding ceremony'],
      reception: ['Resepsi', 'Reception'],
      bye: ['Kehadiran dan doa restu Bapak, Ibu, dan Saudara adalah hadiah terindah bagi kami.',
            'Your presence and your blessing are the finest gift we could receive.'],
      sign: ['Dengan hormat, kami yang berbahagia', 'With love and respect']
    },
    islam: {
      hello: ["Assalamu'alaikum Warahmatullahi Wabarakatuh", "Assalamu'alaikum Warahmatullahi Wabarakatuh"],
      intro: ['Dengan memohon rahmat dan rida Allah Subhanahu wa Ta\'ala, kami mengundang Bapak, Ibu, dan Saudara sekalian untuk hadir pada pernikahan kami.',
              'Seeking the mercy and blessing of Allah, we invite you to be with us at our wedding.'],
      verse: ['Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
              'And among His signs is that He created for you spouses from among yourselves, that you may find rest in them, and He placed between you love and mercy.'],
      verseRef: ['QS. Ar-Rum: 21', 'Qur\'an, Ar-Rum 30:21'],
      ceremony: ['Akad nikah', 'Akad nikah'],
      reception: ['Resepsi', 'Reception'],
      bye: ['Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak, Ibu, dan Saudara berkenan hadir dan memberikan doa restu.',
            'It would be an honour and a joy for us if you could come and give your blessing.'],
      sign: ["Wassalamu'alaikum Warahmatullahi Wabarakatuh", "Wassalamu'alaikum Warahmatullahi Wabarakatuh"]
    }
  };

  /* the Dasar themes: slug, name, and whether writing on the picture is dark (light) or light (dark) */
  var THEMES = {
    'putih-klasik': ['Putih Klasik', 'Classic White', 'light'], 'sage': ['Sage', 'Sage', 'light'], 'dusty-rose': ['Dusty Rose', 'Dusty Rose', 'light'],
    'emas-lembut': ['Emas Lembut', 'Soft Gold', 'light'], 'biru-langit': ['Biru Langit', 'Sky Blue', 'light'], 'lavender': ['Lavender', 'Lavender', 'light'],
    'terakota': ['Terakota', 'Terracotta', 'light'], 'daun-tropis': ['Daun Tropis', 'Tropical Leaf', 'light'], 'marun': ['Marun', 'Maroon', 'dark'],
    'melati': ['Melati', 'Jasmine', 'light'], 'senja': ['Senja', 'Sunset', 'light'], 'malam-bintang': ['Malam Bintang', 'Starry Night', 'dark'],
    /* the painted themes (fourth field: their family): a painted picture, its palette, and its own flowers on the card corners */
    'sage-pagi': ["Sage Pagi", "Sage Morning", 'light', 'bunga'],
    'mawar-debu': ["Mawar Debu", "Dusty Rose Garden", 'light', 'bunga'],
    'lila': ["Lila", "Lilac", 'light', 'bunga'],
    'terakota-kering': ["Terakota Kering", "Dried Terracotta", 'light', 'bunga'],
    'navy-emas': ["Navy Emas", "Navy and Gold", 'dark', 'bunga'],
    'gading': ["Gading", "Ivory", 'light', 'bunga'],
    'peoni': ["Peoni", "Peony", 'light', 'bunga'],
    'zaitun': ["Zaitun", "Olive Grove", 'light', 'bunga'],
    'mentega': ["Kuning Mentega", "Butter Yellow", 'light', 'bunga'],
    'persik': ["Persik", "Peach", 'light', 'bunga'],
    'hortensia': ["Hortensia", "Hydrangea", 'light', 'bunga'],
    'anggrek': ["Anggrek", "Orchid", 'light', 'bunga'],
    'bunga-liar': ["Bunga Liar", "Wildflowers", 'light', 'bunga'],
    'lili-putih': ["Lili Putih", "White Lily", 'light', 'bunga'],
    'anggur-merah': ["Anggur Merah", "Burgundy", 'dark', 'bunga'],
    'kamomil': ["Kamomil", "Chamomile", 'light', 'bunga'],
    'tulip': ["Tulip", "Tulip Fields", 'light', 'bunga'],
    'matahari': ["Bunga Matahari", "Sunflower", 'light', 'bunga'],
    'sawah': ["Sawah Terasering", "Rice Terraces", 'light', 'tempat'],
    'toba': ["Danau Toba", "Lake Toba", 'light', 'tempat'],
    'bromo': ["Bromo Subuh", "Bromo at Dawn", 'light', 'tempat'],
    'raja-ampat': ["Raja Ampat", "Raja Ampat", 'light', 'tempat'],
    'dieng': ["Dieng Berkabut", "Misty Dieng", 'light', 'tempat'],
    'kebun-teh': ["Kebun Teh", "Tea Plantation", 'light', 'tempat'],
    'belitung': ["Belitung", "Belitung Shore", 'light', 'tempat'],
    'rinjani': ["Rinjani", "Rinjani", 'light', 'tempat'],
    'labuan-bajo': ["Labuan Bajo", "Labuan Bajo", 'light', 'tempat'],
    'kelimutu': ["Kelimutu", "Kelimutu", 'light', 'tempat'],
    'ngarai': ["Ngarai Sianok", "Sianok Canyon", 'light', 'tempat'],
    'sumba': ["Savana Sumba", "Sumba Savanna", 'light', 'tempat'],
    'ijen': ["Kawah Ijen", "Ijen Night", 'dark', 'tempat'],
    'braga': ["Braga", "Braga Street", 'light', 'tempat'],
    'kota-tua': ["Kota Tua", "Old Batavia", 'light', 'tempat'],
    'ubud': ["Hutan Ubud", "Ubud Forest", 'light', 'tempat'],
    'pinisi': ["Pinisi", "Phinisi Sail", 'light', 'tempat'],
    'danau-sentani': ["Danau Sentani", "Lake Sentani", 'light', 'tempat'],
    'lengkung-islami': ["Lengkung Islami", "Islamic Arch", 'light', 'budaya'],
    'mihrab-lentera': ["Lentera Mihrab", "Lantern Niche", 'dark', 'budaya'],
    'geometri': ["Geometri Islami", "Islamic Geometry", 'light', 'budaya'],
    'parang': ["Batik Parang", "Batik Parang", 'light', 'budaya'],
    'kawung': ["Batik Kawung", "Batik Kawung", 'light', 'budaya'],
    'mega-mendung': ["Mega Mendung", "Mega Mendung", 'light', 'budaya'],
    'songket-minang': ["Songket Minang", "Minang Songket", 'dark', 'budaya'],
    'rumah-gadang': ["Rumah Gadang", "Rumah Gadang", 'light', 'budaya'],
    'peranakan': ["Ubin Peranakan", "Peranakan Tiles", 'light', 'budaya'],
    'lampion': ["Lampion Merah", "Red Lanterns", 'light', 'budaya'],
    'penjor': ["Penjor Bali", "Bali Penjor", 'light', 'budaya'],
    'toraja': ["Ukiran Toraja", "Toraja Carving", 'light', 'budaya'],
    'dayak': ["Motif Dayak", "Dayak Motif", 'light', 'budaya'],
    'angklung': ["Angklung", "Angklung", 'light', 'budaya'],
    'gunungan': ["Gunungan", "Gunungan", 'light', 'budaya'],
    'songket-limar': ["Songket Limar", "Limar Songket", 'dark', 'budaya'],
    'kapel-kaca': ["Kapel Kaca", "Glass Chapel", 'light', 'budaya'],
    'gerbang-bali': ["Candi Bentar", "Bali Split Gate", 'light', 'budaya'],
    'fajar': ["Fajar", "First Light", 'light', 'waktu'],
    'golden-hour': ["Golden Hour", "Golden Hour", 'light', 'waktu'],
    'jingga': ["Senja Jingga", "Orange Dusk", 'light', 'waktu'],
    'biru-malam': ["Biru Malam", "Blue Night", 'dark', 'waktu'],
    'hujan': ["Hujan Taman", "Garden Rain", 'light', 'waktu'],
    'pantai-siang': ["Pantai Siang", "Midday Beach", 'light', 'waktu'],
    'sakura': ["Musim Semi", "Spring", 'light', 'waktu'],
    'gugur': ["Musim Gugur", "Autumn", 'light', 'waktu'],
    'salju': ["Musim Salju", "Winter", 'light', 'waktu'],
    'kabut-pinus': ["Kabut Pinus", "Pine Mist", 'light', 'waktu'],
    'purnama': ["Bulan Purnama", "Full Moon", 'dark', 'waktu'],
    'pelangi': ["Pelangi", "Rainbow", 'light', 'waktu'],
    'embun': ["Embun Pagi", "Morning Dew", 'light', 'waktu'],
    'kunang': ["Kunang-Kunang", "Fireflies", 'dark', 'waktu'],
    'langit-ungu': ["Langit Ungu", "Violet Sky", 'light', 'waktu'],
    'padang': ["Padang Rumput", "Grassland", 'light', 'waktu'],
    'laut-subuh': ["Laut Subuh", "Sea at Dawn", 'light', 'waktu'],
    'bintang-jatuh': ["Bintang Jatuh", "Shooting Stars", 'dark', 'waktu'],
    /* the living themes (27 Nov 2026, family hidup): scenery in moving layers, see hidup.js; written by tools/hidup.py */
    /* gen:hidup */
    "lili-merona": ["Lili Merona", "Blushing Lilies", "light", "hidup"],
    "lili-gading": ["Lili Gading", "Ivory Lilies", "light", "hidup"],
    "sakura-gugur": ["Sakura Berguguran", "Falling Cherry Blossom", "light", "hidup"],
    "fuji-semi": ["Fuji Musim Semi", "Fuji in Spring", "light", "hidup"],
    "ladang-poppy": ["Ladang Poppy", "Poppy Field", "light", "hidup"],
    "padang-aster": ["Padang Aster", "Daisy Meadow", "light", "hidup"],
    "kebun-rahasia": ["Kebun Rahasia", "Secret Garden", "light", "hidup"],
    "wisteria-ungu": ["Wisteria Ungu", "Purple Wisteria", "light", "hidup"],
    "gapura-mawar": ["Gapura Mawar", "Rose Arch", "light", "hidup"],
    "rimba-tropis": ["Rimba Tropis", "Tropical Jungle", "light", "hidup"],
    "kembang-sepatu": ["Kembang Sepatu", "Hibiscus", "light", "hidup"],
    "emas-malam": ["Emas Malam", "Gold at Night", "dark", "hidup"],
    "kolibri-emas": ["Kolibri Emas", "Golden Hummingbirds", "light", "hidup"],
    "merak-zamrud": ["Merak Zamrud", "Emerald Peacock", "dark", "hidup"],
    "herbarium": ["Herbarium", "Herbarium", "light", "hidup"],
    "bunga-tekan": ["Bunga Tekan", "Pressed Flowers", "light", "hidup"],
    "puncak-pagi": ["Puncak Pagi", "Morning Peaks", "light", "hidup"],
    "desa-alpen": ["Desa Alpen", "Alpine Village", "light", "hidup"],
    "jelajah-berdua": ["Jelajah Berdua", "Adventure for Two", "light", "hidup"],
    "pastel-semi": ["Pastel Musim Semi", "Spring Pastels", "light", "hidup"],
    "peoni-merona": ["Peoni Merona", "Blushing Peonies", "light", "hidup"],
    "hortensia-salju": ["Hortensia Salju", "Snow Hydrangea", "light", "hidup"],
    "jingga-senja": ["Jingga Senja", "Orange Dusk", "light", "hidup"],
    "krokus-ungu": ["Krokus Ungu", "Violet Crocus", "light", "hidup"],
    "boho-pampas": ["Boho Pampas", "Boho Pampas", "light", "hidup"],
    "ladang-matahari": ["Ladang Matahari", "Sunflower Field", "light", "hidup"],
    "lili-marun": ["Lili Marun", "Maroon Lily", "dark", "hidup"],
    "gerbera-ceria": ["Gerbera Ceria", "Cheerful Gerbera", "light", "hidup"],
    "pesta-topeng": ["Pesta Topeng", "Masquerade", "dark", "hidup"],
    "sakura-malam": ["Sakura Malam", "Cherry Blossom Night", "dark", "hidup"],
    "lili-stargazer": ["Lili Stargazer", "Stargazer Lilies", "light", "hidup"],
    "lili-cat-air": ["Lili Cat Air", "Watercolour Lilies", "light", "hidup"],
    "bingkai-emas": ["Bingkai Emas", "Gold Frame", "light", "hidup"],
    "segel-pita": ["Segel Pita", "Ribbon Seal", "light", "hidup"],
    "sahabat-rimba": ["Sahabat Rimba", "Forest Friends", "light", "hidup"],
    "amarilis": ["Amarilis", "Amaryllis", "light", "hidup"],
    "kala-lili": ["Kala Lili", "Calla Lily", "light", "hidup"],
    "kupu-apel": ["Kupu-Kupu Bunga Apel", "Butterfly on Apple Blossom", "light", "hidup"],
    "semak-biru": ["Semak Biru", "Blue Blossom", "light", "hidup"],
    "taman-sakura": ["Taman Sakura", "Cherry Garden", "light", "hidup"],
    "macan-emas": ["Macan Emas", "Golden Leopard", "dark", "hidup"],
    "lili-emas": ["Lili Emas", "Lilies and Gold", "light", "hidup"],
    "tropis-emas": ["Tropis Emas", "Tropical Gold", "dark", "hidup"],
    "wisteria-gapura": ["Gapura Wisteria", "Wisteria Arch", "light", "hidup"],
    "herbarium-malam": ["Herbarium Malam", "Herbarium by Night", "dark", "hidup"],
    "padang-malam": ["Padang Malam", "Meadow at Night", "dark", "hidup"],
    "kebun-malam": ["Kebun Malam", "Garden at Night", "dark", "hidup"],
    "lili-lembayung": ["Lili Lembayung", "Violet Lilies", "light", "hidup"],
    "lili-biru": ["Lili Biru", "Blue Lilies", "light", "hidup"],
    "lili-kuning": ["Lili Kuning", "Yellow Lilies", "light", "hidup"],
    "peoni-putih": ["Peoni Putih", "White Peonies", "light", "hidup"],
    "kawan-gunung": ["Kawan Gunung", "Mountain Friends", "light", "hidup"],
    "rimba-raya": ["Rimba Raya", "Deep Jungle", "light", "hidup"],
    "daun-hijau": ["Daun Hijau", "Greenery", "light", "hidup"],
    "bingkai-persik": ["Bingkai Persik", "Peach Frame", "light", "hidup"],
    "bingkai-malam": ["Bingkai Malam", "Night Frame", "dark", "hidup"],
    "kartu-pos-fuji": ["Kartu Pos Fuji", "Postcard from Fuji", "light", "hidup"],
    "aster-ceria": ["Aster Ceria", "Sunny Daisy", "light", "hidup"],
    "langit-musim-panas": ["Langit Musim Panas", "Summer Sky", "light", "hidup"],
    "senja-berawan": ["Senja Berawan", "Clouded Sunset", "light", "hidup"],
    "awan-merah-muda": ["Awan Merah Muda", "Pink Clouds", "light", "hidup"],
    "malam-purnama": ["Malam Purnama", "Full Moon Night", "dark", "hidup"],
    "bulan-sabit": ["Bulan Sabit", "Crescent Moon", "dark", "hidup"],
    "pelangi-cat-air": ["Pelangi Cat Air", "Watercolour Rainbow", "light", "hidup"],
    "lampion-terbang": ["Lampion Terbang", "Sky Lanterns", "dark", "hidup"],
    "lentera-malam": ["Lentera Malam", "Night Lanterns", "dark", "hidup"],
    "pesta-kebun": ["Pesta Kebun", "Garden Party", "light", "hidup"],
    "melati-putih": ["Melati Putih", "White Jasmine", "light", "hidup"],
    "janur-kuning": ["Janur Kuning", "Janur Kuning", "light", "hidup"],
    "joglo-jawa": ["Joglo Jawa", "Javanese Joglo", "light", "hidup"],
    "pengantin-jawa": ["Pengantin Jawa", "Javanese Bride and Groom", "light", "hidup"],
    "pengantin-putih": ["Pengantin Putih", "Bride and Groom in White", "light", "hidup"],
    "pengantin-andalas": ["Pengantin Andalas", "Sumatran Bride and Groom", "light", "hidup"],
    "akad-melati": ["Akad Melati", "Jasmine Akad", "light", "hidup"],
    "pasangan-ceria": ["Pasangan Ceria", "Cheerful Couple", "light", "hidup"],
    "nusantara-berpasangan": ["Nusantara Berpasangan", "Couples of the Archipelago", "light", "hidup"],
    "pengantin-klasik": ["Pengantin Klasik", "Classic Bride and Groom", "light", "hidup"],
    "sawah-pagi": ["Sawah Pagi", "Morning in the Rice Fields", "light", "hidup"],
    "rumpun-bambu": ["Rumpun Bambu", "Bamboo Grove", "light", "hidup"],
    "puspa-nusantara": ["Puspa Nusantara", "Flowers of the Archipelago", "light", "hidup"],
    "rimba-borneo": ["Rimba Borneo", "Borneo Rainforest", "light", "hidup"],
    "dahlia-merona": ["Dahlia Merona", "Blushing Dahlia", "light", "hidup"],
    "dahlia-malam": ["Dahlia Malam", "Midnight Dahlia", "dark", "hidup"],
    "anggrek-bulan": ["Anggrek Bulan", "Moon Orchid", "light", "hidup"],
    "teratai-kolam": ["Teratai Kolam", "Lotus Pond", "light", "hidup"],
    "kolam-koi": ["Kolam Koi", "Koi Pond", "light", "hidup"],
    "capung-senja": ["Capung Senja", "Dragonflies at Dusk", "light", "hidup"],
    "tulip-musim-semi": ["Tulip Musim Semi", "Spring Tulips", "light", "hidup"],
    "magnolia-gading": ["Magnolia Gading", "Ivory Magnolia", "light", "hidup"],
    "peoni-sutra": ["Peoni Sutra", "Silk Peony", "light", "hidup"],
    "sakura-fajar": ["Sakura Fajar", "Cherry Blossom at Dawn", "light", "hidup"],
    "ladang-lavender": ["Ladang Lavender", "Lavender Field", "light", "hidup"],
    "pita-lavender": ["Pita Lavender", "Lavender Ribbon", "light", "hidup"],
    "pantai-biru": ["Pantai Biru", "Blue Shore", "light", "hidup"],
    "taman-laut": ["Taman Laut", "Sea Garden", "dark", "hidup"],
    "hutan-pinus": ["Hutan Pinus", "Pine Forest", "light", "hidup"],
    "danau-tenang": ["Danau Tenang", "Still Lake", "light", "hidup"],
    "kota-malam": ["Kota Malam", "City at Night", "dark", "hidup"],
    "kebun-anggur": ["Kebun Anggur", "Vineyard", "light", "hidup"],
    "salju-pertama": ["Salju Pertama", "First Snow", "light", "hidup"],
    "daun-gugur": ["Daun Gugur", "Autumn Leaves", "light", "hidup"],
    "bulu-angsa": ["Bulu Angsa", "Swan Feathers", "dark", "hidup"],
    "konfeti-emas": ["Konfeti Emas", "Gold Confetti", "dark", "hidup"],
    "geometri-emas": ["Geometri Emas", "Gold Geometry", "light", "hidup"],
    "marmer-emas": ["Marmer Emas", "Marble and Gold", "light", "hidup"],
    "surat-cinta": ["Surat Cinta", "Love Letter", "light", "hidup"],
    "kliping-kenangan": ["Kliping Kenangan", "Scrapbook", "light", "hidup"],
    "perahu-kertas": ["Perahu Kertas", "Paper Boats", "light", "hidup"],
    "jendela-tua": ["Jendela Tua", "Old Windows", "light", "hidup"],
    "karangan-daun": ["Karangan Daun", "Leaf Wreaths", "light", "hidup"],
    "mobil-klasik": ["Mobil Klasik", "Vintage Cars", "light", "hidup"],
    "safari-ceria": ["Safari Ceria", "Happy Safari", "light", "hidup"],
    "kawan-hutan": ["Kawan Hutan", "Woodland Friends", "light", "hidup"],
    "buket-pengantin": ["Buket Pengantin", "Bridal Bouquet", "light", "hidup"],
    "mawar-merah": ["Mawar Merah", "Red Roses", "light", "hidup"],
    "bunga-matahari": ["Bunga Matahari", "Sunflowers", "light", "hidup"],
    "pesta-merah-muda": ["Pesta Merah Muda", "Pink Party", "light", "hidup"],
    "kebaya-beskap": ["Kebaya dan Beskap", "Kebaya and Beskap", "light", "hidup"],
    "linen-putih": ["Linen Putih", "White Linen", "light", "hidup"],
    "sapuan-warna": ["Sapuan Warna", "Colour Wash", "light", "hidup"],
    "tinta-biru": ["Tinta Biru", "Blue Ink", "light", "hidup"],
    "matahari-pagi": ["Matahari Pagi", "Morning Sun", "light", "hidup"],
    "taburan-bintang": ["Taburan Bintang", "Scattered Stars", "dark", "hidup"],
/* /gen:hidup */
  };
  var GROUPS = [['foto', 'Foto', 'Photographs'], ['bunga', 'Bunga dan warna', 'Flowers and colour'], ['tempat', 'Tempat di Indonesia', 'Places in Indonesia'], ['budaya', 'Iman dan budaya', 'Faith and culture'], ['waktu', 'Musim dan waktu', 'Seasons and times of day'], ['hidup', 'Lukisan hidup', 'Living pictures']];

  var state = {
    lang: params.lang === 'en' ? 'en' : (params.lang === 'id' ? 'id' : (store('nawala-lang') === 'en' ? 'en' : 'id')),
    theme: THEMES[params.tema] ? params.tema : (THEMES[D.dasarTheme] ? D.dasarTheme : 'putih-klasik'),
    level: Math.min(3, Math.max(1, parseInt(params.level, 10) || D.level || 3)),
    wording: WORDING[params.salam] ? params.salam : (WORDING[D.wording] ? D.wording : 'umum'),
    guest: (params.to || params.kepada || (D.sample && D.sampleGuest) || '').replace(/\s+/g, ' ').trim().slice(0, 60)
  };

  /* ---------- Two languages: every element keeps both texts ---------- */
  function say(el, pair) {
    if (!el) return;
    if (typeof pair === 'string') pair = [pair, pair];
    el.setAttribute('data-id', pair[0]);
    el.setAttribute('data-en', pair[1]);
    el.textContent = pair[state.lang === 'en' ? 1 : 0];
  }
  function relabel() {
    $$('[data-en]').forEach(function (el) {
      if (el.children.length) return;
      if (!el.hasAttribute('data-id')) el.setAttribute('data-id', el.textContent);
      el.textContent = state.lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-id');
    });
    root.lang = state.lang;
    var b = $('#lang');
    b.textContent = state.lang === 'en' ? 'ID' : 'EN';
    b.setAttribute('aria-label', state.lang === 'en' ? 'Ganti ke bahasa Indonesia' : 'Switch to English');
    $('#music').setAttribute('aria-label', state.lang === 'en' ? 'Music' : 'Musik');
  }
  function t(id, en) { return state.lang === 'en' ? en : id; }
  function make(tag, cls, pair) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (pair !== undefined) say(el, pair);
    return el;
  }
  function icon(d) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); svg.appendChild(p);
    return svg;
  }

  /* ---------- Dates ---------- */
  var DAY = [['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']];
  var MON = [['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
             ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']];
  var ymd = D.date.split('-').map(Number);
  var weekday = new Date(Date.UTC(ymd[0], ymd[1] - 1, ymd[2])).getUTCDay();
  var datePair = [0, 1].map(function (i) { return DAY[i][weekday] + ', ' + ymd[2] + ' ' + MON[i][ymd[1] - 1] + ' ' + ymd[0]; });
  function at(hm) { var p = hm.split(':').map(Number); return Date.UTC(ymd[0], ymd[1] - 1, ymd[2], p[0] - (D.utcOffset || 0), p[1]); }
  function clock(hm) { return hm.replace(':', '.'); }
  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, ''); }

  /* ---------- Fill the page ---------- */
  function pick(path) { return path.split('.').reduce(function (o, k) { return o && o[k]; }, D); }

  function guestPair() { return state.guest ? [state.guest, state.guest] : ['Tamu undangan', 'Our guest']; }
  function setGuest(name) {
    state.guest = (name || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    $$('[data-f="guest"]').forEach(function (el) {
      say(el, guestPair());
      el.classList.toggle('is-long', state.guest.length > 16);
    });
  }

  function fill() {
    $$('[data-f]').forEach(function (el) {
      var k = el.getAttribute('data-f');
      if (k === 'guest') return;
      if (k === 'date') return say(el, datePair);
      var v = pick(k);
      if (v) say(el, v);
    });
    setGuest(state.guest);
    document.title = t('Undangan pernikahan ', 'The wedding of ') + D.bride.short + ' & ' + D.groom.short;

    /* story */
    var story = $('#story'); story.textContent = '';
    (D.story || []).forEach(function (s) {
      var li = make('li');
      li.appendChild(make('span', '', s.when));
      li.appendChild(make('b', '', s.title));
      li.appendChild(make('p', '', s.text));
      story.appendChild(li);
    });
    if (!(D.story || []).length) $('#cerita').hidden = true;

    /* dress, stream */
    if (D.dress) {
      say($('#dress-note'), D.dress.note);
      var sw = $('#swatches'); sw.textContent = '';
      D.dress.colours.forEach(function (c) {
        var li = make('li'); var dot = make('i'); dot.style.background = c[0];
        li.appendChild(dot); li.appendChild(make('span', '', [c[1], c[2]])); sw.appendChild(li);
      });
    } else $('#dress').hidden = true;
    if (D.stream) {
      say($('#stream-note'), D.stream.note);
      if (D.stream.url) { $('#stream-link').href = D.stream.url; $('#stream-link').hidden = false; }
    } else $('#stream').hidden = true;

    /* gifts */
    var gifts = $('#gifts'); gifts.textContent = '';
    (D.gifts || []).forEach(function (g) {
      var row = make('div', 'acct'); var info = make('div');
      info.appendChild(make('span', '', g.bank));
      info.appendChild(make('b', '', g.number));
      info.appendChild(make('span', '', [' a.n. ' + g.name, 'in the name of ' + g.name]));
      var btn = make('button', 'copy', ['Salin', 'Copy']); btn.type = 'button';
      btn.addEventListener('click', function () { copy(g.number.replace(/\s/g, ''), btn); });
      row.appendChild(info); row.appendChild(btn); gifts.appendChild(row);
    });
    if (D.giftAddress) { say($('#gift-addr'), D.giftAddress); $('#gift-addr-wrap').hidden = false; }
    if (!(D.gifts || []).length && !D.giftAddress) $('#hadiah').hidden = true;

    wall();
    $('#sample-note').hidden = !D.sample;
    $('#review').hidden = !D.sample || !/[?&]tinjau=1(&|$)/.test(location.search);   /* the review sheet is ours, not the visitor's */
  }

  function wording() {
    var W = WORDING[state.wording];
    $$('[data-w]').forEach(function (el) {
      var v = W[el.getAttribute('data-w')];
      el.hidden = !v;
      if (v) say(el, v);
    });
    events();
  }

  var PIN = 'M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z';
  var CLOCK = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.500V12l3 2';
  function events() {
    var W = WORDING[state.wording];
    var box = $('#events'); box.textContent = '';
    D.events.forEach(function (ev, i) {
      var el = make('div', 'event');
      el.appendChild(make('h3', '', W[ev.kind] || ev.title));
      var r1 = make('div', 'event__row'); r1.appendChild(icon(CLOCK));
      var p1 = make('p'); p1.appendChild(make('b', '', [clock(ev.start) + ' sampai ' + clock(ev.end) + ' ' + D.zone, clock(ev.start) + ' to ' + clock(ev.end) + ' ' + D.zone]));
      p1.appendChild(make('span', '', datePair)); r1.appendChild(p1); el.appendChild(r1);
      var r2 = make('div', 'event__row'); r2.appendChild(icon(PIN));
      var p2 = make('p'); p2.appendChild(make('b', '', ev.place)); p2.appendChild(make('span', '', ev.address)); r2.appendChild(p2); el.appendChild(r2);
      var next = D.events[i + 1];
      if (ev.map && !(next && next.map === ev.map)) {
        var a = make('a', 'btn btn--line btn--wide', ['Buka peta', 'Open the map']);
        a.href = ev.map; a.target = '_blank'; a.rel = 'noopener'; el.appendChild(a);
      }
      box.appendChild(el);
    });
    var first = D.events[0], last = D.events[D.events.length - 1];
    $('#cal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(t('Pernikahan ', 'Wedding of ') + D.bride.short + ' & ' + D.groom.short) +
      '&dates=' + stamp(at(first.start)) + '/' + stamp(at(last.end)) +
      '&location=' + encodeURIComponent(first.place + ', ' + first.address);
  }

  /* ---------- Countdown ---------- */
  var target = at(D.events[0].start);
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    $('#c-d').textContent = Math.floor(s / 86400);
    $('#c-h').textContent = pad(Math.floor(s % 86400 / 3600));
    $('#c-m').textContent = pad(Math.floor(s % 3600 / 60));
    $('#c-s').textContent = pad(s % 60);
  }
  var live = false;
  setInterval(function () { if (live && !document.hidden) tick(); }, 1000);

  /* ---------- Copy ---------- */
  function copy(text, btn) {
    function ok() {
      btn.classList.add('is-ok'); say(btn, ['Tersalin', 'Copied']);
      setTimeout(function () { btn.classList.remove('is-ok'); say(btn, ['Salin', 'Copy']); }, 1800);
    }
    function old() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta); ta.select();
      try { if (document.execCommand('copy')) ok(); } catch (e) {}
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
  }

  /* ---------- Wishes ----------
     A real couple's invitation (not a sample, and with a slug the team registered in the console) keeps answers and
     wishes in the Nawala database; guests read the wishes the team has not hidden. Samples never save anything. */
  var DB = window.NAWALA_DB, live = !!(DB && window.fetch && window.Promise && !D.sample && D.slug), guests = null;
  var wishKey = 'nawala-wish-' + (D.bride.short + '-' + D.groom.short).toLowerCase();
  function mine() { try { return JSON.parse(store(wishKey) || 'null'); } catch (e) { return null; } }
  function wall() {
    var ul = $('#wishes'); ul.textContent = '';
    var m = mine();
    if (m && m.text) {
      var li = make('li', 'wish is-mine'); var b = make('b'); b.textContent = m.name + ' ';
      b.appendChild(make('span', 'tag', ['dari Anda', 'from you']));
      li.appendChild(b); var p = make('p'); p.textContent = m.text; li.appendChild(p); ul.appendChild(li);
    }
    (guests || D.wishes || []).forEach(function (w) {
      if (guests && m && w.name === m.name && w.text === m.text) return;   /* already shown as "from you" */
      var li = make('li', 'wish'); var b = make('b'); b.textContent = w.name + ' ';
      if (D.sample) b.appendChild(make('span', 'tag', ['contoh', 'sample']));
      li.appendChild(b); li.appendChild(make('p', '', w.text)); ul.appendChild(li);
    });
    $('#ucapan').hidden = !ul.children.length;
  }

  if (live) DB.rpc('guest_wishes', { p_invitation: D.slug }).then(function (list) { if (Array.isArray(list)) { guests = list; wall(); relabel(); } }, function () {});

  /* ---------- RSVP: saved to the database on a live invitation; written out for WhatsApp on a sample, or if saving fails ---------- */
  /* the key in the guest's own link (&k=): with it the answer counts as that guest's; without it, as unconfirmed */
  var linkKey = /^[a-z0-9]{12}$/.test(params.k || '') ? params.k : null;
  var busy = false, viaWa = !live, keptKey = 'nawala-rsvp-' + (D.slug || 'contoh');
  function kept() { try { return JSON.parse(store(keptKey) || '{}') || {}; } catch (e) { return {}; } }
  function sendLabel() {
    say($('span', send), viaWa ? ['Kirim lewat WhatsApp', 'Send by WhatsApp'] : ['Kirim jawaban', 'Send my answer']);
    var mark = $('svg', send); if (mark) mark.style.display = viaWa ? '' : 'none';   /* the WhatsApp mark only when it goes there */
    send.nextElementSibling.hidden = !viaWa;   /* and so with the line that says WhatsApp will open */
  }
  function finish(saved) {
    say($('#done p'), saved ? ['Jawaban Anda sudah tersimpan dan sampai kepada kami.', 'Your answer is saved and has reached us.']
      : ['Jawaban Anda sudah tertulis di WhatsApp. Jawaban sampai kepada kami setelah Anda menekan kirim di sana.', 'Your answer is written out in WhatsApp. It reaches us once you press send there.']);
    form.hidden = true; var d = $('#done'); d.hidden = false;
    requestAnimationFrame(function () { d.classList.add('is-on'); });
  }
  var form = $('#form'), nameIn = $('#f-name'), wishIn = $('#f-wish'), countOut = $('#f-count'), send = $('#send');
  var count = 1;
  function answer() { var r = $('input[name="hadir"]:checked', form); return r ? r.value : 'ya'; }
  function message() {
    var a = answer(), n = nameIn.value.trim();
    var lines = [t('Halo ', 'Hello ') + D.bride.short + ' & ' + D.groom.short + ',',
      t('Nama: ', 'Name: ') + n,
      t('Kehadiran: ', 'Attendance: ') + (a === 'ya' ? t('Hadir, ' + count + ' orang', 'Coming, ' + count + (count > 1 ? ' people' : ' person')) : a === 'tidak' ? t('Tidak dapat hadir', 'Cannot come') : t('Belum pasti', 'Not sure yet'))];
    var w = state.level >= 2 ? wishIn.value.trim() : '';
    if (w) lines.push(t('Ucapan: ', 'Wish: ') + w);
    return lines.join('\n');
  }
  function refresh() {
    $('#f-count-wrap').hidden = answer() !== 'ya';
    countOut.textContent = count;
    $('#f-less').disabled = count <= 1; $('#f-more').disabled = count >= 5;
    send.href = 'https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(message());
  }
  form.addEventListener('input', function () { $('#f-err').hidden = true; refresh(); });
  form.addEventListener('change', refresh);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('#f-less').addEventListener('click', function () { count = Math.max(1, count - 1); refresh(); });
  $('#f-more').addEventListener('click', function () { count = Math.min(5, count + 1); refresh(); });
  send.addEventListener('click', function (e) {
    var n = nameIn.value.trim();
    if (!n) { e.preventDefault(); say($('#f-err'), ['Mohon isi nama terlebih dahulu.', 'Please write your name first.']); $('#f-err').hidden = false; nameIn.focus(); return; }
    refresh();
    var w = state.level >= 2 ? wishIn.value.trim() : '';
    if (w) { store(wishKey, JSON.stringify({ name: n, text: w })); wall(); relabel(); }
    if (!viaWa) {
      e.preventDefault();
      if (busy) return;
      busy = true; send.setAttribute('aria-busy', 'true');
      var a = answer(), had = kept();
      Promise.all([
        DB.rpc('guest_rsvp', { p_invitation: D.slug, p_guest: n, p_attending: a === 'ya' ? 'hadir' : a === 'tidak' ? 'tidak' : 'ragu', p_headcount: count, p_replace: had.rsvp || null, p_key: linkKey }),
        w ? DB.rpc('guest_wish', { p_invitation: D.slug, p_guest: n, p_body: w, p_replace: had.wish || null, p_key: linkKey }) : (had.wish || null)
      ]).then(function (r) {
        if (!r[0]) throw new Error('not kept');
        store(keptKey, JSON.stringify({ rsvp: r[0], wish: r[1] || null }));
        finish(true);
      }).catch(function () {   /* the way out: the same answer, written out for WhatsApp */
        viaWa = true; sendLabel();
        say($('#f-err'), ['Jawaban belum bisa disimpan. Ketuk sekali lagi untuk mengirimnya lewat WhatsApp.', 'Your answer could not be saved. Tap once more to send it by WhatsApp.']);
        $('#f-err').hidden = false;
      }).then(function () { busy = false; send.removeAttribute('aria-busy'); });
      return;
    }
    setTimeout(function () { finish(false); }, 500);
  });
  sendLabel();
  $('#again').addEventListener('click', function () { var d = $('#done'); d.hidden = true; d.classList.remove('is-on'); form.hidden = false; nameIn.focus(); });

  /* ---------- The couple's own photos (live invitations), in Nawala's place ---------- */
  var PH = D.photos || {};
  function okPhoto(u) { return (D.sample === true && !!window.NAWALA_PASANGAN && NAWALA_PASANGAN.ok(u)) || typeof u === 'string' && /^https:\/\/erwddnobnagpglkpvdfm\.supabase\.co\/storage\/v1\/object\/public\/media\/inv\/[a-z0-9\/-]+\.(webp|jpg)$/.test(u)
    /* the Imagination Room's own photos, kept on this device (imajinasi.js): only on samples */
    || (window.NAWALA_IMAJINASI === true && D.sample === true && typeof u === 'string' && /^data:image\/(jpeg|webp|png);base64,/.test(u)); }
  function photo(u, cls) { var im = new Image(); im.className = cls; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = u; return im; }
  var people = $$('#mempelai .person > img');
  if (people[0] && okPhoto(PH.bride)) people[0].replaceWith(photo(PH.bride, 'portrait'));
  if (people[1] && okPhoto(PH.groom)) people[1].replaceWith(photo(PH.groom, 'portrait'));
  if (okPhoto(PH.cover)) { var cd = $('.cover__date'); if (cd) cd.parentNode.insertBefore(photo(PH.cover, 'cover__photo'), cd.nextSibling); }
  var album = (PH.gallery || []).filter(okPhoto).slice(0, 8);
  if (album.length) {
    var sh = $('#shots'); sh.textContent = '';
    album.forEach(function (u, i) {
      var b = make('button', 'shot shot--photo' + (i === 0 || (i === album.length - 1 && album.length % 2 === 0) ? ' shot--wide' : '')); b.type = 'button';
      b.setAttribute('aria-label', 'Foto ' + (i + 1)); b.appendChild(photo(u, 'ph')); sh.appendChild(b);
    });
  }
  /* links inside the page scroll to their part, also when the page is served under another address (<base>) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null, id = a && a.getAttribute('href').slice(1);
    if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- Gallery ---------- */
  var box = $('#lightbox');
  $('#shots').addEventListener('click', function (e) {
    var s = e.target.closest ? e.target.closest('.shot') : null;
    if (!s || !box.showModal) return;
    var slot = $('#lightbox-slot'); slot.textContent = '';
    var c = document.createElement('div'); c.className = s.className; c.setAttribute('data-plate', s.getAttribute('data-plate'));
    $$('img', s).forEach(function (im) { c.appendChild(im.cloneNode()); });
    slot.appendChild(c); box.showModal();
  });
  $('#lightbox-x').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });

  /* ---------- Music: starts with the tap that opens the letter ---------- */
  var audio = $('#audio'), musicBtn = $('#music'), triedFallback = false, wanted = false;
  var conn = navigator.connection || {};
  var thrifty = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  function musicOn() { return D.music && state.level >= 2; }
  function showMusic() { musicBtn.hidden = !musicOn(); if (!musicOn()) stop(); }
  function play() {
    if (!musicOn()) return;
    wanted = true;
    if (!audio.getAttribute('src')) audio.src = D.music.src;
    audio.volume = 0.6;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }
  function stop() { wanted = false; audio.pause(); }
  audio.addEventListener('error', function () {
    if (!triedFallback && D.music && D.music.fallback) { triedFallback = true; audio.src = D.music.fallback; if (wanted) play(); }
    else { musicBtn.hidden = true; wanted = false; }
  });
  audio.addEventListener('playing', function () { musicBtn.setAttribute('aria-pressed', 'true'); });
  audio.addEventListener('pause', function () { musicBtn.setAttribute('aria-pressed', 'false'); });
  musicBtn.addEventListener('click', function () { if (audio.paused) play(); else stop(); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) audio.pause(); else if (wanted) play();
  });

  /* ---------- The opening ---------- */
  var gate = $('#gate'), opening = false, hideT = 0;
  var HEART = 'M12 20.500c-5-3.600-8-6.500-8-10a4.300 4.300 0 0 1 8-2.300 4.300 4.300 0 0 1 8 2.300c0 3.500-3 6.400-8 10z';
  (function hearts() {
    var h = $('#hearts');
    for (var i = 0; i < 9; i++) {
      var el = document.createElement('i'); var a = -Math.PI / 2 + (i - 4) * 0.32, r = 120 + (i % 3) * 46;
      el.style.setProperty('--hx', Math.round(Math.cos(a) * r) + 'px');
      el.style.setProperty('--hy', Math.round(Math.sin(a) * r - 40) + 'px');
      el.style.setProperty('--hs', (0.8 + (i % 4) * 0.25).toFixed(2));
      el.style.setProperty('--hr', ((i % 2 ? 1 : -1) * (8 + i * 3)) + 'deg');
      el.style.setProperty('--hd', (0.15 + i * 0.06).toFixed(2) + 's');
      var svg = icon(HEART); svg.firstChild.setAttribute('fill', 'currentColor'); el.appendChild(svg); h.appendChild(el);
    }
  })();
  function lock(on) { root.classList.toggle('is-locked', on); document.body.classList.toggle('is-locked', on); }
  function inside() {
    lock(false); gate.classList.add('is-gone'); root.classList.add('is-inside');
    clearTimeout(hideT); hideT = setTimeout(function () { gate.hidden = true; }, reduced ? 50 : 1100);
  }
  function open() {
    if (opening) return; opening = true;
    if (!thrifty) play();
    if (reduced) return inside();
    gate.classList.add('is-turn');
    var alt = (root.getAttribute('data-open') || 'nawala') !== 'nawala';   /* a seal, a photo or flowers: shorter than Nawala's flight */
    var amplop = root.hasAttribute('data-amplop');   /* the sealed envelope (amplop.js) keeps its own time */
    setTimeout(function () { gate.classList.add('is-open'); }, amplop ? 620 : alt ? 700 : 900);
    setTimeout(inside, amplop ? 1450 : alt ? 1500 : 2700);
  }
  function replay() {
    clearTimeout(hideT); opening = false; stop(); audio.currentTime = 0;
    gate.hidden = false; gate.classList.remove('is-turn', 'is-open', 'is-gone'); root.classList.remove('is-inside');
    window.scrollTo(0, 0); lock(true);
  }
  $('#open').addEventListener('click', open);
  lock(true);

  /* ---------- Language ---------- */
  $('#lang').addEventListener('click', function () {
    state.lang = state.lang === 'en' ? 'id' : 'en'; store('nawala-lang', state.lang);
    relabel(); events(); relabel(); refresh();
    document.title = t('Undangan pernikahan ', 'The wedding of ') + D.bride.short + ' & ' + D.groom.short;
  });

  /* ---------- Levels and the review sheet ---------- */
  function setLevel(n) {
    state.level = n; root.setAttribute('data-lv', n);
    showMusic(); refresh(); press();
  }
  function setTheme(slug) {
    if (!THEMES[slug]) return;
    state.theme = slug;
    root.setAttribute('data-theme', slug); root.setAttribute('data-tone', THEMES[slug][2]);
    root.setAttribute('data-art', THEMES[slug][3] === 'hidup' ? 'hidup' : (THEMES[slug][3] ? 'lukis' : 'foto'));
    root.setAttribute('data-family', THEMES[slug][3] || 'foto');
    if (window.NAWALA_HIDUP_ENGINE) NAWALA_HIDUP_ENGINE.set(slug);   /* the moving scenery of a living theme; clears it for any other */
    if (window.NAWALA_DESIGN) NAWALA_DESIGN.apply(NAWALA_DESIGN.current());   /* frames follow the family */
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', getComputedStyle(root).getPropertyValue('--main').trim() || '#16301F');
    press();
  }
  (function themeButtons() {
    var box = $('#seg-theme');
    GROUPS.forEach(function (g) {
      box.appendChild(make('p', 'seg__group', [g[1], g[2]]));
      Object.keys(THEMES).forEach(function (slug) {
        if ((THEMES[slug][3] || 'foto') !== g[0]) return;
        var b = make('button', '', [THEMES[slug][0], THEMES[slug][1]]); b.type = 'button'; b.setAttribute('data-v', slug);
        box.appendChild(b);
      });
    });
    box.addEventListener('click', function (e) { var v = e.target.getAttribute('data-v'); if (v) setTheme(v); });
  })();
  function press() {
    $$('#seg-theme button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === state.theme)); });
    $$('#seg-level button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-v') === state.level)); });
    $$('#seg-word button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === state.wording)); });
  }
  var sheet = $('#sheet');
  $('#review').addEventListener('click', function () { $('#sheet-guest').value = state.guest; press(); if (sheet.showModal) sheet.showModal(); });
  $('#seg-level').addEventListener('click', function (e) { var v = e.target.getAttribute('data-v'); if (v) setLevel(+v); });
  $('#seg-word').addEventListener('click', function (e) {
    var v = e.target.getAttribute('data-v'); if (!v) return;
    state.wording = v; wording(); relabel(); press();
  });
  $('#sheet-guest').addEventListener('input', function (e) { setGuest(e.target.value); if (!nameIn.value || nameIn.dataset.auto) { nameIn.value = state.guest; nameIn.dataset.auto = '1'; refresh(); } });
  $('#sheet-x').addEventListener('click', function () { sheet.close(); });
  $('#sheet-replay').addEventListener('click', function () { sheet.close(); replay(); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) sheet.close(); });

  /* ---------- What is on screen ---------- */
  var links = $$('#bar a');
  if ('IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-near'); near.unobserve(e.target); } });
    }, { rootMargin: '120% 0px' });
    var onscreen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('is-live', e.isIntersecting);
        if (e.target.id === 'adegan-acara') { live = e.isIntersecting; if (live) tick(); }
      });
    });
    $$('.scene').forEach(function (s) { onscreen.observe(s); });
    /* the opening comes first: the scenery further down starts loading only once the first screen is complete */
    var later = function () { setTimeout(function () { $$('.scene').forEach(function (s) { near.observe(s); }); }, 600); };
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);

    var show = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); show.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv').forEach(function (el) { show.observe(el); });

    var here = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-here', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var el = $(a.getAttribute('href')); if (el) here.observe(el); });
    var top = $('#sampul');
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) links.forEach(function (a) { a.classList.remove('is-here'); }); }, { threshold: 0.6 }).observe(top);
  } else {
    $$('.scene').forEach(function (s) { s.classList.add('is-near', 'is-live'); });
    $$('.rv').forEach(function (el) { el.classList.add('is-in'); });
    live = true;
  }

  /* ---------- Start ---------- */
  root.setAttribute('data-lv', state.level);
  setTheme(state.theme);
  fill(); wording(); relabel();
  /* the couple's design (fonts, boxes, frames, opening, Nawala, added elements): assets/js/desain.js */
  window.NAWALA_PAS.apply();   /* the design layer, and where every photo sits in its frame (pas.js) */
  /* the editor (sunting.html) shows this page in a frame with ?edit=1: no opening, no music, everything visible */
  var editing = /[?&]edit=1(&|$)/.test(location.search), room = !!window.NAWALA_COBA;   /* room: the live preview in coba.html */
  window.NAWALA_PAGE = { replay: replay, inside: inside, setTheme: setTheme, setLevel: setLevel, editing: editing };
  if (editing) {
    root.classList.add('is-edit'); inside(); thrifty = true;
    $$('.rv').forEach(function (el) { el.classList.add('is-in'); });
    $$('.scene').forEach(function (s) { s.classList.add('is-near', 'is-live'); });
  }
  if (room) { thrifty = true; inside(); }
  if (state.guest) { nameIn.value = state.guest; nameIn.dataset.auto = '1'; }
  showMusic(); refresh(); press(); tick();
})();
