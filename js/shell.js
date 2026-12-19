/* shell.js — واجهة اللعبة: المتجر، الحساب المحلي، البطولة، الصوت، الجسر مع محرك اللعبة */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'),gf=$('#game');
/* ---- ملاءمة الشاشة ---- */
let fitW=0;function fit(){const iw=innerWidth,ih=innerHeight,ae=document.activeElement;
/* الكيبورد مفتوح والعرض ما اتغيّرش: سيب الشاشة زي ما هي عشان الأزرار ما تتحركش من تحت صباعك */
if(fitW&&iw==fitW&&ae&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&stage.contains(ae))return;fitW=iw;const po=ih>iw,lw=po?ih:iw,lh=po?iw:ih,S=Math.min(lw/1280,lh/720),vw=lw/S,vh=lh/S;stage.style.width=vw+'px';stage.style.height=vh+'px';stage.style.setProperty('--ex',(vw-1280)+'px');stage.style.setProperty('--ey',(vh-720)+'px');
stage.style.transform=po?`translate(${iw}px,0px) rotate(90deg) scale(${S})`:`scale(${S})`}
addEventListener('resize',fit);fit();
document.addEventListener('focusout',()=>setTimeout(fit,350));
/* ---- جسيمات التحميل ---- */
(function(){let h='';for(let i=0;i<10;i++)h+=`<i class="ray" style="--a:${i*36+8}deg;--d:${170+(i*53%80)}px;animation-delay:${(i*.33).toFixed(2)}s"></i>`;
[[452,150],[858,196],[478,388],[830,336],[640,122]].forEach((p,i)=>h+=`<i class="gl" style="left:${p[0]}px;top:${p[1]}px;animation-delay:${i*.7}s"></i>`);
for(let i=0;i<22;i++){const s=3+(i*7%4);h+=`<i class="em" style="left:${(i*37+11)%96}%;width:${s}px;height:${s}px;--x:${(i%2?-1:1)*(20+i*3%50)}px;animation-duration:${5+i*13%6}s;animation-delay:-${(i*17%90)/10}s"></i>`}
$('#fx').outerHTML=h})();
/* ---- الأصول ---- */
const BPD=window.__BP||{};const A=BPD.assets;
function blobURL(d){if(typeof d!='string'||!d.startsWith('data:'))return d;try{const b=atob(d.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type:d.slice(5,d.indexOf(';'))}))}catch(e){return d}}
const MAP=[0,1,3,6,2,4,9,5,7,8];
const TBL=[...A.origUrls,...MAP.map(i=>A.tableUrls[i])].map(blobURL),CUE=A.cueUrls.map(blobURL),SHT=A.cueSheetUrls.map(blobURL);
/* ---- الحالة ---- */
const ST={coins:3000,gems:15,own:{c:[0],t:[0],b:[0]},eq:{c:0,t:0,b:0},titles:0,av:'skull',customAv:null,tour:null};
const AV=BPD.avatars,FRS=BPD.frames;const FRIDX=()=>{for(let k=1;k<=5;k++)if(ST.pk['f'+k]&&ST.on['f'+k])return k;return 0};function frX(id){if(/^f\d$/.test(id)&&ST.on[id])['f1','f2','f3','f4','f5'].forEach(o=>{if(o!=id)ST.on[o]=0});if(/^t[rsbwflq]$/.test(id)&&ST.on[id])['tr','ts','tb','tw','tf','tl','tq'].forEach(o=>{if(o!=id)ST.on[o]=0})}
try{const q=JSON.parse(localStorage.getItem('bpshell'));if(q&&q.own){Object.assign(ST,q)}}catch(e){}
if(!ST._v41){ST.chat={g:[],f:[],m:[]};delete ST.fx;delete ST.dm;delete ST.un;delete ST.rooms;ST._v41=1}
ST.own.b=ST.own.b||[0];ST.pk=ST.pk||{};ST.on=ST.on||{};ST.cust=ST.cust||{};ST.fxs=ST.fxs||{trc:0,chc:0};ST.ttl=ST.ttl||{t:'',c:0};ST.rooms=ST.rooms||{};ST.eq.b=ST.eq.b|0;
function saveLocal(){try{localStorage.setItem('bpshell',JSON.stringify(ST))}catch(e){}}
function save(){ST._t=Date.now();saveLocal();try{window.BPN&&BPN.dirty()}catch(e){}}
const fmt=n=>n.toLocaleString('en-US');
function caps(){$('#coinv').textContent=fmt(ST.coins);$('#gemv').textContent=fmt(ST.gems)}
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1600)}
/* ---- المتجر ---- */
const TIER=[{n:'عادية',c:'#9fb0c4'},{n:'نادرة',c:'#4aa3ff'},{n:'ملحمية',c:'#b06cff'},{n:'أسطورية',c:'#ffc83a'}];
const CTR=[0, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 3, 2, 1, 2, 3, 3, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 2, 2, 2, 2, 1, 1, 2, 3, 2, 3, 3, 3, 1, 2, 1, 2, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 3, 3, 1],TTR=[0, 0, 1, 1, 0, 0, 1, 1, 1, 2, 2, 0, 2, 3, 3],cueTier=i=>CTR[i]??0,tblTier=i=>TTR[i]??0,TOPC=[19,16,12,18,17];
const CP=[{c:500},{c:1500},{c:4000},{g:60}],TP=[{c:800},{c:2500},{c:6000},{g:70}];
const BALLS=[{"n": "كلاسيكية", "t": 0}, {"n": "أساطير العرب", "t": 3, "p": {"g": 70}}, {"n": "السعودية", "t": 2, "p": {"c": 2500}}, {"n": "الإمارات", "t": 2, "p": {"c": 2500}}, {"n": "الكويت", "t": 2, "p": {"c": 2500}}, {"n": "قطر", "t": 2, "p": {"c": 2500}}, {"n": "البحرين", "t": 2, "p": {"c": 2500}}, {"n": "عُمان", "t": 2, "p": {"c": 2500}}, {"n": "مصر", "t": 1, "p": {"c": 1500}}, {"n": "الأردن", "t": 1, "p": {"c": 1500}}, {"n": "فلسطين", "t": 1, "p": {"c": 1500}}, {"n": "سوريا", "t": 1, "p": {"c": 1500}}, {"n": "لبنان", "t": 1, "p": {"c": 1500}}, {"n": "اليمن", "t": 1, "p": {"c": 1500}}, {"n": "السودان", "t": 1, "p": {"c": 1500}}, {"n": "المغرب", "t": 1, "p": {"c": 1500}}, {"n": "الصومال", "t": 1, "p": {"c": 1500}}, {"n": "جيبوتي", "t": 1, "p": {"c": 1500}}, {"n": "الكواكب", "t": 3, "p": {"g": 60}}, {"n": "كرات رياضية", "t": 1, "p": {"c": 1500}}, {"n": "فواكه", "t": 1, "p": {"c": 1500}}],BPV=BPD.ballPreviews;
const priceOf=(k,i)=>k=='b'?BALLS[i].p:k=='c'?(cueTier(i)==3&&TOPC.includes(i)?{g:90}:CP[cueTier(i)]):TP[tblTier(i)];
const PACKS=[{n:1000,g:10},{n:3000,g:28},{n:6500,g:55},{n:15000,g:120},{n:35000,g:260},{n:80000,g:560}];
let tab='c',ftier=-1;
const cueSum=i=>cueTier(i)*1000+[0,3,7,11].reduce((a,q)=>a+Math.min(98,48+cueTier(i)*12+((i*7+q*5)%13)),0);
let _co=null;const cueOrd=()=>_co||(_co=[...Array(A.cueLabels.length).keys()].sort((a,b)=>cueSum(a)-cueSum(b)||a-b));
const TORD=[0,4,5,11,2,3,6,7,8,9,10,12,13,14];
function cueHTML(i,cls){cls=cls||'cueimg';if(i<20)return`<img class="${cls}" src="${CUE[i]}" alt="">`;const ix=i-20,r=ix%5,ar=A.sheetAR[(ix/5)|0];return`<div class="${cls}" style="aspect-ratio:${ar};background:url(${SHT[(ix/5)|0]}) 0 ${r*25}%/100% 500% no-repeat"></div>`}
function stack(n){let s='<svg viewBox="0 0 120 120" width="150" height="150" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);filter:drop-shadow(0 8px 8px rgba(0,0,0,.6))"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#e08a00"/></linearGradient></defs>';
 const rows=Math.min(7,2+n);for(let i=0;i<rows;i++){const y=96-i*10,x=60+(i%2?4:-4)*(i>3?0:1);s+=`<ellipse cx="${x}" cy="${y+6}" rx="34" ry="11" fill="#9a5a00"/><ellipse cx="${x}" cy="${y}" rx="34" ry="11" fill="url(#cg)" stroke="#a85f00" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="24" ry="7" fill="none" stroke="#c77a00" stroke-width="1.4"/>`}
 return s+'</svg>'}
function gemSVG(x,y,w,rot){return `<svg viewBox="0 0 40 40" style="position:absolute;left:${x}%;top:${y}%;width:${w}px;transform:rotate(${rot}deg);filter:drop-shadow(0 4px 5px rgba(0,0,0,.6))"><defs><linearGradient id="gmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fcff"/><stop offset=".5" stop-color="#4fd8f0"/><stop offset="1" stop-color="#0b6fb0"/></linearGradient></defs><polygon points="9,5 31,5 38,15 20,37 2,15" fill="url(#gmg)" stroke="#bff3ff" stroke-width="1.2"/><path d="M2 15h36M9 5l5 10 6 22 6-22 5-10M14 15l6-10 6 10" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1"/></svg>`}
function packArt(i){const cfg=[[[50,1]],[[50,3]],[[34,3],[66,5]],[[24,4],[50,7],[76,4]],[[18,4],[42,8],[66,6],[86,3]],[[16,5],[36,8],[58,11],[80,7],[50,4]]][i];let h=`<svg viewBox="0 0 160 130" class="gh"><defs><linearGradient id="ck${i}" x1="0" x2="1"><stop offset="0" stop-color="#b86a00"/><stop offset=".5" stop-color="#ffd24a"/><stop offset="1" stop-color="#b86a00"/></linearGradient><radialGradient id="ct${i}" cx=".4" cy=".3"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#ffd24a"/><stop offset="1" stop-color="#e09a10"/></radialGradient><filter id="cs${i}"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity=".5"/></filter></defs><g filter="url(#cs${i})">`;
 cfg.slice().sort((a,b)=>a[0]-b[0]).forEach(([x,n],j)=>{const cx=x*1.6-0,base=112-(j%2)*6;for(let k=0;k<n;k++){const y=base-k*7;h+=`<path d="M${cx-22} ${y}v7a22 8 0 0 0 44 0v-7z" fill="url(#ck${i})"/><ellipse cx="${cx}" cy="${y}" rx="22" ry="8" fill="url(#ct${i})" stroke="#b86a00" stroke-width="1"/>`;if(k==n-1)h+=`<ellipse cx="${cx}" cy="${y}" rx="14" ry="4.6" fill="none" stroke="#c98200" stroke-width="1.2"/><path d="M${cx-5} ${y-1}l5-3 5 3" stroke="#c98200" fill="none" stroke-width="1.4"/>`}});return h+'</g></svg>'}
