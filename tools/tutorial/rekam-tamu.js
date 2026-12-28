// "Dari mengirim sampai jawaban masuk": the guest list, sending, the guest answers, the answers in the list
const L=require('./lib.js'),fs=require('fs');const R='http://localhost:8790/',T='/home/user/nawala/assets/img/pasangan/',CHAT='/home/user/nawala/_chat3.html';
const CSS='*{-webkit-tap-highlight-color:transparent!important}.k__sample{display:none!important}*::-webkit-scrollbar{display:none}';
const U=JSON.parse(fs.readFileSync('/home/user/film/undangan.json','utf8'));U.slug='nadia-rendra';const F=['01-cover','02-bride','03-groom','04-walking','05-closeup','06-seated','07-standing'];
const at='2026-12-28T02:00:00Z',KEY='rina7k2m9x4p';let id=0;
const O={slug:'nadia-rendra',couple:'Nadia & Rendra',status:'tayang',theme:'peoni-merona',level:3,wording:'umum',live:true,submitted_at:at,published_at:at,draft_at:at,guests:[],draft:{bride:{short:'Nadia',full:'Nadia Prameswari'},groom:{short:'Rendra',full:'Rendra Adiputra'},date:'2027-06-12',zone:'WIB',events:[{kind:'akad',start:'09:00',end:'10:30',place:'Balai Sekar Arum'}]}};
const jawab={room_open:()=>({code:'NAWALA-CONTOH01',label:'Nadia & Rendra',created_at:at,expires_at:null,now:'2026-12-28T02:00:00Z',state:{saved:['peoni-merona'],no:[],answers:[[],[],[],[],[]],final:'peoni-merona',call:null},order:O}),
 room_guests_edit:b=>{for(const o of b.p_ops){if(o.op==='add')O.guests.push({id:'g'+(++id),name:o.name,phone:o.phone,party:o.party,grp:o.grp,key:/Rina/.test(o.name)?KEY:'k'.repeat(11)+id});if(o.op==='sent')O.guests.find(g=>g.id===o.id).sent_at=at}return O.guests},
 guest_invitation:()=>({data:U}),guest_rsvp:()=>'r1',guest_wish:()=>'w1',guest_wishes:()=>[],guest_seat:()=>null,room_save:()=>true,site_themes:()=>null,cam_offer:()=>null,pm_open:()=>null};
