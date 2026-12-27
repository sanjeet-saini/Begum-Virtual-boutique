// Sales report: neeche ka data nakli (sample) hai. Asli orders jodne ke liye ORDERS badlo.
import { PRODUCTS, inr, t, L, state } from './data.js';
let s = 20261; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const DAY = 864e5, mid = new Date(); mid.setHours(0, 0, 0, 0);
const day = i => { const d = new Date(mid); d.setDate(d.getDate() - i); return d; };
export const ORDERS = [];
for (let i = 60; i >= 0; i--) { const d = day(i), n = Math.round(2 + (60 - i) * .055 + (d.getDay() % 6 === 0 ? 2.4 : 0) + rnd() * 3); for (let k = 0; k < n; k++) { const p = PRODUCTS[Math.floor(rnd() ** 1.35 * PRODUCTS.length)], c = rnd(), q = rnd() > .9 ? 2 : 1; ORDERS.push({ d, ago: i, pid: p.id, qty: q, amt: p.price * q, ch: c < .5 ? 'online' : c < .86 ? 'wa' : 'manual', ref: rnd() < .05 }); } }
export const addOrder = lines => lines.forEach(l => ORDERS.push({ d: day(0), ago: 0, pid: l.id, qty: l.qty, amt: l.qty * PRODUCTS.find(p => p.id === l.id).price, ch: 'online', ref: false }));
const f = { days: 30, ch: 'all' };
const loc = () => ['en-IN', 'hi-IN', 'ar'][state.lang], fmt = d => d.toLocaleDateString(loc(), { day: 'numeric', month: 'short' });
const sum = a => { const gross = a.reduce((x, o) => x + o.amt, 0), ref = a.reduce((x, o) => x + (o.ref ? o.amt : 0), 0); return { gross, ref, net: gross - ref, n: a.length }; };
const CH = [['online', 'var(--accent)'], ['wa', '#1f8f5f'], ['manual', '#d89a2b']];
const slice = (from, to, ch = f.ch) => ORDERS.filter(o => o.ago >= from && o.ago < to && (ch === 'all' || o.ch === ch));

