import * as THREE from 'three';
import { buildCity, makeVehicle } from './city.js';
import { makeChar, CAST, GIVERS } from './chars.js';
import { rigCharacter } from './merge.js';
import { ITEMS, TRAPS, makeItem, renderIcons } from './items.js';
import * as D from './data.js';
import { Music } from './audio.js';

const $ = id => document.getElementById(id);
const rand = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const SPEC = Object.fromEntries([...CAST, ...GIVERS].map(c => [c.id, c]));
const MOBILE = matchMedia('(pointer:coarse)').matches;

// ---------- renderer / scene ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#CDE9F2');
const hemi = new THREE.HemisphereLight('#E8F4FF', '#8A7F70', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFF4E0', 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 160 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const glowLight = new THREE.PointLight('#FFB65A', 0, 14, 1.4); scene.add(glowLight);

const VIEW_H = 15;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
const CAM_DIR = new THREE.Vector3(1, 1.8, 1).normalize();
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
  const a = w / h, vh = h > w ? VIEW_H * 1.3 : VIEW_H;
  camera.left = -vh * a / 2; camera.right = vh * a / 2; camera.top = vh / 2; camera.bottom = -vh / 2; camera.updateProjectionMatrix();
  if (finalCam) { finalCam.aspect = a; finalCam.updateProjectionMatrix(); }
}
let finalCam = null;
addEventListener('resize', resize);

const city = buildCity(scene);
{ const pelu = rigCharacter(makeChar({ id: 'peluquero', name: 'Peluquero', skin: 'light', hair: 'short', hairColor: 'black', smile: 'big', shirt: '#FFFFFF', pants: '#2D3436', shoes: '#1B1A2E' }));
  pelu.scale.setScalar(1.55); pelu.position.set(45.4, 0, -44.2); pelu.rotation.y = 0.3; scene.add(pelu); }
const music = new Music();

// ---------- characters ----------
function spawn(id) {
  const rig = rigCharacter(makeChar(SPEC[id]));
  rig.scale.setScalar(1.55);
  scene.add(rig);
  return rig;
}
const markerGeo = new THREE.OctahedronGeometry(0.28, 0);
const markerMat = new THREE.MeshBasicMaterial({ color: '#FFD23F' });
const markerMat2 = new THREE.MeshBasicMaterial({ color: '#5BE08A' });
function animateRig(rig, phase, amt) {
  const p = rig.userData.parts; const s = Math.sin(phase) * amt;
  p.legs[0].rotation.x = s * 0.7; p.legs[1].rotation.x = -s * 0.7;
  p.arms[0].rotation.x = -s * 0.6; p.arms[1].rotation.x = s * 0.6;
  rig.userData.body.position.y = Math.abs(Math.cos(phase)) * 0.06 * amt;
}


// ---------- effects ----------
const fxGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
const parts = [];
function makeNitro() {
  const g = new THREE.Group(), L = c => new THREE.MeshLambertMaterial({ color: c });
  const add = (geo, c, y) => { const o = new THREE.Mesh(geo, L(c)); o.position.y = y; o.castShadow = true; g.add(o); return o; };
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.8, 14), '#1E5BD8', 0.45);
  add(new THREE.SphereGeometry(0.24, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#1E5BD8', 0.85);
  add(new THREE.CylinderGeometry(0.245, 0.245, 0.2, 14), '#F2F2F2', 0.5);
  add(new THREE.CylinderGeometry(0.247, 0.247, 0.06, 14), '#E0342C', 0.5);
  add(new THREE.CylinderGeometry(0.07, 0.08, 0.16, 8), '#B8B8C0', 1.08);
  add(new THREE.BoxGeometry(0.24, 0.05, 0.05), '#E0342C', 1.17);
  const glow = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.5, 24), new THREE.MeshBasicMaterial({ color: '#7FD4FF', transparent: true, opacity: 0.5, side: THREE.DoubleSide }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.04; g.add(glow); g.userData.glow = glow;
  return g;
}
function placeNitro() {
  let best = null, bs = -1;
  for (let i = 0; i < 600; i++) {
    const x = -38 + Math.random() * 85, z = -52 + Math.random() * 96;
    if (blocked(x, z) || Math.hypot(x - D.START[0], z - D.START[1]) < 25) continue;
    let sc = 0; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; if (blocked(x + Math.cos(a) * 2.2, z + Math.sin(a) * 2.2)) sc++; }
    if (sc >= 9) continue; // que se pueda llegar
    if (sc > bs) { bs = sc; best = [x, z]; }
  }
  if (!best) return;
  const o = makeNitro(); o.position.set(best[0], 0, best[1]); scene.add(o);
  G.nitro = { x: best[0], z: best[1], obj: o }; G.nitroT = 0;
}
function nitroEnd() {
  G.nitroT = 0; $('nitrofx').classList.add('hidden'); $('nitrobar').classList.add('hidden');
}
function burst(x, y, z, colors, n, speed, up = 1.5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(fxGeo, new THREE.MeshBasicMaterial({ color: rand(colors), transparent: true }));
    m.position.set(x, y, z);
    const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random() * 0.6);
    m.userData = { vx: Math.cos(a) * s * 0.6, vy: up * speed * (0.5 + Math.random() * 0.7), vz: Math.sin(a) * s * 0.6, life: 0.9 + Math.random() * 0.6, t: 0 };
    m.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    scene.add(m); parts.push(m);
  }
}
function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const m = parts[i], u = m.userData; u.t += dt;
    u.vy -= 14 * dt; m.position.x += u.vx * dt; m.position.y = Math.max(0.08, m.position.y + u.vy * dt); m.position.z += u.vz * dt;
    m.rotation.x += dt * 6; m.rotation.y += dt * 5;
    m.material.opacity = 1 - u.t / u.life;
    if (u.t >= u.life) { scene.remove(m); m.material.dispose(); parts.splice(i, 1); }
  }
  for (let i = labels.length - 1; i >= 0; i--) {
    const L = labels[i]; L.t += dt;
    const p = tmp.set(L.x, L.y + L.t * 1.6, L.z).project(camera);
    L.el.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; L.el.style.top = ((1 - p.y) / 2 * innerHeight) + 'px';
    L.el.style.opacity = String(Math.min(1, 2.2 - L.t * 1.4));
    if (L.t > 1.6) { L.el.remove(); labels.splice(i, 1); }
  }
}
const labels = [];
let foundT = null;
function showFound(id) {
  const f = $('found'); $('foundimg').src = icons[id]; $('foundname').textContent = ITEMS[id].name;
  f.classList.remove('hidden', 'out'); f.style.animation = 'none'; void f.offsetWidth; f.style.animation = '';
  clearTimeout(foundT);
  foundT = setTimeout(() => { f.classList.add('out'); foundT = setTimeout(() => f.classList.add('hidden'), 420); }, 2000);
}
function floatLabel(text, icon, x, y, z) {
  const el = document.createElement('div'); el.className = 'flt';
  if (icon) { const im = new Image(); im.src = icon; im.alt = ''; el.appendChild(im); }
  el.appendChild(document.createTextNode(text));
  $('hud').appendChild(el); labels.push({ el, x, y, z, t: 0 });
}
const nearRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.09, 6, 36), new THREE.MeshBasicMaterial({ color: '#FFD23F' }));
nearRing.rotation.x = Math.PI / 2; nearRing.visible = false; scene.add(nearRing);

// ---------- state ----------
let G = null; // game state
let icons = {};
let diffKey = 'normal', modeKey = 'normal';

const dynCols = [], dynProps = [];
function newGame() {
  const diff = D.DIFFS[diffKey];
  if (G) cleanup();
  const player = { id: 'station', rig: spawn('station'), x: D.START[0], z: D.START[1], dir: 0, phase: 0, speed: 0 };
  player.rig.position.set(player.x, 0, player.z);
  // ---- random placement every game ----
  for (const c of dynCols) { const i = city.colliders.indexOf(c); if (i >= 0) city.colliders.splice(i, 1); }
  dynCols.length = 0;
  for (const o of dynProps) scene.remove(o);
  dynProps.length = 0;
  const taken = [[D.START[0], D.START[1]], ...Object.values(D.FIXED)];
  const far = (x, z, d) => taken.every(([a, b]) => Math.hypot(a - x, b - z) >= d);
  const VEH = { david: ['taxi', {}, 4.3, 1.9], hugo: ['camper', { lower: '#1F6BFF', upper: '#1F6BFF', stripe: '#FFFFFF' }, 5.3, 2.3], salva: ['suv', { color: '#3E5A3A' }, 4.6, 2.1] };
  const vspots = [...D.VSPOTS].sort(() => Math.random() - 0.5);
  const rectFree = (x, z, hx, hz) => { for (const [dx, dz] of [[0, 0], [hx, hz], [-hx, hz], [hx, -hz], [-hx, -hz]]) if (blocked(x + dx, z + dz)) return false; return true; };
  function takeVSpot(len, wid) {
    for (let i = 0; i < vspots.length; i++) {
      const [x, z, r] = vspots[i];
      const hx = (r ? wid : len) / 2 - 0.3, hz = (r ? len : wid) / 2 - 0.3;
      if (!far(x, z, 9) || !rectFree(x, z, hx, hz)) continue;
      vspots.splice(i, 1); taken.push([x, z]); return [x, z, r];
    }
    return null;
  }
  function randomSpot() {
    for (let k = 0; k < 4000; k++) {
      const x = -38 + Math.random() * 85, z = -52 + Math.random() * 96;
      if (!rectFree(x, z, 1.2, 1.2) || !far(x, z, 7)) continue;
      taken.push([x, z]); return [x, z];
    }
    return [D.START[0] + 3, D.START[1] + 3];
  }
  const place = {};
  for (const n of D.NPCS) {
    if (D.FIXED[n.id]) { place[n.id] = { at: D.FIXED[n.id] }; continue; }
    if (VEH[n.id]) {
      const [type, opt, len, wid] = VEH[n.id]; const sp = takeVSpot(len, wid);
      if (sp) {
        const [x, z, r] = sp;
        const v = makeVehicle(type, opt); v.position.set(x, 0, z); v.rotation.y = r ? Math.PI / 2 : 0; scene.add(v); dynProps.push(v);
        const col = r ? { x0: x - wid / 2, x1: x + wid / 2, z0: z - len / 2, z1: z + len / 2 } : { x0: x - len / 2, x1: x + len / 2, z0: z - wid / 2, z1: z + wid / 2 };
        city.colliders.push(col); dynCols.push(col);
        place[n.id] = { at: r ? [x + wid / 2 + 0.9, z + 0.6] : [x + 0.6, z + wid / 2 + 0.9] };
        continue;
      }
    }
    if (n.moto) { const sp = takeVSpot(2.4, 1.0); if (sp) { place[n.id] = { at: [sp[0], sp[1]], face: sp[2] ? 0 : Math.PI / 2 }; continue; } }
    place[n.id] = { at: randomSpot() };
  }
  const npcs = D.NPCS.map(n0 => {
    const n = { ...n0, ...place[n0.id] };
    const rig = spawn(n.id);
    rig.position.set(n.at[0], 0, n.at[1]);
    rig.rotation.y = Math.random() * 6.28;
    const marker = new THREE.Mesh(markerGeo, markerMat); marker.scale.set(1, 1.4, 1); scene.add(marker);
    let moto = null;
    if (n.moto) {
      moto = makeVehicle('moto', { color: n.moto }); moto.scale.setScalar(1.25);
      const f = n.face ?? 0; moto.position.set(n.at[0], 0, n.at[1]); moto.rotation.y = f - Math.PI / 2; scene.add(moto);
      rig.rotation.y = f; rig.position.y = 0.5; rig.userData.body.position.y = 0;
      const p = rig.userData.parts; p.legs.forEach(l => { l.rotation.x = -1.35; }); p.arms.forEach(a => { a.rotation.x = -1.1; });
    }
    return { ...n, rig, x: n.at[0], z: n.at[1], state: n.from ? 'hidden' : 'idle', phase: Math.random() * 6, marker, motoObj: moto };
  });
  const givers = [...GIVERS].sort(() => Math.random() - 0.5).slice(0, D.GIVER_COUNT).map(gv => {
    const rig = spawn(gv.id); const [x, z] = randomSpot();
    rig.position.set(x, 0, z);
    const marker = new THREE.Mesh(markerGeo, markerMat2); marker.scale.set(1, 1.4, 1); scene.add(marker);
    return { id: gv.id, giver: true, rig, x, z, state: 'idle', phase: Math.random() * 6, marker };
  });
  G = {
    mode: modeKey, intro: 0.9, diff, t: 0, hour: 12, points: 0, inv: [], player, npcs, givers, pickups: [], trail: [],
    followers: [], favors: 0, lost: 0, over: false, paused: false, talking: null, goalShown: false, selSlot: null, flashSlot: null,
  };
  // starting inventory: two useful items
  G.inv.push('cerveza', 'cerveza');
  for (let i = 2; i < diff.start; i++) {
    if (i === diff.start - 1) { G.inv.push(rand(TRAPS)); continue; }
    let id = pickUseful();
    for (let k = 0; k < 30 && (D.BEERS.includes(id) || G.inv.includes(id)); k++) id = pickUseful();
    G.inv.push(id);
  }
  // pickups: fixed spots + random free spots around the barrio
  const extra = [];
  for (let tries = 0; extra.length < 34 && tries < 3000; tries++) {
    const x = -38 + Math.random() * 85, z = -52 + Math.random() * 96;
    if (blocked(x, z) || blocked(x + 1.2, z) || blocked(x - 1.2, z) || blocked(x, z + 1.2) || blocked(x, z - 1.2)) continue;
    if (Math.hypot(x - D.START[0], z - D.START[1]) < 4) continue;
    if ([...D.ITEM_SPOTS, ...extra].some(([a, b]) => Math.hypot(a - x, b - z) < 4)) continue;
    extra.push([x, z]);
  }
  const spots = [...D.ITEM_SPOTS, ...extra].sort(() => Math.random() - 0.5);
  G.spots = spots.map(s => ({ x: s[0], z: s[1], item: null, cool: 0 }));
  for (let i = 0; i < diff.active; i++) placeItem(G.spots[i]);
  for (let i = diff.active; i < G.spots.length; i++) G.spots[i].cool = 6 + Math.random() * 30;
  if (G.mode === 'cosas') scheduleEvents();
  placeNitro();
  renderInv(); updateHud(); resize();
}
function cleanup() {
  if (G.ev) endEvent(); $('evinfo').classList.add('hidden');
  $('parents').classList.add('hidden'); $('sms').classList.add('hidden');
  for (const n of [...G.npcs, ...G.givers]) { scene.remove(n.rig); scene.remove(n.marker); if (n.motoObj) scene.remove(n.motoObj); }
  scene.remove(G.player.rig);
  for (const s of G.spots) if (s.item) scene.remove(s.item.obj);
  if (G.nitro && G.nitro.obj) scene.remove(G.nitro.obj); nitroEnd();
  if (finalScene) { finalScene = null; finalCam = null; }
}

