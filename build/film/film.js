/* The homepage film. Every frame is drawn from the time alone: seek(t) in, picture out. See README.md. */
const C={ink:'#15161A',gold:'#F0A81E',mari:'#FFC247',terra:'#D4512C',teal:'#0E5450',mint:'#BFE0D2',pink:'#D8386B',cream:'#FBF3E2',brown:'#8A5A0F',navy:'#22305A'};
const st=document.getElementById('st'),TAU=Math.PI*2;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,b)=>cl((t-a)/(b-a)),lerp=(a,b,p)=>a+(b-a)*p;
const E={io:x=>x<.5?16*x**5:1-Math.pow(-2*x+2,5)/2,o:x=>1-Math.pow(1-x,4),o5:x=>1-Math.pow(1-x,5),i:x=>x*x*x,i4:x=>x**4,l:x=>x,s:x=>x*x*(3-2*x),b:x=>1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)};
const kf=(t,ks,e='io')=>{if(t<=ks[0][0])return ks[0][1];for(let i=1;i<ks.length;i++)if(t<ks[i][0])return lerp(ks[i-1][1],ks[i][1],E[ks[i][2]||e](P(t,ks[i-1][0],ks[i][0])));return ks[ks.length-1][1]};
const el=(css='',par=st,html='',cls='a')=>{const d=document.createElement('div');d.className=cls;d.style.cssText=css;d.innerHTML=html;par.appendChild(d);return d};
const scenes=[],pend=[];const scene=(a,b,bg)=>{const d=el(bg?`background:${bg}`:'',st,'','sc');const s={a,b,d,f:null};scenes.push(s);return s};
const pad=(n,k)=>String(n).padStart(k,'0');
const T=(e,s)=>{e.style.transform=s},O=(e,o)=>{e.style.opacity=o};
/* media */
function reel(id,par,css='',off=0){const d=el(css,par,'<img>','reel');d._r={id,off,img:d.firstChild,cur:-1};return d}
function play(d,t){const r=d._r,n=1+(Math.floor((t+r.off)*30)%255+255)%255;if(n!==r.cur){r.cur=n;r.img.src=`reels/${r.id}/${pad(n,3)}.jpg`;pend.push(r.img.decode().catch(()=>{}))}}
function site(id,par,w){const i=new Image;i.src=`sites/${id}.webp`;i.style.cssText=`position:absolute;left:0;top:0;width:${w}px;height:auto;will-change:transform`;par.appendChild(i);return i}
/* the logo, letter by letter */
const LW=1901,LH=649,CUT=[['0 0,312px 0,312px 190px,293px 190px,293px 649px,0 649px'],['312px 0,580px 0,580px 520px,293px 520px,293px 190px,312px 190px'],['580px 0,885px 0,885px 520px,580px 520px'],['885px 0,1075px 0,1075px 520px,885px 520px'],['1075px 0,1288px 0,1288px 520px,1075px 520px'],['1288px 0,1615px 0,1615px 520px,1288px 520px'],['1615px 0,1901px 0,1901px 520px,1615px 520px']];
function logo(par,x,y,w){const k=w/LW,box=el(`left:${x}px;top:${y}px;width:${LW}px;height:${LH}px;transform-origin:0 0;transform:scale(${k})`,par);
 const L=CUT.map(c=>{const m=el('inset:0;overflow:hidden',box);const i=el(`inset:0;background:url(wordmark.webp) 0 0/${LW}px ${LH}px`,m);i.style.clipPath=`polygon(${c[0]})`;return i});
 const tag=el(`inset:0;background:url(wordmark.webp) 0 0/${LW}px ${LH}px`,box);
 return{box,L,tag,go(t){L.forEach((l,i)=>{const p=E.o5(P(t,i*.06,i*.06+.75));if(i==3){l.style.transformOrigin='980px 0';T(l,`scaleX(${p})`)}else T(l,`translateY(${(1-p)*700}px) rotate(${(1-p)*8}deg)`)});const n=Math.floor(P(t,.75,1.35)*14)/14;tag.style.clipPath=`inset(540px ${(1-n)*860}px 0 1040px)`}}}
/* scalloped jharokha arch */
function arch(w,h,n=4){const p=[];for(let i=0;i<=n;i++){const u=i/n;p.push([-w*Math.cos(u*Math.PI/2)**.85,-h*.18-(h*.82)*Math.sin(u*Math.PI/2)**1.15])}
 let d=`M${-w} ${h*1.2}L${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}`;const seg=(a,b)=>{const r=Math.hypot(b[0]-a[0],b[1]-a[1])*.56;return`A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${b[0].toFixed(2)} ${b[1].toFixed(2)}`};
 for(let i=1;i<=n;i++)d+=seg(p[i-1],p[i]);for(let i=n-1;i>=0;i--)d+=seg([-p[i+1][0],p[i+1][1]],[-p[i][0],p[i][1]]);return d+`L${w} ${h*1.2}Z`}
