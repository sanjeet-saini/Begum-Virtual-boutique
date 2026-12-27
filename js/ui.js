// Buttons, product panel, cart, checkout, shop grid, bhasha.
import { BRAND, ROOMS, PRODUCTS, SIZES, CHART, SHOE, inr, t, L, state } from './data.js';
import * as S from './scene.js';
import { renderReport, addOrder } from './report.js';
const $ = q => document.querySelector(q), P = id => PRODUCTS.find(p => p.id === id), root = document.documentElement;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('aangan-photo-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('aangan-photo-' + k, JSON.stringify(v)); } catch { } } };
let cart = store.get('cart', []).filter(l => P(l.id)), cur = null, size = null, view = 'rail', from = null, unit = 'cm', nightOn = store.get('night', null), ord = { del: 'std', pay: 'card' };
state.lang = store.get('lang', 0);
const toast = (m, act) => { const e = $('#toast'); e.innerHTML = `<span>${m}</span>${act ? `<button>${act[0]}</button>` : ''}`; e.classList.add('on'); if (act) e.querySelector('button').onclick = () => { e.classList.remove('on'); act[1](); }; clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3600); };
const ic = (d, w = 22) => `<svg class="ic" viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { x: 'M5 5l14 14M19 5L5 19', l: 'M15 4l-8 8 8 8', r: 'M9 4l8 8-8 8', bag: 'M5 8h14l1 13H4L5 8zM8.5 10V7a3.5 3.5 0 017 0v3', plus: 'M12 5v14M5 12h14', ruler: 'M3 15L15 3l6 6L9 21zM7 11l2 2M10 8l3 3M13 5l2 2' };
const sizesOf = p => p.sizes || (p.kind === 'dress' ? SIZES : null), src = n => `img/${n}.webp`, thumb = (id, model) => src(model && P(id).model || P(id).img);
const count = () => cart.reduce((a, l) => a + l.qty, 0), subtotal = () => cart.reduce((a, l) => a + l.qty * P(l.id).price, 0);

// ---------- Dialog ----------
const dlg = $('#dlg'); let stack = null;
function show(title, cls, body, back) { dlg.className = cls; $('#dlg-t').textContent = title; $('#dlg-x').setAttribute('aria-label', t('close')); $('#dlg-b').innerHTML = ''; stack = back || null; if (typeof body === 'string') $('#dlg-b').innerHTML = body; if (!dlg.open) dlg.showModal(); $('#dlg-b').scrollTop = 0; S.setRunning(cls !== 'full'); return $('#dlg-b'); }
const hide = () => { if (dlg.open) dlg.close(); };
dlg.addEventListener('close', () => S.setRunning(true)); dlg.addEventListener('click', e => { if (e.target === dlg) hide(); }); $('#dlg-x').onclick = () => stack ? stack() : hide();

// ---------- Boutique bar ----------
function bar() {
  root.lang = ['en', 'hi', 'ar'][state.lang]; root.dir = state.lang === 2 ? 'rtl' : 'ltr';
  $('#rooms').innerHTML = ROOMS.map((r, i) => `<button data-r="${i}" aria-pressed="${i === S.view.room}">${L(r.name)}</button>`).join(''); $('#rooms').querySelectorAll('button').forEach(b => b.onclick = () => { if (cur) closeProduct(); S.goRoom(+b.dataset.r); });
  $('#b-shop').textContent = t('shop'); $('#b-menu').setAttribute('aria-label', t('menu')); $('#b-prev').setAttribute('aria-label', t('prev')); $('#b-next').setAttribute('aria-label', t('next')); $('#hint').textContent = t('hint');
  badge(); hotspots();
}
function badge(pop) { const b = $('#b-bag'), n = count(); b.setAttribute('aria-label', `${t('bag')}: ${n}`); b.innerHTML = ic(I.bag, 24) + (n ? `<i>${n}</i>` : ''); if (pop) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } store.set('cart', cart); }
let hs = [];
function hotspots() { const box = $('#hot'); box.innerHTML = PRODUCTS.map(p => `<button hidden data-id="${p.id}" aria-label="${p.name}, ${inr(p.price)}, ${sizesOf(p) ? t('pick') : t('add')}">${ic(I.plus, 20)}</button>`).join(''); hs = [...box.children].map(b => [b, P(b.dataset.id)]); hs.forEach(([b, p]) => b.onclick = () => sizesOf(p) ? openProduct(p.id) : addToBag(p.id, 'one')); }
function frame() { const ok = S.ready(); $('#hot').classList.toggle('on', ok); if (ok) for (const [b, p] of hs) { const on = p.room === S.view.room; b.hidden = !on; if (on) { const [x, y] = S.project(S.items[p.id]); b.style.transform = `translate(${x - 22}px,${y - 22}px)`; } } }

// ---------- Product ----------
function openProduct(id, src) { if (S.busy()) return; $('#toast').classList.remove('on'); cur = id; size = sizesOf(P(id)) ? null : 'one'; view = 'rail'; from = src || null; S.open(id); $('#hint').classList.add('off'); product(); document.body.classList.add('focus'); layout(); }
function layout() { const r = $('#stage').getBoundingClientRect(), a = $('#prod').getBoundingClientRect(), side = innerWidth >= 700; const rtl = root.dir === 'rtl'; S.setSheet(side ? { x: rtl ? (a.right - r.left + 10) / r.width : 0, y: .04, w: Math.max(.35, (r.width - a.width - 40) / r.width), h: (r.height - (innerWidth >= 960 ? 120 : 44)) / r.height } : { x: 0, y: 64 / r.height, w: 1, h: Math.max(.25, (r.height - a.height - 78) / r.height) }); }
function closeProduct() { cur = null; S.closeItem(); document.body.classList.remove('focus'); pic(null); if (from === 'shop') { from = null; shop(); } }
function pic(url, alt) { const e = $('#pic'); e.hidden = !url; e.innerHTML = url ? `<img src="${url}" alt="${alt}">` : ''; }
function setView(v) { view = v; const p = P(cur); S.zoomIn(v === 'detail'); pic(v === 'model' ? src(p.model) : null, `${p.name}, ${t(v)}`); product(); }
function product() {
  const p = P(cur), list = PRODUCTS.filter(q => q.room === p.room), i = list.indexOf(p), bag = p.kind === 'bag', vs = ['rail', ...(p.model ? ['model'] : []), 'detail'];
  $('#prod').innerHTML = `<div class="ph"><div><h2>${p.name}</h2><p>${L(p.color)} · ${L(p.fabric)}</p></div><button class="ico" id="p-x" aria-label="${t('close')}">${ic(I.x)}</button></div>
  <div class="pr"><strong>${inr(p.price)}</strong><div class="pn" dir="ltr"><button class="ico" id="p-l" aria-label="${t('prev')}">${ic(I.l)}</button><span dir="ltr">${i + 1} / ${list.length}</span><button class="ico" id="p-r" aria-label="${t('next')}">${ic(I.r)}</button></div></div>
  <div class="seg" role="group" aria-label="${t('view')}">${vs.map(v => `<button data-v="${v}" aria-pressed="${v === view}">${bag ? { rail: t('shelf'), model: t('model'), detail: t('closeup') }[v] : t(v)}</button>`).join('')}</div>
  ${!sizesOf(p) ? '' : `<div class="sz"><span>${t('size')}</span><button class="lnk" id="p-g">${ic(I.ruler, 20)}${t('guide')}</button></div><div class="sizes" role="group" aria-label="${t('size')}">${sizesOf(p).map(s => `<button data-s="${s}" aria-pressed="${s === size}">${s}</button>`).join('')}</div>`}
  <button class="cta" id="p-a" ${size ? '' : 'disabled'}>${size ? t('add') : t('pick')}</button><p class="tipx">${t('spin')}</p>`;
  const e = $('#prod'); e.setAttribute('aria-label', p.name); $('#p-x').onclick = closeProduct; const go = d => { const f = from, n = list[(i + d + list.length) % list.length].id; pic(null); openProduct(n, f); };
  $('#p-l').onclick = () => go(-1); $('#p-r').onclick = () => go(1); e.querySelectorAll('[data-v]').forEach(b => b.onclick = () => setView(b.dataset.v)); e.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { size = b.dataset.s; S.swing(cur); product(); }); if ($('#p-g')) $('#p-g').onclick = () => guide(p); $('#p-a').onclick = () => addToBag(cur, size); requestAnimationFrame(layout);
}
function addToBag(id, sz) {
  if (S.busy()) return; $('#toast').classList.remove('on'); if (!cur) S.open(id); const src = from; cur = null; from = null; pic(null); document.body.classList.remove('focus'); document.body.classList.add('adding'); $('#hint').classList.add('off');
  S.drop(id, () => { const l = cart.find(x => x.id === id && x.size === sz); l ? l.qty++ : cart.push({ id, size: sz, qty: 1 }); badge(true); document.body.classList.remove('adding'); toast(`${P(id).name}: ${t('added')}`, [t('view'), bagView]); if (src === 'shop') setTimeout(shop, 700); });
}

// ---------- Size guide ----------
let me = store.get('fit', { b: 88, w: 70, h: 96 });
function guide(p, tab = 'chart') {
  if (p.sizes) { // jooton ka chart
    const b = show(t('guide'), 'sheet', `<table><thead><tr><th>EU</th><th>UK</th><th>${t('foot')}</th></tr></thead><tbody>${p.sizes.map(s => `<tr><th scope="row"><button data-s="${s}" aria-pressed="${s === size}">${s}</button></th><td>${SHOE[s][0]}</td><td><span dir="ltr">${SHOE[s][1]} cm</span></td></tr>`).join('')}</tbody></table><details open><summary>${t('how')}</summary><p>${t('hf')}</p></details><p class="note">${t('sample')}</p>`);
    b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => { size = x.dataset.s; hide(); product(); }); return;
  }
  const cm = v => unit === 'cm' ? v : (v / 2.54).toFixed(1).replace(/\.0$/, ''), rg = (a, b) => `<span dir="ltr">${cm(a)}–${cm(b)}</span>`;
  const need = ['b', 'w', 'h'].map((k, i) => SIZES.findIndex(s => me[k] <= CHART[s][i * 2 + 1])), best = need.includes(-1) ? null : SIZES[Math.max(...need)];
  const b = show(t('guide'), 'sheet', `<div class="rowx"><div class="seg" role="group">${['chart', 'find'].map(k => `<button data-t="${k}" aria-pressed="${k === tab}">${t(k)}</button>`).join('')}</div><div class="seg s" role="group">${['cm', 'in'].map(u => `<button data-u="${u}" aria-pressed="${u === unit}">${u}</button>`).join('')}</div></div>` +
    (tab === 'chart' ? `<table><thead><tr><th>${t('size')}</th><th>${t('bust')}</th><th>${t('waist')}</th><th>${t('hips')}</th></tr></thead><tbody>${SIZES.map(s => `<tr class="${s === size ? 'sel' : ''}"><th scope="row"><button data-s="${s}" aria-pressed="${s === size}">${s}</button></th>${[0, 2, 4].map(i => `<td>${rg(CHART[s][i], CHART[s][i + 1])}</td>`).join('')}</tr>`).join('')}</tbody></table>`
      : `<div class="fit">${[['b', 'bust', 74, 112], ['w', 'waist', 56, 96], ['h', 'hips', 80, 122]].map(([k, n, a, z]) => `<label for="fit-${k}">${t(n)}<output dir="ltr">${cm(me[k])} ${unit}</output><input type="range" id="fit-${k}" min="${a}" max="${z}" value="${me[k]}"></label>`).join('')}<div class="ans">${best ? `<span>${t('yours')}</span><strong>${best}</strong><button class="cta" id="g-use">${t('use')} ${best}</button>` : `<p>${t('bigger')}</p>`}</div></div>`) +
    `<details><summary>${t('how')}</summary><ul><li>${t('h1')}</li><li>${t('h2')}</li><li>${t('h3')}</li></ul></details><p class="note">${t('sample')}</p>`);
  b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => guide(p, x.dataset.t)); b.querySelectorAll('[data-u]').forEach(x => x.onclick = () => { unit = x.dataset.u; guide(p, tab); }); const pick = s => { size = s; hide(); product(); };
  b.querySelectorAll('[data-s]').forEach(x => x.onclick = () => pick(x.dataset.s)); if ($('#g-use')) $('#g-use').onclick = () => pick(best);
  b.querySelectorAll('input').forEach(x => x.oninput = () => { me[x.id.slice(-1)] = +x.value; store.set('fit', me); x.previousElementSibling.textContent = `${cm(+x.value)} ${unit}`; }); b.querySelectorAll('input').forEach(x => x.onchange = () => { const id = x.id; guide(p, 'find'); $('#' + id).focus(); });
}

// ---------- Cart, checkout ----------
const szn = s => s === 'one' ? t('oneSize') : `${t('size')} ${s}`;
function bagView() {
  if (S.busy()) return; if (cur) closeProduct();
  const b = show(t('bag'), 'side', cart.length ? `<ul class="cart">${cart.map((l, i) => { const p = P(l.id); return `<li><img src="${thumb(p.id)}" alt=""><div><b>${p.name}</b><span>${szn(l.size)}</span><div class="qty" dir="ltr"><button data-m="${i}" aria-label="− ${p.name}">−</button><span>${l.qty}</span><button data-p="${i}" aria-label="+ ${p.name}">+</button></div></div><div class="e"><b>${inr(p.price * l.qty)}</b><button class="lnk" data-x="${i}">${t('remove')}</button></div></li>`; }).join('')}</ul><div class="foot"><p class="tot"><span>${t('sub')}</span><b>${inr(subtotal())}</b></p><button class="cta" id="c-go">${t('checkout')}</button><button class="line" id="c-k">${t('keep')}</button></div>` : `<div class="empty">${ic(I.bag, 64)}<p>${t('empty')}</p><button class="cta" id="c-k">${t('keep')}</button></div>`);
  const ch = (i, d) => { cart[i].qty += d; if (cart[i].qty < 1) cart.splice(i, 1); badge(); bagView(); }; b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => ch(+x.dataset.m, -1)); b.querySelectorAll('[data-p]').forEach(x => x.onclick = () => ch(+x.dataset.p, 1)); b.querySelectorAll('[data-x]').forEach(x => x.onclick = () => ch(+x.dataset.x, -999)); $('#c-k').onclick = hide; if ($('#c-go')) $('#c-go').onclick = checkout;
}
const lines = (c = cart) => `<ul class="mini">${c.map(l => `<li><img src="${thumb(l.id)}" alt=""><span>${P(l.id).name}<small>${szn(l.size)} × ${l.qty}</small></span><b>${inr(P(l.id).price * l.qty)}</b></li>`).join('')}</ul>`;
function checkout() {
  const ship = ord.del === 'exp' ? 199 : 0, rad = (n, k, a, x, y) => `<label class="opt"><input type="radio" name="${n}" id="o-${k}" value="${k}" ${ord[n] === k ? 'checked' : ''}><b>${a}</b>${x ? `<span>${x}</span><em>${y}</em>` : ''}</label>`;
  const b = show(t('checkout'), 'side', `<p class="note">${t('demo')}</p><details open><summary>${t('summary')} (${count()})</summary>${lines()}</details><fieldset><legend>${t('delivery')}</legend><div class="two">${rad('del', 'std', t('std'), t('d23'), t('free'))}${rad('del', 'exp', t('exp'), t('d1'), inr(199))}</div></fieldset><fieldset><legend>${t('pay')}</legend><div class="two">${rad('pay', 'card', t('card'))}${rad('pay', 'cod', t('cod'))}</div></fieldset><div class="foot"><p><span>${t('sub')}</span><span>${inr(subtotal())}</span></p><p><span>${t('delivery')}</span><span>${ship ? inr(ship) : t('free')}</span></p><p class="tot"><span>${t('total')}</span><b>${inr(subtotal() + ship)}</b></p><button class="cta" id="o-go">${t('finish')}</button><button class="line" id="o-b">${t('back')}</button></div>`, bagView);
  b.querySelectorAll('input').forEach(x => x.onchange = () => { ord[x.name] = x.value; checkout(); $('#o-' + x.value).focus(); }); $('#o-b').onclick = bagView;
  $('#o-go').onclick = () => { const c = cart, total = subtotal() + ship; addOrder(c); show(t('done'), 'side', `<svg class="tick" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path d="M19 33l9 9 18-20"/></svg><p class="note mid">${t('donep')}</p>${lines(c)}<div class="foot"><p><span>${t('delivery')}</span><span>${t(ord.del)} · ${t(ord.del === 'std' ? 'd23' : 'd1')}</span></p><p><span>${t('pay')}</span><span>${t(ord.pay)}</span></p><p class="tot"><span>${t('total')}</span><b>${inr(total)}</b></p><button class="cta" id="o-k">${t('keep')}</button></div>`); cart = []; badge(); $('#o-k').onclick = hide; };
}

// ---------- Shop grid ----------
const sf = { cat: 'all', q: '', sort: 'feat', model: false };
function shop() {
  if (S.busy()) return; if (cur) { from = null; closeProduct(); }
  const cats = [['all', t('all')], ['dresses', t('dresses')], ['bags', L(ROOMS[1].name)], ['shoes', L(ROOMS[3].name)], ['r0', L(ROOMS[0].name)], ['r2', L(ROOMS[2].name)]];
  const b = show(t('coll'), 'full', `<div class="tools"><input type="search" id="s-q" placeholder="${t('search')}" aria-label="${t('search')}"><label class="sel"><span class="vh">${t('sort')}</span><select id="s-s">${['feat', 'low', 'high'].map(k => `<option value="${k}" ${k === sf.sort ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="s-m" ${sf.model ? 'checked' : ''}>${t('model')}</label></div><div class="cats" role="group">${cats.map(([k, n]) => `<button data-c="${k}" aria-pressed="${k === sf.cat}">${n}</button>`).join('')}</div><p class="note" id="s-n" role="status"></p><div class="grid" id="s-g"></div>`);
  $('#s-q').value = sf.q; const draw = () => {
    const q = sf.q.trim().toLowerCase(); let l = PRODUCTS.filter(p => (sf.cat === 'all' || p.cat === sf.cat || 'r' + p.room === sf.cat) && (!q || [p.name, ...p.color, ...p.fabric, p.cat].join(' ').toLowerCase().includes(q))); if (sf.sort !== 'feat') l = [...l].sort((a, z) => (a.price - z.price) * (sf.sort === 'low' ? 1 : -1));
    $('#s-n').textContent = l.length ? `${l.length} ${l.length === 1 && !state.lang ? 'piece' : t('pieces')}` : t('none'); $('#s-g').innerHTML = l.map(p => `<button data-id="${p.id}"><img src="${thumb(p.id, sf.model)}" alt="" loading="lazy"><b>${p.name}</b><span>${L(p.color)}</span><strong>${inr(p.price)}</strong></button>`).join(''); $('#s-g').querySelectorAll('button').forEach(x => x.onclick = () => { hide(); openProduct(x.dataset.id, 'shop'); });
  };
  draw(); $('#s-q').oninput = e => { sf.q = e.target.value; draw(); }; $('#s-s').onchange = e => { sf.sort = e.target.value; draw(); }; $('#s-m').onchange = e => { sf.model = e.target.checked; draw(); }; b.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { sf.cat = x.dataset.c; b.querySelectorAll('[data-c]').forEach(y => y.setAttribute('aria-pressed', y === x)); draw(); });
}