function neededPool() {
  const pool = [];
  for (const n of D.NPCS) {
    const st = G ? (G.npcs.find(x => x.id === n.id) || {}).state : 'idle';
    if (st === 'follow' || st === 'leave' || st === 'gone') continue;
    pool.push(...n.likes);
  }
  return pool.length ? pool : ['cerveza'];
}
const ringGeo = new THREE.TorusGeometry(0.7, 0.07, 4, 24);
const ringMat = new THREE.MeshBasicMaterial({ color: '#FFE45C' });
// Beer is scarce: most rolls that land on a beer are re-rolled.
function pickUseful() {
  const pool = neededPool();
  for (let k = 0; k < 20; k++) { const id = rand(pool); if (!D.BEERS.includes(id) || Math.random() < 0.12) return id; }
  return rand(pool.filter(id => !D.BEERS.includes(id))) || rand(pool);
}
function placeItem(spot) {
  const id = Math.random() < 0.22 ? rand(TRAPS) : pickUseful();
  const obj = new THREE.Group();
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; obj.add(ring);
  const m = makeItem(id); m.position.y = 1.0; m.scale.setScalar(1.2); obj.add(m);
  m.traverse(o => { if (o.isMesh) o.castShadow = true; });
  obj.position.set(spot.x, 0, spot.z); scene.add(obj);
  spot.item = { id, obj, model: m };
}

// ---------- collisions ----------
const R = 0.35;
function blocked(x, z) {
  for (const c of city.colliders) if (x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R) return true;
  return false;
}
function moveTo(ent, nx, nz) {
  if (!blocked(nx, ent.z)) ent.x = nx;
  if (!blocked(ent.x, nz)) ent.z = nz;
}

// ---------- input ----------
const joy = { on: false, id: null, ox: 0, oy: 0, vx: 0, vy: 0 };
const keys = {};
const jz = $('joyzone'), jEl = $('joy'), jKnob = jEl.firstElementChild;
jz.addEventListener('pointerdown', e => {
  joy.on = true; joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.vx = joy.vy = 0;
  jEl.style.left = e.clientX + 'px'; jEl.style.top = e.clientY + 'px'; jEl.classList.remove('hidden'); $('hint').classList.add('hidden');
  jz.setPointerCapture(e.pointerId);
});
jz.addEventListener('pointermove', e => {
  if (!joy.on || e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), max = 55;
  if (d > max) { dx *= max / d; dy *= max / d; }
  joy.vx = dx / max; joy.vy = dy / max;
  jKnob.style.transform = `translate(${dx}px,${dy}px)`;
});
const joyEnd = e => { if (e.pointerId !== joy.id) return; joy.on = false; joy.vx = joy.vy = 0; jEl.classList.add('hidden'); jKnob.style.transform = ''; };
jz.addEventListener('pointerup', joyEnd); jz.addEventListener('pointercancel', joyEnd);
addEventListener('keydown', e => { keys[e.code] = true; if ((e.code === 'Space' || e.code === 'KeyE') && !$('talk').classList.contains('hidden') && !G?.talking) talk(); });
addEventListener('keyup', e => { keys[e.code] = false; });

