/* online.js — الأونلاين الحقيقي بين لاعبين حقيقيين:
   حساب تلقائي (Supabase Auth) + حفظ سحابي + ملف لاعب + أصدقاء + دردشة عامة وخاصة
   + بحث عن خصم + غرف خاصة + تحدّي صديق + دردشة المباراة.
   لا يوجد أي لاعب وهمي أو رسائل آلية. اللعب ضد الكمبيوتر متاح ومكتوب بوضوح. */
(function(){
const X=window.BPX;if(!X){console.error('shell.js لم يُحمّل');return}
const {$,ST,toast,esc}=X;
const CFG=window.BP_CONFIG||{};
const SB=(window.supabase&&window.supabase.createClient&&CFG.SUPABASE_URL&&CFG.SUPABASE_PUBLISHABLE_KEY)?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'bp-auth'}}):null;
const CPU_AFTER=(CFG.CPU_BUTTON_AFTER_SEC|0)||12;
const MYID=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);/* رقم الجلسة الحالية */
const okPid=x=>/^[a-z0-9]{8}$/.test(x);
const rnd8=()=>{const a='abcdefghijkmnpqrstuvwxyz23456789';let s='';const r=crypto.getRandomValues(new Uint8Array(8));for(const v of r)s+=a[v%a.length];return s};
const send=(c,e,p)=>c.send({type:'broadcast',event:e,payload:p});
let ME=null,DBOK=false,ONL={},ONC=0,FR=[],PC={},MSG={g:[],d:{}},SEL='g',UNR={},SRES=null,lastSend=0;

/* ---------- الصورة الشخصية للمشاركة ---------- */
const avOut=()=>ST.av=='custom'&&ST.customAv&&ST.customAv.length<90000?ST.customAv:'p:'+(ST.av||'skull');
function avIn(v){if(typeof v=='string'){if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))return v;if(v.startsWith('p:')&&X.AV[v.slice(2)])return X.AV[v.slice(2)]}return X.AV.skull}
const cleanName=t=>String(t||'').replace(/[<>"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,20);

/* ---------- نافذة الأونلاين ---------- */
const nbox=document.createElement('div');nbox.id='nbox';X.stage.appendChild(nbox);
function nshow(h,noX){nbox.innerHTML='<div class="npn">'+h+(noX?'':'<button class="nx" data-n="x">✕</button>')+'</div>';nbox.style.display='flex'}
const nhide=()=>{nbox.style.display='none';nbox.innerHTML=''};

/* ---------- شاشة الدخول (بريد + كلمة سر · من غير رمز تحقق) ---------- */
let LOADING=false,AMODE='in';
const AUTH=document.createElement('div');AUTH.id='auth';X.stage.appendChild(AUTH);
const EYE='<svg viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
function authHTML(){const ball=(x,y,s,c,n,d)=>'<div class="au-fb" style="left:calc(var(--ex,0px)/2 + '+x+'px);top:'+y+'px;width:'+s+'px;height:'+s+'px;background:radial-gradient(circle at 34% 30%,'+c+');animation-delay:'+d+'s"><i style="font-size:'+(s*.26|0)+'px">'+n+'</i></div>';
 return '<div class="au-bg arena"></div><div class="au-sh"></div><div class="au-ln"></div>'
 +ball(620,70,64,'#ffe680,#f2c200 55%,#8a6a00','1',0)+ball(700,560,78,'#ff8a80,#d6261f 55%,#6a0d0a','3',-2)+ball(560,420,46,'#7fa8ff,#1d4fd1 55%,#0a2470','2',-4)+ball(1160,610,56,'#8fe0a8,#12803a 55%,#064018','6',-1)
 +'<div class="au-brand"><div class="au-ball"><b>8</b></div><h1>BILLIARDS<span>PRO</span></h1><p class="au-tag">بلياردو حقيقي مع لاعبين حقيقيين</p><ul class="au-pts"><li><i>✓</i>تقدّمك محفوظ على أي جهاز</li><li><i>✓</i>أصدقاء ودردشة وتحدّيات</li><li><i>✓</i>بطولات ومكافآت كل يوم</li></ul></div>'
 +'<form class="au-card" novalidate autocomplete="on"><div class="au-tabs"><i class="au-ind"></i><button type="button" class="on" data-au="in">تسجيل الدخول</button><button type="button" data-au="up">حساب جديد</button></div>'
 +'<h2 id="aut">أهلاً بعودتك</h2><p class="au-sub" id="aus">ادخل ببريدك وكلمة السر وكمّل من مكانك</p>'
 +'<div class="au-off">مفيش اتصال بالإنترنت دلوقتي · تقدر تلعب ضد الكمبيوتر</div>'
 +'<label class="au-f"><svg viewBox="0 0 24 24"><use href="#mail"></use></svg><input id="aue" type="email" inputmode="email" autocomplete="email" placeholder="البريد الإلكتروني" maxlength="120"></label>'
 +'<label class="au-f"><svg viewBox="0 0 24 24"><use href="#lock"></use></svg><input id="aup" type="password" autocomplete="current-password" placeholder="كلمة السر" maxlength="72"><button type="button" class="au-eye" data-au="eye" aria-label="إظهار كلمة السر">'+EYE+'</button></label>'
 +'<div class="au-hint" id="auh" style="display:none">6 حروف أو أرقام على الأقل</div>'
 +'<div class="au-err" id="aux"></div>'
 +'<button class="au-go" type="button" data-au="go"><span id="aug">دخول</span></button>'
 +'<button type="button" class="au-skip" data-au="skip">العب بدون حساب (ضد الكمبيوتر)</button></form>'}
function authMode(m){AMODE=m;const up=m=='up',f=AUTH.querySelector('.au-card');if(!f)return;f.classList.toggle('up',up);
 AUTH.querySelectorAll('.au-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.au==m));
 $('#aut').textContent=up?'أنشئ حسابك':'أهلاً بعودتك';$('#aus').textContent=up?'ثواني وتبدأ · من غير رمز تحقق':'ادخل ببريدك وكلمة السر وكمّل من مكانك';
 $('#aug').textContent=up?'إنشاء الحساب':'دخول';$('#auh').style.display=up?'':'none';$('#aup').autocomplete=up?'new-password':'current-password';authMsg('')}
function authMsg(t,ok){const e=$('#aux');if(!e)return;e.textContent=t||'';e.className='au-err'+(t?' on':'')+(ok?' ok':'')}
function authShow(msg){if(!AUTH.innerHTML)AUTH.innerHTML=authHTML();AUTH.classList.toggle('offline',!SB);AUTH.classList.add('on');authMode(AMODE);if(msg)authMsg(msg)}
function authHide(){AUTH.classList.remove('on')}
function trErr(e){const m=String((e&&(e.message||e.msg||e.error_description))||e||'');
 if(/invalid login credentials/i.test(m))return 'البريد أو كلمة السر غلط';
 if(/already registered|already been registered|user_already_exists/i.test(m))return 'الحساب ده موجود · ادخل بكلمة السر بتاعتك';
 if(/not confirmed/i.test(m))return 'تأكيد البريد لسه شغال في إعدادات Supabase · لازم صاحب اللعبة يقفله';
 if(/password.*(6|short|least)/i.test(m))return 'كلمة السر لازم تكون 6 حروف على الأقل';
 if(/rate limit|too many|429/i.test(m))return 'محاولات كتير ورا بعض · استنى دقيقة وجرب تاني';
 if(/email.*invalid|invalid.*email|unable to validate/i.test(m))return 'البريد الإلكتروني مش صحيح';
 if(/signups? not allowed|disabled/i.test(m))return 'إنشاء الحسابات مقفول في إعدادات Supabase';
 if(/fetch|network|failed|timeout/i.test(m))return 'مفيش اتصال · تأكد من الإنترنت';
 return 'حصلت مشكلة · جرب تاني'}
const withT=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('timeout')),ms))]);
let ABUSY=false;
async function authSubmit(){if(ABUSY)return;if(!SB)return authMsg('مفيش اتصال · تأكد من الإنترنت');
 const em=String($('#aue').value||'').replace(/\s+/g,'').toLowerCase(),pw=String($('#aup').value||'');
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){$('#aue').focus();return authMsg('اكتب بريد إلكتروني صحيح')}
 if(pw.length<6)return authMsg('كلمة السر لازم تكون 6 حروف على الأقل');
 ABUSY=true;const b=AUTH.querySelector('.au-go');b.classList.add('busy');authMsg('');
 try{let r;
  if(AMODE=='up'){r=await withT(SB.auth.signUp({email:em,password:pw}),15000);
   if(r.error&&/already/i.test(r.error.message||''))r=await withT(SB.auth.signInWithPassword({email:em,password:pw}),15000);
   else if(!r.error&&!r.data.session)r=await withT(SB.auth.signInWithPassword({email:em,password:pw}),15000)}
  else r=await withT(SB.auth.signInWithPassword({email:em,password:pw}),15000);
  if(r.error)throw r.error;if(!r.data||!r.data.session)throw new Error('Email not confirmed');
  authMsg('تمام · جاري الدخول…',true);await afterLogin(r.data.session,true)}
 catch(e){console.warn(e);authMsg(trErr(e))}
 finally{ABUSY=false;b.classList.remove('busy')}}