function idHTML(list){return list.map(p=>{const t=TIER[p.t],on=ST.pk[p.id]&&ST.on[p.id],n=+p.id[1]-1;return`<div class="card pd idc${on?' eqd':''}" style="--tc:${t.c}"><div class="art fvwa"><span class="tag">${t.n}</span><div class="fvw"><i class="fav" style="background-image:url(${myAv()})"></i><i class="frm" style="background-image:url(${FRS[n]})"></i></div></div><div class="nm">${p.n}</div><div class="sub">${p.s}</div>${pbtns(p)}</div>`}).join('')}
setInterval(()=>{if(document.body.classList.contains('playing')||document.hidden)return;const f=Math.floor(Date.now()/220)%5;document.querySelectorAll('.frm').forEach(e=>e.style.backgroundPosition=(f*25)+'% 0')},110);
/* ====== الشراء داخل التطبيق (IAP) ====== */
/* IAP.test=true: وضع تجريبي يمنح المشتريات مجاناً للاختبار. اجعله false عند ربط الدفع الحقيقي. */
const IAP={test:!!(window.BP_CONFIG&&BP_CONFIG.IAP_TEST),prices:{}};
const usd=v=>'$'+v.toFixed(2);
const DAY=()=>new Date().toDateString();
const legC=()=>{const a=[];for(let i=0;i<A.cueLabels.length;i++)if(cueTier(i)==3)a.push(i);return a},legT=()=>{const a=[];for(let i=0;i<TBL.length;i++)if(tblTier(i)==3)a.push(i);return a};
const giveO=(k,i)=>{if(i==null)return;if(ST.own[k].includes(i))ST.gems+=25;else ST.own[k].push(i)},givePk=ids=>ids.forEach(i=>{if(ST.pk[i])ST.gems+=25;ST.pk[i]=1});
const TRAILS=['tr','ts','tb','tw','tf','tl','tq'],FRMS=['f1','f2','f3','f4','f5'];
const GEMP=[{id:'g1',gems:80,usd:1.99},{id:'g2',gems:500,usd:5.99},{id:'g3',gems:1150,usd:11.49,tag:'الأكثر طلباً'},{id:'g4',gems:2600,usd:22.49},{id:'g5',gems:7500,usd:55.99,tag:'أفضل قيمة'}];
const BUN=[
 {id:'b_start',n:'حزمة البداية',usd:2.49,save:80,once:1,t:1,items:['15,000 عملة','60 جوهرة','عصا ملحمية','ذيل شهاب الكرة'],th:['cue:40','coins','gem','trail:tr'],g:()=>{ST.coins+=15000;ST.gems+=60;giveO('c',40);givePk(['tr'])}},
 {id:'b_leg',n:'حزمة الأساطير',usd:11.49,save:70,once:1,t:3,items:['عصا أسطورية','طاولة أسطورية','كرات الكواكب','إطار أسطوري','120 جوهرة','20,000 عملة'],th:['cue:L','tbl:L','ball:18','frm:2'],g:()=>{giveO('c',legC()[0]);giveO('t',legT()[0]);giveO('b',18);givePk(['f2']);ST.gems+=120;ST.coins+=20000}},
 {id:'b_flags',n:'مجموعة الأعلام العربية',usd:5.99,save:65,once:1,t:2,items:['16 مجموعة كرات (كل الدول)','5,000 عملة'],th:['ball:2','ball:8','ball:3','ball:10'],g:()=>{for(let i=2;i<=17;i++)giveO('b',i);ST.coins+=5000}},
 {id:'b_trail',n:'حزمة الذيول الكاملة',usd:4.49,save:60,once:1,t:2,items:['7 ذيول مختلفة','كل الألوان الخمسة'],th:['trail:tr','trail:tf','trail:tl','trail:tq'],g:()=>givePk(TRAILS)},
 {id:'b_frm',n:'مجموعة الإطارات المتحركة',usd:4.49,save:60,once:1,t:2,items:['5 إطارات متحركة','لمعان وحركة حقيقية'],th:['frm:0','frm:1','frm:2','frm:3'],g:()=>givePk(FRMS)},
 {id:'b_king',n:'الحزمة الملكية الشاملة',usd:27.99,save:75,once:1,t:3,items:['كل العصي الأسطورية','كل الطاولات الأسطورية','كل الذيول والإطارات','500 جوهرة','50,000 عملة'],th:['cue:L','tbl:L','trail:tq','frm:4'],g:()=>{legC().forEach(i=>giveO('c',i));legT().forEach(i=>giveO('t',i));givePk(TRAILS.concat(FRMS));ST.gems+=500;ST.coins+=50000}},
 {id:'b_day',n:'عرض اليوم',usd:1.99,daily:1,t:1,items:['6,000 عملة','15 جوهرة'],th:['coins','gem'],g:()=>{ST.coins+=6000;ST.gems+=15}}
];
const VIP={id:'vip',n:'بطاقة VIP · 30 يوماً',usd:5.99,days:30};
const vipOn=()=>ST.vip&&ST.vip>Date.now();
let PEND=null;const ALLB=()=>BUN.concat(DYN(),PEND?[PEND]:[],[PASS()]);
/* يلاقي المنتج حتى لو الأسبوع أو الشهر اتغيّر بين الدفع والاستلام */
const findB=id=>ALLB().find(x=>x.id==id)||(/^(w|m|pass)_/.test(id)?ALLB().find(x=>x.id.split('_')[0]==id.split('_')[0]):null);
function grantSku(id){
 const gp=GEMP.find(x=>x.id==id);ST.iap=ST.iap||{};
 if(gp){const first=!ST.iap[id];ST.gems+=gp.gems*(first?2:1);ST.iap[id]=1;toast('تمت إضافة '+fmt(gp.gems*(first?2:1))+' جوهرة')}
 else if(id=='vip'){ST.vip=Math.max(Date.now(),ST.vip||0)+VIP.days*864e5;toast('تم تفعيل VIP')}
 else{const b=findB(id);if(!b)return;b.g();if(b.daily)ST.iap['d_'+DAY()]=1;else ST.iap[id]=1;toast('تم الشراء: '+b.n)}
 ST.spent=(ST.spent||0)+skuInfo(id).u;save();caps();equipGame();render(true)}
function skuInfo(id){const g=GEMP.find(x=>x.id==id);if(g)return{n:fmt(g.gems)+' جوهرة',u:g.usd};if(id=='vip')return{n:VIP.n,u:VIP.usd};const b=findB(id)||{n:id,usd:0};return{n:b.n,u:b.usd}}
function iapBuy(id){PEND=ALLB().find(x=>x.id==id)||null;const i=skuInfo(id),pr=IAP.prices[id]||usd(i.u),m=$('#iapm');
 m.innerHTML=`<div class="iapb"><div class="iapt">تأكيد الشراء</div><div class="iapn">${i.n}</div><div class="iapp">${pr}</div>${IAP.test?'<div class="iapx">وضع تجريبي: لن يتم خصم أي مبلغ</div>':''}<div class="iapr"><div class="act gem" data-ok="${id}">شراء</div><div class="act use" data-no="1">إلغاء</div></div></div>`;m.classList.add('on')}
const iapm=document.createElement('div');iapm.id='iapm';$('#hub').appendChild(iapm);
iapm.addEventListener('click',e=>{const ok=e.target.closest('[data-ok]');if(ok){const id=ok.dataset.ok;iapm.classList.remove('on');if(IAP.test)grantSku(id);else if(window.BP_IAP){BP_IAP.purchase(id)}else if(parent!==window){try{parent.postMessage({bp:'iap',sku:id,price:skuInfo(id).u},'*')}catch(_){}}else toast('الشراء بالفلوس الحقيقية لسه مش مفعّل في النسخة دي');return}if(e.target.closest('[data-no]')||e.target===iapm)iapm.classList.remove('on')});
addEventListener('message',e=>{const d=e.data;if(d&&d.bp=='iap_ok'&&e.source===parent&&d.sku)grantSku(d.sku)});
$('#grid').addEventListener('click',e=>{const el=e.target.closest('[data-iap],[data-vipc]');if(!el)return;if(el.dataset.iap)iapBuy(el.dataset.iap);else if(vipOn()&&ST.vipc!=DAY()){ST.vipc=DAY();ST.gems+=30;save();caps();toast('استلمت 30 جوهرة');render(true)}});
const TBON=[0,.1,.25,.5],BBON=[0,1,2,4];
function matchReward(d){if(!d||typeof d.w!='number')return;const won=d.w==0,tb=won&&ST.own.t.includes(ST.eq.t)?TBON[tblTier(ST.eq.t)]:0;let c=Math.round((won?150:50)*(1+(vipOn()?.5:0)+(boostOn()?1:0)+tb));let m='+'+c+' عملة'+(tb?' (منها مكافأة الطاولة +'+Math.round(tb*100)+'%)':'');if(won&&ST.fw!=DAY()){ST.fw=DAY();c+=300;m='+'+c+' عملة (مكافأة أول فوز اليوم)'}ST.coins+=c;save();caps();toast(m)}
const GIFT=[200,300,400,500,600,800,0];
const giftDay=()=>{const g=ST.gift||{n:0},y=new Date(Date.now()-864e5).toDateString();return g.d==DAY()||g.d==y?g.n:0};
const PFREE=i=>i%5==4?{g:20}:{c:300+i*50},PPAID=i=>i==9?{cue:1}:i%3==2?{g:40}:{c:1500};
function season(){if(!ST.ps||ST.ps.m!=MO())ST.ps={m:MO(),p:0,f:[],v:[]};return ST.ps}
function PASS(){const m=MO();return{id:'pass_'+m,n:'تذكرة الموسم',usd:4.99,g:()=>{ST.iap['pass_'+m]=1}}}
function passPts(d){if(!d||typeof d.w!='number')return;const bb=ST.own.b.includes(ST.eq.b)?BBON[(BALLS[ST.eq.b]||{t:0}).t]:0;season().p+=(d.w==0?10:4)+bb;save()}
const rw=r=>r.g?r.g+' جوهرة':r.c?fmt(r.c)+' عملة':'عصا أسطورية';
function give(r){if(r.g)ST.gems+=r.g;else if(r.c)ST.coins+=r.c;else giveO('c',legC()[MO()%legC().length])}
function newHTML(){const n=giftDay()%7,got=ST.gift&&ST.gift.d==DAY(),ps=season(),lv=Math.min(10,Math.floor(ps.p/20)),own=ST.iap&&ST.iap['pass_'+MO()];
 const shown=got?(giftDay()-1)%7:n;
 let h='<div class="nbox"><b>الهدية اليومية</b><div class="nrow">'+GIFT.map((v,i)=>'<span class="'+(i<shown||(got&&i==shown)?'ok':i==shown?'now':'')+'">يوم '+(i+1)+'<br>'+(v?fmt(v):'20 جوهرة')+'</span>').join('')+'</div><div class="act '+(got?'eq':'buy')+'" data-gift="1">'+(got?'ارجع بكرة':'استلم هديتك')+'</div></div>';
 h+='<div class="nbox"><b>تذكرة الموسم · مستوى '+lv+' من 10</b><small>الفوز 10 نقاط والخسارة 4 · كل 20 نقطة مستوى · تتجدد كل شهر</small><div class="nrow">';
 for(let i=0;i<10;i++){const b=(k,r,list,lock)=>{const done=list.includes(i),can=lv>i&&!lock&&!done;return '<em class="'+(done?'ok':can?'now':'')+'" '+(can?'data-pr="'+k+i+'"':'')+'>'+(done?'✓ ':'')+rw(r)+'</em>'};h+='<span>'+(i+1)+b('f',PFREE(i),ps.f,false)+b('v',PPAID(i),ps.v,!own)+'</span>'}
 return h+'</div><small>الصف الأول مجاني، والثاني للتذكرة</small>'+(own?'':'<div class="act buy iap" data-iap="pass_'+MO()+'">فعّل التذكرة '+(IAP.prices.pass||usd(4.99))+'</div>')+'</div>'}
$('#grid').addEventListener('click',e=>{const g=e.target.closest('[data-gift]'),p=e.target.closest('[data-pr]');
 if(g&&!(ST.gift&&ST.gift.d==DAY())){const n=giftDay(),v=GIFT[n%7];if(v)ST.coins+=v;else ST.gems+=20;ST.gift={d:DAY(),n:n+1}}
 else if(p){const k=p.dataset.pr[0],i=+p.dataset.pr.slice(1),ps=season(),l=ps[k];if(l.includes(i)||ps.p<(i+1)*20||(k=='v'&&!ST.iap?.['pass_'+MO()]))return;l.push(i);give(k=='f'?PFREE(i):PPAID(i))}
 else return;save();caps();toast('تم الاستلام');render(true)});
const css=document.createElement('style');css.textContent='.nbox{grid-column:1/-1;background:linear-gradient(160deg,#2a1d4a,#12101f);border:1px solid #ffc83a66;border-radius:18px;padding:14px;color:#fff;display:flex;flex-direction:column;gap:10px;text-align:center}.nbox b{font-size:19px;color:#ffd96a}.nbox small{opacity:.75}.nrow{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.nrow span{flex:1 0 72px;background:#ffffff12;border-radius:12px;padding:8px 4px;font-size:12px}.nrow em{display:block;font-style:normal;margin-top:6px;border-radius:8px;padding:6px 2px;background:#0006}.nrow .ok{background:#1f7a4c}.nrow .now{background:#e0a11b;color:#1b1200;cursor:pointer}#grid .card{border-radius:18px;box-shadow:0 8px 20px #0008,inset 0 1px 0 #ffffff26}';document.head.appendChild(css);
const boostOn=()=>ST.boost&&ST.boost>Date.now();
const WK=()=>Math.floor(Date.now()/6048e5),MO=()=>{const d=new Date();return d.getFullYear()*100+d.getMonth()};
function DYN(){const w=WK(),m=MO(),d=new Date(),mo=d.getMonth(),L=legC(),T=legT();
 return[{id:'w_'+w,n:'عرض الأسبوع',usd:7.99,val:29.99,once:1,t:3,wk:1,end:(w+1)*6048e5,items:['عصا أسطورية حصرية','طاولة أسطورية','80 جوهرة'],th:['cue:'+L[w%L.length],'tbl:'+T[w%T.length]],g:()=>{giveO('c',L[w%L.length]);giveO('t',T[w%T.length]);ST.gems+=80}},
 {id:'m_'+m,n:'حزمة الشهر',usd:14.49,val:59.99,once:1,t:3,mo:1,end:new Date(d.getFullYear(),mo+1,1).getTime(),items:['عصا أسطورية','كرات الكواكب','إطار متحرك','150 جوهرة','10,000 عملة'],th:['cue:'+L[(mo+3)%L.length],'ball:18','frm:'+(mo%5)],g:()=>{giveO('c',L[(mo+3)%L.length]);giveO('b',18);givePk(['f'+(1+mo%5)]);ST.gems+=150;ST.coins+=10000}}]}