// ---------- HUD ----------
const toastEl = $('toast'); let toastT = 0;
function toast(msg, secs = 2.2) { toastEl.textContent = msg; toastEl.style.opacity = 1; toastT = secs; }
function fmtTime(h) { const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); }
function updateHud() {
  $('time').textContent = fmtTime(G.hour);
  const left = Math.max(0, Math.ceil(G.diff.secs - G.t));
  const cd = $('cd'); cd.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
  cd.classList.toggle('warn', left <= 30); cd.classList.toggle('crit', left <= 10);
  if (left !== G.lastLeft) { if (G.lastLeft !== undefined && left <= 10 && left > 0 && G.started && !G.over) music.sfx('tick'); G.lastLeft = left; }
  $('bar').firstElementChild.style.left = ((G.hour - 12) / 12 * 100) + '%';
  $('pts').textContent = G.points;
  $('sunic').firstElementChild.setAttribute('fill', G.hour > 20.5 ? '#E6E9FF' : '#FFB84A');
}
function groups() {
  const m = new Map();
  for (const id of G.inv) m.set(id, (m.get(id) || 0) + 1);
  return [...m.entries()];
}
function takeOne(id) { const i = G.inv.indexOf(id); if (i >= 0) G.inv.splice(i, 1); }
function renderInv() {
  const el = $('inv'); el.innerHTML = '';
  const gs = groups();
  if (!gs.length) { const e = document.createElement('div'); e.className = 'slot empty'; el.appendChild(e); }
  for (const [id, n] of gs) {
    const b = document.createElement('button');
    b.className = 'slot' + (G.selSlot === id ? ' sel' : '') + (G.flashSlot === id ? ' flash' : '');
    b.setAttribute('aria-label', ITEMS[id].name + (n > 1 ? ' ×' + n : ''));
    const img = new Image(); img.src = icons[id]; img.alt = ''; b.appendChild(img);
    if (n > 1) { const c = document.createElement('span'); c.className = 'cnt'; c.textContent = n; b.appendChild(c); }
    b.onclick = () => { G.selSlot = G.selSlot === id ? null : id; renderInv(); if (G.selSlot === id) toast(ITEMS[id].name + (n > 1 ? ' ×' + n : ''), 1.6); };
    if (G.selSlot === id) {
      const d = document.createElement('span'); d.className = 'drop'; d.textContent = 'Tirar'; d.setAttribute('role', 'button');
      d.onclick = ev => { ev.stopPropagation(); dropItem(id); }; b.appendChild(d);
    }
    el.appendChild(b);
  }
  G.flashSlot = null;
}
function dropItem(id) {
  takeOne(id); if (!G.inv.includes(id)) G.selSlot = null; renderInv();
  const spot = { x: G.player.x - 1.2, z: G.player.z - 1.2, item: null, cool: 0, dropped: true };
  if (blocked(spot.x, spot.z)) { spot.x = G.player.x; spot.z = G.player.z; }
  G.spots.push(spot);
  placeItemId(spot, id); spot.noPick = 1.5;
  music.sfx('tap');
}
function placeItemId(spot, id) {
  const obj = new THREE.Group();
  const ring = new THREE.Mesh(ringGeo, ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.08; obj.add(ring);
  const m = makeItem(id); m.position.y = 1.0; m.scale.setScalar(1.2); obj.add(m);
  obj.position.set(spot.x, 0, spot.z); scene.add(obj); spot.item = { id, obj, model: m };
}
$('talk').onclick = () => talk();
$('near').onclick = () => talk();
$('mute').onclick = () => { music.setMuted(!music.muted); $('wv').style.display = music.muted ? 'none' : ''; $('mute').setAttribute('aria-label', music.muted ? 'Activar sonido' : 'Silenciar'); };
$('pause').onclick = () => { if (!G || G.over) return; G.paused = true; $('paused').classList.remove('hidden'); };
$('resume').onclick = () => { G.paused = false; $('paused').classList.add('hidden'); };

// ---------- dialogue ----------
function flash(c) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = c; }
const linesEl = $('lines');
const wait = ms => new Promise(r => setTimeout(r, ms));
function say(text, who, cls = '') {
  const b = document.createElement('div'); b.className = 'b ' + cls;
  const s = document.createElement('small'); s.textContent = who; b.appendChild(s);
  b.appendChild(document.createTextNode(text)); linesEl.appendChild(b);
  while (linesEl.children.length > 4) linesEl.firstElementChild.remove();
}
function nameOf(id) { const s = SPEC[id]; return s.nick ? `${s.name} (${s.nick})` : s.name; }
let nearest = null;
async function talk() {
  if (busy()) return;
  if (!nearest || G.talking || G.over) return;
  const n = nearest; G.talking = n; music.sfx('tap');
  linesEl.innerHTML = ''; $('pick').classList.add('hidden'); $('cont').classList.add('hidden'); $('gift').classList.add('hidden');
  $('por').src = `./portraits/${n.id}.png`; $('por').alt = nameOf(n.id); $('por').className = '';
  $('porname').textContent = SPEC[n.id].name; $('pornick').textContent = SPEC[n.id].nick || (n.giver ? 'Me lo debe' : n.hard ? 'Difícil · cuenta ×2' : '');
  $('dlg').classList.remove('hidden');
  if (n.giver) {
    say(rand(D.SALUDO_DE[n.id] || D.SALUDOS), nameOf(n.id)); await wait(700);
    G.giversTalked = (G.giversTalked || 0) + 1;
    if (G.mode === 'cosas' && !G.copasGiven && !G.ev && (Math.random() < 0.55 || G.giversTalked >= 2)) {
      G.copasGiven = true; n.state = 'used'; G.favors++;
      say('Illo, tómate algo conmigo… y otra… y otra más. ¡Me lo debe!', nameOf(n.id)); await wait(600);
      $('giftimg').src = icons.copas; $('giftname').textContent = 'Copas de más';
      const gf = $('gift'); gf.classList.remove('hidden'); gf.style.animation = 'none'; void gf.offsetWidth; gf.style.animation = '';
      music.sfx('hic'); G.pendingDrunk = true;
    } else {
      const id = rand(D.GIVER_POOL);
      G.inv.push(id); G.flashSlot = id; renderInv(); n.state = 'used'; G.favors++;
      say(D.GIVER_LINES[n.id], nameOf(n.id)); await wait(500);
      $('giftimg').src = icons[id]; $('giftname').textContent = ITEMS[id].name;
      const gf = $('gift'); gf.classList.remove('hidden'); gf.style.animation = 'none'; void gf.offsetWidth; gf.style.animation = '';
      music.sfx('pick');
    }
    $('cont').classList.remove('hidden'); return;
  }
  say(rand(D.SALUDO_DE[n.id] || D.SALUDOS), nameOf(n.id)); await wait(800);
  say(rand(D.INVITES), 'Station', 'me'); await wait(900);
  say(n.hint + ' ' + (D.ASK_DE[n.id] || rand(D.ASKS)), nameOf(n.id), 'hint'); await wait(400);
  openPick(n);
}
let picked = [];
function openPick(n) {
  const need = n.hard ? G.diff.hardNeeds : 1;
  picked = [];
  $('picktitle').textContent = need === 2 ? 'Elige 2 objetos' : 'Elige un objeto';
  $('picknote').textContent = (n.hard ? 'Difícil, cuenta ×2 · ' : '') + (G.diff.keepOnFail ? 'Si fallas, se pira' : 'Si fallas, se pira y pierdes el objeto');
  const ch = $('choices'); ch.innerHTML = '';
  if (!G.inv.length) { const p = document.createElement('div'); p.textContent = 'No llevas nada. Busca objetos por el barrio.'; p.style.cssText = 'font-size:15px;color:#C9C6DA;padding:10px 0'; ch.appendChild(p); }
  const gs = groups();
  gs.forEach(([id, cnt]) => {
    const b = document.createElement('button'); b.className = 'ch'; b.setAttribute('aria-pressed', 'false'); b.dataset.id = id;
    const img = new Image(); img.src = icons[id]; img.alt = ''; b.appendChild(img); b.appendChild(document.createTextNode(ITEMS[id].name));
    if (cnt > 1) { const c = document.createElement('span'); c.className = 'cnt'; c.textContent = cnt; b.appendChild(c); }
    b.onclick = () => {
      const k = picked.indexOf(id);
      if (k >= 0) picked.splice(k, 1); else { if (picked.length >= need) picked.shift(); picked.push(id); }
      [...ch.children].forEach(c => c.setAttribute('aria-pressed', picked.includes(c.dataset.id) ? 'true' : 'false'));
      $('offer').disabled = picked.length !== need; music.sfx('tap');
    };
    ch.appendChild(b);
  });
  $('offer').disabled = true;
  $('pick').classList.remove('hidden');
}
$('later').onclick = () => closeDlg();
$('ok').onclick = () => closeDlg();
const VENUE = { rave: 'a la rave', prisma: 'a la puerta de la Prisma', pandora: 'a la Pandora', vanilla: 'a la Habanilla' };
const FORKS = {
  antv: { line: 'Oye, ¿y si pasamos de tu fiesta y nos vamos a la rave… o a la puerta de la Prisma?', opts: [['rave', 'Irte a la rave'], ['prisma', 'Irte a la puerta de la Prisma']] },
  garvao: { line: 'Oye, ¿y si pasamos de tu fiesta y nos vamos a la rave… o a la puerta de la Prisma?', opts: [['rave', 'Irte a la rave'], ['prisma', 'Irte a la puerta de la Prisma']] },
  oscar: { line: 'Oye, ¿y si pasamos de tu fiesta y nos vamos a la rave… o a la puerta de la Prisma?', opts: [['rave', 'Irte a la rave'], ['prisma', 'Irte a la puerta de la Prisma']] },
  stuntman: { line: 'Illo, déjate de fiestas en casa… ¿nos vamos a la Pandora?', opts: [['pandora', 'Ir a la Pandora']] },
  hugo: { line: '¿Te vienes a la Habanilla, illo?', opts: [['vanilla', 'Irte a la Habanilla']] },
  carglass: { line: 'Ni fiesta ni na: ¿nos vamos al pantano del Ronquillo a hacer una barbacoa?', opts: [['ronquillo', 'Irte al pantano del Ronquillo']] },
};
function closeDlg() { $('dlg').classList.add('hidden'); $('fork').classList.add('hidden'); G.talking = null; if (G.pendingDrunk) { G.pendingDrunk = false; startDrunk(); } }
$('offer').onclick = async () => {
  const n = G.talking; if (!n) return;
  const ids = [...picked];
  $('pick').classList.add('hidden');
  say('Toma: ' + ids.map(id => ITEMS[id].name).join(' y ') + '.', 'Station', 'me'); await wait(800);
  const unique = new Set(ids).size === ids.length;
  const ok = unique && ids.every(id => n.likes.includes(id));
  const trap = ids.some(id => ITEMS[id].trap);
  if (ok) {
    ids.forEach(takeOne);
    $('por').src = `./portraits/${n.id}_ok.png`; $('por').className = ''; void $('por').offsetWidth; $('por').className = 'happy';
    flash('green');
    { const pp = document.createElement('div'); pp.id = 'pts-pop'; pp.textContent = '+' + (n.hard ? 2 : 1); $('dlg').querySelector('.wrap').appendChild(pp); setTimeout(() => pp.remove(), 1300); }
    say((['daniele', 'marco'].includes(n.id) ? rand(D.ITALIANO.yes) + ' ' : '') + rand(D.YES), nameOf(n.id), 'good'); music.sfx('yes');
    G.points += n.hard ? 2 : 1;
    if (n.hard) { await wait(800); say(D.HARD_LINE, 'Station', 'me'); }
    n.state = 'follow'; G.followers.push(n); n.marker.visible = false;
    if (n.moto) { n.x += 0; n.z += 1.6; n.rig.position.y = 0; }
    burst(n.x, 2.2, n.z, ['#FF3FA4', '#3FE0FF', '#FFD23F', '#5BE08A', '#FFFFFF'], 60, 7, 2.2);
    $('dlg').classList.add('party'); setTimeout(() => $('dlg').classList.remove('party'), 900);
    toast(`+${n.hard ? 2 : 1} · ${SPEC[n.id].name} se apunta`);
  } else {
    if (!G.diff.keepOnFail) ids.forEach(takeOne);
    $('por').src = `./portraits/${n.id}_ko.png`; $('por').className = ''; void $('por').offsetWidth; $('por').className = 'angry';
    flash('red');
    say((['daniele', 'marco'].includes(n.id) ? rand(D.ITALIANO.no) + ' ' : '') + (trap ? D.TRAP_NO : rand(D.NO)), nameOf(n.id), 'bad'); music.sfx('no');
    n.state = 'leave'; n.leaveT = 0; n.marker.visible = false; G.lost++;
    if (n.moto) { n.rig.position.y = 0.5; n.leaveMoto = true; }
    burst(n.x, 1.6, n.z, ['#FF2D2D', '#B3261E', '#5A1414'], 30, 3, 1.4);
    $('dlg').classList.add('shake'); setTimeout(() => $('dlg').classList.remove('shake'), 500);
  }
  G.selSlot = null; renderInv(); updateHud();
  const fk = G.mode === 'cosas' && FORKS[n.id];
  if (fk) {
    await wait(500); say(fk.line, nameOf(n.id)); G.forkNpc = n.id;
    $('fork').innerHTML = '<button data-f="seguir" class="go next">Seguir buscando colegas ›</button>' + fk.opts.map(([f, l]) => `<button data-f="${f}" class="go bad2">${l}</button>`).join('');
    $('fork').querySelectorAll('button').forEach(b => b.onclick = () => {
      $('fork').classList.add('hidden'); const f = b.dataset.f; music.sfx(f === 'seguir' ? 'tap' : 'no');
      closeDlg(); if (f !== 'seguir') endGame(false, f);
    });
    $('fork').classList.remove('hidden'); return;
  }
  $('cont').classList.remove('hidden');
};


