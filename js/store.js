{
const $=i=>document.getElementById(i),ML=[30,50,100],SZ=i=>size(ML[i]);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;'),img=(n,a='',x='loading="lazy"')=>`<img src="${window.IMG?.[n]||`img/${n}.webp`}" alt="${esc(a)}" width="930" height="1500" ${x}>`;
const FAM={floral:'Floral',fresh:'Fresh and citrus',sweet:'Fruity and sweet',woody:'Woody',amber:'Amber and spicy',musky:'Musky and powdery'};
const JUICE={pale:['Pale green','#e9e2a0'],yellow:['Gold','#e0b850'],amber:['Amber','#e58527'],rose:['Rose','#dd8562'],blue:['Blue','#4393b8'],smoke:['Smoke','#2b2624']};
const P=PRODUCTS,nm=p=>isAr()?p.ar:p.name,other=p=>isAr()?p.name:p.ar;
const get=s=>P.find(p=>p.slug===s),CAT=['Women','Men','Unisex'];
const Cap=s=>{const t=L(s);return t[0].toUpperCase()+t.slice(1)},col=j=>isAr()?L('colour:'+j):JUICE[j][0],by=p=>L('Inspired by')+' '+L(p.house),list=a=>{const t=a.map(L).join(isAr()?'، ':', ');return t[0].toUpperCase()+t.slice(1)};
// The accord line: one strip per perfume in the colour of its liquid. Each piece is one of its accords, the strongest first and longest.
const liq=p=>p.j==='pale'?'#c9bf6a':JUICE[p.j][1],weights=(p,most=3)=>{const n=Math.min(p.acc.length,most);return [...Array(n).keys()].map(i=>most===3?6-i:n-i)};
const line=p=>`<span class="note" style="--liq:${liq(p)}" aria-hidden="true">${weights(p).map(w=>`<i style="--w:${w}"></i>`).join('')}</span>`;
// Product page: the same accords stacked in a bottle, the strongest at the bottom.
const flask=p=>`<ol class="flask" style="--liq:${liq(p)}">${weights(p,6).map((w,i)=>`<li style="--w:${w+2};--o:${(1-i*.15).toFixed(2)};--i:${i}">${Cap(p.acc[i])}</li>`).join('')}</ol>${p.acc.length>6?`<p class="mute more">${L('With touches of')} ${p.acc.slice(6).map(L).join(isAr()?'، ':', ')}</p>`:''}`;
const card=(p,z=2)=>`<a href="#${p.slug}"><div class="tile">${img(p.j+'-open','').replace('<img','<img class="o"')}${img(p.j,'').replace('<img','<img class="c"')}</div>${line(p)}<h3>${nm(p)}</h3></a><p class="mute">${by(p)}</p><p>${list(p.acc.slice(0,3))}</p><div class="buy"><span><b data-pr>${money(p.p[z])}</b> <span class="mute" data-sz>${SZ(z)}</span></span><button data-add="${p.slug}" aria-label="${L('Add to bag')}: ${nm(p)}">${L('Add to bag')}</button></div>`;
// Extra categories next to women, men and unisex. The first two get a tab in the shop; the others sit with the scents.
const COL={'best-sellers':['Best sellers',p=>BEST_SELLERS.includes(p.slug)],'new-in':['New in',p=>NEW_IN.includes(p.slug)],'oud-leather':['Oud, leather and tobacco',p=>p.acc.some(a=>/^(oud|leather|tobacco|smoky)$/.test(a))],vanilla:['Vanilla',p=>p.acc.includes('vanilla')]},SCENTS=['oud-leather','vanilla'];
const isShop=h=>h==='shop'||!!FAM[h]||!!COL[h]||CAT.some(c=>c.toLowerCase()===h);
const art=p=>`<article class="card">${card(p,F.z)}</article>`;

// ---- home ----
let shelf='best';const drawShelf=()=>{$('homeGrid').innerHTML=(shelf==='best'?BEST_SELLERS:NEW_IN).slice(0,4).map(get).map(art).join('');$('seeAll').href=shelf==='best'?'#best-sellers':'#new-in';$('total').textContent=perfumes((shelf==='best'?BEST_SELLERS:NEW_IN).length);$('shelf').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===shelf))};
$('shelf').onclick=e=>{const l=e.target.dataset.l;if(l&&l!==shelf){shelf=l;drawShelf();if(!calm.matches)$('homeGrid').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})}};
const drawHome=homeUi({img,nm,by,Cap,get,list,liq,weights});
const home=rebuild=>{drawHome(rebuild);
 document.querySelectorAll('[data-c]').forEach(e=>e.textContent=perfumes(P.filter(p=>p.cat===e.dataset.c).length));
 $('fams').innerHTML=Object.entries(FAM).map(([k,v])=>`<li><a href="#${k}" data-f="${k}">${L(v)}<span>${perfumes(P.filter(p=>p.fam===k).length)}</span></a></li>`).join('')+SCENTS.map(k=>`<li><a href="#${k}" data-f="${k}">${L(COL[k][0])}<span>${perfumes(P.filter(COL[k][1]).length)}</span></a></li>`).join('');
 $('menuFam').innerHTML=Object.entries(FAM).map(([k,v])=>`<a class="s" href="#${k}">${L(v)}</a>`).join('')+SCENTS.map(k=>`<a class="s" href="#${k}">${L(COL[k][0])}</a>`).join('')};