/* ------------------------------------------------ 1 · tiles of tales */
const ART={
 sun(t){let r='';for(let i=0;i<24;i++){const a=i/24*TAU+t*.5,L=(i%2?128:104)+6*Math.sin(t*5+i),w=.105;r+=`<path d="M${Math.cos(a-w)*62} ${Math.sin(a-w)*62}L${Math.cos(a)*L} ${Math.sin(a)*L}L${Math.cos(a+w)*62} ${Math.sin(a+w)*62}Z" fill="${i%2?C.mari:C.cream}"/>`}
  const bl=Math.abs(((t+.2)%1.7)-.15)<.09?.1:1;
  return`<g>${r}<circle r="58" fill="${C.ink}"/><circle r="52" fill="url(#gs)"/><g fill="none" stroke="${C.ink}" stroke-width="3.4" stroke-linecap="round"><path d="M-30 -12q11 ${-9*bl} 22 0M8 -12q11 ${-9*bl} 22 0"/><path d="M-19 19Q0 37 19 19"/><path d="M0 -8v14q-5 4 -8 0"/></g><circle cx="-19" cy="-9" r="${4.4*bl}" fill="${C.ink}"/><circle cx="19" cy="-9" r="${4.4*bl}" fill="${C.ink}"/><circle cy="-29" r="4" fill="${C.terra}"/><path d="M0 -46v9" stroke="${C.terra}" stroke-width="4" stroke-linecap="round"/><circle cx="-33" cy="10" r="6" fill="${C.terra}" opacity=".55"/><circle cx="33" cy="10" r="6" fill="${C.terra}" opacity=".55"/></g>`},
 book(t){let s='';for(let i=0;i<9;i++){const u=(t*.7+i/9)%1,a=-Math.PI/2+(i-4)*.26;s+=`<path transform="translate(${Math.cos(a)*u*118} ${-18+Math.sin(a)*u*92}) rotate(${t*90+i*40}) scale(${(1-u)*1.1})" d="M0-9L2.4-2.4 9 0 2.4 2.4 0 9-2.4 2.4-9 0-2.4-2.4Z" fill="${i%2?C.cream:C.mari}"/>`}
  const pg=(k,c)=>{const x=Math.cos(k)*88,l=Math.sin(k)*46;return`<path d="M0 42Q${x*.5} ${22-l*.9} ${x} ${34-l}L${x} ${-28-l}Q${x*.5} ${-40-l*.9} 0 -20Z" fill="${c}" stroke="${C.ink}" stroke-width="2"/>`};
  const ln=m=>[0,1,2,3].map(i=>`<path d="M${m*14} ${-14+i*12}Q${m*44} ${-28+i*12} ${m*74} ${-17+i*12}" stroke="${C.brown}" stroke-width="2.6" fill="none" opacity=".55"/>`).join('');
  return`${s}<path d="M-96 42L-96 -26Q-48 -44 0 -22Q48 -44 96 -26L96 42Q48 28 0 50Q-48 28 -96 42Z" fill="${C.terra}"/>${pg(0,C.cream)}${pg(Math.PI,C.cream)}${ln(1)}${ln(-1)}${[0,.33,.66].map(o=>pg(((t*.75+o)%1)*Math.PI,'#fff8ea')).join('')}`},
 flower(t){let s='';const g=E.b(P(t,-.4,.7));[[92,16,C.terra],[72,14,C.gold],[53,12,'#E9682C'],[35,9,C.mari],[18,6,C.terra]].forEach(([R,n,c],k)=>{for(let i=0;i<n;i++){const a=i/n*TAU+(k%2?-1:1)*t*.45;s+=`<ellipse transform="rotate(${a*57.3}) translate(${R*g*.74} 0)" rx="${R*.33}" ry="${R*.24}" fill="${c}"/>`}});return s+`<circle r="11" fill="${C.ink}"/><circle r="5" fill="${C.mari}"/>`},
 pais(t){const d='M0 -92C58 -96 88 -44 78 6C68 60 14 84 -24 66C-58 50 -54 8 -24 2C-4 -2 6 14 -4 26C44 10 30 -60 -34 -66C-26 -84 -14 -91 0 -92Z';let s='';[1,.8,.6,.4].forEach((k,i)=>s+=`<path d="${d}" transform="rotate(${Math.sin(t*2.2+i*.5)*7}) scale(${k})" fill="${[C.cream,C.pink,C.mari,C.teal][i]}"/>`);for(let i=0;i<18;i++){const a=i/18*TAU+t*.4;s+=`<circle cx="${Math.cos(a)*112}" cy="${Math.sin(a)*112}" r="4.6" fill="${C.mari}"/>`}return`<g transform="translate(-6 6)">${s}</g>`},
 play(t){const p=(t*1.1)%1;return`<circle r="${50+p*70}" fill="none" stroke="${C.mari}" stroke-width="${10*(1-p)}"/><circle r="${50+((p+.5)%1)*70}" fill="none" stroke="${C.cream}" stroke-width="${10*(1-(p+.5)%1)}"/><circle r="56" fill="${C.cream}"/><path transform="scale(${1+.08*Math.sin(t*7)})" d="M-16 -27L30 0L-16 27Z" fill="${C.terra}" stroke="${C.terra}" stroke-width="7" stroke-linejoin="round"/>`},
 kolam(t){let s='';const L=230,p=1-E.s(P(t,1.5,2.7));for(let i=0;i<8;i++)s+=`<path transform="rotate(${i*45+t*14})" d="M0 0C40 -30 40 -74 0 -96C-40 -74 -40 -30 0 0" fill="none" stroke="${i%2?C.cream:C.mari}" stroke-width="5" stroke-dasharray="${L}" stroke-dashoffset="${L*p}"/>`;for(let i=0;i<16;i++){const a=i/16*TAU+t*.24;s+=`<circle cx="${Math.cos(a)*(i%2?72:108)}" cy="${Math.sin(a)*(i%2?72:108)}" r="5" fill="${C.cream}"/>`}return s+`<circle r="9" fill="${C.terra}"/>`}
};
const TILES={sun:[C.terra],book:[C.navy],gaa:[C.gold],arch:[C.teal],flower:['#12403C'],pais:['#7A1F3D'],play:[C.navy],kolam:[C.teal]};
const off=(x,y,w,h)=>[x,y,w,h];
const LAY=[ /* 12 × 6.75 units */
 {sun:[0,0,5,4.5],gaa:[5,0,3,3],arch:[8,0,4,6.75],flower:[5,3,3,3.75],book:[0,4.5,5,2.25],pais:[12,0,5,3],play:[8,-3,4,2.75],kolam:[4,6.75,4,3.25]},
 {book:[0,0,7,4.5],sun:[0,4.5,3.4,2.25],flower:[3.4,4.5,3.6,2.25],pais:[7,0,5,3],gaa:[7,3,2,3.75],arch:[9,3,3,3.75],play:[12,-1,4,2.75],kolam:[4,6.75,4,3.25]},
 {flower:[0,0,4,6.75],gaa:[4,0,4,3.5],play:[8,0,4,2.75],kolam:[4,3.5,4,3.25],arch:[8,2.75,4,4],book:[0,-4.5,7,4.5],sun:[-3.4,4.5,3.4,2.25],pais:[12,0,5,3]},
 {gaa:[0,0,8,6.75],arch:[8,0,4,6.75],flower:[-4,0,4,6.75],play:[8,-2.75,4,2.75],kolam:[4,6.75,4,3.25],book:[0,-4.5,7,4.5],sun:[-3.4,4.5,3.4,2.25],pais:[12,0,5,3]},
 {arch:[0,0,12,6.75],gaa:[-8,0,8,6.75],flower:[-4,0,4,6.75],play:[8,-2.75,4,2.75],kolam:[4,6.75,4,3.25],book:[0,-4.5,7,4.5],sun:[-3.4,4.5,3.4,2.25],pais:[12,0,5,3]}];
