// node render.js film.json out-dir [t1,t2,...]   stills, or every frame in 4 pages at once
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,f,o,ts]=process.argv;fs.mkdirSync(o,{recursive:true});const b=await chromium.launch();
const work=async(list)=>{const p=await(await b.newContext({viewport:{width:1080,height:1920}})).newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://localhost:8791/film/tut/main.html?f=/film/tut/'+f);await p.evaluate(()=>init());for(const [n,t] of list){await p.evaluate(t=>seek(t),t);await p.screenshot({path:`${o}/${String(n).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})}};
const dur=JSON.parse(fs.readFileSync('tut/'+f)).dur;const all=ts?ts.split(',').map((t,i)=>[i,+t]):[...Array(Math.round(dur*25)).keys()].map(i=>[i,i/25]);
const k=4;await Promise.all([...Array(k).keys()].map(i=>work(all.filter((_,j)=>ts?j%k==i:Math.floor(j/(all.length/k))==i))));await b.close()})()