// ---------- "las cosas que le pasan a Station" ----------
const busy = () => !!(G && (G.ev || G.evInfo));
const DEST = { burger: { el: 'ib', label: 'Hamburger (+5 colegas)' }, parents: { el: 'ip', label: 'Casa de tus padres' }, taller: { el: 'it', label: 'Taller' } };
const ARROW_C = { burger: '#FF3FA4', parents: '#5BE08A', taller: '#FF9A2A' };
const arrows = {};
{
  const sh = new THREE.Shape(); sh.moveTo(0, 0.9); sh.lineTo(0.55, 0.1); sh.lineTo(0.2, 0.1); sh.lineTo(0.2, -0.6); sh.lineTo(-0.2, -0.6); sh.lineTo(-0.2, 0.1); sh.lineTo(-0.55, 0.1); sh.closePath();
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
  for (const k in ARROW_C) { const a = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ARROW_C[k], transparent: true, opacity: 0.9, depthWrite: false })); a.visible = false; a.renderOrder = 5; scene.add(a); arrows[k] = a; }
}
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), new THREE.MeshBasicMaterial({ color: '#141210', transparent: true, opacity: 0.8 }));
puddle.rotation.x = -Math.PI / 2; puddle.scale.set(1.4, 0.8, 1); puddle.position.set(34.6, 0.05, -1.2); puddle.visible = false; scene.add(puddle);
const PHONE = (head, msg, cracked) => `<div class="evphone${cracked ? ' cracked' : ''}"><div class="phh">${head}</div><div class="msg">${msg}</div></div>`;
const EVENTS = {
  copas: { targets: ['burger', 'parents'], bar: '<b>¡Copas de más!</b> Ve al <span class="pk">Hamburger (+5 colegas)</span> o a <span class="gr">casa de tus padres</span>',
    mtitle: 'Casa de tus padres', mtext: 'Ve, cena, dúchate y habla con tu vieja.', tasks: ['Cenar', 'Ducharte', 'Hablar con tu vieja'], ok: 'Ya estoy como nuevo ›', done: 'Como nuevo. ¡A seguir buscando colegas!' },
  movil: { targets: ['parents'], title: '¡Se le ha roto el móvil!', art: PHONE('', '', true),
    text: 'A Station se le ha caído el móvil, se le ha roto la pantalla y no funciona. Ve a <b class="gr">casa de tus padres</b> a pedirles dinero para uno nuevo.',
    bar: '<b>Móvil roto</b> · ve a <span class="gr">casa de tus padres</span> a pedir dinero',
    mtitle: 'Casa de tus padres', mtext: 'Pídeles dinero para un móvil nuevo.', tasks: ['Enseñarles el móvil roto', 'Pedirles dinero'], ok: '¡Móvil nuevo! ›', done: 'Móvil nuevo. ¡A seguir buscando colegas!' },
  aceite: { targets: ['taller'], title: '¡La furgoneta pierde aceite!', img: 'ev_taller.jpg', item: 'aceite',
    text: 'Al pasar por su furgo, Station ve un charco: pierde aceite. Coge el bote de aceite y llévaselo al <b class="or">mecánico del taller</b>.',
    bar: '<b>La furgo pierde aceite</b> · lleva el bote al <span class="or">taller</span>',
    mtitle: 'Taller', mtext: 'Habla con el mecánico y dale el bote de aceite.', tasks: ['Hablar con el mecánico', 'Darle el bote de aceite'], ok: 'Furgo arreglada ›', done: 'Furgo arreglada. ¡A seguir buscando colegas!' },
  patilla: { targets: ['parents'], title: '¡Patilla pelfe!', img: 'ev_pelu.jpg',
    text: 'A Alejandro le han dejado la patilla pelfe en la peluquería. Ve a <b class="gr">casa de tus padres</b> para que te la arreglen.',
    bar: '<b>Patilla pelfe</b> · ve a <span class="gr">casa de tus padres</span>',
    mtitle: 'Casa de tus padres', mtext: 'Tus padres te arreglan la patilla.', tasks: ['Sentarte en la silla', 'Que tu madre te arregle la patilla'], ok: 'Peinado arreglado ›', done: 'Peinado arreglado. ¡A seguir buscando colegas!' },
  fimosis: { targets: ['parents'], title: '¡Fimosis!', img: 'drunk_parents.jpg',
    text: 'De repente, Alejandro se da cuenta de que tiene fimosis. Ve a <b class="gr">casa de tus padres</b> para que te lleven a operarte.',
    bar: '<b>Fimosis</b> · ve a <span class="gr">casa de tus padres</span>',
    mtitle: 'Casa de tus padres', mtext: 'Tus padres te llevan a operarte.', tasks: ['Contárselo a tus padres', 'Ir al hospital', 'Operarte'], ok: 'Operado y como nuevo ›', done: 'Operado. ¡A seguir buscando colegas!' },
};
function scheduleEvents() {
  const s = G.diff.secs;
  G.sched = [{ type: 'movil', at: s * (0.45 + Math.random() * 0.1) }];
  if (Math.random() < 0.5) G.sched.push({ type: 'trabajo', at: s * (0.25 + Math.random() * 0.45) });
  if (Math.random() < 0.5) G.sched.push({ type: 'fimosis', at: s * (0.2 + Math.random() * 0.55) });
  G.evDone = {}; G.evCool = 0;
}
function showInfo(e, btn) {
  $('evinfo').classList.toggle('free', !!e.free);
  $('evtitle').textContent = e.title; $('evtext').innerHTML = e.text;
  $('evart').innerHTML = e.art || `<img src="./${e.img}" alt="">`;
  $('evok').textContent = btn || '¡Vamos allá! ›';
  $('evinfo').classList.remove('hidden'); G.evInfo = true;
}
function startEvent(type, where) {
  const e = EVENTS[type];
  G.ev = { type, e }; G.evDone[type] = true;
  for (const k of e.targets) { const b = city.beacons[k]; b.col.visible = true; b.ring.visible = true; }
  $('drunkbar').innerHTML = e.bar; $('drunkbar').classList.remove('hidden');
  if (type === 'copas') {
    G.drunk = { t: 0 }; music.setSlow(true); music.sfx('hic'); canvas.classList.add('drunk');
    G.copasGiven = true;
    $('dtitle').textContent = where === 'alameda' ? '¡Copas de más en la Alameda!' : '¡Copas de más!';
    $('dsub').textContent = (where === 'alameda' ? 'Alejandro se ha tomado unas copas de más en la Alameda. ' : 'Station va mocao. ') + 'Hasta que no se recupere no puede hablar con nadie ni coger objetos. Elige una:';
    G.five = G.npcs.filter(n => n.state === 'idle').sort(() => Math.random() - 0.5).slice(0, 5);
    $('faces5').innerHTML = G.five.map(n => `<img src="./portraits/${n.id}_ok.png" alt="">`).join('');
    G.evInfo = true; $('drunkinfo').classList.remove('hidden');
  } else {
    music.sfx('no'); flash('red');
    if (e.item) { G.inv.push(e.item); G.flashSlot = e.item; renderInv(); }
    if (type === 'aceite') puddle.visible = true;
    showInfo(e);
  }
}
function startDrunk() { startEvent('copas'); }
function startTrabajo() {
  G.evDone.trabajo = true; music.sfx('sms'); G.trabajo = true;
  const left = Math.max(0, G.diff.secs - G.t), half = left / 2;
  const f = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  showInfo({ free: true, title: 'Mensaje del curro', art: PHONE('Mensaje de: <b>El jefe</b>', 'Alejandro, mañana te toca trabajar. A las 7 en el curro.'),
    text: `A Alejandro le escriben del trabajo: mañana curra. El tiempo que te queda pasa a la mitad: <b>${f(left)} → ${f(half)}</b>. Por lo demás, todo sigue igual.` }, 'Vaya tela… ›');
}
$('evok').onclick = () => {
  music.sfx('tap'); $('evinfo').classList.add('hidden'); G.evInfo = false;
  if (G.trabajo) { G.trabajo = false; G.t += Math.max(0, G.diff.secs - G.t) / 2; flash('red'); toast('¡El tiempo se ha reducido a la mitad!', 3); G.evCool = 12; $('clock').classList.add('cut'); setTimeout(() => $('clock').classList.remove('cut'), 1600); }
};
$('drunkok').onclick = () => { music.sfx('tap'); $('drunkinfo').classList.add('hidden'); G.evInfo = false; };
function endEvent() {
  if (!G.ev) return;
  G.ev = null; G.drunk = null; G.atParents = false; G.evInfo = false; G.evCool = 15;
  $('drunkinfo').classList.add('hidden'); $('evinfo').classList.add('hidden'); $('parents').classList.add('hidden');
  music.setSlow(false); canvas.classList.remove('drunk'); $('drunkbar').classList.add('hidden');
  for (const k in DEST) $(DEST[k].el).classList.add('hidden');
  for (const k in arrows) arrows[k].visible = false;
  for (const b of Object.values(city.beacons)) { b.col.visible = false; b.ring.visible = false; }
  puddle.visible = false;
  G.player.rig.rotation.z = 0;
}
const recover = endEvent;
function pointTo(k, x, z) {
  const el = $(DEST[k].el);
  const hp = tmp2.set(x, 1, z).project(camera);
  const hx = (hp.x + 1) / 2 * innerWidth, hy = (1 - hp.y) / 2 * innerHeight;
  const off = hx < 60 || hx > innerWidth - 60 || hy < 60 || hy > innerHeight - 60;
  const ang = Math.atan2(hy - innerHeight / 2, hx - innerWidth / 2) + Math.PI / 2;
  const d = Math.round(Math.hypot(G.player.x - x, G.player.z - z));
  el.innerHTML = `<span class="ar" style="transform:rotate(${ang}rad)"></span>${DEST[k].label} · ${d} m`;
  el.classList.remove('hidden');
  el.style.left = clamp(hx, 90, innerWidth - 90) + 'px'; el.style.top = clamp(hy - (off ? 0 : 70), 110, innerHeight - 120) + 'px';
  // ground arrow next to Station
  const a = arrows[k], P = G.player, wa = Math.atan2(x - P.x, z - P.z);
  a.visible = d > 3; a.position.set(P.x + Math.sin(wa) * 2, 0.12, P.z + Math.cos(wa) * 2); a.rotation.y = wa + Math.PI;
  a.material.opacity = 0.6 + 0.35 * Math.sin(G.t * 6);
}
const tmp2 = new THREE.Vector3();
function evTick(dt) {
  if (G.mode !== 'cosas' || G.over) return;
  if (G.ev) { evCheck(); return; }
  if (G.evCool > 0) { G.evCool -= dt; return; }
  if (G.talking || G.evInfo || G.pendingDrunk || G.intro > 0) return;
  const P = G.player, s = G.diff.secs;
  for (const ev of G.sched) if (!ev.done && G.t >= ev.at) { ev.done = true; if (ev.type === 'trabajo') startTrabajo(); else startEvent(ev.type); return; }
  if (!G.evDone.aceite && G.t > s * 0.15 && Math.hypot(P.x - D.VAN[0], P.z - D.VAN[1]) < 4) return startEvent('aceite');
  if (!G.copasGiven && Math.hypot(P.x - D.ALAMEDA[0], P.z - D.ALAMEDA[1]) < 5.5) return startEvent('copas', 'alameda');
  if (!G.evDone.tienda && Math.hypot(P.x - D.TIENDA[0], P.z - D.TIENDA[1]) < 3.5) {
    G.evDone.tienda = true; for (let i = 0; i < 6; i++) G.inv.push('cerveza'); G.flashSlot = 'cerveza'; renderInv();
    music.sfx('pick'); flash('green'); burst(P.x, 1.6, P.z, ['#FFD23F', '#FFFFFF', '#E8742A'], 30, 4); showFound('cerveza');
    toast('¡El del 24 horas te regala 6 cervezas! Sirven pa\' convencer a más colegas', 3.5); G.evCool = 6; return;
  }
  if (!G.evDone.patilla && G.t > s * 0.08 && Math.hypot(P.x - D.PELU[0], P.z - D.PELU[1]) < 3.2) return startEvent('patilla');
}
function evCheck() {
  const P = G.player, B = city.beacons, e = G.ev.e;
  for (const k of e.targets) pointTo(k, B[k].x, B[k].z);
  for (const k of e.targets) B[k].col.material.opacity = 0.25 + 0.15 * Math.sin(G.t * 5);
  if (G.talking || G.atParents || G.smsT || G.evInfo) return;
  if (e.targets.includes('burger') && Math.hypot(P.x - B.burger.x, P.z - B.burger.z) < 2.2) {
    G.smsT = true; music.sfx('sms');
    $('sms').classList.remove('hidden');
    setTimeout(() => {
      $('sms').classList.add('hidden'); G.smsT = false;
      if (!G.ev || G.over) return;
      const five = (G.five || []).filter(n => n.state === 'idle');
      const free = [...five, ...G.npcs.filter(n => n.state === 'idle' && !five.includes(n)).sort(() => Math.random() - 0.5)].slice(0, 5);
      free.forEach((n, i) => { n.state = 'follow'; G.followers.push(n); n.marker.visible = false; n.x = P.x + Math.cos(i * 1.3) * 2; n.z = P.z + 1.5 + Math.sin(i * 1.3) * 1.5; n.rig.position.set(n.x, 0, n.z); if (n.moto) n.rig.position.y = 0; burst(n.x, 1.5, n.z, ['#FF3FA4', '#3FE0FF', '#FFD23F'], 20, 5); });
      G.points += 5; toast('¡+5 colegas! Han venido al Hamburger', 3); music.sfx('yes'); flash('green');
      endEvent(); updateHud();
    }, 3200);
    return;
  }
  for (const k of ['parents', 'taller']) {
    if (!e.targets.includes(k) || Math.hypot(P.x - B[k].x, P.z - B[k].z) >= 2.4) continue;
    G.atParents = true; music.sfx('tap');
    $('mtitle').textContent = e.mtitle; $('mtext').textContent = e.mtext;
    $('mtasks').innerHTML = e.tasks.map((t, i) => `<button class="task" aria-pressed="false"><span>${i + 1}</span>${t}</button>`).join('');
    $('mitem').classList.toggle('hidden', !e.item); if (e.item) $('mitem').src = icons[e.item];
    $('parents').classList.toggle('taller', k === 'taller');
    $('parentsok').textContent = e.ok; $('parentsok').classList.add('hidden');
    $('mtasks').querySelectorAll('.task').forEach(b => b.onclick = () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      b.setAttribute('aria-pressed', 'true'); music.sfx('pick');
      if ([...$('mtasks').querySelectorAll('.task')].every(x => x.getAttribute('aria-pressed') === 'true')) { $('parentsok').classList.remove('hidden'); music.sfx('yes'); }
    });
    $('parents').classList.remove('hidden');
    return;
  }
}
$('parentsok').onclick = () => {
  const e = G.ev && G.ev.e;
  if (e && e.item) { const i = G.inv.indexOf(e.item); if (i >= 0) G.inv.splice(i, 1); renderInv(); }
  $('parents').classList.add('hidden'); flash('green'); music.sfx('yes');
  const msg = e ? e.done : ''; endEvent(); if (msg) toast(msg, 2.5);
};

