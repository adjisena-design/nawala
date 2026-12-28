// Ruang Imajinasi, filmed once in five takes on the real page
const L=require('./lib.js');const T='/home/user/dial/assets/img/pasangan/';
(async()=>{const S=await L.open('http://localhost:8790/undangan/coba.html?tema=sage',{dir:'/home/user/film/rec/imaji',dsf:2.5,h:776,css:'.hp{will-change:transform;isolation:isolate}*{-webkit-tap-highlight-color:transparent!important}'});const p=S.p;
const mid=async(sel)=>{const b=await p.locator(sel).first().boundingBox();return [b.x+b.width/2,b.y+b.height/2]};
const tap=async(sel,k)=>{const [x,y]=await mid(sel);S.mark('tap',x,y);await S.film(.25);await p.touchscreen.tap(x,y)};
await S.wait(4500);
S.mark('nama');await S.film(.5);
await tap('#i-b');await S.film(.2);for(const c of 'Nadia'){await p.keyboard.type(c);await S.film(.12)}await S.film(.35);
await tap('#i-g');await S.film(.2);for(const c of 'Rendra'){await p.keyboard.type(c);await S.film(.12)}await S.film(.2);
await p.locator('#i-g').evaluate(e=>e.blur());await S.film(1.6);
S.mark('desain');await tap('#tab-desain');await S.film(.7);
// a finger turns the dial
const roda=await p.locator('.ptr__roda').boundingBox();const y=roda.y+80;
for(let k=0;k<4;k++){const x0=300,x1=k==3?205:120;S.mark('drag',x0,y);
 const ev=(t,x)=>p.evaluate(([t,x,y])=>{const r=document.querySelector('.ptr__roda');r.dispatchEvent(new PointerEvent(t,{pointerId:7,isPrimary:true,pointerType:'touch',button:0,bubbles:true,clientX:x,clientY:y}))},[t,x,y]);
 await ev('pointerdown',x0);const n=12;for(let i=1;i<=n;i++){const e=1-Math.pow(1-i/n,2);const x=x0+(x1-x0)*e;await ev('pointermove',x);S.mark('move',x,y);await S.film(.04)}
 await ev('pointerup',x1);S.mark('up',x1,y);await S.film(k==3?1.0:.55)}
await S.wait(1200);await S.film(1.8);
S.mark('amplop');await tap('#tab-amplop');await S.film(1.0);await S.wait(600);
const kode=p.locator('.ampp__m').nth(3);const kb=await kode.boundingBox();S.mark('tap',kb.x+kb.width/2,kb.y+45);await S.film(.25);await p.touchscreen.tap(kb.x+kb.width/2,kb.y+45);await S.film(1.4);
await tap('#hp');await S.film(3.6);
S.mark('foto');await tap('#tab-foto');await S.film(.7);
{const [x,yy]=await mid('#foto .ubin i');S.mark('tap',x,yy);await S.film(.25);const fc=p.waitForEvent('filechooser');await p.touchscreen.tap(x,yy);const f=await fc;
await f.setFiles(['B2-kasual-01-cover.webp','B2-kasual-02-bride.webp','B2-kasual-03-groom.webp','B2-kasual-04-walking.webp','B2-kasual-05-closeup.webp','B2-kasual-06-seated.webp','B2-kasual-07-standing.webp'].map(f=>T+f));}
await S.film(.4);await S.wait(1500);await S.film(1.0);
S.mark('gulir');// a guest's look down the page
for(let i=0;i<70;i++){await p.evaluate((i)=>{const f=document.querySelector('#layar iframe.is-on')||document.querySelector('#layar iframe');const e=i/70,k=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;const w=f.contentWindow;if(i==0)w.__y=w.scrollY;w.scrollTo({top:w.__y+k*1500,behavior:'instant'})},i);await S.film(.04)}
await S.film(1.2);
S.mark('naik');for(let i=0;i<20;i++){await p.evaluate((i)=>{const w=(document.querySelector('#layar iframe.is-on')||document.querySelector('#layar iframe')).contentWindow;if(i==0)w.__z=w.scrollY;const k=1-Math.pow(1-(i+1)/20,3);w.scrollTo({top:w.__z*(1-k),behavior:'instant'})},i);await S.film(.04)}await S.film(.4);
S.mark('bagi');await p.evaluate(()=>{Object.defineProperty(navigator,'share',{value:undefined,configurable:true});Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.resolve()},configurable:true})});
await tap('#bagi');await S.film(2.2);
{const [x,yy]=await mid('#pesan');S.mark('tap',x,yy);await S.film(1.2)}
S.save();console.log(S.n,JSON.stringify(S.log.filter(l=>!['move','up'].includes(l.k))));await S.b.close()})()
