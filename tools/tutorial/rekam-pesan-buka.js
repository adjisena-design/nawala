// the finished invitation, scrolled by the thumb in the opening scene (uses undangan.json that r2.js leaves behind)
const L=require('./lib.js'),fs=require('fs');const T='/home/user/nawala/assets/img/pasangan/',up=['01-cover','02-bride','03-groom','04-walking','05-closeup','06-seated','07-standing'];
(async()=>{const S=await L.open('http://localhost:8790/undangan/',{dir:'/home/user/film/rec/buka2',dsf:2,css:'*{}',init:`try{localStorage.setItem('nawala-preview',${JSON.stringify(fs.readFileSync('undangan.json','utf8'))})}catch(e){}`});const p=S.p;
await p.route(/supabase\.co/,r=>{const m=/f(\d+)\.webp/.exec(r.request().url());return m?r.fulfill({path:T+'B2-kasual-'+up[+m[1]]+'.webp',headers:{'access-control-allow-origin':'*'}}):r.fulfill({status:200,json:null})});
await p.goto('http://localhost:8790/undangan/dasar.html?preview=1&to=Tante+Rina');await S.wait(2500);await p.evaluate(()=>[...document.querySelectorAll('button,a')].filter(e=>e.offsetParent&&/buka/i.test(e.textContent))[0].click());await S.wait(5500);
const y=t=>{const a=(s,e,h)=>{const x=Math.min(1,Math.max(0,(t-s)/(e-s)));return h*(1-Math.pow(1-x,3))};return a(.9,2.8,760)+a(3.1,5.2,60)};
for(let i=0;i<131;i++){await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y(i/25));await S.film(.04)}S.save();await S.b.close()})().catch(e=>{console.log(e);process.exit(1)})
