// "Dari memesan sampai jadi": the order, the couple's own room, the photos, the check, a revision, live
const L=require('./lib.js'),fs=require('fs');const R='http://localhost:8790/',T='/home/user/nawala/assets/img/pasangan/',DIR='/home/user/film/rec/pesan';
const CSS='*{-webkit-tap-highlight-color:transparent!important}.hp{will-change:transform;isolation:isolate}.k__sample{display:none!important}*::-webkit-scrollbar{display:none}';
const O={slug:'nadia-rendra',couple:'Nadia & Rendra',status:'isi',theme:'peoni-merona',level:3,wording:'umum',live:false,submitted_at:null,published_at:null,draft_at:null,seating_pub_at:null,guests:[],
 draft:{bride:{short:'Nadia'},groom:{short:'Rendra',full:'Rendra Adiputra'},zone:'WIB',events:[{kind:'akad',start:'09:00',end:'10:30'}]}};
const up=[];let nTicket=0;const at='2026-12-28T02:00:00Z';
const jawab={room_open:()=>({code:'NAWALA-CONTOH01',label:'Nadia & Rendra',created_at:at,expires_at:null,now:new Date('2026-12-28T09:00:00+07:00').toISOString(),state:{saved:['peoni-merona'],no:[],answers:[[],[],[],[],[]],final:'peoni-merona',call:null},order:O}),
 room_order_save:b=>{O.draft=b.p_draft;return true},room_order_submit:()=>{O.status='periksa';return true},room_save:()=>true,media_ticket:()=>'inv/nadia-rendra/f'+(nTicket++),site_themes:()=>null,cam_room:()=>null,pm_open:()=>null};