const LT=[.75,1.75,2.75,3.6],LD=.72;
{const s=scene(0,5.35,C.ink);const el2={};
 for(const k in TILES){const d=el(`background:${TILES[k][0]};overflow:hidden`,s.d);d.innerHTML=k=='gaa'?`<div class="a" style="inset:0;display:flex;align-items:center;justify-content:center;font-family:Dev;font-weight:800;color:${C.ink};line-height:1"><span>गा</span><span class="th" style="display:inline-block;overflow:hidden">था</span></div><div class="grain"></div>`:`<svg class="a" style="inset:0;width:100%;height:100%" viewBox="-130 -118 260 236"><defs><radialGradient id="gs" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="#FFD98A"/><stop offset=".55" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.terra}"/></radialGradient></defs><g></g></svg><div class="a" style="inset:0;background:radial-gradient(90% 90% at 20% 10%,rgba(255,255,255,.2),transparent 55%),radial-gradient(90% 90% at 90% 100%,rgba(0,0,0,.4),transparent 60%);${k=='arch'?'display:none':''}"></div><div class="grain"></div>`;el2[k]=d}
 el2.arch.style.zIndex=3;const RC=[C.teal,C.mint,C.terra,C.mari,C.pink,C.cream,C.navy,C.gold,C.teal,C.cream,C.terra,C.mari,C.ink,C.gold,C.cream];
 s.f=t=>{for(const k in TILES){const ks=[];let r=[0,1,2,3].map(j=>{let v=LAY[0][k][j];LT.forEach((T0,i)=>{const dl=i==3?0:(Object.keys(TILES).indexOf(k)%4)*.035;v=lerp(v,LAY[i+1][k][j],E.io(P(t,T0+dl,T0+dl+LD)))});return v*160});
   const d=el2[k];d.style.left=r[0]+'px';d.style.top=r[1]+'px';d.style.width=r[2]+1+'px';d.style.height=r[3]+1+'px';const vis=r[0]<1920&&r[1]<1080&&r[0]+r[2]>0&&r[1]+r[3]>0;d.style.display=vis?'':'none';if(!vis)continue;
   if(k=='gaa'){const f=E.io(P(t,LT[2],LT[2]+LD)),z=Math.min(r[2]/lerp(1.35,2.5,f),r[3]*.8);const b=d.firstChild;b.style.fontSize=z+'px';b.children[1].style.maxWidth=f*1.3+'em';T(b,`translateY(${z*.06}px) scale(${1+.02*Math.sin(t*3)})`)}
   else if(k=='arch'){const g=d.querySelector('g');const sv=d.querySelector('svg');sv.setAttribute('viewBox',`${-r[2]/2} ${-r[3]/2} ${r[2]} ${r[3]}`);
     const ph=t*.55+E.i(P(t,3.55,5.3))*13.2,u=Math.min(r[2]*.62,r[3]*.52);let h='';RC.forEach((c,i)=>{const z=u*Math.exp((ph-i)*.34)*1.18;if(z<2)return;if(z>16000){h=`<rect x="-3000" y="-3000" width="6000" height="6000" fill="${c}"/>`;return}h+=`<path d="${arch(z*.8,z)}" transform="translate(0 ${z*.12})" fill="${c}" stroke="rgba(0,0,0,.16)" stroke-width="${z*.012}"/>`});g.innerHTML=h}
   else d.querySelector('g').innerHTML=ART[k](t)}}}
