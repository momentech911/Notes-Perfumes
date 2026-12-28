{
const $=i=>document.getElementById(i),ML=[30,50,100],SZ=i=>size(ML[i]);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;'),img=(n,a='',x='loading="lazy"')=>`<img src="${window.IMG?.[n]||`img/${n}.webp`}" alt="${esc(a)}" width="930" height="1500" ${x}>`;
const FAM={floral:'Floral',fresh:'Fresh and citrus',sweet:'Fruity and sweet',woody:'Woody',amber:'Amber and spicy',musky:'Musky and powdery'};
const JUICE={pale:['Pale green','#e9e2a0'],yellow:['Gold','#e0b850'],amber:['Amber','#e58527'],rose:['Rose','#dd8562'],blue:['Blue','#4393b8'],smoke:['Smoke','#2b2624']};
const P=PRODUCTS,nm=p=>isAr()?p.ar:p.name,other=p=>isAr()?p.name:p.ar;
const get=s=>P.find(p=>p.slug===s),CAT=['Women','Men','Unisex'];
const Cap=s=>{const t=L(s);return t[0].toUpperCase()+t.slice(1)},col=j=>isAr()?L('colour:'+j):JUICE[j][0],by=p=>L('Inspired by')+' '+L(p.house),list=a=>{const t=a.map(L).join(isAr()?'، ':', ');return t[0].toUpperCase()+t.slice(1)},accs=(p,n=99)=>p.acc.slice(0,n).map((a,i)=>`<li>${Cap(a)}<i style="width:${Math.round(100-i*58/Math.max(p.acc.length-1,4))}%"></i></li>`).join('');
const card=(p,z=2)=>`<a href="#${p.slug}"><div class="tile">${img(p.j+'-open','').replace('<img','<img class="o"')}${img(p.j,`${L('NOTE bottle with black cap')}${isAr()?'،':','} ${col(p.j)}`).replace('<img','<img class="c"')}</div><h3>${nm(p)}</h3></a><p class="mute">${by(p)}</p><p>${list(p.acc.slice(0,3))}</p><div class="buy"><span><b data-pr>${money(p.p[z])}</b> <span class="mute" data-sz>${SZ(z)}</span></span><button data-add="${p.slug}" aria-label="${L('Add to bag')}: ${nm(p)}">${L('Add to bag')}</button></div>`;
const art=p=>`<article class="card">${card(p,F.z)}</article>`;

// ---- home ----
$('total').textContent=P.length;
const drawHome=homeUi({img,nm,by,Cap,get});
const home=()=>{drawHome();
 document.querySelectorAll('[data-c]').forEach(e=>e.textContent=perfumes(P.filter(p=>p.cat===e.dataset.c).length));
 $('fams').innerHTML=Object.entries(FAM).map(([k,v])=>`<li><a href="#${k}" data-f="${k}">${L(v)}<span>${perfumes(P.filter(p=>p.fam===k).length)}</span></a></li>`).join('');
 $('menuFam').innerHTML=Object.entries(FAM).map(([k,v])=>`<a class="s" href="#${k}">${L(v)}</a>`).join('')};
let famNow='floral';
const FP={floral:'pale-open',fresh:'blue-open',sweet:'rose-open',woody:'smoke-open',amber:'amber-open',musky:'yellow-open'};
$('fams').onpointerover=$('fams').onfocusin=e=>{const f=e.target.closest('[data-f]')?.dataset.f;if(f&&f!==famNow){famNow=f;const m=$('famImg');m.src=window.IMG?.[FP[f]]||`img/${FP[f]}.webp`;if(!calm.matches)m.animate([{opacity:.2},{opacity:1}],{duration:350,easing:'ease-out'})}};

// ---- shop: filters, size, sort ----
const F={cat:'',q:'',max:110,want:null,z:2,fam:new Set,acc:new Set,house:new Set,j:new Set},label=(k,v)=>k==='fam'?L(FAM[v]):k==='j'?col(v):Cap(v);
const cnt=k=>{const m=new Map;P.forEach(p=>(k==='acc'?p.acc:[p[k]]).forEach(v=>m.set(v,(m.get(v)||0)+1)));return m};
const topAcc=[...cnt('acc')].sort((a,b)=>b[1]-a[1]).slice(0,10).map(a=>a[0]),houses=[...cnt('house').keys()].sort();
const opts=(k,vs,sw)=>vs.map((v,i)=>`<label class="opt"><input type="checkbox" id="f-${k}-${i}" data-k="${k}" value="${esc(v)}">${sw?`<span class="sw" style="background:${JUICE[v][1]}"></span>`:''}<span>${label(k,v)}</span><span data-n></span></label>`).join('');
const panel=()=>{$('ff').innerHTML=`<fieldset><legend>${L('Scent family')}</legend>${opts('fam',Object.keys(FAM))}</fieldset><fieldset><legend>${L('Main accords')}</legend>${opts('acc',topAcc)}</fieldset><fieldset><legend>${L('Liquid colour')}</legend>${opts('j',Object.keys(JUICE),1)}</fieldset><fieldset><legend>${L('Price')}</legend><label><span id="maxT"></span><input id="max" type="range" step="5" aria-labelledby="maxT"></label></fieldset><fieldset><legend>${L('Inspired by')}</legend>${opts('house',houses)}</fieldset>`;
$('seg').innerHTML=ML.map((s,i)=>`<button data-z="${i}">${size(s)}</button>`).join('')};
panel();
const mq=matchMedia('(max-width:900px)'),place=()=>{$(mq.matches?'side2':'side1').append($('ff'));if(!mq.matches&&$('fd').open)$('fd').close()};mq.onchange=place;place();
const nodes=new Map(P.map(p=>{const a=document.createElement('article');a.className='card';return [p,a]}));
const flat=s=>s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f’']/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase(),words=p=>' '+flat([p.name,p.ar,p.house,AR[p.house],p.cat,AR[p.cat],FAM[p.fam],AR[FAM[p.fam]],...p.acc,...p.acc.map(a=>AR[a])].join(' '));
const ok=(p,skip)=>(skip==='cat'||!F.cat||p.cat===F.cat)&&(!F.q||(t=>flat(F.q).split(/\s+/).every(w=>t.includes(' '+w)||t.includes(' ال'+w)))(words(p)))&&p.p[F.z]<=F.max&&['fam','house','j'].every(k=>skip===k||!F[k].size||F[k].has(p[k]))&&[...F.acc].every(a=>p.acc.includes(a));
const range=()=>{const a=P.map(p=>p.p[F.z]);return [Math.min(...a),Math.max(...a)]};
const upTo=()=>(isAr()?'حتى ':'Up to ')+money(F.max);
const setMax=()=>{const [a,b]=range();$('max').min=a;$('max').max=b;$('max').value=F.max=b};
const shop=anim=>{const s=$('sort').value,r=P.filter(p=>ok(p)),z=F.z,[,hi]=range();
 r.sort((a,b)=>s==='lo'?a.p[z]-b.p[z]||a.i-b.i:s==='hi'?b.p[z]-a.p[z]||a.i-b.i:s==='az'?nm(a).localeCompare(nm(b),lang):s==='house'?L(a.house).localeCompare(L(b.house),lang)||nm(a).localeCompare(nm(b),lang):a.i-b.i);
 const g=$('shopGrid'),up=()=>{for(const [p,n] of nodes)if(!r.includes(p))n.remove();
  for(const p of r){const n=nodes.get(p);n.querySelector('[data-pr]').textContent=money(p.p[z]);n.querySelector('[data-sz]').textContent=SZ(z);n.isConnected&&g.moveBefore?g.moveBefore(n,null):g.append(n)}};
 if(anim&&!mq.matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){if(g.startViewTransition)g.startViewTransition(up);else if(document.startViewTransition)document.startViewTransition(up);else up()}else up();
 const t=perfumes(r.length);$('count').textContent=t;$('show').textContent=(isAr()?'عرض ':'Show ')+t;$('none').hidden=!!r.length;$('stat').textContent=t+(isAr()?'، الترتيب: ':', sorted by ')+$('sort').selectedOptions[0].text;
 $('shopH').textContent=L(F.cat||'All perfumes');
 $('tabs').innerHTML=['',...CAT].map(c=>`<a href="#${c?c.toLowerCase():'shop'}" ${c===F.cat?'aria-current="page"':''}>${L(c||'All')}<span class="mute">${P.filter(p=>ok(p,'cat')&&(!c||p.cat===c)).length}</span></a>`).join('');
 $('seg').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.z===z));$('maxT').textContent=upTo()+(isAr()?` لحجم ${SZ(z)}`:` for ${SZ(z)}`);
 $('ff').querySelectorAll('[data-k]').forEach(c=>{const k=c.dataset.k,n=P.filter(p=>ok(p,k)&&(k==='acc'?p.acc.includes(c.value):p[k]===c.value)).length;c.checked=F[k].has(c.value);c.disabled=!n&&!c.checked;c.closest('label').querySelector('[data-n]').textContent=n});
 const on=['fam','acc','j','house'].flatMap(k=>[...F[k]].map(v=>[k,v,label(k,v)]));if(F.q)on.push(['q','',`“${F.q.replace(/</g,'&lt;')}”`]);if(F.max<hi)on.push(['max','',upTo()]);
 $('fBtn').textContent=L('Filters')+(on.length?` (${on.length})`:'');
 $('on').innerHTML=on.map(o=>`<button data-off="${o[0]}" data-v="${esc(o[1])}" aria-label="${L('Remove filter')} ${esc(o[2])}">${o[2]}<span aria-hidden="true">×</span></button>`).join('')+(on.length>1?'<button class="link" data-clear>'+L('Clear all')+'</button>':'');$('on').hidden=!on.length};
