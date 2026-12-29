const {chromium}=require('playwright');
const A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'];
exports.open=async(slug,o={})=>{const b=await chromium.launch({args:A});const p=await b.newPage({viewport:{width:o.w||440,height:o.h||550},deviceScaleFactor:o.s||1});
p.on('pageerror',e=>console.log(slug,'E',e.message));
await p.clock.install({time:new Date('2026-12-29T13:00:00Z')});
await p.goto('http://localhost:8765/undangan/pameran/'+slug+'/?to=Pak+Hendra&lang=id');
await p.addStyleTag({content:'#kartu,#kata,#nav,[class*=__tools],[class*=__kartu],[class*=__kata],[class*=__nav]{visibility:hidden!important}*{cursor:none!important}'});
for(let i=0;i<12;i++){await p.clock.runFor(100);await new Promise(r=>setTimeout(r,150));}
return {b,p,run:async ms=>p.clock.runFor(ms)}};