const LOY=[{u:5,n:'100 جوهرة',g:()=>{ST.gems+=100}},{u:15,n:'عصا أسطورية حصرية',g:()=>giveO('c',legC()[1%legC().length])},{u:30,n:'إطار أسطوري + 300 جوهرة',g:()=>{givePk(['f3']);ST.gems+=300}},{u:60,n:'طاولة أسطورية + كرات الكواكب',g:()=>{giveO('t',legT()[1%legT().length]);giveO('b',18)}},{u:100,n:'كل الذيول والإطارات + 1000 جوهرة',g:()=>{givePk(TRAILS.concat(FRMS));ST.gems+=1000}}];
const BOOST=[{id:'bo1',n:'معزّز ×2 · 24 ساعة',g:25,ms:864e5},{id:'bo7',n:'معزّز ×2 · 7 أيام',g:120,ms:6048e5}];
$('#grid').addEventListener('click',e=>{const bo=e.target.closest('[data-bo]'),lc=e.target.closest('[data-loy]');if(bo){const b=BOOST.find(x=>x.id==bo.dataset.bo);if(ST.gems<b.g)return poor(bo);ST.gems-=b.g;ST.boost=Math.max(Date.now(),ST.boost||0)+b.ms;save();caps();toast('تم تفعيل المعزّز');render(true)}
 if(lc){const i=+lc.dataset.loy;ST.lcl=ST.lcl||[];if((ST.spent||0)>=LOY[i].u&&!ST.lcl.includes(i)){ST.lcl.push(i);LOY[i].g();save();caps();equipGame();toast('استلمت مكافأة الولاء');render(true)}}});
function gemShape(x,y,w,c){const k=w/100,t=(px,py)=>`${(x+px*k-50*k).toFixed(1)},${(y+py*k-50*k).toFixed(1)}`,P=(pts,f)=>`<polygon points="${pts.map(q=>t(q[0],q[1])).join(' ')}" fill="${f}" stroke="rgba(255,255,255,.55)" stroke-width="${.8*k+.2}" stroke-linejoin="round"/>`;
 return P([[30,20],[70,20],[62,38],[38,38]],c[0])+P([[30,20],[38,38],[12,40]],c[1])+P([[70,20],[88,40],[62,38]],c[2])+P([[12,40],[38,38],[50,88]],c[3])+P([[38,38],[62,38],[50,88]],c[4])+P([[62,38],[88,40],[50,88]],c[5])+`<polygon points="${[[34,24],[48,24],[42,33],[36,33]].map(q=>t(q[0],q[1])).join(' ')}" fill="rgba(255,255,255,.75)"/>`}
const GC=[['#f2fdff','#8be9fb','#4fc6ee','#2b93d6','#5ccff0','#1769b0'],['#f4f0ff','#b9a6ff','#8c72f0','#5a3fc0','#8a6ff0','#3b2790'],['#fff8dc','#ffd66b','#f2ad22','#b9730a','#f5c040','#8a5200']];
function gemArt2(i){const c=GC[i<2?0:i<4?1:2],L=[[[50,54,70]],[[34,56,50],[66,56,50]],[[50,50,66],[24,66,36],[76,66,36]],[[50,52,64],[22,60,38],[78,60,38],[36,30,28],[64,30,28]],[[50,50,74],[20,66,44],[80,66,44],[32,28,32],[68,28,32],[50,14,24]]][i];
 return`<svg viewBox="0 0 100 100" class="gh"><defs><filter id="gsh${i}"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#000" flood-opacity=".55"/></filter></defs><g filter="url(#gsh${i})">${L.slice().sort((a,b)=>a[1]-b[1]).map(q=>gemShape(q[0],q[1],q[2],c)).join('')}</g></svg>`}
function gemsHTML(){const bon=['','+11%','+15%','+30%','+50%'];return GEMP.map((x,i)=>{const first=!(ST.iap&&ST.iap[x.id]),n=x.gems*(first?2:1),pr=IAP.prices[x.id]||usd(x.usd);return`<div class="card gmc t${i}" style="--gc:${['#4fd8f0','#4fd8f0','#9a7bff','#9a7bff','#ffc83a'][i]}">${x.tag?`<span class="gtag">${x.tag}</span>`:''}<div class="gart"><i class="grays"></i>${gemArt2(i)}</div><div class="gam">${fmt(n)}</div><div class="gun">جوهرة</div>${first?'<div class="gbo">أول شراء ×2</div>':`<div class="gbo off">${bon[i]||''}</div>`}<div class="act buy iap" data-iap="${x.id}">${pr}</div></div>`}).join('')+`<div class="gnote">كل عناصر اللعبة يمكن كسبها بالعملات من المباريات · الجواهر للتوفير والمعزّزات</div>`}
function thumb(t){const[k,v]=t.split(':');if(k=='cue'){const i=v=='L'?legC()[0]:+v;return`<div class="bzt zc">${cueHTML(i,'cuel')}</div>`}if(k=='tbl'){const i=v=='L'?legT()[0]:+v;return`<div class="bzt zt"><img src="${TBL[i]}" alt=""></div>`}if(k=='ball')return`<div class="bzt zb"><div class="bball sm" style="background-image:url(${BPV[+v]})"></div></div>`;if(k=='frm')return`<div class="bzt zf"><div class="fvw sm"><i class="fav" style="background-image:url(${myAv()})"></i><i class="frm" style="background-image:url(${FRS[+v]})"></i></div></div>`;if(k=='trail'){const c=trailPV(v);return`<div class="bzt zr"><img src="${c.toDataURL()}" alt=""></div>`}return`<div class="bzt zi">${k=='gem'?gemArt2(0):packArt(1)}</div>`}
function left(ms){const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d?d+' يوم '+h+' س':h+' ساعة'}
function bcard(b,wide){const done=b.daily?ST.iap&&ST.iap['d_'+DAY()]:ST.iap&&ST.iap[b.id],t=TIER[b.t],pr=IAP.prices[b.id]||usd(b.usd),val=0,sv=val?Math.round(100-b.usd/val*100):0,end=b.end?left(b.end-Date.now()):b.daily?left(new Date().setHours(24,0,0,0)-Date.now()):'';
 return`<div class="card bunx${wide?' wd':''}${done?' eqd':''}" style="--tc:${t.c}"><div class="bxh"><i class="bxr"></i><div class="bzs">${b.th.map(thumb).join('')}</div>${sv>0?`<span class="bzv">وفّر ${sv}%</span>`:''}${end?`<span class="bzl2">ينتهي خلال ${end}</span>`:''}</div><div class="bzi"><div class="nm">${b.n}</div><div class="perk">${BBON[b.t]?'+'+BBON[b.t]+' نقاط تذكرة الموسم كل مباراة':'كرات أساسية'}</div><div class="bzl">${b.items.map(x=>`<span>${x}</span>`).join('')}</div></div>${done?`<div class="act eq"><svg class="ic"><use href="#ok"></use></svg>${b.daily?'تم عرض اليوم':b.once?'تم الشراء':''}</div>`:`<div class="act buy iap" data-iap="${b.id}">${val?`<s>${usd(val)}</s>`:''}${pr}</div>`}</div>`}
function offersHTML(){let h='';const sp=ST.spent||0,on=vipOn(),lf=on?Math.ceil((ST.vip-Date.now())/864e5):0,mx=LOY[LOY.length-1].u;ST.lcl=ST.lcl||[];
 h+=newHTML();h+=`<div class="loy"><div class="lh"><b>نادي الولاء</b><span>أنفقت <bdi dir="ltr">${usd(sp)}</bdi> · كل شراء يقرّبك من هدايا دائمة</span></div><div class="lb"><i style="width:${Math.min(100,sp/mx*100)}%"></i>${LOY.map(m=>`<em style="left:${m.u/mx*100}%" class="${sp>=m.u?'on':''}">${m.u}$</em>`).join('')}</div><div class="lr">${LOY.map((m,i)=>{const ok=sp>=m.u,got=ST.lcl.includes(i);return`<div class="lm${got?' got':ok?' ok':''}" ${ok&&!got?`data-loy="${i}"`:''}><b>${got?'✓ ':ok?'استلم · ':''}${m.n}</b><span>عند $${m.u}</span></div>`}).join('')}</div></div>`;
 h+=`<div class="card vipc" style="--tc:#ffc83a"><div class="bzvl"><div class="bzvt">VIP</div></div><div class="bzvi"><div class="nm">بطاقة VIP · 30 يوماً</div><div class="bzvb"><span>+50% عملات</span><span>30 جوهرة كل يوم</span><span>بلا تجديد تلقائي</span></div></div>${on?`<div class="act ${ST.vipc==DAY()?'eq':'gem'}" data-vipc="1">${ST.vipc==DAY()?'استلمت اليوم · باقي '+lf+' يوم':'استلم 30 جوهرة · باقي '+lf+' يوم'}</div>`:`<div class="act buy iap" data-iap="vip">${IAP.prices.vip||usd(VIP.usd)}</div>`}</div>`;
 const D=DYN();h+='<div class="sec">متجدّدة</div>'+bcard(D[1],1)+bcard(D[0],0)+bcard(BUN.find(x=>x.daily),0);
 h+='<div class="sec">مجموعات كاملة</div>'+BUN.filter(x=>!x.daily).map(b=>bcard(b,0)).join('');
 h+='<div class="sec">معزّزات بالجواهر'+(boostOn()?' · فعّال '+left(ST.boost-Date.now()):'')+'</div>'+BOOST.map(b=>`<div class="card bo"><div class="bzvl" style="width:64px;height:64px"><div class="bzvt" style="font-size:26px">×2</div></div><div class="bzi"><div class="nm">${b.n}</div><div class="bzl"><span>ضعف عملات كل مباراة</span></div></div><div class="act gem" data-bo="${b.id}"><svg class="ic"><use href="#gem"></use></svg>${b.g}</div></div>`).join('');
 return h}
setInterval(()=>{if(tab=='o'&&view=='store'&&!document.body.classList.contains('playing')&&!$('#iapm').classList.contains('on'))render(true)},60000);
function btnFor(k,i){const own=ST.own[k].includes(i),p=priceOf(k,i);
 if(ST.eq[k]==i&&own)return`<div class="act eq"><svg class="ic"><use href="#ok"></use></svg>مُجهَّز</div>`;
 if(own)return`<div class="act use" data-use="${k},${i}">تجهيز</div>`;
 return p.c?`<div class="act buy" data-buy="${k},${i}"><svg class="ic"><use href="#coin"></use></svg>${fmt(p.c)}</div>`:`<div class="act gem" data-buy="${k},${i}"><svg class="ic"><use href="#gem"></use></svg>${fmt(p.g)}</div>`}
function render(keep){const g=$('#grid'),top=g.scrollTop;let h='';
 if(tab=='c'){g.className='scroll g2';for(const i of cueOrd()){if(ftier>=0&&cueTier(i)!=ftier)continue;const t=TIER[cueTier(i)],eqd=ST.eq.c==i&&ST.own.c.includes(i);let art;
  const sv=CSTAT.map(q=>Math.min(98,48+cueTier(i)*12+((i*7+q[1]*5)%13)));
  h+=`<div class="card cw cx${eqd?' eqd':''}" style="--tc:${t.c}"><div class="cl"><span class="tg">${t.n}</span>${cueHTML(i,'cuel')}</div><div class="nm">${A.cueLabels[i]}</div><div class="cst">${CSTAT.map((q,k)=>`<span><em>${q[0]}</em><u><i style="width:${sv[k]}%"></i></u><b>${sv[k]}</b></span>`).join('')}</div>${btnFor('c',i)}</div>`}}
 else if(tab=='t'){g.className='scroll g3';for(const i of TORD){if(ftier>=0&&tblTier(i)!=ftier)continue;const t=TIER[tblTier(i)],eqd=ST.eq.t==i&&ST.own.t.includes(i);
  h+=`<div class="card${eqd?' eqd':''}" style="--tc:${t.c}"><div class="art tb"><span class="tag">${t.n}</span><img class="tblimg" src="${TBL[i]}" alt=""></div><div class="nm">${A.tableLabels[i]}</div><div class="perk">${TBON[tblTier(i)]?'+'+Math.round(TBON[tblTier(i)]*100)+'% عملات على كل فوز':'طاولة أساسية'}</div>${btnFor('t',i)}</div>`}}
 else if(tab=='b'){g.className='scroll g3';BALLS.forEach((b,i)=>{const t=TIER[b.t],eqd=ST.eq.b==i&&ST.own.b.includes(i);h+=`<div class="card bk${eqd?' eqd':''}" style="--tc:${t.c}"><div class="bsh"><span class="tag">${t.n}</span><i class="bfl"></i><i class="bsp"></i><div class="bball" style="background-image:url(${BPV[i]});animation-delay:${(i%5)*-.5}s"></div></div><div class="nm">${b.n}</div><div class="sub">${i?'مجموعة كاملة · 15 كرة':'الكرات الأساسية'}</div>${btnFor('b',i)}</div>`})}
 else if(tab=='o'){g.className='scroll g2 off';h=offersHTML()}else if(tab=='g'){g.className='scroll g5';h=gemsHTML()}else if(tab=='i'){g.className='scroll g3';h=idHTML(PRODS.i)}else if(tab=='u'){g.className='scroll g2 big';h='<div class="ubn"><div><b>اصنع هويتك الخاصة</b><span>ارفع صورتك أو شعارك وتظهر داخل المباراة على الكرات والطاولة والعصا</span></div><ol><li>اختر المنتج</li><li>ارفع صورتك</li><li>اضبطها والعب</li></ol></div>'+prodHTML(PRODS.u)}else if(tab=='x'){g.className='scroll g3';h=prodHTML(PRODS.x)}
 else{g.className='scroll g3';PACKS.forEach((p,i)=>{const bd=['','','الأكثر طلباً','','عرض مميز','أفضل قيمة'][i];h+=`<div class="card pack pk${i}" style="--tc:#ffc83a"><div class="art">${bd?`<span class="tag">${bd}</span>`:''}<i class="rays"></i>${packArt(i)}</div><div class="amt"><svg class="ic"><use href="#coin"></use></svg>${fmt(p.n)}</div><div class="act gem" data-pack="${i}"><svg class="ic"><use href="#gem"></use></svg>${fmt(p.g)}</div></div>`})}
 g.innerHTML=h;if(keep)g.scrollTop=top}