/* زر الدخول بيشتغل بالضغط مباشرة (مش معتمد على submit الفورم اللي بيتعطل في بعض المتصفحات وWebView) */
AUTH.addEventListener('submit',e=>{e.preventDefault();authSubmit()});
AUTH.addEventListener('keydown',e=>{if(e.key=='Enter'&&(e.target.id=='aue'||e.target.id=='aup')){e.preventDefault();if(e.target.id=='aue'&&!$('#aup').value)return $('#aup').focus();e.target.blur();authSubmit()}});
AUTH.addEventListener('click',e=>{const t=e.target.closest('[data-au]');if(!t)return;const k=t.dataset.au;
 if(k=='go'){e.preventDefault();const a=document.activeElement;if(a&&a.blur)a.blur();return authSubmit()}
 if(k=='in'||k=='up')return authMode(k);
 if(k=='eye'){const i=$('#aup');i.type=i.type=='password'?'text':'password';return}
 if(k=='skip'){authHide();return}});

/* ---------- الحساب ---------- */
async function afterLogin(session,fresh){
 ME=session.user;
 if(ST.uid&&ST.uid!==ME.id){/* حساب مختلف على نفس الجهاز: نبدأ بملفه هو */try{localStorage.removeItem('bpshell')}catch(_){}location.reload();return}
 const firstLink=!ST.uid;ST.uid=ME.id;X.saveLocal();authHide();
 LOADING=true;if(X.view=='fr')drawFriends();
 try{
  await withT(loadProfile(),10000).catch(e=>console.warn('ملف اللاعب',e));
  startPresence();startInbox();
  if(DBOK){subscribeDB();await withT(Promise.all([syncState(firstLink),loadFriends(),loadMessages()]),15000).catch(e=>console.warn('مزامنة',e))}
  claimPurchases();startPurchaseWatch();
 }catch(e){console.error(e)}
 LOADING=false;if(X.view=='fr')drawFriends();
 if(fresh)toast('أهلاً '+X.myName())}