/* ------------------------------------------------ 2 · the logo */
{const s=scene(5.0,7.75,C.cream);const glow=el('inset:0;background:radial-gradient(60% 70% at 50% 46%,#fffaf0,transparent)',s.d);const rg=el('left:960px;top:540px',s.d);const lg=logo(s.d,400,340,1120);const bar=el(`left:0;top:0;width:1920px;height:1080px;background:#FFB71B;transform-origin:50% 50%`,s.d);
 s.f=t=>{let h='';const q=E.o(P(t,.1,1.4));for(let k=0;k<3;k++)for(let i=0;i<24;i++)h+=`<path transform="rotate(${i*15+(k%2?-1:1)*t*7+k*7.5}) translate(0 ${-(300+k*150)*q})" d="${arch(38+k*17,76+k*30,3)}" fill="none" stroke="#C88A2A" stroke-width="2" opacity="${.32-.07*k}"/>`;rg.innerHTML=`<svg width="2" height="2">${h}</svg>`;O(rg,.75);
  lg.go(t-.28);const z=1+t*.012,x=E.i4(P(t,2.1,2.7));T(lg.box,`translate(${960-960*z}px,${540-540*z}px) scale(${1120/LW*z})`);
  /* the dash of the logo stretches until it fills the screen */
  const w=lerp(86,1920,E.io(P(t,1.98,2.4))),H=lerp(6,1080,E.io(P(t,2.2,2.7)));const on=t>1.96;bar.style.display=on?'':'none';const cx=lerp(977,960,P(t,1.98,2.4)),cy=lerp(526,540,P(t,2.2,2.7));bar.style.left=cx-w/2+'px';bar.style.top=cy-H/2+'px';bar.style.width=w+'px';bar.style.height=H+'px'}}
/* ------------------------------------------------ 3 · your brand's story */
{const s=scene(7.7,11.96,'#FFB71B');const mk=(txt,sz,x,y,c)=>{const d=el(`left:${x}px;top:${y}px;font-size:${sz}px;color:${c};overflow:hidden;padding:.09em .06em .12em;margin:-.09em -.06em`,s.d,`<span style="display:inline-block">${txt}</span>`,'a D');return d};
 const wipes=[C.teal,C.terra,C.ink].map(c=>el(`inset:0;background:${c}`,s.d));const orn=el('inset:0',s.d);
 const a=mk('YOUR',400,90,130,C.ink),b=mk("BRAND’S",400,90,560,C.ink);
 const top=mk('YOUR BRAND’S STORY',138,100,150,C.ink);const W=['TOLD.','SOLD.','SCROLLED.'].map(w=>{const d=el(`left:96px;top:360px;height:560px;width:1800px;overflow:hidden`,s.d,'','a D');[...w].forEach(c=>{const m=el('position:relative;display:inline-block;overflow:hidden;height:560px;padding:0 .02em;margin:0 -.02em',d,'','');m.innerHTML=`<span style="display:inline-block">${c}</span>`});return d});
 W[0].style.fontSize='520px';W[1].style.fontSize='520px';W[2].style.fontSize='286px';[...W].forEach(w=>w.style.lineHeight='560px');
 s.f=t=>{const wd=(p,a=62,b=122)=>lerp(a,b,p)+'%';
  const p1=E.o5(P(t,.05,.6)),p2=E.o5(P(t,.2,.75)),x1=E.i4(P(t,.95,1.25));
  a.firstChild.style.fontStretch=wd(p1);b.firstChild.style.fontStretch=wd(p2,62,100);T(a.firstChild,`translateY(${(1-p1)*110-x1*120}%)`);T(b.firstChild,`translateY(${(1-p2)*110-x1*120}%)`);
  const p3=E.o5(P(t,1.15,1.65));T(top.firstChild,`translateY(${(1-p3)*115}%)`);top.firstChild.style.fontStretch=wd(p3,80,116);
  const at=[1.2,2.0,2.8];wipes.forEach((w,i)=>{const p=E.io(P(t,at[i]-.12,at[i]+.42));const c=[`circle(${p*1780}px at 1500px 760px)`,`polygon(0 ${100-p*140}%,100% ${140-p*140}%,100% 100%,0 100%)`,`inset(${100-p*100}% 0 0 0)`][i];w.style.clipPath=c;w.style.display=p>0?'':'none'});
  top.style.color=t>at[2]+.12?C.mari:t>at[0]+.05?C.cream:C.ink;
  W.forEach((w,i)=>{w.style.color=[C.mari,C.cream,C.mari][i];const o=i<2?E.i4(P(t,at[i+1]-.16,at[i+1]+.1)):0;[...w.children].forEach((m,j)=>{const p=E.o5(P(t,at[i]+.05+j*.035,at[i]+.55+j*.035));T(m.firstChild,`translateY(${(1-p)*102-o*102}%)`)});w.style.display=t>at[i]&&o<1?'':'none'});
  /* the word that scrolls: rows of itself roll past */
  const r=P(t,3.35,4.05);if(!orn._b){orn._b=el(`left:96px;top:360px;font-size:286px;line-height:330px;color:transparent;-webkit-text-stroke:2.5px ${C.mari}`,orn,'<div>SCROLLED.</div>'.repeat(9),'a D')}
  const ro=E.i(r);orn.style.display=r>0?'':'none';T(orn._b,`translateY(${lerp(445,-1900,ro)}px)`);if(r>0){T(W[2],`translateY(${-ro*2345}px)`);T(top,`translateY(${-ro*2345}px)`)}else{T(W[2],'');T(top,'')}
  s.d.style.zIndex=2;T(s.d,`translateY(${-E.s(P(t,3.72,4.25))*1080}px)`)}}