function poor(el){el.classList.remove('poor');void el.offsetWidth;el.classList.add('poor');toast('رصيدك لا يكفي')}
function cueStats(i){return CSTAT.map(q=>Math.min(98,48+cueTier(i)*12+((i*7+q[1]*5)%13)))}
function equipGame(){try{gf.contentWindow.postMessage({bp:'snd',v:ST.snd!==false},'*')}catch(e){}try{gf.contentWindow.postMessage({bp:'equip',t:ST.eq.t,c:ST.eq.c,b:ST.eq.b,own:ST.own,cu:cuState(),fx:fxState(),cs:cueStats(ST.own.c.includes(ST.eq.c)?ST.eq.c:0)},'*')}catch(e){}}
$('#grid').addEventListener('click',e=>{if(prodClick(e))return;const el=e.target.closest('.act');if(!el)return;
 if(el.dataset.buy){const[k,i]=el.dataset.buy.split(',');const idx=+i,p=priceOf(k,idx);const cur=p.c?'coins':'gems',v=p.c||p.g;if(ST[cur]<v)return poor(el);ST[cur]-=v;ST.own[k].push(idx);ST.eq[k]=idx;save();caps();equipGame();toast('تم الشراء');render(true)}
 else if(el.dataset.use){const[k,i]=el.dataset.use.split(',');ST.eq[k]=+i;save();equipGame();render(true)}
 else if(el.dataset.pack){const p=PACKS[+el.dataset.pack];if(ST.gems<p.g)return poor(el);ST.gems-=p.g;ST.coins+=p.n;save();caps();toast('تمت إضافة '+fmt(p.n)+' عملة');render(true)}});
$$('.tab').forEach(t=>t.onclick=()=>setTab(t.dataset.tab));
$$('.fc').forEach(c=>c.onclick=()=>{ftier=+c.dataset.t;$$('.fc').forEach(x=>x.classList.toggle('on',x===c));$('#grid').scrollTop=0;render()});
const CSTAT=[['القوة',0],['الدقة',3],['التحكم',7],['الدوران',11]];
function renderLocker(){const e=ST.eq.c,t=TIER[cueTier(e)];let h='';
 cueOrd().filter(i=>ST.own.c.includes(i)).forEach(i=>{const t=TIER[cueTier(i)];h+=`<div class="card cw${i==e?' eqd':''}" data-eq="${i}" style="--tc:${t.c}"><div class="art">${cueHTML(i)}</div><div class="nm">${A.cueLabels[i]}</div></div>`});
 $('#lkg').innerHTML=h;
 let p=`<span class="tg">${t.n}</span>`+cueHTML(e,'big')+`<div class="tn">${A.cueLabels[e]}</div>`;
 CSTAT.forEach((s,k)=>{const v=Math.min(98,48+cueTier(e)*12+((e*7+s[1]*5)%13));p+=`<div class="sb" style="top:${248+k*40}px"><b>${s[0]}</b><u><i style="width:${v}%"></i></u><span>${v}</span></div>`});
 p+='<div class="go" data-go="store" data-tab="c">المزيد من العصي</div>';
 const pr=$('#lkpre');pr.style.setProperty('--tc',t.c);pr.innerHTML=p}
$('#lkg').addEventListener('click',e=>{const c=e.target.closest('[data-eq]');if(!c)return;ST.eq.c=+c.dataset.eq;save();equipGame();renderLocker()});
function dayS(){const S=ST.stats=ST.stats||{p:0,w:0,dp:0,dw:0,day:''},D=new Date().toDateString();if(S.day!=D){S.day=D;S.dp=0;S.dw=0;S.cl=[]}S.cl=S.cl||[];return S}
function stat(d){const S=dayS();S.p++;S.dp++;if(d.w==0){S.w++;S.dw++}save()}
const MS=[['العب 3 مباريات','dp',3,300],['افز بمباراة','dw',1,400],['افز بـ 3 مباريات','dw',3,900]];
let pmx=null;
function pmList(k){return k=='c'?ST.own.c:ST.own.t}
function openPM(x){pmx=x;drawPM();$('#gm').classList.add('on')}
function drawPM(){const T=ST.tour,c=ST.eq.c,t=ST.eq.t;
 $('#gmb').innerHTML=`<div class="avtitle">${RN[T.round]}</div><div class="pmvs"><div class="pmp"><i style="background-image:url(${myAv()})"></i>أنت</div><b>VS</b><div class="pmp"><i style="background-image:url(${x2(pmx.oimg)})"></i>${pmx.opp}</div></div>
 <div class="pmr"><div class="pmn" data-pm="c,1">‹</div><div class="pmc" style="--tc:${TIER[cueTier(c)].c}"><div class="art">${cueHTML(c)}</div><div class="nm">${A.cueLabels[c]}</div></div><div class="pmn" data-pm="c,-1">›</div></div>
 <div class="pmr"><div class="pmn" data-pm="t,1">‹</div><div class="pmc" style="--tc:${TIER[tblTier(t)].c}"><div class="art tb"><img class="tblimg" src="${TBL[t]}" alt=""></div><div class="nm">${A.tableLabels[t]}</div></div><div class="pmn" data-pm="t,-1">›</div></div>
 <div class="pmgo" data-pmgo="1">ابدأ المباراة</div>`}
const x2=i=>i||AV.robot;
function openGM(k){const S=dayS();let h='';
 if(k=='set'){h=`<div class="avtitle">الإعدادات</div><div class="mr2"><span class="tx">الصوت</span><div class="sw${ST.snd!==false?' on':''}" data-sw="snd"></div></div><div class="mr2"><span class="tx">الاهتزاز</span><div class="sw${ST.vib!==false?' on':''}" data-sw="vib"></div></div>`}
 else if(k=='mail'){h=`<div class="avtitle">البريد</div><div class="mr2"><span class="tx">هدية الترحيب<div class="pg">500 عملة و 5 جواهر</div></span><div class="cl${ST.wel?' no':''}" data-wel="1">${ST.wel?'تم الاستلام':'استلام'}</div></div>`}
 else{h='<div class="avtitle">المهام اليومية</div>';MS.forEach((m,i)=>{const v=Math.min(S[m[1]],m[2]),done=S[m[1]]>=m[2],got=S.cl.includes(i);h+=`<div class="mr2"><span class="tx">${m[0]}<div class="pg">${v} / ${m[2]}</div></span><div class="cl${done&&!got?'':' no'}" data-ms="${i}"><svg class="ic"><use href="#coin"></use></svg>${got?'تم':m[3]}</div></div>`})}
 $('#gmb').innerHTML=h;$('#gm').classList.add('on')}
$('#gm').addEventListener('click',e=>{if(e.target===$('#gm'))return $('#gm').classList.remove('on');
 const pn=e.target.closest('[data-pm]');if(pn){const[k,d]=pn.dataset.pm.split(','),L=pmList(k),i=(L.indexOf(ST.eq[k])+ +d+L.length)%L.length;ST.eq[k]=L[i];save();equipGame();return drawPM()}
 if(e.target.closest('[data-pmgo]')){$('#gm').classList.remove('on');const x=pmx;pmx=null;return play('tour',x)}
 const sw=e.target.closest('[data-sw]');if(sw){const k=sw.dataset.sw;ST[k]=!(ST[k]!==false);save();if(k=='snd'){postG({bp:'snd',v:ST.snd!==false});if(ST.snd===false)shellStop()}return openGM('set')}
 if(e.target.closest('[data-wel]')&&!ST.wel){ST.wel=1;ST.coins+=500;ST.gems+=5;save();caps();setAv();toast('ربحت 500 عملة');return openGM('mail')}
 const ms=e.target.closest('[data-ms]');if(ms){const i=+ms.dataset.ms,S=dayS(),m=MS[i];if(S[m[1]]>=m[2]&&!S.cl.includes(i)){S.cl.push(i);ST.coins+=m[3];save();caps();setAv();toast('ربحت '+m[3]+' عملة');openGM('task')}}});
function setTab(k){tab=k;$('#v-store').classList.toggle('nof',k!='c'&&k!='t');ftier=-1;$$('.fc').forEach(c=>c.classList.toggle('on',c.dataset.t=='-1'));$$('.tab').forEach(t=>t.classList.toggle('on',t.dataset.tab==k));$('#grid').scrollTop=0;render()}
/* ---- الصورة الشخصية ---- */
const myAv=()=>(ST.av=='custom'&&ST.customAv)||AV[ST.av]||AV.skull;
const myName=()=>(ST.nm&&ST.nm.trim())||('لاعب '+String(ST.pid||'').slice(0,4)).trim();
function lvInfo(){const S=ST.stats||{p:0,w:0},xp=(S.p|0)*10+(S.w|0)*25,lv=Math.floor(Math.sqrt(xp/40))+1,a=(lv-1)*(lv-1)*40,b=lv*lv*40;return{xp,lv,pct:Math.round((xp-a)/(b-a)*100)}}
const RANKS=[[0,'برونزي'],[10,'فضي'],[30,'ذهبي'],[80,'بلاتيني'],[200,'ماسي'],[500,'أسطوري']];
function rankName(){const w=(ST.stats&&ST.stats.w)|0;let r=RANKS[0][1];for(const q of RANKS)if(w>=q[0])r=q[1];return r}
function setAv(){$('#myav').src=myAv();{const v=lvInfo(),S=dayS(),q=(id,t)=>{const e=document.getElementById(id);if(e)e.textContent=t};q('myname',myName());q('mylv',v.lv);q('myrank',rankName());q('mypts',fmt(v.xp)+' نقطة خبرة');const xb=$('#myxp');if(xb)xb.style.width=v.pct+'%';const mn=$('#mailn');if(mn)mn.style.display=ST.wel?'none':'';const tn=$('#taskn');if(tn)tn.style.display=MS.some((m,i)=>S[m[1]]>=m[2]&&!S.cl.includes(i))?'':'none'}const n=ST.titles|0;$('#tcount').style.display=n?'flex':'none';$('#tn').textContent=n;const tt=$('#myttl');if(tt){const on=ST.pk.ti&&ST.on.ti&&ST.ttl.t;tt.textContent=on?ST.ttl.t:'';tt.style.color=TICOL[ST.ttl.c|0];tt.style.display=on?'inline':'none'}homeFrame()}
/* ---- نافذة الملف الشخصي (لما تضغط على صورتك) ---- */
const PF_AVS=['skull','wizard','robot','cat','monster'];let pfOutT=0;
const pfE=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PF_IC={
 cam:'<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>',
 win:'<svg viewBox="0 0 24 24"><path d="M7 4h10v5a5 5 0 01-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v4M8 21h8"/></svg>',
 play:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.6"/></svg>',
 cup:'<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/></svg>',
 copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg>',
 out:'<svg viewBox="0 0 24 24"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/></svg>',
 shield:'<svg viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
 pen:'<svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg>'};
function pfAvGrid(){let h='';PF_AVS.forEach(id=>h+=`<button type="button" class="avt${ST.av==id?' on':''}" data-av="${id}"><img src="${AV[id]}" alt=""><i class="pfck">✓</i></button>`);
 if(ST.customAv)h+=`<button type="button" class="avt${ST.av=='custom'?' on':''}" data-av="custom"><img src="${ST.customAv}" alt=""><i class="pfck">✓</i><span class="pfmine">صورتك</span></button>`;
 return h+`<button type="button" class="avt up" data-av="up">${PF_IC.cam}<span>رفع صورة</span></button>`}