async function boot(){
 if(!SB){console.warn('Supabase غير متاح · اللعبة شغالة أوفلاين');authShow();return}
 SB.auth.onAuthStateChange((ev)=>{if(ev=='SIGNED_OUT'){ME=null;authShow()}});
 try{const {data:{session}}=await withT(SB.auth.getSession(),8000);
  if(session)await afterLogin(session,false);else authShow()}
 catch(e){console.error(e);authShow()}
}
async function logout(){try{await withT(SB.auth.signOut(),5000)}catch(_){}try{localStorage.removeItem('bpshell')}catch(_){}location.reload()}
async function rename(n){n=cleanName(n);if(n.length<2)return;if(ONCH)ONCH.track({n,t:Date.now()});
 if(ME&&DBOK){const r=await SB.from('profiles').update({name:n}).eq('id',ME.id);if(r.error)console.warn(r.error)}dirty()}
function profRow(){const v=X.lvInfo(),S=ST.stats||{p:0,w:0};return{name:X.myName(),avatar:avOut(),level:v.lv,wins:S.w|0,played:S.p|0}}
async function loadProfile(){
 const r=await SB.from('profiles').select('id,pid,name').eq('id',ME.id).maybeSingle();
 if(r.error){DBOK=false;console.warn('جداول قاعدة البيانات ناقصة · شغّل supabase/schema.sql',r.error);return}
 DBOK=true;
 if(r.data){ST.pid=r.data.pid;if(r.data.name&&!ST.nm)ST.nm=r.data.name;X.saveLocal();X.setAv();return}
 for(let k=0;k<5;k++){const pid=(k==0&&okPid(ST.pid))?ST.pid:rnd8();
  const ins=await SB.from('profiles').insert(Object.assign({id:ME.id,pid},profRow(),{name:cleanName(ST.nm)||'لاعب '+pid.slice(0,4)}));
  if(!ins.error){ST.pid=pid;X.saveLocal();X.setAv();return}
  if(ins.error.code!='23505'){console.warn(ins.error);return}}
}
/* الحفظ السحابي: عملاتك، جواهرك، مشترياتك، تجهيزاتك، إحصائياتك */
const SKIP={chat:1,rm:1,rq:1,rf:1,fx:1,dm:1,un:1,sent:1,rooms:1,__sync:1};
function packST(){const o={};for(const k in ST)if(!SKIP[k])o[k]=ST[k];return o}
async function syncState(preferCloud){
 const r=await SB.from('player_state').select('state,updated_at').eq('user_id',ME.id).maybeSingle();
 if(r.error){console.warn(r.error);return}
 const rt=r.data?Date.parse(r.data.updated_at):0;
 if(r.data&&r.data.state&&(preferCloud||rt>(ST._t||0))){const keepPid=ST.pid,keepUid=ST.uid;Object.assign(ST,r.data.state);ST.pid=keepPid;ST.uid=keepUid;ST._t=rt;X.saveLocal();X.refreshAll()}
 else await pushAll();
}
let dT=0;function dirty(){if(!ME||!DBOK)return;clearTimeout(dT);dT=setTimeout(pushAll,2500)}
async function pushAll(){if(!ME||!DBOK)return;clearTimeout(dT);
 const now=new Date().toISOString();
 const a=await SB.from('player_state').upsert({user_id:ME.id,state:packST(),updated_at:now});
 if(a.error)console.warn('حفظ سحابي',a.error);else{ST._t=Date.parse(now);X.saveLocal()}
 const p=profRow();p.name=cleanName(p.name)||'لاعب';
 const b=await SB.from('profiles').update(p).eq('id',ME.id);if(b.error)console.warn('ملف اللاعب',b.error)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'&&dT)pushAll()});

/* ---------- المتصلين الآن (عدد حقيقي) ---------- */
let ONCH=null;
function startPresence(){if(!SB||ONCH)return;const key=ST.pid||MYID;
 const c=ONCH=SB.channel('bp-online',{config:{presence:{key}}});
 c.on('presence',{event:'sync'},()=>{ONL=c.presenceState();ONC=Object.keys(ONL).length;updCounts();if(X.view=='fr')drawFriends(true)});
 c.subscribe(s=>{if(s=='SUBSCRIBED')c.track({n:X.myName(),t:Date.now()})})}
function updCounts(){const e=document.getElementById('nonl');if(e)e.textContent=ONC;const g=document.getElementById('gonl');if(g)g.textContent=ONC}

/* ---------- صندوق الدعوات (تحدي صديق) ---------- */
let INB=null;const OUT={};
function startInbox(){if(!SB||INB||!okPid(ST.pid))return;
 const c=INB=SB.channel('bp-u-'+ST.pid);
 c.on('broadcast',{event:'u'},({payload:p})=>{if(!p||!okPid(p.from))return;const f=FR.find(x=>x.pid==p.from&&x.st=='acc');
  if(p.k=='fr'){loadFriends();return}
  if(!f)return;/* الدعوات من أصدقائك فقط */
  if(p.k=='inv'&&/^\d{6}$/.test(p.code)&&!(NX&&(NX.on||NX.vs))&&!X.playing){leave();nshow('<div class="ncol"><div class="nav2" style="background-image:url('+avIn(f.av)+')"></div><b>'+esc(f.n)+'</b><span>بيتحداك في ماتش</span><div class="nrow"><button class="go" data-n="acc'+p.code+'">قبول</button><button class="gry" data-n="x">رفض</button></div></div>')}
  if(p.k=='cancel'&&nbox.innerHTML.includes('data-n="acc'+p.code+'"'))nhide()});
 c.subscribe(()=>{})}
function toUser(pid,m){if(!SB||!okPid(pid))return;let o=OUT[pid];
 if(!o){const c=SB.channel('bp-u-'+pid);o=OUT[pid]={c,ok:new Promise(r=>c.subscribe(x=>{if(x=='SUBSCRIBED')r()}))}}
 o.ok.then(()=>send(o.c,'u',Object.assign({from:ST.pid},m)))}

/* ---------- الأصدقاء (قاعدة البيانات) ---------- */
async function profs(ids){const need=ids.filter(id=>id&&!PC[id]);if(need.length){const r=await SB.from('profiles').select('id,pid,name,avatar,level,wins,played').in('id',need);if(!r.error)r.data.forEach(p=>PC[p.id]=p)}}
async function loadFriends(){if(!DBOK)return;
 const r=await SB.from('friend_requests').select('id,from_id,to_id,status').or('from_id.eq.'+ME.id+',to_id.eq.'+ME.id);
 if(r.error){console.warn(r.error);return}
 const oth=r.data.map(q=>q.from_id==ME.id?q.to_id:q.from_id);PC={};await profs(oth);
 FR=r.data.map(q=>{const o=q.from_id==ME.id?q.to_id:q.from_id,p=PC[o]||{};return{rid:q.id,id:o,pid:p.pid||'',n:p.name||'لاعب',av:p.avatar,lv:p.level||1,w:p.wins|0,pl:p.played|0,st:q.status=='accepted'?'acc':q.from_id==ME.id?'out':'in'}});
 const n=FR.filter(f=>f.st=='in').length,b=document.getElementById('frn');if(b){b.textContent=n;b.style.display=n?'':'none'}
 if(X.view=='fr')drawFriends()}
async function addFriend(code){code=String(code||'').trim().toLowerCase();
 if(!okPid(code)||code==ST.pid)return toast('الكود غير صحيح');
 const r=await SB.from('profiles').select('id,pid,name').eq('pid',code).maybeSingle();
 if(r.error||!r.data)return toast('مفيش لاعب بالكود ده');return addFriendId(r.data.id,r.data.pid)}
async function addFriendId(id,pid){const ex=FR.find(f=>f.id==id);
 if(ex){if(ex.st=='in')return accept(ex);return toast(ex.st=='acc'?'أنتم أصدقاء بالفعل':'الطلب متبعت بالفعل')}
 const r=await SB.from('friend_requests').insert({from_id:ME.id,to_id:id});
 if(r.error)return toast(r.error.code=='23505'?'الطلب موجود بالفعل':'تعذّر إرسال الطلب');
 toUser(pid,{k:'fr'});toast('اتبعت طلب الصداقة');loadFriends()}
async function accept(f){const r=await SB.from('friend_requests').update({status:'accepted'}).eq('id',f.rid);if(r.error)return toast('تعذّر القبول');toUser(f.pid,{k:'fr'});toast('بقيتوا أصدقاء');loadFriends()}
async function removeReq(f){const r=await SB.from('friend_requests').delete().eq('id',f.rid);if(r.error)return toast('تعذّر الحذف');if(SEL==f.id)SEL='g';toUser(f.pid,{k:'fr'});loadFriends()}
async function search(q){q=String(q||'').trim();if(okPid(q.toLowerCase()))return addFriend(q);if(q.length<2)return toast('اكتب حرفين على الأقل');
 const s=q.replace(/[%_,()]/g,'');const r=await SB.from('profiles').select('id,pid,name,avatar,level').ilike('name','%'+s+'%').neq('id',ME.id).limit(20);
 SRES=r.error?[]:r.data;drawFriends()}

/* ---------- الرسائل (عامة وخاصة) ---------- */
async function loadMessages(){if(!DBOK)return;
 const g=await SB.from('messages').select('id,from_id,to_id,body,created_at').is('to_id',null).order('created_at',{ascending:false}).limit(60);
 const d=await SB.from('messages').select('id,from_id,to_id,body,created_at').not('to_id','is',null).order('created_at',{ascending:false}).limit(400);
 const all=[...(g.data||[]),...(d.data||[])];await profs([...new Set(all.map(m=>m.from_id))]);
 MSG={g:(g.data||[]).reverse(),d:{}};(d.data||[]).reverse().forEach(addDM)}
function addDM(m){const o=m.from_id==ME.id?m.to_id:m.from_id;const a=MSG.d[o]=MSG.d[o]||[];if(!a.some(x=>x.id==m.id))a.push(m);if(a.length>200)a.shift()}
function onMsg(m){if(!m||!m.id)return;
 if(m.to_id==null){if(MSG.g.some(x=>x.id==m.id))return;MSG.g.push(m);if(MSG.g.length>120)MSG.g.shift()}
 else{addDM(m);if(m.from_id!=ME.id&&!(X.view=='fr'&&SEL==m.from_id)){UNR[m.from_id]=(UNR[m.from_id]|0)+1;const f=FR.find(x=>x.id==m.from_id);toast('رسالة من '+(f?f.n:'صديقك'))}}
 profs([m.from_id]).then(()=>{if(X.view=='fr')drawFriends()})}
function subscribeDB(){
 SB.channel('bp-db-'+MYID).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},p=>onMsg(p.new))
  .on('postgres_changes',{event:'*',schema:'public',table:'friend_requests'},()=>loadFriends()).subscribe()}
