// Reproducerar "man råkar trycka och ramlar in" (README, avsnitt 2). Kör från repots rot med servern på port 8000: node docs/ux-review/regioner-2026-12-24/reproducera.cjs <utmapp>
// main.js lappas bara i webbläsaren, så att provet kan läsa globens läge; filen ändras inte.
const {chromium}=require('playwright'); const fs=require('fs');
const OUT=process.argv[2]; const marker='const pickEmpireArea =';
const vps={dator:{viewport:{width:1280,height:800}},mobil:{viewport:{width:400,height:800},hasTouch:true,isMobile:true}};
async function open(b,vp,hash){
  const c=await b.newContext({...vps[vp],locale:'sv-SE',deviceScaleFactor:1});
  await c.addInitScript(()=>{for(const [k,v] of [['hg-ff-min','1'],['hg-borja-har','1'],['hg-year-tip','1'],['hg-lang','sv']]) try{localStorage.setItem(k,v)}catch{}});
  await c.route(/\/js\/main\.js/,async r=>{const res=await r.fetch();let t=await res.text();if(!t.includes(marker))throw Error('marker');t=t.replace(marker,`window.__T={app,globe,flatMap};\n  ${marker}`);r.fulfill({response:res,body:t})});
  const p=await c.newPage(); p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
  await p.goto('http://localhost:8000/'+hash);
  await p.waitForFunction(()=>window.__T&&(window.__T.app.state.labels),null,{timeout:60000});
  await p.waitForFunction(()=>window.__T.app.places.cards().length>200,null,{timeout:8000}).catch(()=>{});
  await p.waitForTimeout(3500); return [p,c];
}
const st=p=>p.evaluate(()=>({hash:location.hash,fokus:!document.getElementById('focus-bar').hidden&&document.getElementById('focus-title').textContent,kort:!document.getElementById('detail').hidden&&(document.querySelector('#detail h3,#detail h2')?.textContent||'?'),rad:document.getElementById('places-here').hidden?null:[...document.querySelectorAll('#places-here button')].map(x=>x.textContent),zoom:+__T.globe.zoom.toFixed(2),mag:+__T.globe.magnification().toFixed(2),hint:!!__T.app.state.labels.placeHints}));
const grid=(p)=>p.evaluate(()=>{const T=__T,c=document.getElementById('globe-canvas').getBoundingClientRect();let n=0,land=0,emp=0,mark=0,reg=0;const m=T.app.registry?.get?.('events');
 for(let y=60;y<c.height-140;y+=20)for(let x=10;x<c.width-10;x+=20){if(document.elementFromPoint(x,y)?.id!=='globe-canvas')continue;const ll=T.globe.pickLatLon(x,y);n++;if(!ll)continue;if(T.app.places.canTapAt(ll)){land++;if(T.app.empireAt?.(ll))emp++;}}
 return {punkter:n,oppnarPlats:land,andel:Math.round(100*land/n),varavRikeUnder:emp}});
module.exports={open,st,grid,chromium};
if(require.main===module)(async()=>{
 const b=await chromium.launch(); const log={};
 const run=async(vp)=>{ const L=log[vp]={};
  const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}-${vp}.png`});
  const tap=(p,x,y)=>vp==='mobil'?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  for(const [n,h] of [['sverige','#y=1700&c=59,15,3'],['tyskland','#y=1700&c=50,11,3'],['frankrike','#y=1700&c=47,2.5,3']]){
   const [p,c]=await open(b,vp,h); L[n]={fore:await st(p),grid:await grid(p)}; await shot(p,'1-'+n+'-fore');
   const cx=vps[vp].viewport.width/2, cy=vps[vp].viewport.height/2-20;
   // hitta en tom punkt: på land, utan markör
   const pt=await p.evaluate(([cx,cy])=>{const T=__T;const L=T.app.registry.get('events');const vis=(L.sprites||[]).filter(s=>s.visible);let best=null;for(let r=0;r<200;r+=8)for(let a=0;a<6.28;a+=.5){const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);if(document.elementFromPoint(x,y)?.id!=='globe-canvas')continue;const ll=T.globe.pickLatLon(x,y);if(ll&&T.app.places.canTapAt(ll)&&!T.globe.pick(x,y,vis))return {x,y,ll,rike:!!T.app.empireAt?.(ll)}}return best},[cx,cy]);
   L[n].tryck=pt;
   if(pt){const t=Date.now();await tap(p,pt.x,pt.y);await p.waitForFunction(()=>!document.getElementById('focus-bar').hidden,null,{timeout:8000}).catch(()=>{});L[n].msTillFokus=Date.now()-t;await p.waitForTimeout(3500);L[n].efter=await st(p);await shot(p,'2-'+n+'-efter');
    await p.keyboard.press('Escape');await p.waitForTimeout(2500);L[n].efterEsc=await st(p);await p.keyboard.press('Escape');await p.waitForTimeout(2000);L[n].efterEsc2=await st(p);await shot(p,'3-'+n+'-tillbaka');}
   L[n].fel=p.errs; await c.close(); }
  if(vp==='mobil'){ for(const gap of [150,300,450]){const [p,c]=await open(b,vp,'#y=1700&c=50,11,3');const z0=await st(p);await p.evaluate(async g=>{const T=__T;const el=document.getElementById('globe-canvas');const vis=T.app.registry.get('events').sprites.filter(s=>s.visible);let q;for(let y=250;y<600&&!q;y+=10)for(let x=60;x<340;x+=10){const ll=T.globe.pickLatLon(x,y);if(document.elementFromPoint(x,y)===el&&ll&&T.app.places.canTapAt(ll)&&!T.globe.pick(x,y,vis)){q={x,y};break}}
    const one=()=>{for(const t of ['pointerdown','pointerup'])el.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:q.x,clientY:q.y,bubbles:true}))};el.setPointerCapture=()=>{};one();await new Promise(r=>setTimeout(r,g));one();},gap);await p.waitForTimeout(3000);const z1=await st(p);L['dubbel'+gap]={fore:z0.zoom,efter:z1.zoom,fokus:z1.fokus};if(gap==450)await shot(p,'4-dubbeltryck-450');await c.close();}}
 };
 await Promise.all([run('dator'),run('mobil')]);
 fs.writeFileSync(OUT+'/repro.json',JSON.stringify(log,null,1));console.log(JSON.stringify(log,null,1));await b.close();
})();
