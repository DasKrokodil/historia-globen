// Gemensam motor för skisserna: riktig data (skiss-data.js), en ritad karta (klot eller blad) och små hjälpare. Inte appens kod.
const P=SKISS.platser,H=SKISS.hand,$=s=>document.querySelector(s),plats=id=>P.find(p=>p.id===id);
const FARG={natur:'#8fbf6a',manniskan:'#d9a05b',civilisationer:'#e3a63c',religion:'#bc8af1',vetenskap:'#7bbbdc',upptackter:'#4fc6b2',krig:'#e5675a',kultur:'#f4aac4',sport:'#e28546',ekonomi:'#b6c56f',halsa:'#e6dd6f',klimat:'#7698c2',katastrofer:'#c256f5',rymden:'#cfcbff',barn:'#bc6c94'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// Årtal före 3000 f.Kr. rundas till hela hundratal och skrivs med ”ca”, så att skissen inte visar falsk exakthet
const ar=a=>{a=Math.round(a);const f=1-a;return a>0?String(a):f>3000?`ca ${(Math.round(f/100)*100).toLocaleString('sv')} f.Kr.`:`${f} f.Kr.`};
const TYP={landskap:['landskap','landskap'],state:['delstat','delstater'],province:['provins','provinser'],region:['region','regioner'],prefecture:['prefektur','prefekturer'],governorate:['guvernement','guvernement'],city:['stad','städer'],department:['departement','departement'],territory:['territorium','territorier'],county:['grevskap','grevskap'],maakond:['län','län'],country:['land','länder'],autonomous:['självstyrt område','självstyrda områden']};
const typ=(p,n=1)=>(TYP[p.typ]||['plats','platser'])[n===1?0:1];
const barn=id=>P.filter(p=>p.land===id).sort((a,b)=>a.namn.localeCompare(b.namn,'sv'));
const lander=()=>P.filter(p=>p.typ==='country').sort((a,b)=>a.namn.localeCompare(b.namn,'sv'));
const harKort=p=>p.byggd;
const antal=n=>n===1?'1 utvald händelse':`${n} utvalda händelser`;
const ev=p=>p.ev.map(i=>({id:i,...H[i]})).filter(e=>e.t).sort((a,b)=>a.a-b.a);
const spann=p=>{const e=ev(p);return e.length?`${ar(e[0].a)} – ${ar(Math.max(...e.map(x=>x.b??x.a)))}`:''};
const evRad=e=>`<li class="ev"><b>${ar(e.a)}</b><span><i class="pk" style="background:${FARG[e.c]||'#ccc'}"></i>${esc(e.t)}</span></li>`;
/** Underrad: vad landet har på nivån under. */
function undertext(p){const b=barn(p.id),k=b.filter(harKort);if(!b.length)return 'Inga delar med egna kort än';if(!k.length)return `${b.length} ${typ(b[0],2)}, inga kort än`;const m={};k.forEach(x=>m[typ(x)]=(m[typ(x)]||0)+1);return Object.entries(m).map(([t,n])=>`${n} ${typ(k.find(x=>typ(x)===t),n)}`).join(' och ')+' med kort'}
/** Miniatyr av konturen som SVG. */
function mini(p,s=56){const k=p.k,c=Math.cos(p.mitt[0]*Math.PI/180),r=k[0];let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const [x,y] of r){a=Math.min(a,x*c);b=Math.max(b,x*c);d=Math.min(d,-y);e=Math.max(e,-y)}const m=Math.max(b-a,e-d)*1.15,cx=(a+b)/2,cy=(d+e)/2;
 return `<svg viewBox="${cx-m/2} ${cy-m/2} ${m} ${m}" width="${s}" height="${s}" aria-hidden="true"><path d="${k.map(q=>'M'+q.map(([x,y])=>`${(x*c).toFixed(3)},${(-y).toFixed(3)}`).join('L')+'Z').join('')}" fill="${p.byggd?'var(--land)':'none'}" stroke="${p.byggd?'var(--parchment)':'var(--parchment-dim)'}" stroke-width="1.2" stroke-dasharray="${p.byggd?'':'3 2'}" vector-effect="non-scaling-stroke"/></svg>`}