async function sendMsg(t){t=String(t||'').trim().slice(0,200);if(!t)return;
 if(!DBOK)return toast('الدردشة محتاجة قاعدة البيانات');
 if(Date.now()-lastSend<1200)return toast('استنى ثانية');lastSend=Date.now();
 const row={from_id:ME.id,to_id:SEL=='g'?null:SEL,body:t};
 const r=await SB.from('messages').insert(row).select('id,from_id,to_id,body,created_at').single();
 if(r.error)return toast('الرسالة ما اتبعتتش');onMsg(r.data);drawFriends()}

/* ---------- واجهة الأصدقاء والدردشة ---------- */
const avI=v=>'<i class="rav" style="background-image:url('+avIn(v)+')"></i>';
function drawFriends(soft){const v=$('#v-fr');if(!v||X.view!='fr')return;
 const ae=document.activeElement,keep=ae&&ae.id&&v.contains(ae)?[ae.id,ae.value]:null;
 if(SEL!='g')UNR[SEL]=0;
 if(!SB){v.innerHTML='<div class="rf"><div class="rfr rfoff"><b>مفيش اتصال بالإنترنت</b><span>تأكد من الاتصال وجرب تاني</span><button data-rf="retry">إعادة المحاولة</button></div></div>';return}
 if(!ME){v.innerHTML='<div class="rf"><div class="rfr rfoff"><b>سجّل دخولك الأول</b><span>عشان تضيف أصحابك وتدردش وتتحدّاهم</span><button data-rf="login">تسجيل الدخول</button></div></div>';return}
 if(LOADING&&!FR.length){v.innerHTML='<div class="rf"><div class="rfr rfoff"><div class="nspin"></div><b>جاري تحميل أصدقائك…</b></div></div>';return}
 if(!DBOK){v.innerHTML='<div class="rf"><div class="rfr rfoff"><b>قاعدة البيانات لسه مش جاهزة</b><span>صاحب اللعبة لازم يشغّل ملف supabase/schema.sql</span></div></div>';return}
 const on=id=>{const p=PC[id];return !!(p&&ONL[p.pid])};
 let L='';
 if(SRES){L+='<div class="rft">نتائج البحث <button class="sm" data-rf="clr">✕</button></div>'+(SRES.length?SRES.map(p=>{const f=FR.find(x=>x.id==p.id);return'<div class="rfi">'+avI(p.avatar)+'<span>'+esc(p.name)+'<small>مستوى '+(p.level|0)+' · #'+esc(p.pid)+'</small></span>'+(f?'<em>'+(f.st=='acc'?'صديق':'متبعت')+'</em>':'<button data-rf="addid:'+p.id+':'+p.pid+'">إضافة</button>')+'</div>'}).join(''):'<p>مفيش نتائج</p>')}
 const inq=FR.filter(f=>f.st=='in');if(inq.length)L+='<div class="rft">طلبات الصداقة</div>'+inq.map(f=>'<div class="rfi">'+avI(f.av)+'<span>'+esc(f.n)+'<small>مستوى '+f.lv+'</small></span><button data-rf="acc:'+f.id+'">قبول</button><button class="gry sm" data-rf="del:'+f.id+'">✕</button></div>').join('');
 L+='<div class="rft">المحادثات</div><div class="rfi'+(SEL=='g'?' on':'')+'" data-rf="sel:g"><i class="rav glob">🌍</i><span>الدردشة العامة<small><bdi id="gonl">'+ONC+'</bdi> متصل الآن</small></span></div>';
 const acc=FR.filter(f=>f.st=='acc').sort((a,b)=>on(b.id)-on(a.id));
 L+=acc.length?acc.map(f=>'<div class="rfi'+(SEL==f.id?' on':'')+'" data-rf="sel:'+f.id+'">'+avI(f.av)+'<i class="dot'+(on(f.id)?' up':'')+'"></i><span>'+esc(f.n)+'<small>'+(on(f.id)?'متصل':'غير متصل')+' · مستوى '+f.lv+'</small></span>'+(UNR[f.id]?'<b class="ub">'+UNR[f.id]+'</b>':'')+'</div>').join(''):'<p>مفيش أصدقاء لسه · ابعت كودك لصاحبك أو دوّر على اسمه</p>';
 const outq=FR.filter(f=>f.st=='out');if(outq.length)L+='<div class="rft">طلبات متبعتة</div>'+outq.map(f=>'<div class="rfi">'+avI(f.av)+'<span>'+esc(f.n)+'<small>مستني القبول</small></span><button class="gry sm" data-rf="del:'+f.id+'">إلغاء</button></div>').join('');
 const f=SEL=='g'?null:FR.find(x=>x.id==SEL&&x.st=='acc');if(SEL!='g'&&!f)SEL='g';
 const list=SEL=='g'?MSG.g:(MSG.d[SEL]||[]);
 const hd=SEL=='g'?'<i class="rav glob">🌍</i><b>الدردشة العامة</b><span><bdi id="gonl">'+ONC+'</bdi> لاعب متصل الآن</span>'
  :avI(f.av)+'<b>'+esc(f.n)+'</b><span>'+(on(f.id)?'متصل الآن':'غير متصل')+' · '+f.w+' فوز من '+f.pl+'</span><button data-rf="play">⚔ تحدّي</button><button class="gry sm" data-rf="del:'+f.id+'">حذف</button>';
 const body=list.length?list.map(m=>{const me=m.from_id==ME.id,p=PC[m.from_id];return'<div class="'+(me?'me':'')+'">'+(!me&&SEL=='g'?'<small>'+esc(p?p.name:'لاعب')+'</small>':'')+esc(m.body)+'</div>'}).join(''):'<p>'+(SEL=='g'?'كن أول من يكتب':'ابدأ المحادثة')+'</p>';
 v.innerHTML='<div class="rf"><div class="rfl"><div class="rfc">كودك: <b>'+esc(ST.pid||'')+'</b><button class="sm" data-rf="copy">نسخ</button></div><div class="rfs"><input id="rfn" maxlength="20" placeholder="اسمك في اللعبة" value="'+esc(ST.nm||'')+'"><button data-rf="name">حفظ</button></div><div class="rfs"><input id="rfa" maxlength="20" placeholder="اسم لاعب أو كوده"><button data-rf="find">بحث</button></div><div class="rfx">'+L+'</div></div>'
  +'<div class="rfr"><div class="rfh">'+hd+'</div><div class="rfm">'+body+'</div><div class="rfq">'+['👍','GG','ماتش؟','حظ موفق','ضربة رائعة'].map(x=>'<span data-rfq="'+x+'">'+x+'</span>').join('')+'</div><div class="rfs"><input id="rft" maxlength="200" placeholder="اكتب رسالة…" autocomplete="off"><button data-rf="msg">إرسال</button></div></div></div>';
 if(keep){const e=document.getElementById(keep[0]);if(e){e.value=keep[1];e.focus()}}
 const m=v.querySelector('.rfm');if(m)m.scrollTop=m.scrollHeight}