const clear=()=>{for(const k of['fam','acc','house','j'])F[k].clear();F.q=$('q').value='';F.want=null;setMax()};
$('ff').addEventListener('change',e=>{const c=e.target;if(c.dataset.k){F[c.dataset.k][c.checked?'add':'delete'](c.value);shop(1)}});
$('q').oninput=e=>{F.q=e.target.value.trim();shop()};$('ff').addEventListener('input',e=>{if(e.target.id==='max'){F.want=F.max=+e.target.value;shop()}});$('sort').onchange=()=>shop(1);
$('seg').onclick=e=>{const z=e.target.dataset.z;if(z){F.z=+z;setMax();if(F.want!=null){const [a,b]=range();$('max').value=F.max=Math.min(b,Math.max(a,F.want))}shop()}};
$('on').onclick=e=>{const b=e.target.closest('[data-off]');if(!b)return;const k=b.dataset.off;if(k==='q')F.q=$('q').value='';else if(k==='max'){F.want=null;setMax()}else F[k].delete(b.dataset.v);shop(1);($('on').querySelector('button')||$('sort')).focus()};

// ---- product ----
let cur,sz=2;
const price=()=>{$('prod').querySelectorAll('[data-sz]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sz===sz));$('addMain').textContent=L('Add to bag')+(isAr()?'، ':', ')+money(cur.p[sz])};
const product=(p,keep)=>{cur=p;if(!keep)sz=F.z;const pics=[[p.j,'',L('NOTE bottle with black cap')],[p.j+'-open','',L('NOTE bottle with the cap off, gold spray')],[p.j,'z',L('Close view of the NOTE label')]];
 $('prod').innerHTML=`<nav class="crumb" aria-label="${L('You are here')}"><a class="link" href="#${p.cat.toLowerCase()}">${L(p.cat)}</a><a class="link" href="#${p.fam}">${L(FAM[p.fam])}</a></nav><div class="prod"><div class="gal"><div class="view" id="view" tabindex="0" role="group" aria-label="${L('Photos of')} ${nm(p)}">${pics.map(x=>`<div class="${x[1]}">${img(x[0],x[2],'')}</div>`).join('')}</div><div class="th">${pics.map((x,i)=>`<button class="${x[1]}" data-t="${i}" aria-pressed="${!i}" aria-label="${L('Photo')} ${i+1}: ${x[2]}">${img(x[0],'','')}</button>`).join('')}</div></div>
<div class="info"><h1 tabindex="-1">${nm(p)}</h1><p class="ar" lang="${isAr()?'en':'ar'}"><bdi>${other(p)}</bdi></p><p class="ins mute">${by(p)}</p><p>${isAr()?p.dAr:p.d}</p>
<div class="sizes" role="group" aria-label="${L('Bottle size')}">${ML.map((s,i)=>`<button data-sz="${i}">${size(s)}<span>${money(p.p[i])}</span></button>`).join('')}</div><button class="btn full" id="addMain"></button><p class="mute" style="margin-top:10px">${L('Delivery QAR 20 across Qatar, free from QAR 200.')}</p>
<div><h2 style="font-size:21px;margin:10px 0 14px">${L('Main accords')}</h2><ul class="acc s">${accs(p)}</ul></div>
<div><details open><summary>${L('The bottle')}</summary><p>${L('Eau de parfum in frosted glass with a gold spray and black cap. The photos show the 100 ml bottle. Use within 24 months of opening.')}</p></details><details><summary>${L('Delivery')}</summary><p>${L('QAR 20 across Qatar. Free on orders of QAR 200 or more.')}</p></details></div></div></div>`;price();
 const v=$('view');v.onscroll=()=>{const i=Math.round(Math.abs(v.scrollLeft)/v.clientWidth);$('prod').querySelectorAll('[data-t]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};
 v.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();v.scrollBy({left:d*v.clientWidth,behavior:'smooth'})}};
 $('also').innerHTML=P.filter(x=>x!==p).map(x=>[x,(x.fam===p.fam)*3+(x.cat===p.cat)+x.acc.filter(a=>p.acc.includes(a)).length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>art(x[0])).join('')};
$('prod').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sz){sz=+b.dataset.sz;price()}else if(b.dataset.t){const v=$('view');v.scrollTo({left:b.dataset.t*v.clientWidth*(isAr()?-1:1),behavior:'smooth'})}else if(b.id==='addMain')add(cur.slug,sz)};

// ---- bag ----
let noFocus=0,nav='',lastShop=null,shopY=0;
let bag=[];try{bag=JSON.parse(localStorage.getItem('note-bag')||'[]').filter(l=>get(l.s)?.p[l.z]&&l.q>0)}catch{}
const sub=()=>bag.reduce((t,l)=>t+get(l.s).p[l.z]*l.q,0),ship=()=>sub()>=200?0:20;
const sums=()=>`<div class="sum"><span>${L('Subtotal')}</span><span>${money(sub())}</span></div><div class="sum"><span>${L('Delivery')}</span><span>${ship()?money(ship()):L('Free')}</span></div><div class="sum t"><span>${L('Total')}</span><span>${money(sub()+ship())}</span></div>`;
const draw=()=>{try{localStorage.setItem('note-bag',JSON.stringify(bag))}catch{}
 const n=bag.reduce((t,l)=>t+l.q,0);$('n').textContent=n?`\u00a0(${n})`:'';
 $('lines').innerHTML=bag.map((l,i)=>{const p=get(l.s);return `<div class="ln"><div class="tile">${img(p.j,'','')}</div><div><h3>${nm(p)}</h3><span class="mute">${SZ(l.z)}</span></div><span>${money(p.p[l.z]*l.q)}</span><div class="qty"><div><button data-q="-1" data-i="${i}" aria-label="${L('One less')} ${nm(p)}">−</button><output>${l.q}</output><button data-q="1" data-i="${i}" aria-label="${L('One more')} ${nm(p)}">+</button></div><button data-q="0" data-i="${i}" aria-label="${L('Remove')} ${nm(p)}">${L('Remove')}</button></div></div>`}).join('')||`<h3>${L('Your bag is empty')}</h3><p class="mute" style="margin:8px 0 20px">${L('Start with a scent you already love.')}</p><a class="btn" href="#shop">${L('Shop all perfumes')}</a>`;
 $('bagSum').innerHTML=n?(ship()?`<p class="mute" style="margin-bottom:8px">${isAr()?`أضف ${money(200-sub())} للحصول على توصيل مجاني.`:`Add ${money(200-sub())} more for free delivery.`}</p>`:'')+sums()+`<a class="btn full" href="#checkout">${L('Check out')}</a>`:'';
 $('side').innerHTML=`<h2>${L('Your order')}</h2>`+(n?`<ul>${bag.map(l=>{const p=get(l.s);return `<li><span>${nm(p)}${isAr()?'،':','} ${SZ(l.z)}${l.q>1?' × '+l.q:''}</span><span>${money(p.p[l.z]*l.q)}</span></li>`}).join('')}</ul>${sums()}`:`<p>${L('Your bag is empty')}</p><a class="link" href="#shop">${L('Shop all perfumes')}</a>`);$('place').disabled=!n;$('place').style.opacity=n?1:.4};
const add=(s,z)=>{const l=bag.find(l=>l.s===s&&l.z===z);l?l.q++:bag.push({s,z,q:1});draw();if(!$('bag').open)$('bag').showModal()};
$('bagBtn').onclick=()=>$('bag').showModal();$('menuBtn').onclick=()=>$('menu').showModal();$('fBtn').onclick=()=>$('fd').showModal();
$('lines').onclick=e=>{const b=e.target.closest('[data-q]');if(b){const i=+b.dataset.i,q=+b.dataset.q;const gone=!q||!(bag[i].q+=q);if(gone)bag.splice(i,1);draw();(!gone&&$('lines').querySelector(`[data-i="${i}"][data-q="${q}"]`)||$('bag').querySelector('[data-close]')).focus()}};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target.closest('a,[data-close]'))d.close();
 else if(e.target===d&&!('closedBy' in HTMLDialogElement.prototype)){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right)d.close()}}));
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add,F.z);if(e.target.closest('[data-clear]')){clear();shop(1);$('sort').focus()}
 if(e.target.closest('[data-search]')){if($('menu').open)$('menu').close();if(location.hash!=='#shop'){noFocus=1;nav='link';location.hash='shop'}setTimeout(()=>{$('q').focus()},60)}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;if(a.closest('#tabs')){nav='tab';return}nav='link';const h=a.hash.slice(1);if(h==='shop'||FAM[h]||CAT.some(c=>c.toLowerCase()===h)){clear();lastShop=null;if(a.hash===location.hash)route(e)}});
