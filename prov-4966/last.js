// laddtid: node last.js  (kall cache varje gång, 5 per läge, strypt nät som "4G": 9 Mbit/s, 170 ms; mobil även CPU 4x)
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(const e of ['dator','mobil']) for(let k=0;k<1;k++){ const res={utan:[],bas:[]};
  for(let i=0;i<5;i++) for(const l of ['utan','bas']){
   const ctx=await b.newContext(e==='mobil'?{viewport:{width:400,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'sv-SE'}:{viewport:{width:1366,height:768},locale:'sv-SE'});
   const pg=await ctx.newPage(), c=await ctx.newCDPSession(pg); await c.send('Network.enable'); await c.send('Network.setCacheDisabled',{cacheDisabled:true});
   await c.send('Network.emulateNetworkConditions',{offline:false,latency:170,downloadThroughput:9e6/8,uploadThroughput:9e6/8}); if(e==='mobil') await c.send('Emulation.setCPUThrottlingRate',{rate:4});
   let by=0; c.on('Network.loadingFinished',x=>by+=x.encodedDataLength); const t0=Date.now();
   await pg.goto('http://127.0.0.1:8123/'+(l==='bas'?'?relief=bas':'')+'#y=750&c=36,78,1.7&l=events,areas,routes'); await pg.waitForSelector('#loading',{state:'hidden',timeout:60000}); const start=Date.now()-t0;
   let r=null; if(l==='bas'){ await pg.waitForFunction(()=>window.__relief,{timeout:60000}); r=await pg.evaluate(()=>window.__relief); }
   res[l].push({start,relief:r&&Math.round(r.ritad),kB:Math.round(by/1024)}); await ctx.close(); }
  const med=a=>a.sort((x,y)=>x-y)[a.length>>1]; for(const l in res) console.log(e,l,'start ms',med(res[l].map(x=>x.start)),res[l].map(x=>x.start).join('/'),'relief ritad ms',l==='bas'?med(res[l].map(x=>x.relief)):'-'); }
 await b.close(); })();