$('#v-fr').addEventListener('click',e=>{const q=e.target.closest('[data-rfq]');if(q)return sendMsg(q.dataset.rfq);
 const t=e.target.closest('[data-rf]');if(t&&t.dataset.rf=='login')return authShow();if(t&&t.dataset.rf=='retry')return location.reload();if(!t||!ME)return;const[k,id,pid]=t.dataset.rf.split(':'),f=FR.find(x=>x.id==id);
 if(k=='sel'){SEL=id;return drawFriends()}
 if(k=='copy'){try{navigator.clipboard.writeText(ST.pid)}catch(_){}return toast('تم نسخ كودك')}
 if(k=='name'){const n=cleanName($('#rfn').value);if(n.length<2)return toast('الاسم قصير');ST.nm=n;X.save();X.setAv();rename(n);return toast('تم حفظ اسمك')}
 if(k=='find')return search($('#rfa').value);
 if(k=='clr'){SRES=null;return drawFriends()}
 if(k=='addid')return addFriendId(id,pid);
 if(k=='acc'&&f)return accept(f);
 if(k=='del'&&f)return removeReq(f);
 if(k=='msg'){const i=$('#rft');const v=i.value;i.value='';return sendMsg(v)}
 if(k=='play'){const fr=FR.find(x=>x.id==SEL);if(!fr)return;if(!ONL[fr.pid])return toast('صاحبك مش متصل دلوقتي');return challenge(fr)}});