/* ------------------------------------------------ 4 · the laptop */
const LAPS=[['charliee-d','Charliee','Shopify store','#D11F2A','#FFD9A6',[0,560,1240,2050]],['japaate-d','Japaate','SaaS platform','#2B1B10','#C9A36B',[0,700,1500,1650]],['kitcoz-d','Kitcoz','D2C store','#0C6E70','#BFE9E4',[0,760,1500,2300]]];
{const s=scene(11.42,18.75,C.ink);const at=[0,2.83,4.83],L=LAPS.map((l,i)=>{const w=el(`inset:0;background:${l[3]};overflow:hidden`,s.d);const nm=el(`left:0;right:0;top:22px;text-align:center;font-size:${[318,318,330][i]}px;color:${l[4]}`,w,`<span style="display:inline-block">${l[1]}</span>`,'a D');const lp=el('',w,'<div class="bez"></div><div class="scr"></div><div class="base"></div>','lap');const im=site(l[0],lp.children[1],1440);const cap=el(`left:70px;bottom:58px;padding:16px 30px;border-radius:60px;background:${C.cream};color:${C.ink};font:700 30px Han`,w,l[2]);
  const cur=el('z-index:5',lp,'<svg width="46" height="56" viewBox="0 0 23 28"><path d="M2 2v20l5.4-4.6 3.6 8.2 4-1.8-3.6-8H19Z" fill="#111" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>');return{w,nm,lp,im,cap,cur}});
 s.f=t=>{L.forEach((l,i)=>{const u=t-at[i],nx=at[i+1]??99;const inn=i?E.io(P(t,at[i]-.05,at[i]+.65)):1,out=E.io(P(t,nx-.05,nx+.65));const vis=inn>0&&out<1;l.w.style.display=vis?'':'none';if(!vis)return;
   if(i){l.w.style.clipPath=`inset(0 0 0 ${(1-inn)*100}%)`}
   /* camera: first page starts edge to edge, then the laptop is revealed around it */
   const z=i?lerp(.95,.775,E.o(P(u,.1,1.6))):kf(t,[[.72,1.36],[1.7,.79],[2.9,.765]],'io');const y0=i?0:(1-E.s(P(t,0,.53)))*1080;
   const cy=i?lerp(60,146,E.o(P(u,.1,1.6))):lerp(-14,146,E.io(P(t,.72,1.7)));T(l.lp,`translate(${i?(1-inn)*900-out*420:-out*420}px,${cy+y0}px) scale(${z})`);
   const sy=l5(LAPS[i][5],u-(i?.55:.75),i?.62:.6);T(l.im,`translateY(${-sy}px)`);
   const np=E.o5(P(u,i?.3:1.15,i?1:1.8));T(l.nm.firstChild,`translateY(${(1-np)*120}px) scaleY(${lerp(.4,1,np)})`);O(l.nm,np);l.nm.firstChild.style.fontStretch=lerp(70,112,np)+'%';
   const cp=E.b(P(u,i?.6:1.5,i?1.05:2));T(l.cap,`scale(${cp})`);l.cap.style.transformOrigin='0 100%';
   T(l.cur,`translate(${kf(u,[[.6,1250],[1.2,880],[2.2,1010]])}px,${kf(u,[[.6,880],[1.2,520],[2.2,610]])}px) scale(${1-.18*Math.max(0,1-Math.abs(u-1.3)/.09)})`)})
   const e=E.i4(P(t,6.6,7.15));T(L[2].lp,L[2].lp.style.transform+` translateY(${e*1500}px)`);O(L[2].nm,Number(L[2].nm.style.opacity)*(1-e));T(L[2].cap,L[2].cap.style.transform+` translateY(${e*300}px)`)}}
