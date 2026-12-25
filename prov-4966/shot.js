const { chromium } = require('playwright');
const base='http://127.0.0.1:8123/';
const vyer={ siden:'y=750&c=36,78,1.7&l=events,areas,routes', rom:'y=117&c=43,14,1.9&l=events,areas,routes', inka:'y=1500&c=-14,-70,1.6&l=events,areas,routes', hela:'y=1200&c=30,60,1&l=events,areas,routes', ren:'y=1200&c=36,78,1.7&l=' };
vyer.jord='d=geologic&ma=66&c=30,60,1&l=terrang-i-dag'; vyer.alp='y=117&c=45,10,3.2&l=events,areas,routes'; const lagen={ utan:'', bas:'?relief=bas', '3d':'?relief=3d', lager:'', geo:'?geologi=1', geobas:'?geologi=1&relief=bas' };
(async()=>{
 const want=process.argv.slice(2); // vy:läge:dator|mobil[:platt]
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const w of want){ const [v,l,e,p]=w.split(':');
  const ctx=await b.newContext(e==='mobil'?{locale:'sv-SE',viewport:{width:400,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{locale:'sv-SE',viewport:{width:1366,height:768},deviceScaleFactor:2});
  const pg=await ctx.newPage(); pg.on('pageerror',x=>console.log(w,'FEL',x.message)); pg.on('console',m=>m.type()==='error'&&console.log(w,'konsol',m.text().slice(0,160)));
  let h=vyer[v]; if(l==='lager') h=h.replace(/l=([^&]*)/,(m,a)=>'l='+[a,'terrang-i-dag'].filter(Boolean).join(','));
  await pg.goto(base+lagen[l]+'#'+h); await pg.waitForSelector('#loading',{state:'hidden',timeout:60000});
  if(l==='bas'||l==='3d') await pg.waitForFunction(l=>window.__relief&&(l!=='3d'||window.__relief.hojMs),l,{timeout:60000});
  if(p==='platt'){ await (await import('/home/user/prov4966/tests/meny-hjalp.mjs')).oppnaMenyval(pg,'#btn-flat'); await pg.click('#btn-flat',{timeout:8000}).catch(x=>console.log(w,'platt',x.message.slice(0,200))); }
  await pg.waitForTimeout(7000);
  const f=`/tmp/shots/${v}-${l}-${e}${p?'-'+p:''}.png`; await pg.screenshot({path:f}); console.log(f, JSON.stringify(await pg.evaluate(()=>window.__relief??null)));
  await ctx.close(); }
 await b.close();
})();
