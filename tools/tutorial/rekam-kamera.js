// "Kamera tamu": the settings, the card with the code, a guest takes three photos, the album
const L=require('./lib.js'),fs=require('fs');const R='http://localhost:8790/',T='/home/user/nawala/assets/img/pasangan/',DK='/home/user/film/dekor/';
const CSS='*{-webkit-tap-highlight-color:transparent!important}*::-webkit-scrollbar{display:none}';const KEY='nadia7k2m9x4';
const K='kamera/nadia-rendra/',nm=i=>'abcdefghjkmnpqr'+'0123456789abcdefghij'[i];
const FOTO=[['meja.jpg','Dinda','16:12'],['B4-akad-04-walking.webp','Gilang','16:20'],['buket.jpg','Tante Rina','16:31'],['B4-akad-05-closeup.webp','Pak Hendra','16:44'],['pelaminan.jpg','Keluarga Wijaya','17:02'],['B4-akad-06-seated.webp','Gilang','17:10'],['kue.jpg','Dinda','17:26'],['B4-akad-01-cover.webp','Tante Rina','17:41'],['B1-jawa-09-laughing.webp','Dinda','18:03'],['B4-akad-07-standing.webp','Dinda','18:15']];
const file=f=>(/jpg$/.test(f)?DK:T)+f;let CAM=null,ISI=false;
const day=t=>'2027-06-12T'+t+':00+07:00';
const jawab={cam_offer:()=>({size:100,slug:'nadia-rendra',couple:'Nadia & Rendra',may:false}),
 cam_room:()=>({slug:'nadia-rendra',couple:'Nadia & Rendra',as:'ruang',cam:CAM,key:CAM?KEY:null,now:day('18:20'),date:'2027-06-12',zone:'WIB',cover:null,bride:'Nadia',groom:'Rendra',events:[{kind:'resepsi',start:'16:00',end:'20:00'}],guests:ISI?5:0,count:ISI?FOTO.length:0,photos:ISI?FOTO.map((f,i)=>({id:i+1,path:K+nm(i),who:f[1],at:day(f[2]),hidden:false})):[],more:false}),
 cam_set:b=>{CAM=b.p_cam;return{ok:true,cam:CAM,key:KEY}},
 cam_open:()=>({couple:'Nadia & Rendra',bride:'Nadia',groom:'Rendra',title:'',date:'2027-06-12',zone:'WIB',shots:CAM.shots,filter:CAM.filter,stamp:true,reveal:'langsung',from:day('16:00'),to:day('20:00'),now:day('18:12'),used:0,full:false,cover:'https://erwddnobnagpglkpvdfm.supabase.co/storage/v1/object/public/media/inv/nadia-rendra/f0.webp'}),
 cam_join:b=>({...jawab.cam_open(),me:b.p_name,token:'t'}),cam_ticket:()=>({path:K+nm(19)}),cam_done:()=>true};