// ---------- day / night ----------
const SKY = [[12, '#CDE9F2'], [16.5, '#D8E6E8'], [18.5, '#F2C59A'], [20, '#C9708A'], [21, '#4A3A6E'], [22, '#1A1F44'], [24, '#0E1230']];
const col = (keys, h) => { for (let i = 0; i < keys.length - 1; i++) { const [a, ca] = keys[i], [b, cb] = keys[i + 1]; if (h <= b) return new THREE.Color(ca).lerp(new THREE.Color(cb), smooth(a, b, h)); } return new THREE.Color(keys[keys.length - 1][1]); };
function applyTime(h, t) {
  const night = smooth(19.8, 21.6, h);
  scene.background = col(SKY, h);
  const sunset = smooth(16.5, 19, h) * (1 - night);
  sun.color.set('#FFF4E0').lerp(new THREE.Color('#FF9A4A'), sunset).lerp(new THREE.Color('#7F95FF'), night);
  sun.intensity = 2.6 - 0.9 * sunset - 1.4 * night;
  hemi.color.set('#E8F4FF').lerp(new THREE.Color('#FFD2A8'), sunset).lerp(new THREE.Color('#4656A0'), night);
  hemi.groundColor.set('#8A7F70').lerp(new THREE.Color('#1A1528'), night);
  hemi.intensity = 1.25 - 0.55 * night;
  glowLight.intensity = night * 40;
  const ang = (h - 12) / 12 * Math.PI * 0.9;
  G.sunOff = new THREE.Vector3(Math.cos(ang) * 40 + 20, 50 - sunset * 25 + night * 20, 25);
  city.update(night, t);
  if (G && G.nitroT > 0) music.setStyle('jungle'); else music.setStyle(h < 15 ? 'house' : h < 17.5 ? 'breakbeat' : h < 20 ? 'reggaeton' : h < 22 ? 'breakbeat' : 'dnb');
}

// ---------- loop ----------
const clock = new THREE.Clock();
let finalScene = null;
const tmp = new THREE.Vector3();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (finalScene) { ({ bbq: bbqUpdate, venue: venueUpdate }[finalScene.userData.kind] || finalUpdate)(dt); renderer.render(finalScene, finalCam); return; }
  if (!G) { renderer.render(scene, camera); return; }
  if (!G.paused && !G.over && G.started) step(dt);
  renderer.render(scene, camera);
}
function step(dt) {
  const P = G.player;
  if (G.goingHome) { updateHud(); return; }
  const slow = G.talking || G.atParents || G.evInfo ? 0.3 : 1;
  G.t += dt * slow;
  G.hour = 12 + 12 * Math.min(1, G.t / G.diff.secs);
  applyTime(G.hour, G.t);
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.style.opacity = 0; }

  // movement
  let ix = joy.vx, iy = joy.vy;
  if (G.intro > 0) { G.intro -= dt; ix = -0.55; iy = 0.55; }
  if (keys.KeyA || keys.ArrowLeft) ix -= 1; if (keys.KeyD || keys.ArrowRight) ix += 1;
  if (keys.KeyW || keys.ArrowUp) iy -= 1; if (keys.KeyS || keys.ArrowDown) iy += 1;
  if (G.drunk && !G.talking && !G.atParents && !G.evInfo) {
    const dk = G.drunk; dk.t += dt;
    const sway = Math.sin(dk.t * 1.7) * 0.9 + Math.sin(dk.t * 3.3) * 0.35;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    [ix, iy] = [ix * ca - iy * sa, ix * sa + iy * ca];
    ix += Math.sin(dk.t * 1.1) * 0.35; iy += Math.cos(dk.t * 0.8) * 0.2;
  }
  const mag = Math.min(1, Math.hypot(ix, iy));
  if (!G.talking && !G.atParents && !G.evInfo && mag > 0.08) {
    const k = 1 / Math.SQRT2;
    const wx = (ix + iy) * k, wz = (iy - ix) * k; // screen right=(1,-1), screen up=(-1,-1)
    const l = Math.hypot(wx, wz) || 1;
    const spd = 6.5 * mag * (G.drunk ? 0.45 + 0.75 * (0.5 + 0.5 * Math.sin(G.drunk.t * 2.4)) : G.ev ? 1.3 : 1) * (G.nitroT > 0 ? 2 : 1);
    moveTo(P, P.x + wx / l * spd * dt, P.z + wz / l * spd * dt);
    P.dir = Math.atan2(wx, wz); P.speed = mag;
  } else P.speed = Math.max(0, P.speed - dt * 6);
  P.rig.position.set(P.x, 0, P.z);
  let dr = P.dir - P.rig.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  P.rig.rotation.y += dr * Math.min(1, dt * 12);
  P.phase += dt * 12 * P.speed; animateRig(P.rig, P.phase, P.speed);
  P.rig.rotation.z = G.drunk ? Math.sin(G.drunk.t * 2.1) * 0.22 : 0;
  // trail for followers
  const last = G.trail[G.trail.length - 1];
  if (!last || Math.hypot(last[0] - P.x, last[1] - P.z) > 0.35) { G.trail.push([P.x, P.z]); if (G.trail.length > 400) G.trail.shift(); }

  // camera + light follow
  tmp.set(P.x, 0, P.z);
  camera.position.copy(tmp).addScaledVector(CAM_DIR, 80);
  if (G.drunk) {
    const dt2 = G.drunk.t;
    camera.position.x += Math.sin(dt2 * 0.7) * 4; camera.position.z += Math.cos(dt2 * 0.9) * 4;
    camera.up.set(Math.sin(dt2 * 0.8) * 0.35, 1, Math.cos(dt2 * 0.6) * 0.2).normalize();
    camera.zoom = 1 + 0.14 * Math.sin(dt2 * 1.3); camera.updateProjectionMatrix();
  } else if (G.nitroT > 0) {
    camera.up.set(0, 1, 0); const z = 0.86 + 0.02 * Math.sin(G.t * 40); camera.zoom += (z - camera.zoom) * Math.min(1, dt * 6);
    camera.position.x += (Math.random() - 0.5) * 0.08; camera.position.z += (Math.random() - 0.5) * 0.08; camera.updateProjectionMatrix();
  } else if (camera.zoom !== 1) { camera.up.set(0, 1, 0); camera.zoom += (1 - camera.zoom) * Math.min(1, dt * 4); if (Math.abs(camera.zoom - 1) < 0.003) camera.zoom = 1; camera.updateProjectionMatrix(); }
  camera.lookAt(tmp);
  evTick(dt);
  sun.target.position.copy(tmp); sun.position.copy(tmp).add(G.sunOff || new THREE.Vector3(30, 50, 25));
  glowLight.position.set(P.x, 4, P.z);

  // NPCs
  nearest = null; let nd = 2.4;
  const t = G.t;
  for (const n of G.npcs) {
    if (n.state === 'hidden') { n.rig.visible = false; n.marker.visible = false; if (G.hour >= n.from) { n.state = 'idle'; n.rig.visible = true; toast(`${SPEC[n.id].name} ha salido a la calle`); } continue; }
    if (n.state === 'gone') continue;
    const d = Math.hypot(n.x - P.x, n.z - P.z);
    if (n.state === 'idle') {
      if (d < 7 && !n.moto) { const a = Math.atan2(P.x - n.x, P.z - n.z); let r = a - n.rig.rotation.y; r = Math.atan2(Math.sin(r), Math.cos(r)); n.rig.rotation.y += r * Math.min(1, dt * 5); }
      n.marker.visible = true; n.marker.position.set(n.x, 3.0 + Math.sin(t * 3 + n.phase) * 0.15, n.z); n.marker.rotation.y = t * 2;
      if (!n.moto) n.rig.userData.body.position.y = Math.abs(Math.sin(t * 2 + n.phase)) * 0.03;
      else { n.rig.position.y = 0.5 + Math.sin(t * 9) * 0.015; }
      if (d < nd) { nd = d; nearest = n; }
    } else if (n.state === 'follow') {
      const k = G.followers.indexOf(n);
      const idx = Math.max(0, G.trail.length - 1 - (k + 1) * 4);
      const [tx, tz] = G.trail[idx] || [P.x, P.z];
      const dx = tx - n.x, dz = tz - n.z, dd = Math.hypot(dx, dz);
      let sp = 0;
      if (dd > 0.4) { sp = Math.min(1, dd / 2); const v = Math.min(dd, 7.5 * sp * dt + dd * dt); n.x += dx / dd * v; n.z += dz / dd * v; n.rig.rotation.y = Math.atan2(dx, dz); }
      n.phase += dt * 12 * sp; animateRig(n.rig, n.phase, sp);
      n.rig.position.set(n.x, 0, n.z);
    } else if (n.state === 'leave' && n.leaveMoto) {
      n.leaveT += dt;
      const f = (n.face ?? 0), sp = Math.min(14, n.leaveT * 10);
      n.x += Math.sin(f) * sp * dt; n.z += Math.cos(f) * sp * dt;
      n.motoObj.position.set(n.x, 0, n.z); n.rig.position.set(n.x, 0.5, n.z);
      if (n.leaveT > 2.4) { n.state = 'gone'; n.rig.visible = false; n.motoObj.visible = false; }
    } else if (n.state === 'leave') {
      n.leaveT += dt;
      const ax = n.x - P.x, az = n.z - P.z, al = Math.hypot(ax, az) || 1;
      n.rig.rotation.y = Math.atan2(ax, az);
      moveTo(n, n.x + ax / al * 4 * dt, n.z + az / al * 4 * dt);
      n.phase += dt * 10; animateRig(n.rig, n.phase, 1);
      n.rig.position.set(n.x, 0, n.z);
      const s = Math.max(0.01, 1.55 * (1 - smooth(1.5, 2.6, n.leaveT))); n.rig.scale.setScalar(s);
      if (n.leaveT > 2.6) { n.state = 'gone'; n.rig.visible = false; }
    }
  }
  for (const g of G.givers) {
    const d = Math.hypot(g.x - P.x, g.z - P.z);
    g.marker.visible = g.state === 'idle';
    g.marker.position.set(g.x, 3.0 + Math.sin(t * 3 + g.phase) * 0.15, g.z); g.marker.rotation.y = t * 2;
    if (d < 7) { const a = Math.atan2(P.x - g.x, P.z - g.z); g.rig.rotation.y += Math.atan2(Math.sin(a - g.rig.rotation.y), Math.cos(a - g.rig.rotation.y)) * Math.min(1, dt * 5); }
    if (g.state === 'idle' && d < nd) { nd = d; nearest = g; }
  }
  const tb = $('talk'), nb = $('near');
  if (nearest !== G.lastNear) {
    G.lastNear = nearest;
    if (nearest) { music.sfx('near'); nearest.hop = 0; tb.classList.remove('pulse'); void tb.offsetWidth; tb.classList.add('pulse'); }
  }
  if (nearest && !G.talking && !busy()) {
    tb.classList.remove('hidden'); $('talkname').textContent = SPEC[nearest.id].name;
    nearRing.visible = true; nearRing.position.set(nearest.x, 0.1, nearest.z);
    const sc = 1 + 0.12 * Math.sin(t * 7); nearRing.scale.set(sc, sc, sc);
    nearRing.material.color.set(nearest.giver ? '#5BE08A' : '#FFD23F');
    const hp = tmp.set(nearest.x, 3.6, nearest.z).project(camera);
    nb.style.left = ((hp.x + 1) / 2 * innerWidth) + 'px'; nb.style.top = ((1 - hp.y) / 2 * innerHeight) + 'px';
    $('nearname').textContent = nearest.giver ? '¡Psst! ' + SPEC[nearest.id].name : '¡Habla con ' + SPEC[nearest.id].name + '!';
    nb.classList.remove('hidden'); nb.classList.toggle('giver', !!nearest.giver);
    if (nearest.hop !== undefined && nearest.hop < 0.5) { nearest.hop += dt; nearest.rig.userData.body.position.y = Math.sin(nearest.hop / 0.5 * Math.PI) * 0.35; }
  } else { tb.classList.add('hidden'); nb.classList.add('hidden'); nearRing.visible = false; }
  updateFx(dt);

  // óxido nitroso
  if (G.nitro && G.nitro.obj) {
    const o = G.nitro.obj; o.rotation.y += dt * 2; o.position.y = 0.15 + Math.sin(t * 4) * 0.08; o.userData.glow.material.opacity = 0.3 + 0.3 * Math.sin(t * 6);
    if (!G.talking && !busy() && Math.hypot(G.nitro.x - P.x, G.nitro.z - P.z) < 1.2) {
      scene.remove(o); G.nitro.obj = null; G.nitroT = 30; music.sfx('nitro'); music.setStyle('jungle');
      burst(P.x, 1.2, P.z, ['#FFFFFF', '#7FD4FF', '#1E5BD8'], 40, 7);
      $('nitrofx').classList.remove('hidden'); $('nitrobar').classList.remove('hidden');
      $('nitromsg').classList.remove('hidden'); setTimeout(() => $('nitromsg').classList.add('hidden'), 2600);
    }
  }
  if (G.nitroT > 0) {
    G.nitroT -= dt; $('nitrot').textContent = Math.max(0, Math.ceil(G.nitroT)) + ' s';
    $('nitrobar').querySelector('i').style.width = Math.max(0, G.nitroT / 30 * 100) + '%';
    if (G.nitroT <= 0) { nitroEnd(); toast('Se acabó el óxido nitroso', 2); applyTime(G.hour, G.t); }
  }
  // pickups
  for (const s of G.spots) {
    if (s.item) {
      const m = s.item.model; m.rotation.y += dt * 1.6; m.position.y = 1.0 + Math.sin(t * 3 + s.x) * 0.12;
      if (s.noPick > 0) { s.noPick -= dt; continue; }
      if (!G.talking && !busy() && Math.hypot(s.x - P.x, s.z - P.z) < 1.1) {
        {
          G.inv.push(s.item.id); scene.remove(s.item.obj); music.sfx('pick');
          burst(s.x, 1.0, s.z, ['#FFE45C', '#FFFFFF', '#FF9A3C'], 22, 5);
          showFound(s.item.id);
          G.flashSlot = s.item.id;
          s.item = null; s.cool = 18 + Math.random() * 12; renderInv();
        }
      }
    } else if (!s.dropped) {
      s.cool -= dt;
      const active = G.spots.filter(x => x.item && !x.dropped).length;
      if (s.cool <= 0 && active < G.diff.active && Math.hypot(s.x - P.x, s.z - P.z) > 8) placeItem(s);
    }
  }

  // occluders fade
  for (const oc of city.occluders) {
    let hit = false;
    for (let tt = 0.6; tt < 45; tt += 0.8) {
      const x = P.x + tt * 0.6, zz = P.z + tt * 0.6, y = 1.2 + tt * 1.08;
      if (y > oc.h + 1.5) break;
      if (x > oc.x0 && x < oc.x1 && zz > oc.z0 && zz < oc.z1) { hit = true; break; }
    }
    const target = hit ? 0.1 : 1;
    oc.fade += (target - oc.fade) * Math.min(1, dt * 8);
    const m = oc.mesh.material;
    const tr = oc.fade < 0.98;
    if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; }
    m.opacity = oc.fade; oc.mesh.castShadow = oc.fade > 0.6;
  }

  // goal + home
  const homeD = Math.hypot(D.HOME[0] - P.x, D.HOME[1] - P.z);
  if (G.points >= D.GOAL && !G.talking && !busy() && !G.goingHome) {
    G.goingHome = true; music.sfx('yes'); flash('green'); toast('¡10 colegas! Station se va pa\' casa con todos', 2);
    setTimeout(() => endGame(true), 1600);
  }
  if (G.t >= G.diff.secs && !G.talking) endGame(G.points >= D.GOAL);
  updateHud();
}