$('#v-fr').addEventListener('keydown',e=>{if(e.key!='Enter')return;if(e.target.id=='rft'){const v=e.target.value;e.target.value='';sendMsg(v)}else if(e.target.id=='rfa')search(e.target.value)});

/* ---------- المباراة الأونلاين ---------- */
let LB=null,NC=null,NX=null,SRCH=null;
function myCard(){const fx=X.fxState();return{n:X.myName(),av:avOut(),lv:X.lvInfo().lv,cue:X.eqCue,fx}}
function leave(){clearInterval(SRCH&&SRCH.iv);SRCH=null;if(LB){SB.removeChannel(LB);LB=null}
 if(NX){clearTimeout(NX.tmo);clearTimeout(NX.goneT);clearInterval(NX.hiT);clearInterval(NX.cd);if(NX.inv&&!NX.hi)toUser(NX.inv,{k:'cancel',code:NX.code})}
 if(NC){SB.removeChannel(NC);NC=null}NX=null;nhide()}
const mmss=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
/* البحث عن خصم حقيقي */
function quick(){if(!ME)return authShow('سجّل دخول عشان تلعب أونلاين');leave();SRCH={t0:Date.now()};drawSearch();lobby()}
function drawSearch(){nshow('<div class="ncol srch"><div class="radar2"><i></i><i></i><i></i><div class="rme" style="background-image:url('+X.myAv()+')"></div></div><b>ندوّر على خصم حقيقي</b><div class="ntm" id="ntm">00:00</div><span class="ncnt"><i></i><bdi id="nonl">'+ONC+'</bdi> لاعب متصل الآن · <bdi id="nq">1</bdi> بيدوّر على ماتش</span><div class="ncpu" id="ncpu"><span>مفيش خصم متاح دلوقتي؟</span><button class="go" data-n="cpu">العب ضد الكمبيوتر</button></div></div>');
 const tick=()=>{if(!SRCH)return;const s=Math.floor((Date.now()-SRCH.t0)/1000),e=document.getElementById('ntm');if(e)e.textContent=mmss(s);const c=document.getElementById('ncpu');if(c&&s>=CPU_AFTER)c.classList.add('on')};
 tick();SRCH.iv=setInterval(tick,500)}
