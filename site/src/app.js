// shosho dz: the shop. The owner's platform is a second file (adm.js), loaded only after login.
{let k=0;addEventListener('error',e=>{if(k++||!/\/(app|adm)\.js/.test(e.filename||''))return;const b=(navigator.userAgent.match(/(?:Chrome|Version)\/\d+/)||[''])[0];fetch('/api/ev',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({x:(e.message+' @'+e.lineno+':'+e.colno).slice(0,200),b})}).catch(()=>{})})}
/* older phones */
if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
if(![].at)Array.prototype.at=String.prototype.at=function(i){i=Math.trunc(i)||0;return this[i<0?i+this.length:i]};
if(!window.HTMLDialogElement){const E=HTMLElement.prototype;E.showModal=function(){this.setAttribute('open','');this.classList.add('odl')};E.close=function(v){if(v!==undefined)this.returnValue=v;if(!this.hasAttribute('open'))return;this.removeAttribute('open');this.dispatchEvent(new Event('close'))}}
if(!(window.CSS&&CSS.supports&&CSS.supports('selector(:has(a))'))){const f=()=>document.querySelectorAll('.opt input').forEach(i=>{const c=i.parentNode.classList;c.toggle('on',i.checked);c.toggle('no',i.disabled)});document.addEventListener('change',f);new MutationObserver(f).observe(document.body,{childList:true,subtree:true})}
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let D=JSON.parse($('#data').textContent);
const SRV=!!D.srv,own=()=>{try{return !!localStorage.own}catch{return false}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* ---------- basics ---------- */
const LET=['S','M','L','XL','XXL','3XL','4XL','5XL'],TYPES={let:LET,num:['30','31','32','33','34','36','38','40'],shoe:['40','41','42','43','44','45'],sock:["2-4", "24-28", "29-33", "34-38", "36-41", "39-42"],age:['0-1 سنة','2-3 سنوات','4-5 سنوات','6-7 سنوات','8-9 سنوات','10-11 سنة','12-13 سنة'],kshoe:['24','25','26','27','28','29','30','31','32','33','34','35'],one:['مقاس واحد']},TN={let:'S إلى 5XL',num:'أرقام السراويل',shoe:'أحذية الكبار',age:'أعمار الأطفال',kshoe:'أحذية الأطفال',sock:'مقاسات الجوارب',one:'مقاس واحد (بلا مقاسات)'},ONE='مقاس واحد',DEF={shosho:'one',acc:'one',socks:'sock',baby:'one'},HX={"أحمر": "#d5202b", "أسود": "#1b191d", "بيج": "#dcc09a", "فوشي": "#e6126f", "أخضر": "#147a48", "قهوي": "#6a3a20", "أصفر": "#f7bd16", "أبيض": "#ffffff", "ليلا": "#b496e6", "أزرق": "#1f4fc4", "سماوي": "#8fcaf0", "وردي": "#ff9cc4", "برتقالي": "#f0742a", "رمادي": "#9a9a9a", "ذهبي": "#d9a441", "نعناعي": "#93dcc0"};
const WIL='أدرار،الشلف،الأغواط،أم البواقي،باتنة،بجاية،بسكرة،بشار،البليدة،البويرة،تمنراست،تبسة،تلمسان،تيارت،تيزي وزو،الجزائر،الجلفة،جيجل،سطيف،سعيدة،سكيكدة،سيدي بلعباس،عنابة،قالمة،قسنطينة،المدية،مستغانم،المسيلة،معسكر،ورقلة،وهران،البيض،إليزي،برج بوعريريج،بومرداس،الطارف،تندوف،تيسمسيلت،الوادي،خنشلة،سوق أهراس،تيبازة،ميلة،عين الدفلى،النعامة،عين تموشنت،غرداية،غليزان،تيميمون،برج باجي مختار،أولاد جلال،بني عباس،عين صالح،عين قزام،تقرت،جانت،المغير،المنيعة،أفلو،بريكة،القنطرة،بئر العاتر،العريشة،قصر الشلالة،عين وسارة،مسعد،قصر البخاري،بوسعادة،الأبيض سيدي الشيخ'.split('،');
const num=v=>{const n=parseFloat(String(v??'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[^\d.]/g,''));return isFinite(n)?n:null};
const grp=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const cash=n=>n==null?'السعر عند الطلب':`<bdi>${grp(n)}</bdi> ${esc(D.store.cur)}`,cashT=n=>n==null?'يؤكَّد':String(Math.round(n))+' '+D.store.cur;
const P=id=>D.products.find(p=>p.id===id),live=()=>D.products.filter(p=>!p.hide),sizes=p=>Object.keys(p.stock),left=(p,z)=>p.stock[z]!==0,any=p=>sizes(p).some(z=>left(p,z));
const pic=(p,i=0,x='')=>p.img?.[i]?`<img src="${esc(p.img[i])}" alt="${i?'':esc(p.name)}" width="448" height="560" ${x||'loading="lazy"'} decoding="async">`:'';
const DEP=id=>D.deps.find(d=>d.id===id),DV=()=>D.deps.filter(d=>inDep(d.id).length),inDep=d=>live().filter(p=>!d||p.dep===d),kinds=d=>[...new Set(inDep(d).map(p=>p.cat).filter(Boolean))].slice(0,4).join('، ')||'قريباً',first=()=>live().length===1?'#p-'+live()[0].id:'#shop',sz=(z,x='المقاس ')=>z===ONE?'':x+z;
const tel=s=>{let t=String(s||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/\D/g,'').replace(/^00/,'');return D.store.dz&&/^0\d{9}$/.test(t)?'213'+t.slice(1):t};
const okTel=s=>{const t=tel(s);return D.store.dz?/^213[567]\d{8}$/.test(t):t.length>7&&t.length<16};
const web=u=>/^https:\/\//.test(u||'')?u:'';
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),4200)};
const ask=(m,yes)=>new Promise(r=>{const d=$('#dlg');d.innerHTML=`<p style="margin-bottom:18px">${esc(m)}</p><div class="row"><button class="btn go" value="y">${esc(yes)}</button><button class="btn" value="n">رجوع</button></div>`;d.onclick=e=>{const b=e.target.closest('button');if(b)d.close(b.value)};d.addEventListener('close',()=>r(d.returnValue==='y'),{once:true});d.returnValue='';d.showModal()});
const copy=async(t,m)=>{try{await navigator.clipboard.writeText(t);toast(m)}catch{toast('ما قدرناش ننسخ. حدّد النص وانسخه بيدك.')}};
/* ---------- hosted shop: server calls, delivery by wilaya, Facebook pixel ---------- */
const api=async(m,u,b)=>{const raw=b instanceof Blob;let r;try{r=await fetch('/api'+u,{method:m,headers:b?{'content-type':raw?b.type:'application/json'}:{},body:b?raw?b:JSON.stringify(b):undefined})}catch{throw Object.assign(new Error('ما كاش اتصال. تأكد من الأنترنت وأعد المحاولة.'),{code:'net'})}
 const j=await r.json().catch(()=>({}));if(r.status===401&&can){can=false;manage()}if(!r.ok)throw Object.assign(new Error(j.msg||'وقع مشكل. أعد المحاولة.'),{code:j.code||'err'});return j};
const wn=()=>WIL.indexOf(S.f.wil)+1;
const pv=(L,x={})=>({content_type:'product',content_ids:L.map(l=>l.id),contents:L.map(l=>({id:l.id,quantity:l.n||1})),value:L.reduce((a,l)=>a+(P(l.id)?.price||0)*(l.n||1),0),currency:'DZD',...x});
/* events: each one goes to the browser pixel and to our server (which passes it to Meta), with one shared id so Meta counts it once */
const pxs=()=>D.store.pixels||(D.store.pixel?[{id:D.store.pixel,name:'فيسبوك',on:true}]:[]),pxa=()=>pxs().filter(p=>p.on!==false&&/^\d{10,20}$/.test(p.id));
function pxOn(){if(window.fbq||!SRV||!pxa().length)return;const q=window.fbq=window._fbq=function(){q.callMethod?q.callMethod(...arguments):q.queue.push(arguments)};q.push=q;q.loaded=true;q.version='2.0';q.queue=[];q.disablePushState=true;for(const p of pxa()){q('set','autoConfig',false,p.id);q('init',p.id)}const e=document.createElement('script');e.async=true;e.onerror=()=>{PS='no';pxpan()};e.src='https://connect.facebook.net/en_US/fbevents.js';document.head.append(e)}
const DOT='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1d7d4f"/><path d="m6.500 12.500 4 4 7-8" fill="none" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PL = [];
let PS = "";
try {
  if (SRV && /[?&]pxtest=1/.test(location.search)) sessionStorage.pxt = "1";
} catch {
}
const pxt = () => {
  try {
    return sessionStorage.pxt === "1";
  } catch {
    return false;
  }
}, pxu = () => {
  const p = P(D.store.hero) || live()[0];
  return location.origin + "/p/" + (p ? p.id : "") + "?pxtest=1";
};
function pxlog(n, id) {
  PL.push({ n, id, ok: false });
  if (PL.length > 30) PL.shift();
  pxpan();
}
function pxpan() {
  if (!pxt()) return;
  let e = $("#pxp");
  if (!e) {
    e = document.createElement("aside");
    e.id = "pxp";
    e.setAttribute("aria-label", "تجريب البيكسل");
    document.body.append(e);
  }
  e.innerHTML = `<div class="row sp"><b>تجريب البيكسل</b><button data-a="pxend">كمّلت</button></div>${PS === "no" ? '<p class="err">هذا المتصفح راه حابس فيسبوك. نحّي مانع الإعلانات، ولا جرّب بـ Chrome.</p>' : `<ul>${PL.slice(-5).map((x) => `<li>${x.ok ? DOT : "<i></i>"}<span dir="ltr">${x.n}</span><small>${x.ok ? "خرج لميتا" : "يستنى"}</small></li>`).join("") || "<li>نستناو أول حدث…</li>"}</ul>`}`;
}
let rf = "";
const atForm = () => {
  if (!SRV || !cur || rf === cur.id || own()) return;
  rf = cur.id;
  evp({ f: 1 });
};
const evp = (b) => fetch("/api/ev", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b), keepalive: true }).catch(() => {
});
const once = (k) => {
  try {
    if (sessionStorage["h" + k]) return [];
    sessionStorage["h" + k] = "1";
  } catch {
  }
  return [k];
}, H = { PageView: () => once("v"), ViewContent: (d) => [...once("s"), ...once("s:" + d.content_ids[0])], InitiateCheckout: () => once("c") };
function px(n, d = {}, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10)) {
    if (window.fbq) {
    window.fbq("track", n, d, { eventID: id });
    pxlog(n, id);
  }
  if (SRV && n !== "Purchase") evp({ n, id, c: d.contents?.map((x) => [x.id, x.quantity]), s: d.search_string, h: own() ? [] : H[n]?.(d) || [], own: own() ? 1 : 0, t: pxt() ? 1 : 0 });
}
const gone = /* @__PURE__ */ new Set(), TR = /^https:\/\/www\.facebook\.com\/(privacy_sandbox\/|)?tr/;
let gt, rch;
const flush = () => {
  if (gone.size) {
    evp({ br: [...gone].slice(0, 20) });
    gone.clear();
  }
}, reach = () => rch ??= fetch("https://www.facebook.com/tr/?reach=1", { mode: "no-cors", credentials: "omit" }).then(() => true, () => false);
const trr = (url) => {
  const u = new URL(url).searchParams, id = u.get("eid"), ev = u.get("ev");
  return u.has("reach") ? null : PL.find((y) => !y.ok && (id ? y.id === id : !ev || y.n === ev));
};
const trok = (url) => {
  const r = trr(url);
  if (!r) return;
  r.ok = true;
  gone.add(r.id);
  pxpan();
  clearTimeout(gt);
  gt = setTimeout(flush, 2500);
};
if (SRV) {
  const I = window.Image, F = function(w, h) {
    const i = new I(w, h);
    i.addEventListener("load", () => {
      if (TR.test(i.src)) trok(i.src);
    });
    return i;
  };
  F.prototype = I.prototype;
  window.Image = F;
  if (window.PerformanceObserver) try {
    new PerformanceObserver((l) => {
      for (const x of l.getEntries()) if (TR.test(x.name)) setTimeout(() => {
        if (trr(x.name)) reach().then((y) => {
          if (y) trok(x.name);
        });
      }, 3e3);
    }).observe({ type: "resource", buffered: true });
  } catch {
  }
}
if (SRV && pxt()) reach().then((y) => {
  if (!y) {
    PS = "no";
    pxpan();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) flush();
});
{
  const f = SRV && new URLSearchParams(location.search).get("fbclid");
  if (f && /^[\w-]{10,500}$/.test(f) && !new RegExp("_fbc=[^;]*\\." + f + "(;|$)").test(document.cookie)) document.cookie = `_fbc=fb.1.${Date.now()}.${f}; Path=/; Max-Age=7776000; SameSite=Lax; Secure`;
}
let ic=false;const began=()=>{if(ic)return;ic=true;const L=items();if(L.length)px('InitiateCheckout',pv(L,{num_items:L.reduce((a,l)=>a+l.n,0)}))};
/* a started order with a valid phone is kept, so the shop can call back (off: settings, «صفحة الطلب») */
let dt=0,ds='';const abon=()=>SRV&&!D.store.noab,sid=()=>{try{return sessionStorage.sid||(sessionStorage.sid=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join(''))}catch{return''}};
function dsend(){clearTimeout(dt);dt=0;if(!abon()||!$('#o-phone')||!okTel(S.f.phone)||!items().length)return;const b=JSON.stringify({sid:sid(),name:S.f.name,phone:S.f.phone,w:wn(),com:S.f.com,addr:S.f.addr,ship:S.f.ship||'home',items:items(),site:$('#o-site')?.value});if(b===ds)return;ds=b;fetch('/api/draft',{method:'POST',headers:{'content-type':'application/json'},body:b,keepalive:true}).catch(()=>{ds=''})}
const dlater=()=>{if(abon()){clearTimeout(dt);dt=setTimeout(dsend,1500)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dt)dsend()});
const CO={};
async function coms(){const s=$('#o-com');if(!SRV||!s||s.tagName!=='SELECT')return;const w=wn();if(!w){s.disabled=true;s.innerHTML='<option value="">خيري الولاية أولاً</option>';return}
 if(!CO[w]){s.disabled=true;s.innerHTML='<option value="">نحمّل البلديات…</option>';try{CO[w]=(await api('GET','/communes?w='+w)).list}catch{if($('#o-com')===s&&wn()===w)s.outerHTML='<input id="o-com" data-f="com">';return}}
 if($('#o-com')!==s||wn()!==w)return;const L=S.f.ship==='desk'&&CO[w].some(c=>c[1]!=null)?CO[w].filter(c=>c[1]):CO[w];if(!L.some(c=>c[0]===S.f.com))S.f.com='';
 s.disabled=!L.length;s.innerHTML=`<option value="">${L.length?S.f.ship==='desk'&&L.length<CO[w].length?'خيري المكتب':'خيري البلدية':'ما كاش مكتب في هذه الولاية'}</option>`+L.map(c=>`<option dir="ltr"${c[0]===S.f.com?' selected':''}>${esc(c[0])}</option>`).join('');keep()}