// ---------- end ----------
function endGame(win, why) {
  if (G) nitroEnd();
  if (G.over) return;
  if (G.ev) endEvent(); $('evinfo').classList.add('hidden'); G.evInfo = false;
  G.over = true; $('hud').classList.add('hidden'); $('dlg').classList.add('hidden');
  const pts = G.points;
  const rating = pts >= 20 ? 'Fiesta legendaria' : pts >= 15 ? 'Fiestón' : 'Fiesta';
  $('again').textContent = 'Jugar otra vez'; $('crowd').classList.add('hidden');
  if (win) {
    buildFinal(G.followers.map(f => f.id));
    music.setStyle('techno'); $('end').classList.add('party');
    $('endtag').textContent = '¡RETO COMPLETADO! · Station la ha conseguido';
    $('endtitle').textContent = '¡Woma! Fiestón';
    $('endtext').textContent = 'Planta 9 · techno a 180 a todo trapo · los vecinos encendiendo luces.';
    $('dancer').classList.remove('hidden');
  } else {
    G.paused = true; $('dancer').classList.add('hidden'); $('end').classList.remove('party');
    if (why === 'ronquillo') {
      buildBbq(G.forkNpc); music.setStyle('reggaeton'); $('dancer').classList.add('hidden'); $('end').classList.remove('party'); G.paused = false;
      const who = SPEC[G.forkNpc] ? SPEC[G.forkNpc].name : 'los colegas';
      $('endtag').textContent = 'HAS PERDIDO LA PARTIDA';
      $('endtitle').textContent = 'Barbacoa en el Ronquillo';
      $('endtext').textContent = `Alejandro se ha ido al pantano del Ronquillo con ${who} y ahí está, haciendo barbacoa al lado del agua. La fiesta de su casa, sin anfitrión: tienes que empezar de nuevo.`;
      $('again').textContent = 'Empezar de nuevo';
    } else if (VENUE[why]) {
      buildVenue(why, G.forkNpc); music.setStyle(why === 'vanilla' ? 'reggaeton' : 'techno'); $('end').classList.add('party'); $('dancer').classList.add('hidden'); G.paused = false;
      const who = SPEC[G.forkNpc] ? SPEC[G.forkNpc].name : 'los colegas';
      $('endtag').textContent = 'HAS PERDIDO LA PARTIDA';
      $('endtitle').textContent = '¡Te han enreado!';
      $('endtext').textContent = `Alejandro se ha ido ${VENUE[why]} con ${who} y ahí sigue, de fiesta. Has perdido la partida porque te han enreado: tienes que empezar de nuevo.`;
      $('again').textContent = 'Empezar de nuevo';
    } else {
    $('endtag').textContent = 'Son las 00:00';
    $('endtitle').textContent = 'Station, solo en el sofá con las patatas';
    $('endtext').textContent = `Te faltaron ${D.GOAL - pts} para llegar a 10. Otra vez será, illo.`;
    }
  }
  $('stats').innerHTML = '';
  const st = [['Puntos', pts, win ? rating : 'Sin fiesta'], ['Hora', fmtTime(G.hour), win ? 'Llegaste a casa' : why ? 'Te piraste' : 'Se acabó'], ['"Me lo debe"', G.favors, 'favores'], ['Se piraron', G.lost, 'colegas']];
  for (const [a, b, c] of st) { const d = document.createElement('div'); const bb = document.createElement('b'); bb.textContent = b; d.append(a, bb, c); $('stats').appendChild(d); }
  setTimeout(() => $('end').classList.remove('hidden'), win || why ? 1200 : 300);
}
let finalT = 0;
function buildFinal(crew) {
  finalScene = new THREE.Scene();
  finalScene.background = new THREE.Color('#2A1F45');
  finalScene.fog = new THREE.Fog('#2A1F45', 60, 160);
  const L = c => new THREE.MeshLambertMaterial({ color: c });
  const Bm = c => new THREE.MeshBasicMaterial({ color: c });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); finalScene.add(o); return o; };
  finalScene.add(new THREE.HemisphereLight('#6B6FD0', '#1A1428', 1.1));
  const ml = new THREE.DirectionalLight('#9FB0FF', 0.8); ml.position.set(-40, 80, 60); finalScene.add(ml);
  box(400, 0.1, 400, L('#3A3A48'), 0, 0, 0); box(400, 0.12, 10, L('#24283A'), 0, 0.02, 8); box(400, 0.25, 3.5, L('#6B6773'), 0, 0.12, 1.5);
  const fh = 3.2, floors = 9, bw = 18, bd = 12, bz = -6;
  box(bw, floors * fh + 0.8, bd, L('#C9BBA6'), 0, (floors * fh + 0.8) / 2, bz);
  const party = ['#FF3FA4', '#3FE0FF', '#FFD23F', '#8A5CFF', '#FF3FA4'];
  finalScene.userData.party = [];
  for (let f = 0; f < floors; f++) {
    const y = f * fh + 1.9;
    box(bw + 0.2, 0.25, bd + 0.2, L('#A79985'), 0, f * fh + 0.2, bz);
    for (let i = 0; i < 5; i++) {
      const x = -bw / 2 + 1.8 + i * 3.6, top = f === floors - 1;
      const m = top ? Bm(party[i]) : (f > 0 && Math.random() < (f === 7 ? 0.7 : 0.3) ? Bm('#FFC56B') : L('#1B2134'));
      const w = box(2.4, 2.0, 0.1, m, x, y, bz + bd / 2 + 0.06);
      if (top) finalScene.userData.party.push(w);
      if (f > 0) { box(3.2, 0.2, 1.4, L('#B5A793'), x, y - 1.1, bz + bd / 2 + 0.7); }
    }
  }
  const ty = (floors - 1) * fh + 1.9;
  box(bw + 1.6, 0.3, 2.4, L('#B5A793'), 0, ty - 1.1, bz + bd / 2 + 1.1);
  const ids = ['station', ...crew].slice(0, 14);
  ids.forEach((id, i) => {
    const c = makeChar(SPEC[id]); c.scale.setScalar(1.9);
    c.position.set(-bw / 2 + 0.8 + i * ((bw - 1.6) / Math.max(1, ids.length - 1)), ty - 0.95, bz + bd / 2 + 1.0 + (i % 2) * 0.35);
    c.rotation.y = (i % 3 - 1) * 0.25;
    const arm = c.userData.parts.arms[i % 2]; arm.rotation.z = (i % 2 ? 1 : -1) * 2.6;
    c.userData.phase = i; finalScene.add(c);
  });
  finalScene.userData.crew = finalScene.children.filter(o => o.userData && o.userData.parts);
  for (let i = 0; i < 5; i++) { const l = new THREE.PointLight(party[i], 60, 16, 1.6); l.position.set(-bw / 2 + 1.8 + i * 3.6, ty, bz + bd / 2 + 1.6); finalScene.add(l); }
  finalScene.userData.beams = [];
  for (let i = 0; i < 6; i++) {
    const geo = new THREE.ConeGeometry(2.2, 80, 12, 1, true); geo.translate(0, -40, 0); geo.rotateX(Math.PI);
    const cone = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: party[i % 4], transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    cone.position.set(-7 + i * 2.8, ty + 1.5, bz + bd / 2 - 0.5); cone.rotation.z = -(i - 2.5) * 0.22; cone.rotation.x = -0.15;
    finalScene.add(cone); finalScene.userData.beams.push(cone);
  }
  for (let i = 0; i < 160; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.6, 4, 3), Bm('#FFFFFF')); const a = Math.random() * Math.PI - Math.PI / 2 + Math.PI, e = 0.25 + Math.random() * 1.1; s.position.set(Math.sin(a) * 140 * Math.cos(e), 140 * Math.sin(e), Math.cos(a) * 140 * Math.cos(e)); finalScene.add(s); }
  for (const [x, f, c] of [[-22, 5, '#B8A68F'], [22, 6, '#BFAF9A'], [-36, 4, '#D2B48C'], [37, 3, '#D9C6A5']]) { const h = f * fh; box(12, h, 12, L(c), x, h / 2, -6); for (let fl = 1; fl < f; fl++) for (let i = 0; i < 3; i++) box(2.2, 1.8, 0.1, Math.random() < 0.3 ? Bm('#FFC56B') : L('#1B2134'), x - 3.6 + i * 3.6, fl * fh + 1.6, 0.06); }
  for (const x of [-26, -9, 9, 26]) { box(0.25, 6, 0.25, L('#1E2126'), x, 3, 3.1); box(0.6, 0.8, 0.6, Bm('#FFD27A'), x, 6.2, 3.1); }
  finalCam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.5, 600);
  finalT = 0;
}
function finalUpdate(dt) {
  finalT += dt;
  const k = smooth(0, 6, finalT);
  const beat = (finalT * 3) % 1, kick = Math.pow(1 - beat, 4);
  const sh = 0.12 + 0.45 * kick;
  finalCam.position.set(7 - 3 * k + (Math.random() - 0.5) * sh, 1.8 + 2 * k + (Math.random() - 0.5) * sh, 60 - 14 * k - kick * 0.6);
  finalCam.lookAt(-1 + (Math.random() - 0.5) * sh * 0.5, 14 + 4 * k, -4);
  finalCam.fov = 42 - kick * 1.5; finalCam.updateProjectionMatrix();
  const ud0 = finalScene.userData;
  if (!ud0.conf) { ud0.conf = []; const g = new THREE.PlaneGeometry(0.35, 0.22); for (let i = 0; i < 260; i++) { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ['#FF3FA4', '#3FE0FF', '#FFD23F', '#5BE08A', '#FFFFFF'][i % 5], side: THREE.DoubleSide })); m.position.set((Math.random() - 0.5) * 40, Math.random() * 40, -4 + Math.random() * 30); m.userData.v = 1.5 + Math.random() * 2.5; finalScene.add(m); ud0.conf.push(m); } }
  for (const m of ud0.conf) { m.position.y -= m.userData.v * dt; m.rotation.x += dt * 4; m.rotation.y += dt * 3; if (m.position.y < 0) m.position.y = 34 + Math.random() * 8; }
  const ud = finalScene.userData;
  ud.beams.forEach((b, i) => { b.rotation.z = -(i - 2.5) * 0.22 + Math.sin(finalT * 3 + i) * 0.35; b.material.opacity = 0.06 + kick * 0.16; });
  ud.party.forEach((w, i) => w.material.color.setHSL(((finalT * 1.2 + i * 0.2) % 1), 0.95, 0.45 + kick * 0.3));
  ud.crew.forEach((c, i) => { c.position.y = (8 * 3.2 + 1.9 - 0.95) + Math.abs(Math.sin(finalT * Math.PI * 3 + i)) * 0.4; c.rotation.y = Math.sin(finalT * 6 + i) * 0.5; });
}

