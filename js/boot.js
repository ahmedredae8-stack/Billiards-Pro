/* boot.js — يحمّل ملفات اللعبة بالتوازي ويشغّل الواجهة فوراً، وبعدها مكتبة الأونلاين في الخلفية (من غير ما تعطّل التحميل) */
(function(){
 const bar=document.getElementById('ldbar');
 /* تنسيق شاشة الدخول + اتصال مبكر بالسيرفرات */
 [['stylesheet','css/auth.css'],['preconnect','https://cdn.jsdelivr.net'],['preconnect',(window.BP_CONFIG&&BP_CONFIG.SUPABASE_URL)||'']].forEach(([r,h])=>{if(!h)return;const l=document.createElement('link');l.rel=r;l.href=h;if(r=='preconnect')l.crossOrigin='';document.head.appendChild(l)});
 const files={assets:'assets/assets.json',avatars:'assets/avatars.json',frames:'assets/frames.json',ballPreviews:'assets/ball-previews.json'};
 const get=(u,t)=>fetch(u,{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return t?r.text():r.json()});
 const keys=Object.keys(files);let n=0;const step=()=>{n++;bar&&bar.style.setProperty('--p',Math.round(n/(keys.length+1)*8))};
 const load=(src,ms)=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;let t=ms?setTimeout(()=>no(new Error('timeout '+src)),ms):0;s.onload=()=>{clearTimeout(t);ok()};s.onerror=()=>{clearTimeout(t);no(new Error(src))};document.body.appendChild(s)});
 /* مكتبة Supabase تبدأ تنزل من أول لحظة، بالتوازي مع ملفات اللعبة */
 const sb=window.supabase?Promise.resolve():load('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js',12000).catch(e=>console.warn('Supabase',e));
 Promise.all([...keys.map(k=>get(files[k]).then(v=>{step();return[k,v]})),get('assets/game.json').then(v=>{step();return['game',v]})])
  .then(list=>{window.__BP=Object.fromEntries(list);return load('js/shell.js')})
  .then(()=>sb)
  .then(()=>load('js/online.js'))
  .catch(e=>{console.error(e);const d=document.createElement('div');d.style.cssText='position:fixed;inset:auto 0 30px 0;text-align:center;color:#fff;font:700 18px Cairo,Arial;z-index:9999';d.textContent='تعذّر تحميل ملفات اللعبة · افتحها من سيرفر (مش بالضغط المزدوج على الملف) وتأكد من الاتصال';document.body.appendChild(d)});
})();