const S={cart:[],f:{},dep:'',cat:'',q:'',fs:'',so:'',pick:{},fav:[],seen:[],last:null};
try{const o=JSON.parse(localStorage.shosho1||'{}');S.cart=(o.cart||[]).filter(l=>P(l.id));S.f=o.f||{};S.fav=(o.fav||[]).filter(P);S.seen=(o.seen||[]).filter(P);S.last=o.last||null}catch{}
const keep=()=>{try{localStorage.shosho1=JSON.stringify({cart:S.cart,f:S.f,fav:S.fav,seen:S.seen,last:S.last})}catch{}};

/* ---------- home ---------- */
const dot=c=>HX[c]?`<i class="dot" style="--c:${HX[c]}"></i>`:'';const CX={'فضي':'#c9cdd3','مرجاني':'#f4605c','ذهبي فاتح':'#e8d3a0','وردي فاتح':'#ffd6e8','أزرق بنفسجي':'#8f9be8','بيج رمادي':'#c9bfae','بني':'#7a4a2c','موف':'#b496e6','كريمي':'#f7edd8','قرميدي':'#b5532a','رمادي':'#9a9aa2','جينز':'#5f86b8','شفاف':'#eef2f2','وذهبي':'#d9b45a','وأحمر':'#d5202b','ووردي':'#ff9cc4','وموف':'#b496e6','وبيج':'#dcc09a'},cof=w=>HX[w]||CX[w]||(w?.[0]==='و'&&HX[w.slice(1)])||'';
const cdot=c=>{const w=c.split(' '),x=CX[c]||cof(w[0]),y=w[1]?.[0]==='و'?cof(w[1]):'';return x?`<i class="dot" style="--c:${x}${y?`;background:linear-gradient(90deg,${x} 50%,${y} 50%)`:''}"></i>`:''};
const cdots=p=>{const D=p.colors.map(cdot);return D.every(Boolean)?0:p.colors.length>1?`<span class="nv">${p.colors.length} أشكال</span>`:`<span class="nv">${esc(p.colors[0])}</span>`};
const off=p=>p.was>p.price?Math.round((1-p.price/p.was)*100):0,ci=(p,c)=>p.cimg?.[p.colors.indexOf(c)]??0;
const IC={heart:'M13 23S3 17 3 9.500A5.500 5.500 0 0 1 13 7a5.500 5.500 0 0 1 10 2.500C23 17 13 23 13 23z',share:'M13 16V3M8 7l5-5 5 5M5 12v11h16V12',box:'M3 8l10-5 10 5v11l-10 5-10-5zM3 8l10 5 10-5M13 13v11',user:'M13 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM3 24c0-5 4-8 10-8s10 3 10 8',exit:'M11 3H4v20h7M10 13h13M18 8l5 5-5 5',list:'M5 2h16v22H5zM9 8h8M9 13h8M9 18h5',chat:'M3 23l2-6a10 10 0 1 1 4 4zM9 12h.01M13 12h.01M17 12h.01',cart:'M2 3h4l3 14h12l3-10H7M10.500 22h.01M19.500 22h.01',home:'M3 12 13 3l10 9v11h-7v-7h-6v7H3z',cat:'M3 3h8v8H3zM15 3h8v8h-8zM3 15h8v8H3zM15 15h8v8h-8z',call:'M6 3h4l2 6-3 2c1 3 3 5 6 6l2-3 6 2v4c0 2-1 3-3 3C11 23 3 15 3 6c0-2 1-3 3-3z',cash:'M2 6h22v14H2zM2 11h22M6 16h5',car:'M1 6h14v13H1zM15 10h5l5 5v4H15M5 19a2.500 2.500 0 1 0 5 0M17 19a2.500 2.500 0 1 0 5 0',pin:'M13 24s8-8 8-14a8 8 0 0 0-16 0c0 6 8 14 8 14zM13 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',ok:'M13 2 23 6v7c0 6-5 9-10 11C8 22 3 19 3 13V6zM8 13l4 4 6-8'},ico=k=>`<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const money=n=>n==null?'<small>السعر عند الطلب</small>':`<bdi>${grp(n)}</bdi><small>${esc(D.store.cur)}</small>`;
const hrt=p=>{const on=S.fav.includes(p.id);return `<button class="hrt" data-a="fav" data-v="${esc(p.id)}" aria-pressed="${on}" aria-label="المفضلة: ${esc(p.name)}">${ico('heart')}</button>`};
const LV='<i class="leaf"></i><i class="leaf r"></i>',calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const card=p=>`<div class="cw">${hrt(p)}<a class="card" href="#p-${esc(p.id)}"><div class="ph dr">${LV}${pic(p,S.col&&p.colors?.includes(S.col)?ci(p,S.col):0)}${!any(p)?'<span class="tag">نفد</span>':p.demo&&can?'<span class="tag">نموذج</span>':''}${off(p)?`<span class="off" dir="ltr">-${off(p)}%</span>`:''}</div><h3>${esc(p.name)}</h3></a>${p.colors?.length>1?`<div class="dots">${cdots(p)||p.colors.map(c=>`<button data-a="sw" data-v="${esc(p.id)}" data-c="${esc(c)}" aria-label="شوفي ${esc(p.name)} بلون ${esc(c)}" title="${esc(c)}">${cdot(c)}</button>`).join('')}</div>`:'<div class="dots"></div>'}<div class="buy"><div class="price">${money(p.price)}${off(p)?`<span class="was"><bdi>${grp(p.was)}</bdi></span>`:''}</div>${any(p)?`<button class="plus" data-a="qv" data-v="${esc(p.id)}" aria-label="زيدي ${esc(p.name)} للسلة">${ico('cart')}</button>`:''}</div></div>`;
/* every card sits behind two doors. Open is the normal state: they are shut here and swing open as the card comes into view */
let seenD=new Set(),atD='';
const dIO=window.IntersectionObserver&&new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{dIO.unobserve(e.target);setTimeout(()=>e.target.classList.remove('shut'),200+i*130)}),{threshold:.35});
function doors(){if(!dIO||calm())return;if(atD!==location.hash){atD=location.hash;seenD=new Set()}$$('.ph.dr:not([data-d])').forEach(e=>{e.dataset.d=1;const k=e.closest('a').getAttribute('href');if(seenD.has(k))return;seenD.add(k);e.classList.add('shut');dIO.observe(e)})}
document.addEventListener('click',e=>{const a=e.target.closest('a.card'),d=a&&a.querySelector('.ph.dr');if(!d||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||calm())return;e.preventDefault();if(d.classList.contains('go'))return;d.classList.remove('shut');d.classList.add('go');setTimeout(()=>{d.classList.remove('go');location.hash=a.getAttribute('href')},420)});
const rail=(t,L,to)=>L.length?`<section class="blk"><div class="bh"><h2>${t}</h2>${to?`<a href="${to}">شوفي الكل</a>`:''}</div><div class="rail" tabindex="0" aria-label="${esc(t)}">${L.map(card).join('')}</div></section>`:'';
const catsOf=()=>D.deps.flatMap(d=>[...new Set(inDep(d.id).map(p=>p.cat))].map(c=>({d:d.id,c,p:inDep(d.id).find(p=>p.cat===c)})));
let QV=null;
function quick(p){px('ViewContent',pv([{id:p.id}],{content_name:p.name}));const f=sizes(p).filter(z=>left(p,z));QV={p,size:f.length===1?f[0]:'',color:p.colors?.[0]||''};const rad=(k,L,on)=>`<div class="opt">${L.map((c,i)=>`<label><input type="radio" name="q${k}" id="q${k}-${i}" data-q="${k}" value="${esc(c)}"${c===on?' checked':''}${k==='size'&&!left(p,c)?' disabled':''}><span>${k==='color'?dot(c):''}${esc(c)}</span></label>`).join('')}</div>`;
 $('#qv').innerHTML=`<button class="x" data-a="shut" aria-label="غلق">×</button><div class="qv">${pic(p,0,'id="qimg"')}<div><h2 style="font-size:26px">${esc(p.name)}</h2><div class="price" style="font-size:24px">${cash(p.price)}</div><p>${esc(p.desc)}</p>${p.colors?.length?`<fieldset><legend>اللون</legend>${rad('color',p.colors,QV.color)}</fieldset>`:''}${sizes(p).join()===ONE?'':`<fieldset><legend>المقاس</legend>${rad('size',sizes(p),QV.size)}</fieldset>`}<p class="err" id="qerr" hidden></p><button class="btn go big" data-a="qadd">زيدي للسلة</button><a href="#p-${esc(p.id)}" data-a="shut">شوفي كل التفاصيل</a></div></div>`;$('#qv').showModal()}
function menu(){$('#menu').innerHTML=`<button class="x" data-a="shut" aria-label="غلق">×</button><span class="logo">${esc(D.store.name)}</span><nav>${isOwn()?ordA(false):''}${DV().map(d=>`<a href="#d-${esc(d.id)}" data-a="shut"><img src="${esc(d.img)}" alt="">${esc(d.title)}</a>`).join('')}<a href="#shop" data-a="shut">كل السلع والبحث</a><a href="#how" data-a="shut">طريقة الطلب</a>${SRV?'<a href="#track" data-a="shut">تتبّع الطلب</a>':''}<a href="#fav" data-a="shut">المفضلة</a><a href="#cart" data-a="shut">السلة</a>${accA(1)}</nav>`;$('#menu').showModal()}
function grid(){let L=inDep(S.dep).filter(p=>(!S.cat||p.cat===S.cat)&&(!S.col||p.colors?.includes(S.col))&&(!S.fs||p.stock[S.fs]!==undefined&&left(p,S.fs))&&(!S.q||(p.name+' '+p.cat+' '+(DEP(p.dep)?.title||'')+' '+(p.desc||'')+' '+(p.colors||[]).join(' ')).includes(S.q)));
 if(!S.dep&&!S.so){const g=D.deps.map(d=>L.filter(p=>p.dep===d.id)),m=[];for(let i=0;m.length<L.length&&i<L.length;i++)for(const x of g)x[i]&&m.push(x[i]);L=m}
 if(S.so)L=[...L].sort((a,b)=>(a.price??1e12)-(b.price??1e12)),S.so==='dn'&&L.reverse();
 $('#grid').innerHTML=L.map(card).join('');if(!inDep(S.dep).length)$('#grid').innerHTML='<div class="empty" style="grid-column:1/-1"><h3>سلع هذا القسم جاية قريباً</h3>'+(live().length?`<a class="btn" href="${esc(first())}">${live().length===1?'شوف '+esc(live()[0].name):'شوف كل السلع'}</a>`:'')+'</div>';else if(!L.length)$('#grid').innerHTML='<div class="empty" style="grid-column:1/-1"><h3>ما لقيناش سلعة بهذه الاختيارات</h3><button class="btn" data-a="clear">شوفي كل السلع</button></div>';
 $('#deps').innerHTML=[{id:'',name:'الكل'},...DV()].map(d=>`<a href="#${d.id?'d-'+esc(d.id):'shop'}" ${d.id===S.dep?'aria-current="true"':''}>${esc(d.name)}</a>`).join('');
 $('#cats').innerHTML=S.dep?['',...new Set(inDep(S.dep).map(p=>p.cat))].map(c=>`<button data-a="cat" data-v="${esc(c)}" aria-pressed="${c===S.cat}">${esc(c||'كل الأصناف')}</button>`).join(''):'';$('#cats').hidden=!S.dep||new Set(inDep(S.dep).map(p=>p.cat)).size<2;$('#sample').hidden=!can||!inDep(S.dep).some(p=>p.demo);doors()}
const newN=()=>(O||[]).filter(o=>o.st===ST[0]).length,isOwn=()=>can||SRV&&own(),ordA=(on,ic='')=>{const n=newN();return `<a href="#orders" data-a="ords" ${on?'aria-current="page"':''}>${ic}<span>الطلبات</span><b class="nw"${n?'':' hidden'}>${n}</b></a>`},nws=()=>{const n=newN();$$('.nw').forEach(e=>{e.textContent=n;e.hidden=!n})};
const accA=m=>!SRV||can===null?'':can?(!m&&isM()?'<a href="#home" id="vs">شوف الموقع</a>':'')+`<button data-a="out">${ico('exit')}<span>${!m&&isM()?'خروج':'تسجيل الخروج'}</span></button>`:`<a href="#orders"${m?' data-a="shut"':''}>${ico('user')}<span>تسجيل الدخول</span></a>`;
function nav(){$('#acc').innerHTML=accA();const h=location.hash,W=D.fees?Object.values(D.fees).filter(f=>f&&(f[0]!=null||f[1]!=null)).length:0;
 document.body.classList.toggle('pp',!!cur);$('#nav2').innerHTML=`<a href="#home" ${!S.dep&&!S.all&&!$('#home').hidden?'aria-current="page"':''}>الرئيسية</a>`+(isOwn()?ordA(isM()):'')+DV().map(d=>`<a href="#d-${esc(d.id)}" ${S.dep===d.id?'aria-current="page"':''}>${esc(d.name)}</a>`).join('')+'<a href="#shop">كل السلع</a><a href="#how">طريقة الطلب</a>'+(SRV?`<a href="#track" ${h==='#track'?'aria-current="page"':''}>تتبّع الطلب</a>`:'')+`<a href="#fav" ${h==='#fav'?'aria-current="page"':''}>المفضلة</a>`;
 $('#strip').classList.toggle('shut',!!D.store.closed);$('#strip').textContent=D.store.closed?shut():D.store.ann||[D.store.pay&&'الدفع عند الاستلام',W&&`التوصيل لـ ${W} ولاية`].filter(Boolean).join('، ')||D.store.name;
 const t=(to,k,n,on,x='')=>`<a href="${to}" ${on?'aria-current="page"':''}>${ico(k)}<span>${n}</span>${x}</a>`,n=S.cart.reduce((a,l)=>a+l.n,0),w=D.store.phone||D.store.wa;
 $('#tabbar').innerHTML=t('#home','home','الرئيسية',!h||h==='#home')+(isOwn()?ordA(isM(),ico('list')):'')+`<button data-a="menu">${ico('cat')}<span>الأقسام</span></button>`+(isOwn()?'':t('#fav','heart','المفضلة',h==='#fav',S.fav.length?`<b>${S.fav.length}</b>`:''))+t('#cart','cart','السلة',h==='#cart',n?`<b>${n}</b>`:'')+(D.store.wa?`<a href="https://wa.me/${tel(D.store.wa)}" target="_blank" rel="noopener">${ico('chat')}<span>واتساب</span></a>`:w?`<a href="tel:+${tel(w)}">${ico('call')}<span>اتصلي</span></a>`:'')}
let bt;
function lead(){clearInterval(bt);const e=$('#lead');e.hidden=!!S.dep||!!S.all;if(e.hidden){e.innerHTML='';return}
 const min=x=>{const v=inDep(x).map(p=>p.price).filter(v=>v!=null);return v.length?Math.min(...v):null},B=[{t:D.store.title,s:D.store.sub,i:D.store.img,h:'#shop'},...D.deps.filter(d=>inDep(d.id).length).map(d=>({t:d.title,s:min(d.id)!=null?`ابتداءً من ${grp(min(d.id))} ${D.store.cur}`:kinds(d.id),i:d.img,h:'#d-'+d.id}))],W=[D.store.pay&&['cash','الدفع عند الاستلام','تخلّصي كي توصلك'],['car','للمنزل ولا للمكتب','السعر يبان قبل ما تأكدي'],D.fees&&['pin','طلب بلا حساب','الاسم، الهاتف والولاية برك'],['ok','نتصلو بيك','نأكدو الطلب قبل ما نبعثوه']].filter(Boolean),ch=live().filter(p=>p.price!=null&&p.price<=200&&any(p)),sale=live().filter(p=>off(p)&&any(p)).sort((a,b)=>off(b)-off(a));
 e.innerHTML=`<div class="ld"><aside class="side" aria-label="الأصناف">${DV().map(d=>`<div><a href="#d-${esc(d.id)}"><b>${esc(d.title)}</b></a>${catsOf().filter(x=>x.d===d.id).map(x=>`<button data-a="goc" data-d="${esc(x.d)}" data-v="${esc(x.c)}">${esc(x.c)}</button>`).join('')}</div>`).join('')}</aside>
