// Photo wali dukaan: kamre slide, kapde ki physics, jhoolte tag, blur aur shopping bag.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { photoCloth } from './cloth.js';
import { softView } from './soft.js';
import { PRODUCTS, ROOMS, BRAND, inr } from './data.js';
const V3 = THREE.Vector3, cl = (x, a, b) => Math.max(a, Math.min(b, x)), N = ROOMS.length;
const PX = 200, W = 941 / PX, H = 1672 / PX, X = p => (p - 470.5) / PX, Y = p => (836 - p) / PX; // photo ke pixel se jagah
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, items = {}, view = { room: 0 };
const FOV = 24, tan = Math.tan(FOV * Math.PI / 360), DIST = H / 2 / tan, tint = { value: new THREE.Color(1, 1, 1) };
export let mode = 'webgl';
let soft = null, art = {}, R, scene, cam, canvas, on = {}, rt, b1, b2, quad, qs, qc, blurM, mixM, backs = [], shopper, W0 = 1, H0 = 1, camX = 0, camV = 0, target = 0, focus = null, blur = 0, zoom = 0, zoomT = 0, night = 0, nightT = 0, sheet = { x: 0, y: 0, w: 1, h: 1 }, time = 0, last = 0, acc = 0, seq = null, running = true, hand = null, drag = null, slow = 0;
const mod = n => ((n % N) + N) % N;

async function load(name) { const r = await fetch(`img/${name}.webp`); if (!r.ok) throw Error(name); const url = URL.createObjectURL(await r.blob()), im = new Image(); im.src = url; await im.decode(); return im; }
const tex = im => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
function canvasTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

// Photo apne asli rang me. Kapda mudta hai tabhi roshni badalti hai.
const VS = `attribute vec3 n0;varying vec2 v;varying float d;uniform vec3 L;void main(){v=uv;d=dot(normal,L)-dot(n0,L);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS = `varying vec2 v;varying float d;uniform sampler2D map;uniform vec3 tint;uniform float gloss;void main(){vec4 c=texture2D(map,v);if(c.a<.01)discard;float k=clamp(d*1.7,-.5,.6);vec3 q=c.rgb*(1.+k)+c.rgb*gloss*pow(max(d,0.),1.5)*2.;gl_FragColor=vec4(q*tint,c.a);\n#include <colorspace_fragment>\n}`;
const clothMat = (map, gloss) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: map }, tint, gloss: { value: gloss }, L: { value: new V3(-.62, .35, .7).normalize() } }, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
const flat = (map, o = {}) => { const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, ...o }); m.color = tint.value; return m; };
const shade = map => new THREE.MeshDepthMaterial({ map, alphaTest: .5, side: THREE.DoubleSide });