const go=async(S,u)=>{await S.p.goto(R+u);await S.p.addStyleTag({content:CSS})};
(async()=>{fs.copyFileSync('chat.html',CHAT);
const S=await L.open(R+'demo/',{dir:'/home/user/film/rec/tamu',dsf:2.5,h:776,css:CSS,init:"try{localStorage.setItem('nawala-code','NAWALA-CONTOH01')}catch(e){}"});const p=S.p;
await p.route(/supabase\.co/,async r=>{const u=r.request().url(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
 const m=/f(\d+)\.webp/.exec(u);if(m)return r.fulfill({path:T+'B2-kasual-'+F[m[1]]+'.webp',headers:h});const f=u.split('/rpc/')[1];if(f&&!jawab[f])console.log('?',f);return r.fulfill({status:200,headers:h,json:jawab[f]?jawab[f](JSON.parse(r.request().postData()||'{}')):null})});
const mid=async sel=>{const b=await (typeof sel==='string'?p.locator(sel).first():sel).boundingBox();return[b.x+b.width/2,b.y+b.height/2]};
const tap=async(sel,real=true)=>{const[x,y]=await mid(sel);S.mark('tap',x,y);await S.film(.25);if(real)await p.touchscreen.tap(x,y)};
const naik=async(top,sec)=>{const n=Math.round(sec*25);for(let i=1;i<=n;i++){await p.evaluate(([i,n,top])=>{if(i==1)window.__y=scrollY;const e=i/n,k=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;scrollTo({top:window.__y+(top-window.__y)*k,behavior:'instant'})},[i,n,top]);await S.film(.04)}};
const ke=(sel,off)=>p.locator(sel).first().evaluate((e,off)=>e.getBoundingClientRect().top+scrollY-off,off);
const ketik=async(sel,teks,n=1)=>{await tap(sel,false);await p.locator(sel).first().evaluate(e=>e.focus({preventScroll:true}));for(let i=0;i<teks.length;i+=n){await p.locator(sel).first().evaluate((e,s)=>{e.value+=s;e.scrollTop=1e6;e.dispatchEvent(new Event('input',{bubbles:true}))},teks.slice(i,i+n));await S.film(.04)}};
await go(S,'ruang/#tamu');await S.wait(1800);S.mark('daftar');await S.film(1);await naik(await ke('#g-add',86),.7);
await ketik('#g-paste','Tante Rina, 081234567890, 2\nDinda Larasati, Teman kuliah\nKeluarga Wijaya, 4');await S.film(.4);await tap('#g-add .btn--main');await S.film(.2);await S.wait(200);await S.film(.6);
await naik(await ke('#g-list',120),.8);await S.film(1.2);
S.mark('kirim');await S.film(.3);const w=p.locator('#g-list a').first(),pesan=decodeURIComponent((await w.getAttribute('href')).split('text=')[1]);console.log(pesan);await tap(w,false);await S.film(.3);await jawab.room_guests_edit({p_ops:O.guests.map(g=>({op:'sent',id:g.id}))});
await go(S,'_chat3.html');await p.evaluate(()=>{siapa.textContent='Tante Rina';document.querySelector('header img').outerHTML='<i style="width:42px;height:42px;border-radius:50%;background:#FBDCE6;display:grid;place-items:center;font-style:normal;font-weight:680">TR</i>'});await S.wait(400);S.mark('chat');await p.evaluate(t=>document.querySelector('#t').textContent=t,pesan);await S.film(1.9);await tap('#s',false);
await p.evaluate(t=>{document.querySelector('#t').textContent='';kata('k',t.replace(/(https:\S+)/,'<b>$1</b>'))},pesan);await S.film(2.2);
await go(S,'undangan/dasar.html?u=nadia-rendra&to=Tante+Rina&k='+KEY);await S.wait(2500);S.mark('buka');await S.film(1);
const btn=p.locator('button:visible,a:visible').filter({hasText:/buka/i}).first();await tap(btn,false);await btn.evaluate(e=>e.click());await S.film(3.2);await S.wait(1500);
S.mark('jawab');await p.evaluate(()=>document.querySelectorAll('.rv').forEach(e=>e.classList.add('is-in','in','on')));await naik(await ke('#rsvp .card',60),1.6);await S.film(.6);
await tap('#f-more');await S.film(.5);await naik(await ke('#f-wish',330),.5);await ketik('#f-wish','Selamat, semoga bahagia selalu.');await S.film(.3);await tap('#send');await S.film(.2);await S.wait(300);await naik(await ke('#rsvp .card',150),.4);await S.film(1.8);
O.guests[0].answer='hadir';O.guests[2].answer='tidak';await go(S,'ruang/#tamu');await S.wait(1800);await p.evaluate(()=>scrollTo(0,document.querySelector('#g-list').getBoundingClientRect().top+scrollY-120));S.mark('hasil');await S.film(4.2);
S.mark('tambah');await naik(await ke('#g-add',86),.8);await ketik('#g-paste','Pak Hendra, 2');await S.film(.3);await tap('#g-add .btn--main');await S.film(.2);await S.wait(200);await naik(await ke('#g-list',-40),.8);await S.film(2.4);
S.save();console.log(S.n,JSON.stringify(S.log.filter(l=>!['tap'].includes(l.k))));await S.b.close();fs.unlinkSync(CHAT)})().catch(e=>{console.log(e);process.exit(1)})