let order;const thanks=()=>{if(!order)return;const {name,total,cash}=order,t=money(total);$('doneText').textContent=isAr()?`شكرًا لك، ${name}. إجمالي طلبك ${t}، والدفع ${cash?'نقدًا':'بالبطاقة'} عند الاستلام.`:`Thank you, ${name}. Your total is ${t}, paid by ${cash?'cash':'card'} on delivery.`};
$('form').onsubmit=e=>{e.preventDefault();if(!bag.length)return;order={name:$('name').value.trim(),total:sub()+ship(),cash:$('cash').checked};thanks();bag=[];draw();e.target.reset();location.hash='order-placed'};

// ---- routes ----

const route=ev=>{const h=location.hash.slice(1),p=get(h),c=CAT.find(c=>c.toLowerCase()===h),f=FAM[h],v=p?'prod':c||f||h==='shop'?'shop':h==='checkout'?'checkout':h==='order-placed'&&$('doneText').textContent?'done':'start';
 const was=!$('v-shop').hidden;if(was&&v!=='shop')shopY=leaveY;
 for(const x of['start','shop','prod','checkout','done'])$('v-'+x).hidden=x!==v;
 if(p)product(p);if(v==='start')$('homeGrid').innerHTML=P.slice(0,8).map(art).join('');
 const back=ev&&!nav&&!was&&h===lastShop;
 if(v==='shop'){if(!nav&&h!==lastShop)clear();if(f){if(h!==lastShop){clear();F.cat='';F.fam.add(h)}}else F.cat=c||'';lastShop=h;shop()}
 document.querySelectorAll('header nav a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(ev){if(v==='shop'&&was&&nav==='tab')$('tabs').querySelector('[aria-current]')?.focus({preventScroll:true});
  else{scrollTo(0,back?shopY:0);if(!noFocus)$('v-'+v).querySelector('h1').focus({preventScroll:true})}noFocus=0}nav=''};
let leaveY=0;addEventListener('scroll',()=>{if(!$('v-shop').hidden&&(FAM[location.hash.slice(1)]||/^#(shop|women|men|unisex)$/.test(location.hash)))leaveY=scrollY},{passive:true});
history.scrollRestoration='manual';
addEventListener('hashchange',route);
// Redraw everything in the chosen language, keeping filters, bag, size and scroll position.
const render=()=>{translatePage();home();panel();const m=F.max;setMax();$('max').value=F.max=Math.min(m,F.max);
 for(const [p,n] of nodes)n.innerHTML=card(p,F.z);shop();draw();thanks();
 if(!$('v-start').hidden)$('homeGrid').innerHTML=P.slice(0,8).map(art).join('');if(!$('v-prod').hidden&&cur)product(cur,1)};
$('lang').onclick=()=>{const y=scrollY;lang=isAr()?'en':'ar';try{localStorage.setItem('note-lang',lang)}catch{}render();scrollTo({top:y,behavior:'instant'})};
render();route();
}