export async function boot(cv, handlers, progress) {
  canvas = cv; on = handlers; const names = [...ROOMS.map(r => r.img), ...PRODUCTS.map(p => p.img), 'shopper', 'logo', 'logo-gold'], im = {}; let k = 0;
  await Promise.all(names.map(async n => { im[n] = await load(n); progress(++k / (names.length + 1)); }));
  scene = new THREE.Scene(); scene.background = new THREE.Color('#d2b088'); cam = new THREE.PerspectiveCamera(FOV, 1, 1, 60);
  const sun = new THREE.DirectionalLight('#fff', 1); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 1, far: 30 }); sun.shadow.mapSize.set(2048, 1024); sun.shadow.radius = 9; sun.shadow.blurSamples = 14; sun.shadow.bias = -.0004; scene.add(sun, sun.target); scene.userData.sun = sun;
  const rt0 = ROOMS.map(r => tex(im[r.img])), sign = canvasTex(1024, 1024, (c, w) => { // deewar par logo aur naam
    c.shadowColor = 'rgba(60,28,8,.55)'; c.shadowBlur = 26; c.shadowOffsetX = 14; c.shadowOffsetY = 18; c.drawImage(im.logo, 172, 30, 680, 680);
    c.shadowBlur = 12; c.shadowOffsetX = 7; c.shadowOffsetY = 8; c.font = `190px "Rozha One", Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const g = c.createLinearGradient(0, 770, 0, 950); g.addColorStop(0, '#a97a35'); g.addColorStop(.5, '#6b4517'); g.addColorStop(1, '#8c6128'); c.fillStyle = g; c.fillText(BRAND, w / 2, 860, w - 60);
  });
  const post = canvasTex(64, 1024, (c, w, h) => { c.drawImage(im[ROOMS[0].img], 892, 440, 46, 1020, 0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(90,50,15,.42)'); g.addColorStop(.16, 'rgba(255,235,205,.28)'); g.addColorStop(.6, 'rgba(255,235,205,0)'); g.addColorStop(1, 'rgba(90,50,15,.46)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  for (let i = -2; i <= 2; i++) { // peeche ki photos, camera ke saath bichhti rehti hain
    const g = new THREE.Group(), b = new THREE.Mesh(new THREE.PlaneGeometry(W, H), flat(rt0[0], { transparent: false })), s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flat(sign)); s.position.set(0, Y(352), .01); s.renderOrder = 1;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.2, H), flat(post)); p.position.set(W / 2, 0, .02); p.renderOrder = 2; g.add(b, s, p); g.userData.b = b; scene.add(g); backs.push(g);
  } backs.tex = rt0;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(W * 6, H), new THREE.ShadowMaterial({ color: '#3b1f08', opacity: .36, depthTest: false, depthWrite: false })); sh.receiveShadow = true; sh.renderOrder = 3; scene.add(sh); scene.userData.sh = sh;
  for (const p of PRODUCTS) { const it = items[p.id] = build(p, im[p.img]); scene.add(it.world); place(it); it.pos.copy(it.at); settle(it); }
  shopper = buildShopper(im.shopper, im['logo-gold']); scene.add(shopper); art = { photos: ROOMS.map(r => im[r.img]), sign: sign.image, post: post.image };
  try { if (window.__soft) throw Error('test'); startGL(); } catch (e) { console.warn('WebGL nahi mila, 2D canvas chalega:', e.message); startSoft(); }
  new ResizeObserver(resize).observe(canvas.parentElement); progress(1); if (!window.__still) requestAnimationFrame(loop);
}
function startGL() {
  let err; for (const o of [{ antialias: true, powerPreference: 'high-performance' }, { antialias: false }]) { try { R = new THREE.WebGLRenderer({ canvas, ...o }); break; } catch (e) { err = e; } } if (!R) throw err;
  R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = THREE.VSMShadowMap; makeBlur(); resize(); render(); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!soft) startSoft(); }); bind();
}
function startSoft() {
  const c = canvas.cloneNode(false); canvas.replaceWith(c); canvas = c; R = null; mode = 'canvas'; const order = Object.values(items).sort((a, b) => a.p.order - b.p.order);
  soft = softView({ canvas, ...art, W, H, DIST, tan, items, order, shopper, rooms: N, shopperArt: shopper.userData.art }); resize(); bind(); render();
}
function build(p, im) {
  const dress = p.kind === 'dress', h = p.h / PX, w = h * im.width / im.height, map = tex(im), c = photoCloth(w, h, p.hook, dress ? p.pin || .115 : 0, !dress);
  const it = { p, c, g: new THREE.Object3D(), world: new THREE.Group(), ghosts: [], home: new V3(X(p.at[0]), Y(p.at[1]), dress ? .22 + p.order * .05 : .2), at: new V3(), pos: new V3(), vel: new V3(), yaw: 0, vyaw: 0, az: 0, vaz: 0, bx: 0, vbx: 0, bz: 0, vbz: 0, scale: 1, h, hw: w * .36, w };
  const m = new THREE.Mesh(c.geo, clothMat(map, { satin: .5 }[p.fabric[0].toLowerCase()] ?? .3)); m.customDepthMaterial = shade(map); m.castShadow = true; m.frustumCulled = false; m.renderOrder = 10 + p.order * 3;
  const tagMap = canvasTex(256, 368, (c, w, h) => { c.beginPath(); c.moveTo(46, 5); c.lineTo(w - 46, 5); c.lineTo(w - 5, 54); c.lineTo(w - 5, h - 5); c.lineTo(5, h - 5); c.lineTo(5, 54); c.closePath(); const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#fffdf8'); g.addColorStop(1, '#efe6d8'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(120,90,50,.35)'; c.lineWidth = 2; c.stroke(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(w / 2, 34, 10, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#a07a3a'; c.lineWidth = 6; c.beginPath(); c.arc(w / 2, 34, 13, 0, 7); c.stroke(); c.fillStyle = '#2b1c10'; c.textAlign = 'center'; c.font = '46px "Rozha One", Georgia, serif'; c.fillText(BRAND, w / 2, 116, w - 40); c.fillRect(34, 138, w - 68, 2); c.font = '600 58px "Anek Latin", system-ui, sans-serif'; c.fillText('₹', w / 2, 206); c.font = '600 88px "Anek Latin", system-ui, sans-serif'; c.fillText(inr(p.price).slice(1), w / 2, 290, w - 24); });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(.35, .503), flat(tagMap)); card.customDepthMaterial = shade(tagMap); card.castShadow = true; card.renderOrder = m.renderOrder + 2; const str = new THREE.Mesh(new THREE.PlaneGeometry(.009, 1), new THREE.MeshBasicMaterial({ color: '#4a3018', depthTest: false, transparent: true, side: THREE.DoubleSide })); str.renderOrder = m.renderOrder + 1; for (const o of [card, str]) o.frustumCulled = false;
  it.tagAt = new V3((p.tag[0] - p.hook) * w, dress ? -p.tag[1] * h : (1 - p.tag[1]) * h, .1); it.im = im; it.tagArt = tagMap.image; it.n0 = c.geo.attributes.n0.array; it.tagWorld = new V3(); it.tag = { card, str, L: dress ? .5 : .4 * (p.tagK || 1), p: new V3(), q: new V3(), tw: 0, vtw: 0 }; it.parts = [m, str, card]; it.world.add(m, str, card);
  if (!dress) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, .16), flat(canvasTex(256, 64, (c, w, h) => { c.scale(1, h / w); const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(45,22,5,.75)'); g.addColorStop(.6, 'rgba(45,22,5,.35)'); g.addColorStop(1, 'rgba(45,22,5,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }))); f.renderOrder = 4; it.floor = f; scene.add(f); }
  if (N === 2) for (const o of it.parts) { const g = new THREE.Mesh(o.geometry, o.material); g.customDepthMaterial = o.customDepthMaterial; g.castShadow = o.castShadow; g.renderOrder = o.renderOrder; g.frustumCulled = false; g.matrixAutoUpdate = false; it.ghosts.push([g, o]); scene.add(g); }
  return it;
}
function buildShopper(im, logo) {
  const g = new THREE.Group(), w = im.width, h = im.height, u = 1.6 / w, rim = Math.round(h * .338), back = Math.round(h * .306), map = tex(im); // rim: saamne ki deewar ka upari kinara
  const cv = f => canvasTex(w, h, c => { c.drawImage(im, 0, 0); f(c); });
  const front = cv(c => { c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.rect(0, rim, w, h); c.rect(0, 0, w, back - 2); c.rect(w * .255, back - 3, w * .068, rim); c.rect(w * .70, back - 3, w * .07, rim); c.fill(); c.globalCompositeOperation = 'source-over'; const s = c.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(255,255,255,.10)'); s.addColorStop(.35, 'rgba(255,255,255,0)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = s; c.fillRect(0, 0, w, h); c.drawImage(logo, w * .275, h * .40, w * .45, w * .45); const t = c.createLinearGradient(0, h * .76, 0, h * .9); t.addColorStop(0, '#f1d9a2'); t.addColorStop(.5, '#b98a3e'); t.addColorStop(1, '#e6c480'); c.fillStyle = t; c.font = `${w * .17}px "Rozha One", Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(BRAND, w / 2, h * .82, w * .76); });
  const geo = () => { const q = new THREE.PlaneGeometry(1.6, h * u, 16, 24); q.translate(0, h * u / 2, 0); return q; }, A = new THREE.Mesh(geo(), flat(map)), B = new THREE.Mesh(geo(), flat(front)); A.renderOrder = 5; B.renderOrder = 40; B.position.z = .02; g.add(A, B); g.userData = { A, B, rest: A.geometry.attributes.position.array.slice(), rim: (h - rim) * u, art: { back: im, front: front.image } }; g.visible = false; for (const o of g.children) o.layers.set(1), o.frustumCulled = false; return g;
}
function bendShopper(sway, puff) { const { A, B, rest, rim } = shopper.userData, top = 2.4 - rim; for (const m of [A, B]) { const a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = rest[i * 3], y = rest[i * 3 + 1], k = Math.max(0, (y - rim) / top), b = y < rim ? Math.sin(y / rim * Math.PI) : 0; a.setXY(i, x * (1 + puff * b) + sway * k * k, y - Math.abs(sway) * k * k * .25); } a.needsUpdate = true; } }
function makeBlur() {
  const o = { type: THREE.HalfFloatType }; rt = new THREE.WebGLRenderTarget(4, 4, { ...o, samples: 4 }); b1 = new THREE.WebGLRenderTarget(4, 4, o); b2 = b1.clone(); const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', M = (u, f) => new THREE.ShaderMaterial({ vertexShader: vs, depthTest: false, depthWrite: false, uniforms: u, fragmentShader: f });
  blurM = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec4 s=texture2D(t,v)*.1633;s+=(texture2D(t,v+d)+texture2D(t,v-d))*.1531;s+=(texture2D(t,v+d*2.)+texture2D(t,v-d*2.))*.1225;s+=(texture2D(t,v+d*3.)+texture2D(t,v-d*3.))*.0836;s+=(texture2D(t,v+d*4.)+texture2D(t,v-d*4.))*.0592;gl_FragColor=s;}');
  mixM = M({ a: { value: null }, b: { value: null }, k: { value: 0 } }, 'varying vec2 v;uniform sampler2D a,b;uniform float k;void main(){vec4 c=mix(texture2D(a,v),texture2D(b,v),smoothstep(0.,.45,k));gl_FragColor=vec4(c.rgb*(1.-.1*k)+vec3(.05*k),1.);\n#include <colorspace_fragment>\n}');
  qs = new THREE.Scene(); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), blurM); quad.frustumCulled = false; qs.add(quad);
}
function resize() { const e = canvas.parentElement; W0 = Math.max(2, e.clientWidth); H0 = Math.max(2, e.clientHeight); cam.aspect = W0 / H0; cam.updateProjectionMatrix(); if (soft) { soft.resize(W0, H0); render(); return; } const pr = Math.min(devicePixelRatio || 1, W0 > 900 ? 1.75 : 2.5) * (slow > 1 ? .6 : slow ? .8 : 1); R.setPixelRatio(pr); R.setSize(W0, H0, false); const w = W0 * pr | 0, h = H0 * pr | 0; rt.setSize(w, h); b1.setSize(w >> 2, h >> 2); b2.setSize(w >> 2, h >> 2); cam.aspect = W0 / H0; cam.updateProjectionMatrix(); }
export const setNight = v => { nightT = v ? 1 : 0; };
export const goRoom = r => { const k = target; let best = k; for (let d = 0; d < N; d++) { if (mod(k + d) === r) { best = k + d; break; } if (mod(k - d) === r) { best = k - d; break; } } target = best; view.room = r; on.room(r); };
export const stepRoom = d => { target += d; view.room = mod(target); on.room(view.room); };
const roomX = k => (Math.round((camX / W - k) / N) * N + k) * W;
const place = it => { it.at.copy(it.home); it.at.x += roomX(it.p.room); };
function pose(it) { it.g.position.copy(it.pos); it.g.rotation.set(0, it.yaw, it.az); it.g.scale.setScalar(it.scale); it.g.updateMatrixWorld(true); }
function settle(it) { it.vel.set(0, 0, 0); pose(it); it.c.reset(it.g.matrixWorld.elements); it.tag.snap = 0; stepTag(it, 0, 0); }
const layer = (it, n) => { for (const o of it.parts) o.layers.set(n); };