function openAv(){
 const S=ST.stats||{p:0,w:0},v=lvInfo(),acc=(window.BPN&&BPN.account)?BPN.account():null,fi=FRIDX();
 const p=S.p|0,w=S.w|0,wr=p?Math.round(w/p*100):0,nextXp=v.lv*v.lv*40,left=Math.max(0,nextXp-v.xp);
 const ttlOn=ST.pk.ti&&ST.on.ti&&ST.ttl.t;
 $('#avm').innerHTML=`<div class="avbox pf2" role="dialog" aria-label="ملفك الشخصي">
 <button type="button" class="pfx" data-pf="x" aria-label="إغلاق">✕</button>
 <aside class="pf-side">
  <div class="pf-cover"><i></i><i></i></div>
  <div class="pf-av"><img id="pfimg" src="${myAv()}" alt="">${fi?`<i class="pf-frm" style="background-image:url(${FRS[fi-1]})"></i>`:''}
   <span class="pf-lv"><b>${v.lv}</b></span>
   <button type="button" class="pf-cam" data-av="up" aria-label="رفع صورة">${PF_IC.cam}</button></div>
  <div class="pf-name"><div class="pf-in">${PF_IC.pen}<input id="pfname" maxlength="20" autocomplete="off" value="${pfE(myName())}" placeholder="اسمك في اللعبة"></div><button type="button" data-pf="name">حفظ</button></div>
  <div class="pf-tags"><span class="pf-rank">${pfE(rankName())}</span>${ttlOn?`<span class="pf-ttl" style="color:${TICOL[ST.ttl.c|0]}">${pfE(ST.ttl.t)}</span>`:''}${vipOn()?'<span class="pf-vip">VIP</span>':''}</div>
  <div class="pf-xp"><div class="pf-xpt"><b>المستوى ${v.lv}</b><span>${fmt(v.xp)} / ${fmt(nextXp)}</span></div><u><i style="width:${Math.max(3,v.pct)}%"></i></u><small>باقي ${fmt(left)} نقطة للمستوى ${v.lv+1}</small></div>
  ${acc?`<div class="pf-acc"><div class="pf-acr">${PF_IC.shield}<div><b>حسابك محفوظ</b><span dir="ltr">${pfE(acc.email||'')}</span></div></div>
   <div class="pf-code"><span>كود اللاعب</span><b dir="ltr">${pfE(acc.pid||'—')}</b><button type="button" data-pf="copy" aria-label="نسخ الكود">${PF_IC.copy}</button></div>
   <button type="button" class="pf-out" data-pf="out">${PF_IC.out}<span>تسجيل الخروج</span></button></div>`
  :`<div class="pf-acc guest"><div class="pf-acr">${PF_IC.shield}<div><b>إنت بتلعب كضيف</b><span>تقدّمك محفوظ على الجهاز ده بس</span></div></div>
   <button type="button" class="pf-login" data-pf="in">تسجيل الدخول / حساب جديد</button></div>`}
 </aside>
 <section class="pf-main">
  <div class="pf-h">ملفك الشخصي</div>
  <div class="pf-stats">
   <div class="pf-st"><i class="g">${PF_IC.win}</i><b>${fmt(w)}</b><span>فوز</span></div>
   <div class="pf-st"><i class="b">${PF_IC.play}</i><b>${fmt(p)}</b><span>مباراة</span></div>
   <div class="pf-st"><div class="pf-ring" style="--v:${wr}"><b>${wr}%</b></div><span>نسبة الفوز</span></div>
   <div class="pf-st"><i class="y">${PF_IC.cup}</i><b>${fmt(ST.titles|0)}</b><span>بطولة</span></div>
  </div>
  <div class="pf-sec"><b>صورتك الشخصية</b><small>اضغط على أي صورة عشان تفعّلها فوراً</small></div>
  <div class="avg pf-avg" id="avg">${pfAvGrid()}</div>
 </section></div>`;
 $('#avm').classList.add('on')}
function pfPick(id){ST.av=id;save();setAv();const im=$('#pfimg');if(im)im.src=myAv();$$('#avg .avt[data-av]').forEach(b=>b.classList.toggle('on',b.dataset.av==id));toast('تم تغيير صورتك')}
function saveName(){const i=$('#pfname');if(!i)return;const n=String(i.value||'').replace(/[<>"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,20);if(n.length<2)return toast('الاسم لازم يكون حرفين على الأقل');ST.nm=n;save();setAv();try{window.BPN&&BPN.rename&&BPN.rename(n)}catch(_){}toast('تم تغيير اسمك إلى '+n);i.blur()}
function pfClose(){$('#avm').classList.remove('on');clearTimeout(pfOutT)}
$('#avm').addEventListener('click',e=>{const M=$('#avm');if(e.target===M)return pfClose();
 const p=e.target.closest('[data-pf]');
 if(p){const k=p.dataset.pf;
  if(k=='x')return pfClose();
  if(k=='name')return saveName();
  if(k=='copy'){const a=window.BPN&&BPN.account&&BPN.account(),c=a&&a.pid;if(!c)return;try{navigator.clipboard.writeText(c)}catch(_){}p.classList.add('ok');setTimeout(()=>p.classList.remove('ok'),1200);return toast('تم نسخ كودك')}
  if(k=='out'){/* تأكيد داخل النافذة بدل confirm */if(!p.classList.contains('sure')){p.classList.add('sure');p.querySelector('span').textContent='اضغط تاني للتأكيد';clearTimeout(pfOutT);pfOutT=setTimeout(()=>{p.classList.remove('sure');const s=p.querySelector('span');if(s)s.textContent='تسجيل الخروج'},3000);return}
   p.classList.add('busy');return window.BPN&&BPN.logout()}
  if(k=='in'){if(!window.BPN||!BPN.login)return toast('الأونلاين لسه بيحمّل · جرب بعد ثواني');pfClose();return BPN.login()}
  return}
 const t=e.target.closest('[data-av]');if(!t)return;const id=t.dataset.av;if(id=='up')return $('#avf').click();pfPick(id)});
{const mn=$('#myname');if(mn){mn.style.cursor='pointer';mn.addEventListener('click',openAv)}}
$('#avm').addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='pfname')saveName()});
$('#avf').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),m=Math.min(im.width,im.height);x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,256,256);ST.customAv=c.toDataURL('image/jpeg',.86);ST.av='custom';save();setAv();openAv()};im.src=r.result};r.readAsDataURL(f);e.target.value=''});
/* ---- البطولة ---- */
const NAMES=['لاعب محترف','الساحر','روبو','القط الأنيق','الوحش الأزرق','صقر','نمر','عنتر'],GEN=['#2aa6d6','#d6552a','#7a4bff'];
const plImg=i=>i==0?myAv():i==1?AV.wizard:i==2?AV.robot:i==3?AV.cat:i==4?AV.monster:null;
const CYS=[[100,212,324,436],[156,380],[268]],CXS=[560,300,80],RN=['ربع النهائي','نصف النهائي','النهائي'];
function newTour(){const o=[1,2,3,4,5,6,7].sort(()=>Math.random()-.5);ST.tour={round:0,part:[[0,...o],[],[]],res:[[null,null,null,null],[null,null],[null]],rate:[1,...o.map(()=>.6+Math.random()*.8)].slice(0,8),done:false,champ:-1,out:-1};ST.tour.rate=[1,0,0,0,0,0,0,0].map((v,i)=>i?.6+Math.random()*.8:1);save()}
function simRound(r,from){const T=ST.tour,p=T.part[r];for(let k=from;k<p.length/2;k++){const a=p[2*k],b=p[2*k+1],pa=T.rate[a]/(T.rate[a]+T.rate[b]);T.res[r][k]=Math.random()<pa?a:b}}
function onResult(d){if(curMode!='tour'||!ST.tour||ST.tour.done){matchReward(d);return}const T=ST.tour,r=T.round,p=T.part[r],won=d.w==0;T.res[r][0]=won?0:p[1];simRound(r,1);let msg='';
 if(won){if(r==2){T.done=true;T.champ=0;ST.coins+=5000;ST.gems+=50;ST.titles=(ST.titles|0)+1;msg='أنت بطل الشتاء'}else{T.part[r+1]=T.res[r].slice();ST.coins+=r?600:300;msg='ربحت '+(r?600:300)+' عملة';T.round++}}
 else{T.out=r;T.done=true;for(let rr=r+1;rr<3;rr++){T.part[rr]=T.res[rr-1].slice();simRound(rr,0)}T.champ=T.res[2][0]}
 save();caps();setAv();T.msg=msg}
function pr(i,cls){if(i==null)return'<div class="pr t"><i style="background:#2a1a22"></i>—</div>';const im=plImg(i);return`<div class="pr ${cls}"><i style="${im?`background-image:url(${im})`:`background:${GEN[i-5]}`}">${im?'':NAMES[i][0]}</i>${NAMES[i]}</div>`}
function renderTour(){NAMES[0]=myName();if(!ST.tour||!ST.tour.part)newTour();const T=ST.tour;
 let h='<svg width="790" height="506" style="position:absolute;inset:0"><g fill="none" stroke="rgba(242,176,30,.4)" stroke-width="2.5" stroke-linecap="round">';
 for(let r=0;r<2;r++)for(let k=0;k<CYS[r+1].length;k++){const y1=CYS[r][2*k],y2=CYS[r][2*k+1],cy=CYS[r+1][k],x=CXS[r]-30,xe=CXS[r+1]+190;h+=`<path d="M${CXS[r]} ${y1}H${x}V${y2}H${CXS[r]}M${x} ${cy}H${xe}"/>`}
 h+='</g></svg>';
 for(let r=0;r<3;r++){h+=`<div class="rl" style="left:${CXS[r]}px">${RN[r]}</div>`;
  for(let k=0;k<CYS[r].length;k++){const p=T.part[r],a=p[2*k],b=p[2*k+1],w=T.res[r][k],me=(a===0||b===0)&&w==null&&!T.done;
   h+=`<div class="mt${me?' me':''}" style="left:${CXS[r]}px;top:${CYS[r][k]-32}px">${pr(a,w==null?'':a===w?'w':'l')}${pr(b,w==null?'':b===w?'w':'l')}</div>`}}
 h+=`<div class="ftr trimg" style="top:${268-40}px"></div>`;
 $('#brk').innerHTML=h;
 const win=T.done&&T.champ===0;$('#htitle').textContent=!T.done?'بطولة الشتاء':win?'أنت البطل':'انتهت رحلتك';
 $('#hbtn').textContent=T.done?'بطولة جديدة':'ابدأ: '+RN[T.round];
 let c='';for(let i=0;i<5;i++)c+=`<i class="trimg ${i<(ST.titles|0)?'on':''}"></i>`;$('#cab').innerHTML=c;
 if(T.msg){toast(T.msg);T.msg=''}}
$('#hbtn').addEventListener('click',()=>{const T=ST.tour;if(!T||T.done){newTour();return renderTour()}
 play('tour',{opp:NAMES[T.part[T.round][1]]+' (كمبيوتر)',oimg:plImg(T.part[T.round][1]),diff:[1,2,3][T.round],label:RN[T.round]})});
/* ===== v22: منتجات جديدة، تخصيص، أونلاين، غرف ===== */
const B=()=>{try{return gf.contentWindow.BPC}catch(e){return null}};
const IMC={};let PV={};
function imgOf(src){let m=IMC[src];if(!m){m=IMC[src]=new Image();m.onload=()=>{PV={};if(view=='store')render(true);ceDraw&&ceDraw()};m.src=src}return m.complete&&m.naturalWidth?m:null}
const DEMO=(()=>{const k=document.createElement('canvas');k.width=k.height=360;const x=k.getContext('2d');const g=x.createLinearGradient(0,0,360,360);g.addColorStop(0,'#7a1530');g.addColorStop(1,'#2a0610');x.fillStyle=g;x.fillRect(0,0,360,360);
 x.strokeStyle='#ffc83a';x.lineWidth=12;x.strokeRect(14,14,332,332);x.fillStyle='#ffd24a';x.beginPath();x.moveTo(70,230);x.lineTo(60,120);x.lineTo(125,170);x.lineTo(180,90);x.lineTo(235,170);x.lineTo(300,120);x.lineTo(290,230);x.closePath();x.fill();x.fillStyle='#ffe9a8';x.fillRect(70,245,220,28);x.fillStyle='#fff';x.font='900 44px Cairo,Arial';x.textAlign='center';x.fillText('LOGO',180,320);return k.toDataURL('image/png')})();