function lobby(){if(!SRCH)return;const c=LB=SB.channel('bp-lobby',{config:{presence:{key:MYID}}});let pairing=false;
 c.on('presence',{event:'sync'},()=>{if(LB!=c||pairing)return;const st=c.presenceState(),ids=Object.keys(st).sort((a,b)=>(st[a][0].t-st[b][0].t)||a.localeCompare(b)),i=ids.indexOf(MYID);
  const q=document.getElementById('nq');if(q)q.textContent=Math.max(1,ids.length);
  if(i>=0&&i%2==0&&ids[i+1]){pairing=true;const o=ids[i+1],code=MYID+'-'+o;send(c,'pair',{to:o,from:MYID,code}).then(()=>{if(LB==c)joinRoom(code,{host:true,quick:true})})}});
 c.on('broadcast',{event:'pair'},({payload:p})=>{if(LB==c&&!pairing&&p&&p.to==MYID&&typeof p.code=='string'&&p.code.length<40){pairing=true;joinRoom(p.code,{host:false,quick:true})}});
 c.subscribe(s=>{if(s=='SUBSCRIBED')c.track({t:Date.now()});else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'){toast('تعذّر الاتصال · بنحاول تاني');setTimeout(()=>{if(LB==c){SB.removeChannel(c);LB=null;lobby()}},2000)}})}
function joinRoom(code,o){if(LB){SB.removeChannel(LB);LB=null}if(NC){SB.removeChannel(NC);NC=null}
 const keepInv=NX&&NX.inv;NX={code,host:!!o.host,quick:!!o.quick,inv:o.inv||keepInv||null,opp:null,hi:null,on:0,vs:0,buf:[]};const nx=NX;
 const c=NC=SB.channel('bp-room-'+code,{config:{presence:{key:MYID}}});
 const sayHi=()=>{if(nx.opp&&!nx.on)send(c,'hi',Object.assign({from:MYID,to:nx.opp},myCard()))};
 c.on('presence',{event:'sync'},()=>{if(NC!=c)return;const ids=Object.keys(c.presenceState()),op=ids.find(i=>i!=MYID);
  if(nx.on){if(nx.opp&&!ids.includes(nx.opp)){if(!nx.goneT)nx.goneT=setTimeout(()=>{if(NX==nx)oppLeft()},10000)}else if(nx.goneT){clearTimeout(nx.goneT);nx.goneT=0}return}
  if(op&&!nx.opp){nx.opp=op;sayHi();nx.hiT=setInterval(sayHi,1500)}
  else if(!op&&nx.opp&&!nx.on){/* الخصم خرج قبل البداية */clearInterval(nx.cd);clearInterval(nx.hiT);if(nx.quick){toast('الخصم خرج · بندوّر على غيره');resume()}else{leave();toast('الخصم خرج')}}});
 c.on('broadcast',{event:'hi'},({payload:p})=>{if(NC!=c||!p||p.to!=MYID||nx.hi)return;if(nx.opp&&p.from!=nx.opp)return;nx.opp=p.from;nx.hi={n:cleanName(p.n)||'لاعب',av:p.av,lv:Math.max(1,Math.min(999,p.lv|0)),cue:p.cue|0,fx:p.fx&&typeof p.fx=='object'?p.fx:null};sayHi();vs()});
 c.on('broadcast',{event:'c'},({payload:p})=>{if(NX==nx&&p&&p.from==nx.opp&&nx.hi)X.mcIn(nx.hi.n,String(p.t||'').slice(0,120))});
 c.on('broadcast',{event:'g'},({payload:p})=>{if(NX!=nx||!p||p.from!=nx.opp)return;if(nx.on==2)X.postG({bp:'nin',d:p.d});else nx.buf.push(p.d)});
 c.subscribe(s=>{if(s=='SUBSCRIBED')c.track({t:Date.now()});else if(s=='CHANNEL_ERROR'||s=='TIMED_OUT'){if(nx.on){toast('الاتصال ضعيف · بنعيد الاتصال…');return}leave();toast('انقطع الاتصال')}});
 const w=o.wait!=null?o.wait:(nx.quick?9000:0);if(w)nx.tmo=setTimeout(()=>{if(NX!=nx||nx.hi)return;if(nx.quick)resume();else{leave();toast(o.failMsg||'محدش دخل')}},w)}
function resume(){const t0=SRCH?SRCH.t0:Date.now();if(NC){SB.removeChannel(NC);NC=null}if(NX){clearTimeout(NX.tmo);clearInterval(NX.hiT);clearInterval(NX.cd)}NX=null;if(!SRCH){SRCH={t0};drawSearch()}else if(!document.getElementById('ntm'))drawSearch();lobby()}
const pcard=(img,n,sub)=>'<div class="vsp"><i style="background-image:url('+img+')"></i><b>'+esc(n)+'</b><span>'+sub+'</span></div>';
function vs(){const nx=NX;if(!nx||nx.vs)return;nx.vs=1;clearTimeout(nx.tmo);if(SRCH){clearInterval(SRCH.iv);SRCH=null}let n=3;
 const draw=()=>nshow('<div class="ncol vsbox"><div class="vst">تم العثور على خصم</div><div class="vsrow">'+pcard(X.myAv(),X.myName(),'مستوى '+X.lvInfo().lv)+'<em>VS</em>'+pcard(avIn(nx.hi.av),nx.hi.n,'مستوى '+nx.hi.lv)+'</div><div class="vscd">'+n+'</div></div>',true);
 draw();nx.cd=setInterval(()=>{if(NX!=nx)return clearInterval(nx.cd);n--;if(n<=0){clearInterval(nx.cd);start()}else draw()},1000)}
function start(){const nx=NX;if(!nx)return;nx.on=1;clearInterval(nx.hiT);nhide();
 X.play('net',{opp:nx.hi.n,oimg:avIn(nx.hi.av),ocue:nx.hi.cue,ofx:nx.hi.fx,guest:!nx.host});
 setTimeout(()=>{if(NX!=nx)return;nx.on=2;nx.buf.splice(0).forEach(d=>X.postG({bp:'nin',d}))},450)}
function oppLeft(){X.postG({bp:'nin',d:{k:'left'}});const c=NC;NC=null;if(c)SB.removeChannel(c);NX=null}
addEventListener('message',e=>{const d=e.data;if(d&&d.bp=='nout'&&e.source===X.gf.contentWindow&&NC&&NX&&NX.on)send(NC,'g',{from:MYID,d:d.d})});
setInterval(()=>{if(NX&&NX.on&&!X.playing)leave()},1000);
/* غرفة خاصة بكود */
function room(){if(!ME)return authShow('سجّل دخول عشان تلعب أونلاين');leave();nshow('<div class="ncol"><b>إنشاء غرفة</b><span>خد كود وابعته لصاحبك</span><button class="go" data-n="new">إنشاء</button></div><div class="ncol"><b>دخول غرفة</b><input id="ncode" inputmode="numeric" maxlength="6" placeholder="••••••"><button class="go" data-n="join">دخول</button></div>')}
function challenge(f){leave();const code=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
 nshow('<div class="ncol"><div class="nav2" style="background-image:url('+avIn(f.av)+')"></div><b>مستنيين '+esc(f.n)+'</b><span>اتبعتله التحدي…</span><div class="nspin"></div></div>');
 joinRoom(code,{host:true,inv:f.pid,wait:30000,failMsg:'صاحبك ما ردش على التحدي'});toUser(f.pid,{k:'inv',code})}
nbox.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;const n=b.dataset.n;
 if(n=='x')return leave();
 if(n=='cpu'){leave();return X.play('setup')}
 if(n.startsWith('acc')){const code=n.slice(3);nshow('<div class="ncol"><b>جاري الدخول…</b><div class="nspin"></div></div>');return joinRoom(code,{host:false,wait:12000,failMsg:'التحدي انتهى'})}
 if(n=='new'||n=='join'){const code=n=='new'?String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000):String((document.getElementById('ncode')||{}).value||'').trim();
  if(!/^\d{6}$/.test(code))return toast('اكتب كود من 6 أرقام');
  nshow('<div class="ncol">'+(n=='new'?'<b>ابعت الكود ده لصاحبك</b><b id="rc">'+code+'</b><span>الماتش هيبدأ أول ما يدخل</span>':'<b>جاري الدخول…</b>')+'<div class="nspin"></div></div>');
  joinRoom(code,{host:n=='new',wait:n=='join'?12000:0,failMsg:'الغرفة غير موجودة'})}});