export function renderReport(el, toast) {
  const cur = slice(0, f.days), old = slice(f.days, f.days * 2), a = sum(cur), b = sum(old), g = b.net ? (a.net - b.net) / b.net * 100 : 0;
  const every = slice(0, f.days, 'all'), tot = sum(every).net, chs = CH.map(([k, c]) => [k, c, sum(every.filter(o => o.ch === k)).net]);
  const top = PRODUCTS.map(p => { const o = cur.filter(x => x.pid === p.id && !x.ref); return { p, u: o.reduce((x, y) => x + y.qty, 0), v: o.reduce((x, y) => x + y.amt, 0) }; }).sort((x, y) => y.v - x.v).slice(0, 5);
  el.innerHTML = `<p class="note">${t('fict')} · ${fmt(day(f.days - 1))} – ${fmt(day(0))}</p>
  <div class="rowx"><div class="seg" role="group" aria-label="${t('days')}">${[7, 14, 30].map(d => `<button data-d="${d}" aria-pressed="${d === f.days}">${d} ${t('days')}</button>`).join('')}</div>
  <label class="sel"><span class="vh">${t('channel')}</span><select id="r-ch"><option value="all">${t('allch')}</option>${CH.map(([k]) => `<option value="${k}" ${k === f.ch ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label><button class="line" id="r-csv">${t('csv')}</button></div>
  <div class="big"><div><span>${t('net')}</span><strong>${inr(a.net)}</strong></div><p class="${g < 0 ? 'down' : 'up'}"><b dir="ltr">${g < 0 ? '−' : '+'}${Math.abs(g).toFixed(1)}%</b> ${t('vs')}</p></div>
  <dl class="kp">${[['gross', inr(a.gross)], ['refunds', inr(a.ref)], ['orders', a.n], ['avg', inr(a.n ? a.net / a.n : 0)]].map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>
  <h3>${t('daily')}</h3><p class="keyx"><i></i>${t('now')} <i class="d"></i>${t('before')}</p><svg id="r-svg" role="img" aria-label="${t('daily')}" height="210"></svg>
  <h3>${t('channel')}</h3><div class="stackbar">${chs.map(([k, c, v]) => `<i style="width:${tot ? v / tot * 100 : 0}%;background:${c}"></i>`).join('')}</div>
  <ul class="lst">${chs.map(([k, c, v]) => `<li><button data-ch="${k}" aria-pressed="${f.ch === k}"><i style="background:${c}"></i>${t(k)}<span>${tot ? (v / tot * 100).toFixed(0) : 0}%</span><b>${inr(v)}</b></button></li>`).join('')}</ul>
  <h3>${t('top')}</h3><ol class="tops">${top.map(x => `<li><div><b>${x.p.name}</b><span>${x.u} ${t('sold')}</span><b>${inr(x.v)}</b></div><i style="width:${top[0].v ? x.v / top[0].v * 100 : 0}%"></i></li>`).join('')}</ol>`;
  const re = () => renderReport(el, toast);
  el.querySelectorAll('[data-d]').forEach(q => q.onclick = () => { f.days = +q.dataset.d; re(); }); el.querySelectorAll('[data-ch]').forEach(q => q.onclick = () => { f.ch = f.ch === q.dataset.ch ? 'all' : q.dataset.ch; re(); });
  el.querySelector('#r-ch').onchange = e => { f.ch = e.target.value; re(); };
  el.querySelector('#r-csv').onclick = async () => {
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const csv = 'date,product,quantity,channel,gross_inr,refund_inr,net_inr\n' + cur.map(o => [iso(o.d), PRODUCTS.find(p => p.id === o.pid).name, o.qty, { online: 'Online checkout', wa: 'WhatsApp', manual: 'Manual entry' }[o.ch], o.amt, o.ref ? o.amt : 0, o.ref ? 0 : o.amt].join(',')).join('\n');
    const dl = window.claude?.use ? await Promise.race([window.claude.use('downloads'), new Promise(r => setTimeout(r, 2500, null))]).catch(() => null) : null;
    try { if (dl) { await dl.save({ filename: `sales-${f.days}-days.csv`, data: csv }); return toast(t('saved')); } if (!window.claude) { const u = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })), k = document.createElement('a'); k.href = u; k.download = `sales-${f.days}-days.csv`; k.click(); setTimeout(() => URL.revokeObjectURL(u), 5e3); return toast(t('saved')); } } catch { }
    try { await navigator.clipboard.writeText(csv); toast('CSV: ' + t('copied')); } catch { toast(t('failcopy')); }
  };
  const svg = el.querySelector('#r-svg'), per = (from) => Array.from({ length: f.days }, (_, i) => sum(slice(from + f.days - 1 - i, from + f.days - i)).net), A = per(0), B = per(f.days);
  const draw = () => {
    const w = svg.clientWidth || 340, h = 210, l = 46, r = 10, top = 12, bot = 26, raw = Math.max(...A, ...B, 1), st = [1e4, 2e4, 25e3, 5e4, 1e5, 2e5].find(x => raw / x <= 4) || 5e5, mx = Math.ceil(raw / st) * st; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const X = i => l + i / (f.days - 1) * (w - l - r), Y = v => h - bot - v / mx * (h - top - bot), path = a => a.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
    let o = ''; for (let v = 0; v <= mx; v += st) o += `<line x1="${l}" x2="${w - r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${l - 8}" y="${Y(v) + 4}" text-anchor="end">${v ? '₹' + v / 1e3 + 'k' : '₹0'}</text>`;
    for (const i of [0, Math.floor((f.days - 1) / 2), f.days - 1]) o += `<text x="${X(i)}" y="${h - 6}" text-anchor="${i === 0 ? 'start' : i === f.days - 1 ? 'end' : 'middle'}">${fmt(day(f.days - 1 - i))}</text>`;
    svg.innerHTML = o + `<path class="area" d="${path(A)}L${X(f.days - 1)} ${Y(0)}L${X(0)} ${Y(0)}Z"/><path class="old" d="${path(B)}"/><path class="cur" d="${path(A)}"/><g class="tip"></g>`;
    svg.onpointermove = e => { const q = svg.getBoundingClientRect(), i = Math.max(0, Math.min(f.days - 1, Math.round((e.clientX - q.left - l) / (w - l - r) * (f.days - 1)))), x = X(i), rt = x > w - 130; svg.querySelector('.tip').innerHTML = `<line x1="${x}" x2="${x}" y1="${top}" y2="${h - bot}"/><circle cx="${x}" cy="${Y(A[i])}" r="5"/><text x="${rt ? x - 9 : x + 9}" y="${top + 10}" text-anchor="${rt ? 'end' : 'start'}">${fmt(day(f.days - 1 - i))}: ${inr(A[i])}</text>`; };
    svg.onpointerleave = () => svg.querySelector('.tip').innerHTML = '';
  };
  draw(); new ResizeObserver(() => { const v = svg.getAttribute('viewBox'); if (svg.isConnected && v.split(' ')[2] != svg.clientWidth) draw(); }).observe(svg);
}
