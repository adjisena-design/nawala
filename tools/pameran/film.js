// node film.js <slug> [fps] : frames to /tmp/pf/<slug>/NNN.jpg
const L=require('./lib'),fs=require('fs');const slug=process.argv[2],fps=+(process.argv[3]||15);
const P={w:390,h:844,clip:[0,0,390,487.5],s:1.25},F={w:440,h:550,clip:[0,0,440,550],s:1.1091};
const ez=x=>x<0?0:x>1?1:x*x*(3-2*x);const click=p=>p.evaluate(()=>document.querySelector('#maju').click());
const V={
 lakon:{...P,dur:6,pre:p=>p.evaluate(()=>{LAKON.go(5);LAKON.lamp(0,.6,1)}),f:(p,t)=>p.evaluate(a=>LAKON.lamp(Math.sin(a)*.32,.56+Math.cos(a)*.16,1),t/6*2*Math.PI)},
 'tanpa-batas':{...F,dur:7,pre:p=>p.evaluate(()=>TANPA.at(6)),f:(p,t)=>p.evaluate(x=>TANPA.at(x),6+ez(t/7)*4.6),css:'main>*:not(canvas){visibility:hidden!important}'},
 'batik-nama':{...F,dur:7,pre:p=>p.evaluate(()=>KAIN.go(3)),f:async(p,t,m)=>{if(t>.3&&!m.a){m.a=1;await click(p)}if(t>3.4&&!m.b){m.b=1;await click(p)}}},
 'kereta-malam':{...F,dur:6,pre:p=>p.evaluate(()=>KERETA.go(2)),f:async(p,t,m)=>{const u=(t-1.2)/2.6;if(u<0)return;if(u>1.02){if(m.d){m.d=0;await p.mouse.up()}return}for(let k=1;k<=4;k++){const w=(u-(4-k)/4/39)*2*Math.PI,x=220+3.4*16*Math.pow(Math.sin(w),3),y=290-3.1*(13*Math.cos(w)-5*Math.cos(2*w)-2*Math.cos(3*w)-Math.cos(4*w));await p.mouse.move(x,y);if(!m.d){m.d=1;await p.mouse.down()}}}},
 'buku-berdiri':{...P,dur:6,pre:p=>p.evaluate(()=>BUKU.set(0,0)),f:(p,t)=>p.evaluate(([n,q])=>BUKU.set(n,q),t<3?[1,ez((t-.6)/2)*.999]:[2,ez((t-3.2)/2)*.999])},
 'pasar-malam':{...P,dur:7,pre:p=>p.evaluate(()=>PASAR.go(3)),f:()=>{}},
 gelombang:{...P,dur:6,pre:p=>p.evaluate(()=>GELOMBANG.at(1)),f:(p,t)=>p.evaluate(([n,o])=>GELOMBANG.at(n,o),t<1?[1,0]:t<3?[1,ez((t-1)/2)*1.6]:t<4.6?[3,-1.6*(1-ez((t-3)/1.6))]:[3,0])},
 'langit-kalian':{...F,dur:7,pre:async p=>{await p.evaluate(()=>LANGIT.at(1))},f:async(p,t,m)=>{if(t<.4)return;const s=await p.evaluate(()=>LANGIT.state()),k=s.n.join();if(!s.dari||!s.ke){if(m.d){await p.mouse.up();m.d=0}return}
   if(m.k!==k){m.k=k;m.u=0;if(m.d)await p.mouse.up();await p.mouse.move(s.dari[0],s.dari[1]);await p.mouse.down();m.d=1}m.u=Math.min(1,m.u+.13);const u=ez(m.u);await p.mouse.move(s.dari[0]+(s.ke[0]-s.dari[0])*u,s.dari[1]+(s.ke[1]-s.dari[1])*u)}},
 gending:{...P,dur:6,pre:p=>p.evaluate(()=>GENDING.at(1,0)),f:async(p,t,m)=>{if(t>.4&&!m.a){m.a=1;await p.evaluate(()=>GENDING.auto())}}}
};
(async()=>{const v=V[slug];const {b,p,run}=await L.open(slug,v);if(v.css)await p.addStyleTag({content:v.css});await v.pre(p);
for(let k=0;k<6;k++){await run(100);await new Promise(r=>setTimeout(r,100))}
const dir='/tmp/pf/'+slug;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);const n=Math.round(v.dur*fps),m={};const t0=Date.now();
const c=v.clip;for(let i=0;i<n;i++){await v.f(p,i/fps,m);await run(1000/fps);await p.screenshot({path:`${dir}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:92,clip:{x:c[0],y:c[1],width:c[2],height:c[3]}})}
console.log(slug,n,((Date.now()-t0)/1000).toFixed(0)+'s');await b.close()})()