export function setSheet(r) { sheet = r; }
const TMP = new V3(), A = new V3(), B = new V3(), C = new V3(), UP = new V3(0, 1, 0), Q = new THREE.Quaternion(), E = new THREE.Quaternion();
function focusPos(it) { const dress = it.p.kind === 'dress', need = Math.max((it.h + .12) / (sheet.h * .94), it.w * 1.12 / sheet.w / cam.aspect, dress ? 0 : 2.3) / (1 + zoom * (dress ? 1.7 : .9)), d = need / 2 / tan, cx = (sheet.x + sheet.w / 2 - .5) * need * cam.aspect, cy = (.5 - (sheet.y + sheet.h / 2)) * need; return TMP.set(camX + cx + (dress ? (it.p.hook - .5) * it.w : 0), cy + (dress ? it.h / 2 : -it.h / 2) - zoom * it.h * .1, cam.position.z - d); }
export function open(id) { const it = items[id]; if (seq) return; if (focus && focus !== it) closeItem(); if (it.p.room !== view.room) { goRoom(it.p.room); camX = target * W; camV = 0; for (const k in items) { place(items[k]); if (items[k] !== focus) { items[k].pos.copy(items[k].at); settle(items[k]); } } } focus = it; zoomT = 0; layer(it, 1); it.vyaw += 1.2; it.vbz -= .6; return it; }
export function closeItem() { if (!focus || seq) return; layer(focus, 0); showTag(focus, true); focus = null; zoomT = 0; }
export const zoomIn = v => { zoomT = v ? 1 : 0; };
const showTag = (it, v) => { it.tag.card.visible = it.tag.str.visible = v; };
export function drop(id, done) { const it = focus?.p.id === id ? focus : open(id); if (!it || seq) return done(); zoomT = 0; seq = { it, t: 0, done, sy: 1, vsy: 0, hs: 0, vhs: 0, pf: 0, vpf: 0 }; shopper.visible = true; }
function stepSeq(dt) {
  const s = seq, it = s.it, dress = it.p.kind === 'dress'; s.t += dt; sheet = { x: 0, y: 0, w: 1, h: 1 };
  const need = dress ? Math.max(it.h * 1.85, 5.6, 2.4 / cam.aspect) : Math.max(4.2, 2.4 / cam.aspect), z = cam.position.z - need / 2 / tan, bs = need / 6 * Math.min(1, cam.aspect * need / 2.6), rim = shopper.userData.rim * bs, floorY = -need * .5 + need * .115, off = need * .62 + bs * 2.4;
  if (s.bag === undefined) { s.bag = -off; s.vb = s.bx = s.rz = s.vrz = 0; } const tOut = dress ? 2.05 : 1.75, out = s.t > tOut, g = 17;
  s.vb += ((out ? -off : floorY) - s.bag) * (out ? 55 : 95) * dt - s.vb * (out ? 9 : 12) * dt; if (out && !s.hop) { s.hop = true; s.vb = need * .55; } s.bag += s.vb * dt;
  s.vsy += ((1 - s.sy) * 230 - s.vsy * 11) * dt; s.sy += s.vsy * dt; s.vrz += (-s.rz * 90 - s.vrz * 5) * dt; s.rz += s.vrz * dt; s.vhs += (-s.hs * 70 - s.vhs * 3.2 - s.vrz * 1.5) * dt; s.hs += s.vhs * dt; s.vpf += (-s.pf * 160 - s.vpf * 9) * dt; s.pf += s.vpf * dt; if (out) s.bx += dt * need * cam.aspect * 1.1 * (s.t - tOut);
  if (s.t < .1) s.vhs += 9 * dt; shopper.position.set(camX + s.bx, s.bag, z); shopper.scale.set(bs * (2 - s.sy), bs * s.sy, 1); shopper.rotation.z = s.rz - s.bx * .05; bendShopper(s.hs, s.pf);
  const start = floorY + rim + (dress ? it.h + .12 : .55), hold = .62;
  if (s.t < hold) { const q = [camX + (dress ? (it.p.hook - .5) * it.w : 0) - it.pos.x, start - it.pos.y, z - it.pos.z]; ['x', 'y', 'z'].forEach((a, i) => { it.vel[a] += (q[i] * 90 - it.vel[a] * 14) * dt; }); }
  else { const end = s.bag + (dress ? rim * .62 : bs * .1); it.vel.x = (camX + s.bx - it.pos.x) * 14; it.vel.z = (z - it.pos.z) * 14; it.vel.y -= g * dt; if (it.pos.y + it.vel.y * dt < end || s.hit) { if (!s.hit) { s.hit = true; s.vsy = -3.2; s.vrz = 1.1; s.vb -= 1.6; s.vhs += 5; s.vpf = 1.3; navigator.vibrate?.(18); } it.vel.y = (end - it.pos.y) / dt; } if (out) it.vel.x = (camX + s.bx - it.pos.x) / dt; }
  it.pos.addScaledVector(it.vel, dt); it.vyaw += (-it.yaw * 60 - it.vyaw * 10) * dt; it.yaw += it.vyaw * dt;
  s.box = dress && s.t > hold - .1 ? { x: shopper.position.x, z, w: bs * .68, d: .3, top: s.bag + rim, floor: s.bag + bs * .08, s: bs } : null; if (!dress && s.t > hold - .3) it.scale += (Math.min(1, bs * .92) - it.scale) * .12;
  if (out && !s.counted && s.t > tOut + .35) { s.counted = true; s.done(); }
  if (s.t > tOut + .85) { shopper.visible = false; seq = null; focus = null; layer(it, 0); showTag(it, true); it.scale = 1; it.yaw = it.vyaw = 0; place(it); it.pos.copy(it.at).y += .4; settle(it); }
}
function stepItem(it, dt, wind) {
  const f = focus === it, bag = it.p.kind === 'bag', px = it.vel.x, py = it.vel.z;
  if (!(seq && seq.it === it)) {
    place(it); const tgt = f ? focusPos(it) : it.at, k = f ? 62 : 70, c = f ? 12.5 : 11, jump = it.at.x - it.pos.x;
    if (!f && Math.abs(jump) > W * .9) { it.pos.x += jump; it.c.shift(jump); it.tag.p.x += jump; it.tag.q.x += jump; }
    for (const a of ['x', 'y', 'z']) { it.vel[a] += ((tgt[a] - it.pos[a]) * k - it.vel[a] * c) * dt; it.pos[a] += it.vel[a] * dt; }
    it.vyaw += (-it.yaw * (f ? 16 : 40) - it.vyaw * (f ? 2.4 : 8)) * dt; it.yaw = cl(it.yaw + it.vyaw * dt, -1, 1);
  }
  const ax = cl((it.vel.x - px) / dt, -60, 60), az = cl((it.vel.z - py) / dt, -60, 60); let push = 0;
  if (hand) { const dx = hand.x - it.pos.x, dy = (hand.y - it.pos.y) * (bag ? -1 : 1); if (Math.abs(dx) < .7 && dy < .1 && dy > -it.h) push = hand.vx * (bag ? -.6 : .25 - dy / it.h); }
  it.vaz += (-it.az * (bag ? 120 : 34) - it.vaz * (bag ? 6 : 1.9) - ax * (bag ? .1 : .05) + push * 10) * dt; it.az = cl(it.az + it.vaz * dt, -.45, .45); if (bag) return;
  it.vbx += (-it.bx * 13 - it.vbx * 1.7 - ax * .10 + push * 20 - camV * .1 + Math.sin(time * .9 + it.home.x * 2) * wind * .16) * dt; it.bx = cl(it.bx + it.vbx * dt, -1.1, 1.1);
  it.vbz += (-it.bz * 13 - it.vbz * 1.7 - az * .06 - it.vyaw * .05 - Math.abs(push) * 5) * dt; it.bz = cl(it.bz + it.vbz * dt, -.7, .7);
}
function stepTag(it, wind, h) {
  const t = it.tag; A.copy(it.tagAt).applyMatrix4(it.g.matrixWorld); if (!t.snap) { t.p.copy(A).y -= t.L; t.q.copy(t.p); t.snap = 1; }
  B.copy(t.p).sub(t.q).multiplyScalar(.988); t.q.copy(t.p); t.p.add(B); t.p.y -= 14 / 3600; t.p.x += Math.sin(time * 1.7 + it.home.x * 4) * wind * .0002;
  if (h) { const dx = t.p.x - h.x, dy = t.p.y - h.y, r = dx * dx + dy * dy; if (r < .2) { t.p.x += h.vx * (1 - r / .2) * .7; t.vtw += h.vx * 5 * (1 - r / .2); } } if (t.p.z < A.z + .02) t.p.z = A.z + .02;
  for (let k = 0; k < 2; k++) { B.copy(t.p).sub(A).setLength(t.L); t.p.copy(A).add(B); } t.vtw += (-t.tw * 14 - t.vtw * .9 + (t.p.x - t.q.x) * 160 + Math.sin(time * .7 + it.home.x) * wind * .35) / 60; t.tw += t.vtw / 60;
}
function drawTag(it) { const t = it.tag; A.copy(it.tagAt).applyMatrix4(it.g.matrixWorld); it.tagWorld.copy(A); B.copy(t.p).sub(A).normalize(); const top = t.L - .2 * (it.p.tagK || 1); t.str.position.copy(A).addScaledVector(B, top / 2); t.str.scale.y = top; Q.setFromUnitVectors(UP, C.copy(B).negate()); t.str.quaternion.copy(Q); t.card.position.copy(t.p); t.card.quaternion.copy(Q).multiply(E.setFromAxisAngle(UP, t.tw + it.yaw * .8)); t.card.scale.setScalar(it.scale * (it.p.kind === 'bag' ? .8 * (it.p.tagK || 1) : 1)); }
function step(dt) {
  time += dt; const wind = calm ? .1 : 1; if (!(drag && drag.pan)) { camV += ((target * W - camX) * 46 - camV * 11.5) * dt; camX += camV * dt; if (calm) { camX = target * W; camV = 0; } }
  if (seq) stepSeq(dt);
  for (const id in items) { const it = items[id]; it.world.visible = focus === it || Math.abs(roomX(it.p.room) - camX) < Math.max(1.3, H * cam.aspect / W / 2 + .6) * W; if (!it.world.visible) { place(it); if (it.pos.distanceTo(it.at) > .01) { it.pos.copy(it.at); settle(it); } continue; } stepItem(it, dt, wind); pose(it); const h = hand && (!focus || focus === it) ? hand : null, s = seq?.it === it ? seq : null, k = dt * .8; it.c.step(it.g.matrixWorld.elements, it.bx, it.bz, time, wind * (it.p.loose || 1), h, s?.box, it.vel.x * k, it.vel.y * k, it.vel.z * k); for (const v of [it.tag.p, it.tag.q]) v.addScaledVector(it.vel, dt * .7); stepTag(it, wind, h); if (s && it.tag.p.y < s.bag + shopper.userData.rim * shopper.scale.y) it.tag.p.y = Math.max(it.tag.p.y, s.bag + shopper.scale.y * .5), it.tag.p.x = cl(it.tag.p.x, shopper.position.x - shopper.scale.x * .4, shopper.position.x + shopper.scale.x * .4); }
  if (hand) { hand.vx *= .8; hand.vy *= .8; hand.push *= .85; } blur += ((focus ? 1 : 0) - blur) * (calm ? 1 : .11); zoom += (zoomT - zoom) * (calm ? 1 : .1); night += (nightT - night) * .06;
}
let ema = 1 / 60, lastQ = 0;
function loop(now) { requestAnimationFrame(loop); if (!running) { last = 0; return; } const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60; last = now; acc += dt; let n = 0; while (acc > 1 / 60 && n++ < 3) { step(1 / 60); acc -= 1 / 60; } if (n >= 3) acc = 0; render(); if (time > 2) { ema = ema * .97 + dt * .03; if (!soft && ema > .034 && slow < 2 && now - lastQ > 2500) { slow++; lastQ = now; resize(); } } }
export const advance = s => { for (let i = 0; i < s * 60; i++) step(1 / 60); render(); };
export const setRunning = v => { running = v; };
function render() {
  cam.position.set(camX, 0, DIST); cam.lookAt(camX, 0, 0); const c0 = Math.round(camX / W); backs.forEach((g, i) => { const k = c0 + i - 2; g.position.x = k * W; g.userData.b.material.map = backs.tex[mod(k)]; });
  tint.value.setRGB(1 - .52 * night, 1 - .6 * night, 1 - .6 * night); const { sun, sh } = scene.userData; sun.position.set(camX - 9, 8, 12); sun.target.position.set(camX, 0, 0); sh.position.set(camX, 0, .03);
  for (const id in items) { const it = items[id]; if (it.floor) it.floor.visible = it.world.visible; if (!it.world.visible) continue; it.c.finish(); drawTag(it); if (focus === it) showTag(it, zoom < .3); if (it.floor) { it.floor.position.set(it.at.x, it.at.y + .015, .05); it.floor.material.opacity = cl(1 - (it.pos.y - it.at.y) * 3 - Math.abs(it.pos.z - it.at.z), 0, 1); }
    const side = Math.sign(camX - it.at.x) || 1, away = focus === it; for (const [g, o] of it.ghosts) { g.visible = !away && o.visible; if (g.visible) { o.updateMatrixWorld(); g.matrix.copy(o.matrixWorld); g.matrix.elements[12] += side * N * W; g.matrixWorldNeedsUpdate = true; } } }
  if (soft) { cam.updateMatrixWorld(); soft.render({ camX, blur, night, focus }); on.frame?.(); return; }
  if (blur > .012) {
    cam.layers.set(0); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); const w = b1.width, h = b1.height, k = blur * 1.6; quad.material = blurM; let src = rt;
    for (const q of [.5, .8, 1.4]) for (const [o, dx, dy] of [[b1, k / w, 0], [b2, 0, k / h]]) { blurM.uniforms.t.value = src.texture; blurM.uniforms.d.value.set(dx * q, dy * q); R.setRenderTarget(o); R.render(qs, qc); src = o; }
    R.setRenderTarget(null); R.clear(); quad.material = mixM; mixM.uniforms.a.value = rt.texture; mixM.uniforms.b.value = b2.texture; mixM.uniforms.k.value = blur; R.render(qs, qc); const bg = scene.background; scene.background = null; cam.layers.set(1); R.render(scene, cam); scene.background = bg; cam.layers.set(0);
  } else { cam.layers.set(0); R.setRenderTarget(null); R.clear(); R.render(scene, cam); }
  on.frame?.();
}
const toPlane = (cx, cy, z) => { const r = canvas.getBoundingClientRect(), h = (DIST - z) * tan; return [camX + ((cx - r.left) / r.width * 2 - 1) * h * cam.aspect, -((cy - r.top) / r.height * 2 - 1) * h]; };
export function project(it) { const d = it.p.kind === 'dress', p = TMP.copy(it.pos); p.y += d ? -it.h * .74 : .12; p.x += d ? .1 : it.w * .42; p.project(cam); return [(p.x + 1) / 2 * W0, (1 - p.y) / 2 * H0]; }
export const ready = () => !focus && !seq && Math.abs(camV) < .4 && Math.abs(target * W - camX) < .15 && !drag?.pan, busy = () => !!seq;
function pick(x, y) { let best = null; for (const id in items) { const it = items[id]; if (it.p.room !== view.room) continue; const [wx, wy] = toPlane(x, y, it.pos.z), d = it.p.kind === 'dress', dy = wy - it.pos.y, t = it.tag, k = d ? cl(-dy / it.h, 0, 1) : 1, hw = it.w * (d ? .2 + .27 * k : .5), cx = it.pos.x + (.5 - it.p.hook) * it.w; if ((Math.abs(wx - cx) < hw && (d ? dy < .1 && dy > -it.h : dy > -.05 && dy < it.h)) || (Math.abs(wx - t.p.x) < .2 && Math.abs(wy - t.p.y) < .27)) if (!best || it.p.order > best.p.order) best = it; } return best; }
function bind() {
  let lx = 0, ly = 0, lt = 0; const wave = e => { const [x, y] = toPlane(e.clientX, e.clientY, focus ? focus.pos.z : .25), now = performance.now(), dt = Math.max(8, now - lt), vx = cl((x - lx) / dt * 16, -.22, .22), vy = cl((y - ly) / dt * 16, -.22, .22); if (now - lt < 120) hand = { x, y, vx: vx * .2, vy: vy * .16, push: Math.min(.012, Math.hypot(vx, vy) * .08) }; lx = x; ly = y; lt = now; };
  canvas.addEventListener('pointerdown', e => { if (!e.isPrimary) return; drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, t: performance.now(), cam: camX, v: 0, spin: !!focus && !seq }; try { canvas.setPointerCapture(e.pointerId); } catch { } });
  canvas.addEventListener('pointermove', e => { wave(e); if (!drag) { canvas.style.cursor = focus ? 'grab' : pick(e.clientX, e.clientY) ? 'pointer' : 'grab'; return; } const dx = e.clientX - drag.x; drag.x = e.clientX; drag.v = drag.v * .6 + dx * .4; if (drag.spin && focus) { focus.vyaw = cl(focus.vyaw + dx * .05, -5, 5); focus.vaz += dx * .008; focus.vbx += dx * .03; return; } if (!drag.pan && Math.abs(e.clientX - drag.x0) > 26 && Math.abs(e.clientX - drag.x0) > Math.abs(e.clientY - drag.y0)) { drag.pan = true; drag.x0 = e.clientX; drag.cam = camX; } if (drag.pan) { const u = H * cam.aspect / W0, nx = drag.cam - (e.clientX - drag.x0) * u; camV = (nx - camX) * 30; camX = nx; } });
  const end = e => { if (!drag) return; const d = drag; drag = null; if (d.pan) { const s = (camX - d.cam) / W, n = Math.abs(s) > .16 ? Math.sign(s) : Math.abs(d.v) > 5 ? -Math.sign(d.v) : 0; camV = -d.v * H * cam.aspect / W0 * 45; if (n) stepRoom(n); return; } if (e.type === 'pointerup' && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 10 && performance.now() - d.t < 600 && !seq && !focus) { const it = pick(e.clientX, e.clientY); if (it) return on.pick(it.p.id); const [wx] = toPlane(e.clientX, e.clientY, 0); if (Math.abs(wx - camX) > W * .55) stepRoom(Math.sign(wx - camX)); } };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
}
export const swing = id => { const it = items[id]; it.vbx += 4; it.vaz += 1; };