<div class="ban"><div class="slides" id="slides" tabindex="0" aria-label="العروض والأقسام">${B.map((x,i)=>`<a class="sl c${i%4}" href="${esc(x.h)}"><div><h2>${esc(x.t)}</h2><p>${esc(x.s)}</p><span class="btn">تسوّقي دوكا</span></div><img src="${esc(x.i)}" alt="" ${i?'loading="lazy"':'fetchpriority="high"'} decoding="async"></a>`).join('')}</div><div class="pg">${B.map((_,i)=>`<button data-a="sl" data-v="${i}" aria-label="البنر ${i+1}" aria-current="${!i}"></button>`).join('')}</div></div></div>
<ul class="perks">${W.map(([k,t,s])=>`<li>${ico(k)}<div><b>${t}</b><span>${s}</span></div></li>`).join('')}</ul>
<nav class="circ" aria-label="تسوّقي بالصنف">${catsOf().map(x=>`<button data-a="goc" data-d="${esc(x.d)}" data-v="${esc(x.c)}"><i>${pic(x.p)}</i><span>${esc(x.c)}</span></button>`).join('')}</nav>
${rail('تخفيضات',sale)}${ch.length>2?rail(`كلش بـ 200 ${esc(D.store.cur)} وأقل`,ch):''}${S.seen.length>1?rail('شفتيهم من قبل',S.seen.map(P).filter(p=>p&&!p.hide)):''}`;
 const s=$('#slides'),at=()=>Math.round(Math.abs(s.scrollLeft)/s.clientWidth);s.onscroll=()=>$$('.pg button').forEach((b,i)=>b.setAttribute('aria-current',i===at()));let hold=false;for(const v of['pointerdown','keydown','focusin','wheel'])s.addEventListener(v,()=>hold=true,{passive:true});
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)bt=setInterval(()=>{if(!hold&&!document.hidden&&s.isConnected&&s.getBoundingClientRect().bottom>0)slide((at()+1)%B.length)},5000)}
const slide=i=>{const s=$('#slides');s.scrollTo({left:-i*s.clientWidth,behavior:'smooth'})};
function home(){const d=DEP(S.dep),LL=inDep(S.dep);lead();nav();
 $('#shoph').textContent=d?d.title:S.q?'نتائج البحث':S.all?'كل السلع':'اكتشفي السلع';$('.tools').hidden=LL.length<3;$('#deps').hidden=D.deps.filter(x=>inDep(x.id).length).length<2;$('#how').hidden=$('#faq').hidden=!!d||!!S.all;
 const all=[...new Set(LL.flatMap(p=>sizes(p).filter(z=>z!==ONE&&left(p,z))))],C=[...new Set(LL.flatMap(p=>p.colors||[]))].filter(c=>HX[c]);if(!all.includes(S.fs))S.fs='';if(!C.includes(S.col))S.col='';$('#fs').hidden=!all.length;$('#fs').innerHTML='<option value="">كل المقاسات</option>'+all.map(z=>`<option${z===S.fs?' selected':''}>${esc(z)}</option>`).join('');$('#cols').innerHTML=C.length>1?C.map(c=>`<button data-a="col" data-v="${esc(c)}" aria-pressed="${c===S.col}" aria-label="${esc(c)}" title="${esc(c)}">${dot(c)}</button>`).join(''):'';
 if(document.activeElement!==$('#q'))$('#q').value=S.q;$('#so').value=S.so;grid()}
/* ---------- order form, shared by the landing pages and the cart ---------- */
const val=k=>esc(S.f[k]||'');
const ways=()=>['home','desk'].filter(v=>!D.store.coship||D.store.coship===v),noway=i=>!!D.fees&&(!D.fees[i]||ways().every(v=>D.fees[i][v==='desk'?1:0]==null)),maxn=()=>Math.min(20,Math.max(1,D.store.comax||20));
const ships=()=>{const W=ways();if(!W.includes(S.f.ship||'home'))S.f.ship=W[0];return[['home','للمنزل'],['desk','لمكتب التوصيل']].filter(x=>W.includes(x[0])).map(([v,n])=>{const c=feeOf(v),no=!!D.fees?.[wn()]&&c==null;if(no&&W[1]&&(S.f.ship||'home')===v)S.f.ship=v==='home'?'desk':'home';return[v,n,c,no]}).map(([v,n,c,no])=>`<label><input type="radio" name="ship" id="o-${v}" data-f="ship" value="${v}"${(S.f.ship||'home')===v?' checked':''}${no?' disabled':''}><span>${n}${no?' · غير متوفر':c!=null?` · ${c?cash(c):'مجاني'}`:''}</span></label>`).join('')};
const shut=()=>D.store.cmsg||'المحل مغلوق دركا، ما نستقبلوش طلبات. نرجعو قريب.';
const extra=(s,er)=>{const a=SRV&&s.coaddr!=='off'?`<label class="f" id="o-adr"${S.f.ship==='desk'?' hidden':''}>العنوان، الحي أو الشارع${s.coaddr==='req'?'':' (اختياري)'}<input id="o-addr" data-f="addr" autocomplete="street-address" value="${val('addr')}">${er}</label>`:'',n=s.conote==='off'?'':`<label class="f">ملاحظة${s.conote==='req'?'':' (اختياري)'}<input id="o-note" data-f="note" value="${val('note')}">${er}</label>`;
 return a+n&&s.coaddr!=='req'&&s.conote!=='req'?`<details class="more" id="xtra"${S.f.addr||S.f.note?' open':''}><summary>زيدي ${a&&n?'العنوان ولا ملاحظة':a?'العنوان':'ملاحظة'} (اختياري)</summary><div class="xt">${a}${n}</div></details>`:a+n};
const form=btn=>{const s=D.store,er='<span class="err" hidden></span>';if(s.closed)return`<div class="todo"><p>${esc(shut())}</p></div>`;
 return`<div class="g2"><label class="f">الاسم واللقب<input id="o-name" data-f="name" autocomplete="name" value="${val('name')}"><span class="err" hidden></span></label><label class="f">رقم الهاتف<input id="o-phone" data-f="phone" type="tel" dir="ltr" style="text-align:right" autocomplete="tel" value="${val('phone')}"><span class="err" hidden></span>${abon()?'<small class="abn">إذا ما كمّلتيش الطلب، نقدرو نتصلو بيك نعاونوك.</small>':''}</label>