function l5(y,t,d){let v=y[0];for(let i=1;i<y.length;i++)v=lerp(v,y[i],E.io(P(t,(i-1)*d,(i-1)*d+d*.92)));return v}
/* ------------------------------------------------ 5 · the wall of phones */
{const s=scene(18.15,23.4,null);const bg=el(`inset:0;background:${C.gold}`,s.d);const cam=el('left:960px;top:540px;width:0;height:0',s.d);
 const CON=[['s','newrave-m'],['r','24'],['s','charliee-m'],['r','17'],['s','colortek-m'],['r','03'],['s','spectrapack-m'],['r','28'],['r','11'],['s','kitcoz-m'],['r','02'],['s','manovruti-m'],['r','21'],['s','japaate-m'],['r','06'],['s','primewires-m'],['r','18'],['s','gipacktech-m'],['r','07'],['s','nitsoverseas-m'],['r','05'],['r','13'],['s','newrave-m'],['r','19'],['r','22'],['s','charliee-m'],['r','09'],['s','kitcoz-m']];
 const ph=[];let q=0;for(let c=-3;c<=3;c++)for(let r=-2;r<=2;r++){const mid=!c&&!r;const m=mid?['r','04']:CON[q++%CON.length];const p=el('',cam,'<div class="in"></div><div class="isl"></div>','ph');const o={c,r,p,m};if(m[0]=='r')o.v=reel(m[1],p.firstChild,'inset:0',c+r*1.3+4);else o.i=site(m[1],p.firstChild,374);ph.push(o)}
 s.f=t=>{const up=E.o5(P(t,.0,.75)),pull=E.io(P(t,1.05,2.05)),out=E.i4(P(t,4.55,5.2));bg.style.clipPath=`circle(${E.io(P(t,0,.7))*1500}px at 960px 1080px)`;
  const z=lerp(1.13,.6,pull)*(1+t*.012)+out*5,ro=lerp(0,-13,pull)*(1-out*.6);T(cam,`scale(${z}) rotate(${ro}deg)`);O(cam,1);
  ph.forEach(o=>{const dy=(o.c%2?-1:1)*pull*P(t,1.05,5.2)*430;const x=o.c*456-200+(o.c?Math.sign(o.c)*(1-pull)*700:0),y=o.r*900-418+(o.c%2?-1:1)*(o.c?190:0)*1+(o.c||o.r?dy:0)+(o.c||o.r?0:(1-up)*1300+0);
   /* the middle column drifts as one, with the first phone in it */
   const yy=o.c?y:y+(o.r?0:dy);const vis=(o.c||o.r)?pull>0.001:true;const R=1500/z;const on=vis&&Math.abs(x+200)<R&&Math.abs(yy+418)<R;o.p.style.display=on?'':'none';if(!on)return;T(o.p,`translate(${x}px,${yy}px)`);
   if(o.v)play(o.v,t);else T(o.i,`translateY(${-(l5([0,520,1080,1500],t-1.4-Math.abs(o.c)*.12,.95)+(o.r+2)*240)}px)`)})}}
/* ------------------------------------------------ 6 · the best of the studio */
const GFX=window.GFX||[];
{const s=scene(22.95,27.75);const g=16,U=160;
 const IT=[['s','spectrapack-d'],['r','30'],['r','04'],['r','02'],['s','colortek-d'],['r','24'],['g',0,'29'],['g',1,'05'],['g',2,'03'],['g',3,'28'],['r','06']];
 const A=[[0,0,5,3.375],[5,0,4,2.25],[9,0,3,5],[0,3.375,2,3.375],[2,3.375,3,3.375],[5,2.25,2,4.5],[7,2.25,2,2.5],[7,4.75,2,2],[9,5,3,1.75],[12,0,3,3],[12,3,3,3.75]];
 const B=[[-5,0,5,3.375],[0,0,6,3.375],[0,3.375,2,3.375],[2,3.375,2,3.375],[4,3.375,2,3.375],[6,0,2,3.375],[8,0,2,3.375],[10,0,2,3.375],[6,3.375,2,3.375],[8,3.375,2,3.375],[10,3.375,2,3.375]];
 const bg=el(`inset:0;background:${C.teal}`,s.d);const tl=IT.map((m,i)=>{const d=el('',s.d,'','bt');const o={d,m};if(m[0]=='s'){o.i=site(m[1],d,100);o.i.style.width='100%';o.i.style.height='auto'}else if(m[0]=='g'&&GFX[m[1]]){d.innerHTML=`<img src="${GFX[m[1]]}">`;o.g=d.firstChild}else{o.v=reel(m[0]=='g'?m[2]:m[1],d,'inset:0',[0,1,0,0,0,0,5.2,3.4,4.4,1.2,2][i])}return o});
 s.f=t=>{bg.style.clipPath=`circle(${E.io(P(t,.0,.75))*1130}px at 50% 50%)`;O(bg,1-P(t,4.55,4.75));const mv=E.io(P(t,2.1,2.9)),ex=E.i4(P(t,4.25,4.75));tl.forEach((o,i)=>{const r=[0,1,2,3].map(j=>lerp(A[i][j],B[i][j],mv)*U);const p=E.o5(P(t,.12+i*.045,.85+i*.045));const cx=r[0]+r[2]/2-960,cy=r[1]+r[3]/2-540,k=(1-p)*1.15;const x=r[0]+g/2+cx*k,y=r[1]+g/2+cy*k;const on=x<1920&&x+r[2]>0&&y<1080&&y+r[3]>0;o.d.style.display=on?'':'none';if(!on)return;
   o.d.style.left='0';o.d.style.top='0';o.d.style.width=r[2]-g+'px';o.d.style.height=r[3]-g+'px';T(o.d,`translate(${x-cx*ex}px,${y-cy*ex+ex*0}px) scale(${(.6+.4*p)*(1-ex*.93)}) rotate(${ex*(i%2?18:-18)}deg)`);
   if(o.v)play(o.v,t);if(o.i)T(o.i,`translateY(${-kf(t,o.m[1]=='spectrapack-d'?[[.9,0],[2.2,(r[2]/1440)*430]]:[[.5,0],[1.5,(r[2]/1440)*900],[2.2,(r[2]/1440)*1500]])}px)`);if(o.g)T(o.g,`scale(${1.08-.016*t})`)})}}