const PRODS={
 u:[{id:'cb',k:'ball',n:'كرات بصورتك',s:'ارفع صورتك وتُدمج على كل الكرات',t:3,p:{g:80}},{id:'ct',k:'table',n:'طاولة بصورتك',s:'شعارك أو صورتك على جوخ الطاولة',t:3,p:{g:80}},{id:'cq',k:'cue',n:'عصا بصورتك',s:'صورتك على مقبض العصا',t:3,p:{g:70}},{id:'cg',k:'bg',n:'ملعب بصورتك',s:'صورتك خلف الطاولة داخل المباراة',t:3,p:{g:70}},{id:'ch2',k:'hb',n:'خلفية الرئيسية بصورتك',s:'صورتك خلفية للقائمة الرئيسية',t:3,p:{g:50}}],
 x:[{id:'tr',n:'شهاب الكرة البيضاء',s:'ذيل مضيء خلف الكرة · 5 ألوان',t:2,p:{c:3500},col:'trc'},{id:'ts',n:'مطر النجوم',s:'نجوم متلألئة تتساقط خلف الكرة · 5 ألوان',t:2,p:{c:3000},col:'trc'},{id:'tb',n:'فقاعات سحرية',s:'فقاعات لامعة تطفو خلف الكرة · 5 ألوان',t:2,p:{c:2500},col:'trc'},{id:'tw',n:'موجات الطاقة',s:'حلقات طاقة تنتشر خلف الكرة · 5 ألوان',t:2,p:{c:2800},col:'trc'},{id:'tf',n:'لهب التنين',s:'ألسنة لهب متطايرة خلف الكرة · 5 ألوان',t:3,p:{g:40},col:'trc'},{id:'tl',n:'صاعقة البرق',s:'شرارات برق كهربائية · 5 ألوان',t:3,p:{g:45},col:'trc'},{id:'tq',n:'قوس قزح',s:'شريط ألوان متدرّج يتبع الكرة',t:3,p:{g:50}}],
 i:[{id:'f1',n:'إطار طاغية الهاوية',s:'إطار متحرك بقرون وسلاسل وجواهر قرمزية',t:3,p:{g:60}},{id:'f2',n:'إطار الوصيّ الدموي',s:'إطار متحرك بسيوف وتاج ملكي',t:3,p:{g:60}},{id:'f3',n:'إطار سيّد التنانين',s:'إطار متحرك بتنينين وتاج ذهبي',t:3,p:{g:70}},{id:'f4',n:'إطار طاغية الجليد',s:'نسخة زرقاء متجمدة من إطار الهاوية',t:2,p:{g:45}},{id:'f5',n:'إطار الوصيّ الزمرّدي',s:'نسخة خضراء من إطار الوصيّ',t:2,p:{g:45}}]};
const PALL=[...PRODS.u,...PRODS.x,...PRODS.i],PBY={};PALL.forEach(p=>PBY[p.id]=p);
const TICOL=['#ffd24a','#4fd8f0','#ff6a8a','#7cff9a','#ffffff'],TRCOL=['#ffc83a','#5fe6ff','#ff4fa3','#4dffa0','#ff5a3c'],CHCOL=['#4fc3ff','#ffd24a','#ff6fa8','#5dffb0','#b98cff'];
function cropT(c){const k=document.createElement('canvas');k.width=536;k.height=300;const x=k.getContext('2d');x.beginPath();x.roundRect(0,0,536,300,24);x.clip();x.drawImage(c,32,35,536,300,0,0,536,300);return k}
const toURL=c=>c.toDataURL('image/webp',.9);
function pvBuild(id){const b=B();if(!b)return'';let c;
 try{
 if(id=='cb'){const o=ST.cust.ball,im=imgOf(o?o.src:DEMO);if(!im)return'';c=b.prevBall(Object.assign({mode:'decal'},o||{},{im}))}
 else if(id=='ct'){const o=ST.cust.table,im=imgOf(o?o.src:DEMO);if(!im)return'';c=cropT(b.prevTable(Object.assign({mode:'logo',size:60,op:90},o||{},{im}),ST.eq.t))}
 else if(id=='cq'){const o=ST.cust.cue,im=imgOf(o?o.src:DEMO);if(!im)return'';const q=b.prevCue(Object.assign({cmode:'tile'},o||{},{im}));c=document.createElement('canvas');c.width=536;c.height=300;const x=c.getContext('2d');x.save();x.translate(268,150);x.rotate(-.3);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;x.shadowOffsetY=10;x.drawImage(q,-270,-16,540,32);x.restore()}
 else if(id=='cg'||id=='ch2'){const o=ST.cust[id=='cg'?'bg':'hb'],im=imgOf(o?o.src:DEMO);if(!im)return'';if(o){c=bgCv(Object.assign({op:60},o),im,536,300)}else{c=document.createElement('canvas');c.width=536;c.height=300;const x=c.getContext('2d'),g=x.createRadialGradient(268,150,20,268,150,330);g.addColorStop(0,'#5a1a30');g.addColorStop(1,'#14060c');x.fillStyle=g;x.fillRect(0,0,536,300);
 const fw=id=='cg'?300:220,fh=id=='cg'?170:150;x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=18;x.shadowOffsetY=8;x.beginPath();x.roundRect(268-fw/2,150-fh/2,fw,fh,18);x.fillStyle='#1d0a12';x.fill();x.restore();x.save();x.beginPath();x.roundRect(268-fw/2,150-fh/2,fw,fh,18);x.clip();x.drawImage(im,268-fh*.5*1.0,150-fh/2,fh,fh);x.restore();x.lineWidth=3;x.strokeStyle='#ffd24a';x.beginPath();x.roundRect(268-fw/2,150-fh/2,fw,fh,18);x.stroke();
 if(id=='ch2'){x.fillStyle='rgba(255,210,74,.85)';x.beginPath();x.roundRect(268-60,150+fh/2-26,120,14,7);x.fill()}else{x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.roundRect(268-fw/2+16,150+fh/2-30,fw-32,16,8);x.fill()}}}else if(/^t[rsbwflq]$/.test(id)){c=b.trailPV?b.trailPV(id,ST.fxs.trc):trailPV(id);}else if(false){c=document.createElement('canvas');c.width=536;c.height=300;const x=c.getContext('2d'),col=TRCOL[ST.fxs.trc|0];x.fillStyle=col;x.strokeStyle=col;x.lineWidth=3;for(let i=0;i<14;i++){const px=60+i*30,py=150+Math.sin(i*.7)*50,r=(14-i)*.9+2;x.globalAlpha=1-i/16;x.beginPath();if(id=='ts'){for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,q=j%2?r*.5:r;x.lineTo(px+Math.cos(a)*q*1.4,py+Math.sin(a)*q*1.4)}x.closePath();x.fill()}else if(id=='tb'){const gg=x.createRadialGradient(px-r*.3,py-r*.3,0,px,py,r*1.3);gg.addColorStop(0,'rgba(255,255,255,.9)');gg.addColorStop(.4,col+'66');gg.addColorStop(1,col+'22');x.fillStyle=gg;x.arc(px,py,r*1.3,0,7);x.fill();x.lineWidth=2;x.stroke();x.fillStyle=col;x.lineWidth=3}else{x.lineWidth=2.5;x.arc(px,py,r*1.3,0,7);x.stroke();x.beginPath();x.lineWidth=1.5;x.arc(px,py,r*2.3,0,7);x.stroke();x.lineWidth=3}}x.globalAlpha=1;x.fillStyle='#fff';x.beginPath();x.arc(480,150+Math.sin(9.1)*50,22,0,7);x.fill()}else if(id=='pf')c=b.iconPF();else if(id=='tr')c=b.iconTR(ST.fxs.trc);else if(id=='ch')c=b.iconCH(ST.fxs.chc);
 else if(id=='ti')c=b.iconTI(ST.ttl.t,ST.ttl.c);
 else if(/^f\d$/.test(id)){c=document.createElement('canvas');c.width=536;c.height=300;const x=c.getContext('2d'),av=imgOf(myAv()),fi=imgOf(FRS[+id[1]-1]);if(!fi)return'';if(av){x.save();x.beginPath();x.arc(268,150,72,0,7);x.clip();x.drawImage(av,196,78,144,144);x.restore()}x.drawImage(fi,0,0,256,256,118,0,300,300)}
 }catch(e){console.error(e);return''}
 return toURL(c)}
const TRS=[['#fff8d6','#ffc83a','#e07a00'],['#f0ffff','#5fe6ff','#2a7bff'],['#ffe6f3','#ff4fa3','#a01fd6'],['#f0fff4','#4dffa0','#0aa86a'],['#fff0e8','#ff5a3c','#b0102a']];
function trailPV(id){const c=document.createElement('canvas');c.width=536;c.height=300;const x=c.getContext('2d'),P=TRS[ST.fxs.trc|0],yy=t=>150+Math.sin(t/70)*34;
 let g=x.createRadialGradient(268,150,10,268,150,330);g.addColorStop(0,'#3a1426');g.addColorStop(1,'#0e0508');x.fillStyle=g;x.fillRect(0,0,536,300);
 x.strokeStyle='rgba(255,255,255,.05)';for(let i=0;i<9;i++){x.beginPath();x.moveTo(0,i*40);x.lineTo(536,i*40);x.stroke()}
 x.globalCompositeOperation='lighter';
 for(let i=0;i<30;i++){const t=i/30,px=60+t*370,py=yy(px),q=1-t;x.globalAlpha=Math.max(.05,1-q*0+t-1+.0)*0+t*.9;
  if(id=='ts'){x.fillStyle=P[1];x.beginPath();const r=4+t*16;for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,k=j%2?r*.45:r;x.lineTo(px+Math.cos(a)*k,py-8+Math.sin(a)*k+Math.sin(i*2)*14)}x.closePath();x.fill()}
  else if(id=='tb'){const r=5+t*16,yb=py+Math.sin(i*1.7)*16,gg=x.createRadialGradient(px-r*.3,yb-r*.3,0,px,yb,r);gg.addColorStop(0,'rgba(255,255,255,.95)');gg.addColorStop(.5,P[1]+'88');gg.addColorStop(1,P[1]+'22');x.fillStyle=gg;x.beginPath();x.arc(px,yb,r,0,7);x.fill();x.strokeStyle=P[0];x.lineWidth=1.5;x.stroke()}
  else if(id=='tw'){x.strokeStyle=P[1];x.lineWidth=1+t*3;x.beginPath();x.arc(px,py,6+t*24,0,7);x.stroke();x.strokeStyle=P[0];x.lineWidth=1;x.beginPath();x.arc(px,py,12+t*40,0,7);x.stroke()}
  else if(id=='tf'||id=='tr'){const r=6+t*20,gg=x.createRadialGradient(px,py-t*12,0,px,py-t*12,r*1.6);gg.addColorStop(0,'#fff3b0');gg.addColorStop(.35,P[1]);gg.addColorStop(.7,P[2]);gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.beginPath();x.arc(px,py-t*12+Math.sin(i*3)*8,r*1.6,0,7);x.fill()}
  else if(id=='tq'){const hh=(i*12)%360;x.fillStyle='hsl('+hh+',100%,60%)';x.beginPath();x.arc(px,py,4+t*14,0,7);x.fill()}}
 if(id=='tl'){x.globalAlpha=1;for(let k=0;k<3;k++){x.strokeStyle=k?P[0]:P[1];x.lineWidth=k?2:6;x.shadowColor=P[1];x.shadowBlur=18;x.beginPath();let px=70;x.moveTo(px,150);while(px<430){px+=18+Math.random()*10;x.lineTo(px,yy(px)+(Math.random()-.5)*50)}x.stroke()}x.shadowBlur=0}
 x.globalAlpha=1;x.globalCompositeOperation='source-over';const bx=450,by=yy(450),bg=x.createRadialGradient(bx-8,by-9,2,bx,by,26);bg.addColorStop(0,'#fff');bg.addColorStop(1,'#bfc0b8');x.fillStyle=bg;x.beginPath();x.arc(bx,by,25,0,7);x.fill();x.fillStyle='#d6261f';x.beginPath();x.arc(bx+8,by-2,4,0,7);x.fill();return c}
function pvGet(id){if(PV[id]===undefined){const u=pvBuild(id);if(!u)return'';PV[id]=u}return PV[id]}
function pbtns(p){const own=ST.pk[p.id],on=ST.on[p.id];
 if(!own){return p.p.c?`<div class="act buy" data-pbuy="${p.id}"><svg class="ic"><use href="#coin"></use></svg>${fmt(p.p.c)}</div>`:`<div class="act gem" data-pbuy="${p.id}"><svg class="ic"><use href="#gem"></use></svg>${fmt(p.p.g)}</div>`}
 let h='';if(p.col){const cs=p.col=='trc'?TRCOL:CHCOL;h+='<div class="dots">'+cs.map((c,i)=>`<i data-pcol="${p.col},${i}" class="${ST.fxs[p.col]==i?'on':''}" style="background:${c}"></i>`).join('')+'</div>'}
 const needs=p.k&&!(p.k=='title'?ST.ttl.t:ST.cust[p.k]);
 h+='<div class="brow">';if(p.k)h+=`<div class="act use ed" data-pedit="${p.k}">${needs?'إضافة':'تعديل'}</div>`;
 h+=needs?'':(on?`<div class="act eq" data-ptog="${p.id}"><svg class="ic"><use href="#ok"></use></svg>مُفعّل</div>`:`<div class="act use" data-ptog="${p.id}">تفعيل</div>`);
 return h+'</div>'}