// Station borracho: verde, boca torcida que se mueve de lado a lado
function drunkStation() {
  const src = makeChar({ ...SPEC.station, skin: 'verde', smile: 'none' });
  const mp = src.userData.mouthPos.clone();
  const r = rigCharacter(src, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: new THREE.Color('#1A4A0C') }));
  const mouth = new THREE.Group(); mouth.position.copy(mp);
  const mm = new THREE.MeshBasicMaterial({ color: '#5A0E08' });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.032, 0.014), mm); a.rotation.z = 0.4; mouth.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.014), mm); b.position.set(0.085, 0.03, 0); mouth.add(b);
  r.userData.body.add(mouth); r.userData.mouth = mouth; r.userData.drunk = true;
  return r;
}
function drunkAnim(r, t) {
  if (!r.userData.drunk) return;
  r.userData.mouth.position.x = Math.sin(t * 3.2) * 0.075; r.userData.mouth.rotation.z = Math.sin(t * 3.2) * 0.25;
  r.rotation.z = Math.sin(t * 1.7) * 0.12; r.userData.body.rotation.x = Math.sin(t * 1.1) * 0.06;
}
// ---------- escenas de "te han enreado" ----------
function neon(text, w, h, col, font = 'Bungee') {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w);
  const x = c.getContext('2d'); x.font = `${Math.round(c.height * 0.62)}px ${font}, Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = col; x.shadowBlur = 40; x.fillStyle = col; for (let i = 0; i < 3; i++) x.fillText(text, c.width / 2, c.height / 2 + 6);
  x.shadowBlur = 8; x.fillStyle = '#FFFFFF'; x.globalAlpha = 0.85; x.fillText(text, c.width / 2, c.height / 2 + 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}
function buildVenue(kind, friend) {
  finalScene = new THREE.Scene(); const S = finalScene; const ud = S.userData; ud.kind = 'venue'; ud.sub = kind;
  const L = c => new THREE.MeshLambertMaterial({ color: c }), Bm = c => new THREE.MeshBasicMaterial({ color: c });
  const box = (w, h, d, mt, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); S.add(o); return o; };
  const sky = { pandora: '#140A26', prisma: '#0A0A14', rave: '#0B0716', vanilla: '#2A1408' }[kind];
  S.background = new THREE.Color(sky); S.fog = new THREE.Fog(sky, 18, 60);
  S.add(new THREE.HemisphereLight('#B9A8FF', '#20142E', kind === 'vanilla' ? 1.1 : 0.7));
  ud.lights = []; for (let i = 0; i < 3; i++) { const p = new THREE.PointLight(['#FF3FA4', '#3FE0FF', '#FFD23F'][i], 30, 18, 1.6); S.add(p); ud.lights.push(p); }
  ud.beams = []; ud.flick = [];
  const beam = (x, y, z, c, len = 22) => { const g = new THREE.CylinderGeometry(0.05, 0.05, len, 6); g.translate(0, len / 2, 0); const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.75, depthWrite: false })); b.position.set(x, y, z); S.add(b); ud.beams.push(b); return b; };
  box(60, 0.2, 30, L(kind === 'vanilla' ? '#6B3E22' : kind === 'rave' ? '#1A1A22' : '#2B2B36'), 0, -0.1, 4);
  if (kind === 'pandora') {
    box(18, 11, 1, L('#2E1A48'), 0, 5.5, -4.5);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const w = box(1.6, 1.3, 0.1, Bm(Math.random() < 0.5 ? '#FF7AD0' : '#3B2A5A'), -6.5 + i * 2.6, 4.2 + r * 2, -3.95); ud.flick.push(w); }
    const s = neon('PANDORA', 11, 2.4, '#FF3FA4'); s.position.set(0, 8.9, -3.9); S.add(s); ud.sign = s;
    box(3.2, 3.2, 0.2, Bm('#FFB3E6'), 0, 1.6, -3.9); box(2.6, 2.8, 0.25, L('#1B1030'), 0, 1.4, -3.85);
    for (const x of [-5, 5]) { box(0.2, 5, 0.2, L('#222'), x, 2.5, -2); box(0.6, 0.6, 0.6, Bm('#FFD27A'), x, 5.2, -2); }
    for (let i = 0; i < 5; i++) beam(-6 + i * 3, 11, -4.5, ['#FF3FA4', '#3FE0FF', '#FFD23F', '#5BE08A', '#FFFFFF'][i]);
  } else if (kind === 'prisma') {
    box(22, 10, 1, L('#111118'), 0, 5, -4.5);
    box(3.8, 4.6, 0.3, Bm('#3FE0FF'), 0, 2.3, -3.95); box(3.2, 4.2, 0.35, L('#06060A'), 0, 2.1, -3.9);
    // triángulo de neón
    const tri = new THREE.Group(); tri.position.set(0, 6.9, -3.8); S.add(tri);
    { const R = 1.5, r = 1.2, P = (rad, k) => [Math.sin(k * 2 * Math.PI / 3) * rad, Math.cos(k * 2 * Math.PI / 3) * rad];
      const sh = new THREE.Shape(); sh.moveTo(...P(R, 0)); sh.lineTo(...P(R, 1)); sh.lineTo(...P(R, 2)); sh.closePath();
      const hole = new THREE.Path(); hole.moveTo(...P(r, 0)); hole.lineTo(...P(r, 2)); hole.lineTo(...P(r, 1)); hole.closePath(); sh.holes.push(hole);
      tri.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }))); }
    ud.tri = tri;
    const s = neon('PRISMA', 8, 1.8, '#3FE0FF'); s.position.set(0, 9.0, -3.8); S.add(s); ud.sign = s;
    // arcoíris saliendo del prisma
    ['#FF3B3B', '#FF9A2A', '#FFD23F', '#5BE08A', '#3FA9FF', '#9B5BFF'].forEach((c, i) => { const b = beam(0.9, 6.6, -3.7, c, 10); b.rotation.z = -1.2 - i * 0.08; b.userData.fixed = true; });
    { const b = beam(-0.9, 6.6, -3.7, '#FFFFFF', 10); b.rotation.z = 1.3; b.userData.fixed = true; }
    for (const x of [-3.2, -1.6, 1.6, 3.2]) { box(0.12, 1.1, 0.12, L('#D9B44A'), x, 0.55, -2.4); box(0.3, 0.12, 0.3, L('#D9B44A'), x, 1.15, -2.4); }
    for (const x of [-2.4, 2.4]) { const r = box(1.6, 0.1, 0.1, L('#B3261E'), x, 0.95, -2.4); r.rotation.z = 0; }
  } else if (kind === 'rave') {
    box(26, 12, 1, L('#3A3D46'), 0, 6, -6);
    for (let i = 0; i < 26; i++) box(0.3, 12, 0.3, L('#2C2F37'), -12.5 + i, 6, -5.4);
    for (const z of [-4, 0, 4]) box(26, 0.4, 0.4, L('#4A4E58'), 0, 11, z);
    box(6, 1.4, 1.6, L('#151518'), 0, 0.7, -3.2); box(6.2, 0.15, 1.8, Bm('#3FE0FF'), 0, 1.45, -3.2);
    for (const x of [-5.5, 5.5]) for (let y = 0; y < 3; y++) { box(1.8, 1.6, 1.4, L('#111'), x, 0.8 + y * 1.65, -3.6); const cn = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), L('#2A2A2E')); cn.position.set(x, 0.8 + y * 1.65, -2.88); S.add(cn); }
    const s = neon('RAVE', 8, 2.4, '#5BE08A'); s.position.set(0, 8, -5.3); S.add(s); ud.sign = s;
    for (let i = 0; i < 10; i++) beam(-2.5 + (i % 5) * 1.25, 1.5, -3.2, ['#5BE08A', '#3FE0FF', '#FF3FA4'][i % 3], 28);
    const dj = rigCharacter(makeChar(SPEC[rand(GIVERS).id])); dj.scale.setScalar(1.25); dj.position.set(0, 0.2, -3.9); S.add(dj); ud.dj = dj;
  } else {
    box(20, 9, 1, L('#8A5A34'), 0, 4.5, -4.5);
    box(9, 1.3, 1.2, L('#4A2A16'), -1, 0.65, -3.2); box(9.2, 0.15, 1.4, L('#D9B07A'), -1, 1.35, -3.2);
    for (let r = 0; r < 2; r++) { box(9, 0.12, 0.6, L('#5A3820'), -1, 2.6 + r * 1.1, -3.8); for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.6, 6), L(['#2E7D32', '#8D6E63', '#F2C230', '#C62828', '#5D4037'][(i + r) % 5])); b.position.set(-5 + i * 0.62, 2.95 + r * 1.1, -3.8); S.add(b); } }
    const s = neon('HABANILLA', 11, 2.0, '#FFE6A8', 'Bungee Shade'); s.position.set(0, 6.6, -3.9); S.add(s); ud.sign = s;
    for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), Bm('#FFE6A8')); b.position.set(-8.5 + i, 8.2 - Math.sin(i / 17 * Math.PI) * 0.8, -2); S.add(b); ud.flick.push(b); }
    const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), new THREE.MeshLambertMaterial({ color: '#E8E8F0', flatShading: true })); ball.position.set(1.5, 7, 0); S.add(ball); ud.ball = ball;
    for (let i = 0; i < 6; i++) { const b = beam(1.5, 7, 0, ['#FFE6A8', '#FF8AC8', '#8AD8FF'][i % 3], 9); b.rotation.z = Math.PI; }
  }
  // gente bailando
  ud.crew = [];
  const others = G.npcs.map(n => n.id).filter(id => id !== friend).sort(() => Math.random() - 0.5).slice(0, 7);
  const spots = [[1.4, 1.3], [-1.5, 1.0], [2.6, -0.2], [-2.8, -0.3], [0.6, -0.9], [-0.9, -1.2], [3.8, 1.0], [-3.9, 1.1]];
  const put = (id, x, z, rot) => { const r = id === 'station' ? drunkStation() : rigCharacter(makeChar(SPEC[id])); r.scale.setScalar(1.7); r.position.set(x * 1.15, 0, z + 1.2); r.rotation.y = rot; S.add(r); ud.crew.push(r); return r; };
  put('station', 0, 2.0, 0.15);
  [friend, ...others].filter(id => id && SPEC[id]).forEach((id, i) => { const [x, z] = spots[i % spots.length]; put(id, x, z, -x * 0.12 + (Math.random() - 0.5) * 0.4); });
  finalCam = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.3, 200); finalT = 0;
}
function venueUpdate(dt) {
  finalT += dt; const ud = finalScene.userData;
  const bpm = ud.sub === 'vanilla' ? 96 : 150, beat = (finalT * bpm / 60) % 1, kick = Math.pow(1 - beat, 4);
  const sh = ud.sub === 'vanilla' ? 0 : 0.08 * kick;
  finalCam.position.set(-2.2 + Math.sin(finalT * 0.3) * 0.8 + (Math.random() - 0.5) * sh, 3.0 + (Math.random() - 0.5) * sh, 14);
  finalCam.lookAt(-5.6, 3.3, 0);
  ud.lights.forEach((p, i) => { p.position.set(Math.sin(finalT * 1.3 + i * 2) * 5, 3 + Math.sin(finalT * 2 + i) * 1.5, 2 + Math.cos(finalT + i) * 2); p.intensity = 18 + kick * 30; });
  ud.beams.forEach((b, i) => { if (b.userData.fixed) { b.material.opacity = 0.45 + 0.3 * kick; return; } b.rotation.z = Math.sin(finalT * 1.6 + i * 0.7) * 0.9 + (ud.sub === 'vanilla' ? Math.PI : 0); b.rotation.x = Math.cos(finalT * 1.1 + i) * 0.5 - (ud.sub === 'rave' ? 0.3 : 0); b.material.opacity = 0.35 + 0.5 * kick; });
  ud.flick.forEach((w, i) => { if (Math.random() < 0.04) w.visible = !w.visible || Math.random() < 0.7; });
  if (ud.sign) ud.sign.material.opacity = Math.random() < 0.03 ? 0.4 : 1;
  if (ud.tri) ud.tri.children.forEach((e, i) => e.material.color.setHSL((finalT * 0.3 + i / 3) % 1, 0.9, 0.7));
  if (ud.ball) ud.ball.rotation.y += dt;
  const crew = ud.dj ? [...ud.crew, ud.dj] : ud.crew;
  crew.forEach((c, i) => { drunkAnim(c, finalT); const p = c.userData.parts, ph = finalT * Math.PI * 2 * bpm / 120 + i * 1.3 + (c.userData.drunk ? Math.sin(finalT * 1.3) * 0.8 : 0);
    c.position.y = (c === ud.dj ? 0.2 : 0) + Math.abs(Math.sin(ph)) * 0.25;
    if (p) { p.arms[0].rotation.x = -2.6 + Math.sin(ph) * 0.4; p.arms[1].rotation.x = i % 2 ? -2.6 + Math.cos(ph) * 0.4 : Math.sin(ph) * 0.5; p.legs[0].rotation.x = Math.sin(ph) * 0.3; p.legs[1].rotation.x = -Math.sin(ph) * 0.3; }
  });
}

// ---------- barbacoa en el pantano ----------
function buildBbq(friend) {
  finalScene = new THREE.Scene(); const S = finalScene; S.userData.kind = 'bbq';
  S.background = new THREE.Color('#F6B98A'); S.fog = new THREE.Fog('#F6B98A', 30, 110);
  S.add(new THREE.HemisphereLight('#FFE3C4', '#5C6B3A', 1.4));
  const sun = new THREE.DirectionalLight('#FFD2A0', 1.6); sun.position.set(-20, 18, -30); S.add(sun);
  const L = c => new THREE.MeshLambertMaterial({ color: c }), Bm = c => new THREE.MeshBasicMaterial({ color: c });
  const add = (g, mt, x, y, z) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); S.add(o); return o; };
  add(new THREE.BoxGeometry(80, 0.4, 30), L('#8DAA5C'), 0, -0.2, 8);
  const water = add(new THREE.PlaneGeometry(200, 80), Bm('#4F8FB8'), 0, 0.02, -36); water.rotation.x = -Math.PI / 2; S.userData.water = water;
  add(new THREE.BoxGeometry(80, 0.3, 2.5), L('#D9C08A'), 0, 0.02, -6.5);
  add(new THREE.CircleGeometry(4, 24), Bm('#FFE9B0'), 18, 7, -70).lookAt(0, 7, 0);
  for (const [x, h, c] of [[-40, 14, '#7A8A6A'], [-18, 10, '#8C9A78'], [6, 16, '#768866'], [30, 12, '#8C9A78'], [50, 15, '#7A8A6A']]) { const cn = add(new THREE.ConeGeometry(18, h, 5), L(c), x, h / 2 - 0.5, -72); cn.rotation.y = x; }
  const tree = (x, z, s = 1) => { add(new THREE.CylinderGeometry(0.18 * s, 0.25 * s, 1.6 * s, 6), L('#6E4A2E'), x, 0.8 * s, z); add(new THREE.ConeGeometry(1.2 * s, 3 * s, 7), L('#2F6B3A'), x, 2.9 * s, z); };
  for (const [x, z, s] of [[-9, 2, 1.3], [-12, -2, 1.1], [9, 1, 1.4], [12, 5, 1.2], [-6, 8, 1], [14, -3, 1.1], [-15, 6, 1.3]]) tree(x, z, s);
  // barbacoa
  const g = new THREE.Group(); g.position.set(0, 0, 1); S.add(g);
  const gb = (w, h, d, mt, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mt); o.position.set(x, y, z); g.add(o); return o; };
  for (const [x, z] of [[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]]) gb(0.08, 0.9, 0.08, L('#2B2B2B'), x, 0.45, z);
  gb(1.7, 0.25, 0.9, L('#2B2B2B'), 0, 1.0, 0);
  const coals = []; for (let i = 0; i < 10; i++) coals.push(gb(0.22, 0.08, 0.22, Bm('#FF5A1F'), -0.6 + (i % 5) * 0.3, 1.14, -0.18 + Math.floor(i / 5) * 0.36));
  for (let i = 0; i < 7; i++) gb(0.03, 0.02, 0.9, L('#9A9A9A'), -0.72 + i * 0.24, 1.2, 0);
  for (let i = 0; i < 4; i++) { const ch = makeItem('chistorra'); ch.scale.setScalar(0.55); ch.position.set(-0.5 + i * 0.32, 1.28, -0.05); ch.rotation.set(-Math.PI / 2, 0, Math.PI / 2); g.add(ch); }
  const pl = makeItem('pollo'); pl.scale.setScalar(0.6); pl.position.set(0.55, 1.32, 0.2); g.add(pl);
  gb(0.9, 0.55, 0.55, L('#1E6FD9'), 2.4, 0.28, 0.9); gb(0.92, 0.12, 0.57, L('#FFFFFF'), 2.4, 0.6, 0.9);
  for (let i = 0; i < 3; i++) { const cv = makeItem('cerveza'); cv.scale.setScalar(0.5); cv.position.set(2.15 + i * 0.25, 0.85, 0.9); g.add(cv); }
  S.userData.coals = coals;
  S.userData.smoke = []; for (let i = 0; i < 14; i++) { const s = add(new THREE.SphereGeometry(0.25, 6, 4), new THREE.MeshBasicMaterial({ color: '#EDE7E0', transparent: true, opacity: 0.5 }), 0, 1.4 + i * 0.3, 1); s.userData.o = i / 14; S.userData.smoke.push(s); }
  // personajes
  const st = drunkStation(); st.scale.setScalar(1.3); st.position.set(-0.3, 0, -0.1); st.rotation.y = 0.25; S.add(st);
  const crew = [st];
  if (friend && SPEC[friend]) { const f = rigCharacter(makeChar(SPEC[friend])); f.scale.setScalar(1.3); f.position.set(1.6, 0, -0.4); f.rotation.y = -0.35; S.add(f); crew.push(f); }
  S.userData.crew = crew;
  finalCam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.3, 400); finalT = 0;
}
function bbqUpdate(dt) {
  finalT += dt; const ud = finalScene.userData;
  const a = 0.35 + Math.sin(finalT * 0.25) * 0.25;
  finalCam.position.set(Math.sin(a) * 6.5 - 2.5, 2.8, 1 + Math.cos(a) * 6.5 + 1.5); finalCam.lookAt(-2.6, 1.3, 0);
  ud.coals.forEach((c, i) => c.material.color.setHSL(0.04 + 0.03 * Math.sin(finalT * 6 + i), 1, 0.5 + 0.1 * Math.sin(finalT * 9 + i * 2)));
  ud.smoke.forEach(s => { const k = (finalT * 0.25 + s.userData.o) % 1; s.position.set(Math.sin(k * 6 + s.userData.o * 9) * 0.3 + k * 0.8, 1.4 + k * 4.5, 1 + k * 0.3); s.scale.setScalar(0.6 + k * 2.2); s.material.opacity = 0.55 * (1 - k); });
  ud.crew.forEach((c, i) => { drunkAnim(c, finalT); const p = c.userData.parts; if (p) { p.arms[0].rotation.x = -1.1 + Math.sin(finalT * 4 + i) * 0.35; p.arms[1].rotation.x = Math.sin(finalT * 2 + i) * 0.2; } c.position.y = Math.abs(Math.sin(finalT * 2 + i)) * 0.05; });
}

// ---------- menus ----------
document.querySelectorAll('.times button').forEach(b => b.onclick = () => {
  diffKey = b.dataset.d; music.sfx('tap');
  document.querySelectorAll('.times button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
});
document.querySelectorAll('.modes button').forEach(b => b.onclick = () => {
  modeKey = b.dataset.m; music.sfx('tap');
  document.querySelectorAll('.modes button').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
});
$('start').onclick = () => {
  music.sfx('tap');
  $('diffscr').classList.add('hidden');
  finalScene = null; finalCam = null;
  newGame(); G.started = true; clock.getDelta();
  $('hud').classList.remove('hidden'); $('hint').classList.remove('hidden'); setTimeout(() => $('hint').classList.add('hidden'), 7000);
};
function showTutorial() {
  if (G && G.ev) endEvent(); $('evinfo').classList.add('hidden');
  $('end').classList.add('hidden'); $('paused').classList.add('hidden'); $('hud').classList.add('hidden'); $('dlg').classList.add('hidden');
  if (G) { G.over = true; G.started = false; }
  $('tuto').classList.remove('hidden');
}
$('restart').onclick = () => { music.sfx('tap'); finalScene = null; finalCam = null; showTutorial(); };
$('play').onclick = () => {
  music.start();
  try { document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch (e) {}
  $('title').classList.add('hidden'); $('intro').classList.remove('hidden');
  $('introgo').onclick = () => nextIntro();
};
function nextIntro() { if ($('intro').classList.contains('hidden')) return; $('intro').classList.add('hidden'); $('tuto').classList.remove('hidden'); }
$('go1').onclick = () => { $('tuto').classList.add('hidden'); $('tuto2').classList.remove('hidden'); music.sfx('tap'); };
$('go').onclick = () => { $('tuto2').classList.add('hidden'); $('diffscr').classList.remove('hidden'); music.sfx('tap'); };
$('again').onclick = () => { $('end').classList.remove('party'); finalScene = null; finalCam = null; music.setStyle('house'); showTutorial(); };

// boot
resize();
icons = renderIcons(renderer);
// preview frame of the barrio behind the title
camera.position.set(31, 0, -5).addScaledVector(CAM_DIR, 80); camera.lookAt(31, 0, -5);
sun.target.position.set(31, 0, -5); sun.position.set(61, 50, 20);
renderer.compile(scene, camera);
$('play').disabled = false; document.querySelectorAll('img[data-icon]').forEach(im => { im.src = icons[im.dataset.icon]; }); $('play').textContent = 'Jugar'; $('loading').textContent = 'Gira el móvil en horizontal. Con auriculares mejor.';
window.__game = { get G() { return G; }, talk, endGame, startDrunk, startEvent, startTrabajo };
frame();