${D.store.dz||SRV?`<label class="f">الولاية<select id="o-wil" data-f="wil"><option value="">خيري الولاية</option>${(SRV?WIL.slice(0,58):WIL).map((w,i)=>`<option value="${w}"${SRV&&noway(i+1)?' disabled':S.f.wil===w?' selected':''}>${SRV?i+1+' - ':''}${w}${SRV&&noway(i+1)?' (ما نوصلوش)':''}</option>`).join('')}</select><span class="err" hidden></span></label>`:`<label class="f">المدينة<input id="o-wil" data-f="wil" value="${val('wil')}"><span class="err" hidden></span></label>`}${SRV?`<label class="f">البلدية<select id="o-com" data-f="com" disabled><option value="">خيري الولاية أولاً</option></select><span class="err" hidden></span></label>`:`<label class="f">البلدية أو العنوان<input id="o-com" data-f="com" autocomplete="street-address" value="${val('com')}"><span class="err" hidden></span></label>`}</div>
<fieldset><legend>التوصيل</legend><div class="opt" id="ships">${ships()}</div></fieldset>${extra(s,er)}${SRV&&(s.hc||D.adm?.codes?.some(c=>c.on!==false))?`<details class="more" id="cdb"${CD?' open':''}><summary>عندك كود تخفيض؟</summary><div class="cdr"><input id="o-code" dir="ltr" autocapitalize="characters" autocomplete="off" maxlength="20" aria-label="كود التخفيض" value="${esc(CD?.c||'')}"><button type="button" class="btn" data-a="code">طبّقي</button></div><p id="cdm" role="status" hidden></p></details>`:''}${SRV?'<input id="o-site" name="site" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">':''}<div class="sum" id="sum"></div><p class="err" id="oerr" hidden></p>
${SRV?'<button class="btn go big" id="send" data-a="send">'+esc(s.cobtn||'أكّدي الطلب')+'</button>':`<a class="btn go big" id="send" data-a="send" href="#cart" target="_blank" rel="noopener">${btn}</a>`}<div id="after" hidden></div>${D.store.pay?`<p class="s">${esc(D.store.pay)}</p>`:''}`};
/* the better of the quantity offer and the code, never both. Same rules on the server */
function calc(s,L,fee,code){if(!L.length||L.some(l=>l.price==null))return{sub:null,off:0,fee,total:null,why:''};const sub=L.reduce((a,l)=>a+l.price*l.n,0),n=L.reduce((a,l)=>a+l.n,0),q=(s.qty||[]).filter(t=>n>=t.n).sort((a,b)=>b.p-a.p)[0],ok=!!code&&sub>=(code.min||0);let off=q?Math.round(sub*q.p/100):0,why=off?'عرض العدد':'';
 if(ok&&code.t!=='s'){const c=code.t==='p'?Math.round(sub*code.v/100):code.v<sub?code.v:0;if(c>off){off=c;why='كود '+code.c}}if(s.free>0&&sub-off>=s.free||ok&&code.t==='s')fee=0;return{sub,off,fee,why,total:sub-off+(fee||0)}}
let CD=null;const cnow=()=>calc(D.store,items().map(l=>({price:P(l.id).price,n:l.n})),fee(),CD);
const qof=()=>{const Q=(D.store.qty||[]).filter(q=>q.n<=maxn());return Q.length?`<fieldset><legend>خوذي أكثر واربحي</legend><div class="opt qof">${[{n:1,p:0},...Q].map(q=>`<button type="button" data-a="qn" data-v="${q.n}" aria-pressed="${q.n===1}">${q.n===1?'حبة':q.n===2?'زوج حبات':q.n+' حبات'}${q.p?`<b dir="ltr">−${q.p}%</b>`:''}</button>`).join('')}</div></fieldset>`:''};
const items=()=>cur?[{id:cur.id,size:S.pick.size,color:S.pick.color,n:S.pick.n||1}]:S.cart;
const feeOf=(v,w=wn())=>(D.fees?D.fees[w]?.[v==='desk'?1:0]:v==='desk'?D.store.feeDesk:D.store.feeHome)??null,fee=()=>feeOf(S.f.ship);
const sub=L=>L.some(l=>P(l.id).price==null)?null:L.reduce((a,l)=>a+P(l.id).price*l.n,0);
function sum(){const e=$('#sum');if(!e)return;const c=cnow(),f=c.fee;e.innerHTML=`<div><span>السلع</span><span>${cash(c.sub)}</span></div>${c.off?`<div class="ofl"><span>تخفيض (${esc(c.why)})</span><span>−${cash(c.off)}</span></div>`:''}<div><span>التوصيل</span><span>${f==null?D.fees&&!wn()?'خيري الولاية':'يُحدَّد عند التأكيد':f?cash(f):'مجاني'}</span></div>${c.sub!=null?`<div class="t"><span>${f==null?'المجموع بلا التوصيل':'المجموع'}</span><span>${cash(c.total)}</span></div>`:''}`;
 const m=$('#cdm');if(m){m.hidden=!CD;m.className='';if(CD)m.textContent=CD.min>c.sub?`هذا الكود يخدم من ${cashT(CD.min)} لفوق`:CD.t!=='s'&&!c.why.startsWith('كود')?'عرض العدد أحسن ليك، خليناهولك':'تطبّق الكود'}
 const k=(D.store.qty||[]).map(q=>q.n).concat(1).filter(n=>n<=(S.pick.n||1)).sort((a,b)=>b-a)[0];$$('.qof [data-v]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===k))}
let ref='';
function message(){const L=items(),s=sub(L),f=fee();ref=ref||'DZ-'+Date.now().toString(36).slice(-6).toUpperCase();
 return [`طلب جديد من موقع ${D.store.name}`,`رقم الطلب: ${ref}`,'',...L.map(l=>`- ${P(l.id).name}${sz(l.size,' | المقاس ')}${l.color?' | '+l.color:''} | العدد ${l.n} | ${cashT(P(l.id).price)}`),'',`التوصيل: ${S.f.ship==='desk'?'لمكتب التوصيل':'للمنزل'}${f!=null?' ('+(f?cashT(f):'مجاني')+')':''}`,`المجموع: ${s==null?'يؤكَّد':cashT(s+(f||0))+(f==null?' (بلا التوصيل)':'')}`,'',`الاسم: ${S.f.name.trim()}`,`الهاتف: ${S.f.phone.trim()}`,`${D.store.dz?'الولاية':'المدينة'}: ${S.f.wil}`,`العنوان: ${S.f.com.trim()}`,...(S.f.note?.trim()?[`ملاحظة: ${S.f.note.trim()}`]:[]),'',`[${L.map(l=>[l.id,l.size,(P(l.id).colors||[]).indexOf(l.color),l.n].join('*')).join(';')}]`].join('\n')}
function check(){let bad=null;const set=(id,m)=>{const i=$('#'+id),s=i.parentNode.querySelector('.err');s.hidden=!m;s.textContent=m;i.setAttribute('aria-invalid',!!m);if(m&&!bad)bad=i};
 set('o-name',(S.f.name||'').trim().length<3?'اكتبي الاسم واللقب':'');set('o-phone',okTel(S.f.phone)?'':D.store.dz?'اكتبي رقم صحيح، مثل 0555000000':'اكتب رقم الهاتف كاملاً');set('o-wil',S.f.wil?'':'خيري الولاية');if($('#o-addr')&&D.store.coaddr==='req')set('o-addr',S.f.ship==='desk'||(S.f.addr||'').trim()?'':'اكتبي العنوان');if($('#o-note')&&D.store.conote==='req')set('o-note',(S.f.note||'').trim()?'':'اكتبي ملاحظة');set('o-com',(S.f.com||'').trim()?'':SRV?'خيري البلدية':'اكتبي البلدية أو العنوان');
 const o=$('#oerr'),m=cur&&!S.pick.size?'خيري المقاس أولاً':!items().length?'السلة فارغة':'';o.hidden=!m;o.textContent=m;if(cur&&!S.pick.size)bad=$('#sizesbox input:not(:disabled)')||bad;if(bad){bad.focus({preventScroll:true});(bad.closest('fieldset')||bad.parentNode).scrollIntoView({block:'center'})}return !bad&&!m}
async function order(b){if(!check()||b.disabled)return;began();clearTimeout(dt);dt=0;const L=items(),x=$('#oerr'),t=b.textContent;b.disabled=true;b.textContent='نبعثو الطلب…';x.hidden=true;
 const nr=()=>'DZ-'+[...crypto.getRandomValues(new Uint8Array(8))].map(n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');ref=ref||nr();
 try{const o={ref,name:S.f.name,phone:S.f.phone,w:wn(),com:S.f.com,addr:S.f.ship==='desk'?'':S.f.addr,ship:S.f.ship||'home',note:S.f.note,items:L,code:CD?.c,site:$('#o-site').value,sid:sid(),t:pxt()?1:0};let r;try{r=await api('POST','/order',o)}catch(e){if(e.code!=='ref')throw e;o.ref=ref=nr();r=await api('POST','/order',o)}
  if(!r.dup)px('Purchase',pv(L,r.total?{value:r.total-(r.fee||0)}:{}),r.ref);CD=null;done(r,L)}catch(e){dlater();if(e.code==='code'){CD=null;sum()}x.textContent=e.message;x.hidden=false;b.disabled=false;b.textContent=t;x.scrollIntoView({block:'center'})}}
function done(r,L){S.last={ref:r.ref,phone:S.f.phone};if(!cur)S.cart=[];ref='';S.f.note='';ic=false;keep();badge();const s=sub(L);cur=null;seen?.disconnect();$('#page').innerHTML=`<div class="wrap sec"><div class="thx stack" role="status"><svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="m20 33 9 9 16-19"/></svg><h1>وصلنا طلبك</h1><p>${D.store.cothx?esc(D.store.cothx):`نتصلو بيك على <bdi dir="ltr">${esc(S.f.phone)}</bdi> باش نأكدوه، ومن بعد نبعثوه.`}</p><div class="sum"><div><span>رقم الطلب</span><b><bdi dir="ltr">${esc(r.ref)}</bdi></b></div>${L.map(l=>`<div><span>${esc([P(l.id).name,sz(l.size,''),l.color].filter(Boolean).join(' · '))} <bdi dir="ltr">×${l.n}</bdi></span><span>${cash(P(l.id).price)}</span></div>`).join('')}${r.off?`<div class="ofl"><span>تخفيض (${esc(r.why)})</span><span>−${cash(r.off)}</span></div>`:''}<div><span>${S.f.ship==='desk'?'مكتب التوصيل':'التوصيل للمنزل'}، ${esc(S.f.com)}</span><span>${r.fee==null?'يُحدَّد عند التأكيد':r.fee?cash(r.fee):'مجاني'}</span></div>${s!=null?`<div class="t"><span>${r.fee==null?'المجموع بلا التوصيل':'المجموع'}</span><span>${cash(r.total)}</span></div>`:''}</div><a class="btn go" href="#track">تبّعي طلبك</a><a class="btn" href="#home">رجوع للموقع</a></div></div>`;scrollTo(0,0)}
function send(e,a){if(SRV){order(a);return}if(!check()){e.preventDefault();return}const t=message(),w=tel(D.store.wa),box=$('#after');box.hidden=false;
 box.innerHTML=`<div class="stack"><p><b>${w?'اضغطي «إرسال» في واتساب باش يوصلنا الطلب.':'رقم واتساب المحل مازال ما تزادش.'}</b> ${w?'إذا ما انفتحش واتساب، انسخي الطلب وابعثيه لنا':'انسخ الطلب وأرسله للمحل'}${w?` على <bdi dir="ltr">+${w}</bdi>`:''}.</p><button class="btn" data-a="copyorder">انسخي الطلب</button></div>`;
 if(w)a.href=`https://wa.me/${w}?text=${encodeURIComponent(t)}`;else e.preventDefault()}