// ---------- Menu ----------
const isNight = () => nightOn ?? false;
function applyNight() { const n = isNight(); document.body.classList.toggle('night', n); S.setNight(n); }
new MutationObserver(applyNight).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
function menu() {
  if (S.busy()) return; if (cur) { from = null; closeProduct(); }
  const b = show(t('menu'), 'side left', `<h3>${t('lang')}</h3><div class="seg" role="group">${['English', 'हिन्दी', 'العربية'].map((n, i) => `<button data-l="${i}" aria-pressed="${i === state.lang}">${n}</button>`).join('')}</div><label class="chk big2"><input type="checkbox" id="m-n" ${isNight() ? 'checked' : ''}>${t('night')}</label><h3>${t('owner')}</h3><button class="nav" id="m-r">${t('report')}${ic(I.r)}</button>`);
  b.querySelectorAll('[data-l]').forEach(x => x.onclick = () => { state.lang = +x.dataset.l; store.set('lang', state.lang); bar(); menu(); });
  $('#m-n').onchange = e => { nightOn = e.target.checked; store.set('night', nightOn); applyNight(); }; $('#m-r').onclick = () => renderReport(show(t('report'), 'full', '', menu), toast);
}

// ---------- Start ----------
$('#b-shop').onclick = shop; $('#b-menu').onclick = menu; $('#b-bag').onclick = bagView; $('#b-prev').onclick = () => { if (!S.busy()) S.stepRoom(-1); }; $('#b-next').onclick = () => { if (!S.busy()) S.stepRoom(1); };
$('#b-menu').innerHTML = ic('M4 7h16M4 12h16M4 17h10', 24); $('#b-prev').innerHTML = ic(I.l, 26); $('#b-next').innerHTML = ic(I.r, 26);
addEventListener('keydown', e => { if (dlg.open || /INPUT|SELECT/.test(e.target.tagName) || S.busy()) return; if (e.key === 'Escape' && cur) closeProduct(); const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) cur ? $(d < 0 ? '#p-l' : '#p-r').click() : S.stepRoom(d); }); addEventListener('resize', () => cur && layout());
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('40px "Rozha One"'), document.fonts.load('16px "Anek Latin"')]), new Promise(r => setTimeout(r, 2500))]); } catch { }
  try {
    await S.boot($('#cv'), { room: () => { $('#rooms').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === S.view.room)); $('#hint').classList.add('off'); }, pick: id => openProduct(id), frame }, k => { $('#load i').style.width = k * 100 + '%'; });
  } catch (e) { console.error(e); $('#load p').textContent = 'The shop could not open: ' + (e.message || e); return; }
  applyNight(); bar(); $('#load').classList.add('gone'); document.body.classList.add('open-now'); setTimeout(() => $('#hint').classList.add('off'), 9000);
  window.__shop = { S, openProduct, setView, addToBag, shop, menu, bagView, checkout, guide };
})();
