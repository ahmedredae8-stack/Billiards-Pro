/* boot.js — يحمّل ملفات الأصول ومحرك اللعبة (assets/game.json) — الصور والأصوات ملفات عادية في assets/img و assets/sounds ثم يشغّل الواجهة والأونلاين */
(function(){
 const bar=document.getElementById('ldbar');
 const files={assets:'assets/assets.json',avatars:'assets/avatars.json',frames:'assets/frames.json',ballPreviews:'assets/ball-previews.json'};
 const get=(u,t)=>fetch(u,{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return t?r.text():r.json()});
 const keys=Object.keys(files);let n=0;const step=()=>{n++;bar&&bar.style.setProperty('--p',Math.round(n/(keys.length+1)*8))};
 const load=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.body.appendChild(s)});
 Promise.all([...keys.map(k=>get(files[k]).then(v=>{step();return[k,v]})),get('assets/game.json').then(v=>{step();return['game',v]})])
  .then(list=>{window.__BP=Object.fromEntries(list);return load('js/shell.js')})
  .then(()=>load('js/online.js'))
  .catch(e=>{console.error(e);const d=document.createElement('div');d.style.cssText='position:fixed;inset:auto 0 30px 0;text-align:center;color:#fff;font:700 18px Cairo,Arial;z-index:9999';d.textContent='تعذّر تحميل ملفات اللعبة · افتحها من سيرفر (مش بالضغط المزدوج على الملف) وتأكد من الاتصال';document.body.appendChild(d)});
})();