/* ---------- landing page of one product ---------- */
let cur=null,seen;
/* every product page reads top to bottom like a sales page: strip, picture, price and order button,
   close-ups, how to order, the order card, questions, other products */
const oneOf=(p,k)=>{const i=p.cimg?.[k];return i!=null&&p.cimg.filter(j=>j===i).length===1?p.img[i]:p.cthumb?.[k]||p.img?.[i??0]};
const capOf=(p,i)=>{const n=(p.colors||[]).filter((_,k)=>p.cimg?.[k]===i);return n.length===1?n[0]:''};
const steps=L=>`<ol>${L.map(([t,d],i)=>`<li><b>${i+1}</b><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>`;
const pins=P=>P?`<section class="lc lpins"><h2>${esc(P.h)}</h2><figure><img src="${esc(P.u)}" alt="${esc(P.a||'')}" width="${+P.w}" height="${+P.ht}" loading="lazy" decoding="async">${P.pts.map((t,i)=>`<button type="button" class="pin" data-a="pin" data-v="${i}" style="left:${+t[0]}%;top:${+t[1]}%" aria-label="${esc(t[2])}">${i+1}</button>`).join('')}</figure><ol>${P.pts.map((t,i)=>`<li data-pin="${i}"><b>${i+1}</b><div><h3>${esc(t[2])}</h3><p>${esc(t[3])}</p></div></li>`).join('')}</ol></section>`:'';
/* the close-ups: written ones, else every colour, else the other pictures */
function near(p){const W=p.land?.why,C=p.colors||[],col=C.length>1&&!!p.cimg,it=W?W.it:col?C.map((c,k)=>[oneOf(p,k),c]):(p.img||[]).slice(1).map(u=>[u]);
 return it.length?`<section class="lc lwhy${W?'':it.length===1?' one':it.length===3||it.length>4?' three':''}"><h2>${esc(W?W.h:col?'الألوان من قريب':'التفاصيل من قريب')}</h2><ul>${it.map(([u,t,d])=>`<li><img src="${esc(u)}" alt="${esc(t||p.name)}" width="400" height="400" loading="lazy" decoding="async">${t?`<h3>${esc(t)}</h3>`:''}${d?`<p>${esc(d)}</p>`:''}</li>`).join('')}</ul></section>`:''}
const ban=(p,x)=>`<section class="long lban"><img src="${esc(x.u)}" alt="${esc(x.a||'')}"${any(p)?' data-a="toorder"':''} width="${+x.w||1080}" height="${+x.h||1350}" loading="lazy" decoding="async"></section>`;
const lhow=p=>{const c=p.colors?.length>1,z=sizes(p).join()!==ONE;return`<section class="lc lhow"><h2>كيفاش تطلبي؟</h2>${steps([[c&&z?'خيّري اللون والمقاس':c?'خيّري اللون والعدد':z?'خيّري المقاس والعدد':'خيّري العدد','من نفس الصفحة، قبل ما تكتبي معلوماتك.'],['اكتبي اسمك ورقمك وولايتك','سعر التوصيل والمجموع يبانو قبل ما تأكدي.'],['نتصلو بيك ونبعثوهالك','وتخلّصي كي توصلك.']])}</section>`};
function lorder(p){if(!any(p))return'';const C=p.colors||[],Z=sizes(p);
 return`<section class="lorder" id="order"><div class="order"><div class="lohead">${pic(p)}<div><h2>اطلبي الآن</h2><p>${esc(p.name)}</p><div class="price">${cash(p.price)}${off(p)?`<s><bdi>${grp(p.was)}</bdi></s>`:''}</div></div></div>