/* ------------------------------------------------ 7 · the book of work */
const BOOK=[['s','charliee-m','Charliee','Shopify store'],['r','11','Saurashtra Farsan','Reel'],['s','kitcoz-m','Kitcoz','D2C store'],['r','13','CDS','Reel'],['s','newrave-m','New Rave','Card shop'],['g',4,'08','Out in the world','CDS'],['s','japaate-m','Japaate','SaaS platform'],['r','21','UGC','Saurashtra Farsan'],['s','spectrapack-m','Spectra Pack','Packaging'],['r','18','Influencer','CDS'],['s','manovruti-m','Manovruti','Construction'],['r','24','Aathrr','Festive collection']];
{const s=scene(27.5,33.0,C.ink);el('inset:0;background:radial-gradient(60% 75% at 50% 52%,#4A2A12,#1b1512 62%,#15161A)',s.d);const cam=el('left:960px;top:540px;width:0;height:0;transform-style:preserve-3d',s.d);s.d.style.perspective='2600px';
 const PW=600,PH=800,N=6;const face=(par,back,m,k)=>{const d=el(back?'transform:rotateY(180deg)':'',par,'','pg');if(m){const im=el('',d,'','im');const o={d,m};if(m[0]=='s'){o.i=site(m[1],im,532)}else if(m[0]=='g'&&GFX[m[1]]){im.innerHTML=`<img src="${GFX[m[1]]}" style="width:100%;height:100%;object-fit:cover">`}else o.v=reel(m[0]=='g'?m[2]:m[1],im,'inset:0',k*.8);const c=m[0]=='g'?[m[3],m[4]]:[m[2],m[3]];el('',d,`<b>${c[0]}</b><span>${c[1]}</span>`,'cap');el(`inset:0;background:linear-gradient(${back?270:90}deg,rgba(60,30,0,.34),transparent 16%)`,d);return o}return{d}};
 const boards=[-1,1].map(k=>el(`left:${k<0?-PW-16:0}px;top:${-PH/2-16}px;width:${PW+16}px;height:${PH+32}px;background:${C.terra};border-radius:${k<0?'16px 0 0 16px':'0 16px 16px 0'}`,cam));
 const sh=[];for(let i=0;i<N;i++){const e=el(`left:0;top:${-PH/2}px;width:${PW}px;height:${PH}px;transform-origin:0 50%;transform-style:preserve-3d`,cam);const cov=i==0;const f=cov?{d:el(`background:${C.terra};border-radius:0 16px 16px 0`,e,'','pg')}:face(e,false,BOOK[i*2-1],i);const b=face(e,true,BOOK[i*2],i+3);if(cov){f.d.innerHTML=`<svg class="a" style="left:0;top:0" width="600" height="800" viewBox="-300 -400 600 800"><path d="${arch(210,330)}" transform="translate(0 20)" fill="${C.cream}" stroke="${C.mari}" stroke-width="10"/><rect x="-272" y="-372" width="544" height="744" rx="14" fill="none" stroke="${C.mari}" stroke-width="5"/></svg><img class="a" src="wordmark.webp" style="left:130px;top:360px;width:340px">`}sh.push({e,f,b})}
 /* final right-hand page */
 const last=el(`left:0;top:${-PH/2}px;width:${PW}px;height:${PH}px`,cam);const lf=face(last,false,BOOK[11],2);
 const first=el(`left:${-PW}px;top:${-PH/2}px;width:${PW}px;height:${PH}px`,cam);const ff=el('inset:0;background:#F3E9D6',first,'','pg');
 const at=[.5,1.35,2.0,2.6,3.15,3.65];
 s.f=t=>{const inn=E.o5(P(t,0,.7)),op=E.io(P(t,.55,1.35)),ex=E.i4(P(t,4.75,5.35));const z=lerp(.55,1,inn)*(1.07+.03*t)*(1-ex*.75);T(cam,`translate(${lerp(-300,0,op)}px,${(1-inn)*900}px) scale(${z}) rotateX(${lerp(30,16,op)-ex*10}deg) rotateZ(${lerp(-9,-1.5,op)}deg)`);
  boards[0].style.display=op>.5?'':'none';first.style.display='none';
  sh.forEach((o,i)=>{const p=E.io(P(t,at[i],at[i]+.72)),a=-180*p;const lift=Math.sin(p*Math.PI)*1;const zz=p<.5?(N-i)*1.6:(i+1)*1.6;T(o.e,`translateZ(${zz}px) rotateY(${a}deg) skewY(${-lift*3}deg)`);
   [o.f,o.b].forEach((f,k)=>{const vis=k?p>.5&&!(i<N-1&&P(t,at[i+1],at[i+1]+.72)>=1):p<.5&&(i==0||P(t,at[i-1],at[i-1]+.72)>0);f.d.style.visibility=(k?p>.45:p<.55)?'visible':'hidden';if(!vis)return;if(f.v)play(f.v,t);if(f.i)T(f.i,`translateY(${-({'kitcoz-m':500,'charliee-m':170,'japaate-m':20,'newrave-m':20,'spectrapack-m':10,'manovruti-m':60}[f.m[1]]||60)-t*60}px)`)})});
  last.style.display=t>at[N-1]-.05?'':'none';if(lf.v)play(lf.v,t);boards.forEach(b=>T(b,'translateZ(-4px)'))}}