const go=async(S,u)=>{await S.p.goto(R+u);await S.p.addStyleTag({content:CSS})};
(async()=>{fs.copyFileSync('chat.html','/home/user/nawala/_chat.html');
const S=await L.open(R+'undangan/coba.html?tema=peoni-merona&b=Nadia&g=Rendra',{dir:DIR,dsf:2.5,h:776,css:CSS,init:"try{if(!/coba/.test(location.pathname))localStorage.setItem('nawala-code','NAWALA-CONTOH01');sessionStorage.setItem('nawala-imajinasi',JSON.stringify({bride:'Nadia',groom:'Rendra',photos:{},date:'2027-06-12'}))}catch(e){}"});const p=S.p;
await p.route(/supabase\.co/,async r=>{const u=r.request().url(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
 if(/object\/public\/media/.test(u)){const m=/f(\d+)\./.exec(u);return r.fulfill({path:T+up[m?+m[1]:0],headers:h})}
 if(/storage\/v1\/object\/media/.test(u))return r.fulfill({status:200,headers:h,json:{}});
 const f=u.split('/rpc/')[1];return r.fulfill({status:200,headers:h,json:jawab[f]?jawab[f](JSON.parse(r.request().postData()||'{}')):null})});
const mid=async sel=>{const b=await (typeof sel==='string'?p.locator(sel).first():sel).boundingBox();return[b.x+b.width/2,b.y+b.height/2]};
const tap=async(sel,real=true)=>{const[x,y]=await mid(sel);S.mark('tap',x,y);await S.film(.25);if(real)await p.touchscreen.tap(x,y);return[x,y]};
const naik=async(top,sec)=>{const n=Math.round(sec*25);for(let i=1;i<=n;i++){await p.evaluate(([i,n,top])=>{if(i==1)window.__y=scrollY;const e=i/n,k=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;scrollTo({top:window.__y+(top-window.__y)*k,behavior:'instant'})},[i,n,top]);await S.film(.04)}};
const ke=(sel,off)=>p.locator(sel).first().evaluate((e,off)=>e.getBoundingClientRect().top+scrollY-off,off);
const ketik=async(sel,teks,d=.07)=>{await tap(sel,false);await p.locator(sel).first().evaluate(e=>e.focus({preventScroll:true}));for(const c of teks){await p.keyboard.type(c);await S.film(d)}};
const only=(process.argv[2]||'').split(',').filter(Boolean),do_=k=>!only.length||only.includes(k);
if(do_('pesan')){await S.wait(3500);S.mark('pesan');await S.film(.8);await tap('#pesan',false);await S.film(.35);
 const pesan=decodeURIComponent((await p.locator('#pesan').getAttribute('href')).split('text=')[1]).split('\nPilihan kami')[0].replace(' (Klasik)','');console.log(pesan);
 await go(S,'_chat.html');await S.wait(400);S.mark('chat');await p.evaluate(t=>document.querySelector('#t').textContent=t,pesan);await S.film(1.5);await tap('#s',false);
 await p.evaluate(t=>{document.querySelector('#t').textContent='';kata('k',t)},pesan);await S.film(1.3);
 await p.evaluate(()=>kata('n','Halo Nadia dan Rendra, terima kasih. Ini kode untuk ruang kalian:\n<b>NAWALA-CONTOH01</b>'));await S.film(2)}
if(do_('ruang')){await go(S,'ruang/');await S.wait(1800);S.mark('ruang');await S.film(1.6);await tap('#next .btn--main');await S.film(.5);
 S.mark('isi');await naik(await ke('[data-k="bride.full"]',250),.7);await ketik('[data-k="bride.full"]','Nadia Prameswari');await S.film(.3);
 await naik(await ke('[data-k="date"]',250),.8);await tap('[data-k="date"]',false);await p.locator('[data-k="date"]').fill('2027-06-12');await S.film(.5);
 await naik(await ke('[data-k="events.0.place"]',330),.6);await ketik('[data-k="events.0.place"]','Balai Sekar Arum');await S.film(.9)}
if(do_('foto')){if(only.length){O.draft.bride.full='Nadia Prameswari';O.draft.date='2027-06-12';O.draft.events[0].place='Balai Sekar Arum';await go(S,'ruang/#undangan');await S.wait(1500)}
 S.mark('foto');await naik(await ke('[data-photo="cover"] >> xpath=ancestor::section[contains(@class,"bf__sec")]',90),.8);
 const pilih=async(key,files,film=true)=>{const l=p.locator(`label:has([data-photo="${key}"])`).first();if(film){await tap(l,false)}files.forEach(f=>up.push(f));await p.locator(`[data-photo="${key}"]`).setInputFiles(files.map(f=>T+f));if(film){await S.film(.25)}await S.wait(900);if(film)await S.film(.9)};
 await pilih('cover',['B2-kasual-01-cover.webp']);await naik(await ke('[data-photo="bride"] >> xpath=ancestor::*[contains(@class,"ph")][1]',230),.5);
 await pilih('bride',['B2-kasual-02-bride.webp']);await pilih('groom',['B2-kasual-03-groom.webp']);
 await naik(await ke('[data-photo="gallery.new"] >> xpath=ancestor::*[contains(@class,"ph-grid")][1]',300),.7);
 await pilih('gallery.new',['B2-kasual-04-walking.webp','B2-kasual-05-closeup.webp','B2-kasual-06-seated.webp','B2-kasual-07-standing.webp']);await naik(await ke('[data-photo="gallery.0"] >> xpath=ancestor::*[contains(@class,"ph-grid")][1]',170),.6);await S.film(1)}
if(do_('lihat')){await naik(0,.1);S.mark('lihat');await S.film(.5);await tap('#ord-preview');await S.film(.3);await S.wait(2500);S.mark('pratinjau');await S.film(.8);
 const fr=()=>p.frames().find(f=>/preview=1/.test(f.url()));
 const b=await fr().evaluate(()=>[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&/buka/i.test(e.textContent)).map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,e.textContent.trim()]})[0]);console.log(b);
 const f=await p.locator('#room-frame').boundingBox(),k=f.width/(await fr().evaluate(()=>innerWidth));if(b){const x=f.x+b[0]*k,y=f.y+b[1]*k;S.mark('tap',x,y);await S.film(.25);await fr().evaluate(()=>{[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&/buka/i.test(e.textContent))[0].click()});}
 await S.film(2.4);for(let i=1;i<=50;i++){await fr().evaluate(i=>{const e=i/50,k=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;scrollTo({top:k*1250,behavior:'instant'})},i);await S.film(.04)}await S.film(.7);
 await tap('#room-pv-x');await S.film(.5);S.mark('kirim');fs.writeFileSync('/home/user/film/undangan.json',await p.evaluate(()=>localStorage.getItem('nawala-preview')));await tap('#ord-submit');await S.film(2)}
if(do_('revisi')){await go(S,'_chat.html');await S.wait(400);S.mark('revisi');await S.film(.4);await p.evaluate(()=>kata('n','Undangan kalian sudah kami periksa. Silakan dilihat, ada yang ingin diubah?'));await S.film(1.4);
 await p.evaluate(()=>kata('k','<img src="/assets/img/pasangan/B2-kasual-07-standing.webp">Boleh foto sampulnya yang ini?'));await S.film(1.6);await p.evaluate(()=>kata('n','Sudah kami ganti. Kami tayangkan setelah kalian setuju, ya.'));await S.film(1.5);await p.evaluate(()=>kata('k','Setuju, bagus sekali. Terima kasih!'));await S.film(1.7)}
if(do_('tayang')){O.status='tayang';O.live=true;O.published_at=at;if(only.length){O.draft.bride.full='Nadia Prameswari';O.draft.date='2027-06-12';O.draft.events[0].place='Balai Sekar Arum'}await go(S,'ruang/#beranda');await S.wait(1800);S.mark('tayang');await S.film(3.6)}
S.save();console.log(S.n,JSON.stringify(S.log.filter(l=>!['move','up','tap'].includes(l.k))));await S.b.close();fs.unlinkSync('/home/user/nawala/_chat.html')})().catch(e=>{console.log(e);process.exit(1)})