${C.length?`<fieldset><legend>اللون: <b id="cn">${esc(C[0])}</b></legend><div class="opt${p.cimg?' ci':''}${C.length===4?' c4':''}">${C.map((c,i)=>`<label title="${esc(c)}"><input type="radio" name="color" id="c-${i}" data-p="color" value="${esc(c)}" aria-label="${esc(c)}"${i?'':' checked'}>${p.cimg?`<img src="${esc(p.cthumb?.[i]||p.img[ci(p,c)])}" alt=""><span>${esc(c)}</span>`:`<span>${dot(c)}${esc(c)}</span>`}</label>`).join('')}</div></fieldset>`:''}
<fieldset id="sizesbox"${Z.join()===ONE?' hidden':''}><legend>المقاس</legend><div class="opt">${Z.map((z,i)=>`<label><input type="radio" name="size" id="z-${i}" data-p="size" value="${esc(z)}"${left(p,z)?'':' disabled'}${z===S.pick.size?' checked':''}><span dir="auto">${esc(z)}</span></label>`).join('')}</div></fieldset>${qof()}
<div class="qrow"><div class="qty"><button data-a="n" data-v="-1" aria-label="أنقص">−</button><output id="n">1</output><button data-a="n" data-v="1" aria-label="زد">+</button></div><button class="btn" data-a="add">زيدي للسلة</button></div>
${form('ابعثي الطلب على واتساب')}</div></section>`}
function lfaq(p){const C=p.colors||[],Z=sizes(p),fee=Math.min(...Object.values(D.fees||{}).flat().filter(v=>v!=null));
 const Q=[['كيفاش نخلّص؟','تخلّصي كي توصلك. ما تدفعي والو قبل.'],['بشحال التوصيل؟',(isFinite(fee)?`من ${grp(fee)} ${D.store.cur}، `:'')+'على حساب الولاية. السعر يبان كي تختاري ولايتك.'],...(Z.join()===ONE?[]:[['أشمن مقاسات كاينة؟',Z.join('، ')]]),...(SRV?[['كيفاش نعرف وين وصل الطلب؟','من صفحة «تتبّع الطلب»، برقم الطلب ورقم الهاتف.']]:[]),...(p.land?.faq||[])];
 return`<section class="lc faq lfaq"><h2>قبل ما تطلبي</h2><div><details><summary>وصف السلعة</summary><p>${esc(p.desc)}</p><p class="s">${esc([p.cat,C.join('، '),Z.join()===ONE?'':Z.join('، ')].filter(Boolean).join(' · '))}</p></details>${Q.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>`}
function product(p){S.seen=[p.id,...S.seen.filter(i=>i!==p.id)].slice(0,8);keep();cur=p;ref='';const f=sizes(p).filter(z=>left(p,z));S.pick={size:f.length===1?f[0]:'',color:p.colors?.[0]||'',n:1};
 const nI=(p.img||[]).length,nC=p.colors?.length||0,sm=inDep('').filter(x=>x!==p&&any(x)).sort((a,b)=>(b.cat===p.cat)-(a.cat===p.cat)||(b.dep===p.dep)-(a.dep===p.dep));
 const L=p.land||{},B=p.long||[],hl=L.hl||p.promo,hook=L.hook||(p.desc||'').match(/^[^.!؟\n]+[.!؟]?/)?.[0]||'',W=Object.values(D.fees||{}).filter(x=>x&&(x[0]!=null||x[1]!=null)).length;
 const trust=[['cash','تخلّصي كي توصلك'],['car',W?`توصيل لـ${W} ولاية`:'توصيل للولايات'],nC>1?['cat',`${nC} اختيارات`]:['ok','نتصلو بيك قبل']];
 $('#page').innerHTML=`${hl?`<div class="lstrip"><b>${esc(hl)}</b>${L.sb?`<span>${esc(L.sb)}</span>`:''}</div>`:''}<section class="lhero"><div class="gbox lshot${p.land?'':' half'}"><div class="gal" id="gal" tabindex="0" aria-label="صور السلعة">${(p.img||[]).map((_,i)=>pic(p,i,(i?'':'fetchpriority="high" ')+`data-a="zoom" data-v="${i}"`)).join('')||'<span></span>'}</div>${nI>1?`<span class="lcap"><span id="gc">${esc(capOf(p,0))}</span><bdi dir="ltr"><b id="gi">1</b>/${nI}</bdi></span>`:''}<div class="gact">${hrt(p)}<button class="hrt" data-a="share" aria-label="شاركي السلعة">${ico('share')}</button></div>${nI>1?`<div class="th">${p.img.map((s,i)=>`<button data-a="th" data-v="${i}" aria-label="الصورة ${i+1}" aria-current="${!i}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join('')}</div>`:''}</div>
<div class="lintro"><h1>${esc(p.name)}</h1>${hook?`<p>${esc(hook)}</p>`:''}${p.demo&&can?'<p>نموذج للعرض: الصورة والسعر ليسا لسلعة حقيقية.</p>':''}<div class="lprice">${money(p.price)}${off(p)?`<s><bdi>${grp(p.was)}</bdi></s>`:''}</div>${off(p)?`<span class="lsave">تربح ${cash(p.was-p.price)}</span>`:''}${any(p)?'<button class="btn lbuy" data-a="toorder">اطلبي الآن</button>':'<p><b>هذه السلعة نفدت حالياً</b></p>'}<ul>${trust.map(([i,t])=>`<li>${ico(i)}<span>${esc(t)}</span></li>`).join('')}</ul></div></section>
<div class="lp">${pins(L.pins)}</div>${B[0]?ban(p,B[0]):''}<div class="lp">${near(p)}${L.warn?`<p class="warn">${esc(L.warn)}</p>`:''}</div>${B.slice(1).map(x=>ban(p,x)).join('')}
${p.feats?.length?`<section class="feat sec"><div class="wrap"><ul>${p.feats.map(f=>`<li>${f.img?`<img src="${esc(f.img)}" alt="" width="400" height="400" loading="lazy">`:''}<h3>${esc(f.t)}</h3><p>${esc(f.d)}</p></li>`).join('')}</ul></div></section>`:''}
${p.video?`<section class="sec"><div class="wrap stack" style="gap:22px;text-align:center"><h2>شوف كيفاش يجي في اللبس</h2><div class="vid" id="vid">${p.poster?`<img src="${esc(p.poster)}" alt="" loading="lazy">`:''}<button data-a="play" aria-label="شغّل الفيديو"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#f3c969"/><path d="M32 24v32l26-16z" fill="#2c0a12"/></svg></button></div></div></section>`:''}
<div class="lp">${lhow(p)}</div>${lorder(p)}<div class="lp">${lfaq(p)}</div>
${sm.length?`<section class="sec"><div class="wrap"><h2 style="margin-bottom:12px">يعجبوك ثاني</h2><div class="grid">${sm.slice(0,12).map(card).join('')}</div></div></section>`:''}${any(p)?`<div class="bar lbar" id="bar"><div><b>${cash(p.price)}</b><span>تخلّصي كي توصلك</span></div><button class="btn go" data-a="toorder">اطلبي الآن</button></div>`:''}`;
 if(!calm()){const z=document.createElement('span');z.className='pdoors';z.setAttribute('aria-hidden','true');z.innerHTML=LV;$('#page .gbox').append(z);setTimeout(()=>z.classList.add('open'),300);setTimeout(()=>z.remove(),1800)}
 sum();coms();px('ViewContent',pv([{id:p.id}],{content_name:p.name}));const g=$('#gal');g.onscroll=()=>{const i=Math.round(Math.abs(g.scrollLeft)/g.clientWidth);$$('.th button').forEach((b,k)=>b.setAttribute('aria-current',k===i));const c=$('#gi');if(c){c.textContent=i+1;$('#gc').textContent=capOf(p,i)}};
 seen?.disconnect();if($('#order')){
  /* the bottom bar shows once the first order button has gone past, and hides while the form is in sight */
  const hb=$('#page .lbuy');let at=false,past=!hb;const bar=()=>$('#bar')?.classList.toggle('on',past&&!at);
  const o=new IntersectionObserver(([e])=>{at=e.isIntersecting;if(at)atForm();bar()}),h=hb&&new IntersectionObserver(([e])=>{past=!e.isIntersecting;bar()},{rootMargin:'0px 0px 100000px 0px'});
  o.observe($('#order'));h?.observe(hb);seen={disconnect(){o.disconnect();h?.disconnect()}}}}
function cart(){cur=null;ref='';S.pick={};const L=S.cart;$('#page').innerHTML=`<div class="wrap sec stack" style="gap:22px;max-width:860px"><h1>السلة</h1>${L.length?`<div>${L.map((l,i)=>{const p=P(l.id);return `<div class="line">${pic(p)||'<span></span>'}<div><h3><a href="#p-${esc(p.id)}">${esc(p.name)}</a></h3><p class="s">${esc([sz(l.size),l.color].filter(Boolean).join(' · '))}</p><p class="price">${cash(p.price)}</p></div><div class="stack" style="gap:4px;justify-items:end"><div class="qty"><button data-a="cn" data-i="${i}" data-v="-1" aria-label="أنقص">−</button><output>${l.n}</output><button data-a="cn" data-i="${i}" data-v="1" aria-label="زد">+</button></div><button class="s" data-a="rm" data-i="${i}">احذف</button></div></div>`}).join('')}</div><section class="order"><h2>معلومات الطلب</h2>${form('ابعثي الطلب على واتساب')}</section>`:'<div class="empty"><h3>السلة فارغة</h3><a class="btn go" href="#shop">شوفي السلع</a></div>'}</div>`;sum();coms()}
function favs(){cur=null;const L=S.fav.map(P).filter(p=>p&&!p.hide);$('#page').innerHTML=`<div class="wrap sec"><h1 style="margin-bottom:14px">المفضلة</h1>${L.length?`<div class="grid">${L.map(card).join('')}</div>`:'<div class="empty"><h3>مازال ما حفظتي حتى سلعة</h3><p>اضغطي على القلب في أي سلعة باش تلقايها هنا.</p><a class="btn go" href="#shop">شوفي السلع</a></div>'}</div>`}
function track(){cur=null;const l=S.last||{};$('#page').innerHTML=`<div class="wrap sec"><form class="box login" id="trk" novalidate><h1>تتبّع الطلب</h1><p class="s">اكتبي رقم الطلب والهاتف اللي طلبتي بيه.</p><label class="f">رقم الطلب<input id="tr" dir="ltr" placeholder="DZ-XXXXXXXX" autocapitalize="characters" autocomplete="off" value="${esc(l.ref||'')}"></label><label class="f">رقم الهاتف<input id="tp" type="tel" dir="ltr" autocomplete="tel" value="${esc(l.phone||'')}"></label><p class="err" id="terr" role="alert" hidden></p><button class="btn go">شوفي وين وصل</button></form><div id="tres" role="status"></div></div>`;
 $('#trk').onsubmit=async e=>{e.preventDefault();const x=$('#terr'),b=$('#trk button');x.hidden=true;b.disabled=true;$('#tres').innerHTML='';try{const o=await api('POST','/track',{ref:$('#tr').value,phone:$('#tp').value}),bad=o.step<0;
  $('#tres').innerHTML=`<div class="box login trs"><h2>${esc(o.msg)}</h2>${bad?'':`<ol class="tl2">${['وصلنا الطلب','تأكد بالهاتف','عند شركة التوصيل','وصل ليك'].map((t,i)=>`<li class="${i<=o.step?'on':''}"${i===o.step?' aria-current="step"':''}>${t}</li>`).join('')}</ol>`}${o.trk?`<p>رقم التتبع: <b dir="ltr">${esc(o.trk)}</b></p>`:''}<div class="sum">${o.items.map(l=>`<div><span>${esc([l.name,sz(l.size,''),l.color].filter(Boolean).join(' · '))} <bdi dir="ltr">×${l.n}</bdi></span></div>`).join('')}<div class="t"><span>المجموع</span><span>${cash(o.total)}</span></div></div></div>`}catch(e){x.textContent=e.message;x.hidden=false}b.disabled=false};if(l.ref&&SRV)$('#trk').requestSubmit()}
const badge=()=>{const n=S.cart.reduce((a,l)=>a+l.n,0),e=$('#cartn');e.textContent=n;e.hidden=!n;nav()};
function foot(){const s=D.store,w=tel(s.wa),so=[['إنستغرام',s.ig],['فيسبوك',s.fb],['تيك توك',s.tt]].filter(x=>web(x[1])),c=[w&&`<li><a href="https://wa.me/${w}" target="_blank" rel="noopener">واتساب: <bdi dir="ltr">+${w}</bdi></a></li>`,s.phone&&`<li><a href="tel:+${esc(tel(s.phone))}">الهاتف: <bdi dir="ltr">${esc(s.phone)}</bdi></a></li>`,s.addr&&`<li>${esc(s.addr)}</li>`,s.hours&&`<li>${esc(s.hours)}</li>`].filter(Boolean);
 $('#foot').innerHTML=`<div><h2>${esc(s.name)}</h2><p>${esc(s.about)}</p></div><div><h3>الأقسام</h3><ul>${DV().map(d=>`<li><a href="#d-${esc(d.id)}">${esc(d.title)}</a></li>`).join('')}</ul></div><div><h3>الموقع</h3><ul><li><a href="${esc(first())}">${live().length===1?esc(live()[0].name):'كل السلع'}</a></li><li><a href="#how">طريقة الطلب</a></li>${SRV?'<li><a href="#track">تتبّع الطلب</a></li>':''}</ul></div>${c.length?`<div><h3>اتصل بنا</h3><ul>${c.join('')}</ul></div>`:''}${s.policy?`<div><h3>التبديل والإرجاع</h3><p>${esc(s.policy)}</p></div>`:''}${s.pp?`<div><details><summary>سياسة الخصوصية</summary><p style="white-space:pre-line">${esc(s.pp)}</p></details></div>`:''}${so.length?`<div><h3>تابعنا</h3><ul>${so.map(([n,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div>`:''}`;$$('[data-t=name]').forEach(e=>e.textContent=s.name)}

/* ---------- the owner: login here, the platform itself is adm.js ---------- */
const ST=['جديد','ما ردّش','مؤكد','مع شركة التوصيل','تم التسليم','مرتجع','ملغي'],OUT=['مؤكد','مع شركة التوصيل','تم التسليم'];
let full=false,dhd=false,mail='',can=null,art=null,assets=null,db=null,O=null,DR=null,Oerr='',tab='home',sub2='',E=null,OE=null,of={q:'',st:'',d:''},pk=new Set,busy=false,ADM=false,ladp=null,ip0=null;
const day=t=>new Date(t).toLocaleDateString('ar-DZ',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),isM=()=>/^#(manage(\/[a-z]+)?|orders)$/.test(location.hash);
const typeOf=p=>Object.keys(TYPES).find(k=>sizes(p).every(z=>TYPES[k].includes(z)))||'let';
const news=()=>(O||[]).filter(o=>o.st===ST[0]),nTxt=n=>n===1?'طلب جديد':n===2?'زوج طلبات جداد':n+(n<11?' طلبات جداد':' طلب جديد');
const lad=()=>ladp??=new Promise((r,j)=>{const s=document.createElement('script');s.src=$('#app').src.replace('/app.js','/adm.js');s.onload=()=>ADM?r():j();s.onerror=()=>{ladp=null;s.remove();j()};document.head.append(s)});
const adm=()=>{const on=!!(can&&isM());document.body.classList.toggle('adm',on);return on};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip0=e;if(ADM&&can&&tab==='home')dash()});
/* new orders counter, wherever it shows */
function hd(){nws();const n=news().length,w=$('#nw');if(w)w.textContent=n?nTxt(n):''}
function manage(){cur=null;const g=$('#page');if(!can&&SRV&&can!==null){const see='<button type="button" class="see" data-a="see" aria-label="بيّن كلمة السر"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M1.500 12S5 5 12 5s10.500 7 10.500 7-3.500 7-10.500 7S1.500 12 1.500 12z"/><circle cx="12" cy="12" r="3.200"/></svg></button>',c=(location.hash.match(/^#setup-(\w+)/)||[])[1];g.innerHTML=`<div class="wrap sec"><form class="box login" id="login"><h1>${c?'اختر كلمة السر تاعك':'تسجيل الدخول'}</h1>${c?'<p class="s">8 حروف ولا أكثر. ما تعطيهاش لحتى واحد.</p>':'<p class="s">هذا الدخول لصاحب المحل برك. الزبونات يطلبو بلا حساب: <a href="#shop">شوفي السلع</a></p>'}<label class="f">البريد الإلكتروني<input id="lm" type="email" dir="ltr" autocomplete="username" required></label><label class="f">كلمة السر<span class="pwf"><input id="lp" type="password" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="${c?'new':'current'}-password" minlength="${c?8:1}" required>${see}</span></label>${c?'<label class="f">عاودها<span class="pwf"><input id="lp2" type="password" dir="ltr" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="new-password" required>${see}</span></label>':''}<p class="err" id="lerr" hidden></p><button class="btn go">${c?'احفظ وادخل':'ادخل'}</button></form></div>`;$('#login').onsubmit=async e=>{e.preventDefault();const x=$('#lerr'),v=$('#lp').value;x.hidden=true;const b=$('#login .go');b.disabled=true;try{if(c&&v!==$('#lp2').value)throw new Error('الكلمتين ما يتشابهوش.');await api('POST',c?'/setup':'/login',{mail:$('#lm').value,pass:v,code:c});history.replaceState(null,'','#orders');tab='orders';await enter()}catch(e){x.textContent=e.message;x.hidden=false;b.disabled=false}};return}
 if(!can){g.innerHTML=`<div class="wrap sec"><div class="empty"><h3>${can===null?'لحظة…':'هذه الصفحة لصاحب المحل فقط'}</h3><a class="btn" href="#home">رجوع للموقع</a></div></div>`;return}
 if(!ADM){g.innerHTML='<div class="wrap sec"><p class="s">نحمّلو المنصة…</p></div>';lad().then(()=>{if(isM())manage()},()=>{if(isM())g.innerHTML='<div class="wrap sec"><div class="empty"><p>المنصة ما تحمّلتش. تأكد من الأنترنت.</p><a class="btn" href="">أعد المحاولة</a></div></div>'});return}
 platform(g)}

/* ---------- events and routes ---------- */
const act={async out(){if(ADM&&isM()&&!await leave())return;await api('POST','/logout',{}).catch(()=>{});can=false;full=false;O=DR=null;mail='';E=OE=null;try{delete localStorage.own}catch{}$('#menu').close();location.hash==='#home'?route():location.hash='#home';toast('خرجت من الحساب')},
see(b){const i=b.previousElementSibling,s=i.type==='password';i.type=s?'text':'password';b.setAttribute('aria-pressed',s)},pxend(){try{delete sessionStorage.pxt}catch{}$('#pxp')?.remove();location.hash='#manage/px'},
qn(b){S.pick.n=Math.min(maxn(),+b.dataset.v);$('#n').textContent=S.pick.n;ref='';sum();dlater()},
async code(b){const v=$('#o-code').value.trim(),m=$('#cdm');CD=null;m.hidden=true;if(!v){sum();return}b.disabled=true;try{CD=await api('POST','/code',{c:v});ref='';sum()}catch(e){sum();m.hidden=false;m.className='err';m.textContent=e.message}b.disabled=false},
fav(b){const i=b.dataset.v,on=!S.fav.includes(i);S.fav=on?[i,...S.fav]:S.fav.filter(x=>x!==i);keep();$$(`.hrt[data-v="${CSS_ESC(i)}"]`).forEach(e=>e.setAttribute('aria-pressed',on));nav();if(on){px('AddToWishlist',pv([{id:i}],{content_name:P(i).name}));toast('تزادت للمفضلة')}else if(location.hash==='#fav')favs()},
async share(){const u=location.origin+'/p/'+cur.id;try{if(navigator.share)await navigator.share({title:cur.name,url:u});else{await navigator.clipboard.writeText(u);toast('نسخنا رابط السلعة')}}catch(e){if(e.name!=='AbortError')toast(u)}},
zoom(b){const p=cur;if(!p)return;let d=$('#zoom');d.innerHTML=`<button class="x" data-a="shut" aria-label="غلق">×</button><div class="zs" tabindex="0" aria-label="صور ${esc(p.name)}">${p.img.map((_,i)=>pic(p,i)).join('')}</div>`;d.showModal();d.querySelectorAll('.zs>*')[b.dataset.v]?.scrollIntoView({block:'nearest',inline:'center'})},ords(){$('#menu').close()},sl:b=>slide(+b.dataset.v),goc(b){const h='#d-'+b.dataset.d;S.go=b.dataset.v;if(location.hash===h)route();else location.hash=h},col(b){S.col=S.col===b.dataset.v?'':b.dataset.v;$$('#cols button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===S.col));grid()},sw(b){const p=P(b.dataset.v),i=b.closest('.cw').querySelector('.ph img');if(i&&p.img[ci(p,b.dataset.c)])i.src=p.img[ci(p,b.dataset.c)]},menu,qv:b=>quick(P(b.dataset.v)),shut:b=>b.closest('dialog').close(),qadd(){if(!QV.size){$('#qerr').textContent='خيري المقاس أولاً';$('#qerr').hidden=false;$('#qv [data-q=size]:not(:disabled)').focus();return}const l=S.cart.find(l=>l.id===QV.p.id&&l.size===QV.size&&l.color===QV.color);l?l.n=Math.min(maxn(),l.n+1):S.cart.push({id:QV.p.id,size:QV.size,color:QV.color,n:1});keep();badge();px('AddToCart',pv([{id:QV.p.id,n:1}],{content_name:QV.p.name}));$('#qv').close();toast('تزادت للسلة')},clear(){S.cat=S.q=S.fs=S.so=S.col='';$('#q').value='';home()},cat(b){S.cat=b.dataset.v;grid()},th(b){const g=$('#gal');g.children[b.dataset.v].scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'})},n(b){S.pick.n=Math.min(maxn(),Math.max(1,S.pick.n+ +b.dataset.v));$('#n').textContent=S.pick.n;ref='';sum();dlater()},
 add(){if(!S.pick.size){toast('خيري المقاس أولاً');$('#sizesbox input:not(:disabled)').focus();return}const l=S.cart.find(l=>l.id===cur.id&&l.size===S.pick.size&&l.color===S.pick.color);l?l.n=Math.min(maxn(),l.n+S.pick.n):S.cart.push({id:cur.id,...S.pick});keep();badge();px('AddToCart',pv([{id:cur.id,n:S.pick.n}],{content_name:cur.name}));toast('تزادت للسلة')},
 cn(b){const l=S.cart[b.dataset.i];l.n=Math.min(maxn(),Math.max(1,l.n+ +b.dataset.v));keep();badge();cart()},rm(b){S.cart.splice(b.dataset.i,1);keep();badge();cart()},send:(b,e)=>send(e,b),copyorder(){copy(message(),'نسخنا الطلب')},toorder(){$('#order').scrollIntoView({behavior:'smooth'})},
 play(){const v=document.createElement('video');v.src=cur.video;v.controls=v.playsInline=true;$('#vid').replaceChildren(v);v.play().catch(()=>{})}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&act[b.dataset.a])act[b.dataset.a](b,e);const c=e.target.closest('a[href*="wa.me/"],a[href^="tel:"]');if(c&&!isM()&&!own())px('Contact',{},undefined)});
act.pin=b=>$$('[data-pin]').forEach(e=>e.classList.toggle('on',e.dataset.pin===b.dataset.v));
for(const i of['qv','menu'])document.addEventListener('click',e=>{if(e.target===$('#'+i))e.target.close()});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;if(d.q){QV[d.q]=t.value;$('#qerr').hidden=true;const i=QV.p.cimg?.[QV.p.colors.indexOf(QV.color)],m=$('#qimg');if(i!=null&&m)m.src=QV.p.img[i]}else if(t.id==='q'){S.q=t.value.trim();if(location.hash!=='#shop'){if(S.q)location.hash='#shop'}else{$('#shoph').textContent=S.q?'نتائج البحث':'كل السلع';grid()}clearTimeout(sq);if(S.q.length>1)sq=setTimeout(()=>{if(S.q.length>1&&S.q!==sql){sql=S.q;px('Search',{search_string:sql})}},1200)}else if(d.f){S.f[d.f]=t.value;keep();ref='';{const x=t.parentNode.querySelector('.err');if(x&&!x.hidden){x.hidden=true;t.removeAttribute('aria-invalid')}}began();dlater();if(SRV&&d.f==='wil'){$('#ships').innerHTML=ships();S.f.com=''}if(d.f==='ship'||d.f==='wil'){const a=$('#o-adr');if(a)a.hidden=S.f.ship==='desk';sum();coms()}}else if(d.p){S.pick[d.p]=t.value;if(d.p==='color'&&$('#cn'))$('#cn').textContent=t.value;ref='';dlater();const i=d.p==='color'?cur?.cimg?.[cur.colors.indexOf(t.value)]:null,g=$('#gal');if(i!=null&&g?.children[i])g.scrollTo({left:g.children[i].offsetLeft-g.children[0].offsetLeft,behavior:'smooth'})}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='fs'){S.fs=t.value;grid()}else if(t.id==='so'){S.so=t.value;grid()}});
document.addEventListener('keydown',e=>{if(document.activeElement?.id==='gal'&&/Arrow(Left|Right)/.test(e.key)){e.preventDefault();$('#gal').scrollBy({left:(e.key==='ArrowLeft'?-1:1)*$('#gal').clientWidth,behavior:'smooth'})}});
let moved=false,seenP='',sq=0,sql='';
function route(){adm();const h=decodeURIComponent(location.hash.slice(1)),p=h.startsWith('p-')&&P(h.slice(2)),sub=p||h==='cart'||h==='fav'||SRV&&h==='track'||isM()||SRV&&h.startsWith('setup-');$('#home').hidden=!!sub;$('#page').hidden=!sub;seen?.disconnect();cur=null;if(isM()||h.startsWith('setup'))seenP='';else if(moved?seenP!==h:1){seenP=h;pxOn();px('PageView')}
 sub2='';if(h==='orders')tab='orders';else if(h.startsWith('manage/')){const s=h.slice(7);if(s==='px')tab='ads';else if(s==='products')tab=s;else{tab='store';sub2=s}}
 if(sub){document.title=(p?p.name+' | ':'')+D.store.name;p?product(p):h==='cart'?cart():h==='fav'?favs():h==='track'?track():manage();S.dep=p?p.dep:'';S.all=false;S.q='';S.cat='';$('#q').value='';clearInterval(bt);nav();$('#tabbar').hidden=!!p&&any(p)||h.startsWith('setup');scrollTo(0,0);}else{const d=h.startsWith('d-')?h.slice(2):h==='how'?S.dep:'';S.all=h==='shop';if(d!==S.dep){S.dep=DEP(d)?d:'';S.cat=S.fs=S.col=''}if(!S.all)S.q='';if(S.go!=null){S.cat=S.go;S.go=null}$('#tabbar').hidden=false;home();$('#page').innerHTML='';const t=h==='how'&&$('#how');document.title=S.dep?DEP(S.dep).title+' | '+D.store.name:D.store.mt||D.store.name;t?t.scrollIntoView():(h==='home'||S.dep||moved)&&scrollTo(0,0);}doors();moved=true}
const CSS_ESC=s=>window.CSS.escape(s);
addEventListener('hashchange',()=>{$('#qv').close();$('#menu').close();$('#zoom').close();route()});
{const m=SRV&&!location.hash&&location.pathname.match(/^\/p\/([\w-]+)$/);if(m)history.replaceState(null,'','/'+location.search+'#p-'+m[1])}
foot();badge();route();
try{if(sessionStorage.frm){toast(sessionStorage.frm);delete sessionStorage.frm}}catch{}
let pt;
async function pull(){const{list,dr=[]}=await api('GET','/orders'),old=O&&new Set(O.map(o=>o.id));O=list;DR=dr;Oerr='';const n=old?list.filter(o=>!old.has(o.id)&&o.st===ST[0]).length:0;if(n&&ADM)beep();if(n)toast(n===1?'وصل طلب جديد':`وصلو ${n} طلبات جديدة`);const w=news().length;if(isM())document.title=(w?`(${w}) `:'')+D.store.name;if(ADM){olist();kpi()}else hd()}
async function enter(){const m=await api('GET','/me');can=m.ok;mail=m.mail||'';dhd=!!m.dhd;if(can&&!full){const r=await api('GET','/site');D={...r.data,srv:true,rev:r.rev};full=true}if(!can){nav();if(isM()||location.hash.startsWith('#setup'))manage();return}
 try{localStorage.own=1}catch{}nav();foot();const id=()=>'o'+[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join(''),f=(m,i)=>async b=>{await api(m,'/orders/'+i,b);await pull()},doc=i=>({set:f('PUT',i),update:f('PATCH',i),delete:f('DELETE',i)});
 art={publish:async(_,d)=>{d.rev=(await api('PUT','/site',{rev:D.rev,data:d})).rev}};assets={upload:b=>api('POST','/img',b)};db={doc:p=>doc(p.split('/')[1]),collection:()=>({doc:()=>doc(id())})};
 if(isM()||location.hash.startsWith('#setup'))route();await pull().catch(e=>{Oerr=e.message;if(ADM)olist()});clearInterval(pt);pt=setInterval(()=>{if(can&&!document.hidden)pull().catch(()=>{})},25000)}
if(own()||/^#(manage|orders|setup)/.test(location.hash))enter().catch(()=>{can=false;nav();if(isM())manage()});else{can=false;nav()}
// a picture that fails once (weak network, shop being updated) is asked for again, twice at most
document.addEventListener('error',e=>{const i=e.target;if(i.tagName!=='IMG'||!i.src.includes('/img/'))return;const n=+(i.dataset.r||0);if(n>1)return;i.dataset.r=n+1;setTimeout(()=>{i.src=i.src.split('?')[0]+'?r='+(n+1)},1500*(n+1))},true);