function prodHTML(list){return list.map(p=>{const t=TIER[p.t],on=ST.pk[p.id]&&ST.on[p.id];const u=pvGet(p.id);return`<div class="card pd${on?' eqd':''}" style="--tc:${t.c}"><div class="art tb"><span class="tag">${t.n}</span>${u?`<img class="blimg" src="${u}" alt="">`:''}</div><div class="nm">${p.n}</div><div class="sub">${p.s}</div>${pbtns(p)}</div>`}).join('')}
function fxState(){const o=(k)=>ST.on[k]&&ST.pk[k]?1:0;return{pf:o('pf'),tr:o('tr'),trc:ST.fxs.trc|0,ch:o('ch'),chc:ST.fxs.chc|0,fr:FRIDX(),ti:null,ts:o('ts'),tb:o('tb'),tw:o('tw'),tf:o('tf'),tl:o('tl'),tq:o('tq')}}
function cuState(){const f=(id,k)=>ST.pk[id]&&ST.on[id]&&ST.cust[k]?Object.assign({},ST.cust[k],{on:1}):null;return{ball:f('cb','ball'),table:f('ct','table'),cue:f('cq','cue'),bg:f('cg','bg')}}
/* ---- محرر التخصيص ---- */
let CE=null,ceT=0;
function ceDraw(){if(!CE||!$('#ce').classList.contains('on'))return;clearTimeout(ceT);ceT=setTimeout(()=>{const b=B();if(!b)return;const o=CE.o,im=imgOf(o.src||DEMO);const pv=$('#cepv');if(!im){return}let c;
 if(CE.k=='ball')c=b.prevBall(Object.assign({},o,{im}));else if(CE.k=='table')c=cropT(b.prevTable(Object.assign({},o,{im}),ST.eq.t));
 else if(CE.k=='cue'){const q=b.prevCue(Object.assign({},o,{im}));c=document.createElement('canvas');c.width=640;c.height=300;const x=c.getContext('2d');x.save();x.translate(320,150);x.rotate(-.12);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14;x.shadowOffsetY=10;x.drawImage(q,-300,-18,600,36);x.restore()}
 else if(CE.k=='bg'||CE.k=='hb')c=bgCv(o,im,536,300);else{c=b.iconTI(o.t,o.c)}
 pv.src=c.toDataURL('image/png')},40)}
const chip=(a,v,t,on)=>`<div class="cc${on?' on':''}" data-ce="${a},${v}">${t}</div>`;
function ceCtl(){const o=CE.o,k=CE.k;let h='';
 if(k!='title')h+=`<div class="cl">الصورة</div><div class="cc up" data-ceup="1">${o.src?'تغيير الصورة':'رفع صورة'}</div>`;
 if(k=='ball'){h+=`<div class="cl">طريقة الدمج</div><div class="cr">${chip('mode','decal','ملصق دائري',o.mode!='wrap')}${chip('mode','wrap','تغليف كامل',o.mode=='wrap')}</div><div class="cr">${chip('wb',1,'إزالة الخلفية البيضاء',o.wb)}</div>`}
 if(k=='table'){h+=`<div class="cl">طريقة الدمج</div><div class="cr">${chip('mode','logo','شعار في المنتصف',o.mode!='full')}${chip('mode','full','تغطية الجوخ',o.mode=='full')}</div>
  ${o.mode!='full'?`<div class="cl">الحجم</div><input type="range" min="20" max="100" value="${o.size}" data-rg="size">`:''}<div class="cl">الشفافية</div><input type="range" min="30" max="100" value="${o.op}" data-rg="op">
  ${o.mode!='full'?`<div class="cr">${chip('feather',1,'حواف ناعمة',o.feather)}${chip('wb',1,'إزالة الخلفية البيضاء',o.wb)}</div>`:''}`}
 if(k=='cue'){h+=`<div class="cl">المقبض</div><div class="cr">${chip('cmode','tile','تكرار متناظر',o.cmode!='stretch')}${chip('cmode','stretch','تمديد',o.cmode=='stretch')}</div>`}
 if(k=='bg'||k=='hb')h+=`<div class="cl">السطوع</div><input type="range" min="30" max="100" value="${o.op==null?60:o.op}" data-rg="op">`;
  if(k=='title'){h+=`<div class="cl">اللقب</div><input class="ti" maxlength="16" data-ti="1" placeholder="مثال: ملك البلياردو" value="${(o.t||'').replace(/"/g,'')}"><div class="cl">اللون</div><div class="dots big">${TICOL.map((c,i)=>`<i data-ce="c,${i}" class="${(o.c|0)==i?'on':''}" style="background:${c}"></i>`).join('')}</div>`}
 if(k!='title'){h+=`<div class="cl">تكبير الصورة</div><input type="range" min="100" max="300" value="${o.zm||100}" data-rg="zm"><div class="cl">تحريك أفقي</div><input type="range" min="-100" max="100" value="${o.px||0}" data-rg="px"><div class="cl">تحريك رأسي</div><input type="range" min="-100" max="100" value="${o.py||0}" data-rg="py">`}$('#cectl').innerHTML=h}
function openCE(k){const cur=k=='title'?ST.ttl:ST.cust[k];const d={ball:{mode:'decal'},table:{mode:'logo',size:60,op:90},cue:{cmode:'tile'},bg:{op:60},hb:{op:60},title:{t:'',c:0}}[k];CE={k,o:Object.assign({},d,cur||{})};
 $('#cet').textContent={ball:'كرات بصورتك',table:'طاولة بصورتك',cue:'عصا بصورتك',bg:'ملعب بصورتك',hb:'خلفية الرئيسية',title:'لقبك المخصص'}[k];$('#cepv').removeAttribute('src');ceCtl();$('#ce').classList.add('on');ceDraw();
 if(k!='title'&&!CE.o.src)setTimeout(()=>$('#cef').click(),120)}
function closeCE(){$('#ce').classList.remove('on');CE=null}
function fitImg(file,max,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);let u=c.toDataURL('image/webp',.88);if(u.indexOf('image/webp')<0)u=c.toDataURL('image/png');cb(u)};im.onerror=()=>toast('تعذّر قراءة الصورة');im.src=r.result};r.readAsDataURL(file)}
$('#cef').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f||!CE)return;fitImg(f,CE.k!='title'?1280:640,u=>{CE.o.src=u;ceCtl();ceDraw()})});
$('#ce').addEventListener('input',e=>{if(!CE)return;const r=e.target.dataset.rg;if(r){CE.o[r]=+e.target.value;ceDraw()}if(e.target.dataset.ti){CE.o.t=e.target.value.slice(0,16);ceDraw()}});
$('#ce').addEventListener('click',e=>{if(e.target===$('#ce'))return closeCE();if(!CE)return;
 if(e.target.closest('[data-ceup]'))return $('#cef').click();
 const c=e.target.closest('[data-ce]');if(c){const[a,v]=c.dataset.ce.split(',');if(a=='wb'||a=='feather')CE.o[a]=CE.o[a]?0:1;else CE.o[a]=(a=='mode'||a=='cmode')?v:+v;ceCtl();return ceDraw()}
 if(e.target.closest('[data-cesave]')){const k=CE.k,o=CE.o;if(k=='title'){if(!o.t.trim())return toast('اكتب اللقب أولاً');o.t=o.t.trim();ST.ttl={t:o.t,c:o.c|0};ST.on.ti=1}else{if(!o.src)return toast('ارفع صورة أولاً');ST.cust[k]=o;ST.on[{ball:'cb',table:'ct',cue:'cq',bg:'cg',hb:'ch2'}[k]]=1}
  try{save()}catch(_){}PV={};closeCE();equipGame();setAv();render(true);return toast('تم الحفظ')}
 if(e.target.closest('[data-cedel]')){const k=CE.k;if(k=='title'){ST.ttl={t:'',c:0};ST.on.ti=0}else{delete ST.cust[k];ST.on[{ball:'cb',table:'ct',cue:'cq',bg:'cg',hb:'ch2'}[k]]=0}save();PV={};closeCE();equipGame();setAv();render(true)}
 if(e.target.closest('[data-cecancel]'))closeCE()});
function cropS(im,ar,o){let sw=im.naturalWidth,sh=im.naturalHeight,sx=0,sy=0;if(sw/sh>ar){const n=sh*ar;sx=(sw-n)/2;sw=n}else{const n=sw/ar;sy=(sh-n)/2;sh=n}const z=(o.zm||100)/100,ow=sw,oh=sh;sw=ow/z;sh=oh/z;sx+=(ow-sw)/2*(1+(o.px||0)/100);sy+=(oh-sh)/2*(1+(o.py||0)/100);return[sx,sy,sw,sh]}
function bgCv(o,im,w,h){const k=document.createElement('canvas');k.width=w;k.height=h;const x=k.getContext('2d'),r=cropS(im,w/h,o);x.drawImage(im,r[0],r[1],r[2],r[3],0,0,w,h);x.fillStyle='rgba(0,0,0,'+((100-(o.op==null?60:o.op))/100)+')';x.fillRect(0,0,w,h);return k}
function applyHB(){const o=ST.cust.hb,els=document.querySelectorAll('#hub .bgi,#back');if(ST.pk.ch2&&ST.on.ch2&&o&&o.src){const im=imgOf(o.src);if(!im){setTimeout(applyHB,300);return}const u=bgCv(o,im,1280,720).toDataURL('image/jpeg',.85);els.forEach(e=>e.style.background='url('+u+') center/cover')}else els.forEach(e=>e.style.background='')}
function homeFrame(){applyHB();const im=$('#myfr');if(!im)return;const n=FRIDX();if(n){im.style.cssText='display:block;position:absolute;left:-33px;top:-33px;width:150px;height:150px;z-index:3;pointer-events:none;background:url('+FRS[n-1]+') 0 0/500% 100%;animation:frs 1.1s steps(5) infinite'}else im.style.display='none'}
/* ---- شراء وتفعيل ---- */
function prodClick(e){const el=e.target.closest('[data-pbuy],[data-pedit],[data-ptog],[data-pcol]');if(!el)return false;
 if(el.dataset.pbuy){const p=PBY[el.dataset.pbuy],cur=p.p.c?'coins':'gems',v=p.p.c||p.p.g;if(ST[cur]<v){poor(el);return true}ST[cur]-=v;ST.pk[p.id]=1;if(!p.k)ST.on[p.id]=1;frX(p.id);save();caps();toast('تم الشراء');equipGame();setAv();PV={};render(true);if(p.k)openCE(p.k);return true}
 if(el.dataset.pedit){openCE(el.dataset.pedit);return true}
 if(el.dataset.ptog){const id=el.dataset.ptog;ST.on[id]=ST.on[id]?0:1;frX(id);save();equipGame();setAv();render(true);return true}
 if(el.dataset.pcol){const[k,i]=el.dataset.pcol.split(',');ST.fxs[k]=+i;save();equipGame();PV={};render(true);return true}
 return false}
/* ---- الأونلاين والغرف ---- */
let mmCancel=null,mmTimer=0,mmCd=0;
function mmClose(){if(mmCancel){mmCancel();mmCancel=null}clearInterval(mmTimer);clearInterval(mmCd);$('#mm').classList.remove('on')}
function mmShow(h){$('#mmb').innerHTML=h;$('#mm').classList.add('on')}
const pa=(img,n,sub)=>`<div class="mmp"><i style="background-image:url(${img})"></i><b>${n}</b><span>${sub||''}</span></div>`;
/* ---- الدردشة (جاهزة للأونلاين عبر NET.send / NET.onMsg) ---- */
ST.chat=ST.chat||{g:[],f:[]};let CHT='g';const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const NET={send:(ch,t)=>{try{window.BPN&&BPN.send(ch,t)}catch(e){}},voice:null};NET.onMsg=function(ch,n,t){(ST.chat[ch]=ST.chat[ch]||[]).push([n,t]);if(ch=='m'){ST.chat.m.pop();mcIn(n,t)}else if($('#gm').classList.contains('on')&&CHT==ch&&$('#chin'))chatUI()};
function chatUI(){return show('fr');const L=(ST.chat[CHT]||[]).slice(-40);let h='<div class="avtitle">الدردشة</div><div class="cr" style="justify-content:center;margin-bottom:8px"><div class="cc'+(CHT=='g'?' on':'')+'" data-cht="g">عام</div><div class="cc'+(CHT=='f'?' on':'')+'" data-cht="f">الأصدقاء</div></div><div class="mmfl chb" id="chl">';
 h+=L.length?L.map(m=>'<div class="mmf"><b style="flex:none;color:#ffd24a;font-size:16px">'+esc(m[0])+'</b><span style="flex:1;text-align:right;font-weight:700">'+esc(m[1])+'</span></div>').join(''):'<div class="mmtx">لا رسائل بعد</div>';
 h+='</div><div class="mmrow" style="gap:8px"><input class="ti" id="chin" maxlength="120" placeholder="اكتب رسالة…" autocomplete="off"><div class="mmbt go" style="margin:0;min-width:110px" data-chsend="1">إرسال</div></div>';
 $('#gmb').innerHTML=h;$('#gm').classList.add('on');const l=$('#chl');l.scrollTop=l.scrollHeight}