/* ------------------------------------------------ 8 · clients */
{const s=scene(32.35,35.35,C.ink);const hd=el(`left:0;right:0;top:52px;text-align:center;font-size:74px;color:${C.cream}`,s.d,'<span style="display:inline-block">Brands we tell stories for.</span>','a D');const L=[];for(let i=0;i<24;i++){const x=126+(i%6)*280,y=184+Math.floor(i/6)*214+0;L.push({x,y:y,d:el('',s.d,`<img src="logos/${pad(i,2)}.webp">`,'lg')})}
 const full=el(`inset:0;background:${C.gold}`,s.d);
 s.f=t=>{const bgp=P(t,0,.4);s.d.style.background=t<.5?`rgba(21,22,26,${bgp})`:C.ink;const hp=E.o5(P(t,.55,1.1));T(hd.firstChild,`translateY(${(1-hp)*140}%)`);hd.style.overflow='hidden';hd.style.paddingBottom='16px';
  L.forEach((l,i)=>{const r=Math.floor(i/6),c=i%6,dl=Math.hypot(c-2.5,r-1.5)*.075;const p=E.o5(P(t,.05+dl,.85+dl)),q=E.io(P(t,2.15+c*.05+r*.03,2.62+c*.05+r*.03));const X=lerp(960-135,l.x,p),Y=lerp(560,l.y,p);T(l.d,`translate(${X}px,${Y}px) scale(${lerp(.05,1,p)*lerp(1,1.6,q)}) rotate(${(1-p)*(i%2?50:-50)}deg)`);l.d.style.background=q>.5?C.gold:'#fff';l.d.firstChild.style.opacity=q>.35?0:1;O(l.d,P(t,.05+dl,.12+dl))});full.style.display=t>2.86?'':'none'}}
/* ------------------------------------------------ 9 · the end card */
{const s=scene(35.25,39.4,C.gold);const sv=el('left:960px;top:540px',s.d);const lg=logo(s.d,510,262,900);const ln=el(`left:0;right:0;top:640px;text-align:center;font-size:66px;line-height:1.08;color:${C.ink};font-weight:740;font-stretch:106%`,s.d,'','a D');['We craft tales that turn','brands into movements.'].forEach(x=>{const r=el('position:relative;overflow:hidden;padding:4px 0 12px',ln,`<span style="display:inline-block">${x}</span>`,'')});
 const url=el(`left:50%;top:838px;padding:20px 44px;border-radius:70px;background:${C.ink};color:${C.cream};font:700 34px Han;white-space:nowrap`,s.d,'gaa-tha.com');
 s.f=t=>{const p=E.io(P(t,0,.95));let h='';[[C.terra,0],[C.teal,.1],[C.mari,.2],[C.cream,.3]].forEach(([c,d])=>{const z=70*Math.exp(E.s(P(t,d,d+.8))*3.75);h+=P(t,d,d+.8)>0?`<path d="${arch(z*.8,z)}" transform="translate(0 ${z*.12})" fill="${c}"/>`:''});sv.innerHTML=`<svg width="2" height="2">${h}</svg>`;
  lg.go(t-.75);const k=1+Math.max(0,t-.75)*.008;T(lg.box,`translate(${450-450*k}px,0px) scale(${900/LW*k})`);[...ln.children].forEach((r,i)=>T(r.firstChild,`translateY(${(1-E.o5(P(t,1.35+i*.12,2.0+i*.12)))*120}%)`));T(url,`translateX(-50%) scale(${E.b(P(t,1.9,2.35))})`);
  s.d.style.visibility='visible'}}
window.DUR=39.0;
window.seek=async t=>{pend.length=0;for(const s of scenes){const on=t>=s.a&&t<s.b;s.d.style.display=on?'block':'none';if(on)s.f(t-s.a)}const z=scenes[0],w=E.io(P(t,DUR-.75,DUR));if(w>0){z.d.style.display='block';z.d.style.zIndex=9;z.d.style.clipPath=`circle(${w*1110}px at 50% 50%)`;z.f(t-DUR)}else{z.d.style.zIndex='';z.d.style.clipPath=''}if(pend.length)await Promise.all(pend)};
window.ready=(async()=>{await Promise.all(['800 40px Arc','700 40px Han'].map(f=>document.fonts.load(f)));await document.fonts.load('800 40px Dev','गाथा');await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(e=>console.log('img',i.src))));await seek(0)})();
