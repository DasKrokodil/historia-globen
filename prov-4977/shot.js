const { chromium } = require('playwright');
const [,, ut='.', ...want]=process.argv; const bas=process.env.BAS||'http://127.0.0.1:8123/';
const alla={ samling:['#y=793',a=>__mf.samling()], viking:['#y=793',a=>__mf.kort('vikingar-hade-horn-pa-hjalmen')], vikingkalla:['#y=793',a=>{__mf.kort('vikingar-hade-horn-pa-hjalmen');__mf.satt(0)}], vikingmyt:['#y=793',a=>{__mf.kort('vikingar-hade-horn-pa-hjalmen');__mf.satt(0.86)}],
 napoleon:['#y=1805',a=>__mf.kort('napoleon-var-kort')], pest:['#y=1347',a=>__mf.kort('pestdoktorns-nabbmask')], utanfigur:['#y=-2599',a=>__mf.kort('cheopspyramiden-byggdes-av-slavar')], faktaruta:['#y=793&c=54,0,2',a=>__mf.valj('lindisfarne')], lager:['#y=793&c=25,10,1&l=',a=>__mf.lager(true)] };
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 await Promise.all(want.map(async w=>{ const [v,e,lang='sv']=w.split(':'); const mobil=e==='mobil';
  const ctx=await b.newContext({locale:lang,viewport:mobil?{width:400,height:800}:{width:1366,height:768},deviceScaleFactor:+(process.env.DPR||1),isMobile:mobil,hasTouch:mobil});
  await ctx.addInitScript(()=>{try{localStorage.setItem('hg-intro','1')}catch{}});
  const p=await ctx.newPage(); p.on('pageerror',x=>console.log(w,'FEL',x.message)); p.on('console',m=>m.type()==='error'&&console.log(w,'konsol',m.text().slice(0,200)));
  await p.goto(bas+'?prova=missforstand&lang='+lang+alla[v][0]); await p.waitForFunction(()=>window.__mf,null,{timeout:90000});
  await p.evaluate(()=>document.querySelectorAll('#intro button.close,#intro-close,#intro-skip').forEach(x=>x.click()));
  await p.evaluate(alla[v][1]); await p.waitForTimeout(4000);
  if(v==='faktaruta') await p.evaluate(()=>document.querySelector('.detail-myth')?.scrollIntoView({block:'start'}));
  await p.waitForTimeout(500); const sx=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,[...document.querySelectorAll('.mf button,.mf input')].filter(x=>x.getBoundingClientRect().height<44).length]);
  await p.screenshot({path:`${ut}/${v}-${e}-${lang}.png`}); console.log(w,JSON.stringify(sx)); await ctx.close(); }));
 await b.close(); })();