function chatSend(){const i=$('#chin'),t=(i.value||'').trim();if(!t)return;ST.chat[CHT].push(['أنت',t]);if(ST.chat[CHT].length>80)ST.chat[CHT].shift();save();NET.send(CHT,t);chatUI();$('#chin').focus()}
$('#gm').addEventListener('click',e=>{const t=e.target.closest('[data-cht]');if(t){CHT=t.dataset.cht;chatUI();return}if(e.target.closest('[data-chsend]'))chatSend()});
$('#gm').addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='chin')chatSend()});
/* ---- دردشة المباراة ---- */
ST.chat.m=ST.chat.m||[];let mic=null,mcT=0;
function mcDraw(){const l=$('#mcl');l.innerHTML=ST.chat.m.slice(-30).map(m=>m[0]=='أنت'?`<div class="mcm me">${esc(m[1])}</div>`:`<div class="mcm ot"><small>${esc(m[0])}</small>${esc(m[1])}</div>`).join('');l.scrollTop=l.scrollHeight}
function mcIn(n,t){ST.chat.m.push([n,t]);if(ST.chat.m.length>40)ST.chat.m.shift();if($('#mcp').classList.contains('on'))mcDraw();else{$('#mcd').classList.add('on');const b=$('#mcn');b.textContent=n+': '+t;b.classList.add('on');clearTimeout(mcT);mcT=setTimeout(()=>b.classList.remove('on'),4000)}}
function mcSend(t){const i=$('#mci');t=(t||i.value).trim();if(!t)return;i.value='';ST.chat.m.push(['أنت',t]);if(ST.chat.m.length>40)ST.chat.m.shift();NET.send('m',t);mcDraw()}
$('#mcs').onclick=()=>mcSend();$('#mci').addEventListener('keydown',e=>{if(e.key=='Enter')mcSend()});$('#mcx').onclick=()=>$('#mcp').classList.remove('on');
$('#mcq')&&0;document.querySelector('.mcq').onclick=e=>{const b=e.target.closest('span');if(b)mcSend(b.textContent)};
$('#mcb').onclick=async e=>{const b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m=='t'){$('#mcp').classList.toggle('on');$('#mcd').classList.remove('on');$('#mcn').classList.remove('on');mcDraw();return}
 if(mic){mic.getTracks().forEach(t=>t.stop());mic=null;b.classList.remove('on');NET.voice&&NET.voice(false);return}
 try{mic=await navigator.mediaDevices.getUserMedia({audio:true});b.classList.add('on');NET.voice&&NET.voice(true,mic)}catch(_){toast('تعذّر الوصول للميكروفون')}};
/* ---- التنقل ---- */
let curMode='',view='home',pushed=false,skipPop=false,skipUntil=0;
function show(v){view=v;['home','store','tour','cues','fr','empty'].forEach(n=>$('#v-'+n).classList.toggle('on',n==v));$('#hub').classList.toggle('dim',v!='home');
 $$('#nav .nv').forEach((n,i)=>n.classList.toggle('on',(v=='home'&&i==0)||(v=='tour'&&i==1)||(v=='store'&&i==2)||(v=='cues'&&i==3)||(v=='fr'&&i==4)));if(v=='cues')renderLocker();if(v=='fr'){try{window.BPN&&BPN.drawFriends()}catch(e){console.error(e)}}
 if(v=='store')render();if(v=='tour')renderTour();
 if(v!='home'&&!pushed){try{history.pushState({bp:1},'');pushed=true}catch(e){}}
 else if(v=='home'&&pushed){pushed=false;skipPop=true;skipUntil=performance.now()+1500;try{history.back()}catch(e){skipPop=false}}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-go],[data-act]');if(!t||!t.closest('#hub'))return;
 if(t.dataset.act)return act(t.dataset.act);if(t.dataset.tab)setTab(t.dataset.tab);show(t.dataset.go)});
function act(a){if(a=='avatar')return openAv();if(a=='chat')return chatUI();if(a=='set'||a=='mail'||a=='task')return openGM(a);if(a=='room'||a=='quick'){if(!window.BPN||!BPN.ready())return toast('الأونلاين غير متاح · تأكد من الإنترنت');return a=='room'?BPN.room():BPN.quick()}play('setup')}
/* ---- محرك الصوت (Web Audio) ---- */
let AC2=null;const BUF={},CUR={};let shGen=0,shSrc=null;
function auCtx(){if(!AC2){try{AC2=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC2&&AC2.state=='suspended')AC2.resume().catch(()=>{});return AC2}
function u8(d){const b=atob(d.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
function auData(h){const v=A.au.f[h];return v.startsWith('data:')?Promise.resolve(u8(v)):fetch(v,{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error(v);return r.arrayBuffer()})}
function auBuf(h){if(!BUF[h])BUF[h]=auData(h).then(buf=>new Promise((ok,no)=>{const r=AC2.decodeAudioData(buf,ok,no);if(r&&r.then)r.then(ok,no)}));BUF[h].catch(()=>{delete BUF[h]});return BUF[h]}
async function playBuf(h,vol,onend){const ac=auCtx();if(!ac)return null;const b=await auBuf(h);const src=ac.createBufferSource();src.buffer=b;const g=ac.createGain();g.gain.value=Math.min(1.6,vol);src.connect(g);g.connect(ac.destination);if(onend)src.onended=onend;src.start();return src}
let warm=false;function auWarm(){auCtx();if(warm||!AC2)return;warm=true;Object.keys(A.au.f).forEach(h=>auBuf(h).catch(()=>{}))}
['pointerdown','touchstart','touchend','click','keydown'].forEach(ev=>addEventListener(ev,auWarm,true));
function auPlay(d){if(d.k=='s'){playBuf(A.au.s[d.key][0],d.v).catch(()=>{});return}
 const id=d.id;playBuf(A.au.c[d.key][0],d.v,()=>{if(CUR[id]){delete CUR[id];postG({bp:'auend',id})}}).then(src=>{if(src)CUR[id]=src;else postG({bp:'auend',id})}).catch(()=>postG({bp:'auend',id}))}
function auStop(){for(const id in CUR){try{CUR[id].onended=null;CUR[id].stop()}catch(e){}delete CUR[id]}}
function shellStop(){shGen++;if(shSrc){try{shSrc.onended=null;shSrc.stop()}catch(e){}shSrc=null}auStop();postG({bp:'talk',v:0})}
function shellPlay(keys){if(ST.snd===false)return;const g=++shGen;if(shSrc){try{shSrc.onended=null;shSrc.stop()}catch(e){}}
 const step=i=>{if(g!=shGen)return;if(i==1)postG({bp:'introEnd'});if(i>=keys.length){shSrc=null;postG({bp:'talk',v:0});return}
  postG({bp:'talk',v:1});playBuf(A.au.h[keys[i]],keys[i]=='pre'?.9:1,()=>step(i+1)).then(s=>{if(g!=shGen){try{s&&(s.onended=null,s.stop())}catch(e){}return}shSrc=s;if(!s)step(i+1)}).catch(()=>step(i+1))};step(0)}
function postG(m){try{gf.contentWindow.postMessage(m,'*')}catch(e){}}
function play(mode,x){if(performance.now()<lockT)return;x=x||{};curMode=mode;document.body.classList.add('playing');equipGame();
 postG({bp:'players',cues:[ST.eq.c,x.ocue],names:[myName(),x.opp||'الكمبيوتر'],imgs:[myAv(),x.oimg||AV.robot],ofx:x.ofx||null});postG({bp:'start',mode,diff:x.diff,label:x.label,guest:x.guest});
 if(!pushed){try{history.pushState({bp:1},'');pushed=true}catch(e){}}}
let vflip=Math.random()<.5?1:0;function vpick(){vflip^=1;return vflip?'pre':'ready'}
let lockT=0;document.addEventListener('click',e=>{if(performance.now()<lockT){e.stopPropagation();e.preventDefault()}},true);function leaveGame(){lockT=performance.now()+650;document.body.classList.add('nt');setTimeout(()=>document.body.classList.remove('nt'),650);shellStop();document.body.classList.remove('playing');postG({bp:'stop'})}
function home(){leaveGame();show('home')}
function toTour(){leaveGame();show('tour')}
addEventListener('popstate',()=>{if(skipPop&&performance.now()<skipUntil){skipPop=false;return}skipPop=false;pushed=false;if(document.body.classList.contains('playing')){leaveGame();show(view=='home'?'home':view)}else if(view!='home')show('home')});
addEventListener('keydown',e=>{if(e.key=='Escape'){if($('#mm').classList.contains('on'))return mmClose();if($('#ce').classList.contains('on'))return closeCE();if(document.body.classList.contains('playing'))home();else if($('#avm').classList.contains('on'))$('#avm').classList.remove('on');else if(view!='home')show('home')}});
/* ملء الشاشة على الموبايل: بيتطلب بعد ما الضغطة تخلص (مش قبلها) عشان لف الشاشة ما يبوّظش الضغطة،
   ومش بيتطلب وإنت في شاشة الدخول أو بتكتب */
let fs=false;document.addEventListener('click',e=>{if(fs||!matchMedia('(pointer:coarse)').matches)return;const au=document.getElementById('auth');if(au&&au.classList.contains('on'))return;if(e.target&&e.target.closest&&e.target.closest('input,textarea,#avm'))return;fs=true;setTimeout(()=>{const d=document.documentElement;try{d.requestFullscreen&&d.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(_){}},60)});
/* ---- التحميل الحقيقي ---- */
let gp=0,gReady=false,bgOK=false,fontOK=false,done=false;const t0=performance.now();
addEventListener('message',e=>{const d=e.data;if(!d||!d.bp)return;
 if(d.bp=='prog')gp=d.v;if(d.bp=='ready'){gp=1;gReady=true;setTimeout(()=>{PV={};setAv()},80);if(d.t!=null&&!ST.__sync){ST.__sync=1}equipGame()}
 if(d.bp=='snd'){ST.snd=!!d.v;save();if(!ST.snd)shellStop()}if(d.bp=='home')home();if(d.bp=='begin')shellPlay([vpick()]);if(d.bp=='au')auPlay(d);if(d.bp=='austop')auStop();if(d.bp=='tour')toTour();if(d.bp=='result'){stat(d);passPts(d);onResult(d);setAv();try{window.BPN&&BPN.onResult(d,curMode)}catch(e){}}
 if(d.bp=='sel'){for(const k of ['t','c','b'])if(ST.own[k].includes(d[k]))ST.eq[k]=d[k];save()}});
const im=new Image();im.onload=im.onerror=()=>bgOK=true;im.src=$('.arena')?getComputedStyle($('.arena')).backgroundImage.slice(5,-2):'';
Promise.race([document.fonts.load('900 24px Cairo'),new Promise(r=>setTimeout(r,2500))]).then(()=>fontOK=true);
const gsrc=BPD.game.replace('__ASSETS__',()=>JSON.stringify(Object.assign({},A,{frs:FRS,au:{c:A.au.c,s:A.au.s,h:A.au.h,f:{}}})));
gf.srcdoc=gsrc;
const bar=$('#ldbar');let disp=0;
function tick(){const el=(performance.now()-t0)/1000,target=(.1*bgOK+.1*fontOK+.8*gp)*100,time=Math.min(100,el/1.2*100);
 const want=Math.min(target,time,(gReady||el>16)?100:99);disp+=(want-disp)*.12;if(want>=100&&disp>99.4)disp=100;bar.style.setProperty('--p',Math.round(disp));
 if(disp>=100&&!done){done=true;setTimeout(()=>{$('#ld').classList.add('out');caps();show('home');setTimeout(()=>$('#ld').classList.add('gone'),700)},250)}else requestAnimationFrame(tick)}
caps();setAv();render();requestAnimationFrame(tick);
window.__bp={show,play,home,ST,setTab,postG,get ac(){return AC2}};
function refreshAll(){caps();setAv();equipGame();PV={};if(view=='store')render(true);if(view=='cues')renderLocker();if(view=='tour')renderTour()}
window.BPX={$,ST,save,saveLocal,caps,toast,esc,play,postG,myAv,myName,lvInfo,rankName,mcIn,AV,gf,stage,show,setAv,refreshAll,fxState,grantSku,get view(){return view},get playing(){return document.body.classList.contains('playing')},get eqCue(){return ST.eq.c}};
})();