const iRing=(x,y,r)=>{let t=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>y)!==(r[j][1]>y)&&x<(r[j][0]-r[i][0])*(y-r[i][1])/(r[j][1]-r[i][1])+r[i][0])t=!t;return t};
const iPlats=(p,lon,lat)=>p.k.some(r=>iRing(lon,lat,r));
const D=Math.PI/180;
class Karta{
 constructor(c,o){Object.assign(this,{c,proj:'klot',lon:10,lat:50,skala:3,visa:()=>({}),tryck:null,punkter:null,namn:null},o);this.x=c.getContext('2d');new ResizeObserver(()=>this.rita()).observe(c);
  let q=null,m=0;c.addEventListener('pointerdown',e=>{q=[e.offsetX,e.offsetY];m=0;c.setPointerCapture(e.pointerId)});
  c.addEventListener('pointermove',e=>{if(!q)return;const dx=e.offsetX-q[0],dy=e.offsetY-q[1];m+=Math.abs(dx)+Math.abs(dy);q=[e.offsetX,e.offsetY];if(m<6||this.last)return;this.lon-=dx/this.R/D/Math.max(.3,Math.cos(this.lat*D));this.lat=Math.max(-80,Math.min(80,this.lat+dy/this.R/D));this.rita()});
  c.addEventListener('pointerup',e=>{q=null;if(m<6&&this.tryck){const l=this.till(e.offsetX,e.offsetY);this.tryck(l,e.offsetX,e.offsetY)}});
  c.addEventListener('wheel',e=>{e.preventDefault();if(this.last)return;this.skala=Math.max(1,Math.min(14,this.skala*(e.deltaY<0?1.12:.89)));this.rita()},{passive:false})}
 fran(lon,lat){const a=lat*D,b=(lon-this.lon)*D,f=this.lat*D;if(this.proj==='blad')return [this.cx+(lon-this.lon)*D*Math.cos(f)*this.R,this.cy-(lat-this.lat)*D*this.R,1];
  const z=Math.sin(f)*Math.sin(a)+Math.cos(f)*Math.cos(a)*Math.cos(b);return [this.cx+this.R*Math.cos(a)*Math.sin(b),this.cy-this.R*(Math.cos(f)*Math.sin(a)-Math.sin(f)*Math.cos(a)*Math.cos(b)),z]}
 till(px,py){const x=(px-this.cx)/this.R,y=(this.cy-py)/this.R,f=this.lat*D;if(this.proj==='blad')return [this.lon+x/D/Math.cos(f),this.lat+y/D];const r=Math.hypot(x,y);if(r>1)return null;const c=Math.asin(r);if(!r)return[this.lon,this.lat];return [this.lon+Math.atan2(x*Math.sin(c),r*Math.cos(f)*Math.cos(c)-y*Math.sin(f)*Math.sin(c))/D,Math.asin(Math.cos(c)*Math.sin(f)+y*Math.sin(c)*Math.cos(f)/r)/D]}
 /** Rama in platsen; fri = [vänster, topp, höger, botten] som täcks av annat. */
 rama(p,fri=[20,20,20,20]){this.last=this.proj==='blad';this._r=[p,fri];const w=this.c.clientWidth,h=this.c.clientHeight;let a=999,b=-999,s=99,n=-99;for(const r of p.k)for(const [x,y] of r){a=Math.min(a,x);b=Math.max(b,x);s=Math.min(s,y);n=Math.max(n,y)}
  this.lon=(a+b)/2;this.lat=(s+n)/2;const W=w-fri[0]-fri[2],Hh=h-fri[1]-fri[3];this.R=Math.min(W/((b-a)*D*Math.cos(this.lat*D)),Hh/((n-s)*D))*.94;this.skala=this.R/(Math.min(w,h)*.42);this.ox=(fri[0]-fri[2])/2;this.oy=(fri[1]-fri[3])/2;this.rita(true)}
 rita(ram){const c=this.c,w=c.clientWidth,h=c.clientHeight,d=devicePixelRatio||1;if(!w)return;if(this._r&&!ram&&this.last){this.rama(...this._r);return}if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d}const x=this.x;x.setTransform(d,0,0,d,0,0);
  this.R=Math.min(w,h)*.42*this.skala;this.cx=w/2+(this.ox||0);this.cy=h/2+(this.oy||0);x.fillStyle=this.proj==='blad'?'#13324a':'#0b1219';x.fillRect(0,0,w,h);if(this.proj!=='blad'){x.beginPath();x.arc(this.cx,this.cy,this.R,0,7);x.fillStyle='#13324a';x.fill()}
  x.lineJoin='round';const lista=P.map(p=>[p,this.visa(p)]).filter(q=>q[1]).sort((a,b)=>(a[1].z||0)-(b[1].z||0));
  for(const [p,s] of lista){x.beginPath();let nagot=false;for(const r of p.k){let first=true;for(const [lo,la] of r){const [X,Y,z]=this.fran(lo,la);if(z<0.02){continue}first?x.moveTo(X,Y):x.lineTo(X,Y);first=false;nagot=true}x.closePath()}if(!nagot)continue;if(s.fyll){x.fillStyle=s.fyll;x.fill()}if(s.kant){x.setLineDash(s.streck||[]);if(s.under){x.strokeStyle=s.under;x.lineWidth=(s.tjock||1)+2;x.stroke()}x.strokeStyle=s.kant;x.lineWidth=s.tjock||1;x.stroke();x.setLineDash([])}}
  const tagna=[];for(const [p,s] of lista){if(!s.namn)continue;const [X,Y,z]=this.fran(p.mitt[1],p.mitt[0]);if(z<.1||X<0||Y<0||X>w||Y>h)continue;x.font=s.font||'500 13px "Instrument Sans"';const b=x.measureText(p.namn).width/2+4;if(!s.tvinga&&tagna.some(t=>Math.abs(t[0]-X)<t[2]+b&&Math.abs(t[1]-Y)<17))continue;tagna.push([X,Y,b]);x.textAlign='center';x.textBaseline='middle';x.lineWidth=3;x.strokeStyle=s.halo||'rgba(200,180,138,.85)';x.strokeText(p.namn,X,Y);x.fillStyle=s.farg||'#1a1408';x.fillText(p.namn,X,Y)}
  for(const e of this.punkter?.()||[]){if(!e.l)continue;const [X,Y,z]=this.fran(...e.l);if(z<.05)continue;x.beginPath();x.arc(X,Y,5,0,7);x.fillStyle=FARG[e.c]||'#fff';x.fill();x.lineWidth=2;x.strokeStyle='#10202c';x.stroke()}}
}