const go=async(S,u)=>{await S.p.goto(R+u);await S.p.addStyleTag({content:CSS})};
(async()=>{
const S=await L.open(R+'demo/',{dir:'/home/user/film/rec/kamera',dsf:2.5,h:776,css:CSS,init:`try{localStorage.setItem('nawala-code','NAWALA-CONTOH01')}catch(e){}
 if(/kamera/.test(location.pathname)){const c=document.createElement('canvas');c.width=1080;c.height=1440;const x=c.getContext('2d');x.fillRect(0,0,1080,1440);window.__im={};
 window.__lihat=async(u,z,dx,dy)=>{let i=__im[u];if(!i){i=__im[u]=new Image();i.src=u;await i.decode()}const s=Math.max(1080/i.width,1440/i.height)*z,w=i.width*s,h=i.height*s;x.drawImage(i,(1080-w)/2+dx,(1440-h)/2+dy,w,h);};
 let st;Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{st=st||c.captureStream();const k=st.getVideoTracks()[0];return st}}});}`});const p=S.p;
await p.route(/__foto\//,r=>r.fulfill({path:file(r.request().url().split('__foto/')[1])}));
await p.route('**/kamera/atur.js*',async r=>{const s=await r.fetch();r.fulfill({response:s,body:(await s.text()).replace("'kamera/?u=' + D.slug + '&k=' + KEY","'kamera/?demo=1&b=Nadia&g=Rendra'")})});   // whoever scans the film gets the working demo
await p.route(/supabase\.co/,async r=>{const u=r.request().url(),h={'access-control-allow-origin':'*','access-control-allow-headers':'*'};if(r.request().method()==='OPTIONS')return r.fulfill({status:204,headers:h});
 if(/f0\.webp/.test(u))return r.fulfill({path:T+'B2-kasual-01-cover.webp',headers:h});let m=/abcdefghjkmnpqr(.)(-t)?\.jpg/.exec(u);if(m&&r.request().method()==='GET')return r.fulfill({path:'/home/user/film/dekor/album/'+'0123456789abcdefghij'.indexOf(m[1])+'.jpg',headers:h});
 if(/\/object\//.test(u))return r.fulfill({status:200,headers:h,json:{}});const f=u.split('/rpc/')[1];if(f&&!jawab[f])console.log('?',f);return r.fulfill({status:200,headers:h,json:jawab[f]?jawab[f](JSON.parse(r.request().postData()||'{}')):null})});
const mid=async sel=>{const b=await (typeof sel==='string'?p.locator(sel).first():sel).boundingBox();return[b.x+b.width/2,b.y+b.height/2]};
const tap=async(sel,real=true,fr=null)=>{const[x,y]=await mid(sel);S.mark('tap',x,y);if(fr)for(let i=0;i<6;i++)await fr();else await S.film(.25);if(real)await p.touchscreen.tap(x,y)};
const naik=async(top,sec)=>{const n=Math.round(sec*25);for(let i=1;i<=n;i++){await p.evaluate(([i,n,top])=>{if(i==1)window.__y=scrollY;const e=i/n,k=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;scrollTo({top:window.__y+(top-window.__y)*k,behavior:'instant'})},[i,n,top]);await S.film(.04)}};
const ke=(sel,off)=>p.locator(sel).first().evaluate((e,off)=>e.getBoundingClientRect().top+scrollY-off,off);
await p.clock.pauseAt(new Date('2027-06-01T09:00:00+07:00'));
await go(S,'kamera/atur.html?as=ruang');await S.wait(1500);
// the album's prints, developed by the page's own film
fs.mkdirSync(DK+'album',{recursive:true});for(let i=0;i<FOTO.length;i++){const s=p.evaluate(async([u,at])=>{const im=new Image();im.src=u;await im.decode();const h=Math.min(im.height,im.width*4/3),w=h*3/4;const o=await NAWALA_KAMERA.develop(im,(im.width-w)/2,0,w,h,{filter:'senja',stamp:true,at:Date.parse(at),zone:'WIB'});const b=new Uint8Array(await o.full.arrayBuffer());let t='';for(let j=0;j<b.length;j+=8192)t+=String.fromCharCode(...b.subarray(j,j+8192));return btoa(t)},[R+'__foto/'+FOTO[i][0],day(FOTO[i][2])]);await p.clock.runFor(50);fs.writeFileSync(DK+'album/'+i+'.jpg',Buffer.from(await s,'base64'))}
console.log(await p.evaluate(()=>NAWALA_KAMERA.ORDER.join()));
S.mark('atur');await S.film(1);await tap('#on');await S.film(1);await naik(await ke('#shots',190),.7);await tap('#shots [data-v="10"]');await S.film(.8);
await naik(await ke('#film',150),.8);await S.film(.5);const fl='senja';await tap(`#film [data-v="${fl}"]`);await S.film(1.2);await S.wait(1200);
await naik(0,.6);await tap('#tab [data-t="kartu"]');await S.film(.1);await S.wait(1200);S.mark('kartu');await S.film(1);
for(let i=0;i<3;i++){await S.p.evaluate(()=>{const b=[...document.querySelectorAll('#kipas button')],k=b.findIndex(e=>e.getAttribute('aria-pressed')==='true');b.forEach(e=>e.removeAttribute('data-next'));b[(k+1)%b.length].setAttribute('data-next','')});const b=await p.locator('#kipas [data-next]').boundingBox();const x=Math.min(368,b.x+b.width-18),y=b.y+b.height/2;S.mark('tap',x,y);await S.film(.25);await p.locator('#kipas [data-next]').evaluate(e=>e.click());await S.film(1.1)}
await S.film(1.2);
await p.clock.pauseAt(new Date('2027-06-12T18:12:00+07:00'));
await go(S,'kamera/?u=nadia-rendra&k='+KEY);await S.wait(1500);S.mark('pintu');await S.film(.9);await tap('#nama',false);await p.locator('#nama').evaluate(e=>e.focus({preventScroll:true}));for(const c of 'Dinda'){await p.keyboard.type(c);await S.film(.12)}await S.film(.4);
await p.evaluate(u=>__lihat(u,1.12,0,0),R+'__foto/pelaminan.jpg');await tap('#p-mulai');await S.wait(1200);S.mark('potret');
const scene=async(u,sec,f)=>{const n=Math.round(sec*25);for(let i=0;i<n;i++){await cam(u,f(i/n))}};let last;const cam=async(u,q)=>{last=[u,q];await p.evaluate(([u,q])=>__lihat(u,...q),[R+'__foto/'+u,q]);await new Promise(r=>setTimeout(r,45));await S.film(.04)};
const eas=k=>1-Math.pow(1-k,3),sw=i=>3*Math.sin(i/9);let g=0;
for(const [u,a,b] of [['pelaminan.jpg',[1.3,90,-40],[1.08,0,0]],['kue.jpg',[1.35,-120,60],[1.1,0,20]],['B4-akad-07-standing.webp',[1.3,70,90],[1.06,0,40]]]){
 await scene(u,1.1,k=>{const e=eas(k);g++;return a.map((v,i)=>v+(b[i]-v)*e+(i?sw(g+i*7):0))});await tap('#rana',true,()=>{g++;return cam(u,b.map((v,i)=>v+(i?sw(g+i*7):0)))});await S.wait(60);await scene(u,1.15,()=>{g++;return b.map((v,i)=>v+(i?sw(g+i*7):0))})}
await S.film(.4);ISI=true;CAM.reveal='langsung';
await go(S,'kamera/atur.html?as=ruang#album');await S.wait(2500);S.mark('album');await S.film(1.2);await naik(210,1);await S.film(.4);
const c=p.locator('.cetak').nth(3);await tap(c);await S.film(2);await tap('#satu-kanan');await S.film(1.3);await tap('#satu-x');await S.film(.5);await naik(0,.7);await tap('#a-semua',false);await S.film(1.2);
S.save();console.log(S.n,JSON.stringify(S.log.filter(l=>!['tap'].includes(l.k))));await S.b.close()})().catch(e=>{console.log(e);process.exit(1)})
