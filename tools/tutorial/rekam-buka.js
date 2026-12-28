// the invitation itself, full screen: the sealed envelope, then inside
const L=require('./lib.js');(async()=>{const S=await L.open('http://localhost:8790/undangan/dasar.html?tema=sage&to=Tante+Rina',{dir:'/home/user/film/rec/buka',dsf:2.5,
init:"try{sessionStorage.setItem('nawala-imajinasi',JSON.stringify({bride:'Nadia',groom:'Rendra',photos:{},amplop:'gading.merah.nawala.bulat'}))}catch(e){}",css:'.psn{display:none!important}'});
await S.wait(3000);await S.film(1.6);await S.p.touchscreen.tap(195,440);await S.film(4);S.save();await S.b.close()})()