nbox.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='ncode'){const b=nbox.querySelector('[data-n=join]');b&&b.click()}});


/* ---------- الدفع الحقيقي عبر Tebex ----------
   1) اللاعب يضغط شراء ← دالة tebex-checkout تعمل سلة في Tebex وترجع رابط الدفع
   2) بعد الدفع Tebex يبعت Webhook لدالة tebex-webhook فتسجّل الشراء في جدول purchases
   3) اللعبة تستلم المشتريات الجديدة (لحظياً أو عند الرجوع للصفحة) وتمنحها مرة واحدة بس */
let PBUSY=false,PCH=null;
async function claimPurchases(){if(!SB||!ME||PBUSY)return;PBUSY=true;
 try{const r=await withT(SB.rpc('claim_purchases'),10000);if(r.error)throw r.error;
  (r.data||[]).forEach(p=>{try{X.grantSku(p.sku)}catch(e){console.warn('منح الشراء',p.sku,e)}});
  if(r.data&&r.data.length)dirty()}
 catch(e){console.warn('استلام المشتريات',e)}PBUSY=false}
function startPurchaseWatch(){if(!SB||!ME||PCH)return;
 PCH=SB.channel('bp-pay-'+ME.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'purchases',filter:'user_id=eq.'+ME.id},()=>claimPurchases()).subscribe()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)claimPurchases()});
addEventListener('focus',()=>claimPurchases());
window.BP_IAP={async purchase(sku){
 if(!SB)return toast('مفيش اتصال · تأكد من الإنترنت'),false;
 if(!ME){toast('سجّل دخول الأول عشان مشترياتك تتحفظ في حسابك');authShow();return false}
 toast('جاري فتح صفحة الدفع…');
 try{const back=location.origin+location.pathname;
  const r=await withT(SB.functions.invoke('tebex-checkout',{body:{sku,back}}),20000);
  if(r.error||!r.data||!r.data.url)throw (r.error||new Error((r.data&&r.data.error)||'no url'));
  location.href=r.data.url}
 catch(e){console.warn('الدفع',e);toast('تعذّر فتح صفحة الدفع · حاول تاني')}
 return false}};
if(/[?&]paid=1/.test(location.search)){toast('شكراً! مشترياتك هتوصل خلال ثواني');try{history.replaceState(null,'',location.pathname)}catch(_){}}

/* ---------- واجهة يستخدمها shell.js ---------- */
window.BPN={ready:()=>!!SB,quick,room,drawFriends:()=>drawFriends(),dirty,rename,logout,login:()=>authShow(),account:()=>ME?{email:ME.email,pid:ST.pid}:null,loggedIn:()=>!!ME,
 send(ch,t){if(ch=='m'&&NC&&NX&&NX.on)send(NC,'c',{from:MYID,t:String(t).slice(0,120)})},
 onResult(){dirty()}};
boot();
})();