let famNow='floral';
const FP={floral:'pale-open',fresh:'blue-open',sweet:'rose-open',woody:'smoke-open',amber:'amber-open',musky:'yellow-open','oud-leather':'smoke-open',vanilla:'amber-open'};
$('fams').onpointerover=$('fams').onfocusin=e=>{const f=e.target.closest('[data-f]')?.dataset.f;if(f&&f!==famNow){famNow=f;const m=$('famImg');m.src=window.IMG?.[FP[f]]||`img/${FP[f]}.webp`;if(!calm.matches)m.animate([{opacity:.2},{opacity:1}],{duration:350,easing:'ease-out'})}};

// ---- shop: filters, size, sort ----
const F={cat:'',col:'',q:'',max:110,want:null,z:2,fam:new Set,acc:new Set,house:new Set,j:new Set},label=(k,v)=>k==='fam'?L(FAM[v]):k==='j'?col(v):Cap(v);
const cnt=k=>{const m=new Map;P.forEach(p=>(k==='acc'?p.acc:[p[k]]).forEach(v=>m.set(v,(m.get(v)||0)+1)));return m};
let topAcc,houses;const facets=()=>{topAcc=[...cnt('acc')].sort((a,b)=>b[1]-a[1]).slice(0,10).map(a=>a[0]);houses=[...cnt('house').keys()].sort()};facets();
const opts=(k,vs,sw)=>vs.map((v,i)=>`<label class="opt"><input type="checkbox" id="f-${k}-${i}" data-k="${k}" value="${esc(v)}">${sw?`<span class="sw" style="background:${JUICE[v][1]}"></span>`:''}<span>${label(k,v)}</span><span data-n></span></label>`).join('');
const panel=()=>{const was=[...$('ff').children].map(d=>d.open);$('ff').innerHTML=[['Scent family',opts('fam',Object.keys(FAM)),1],['Price','<label><span id="maxT"></span><input id="max" type="range" step="1" aria-labelledby="maxT"></label>',1],['Main accords',opts('acc',topAcc)],['Liquid colour',opts('j',Object.keys(JUICE),1)],['Inspired by',opts('house',houses)]].map(([t,h,o],i)=>`<details class="fs"${(was[i]??o)?' open':''}><summary>${L(t)}</summary><div role="group" aria-label="${L(t)}">${h}</div></details>`).join('');
$('seg').innerHTML=ML.map((s,i)=>`<button data-z="${i}">${size(s)}</button>`).join('')};
panel();
const mq=matchMedia('(max-width:900px)'),place=()=>{$(mq.matches?'side2':'side1').append($('ff'));if(!mq.matches&&$('fd').open)$('fd').close()};mq.onchange=place;place();
const nodes=new Map,cards=()=>{nodes.forEach(n=>n.remove());nodes.clear();for(const p of P){const a=document.createElement('article');a.className='card';nodes.set(p,a)}};cards();
const digits=s=>s.replace(/[٠-٩۰-۹]/g,d=>d.charCodeAt(0)&15);
const flat=s=>digits(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f’']/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase(),words=p=>' '+flat([p.name,p.ar,p.house,AR[p.house],p.cat,AR[p.cat],FAM[p.fam],AR[FAM[p.fam]],...p.acc,...p.acc.map(a=>AR[a])].join(' '));
const ok=(p,skip)=>(skip==='cat'||(!F.cat||p.cat===F.cat)&&(!F.col||COL[F.col][1](p)))&&(!F.q||(t=>flat(F.q).split(/\s+/).every(w=>t.includes(' '+w)||t.includes(' ال'+w)||w.length>4&&w.startsWith('ال')&&t.includes(' '+w.slice(2))))(words(p)))&&p.p[F.z]<=F.max&&['fam','house','j'].every(k=>skip===k||!F[k].size||F[k].has(p[k]))&&[...F.acc].every(a=>p.acc.includes(a));
const range=()=>{const a=P.map(p=>p.p[F.z]);return [Math.min(...a),Math.max(...a)]};
const upTo=()=>(isAr()?'حتى ':'Up to ')+money(F.max);
const setMax=()=>{const [a,b]=range();$('max').min=a;$('max').max=b;$('max').value=F.max=b};
const shop=anim=>{const s=$('sort').value,r=P.filter(p=>ok(p)),z=F.z,[,hi]=range(),own={'best-sellers':BEST_SELLERS,'new-in':NEW_IN}[F.col]; // these two keep the order chosen in the admin panel
 r.sort((a,b)=>s==='lo'?a.p[z]-b.p[z]||a.i-b.i:s==='hi'?b.p[z]-a.p[z]||a.i-b.i:s==='az'?nm(a).localeCompare(nm(b),lang):s==='house'?L(a.house).localeCompare(L(b.house),lang)||nm(a).localeCompare(nm(b),lang):own?own.indexOf(a.slug)-own.indexOf(b.slug):a.i-b.i);
 const g=$('shopGrid'),up=()=>{for(const [p,n] of nodes)if(!r.includes(p))n.remove();
  for(const p of r){const n=nodes.get(p);n.querySelector('[data-pr]').textContent=money(p.p[z]);n.querySelector('[data-sz]').textContent=SZ(z);n.isConnected&&g.moveBefore?g.moveBefore(n,null):g.append(n)}};
 if(anim&&!mq.matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const id=g.run=(g.run||0)+1,done=()=>{if(g.run===id)g.classList.remove('sorting')};g.classList.add('sorting');const t=g.startViewTransition?g.startViewTransition(up):document.startViewTransition?.(up);if(t)t.finished.then(done,done);else{done();up()}}else up();
 const t=perfumes(r.length);$('count').textContent=t;$('show').textContent=(isAr()?'عرض ':'Show ')+t;$('none').hidden=!!r.length;$('noneT').textContent=L(F.q?'We couldn’t find that. Check the spelling or try another word.':'Remove a filter or raise the price limit to see more.');$('stat').textContent=t+(isAr()?'، الترتيب: ':', sorted by ')+$('sort').selectedOptions[0].text;
 $('shopH').textContent=L(F.cat||COL[F.col]?.[0]||'All perfumes');
 $('tabs').innerHTML=['',...CAT].map(c=>`<a href="#${c?c.toLowerCase():'shop'}" ${c===F.cat&&!F.col?'aria-current="page"':''}>${L(c||'All')}<span class="mute">${P.filter(p=>ok(p,'cat')&&(!c||p.cat===c)).length}</span></a>`).join('')+['best-sellers','new-in',...SCENTS.filter(k=>k===F.col)].map(k=>`<a href="#${k}" ${k===F.col?'aria-current="page"':''}>${L(COL[k][0])}<span class="mute">${P.filter(p=>ok(p,'cat')&&COL[k][1](p)).length}</span></a>`).join('');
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
<div><h2 class="fh">${L('Main accords')}</h2><p class="mute fhs">${L('The larger the layer, the stronger the scent.')}</p>${flask(p)}</div>
<div><details open><summary>${L('The bottle')}</summary><p>${L('Eau de parfum in frosted glass with a gold spray and black cap. The photos show the 100 ml bottle. Use within 24 months of opening.')}</p></details><details><summary>${L('Delivery')}</summary><p>${L('QAR 20 across Qatar. Free on orders of QAR 200 or more.')}</p></details></div></div></div>`;price();
 const v=$('view');v.onscroll=()=>{const i=Math.round(Math.abs(v.scrollLeft)/v.clientWidth);$('prod').querySelectorAll('[data-t]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))};
 v.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();v.scrollBy({left:d*v.clientWidth,behavior:'smooth'})}};
 $('also').innerHTML=P.filter(x=>x!==p).map(x=>[x,(x.fam===p.fam)*3+(x.cat===p.cat)+x.acc.filter(a=>p.acc.includes(a)).length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>art(x[0])).join('')};
$('prod').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.sz){sz=+b.dataset.sz;price()}else if(b.dataset.t){const v=$('view');v.scrollTo({left:b.dataset.t*v.clientWidth*(isAr()?-1:1),behavior:'smooth'})}else if(b.id==='addMain')add(cur.slug,sz)};

// ---- bag ----
const phone=matchMedia('(max-width:760px)');let noFocus=0,nav='',lastShop=null,shopY=0;
let bag=[];try{bag=JSON.parse(localStorage.getItem('note-bag')||'[]').map(l=>l.box&&l.z==null?{...l,z:l.box.length===5?0:2}:l).filter(l=>l.q>0&&(l.box?GIFT.boxes[l.z]===l.box.length&&l.box.every(get):get(l.s)?.p[l.z]))}catch{}
// A bag line is a perfume {s: slug, z: size, q: quantity} or a gift box {box: [slugs], z: size, q}.
const unit=l=>l.box?giftPrice(l.z,l.box):get(l.s).p[l.z],lineName=l=>l.box?L('Gift box'):nm(get(l.s)),lineSub=l=>l.box?giftSize(l.z):SZ(l.z),inBox=l=>l.box?`<span class="mute box">${l.box.map(s=>nm(get(s))).join(isAr()?'، ':', ')}</span>`:'';
const sub=()=>bag.reduce((t,l)=>t+unit(l)*l.q,0),ship=()=>sub()>=SHOP.freeDeliveryFrom?0:SHOP.delivery;
const sums=()=>`<div class="sum"><span>${L('Subtotal')}</span><span>${money(sub())}</span></div><div class="sum"><span>${L('Delivery')}</span><span>${ship()?money(ship()):L('Free')}</span></div><div class="sum t"><span>${L('Total')}</span><span>${money(sub()+ship())}</span></div>`;
let fresh=-1,freeWas=0; // the line that was just added, and the last length of the free-delivery bar
const draw=()=>{try{localStorage.setItem('note-bag',JSON.stringify(bag))}catch{}
 const n=bag.reduce((t,l)=>t+l.q,0);$('n').textContent=n||'';
 $('lines').innerHTML=bag.map((l,i)=>{const p=lineName(l);return `<div class="ln${i===fresh?' new':''}"><div class="tile${l.box?' duo':''}">${l.box?l.box.slice(0,3).map(s=>img(get(s).j,'','')).join(''):img(get(l.s).j,'','')}</div><div><h3>${p}</h3><span class="mute">${lineSub(l)}</span>${inBox(l)}</div><span>${money(unit(l)*l.q)}</span><div class="qty"><div><button data-q="-1" data-i="${i}" aria-label="${L('One less')} ${p}">−</button><output>${l.q}</output><button data-q="1" data-i="${i}" aria-label="${L('One more')} ${p}">+</button></div><button data-q="0" data-i="${i}" aria-label="${L('Remove')} ${p}">${L('Remove')}</button></div></div>`}).join('')||`<h3>${L('Your bag is empty')}</h3><p class="mute" style="margin:8px 0 20px">${L('Start with a scent you already love.')}</p><a class="btn" href="#shop">${L('Shop all perfumes')}</a>`;
 $('bagSum').innerHTML=n?`<p class="mute">${!ship()?L('Your order has free delivery.'):isAr()?`أضف ${money(SHOP.freeDeliveryFrom-sub())} للحصول على توصيل مجاني.`:`Add ${money(SHOP.freeDeliveryFrom-sub())} more for free delivery.`}</p><div class="free" aria-hidden="true"><i style="transform:scaleX(${Math.min(1,sub()/SHOP.freeDeliveryFrom)})"></i></div>`+sums()+`<a class="btn full" href="#checkout">${L('Check out')}</a><button class="link cont" data-close>${L('Continue shopping')}</button>`:'';
 const free=Math.min(1,sub()/SHOP.freeDeliveryFrom);if(n&&!calm.matches&&free!==freeWas)$('bagSum').querySelector('.free i').animate([{transform:`scaleX(${freeWas})`},{transform:`scaleX(${free})`}],{duration:400,easing:'cubic-bezier(.2,.7,.2,1)'});freeWas=free;fresh=-1;
 $('bagSay').textContent=n?`${L('Total')} ${money(sub()+ship())}`:L('Your bag is empty');
 const wasOpen=$('side').firstElementChild?.open??!phone.matches;$('side').hidden=!n;$('form').hidden=!n;$('coNone').hidden=!!n;
 $('side').innerHTML=`<details${wasOpen?' open':''}><summary><h2>${L('Your order')}</h2><b>${money(sub()+ship())}</b></summary>`+(n?`<ul>${bag.map(l=>`<li><span>${lineName(l)}${isAr()?'،':','} ${lineSub(l)}${l.q>1?' × '+l.q:''}${inBox(l)}</span><span>${money(unit(l)*l.q)}</span></li>`).join('')}</ul>${sums()}`:'')+'</details>'};
const add=(s,z)=>{const l=bag.find(l=>l.s===s&&l.z===z);l?l.q++:bag.push({s,z,q:1});fresh=bag.indexOf(bag.find(l=>l.s===s&&l.z===z));added()};
const addBox=(z,box)=>{const l=bag.find(l=>l.box&&l.z===z&&l.box.join()===box.join());l?l.q++:bag.push({box:[...box],z,q:1});fresh=l?bag.indexOf(l):bag.length-1;added()};
const added=()=>{draw();if(!$('bag').open)$('bag').showModal();if(!calm.matches)$('n').animate([{translate:'0 4px'},{translate:'0 0'}],{duration:180,easing:'ease-out'})};
const drawAdmin=adminUi({img,nm,by,col,FAM,refresh:()=>refresh()});
const drawGifts=giftUi({img,nm,by,get,addBox});
$('bagBtn').onclick=()=>$('bag').showModal();$('menuBtn').onclick=()=>$('menu').showModal();$('fBtn').onclick=()=>$('fd').showModal();
$('lines').onclick=e=>{const b=e.target.closest('[data-q]');if(b){const i=+b.dataset.i,q=+b.dataset.q;const gone=!q||!(bag[i].q+=q);if(gone)bag.splice(i,1);draw();(!gone&&$('lines').querySelector(`[data-i="${i}"][data-q="${q}"]`)||$('bag').querySelector('[data-close]')).focus()}};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target.closest('a,[data-close]'))d.close();
 else if(e.target===d&&!('closedBy' in HTMLDialogElement.prototype)){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right)d.close()}}));
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add,F.z);if(e.target.closest('[data-clear]')){clear();shop(1);$('sort').focus()}
 if(e.target.closest('[data-search]')){if($('menu').open)$('menu').close();if(!isShop(location.hash.slice(1))){noFocus=1;nav='link';history.pushState(null,'','#shop');route(e)}scrollTo(0,0);$('q').focus()}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;if(a.closest('#tabs')){nav='tab';return}nav='link';const h=a.hash.slice(1);if(isShop(h)){clear();lastShop=null;if(a.hash===location.hash)route(e)}else if(a.hash===location.hash||h==='start'&&!location.hash){e.preventDefault();nav='';scrollTo({top:0,behavior:calm.matches?'auto':'smooth'})}});
let order;const thanks=()=>{if(!order)return;const {name,total,cash}=order,t=money(total);$('doneText').textContent=isAr()?`شكرًا لك، ${name}. إجمالي طلبك ${t}، والدفع ${cash?'نقدًا':'بالبطاقة'} عند الاستلام.`:`Thank you, ${name}. Your total is ${t}. You’ll pay by ${cash?'cash':'card'} on delivery.`};
// Arabic digits are fine everywhere; each problem is explained under its own field, in the language of the page.
document.addEventListener('input',e=>{const t=e.target;if(t.matches('input:not([type=number],[type=range],[type=checkbox],[type=radio])')&&/[٠-٩۰-۹]/.test(t.value)){const at=t.selectionStart;t.value=digits(t.value);t.setSelectionRange?.(at,at)}if(t.getAttribute('aria-invalid'))fault(t,wrong(t))},true);
const wrong=t=>t.hasAttribute('data-phone')?!/^\d{8}$/.test(t.value.replace(/[\s\-()]/g,'').replace(/^(\+|00)?974(?=\d{8}$)/,'')):!t.checkValidity();
const fault=(t,bad)=>{let s=$(t.id+'-e');if(!bad){s?.remove();t.removeAttribute('aria-invalid');t.removeAttribute('aria-describedby');return}if(!s){s=document.createElement('span');s.className='err';s.id=t.id+'-e';t.after(s)}s.textContent=t.title;t.setAttribute('aria-invalid','true');t.setAttribute('aria-describedby',s.id)};
$('form').onsubmit=e=>{e.preventDefault();if(!bag.length)return;const need=[...e.target.querySelectorAll('input[required]')];need.forEach(t=>fault(t,wrong(t)));const bad=need.find(wrong);if(bad){bad.focus();return}order={name:$('name').value.trim(),total:sub()+ship(),cash:$('cash').checked};thanks();bag=[];draw();e.target.reset();location.hash='order-placed'};

// ---- WhatsApp ----
const drawWa=()=>{const p=document.body.dataset.v==='prod'&&cur,m=isAr()?`مرحبًا NOTE، ${p?`أريد الاستفسار عن عطر ${nm(p)}.`:'لدي استفسار عن العطور.'}`:`Hello NOTE, ${p?`I have a question about ${nm(p)}.`:'I have a question about your perfumes.'}`;
 const to=`https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(m)}`;$('wa').href=to;document.querySelectorAll('.waLink').forEach(a=>a.href=to)};
// On phones the button steps aside while scrolling down and comes back on the way up, so it never sits on a buy button for long.
let waY=0;addEventListener('scroll',()=>{const d=scrollY-waY;if(Math.abs(d)<8)return;waY=scrollY;$('wa').classList.toggle('away',d>0)},{passive:true});
if(innerHeight<700&&phone.matches)$('wa').classList.add('away');
new IntersectionObserver(e=>document.querySelector('header').classList.toggle('stuck',!e.at(-1).isIntersecting)).observe(document.querySelector('.promo'));
$('skip').onclick=e=>{e.preventDefault();e.stopPropagation();const h=document.querySelector('main>section:not([hidden]) h1');h.scrollIntoView({block:'center'});h.focus({preventScroll:true})};

// ---- routes ----

const route=ev=>{const h=location.hash.slice(1),p=get(h),c=CAT.find(c=>c.toLowerCase()===h),f=FAM[h],v=p?'prod':isShop(h)?'shop':h==='gift-box'?'gift':h==='admin'?'admin':h==='checkout'?'checkout':h==='order-placed'&&$('doneText').textContent?'done':'start';
 const was=!$('v-shop').hidden;if(was&&v!=='shop')shopY=leaveY;
 for(const x of['start','shop','gift','admin','prod','checkout','done'])$('v-'+x).hidden=x!==v;
 document.body.dataset.v=v;if(p)product(p);drawWa();if(v==='start')drawShelf();
 const back=ev&&!nav&&!was&&h===lastShop,home=ev&&!nav&&v==='start';
 if(v==='shop'){if(!nav&&h!==lastShop)clear();if(f){if(h!==lastShop){clear();F.cat='';F.fam.add(h)}}else F.cat=c||'';F.col=COL[h]?h:'';lastShop=h;shop()}
 document.querySelectorAll('header nav a').forEach(a=>a.getAttribute('href')==='#'+h?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(ev){if(v==='shop'&&was&&nav==='tab')$('tabs').querySelector('[aria-current]')?.focus({preventScroll:true});
  else{scrollTo(0,back?shopY:home?homeY:0);if(!noFocus)$('v-'+v).querySelector('h1').focus({preventScroll:true})}noFocus=0}nav='';title()};
const title=()=>{const v=document.body.dataset.v||'start',h=v!=='start'&&$('v-'+v).querySelector('h1');document.title=(h?h.textContent+' | ':'')+'NOTE Perfume Market'};
let leaveY=0,homeY=0;addEventListener('scroll',()=>{if(!$('v-start').hidden&&/^#?(start)?$/.test(location.hash))homeY=scrollY;if(!$('v-shop').hidden&&isShop(location.hash.slice(1)))leaveY=scrollY},{passive:true});
history.scrollRestoration='manual';
// Pages cross-fade. When a perfume is opened from a card, its own bottle travels to the product page.
let picked=null,swiped=false;
document.addEventListener('click',e=>{picked=e.target.closest('.card>a,.mPic')?.querySelector('img:last-of-type')||null},true);
addEventListener('popstate',e=>{swiped=!!e.hasUAVisualTransition;if(e.hasUAVisualTransition)picked=null});
addEventListener('hashchange',ev=>{const from=picked;picked=null;
 if(!document.startViewTransition||calm.matches||document.hidden||swiped||[...document.querySelectorAll('dialog')].some(d=>getComputedStyle(d).display!=='none')){swiped=false;route(ev);return}
 if(from)from.style.viewTransitionName='bottle';let to;
 const t=document.startViewTransition(()=>{if(from)from.style.viewTransitionName='';route(ev);if(from&&(to=document.querySelector('#v-prod:not([hidden]) #view img')))to.style.viewTransitionName='bottle'});
 const end=()=>{if(to)to.style.viewTransitionName=''};t.finished.then(end,end);t.ready.catch(()=>{})});
// Redraw everything in the chosen language, keeping filters, bag, size and scroll position.
const render=rebuild=>{translatePage();home(rebuild);drawGifts();drawAdmin();panel();const m=F.max;setMax();$('max').value=F.max=Math.min(m,F.max);
 for(const [p,n] of nodes)n.innerHTML=card(p,F.z);shop();draw();thanks();
 if(!$('v-start').hidden)drawShelf();if(!$('v-prod').hidden&&cur)product(cur,1);drawWa();title();document.querySelectorAll('.err').forEach(s=>s.textContent=s.previousElementSibling.title)};
// After a change in the admin panel.
const refresh=()=>{facets();cards();clear();lastShop=null;bag=bag.filter(l=>l.box?l.box.every(get):get(l.s));if(cur&&!P.includes(cur))cur=null;render(true)};
$('lang').onclick=()=>{const y=scrollY;lang=isAr()?'en':'ar';try{localStorage.setItem('note-lang',lang)}catch{}render();scrollTo({top:y,behavior:'instant'})};
render();route();
}
