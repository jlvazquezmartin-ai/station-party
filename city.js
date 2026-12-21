import * as THREE from 'three';
import { mergeUnder, VC_MAT } from './merge.js';
import { makeChar } from './chars.js';


const _m = new Map();
const lm = c => { if (!_m.has(c)) _m.set(c, new THREE.MeshLambertMaterial({ color: c })); return _m.get(c); };
function B(g, w, h, d, c, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lm(c)); m.position.set(x, y, z); g.add(m); return m; }
function wheel(g, x, z, r = 0.38, w = 0.3) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 12), lm('#16181C')); m.rotation.x = Math.PI / 2; m.position.set(x, r, z); g.add(m); const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, w + 0.02, 8), lm('#B9BEC6')); h.rotation.x = Math.PI / 2; h.position.set(x, r, z); g.add(h); }
// All vehicles are built along +x (front at +x).
export function makeVehicle(type, opt = {}) {
  const g = new THREE.Group();
  if (type === 'camper') {
    const lo = opt.lower || '#F28C28', up = opt.upper || '#FFFFFF';
    B(g, 5.2, 1.2, 2.2, lo, 0, 0.95, 0);
    B(g, 4.0, 1.2, 2.2, up, -0.6, 2.15, 0);
    B(g, 1.2, 0.9, 2.1, up, 1.9, 1.95, 0);
    B(g, 0.08, 0.75, 1.9, '#2B3442', 2.52, 2.0, 0);
    for (const sz of [-1, 1]) { B(g, 1.4, 0.6, 0.06, '#2B3442', -0.9, 2.2, sz * 1.11); B(g, 0.7, 0.55, 0.06, '#2B3442', 1.7, 2.0, sz * 1.11); }
    B(g, 1.1, 1.6, 0.06, opt.door ? '#2B3442' : up, 0.3, 1.5, 1.11);
    B(g, 3.6, 0.12, 2.0, up, -0.6, 2.82, 0);
    B(g, 5.25, 0.12, 2.25, opt.stripe || up, 0, 1.55, 0);
    B(g, 0.15, 0.25, 0.5, '#FFF3C4', 2.62, 1.0, 0.65); B(g, 0.15, 0.25, 0.5, '#FFF3C4', 2.62, 1.0, -0.65);
    for (const [x, z] of [[-1.7, 1.0], [1.6, 1.0], [-1.7, -1.0], [1.6, -1.0]]) wheel(g, x, z, 0.42);
  } else if (type === 'taxi') {
    B(g, 4.2, 0.8, 1.85, '#F4F4F2', 0, 0.75, 0);
    B(g, 2.3, 0.7, 1.65, '#F4F4F2', -0.2, 1.48, 0);
    B(g, 2.2, 0.55, 1.67, '#2B3442', -0.2, 1.5, 0);
    for (const sz of [-1, 1]) { const st = B(g, 2.6, 0.18, 0.04, '#F2C230', 0.1, 0.82, sz * 0.94); st.rotation.z = 0.12; }
    B(g, 0.7, 0.22, 0.4, '#F2C230', -0.2, 1.95, 0);
    B(g, 0.12, 0.2, 0.5, '#5BE08A', -0.2, 2.15, 0);
    for (const [x, z] of [[-1.35, 0.9], [1.35, 0.9], [-1.35, -0.9], [1.35, -0.9]]) wheel(g, x, z);
  } else if (type === 'suv') {
    B(g, 4.4, 1.1, 2.0, opt.color || '#3E5A3A', 0, 1.05, 0);
    B(g, 3.0, 0.9, 1.9, opt.color || '#3E5A3A', -0.5, 2.0, 0);
    B(g, 2.9, 0.65, 1.92, '#2B3442', -0.5, 2.05, 0);
    B(g, 3.0, 0.1, 1.7, '#1E1E1E', -0.5, 2.55, 0);
    for (let i = 0; i < 4; i++) B(g, 0.08, 0.15, 1.7, '#1E1E1E', -1.7 + i * 0.8, 2.65, 0);
    B(g, 0.25, 0.2, 2.1, '#1E1E1E', 2.25, 0.7, 0);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 12), lm('#16181C')); sp.rotation.z = Math.PI / 2; sp.position.set(-2.35, 1.3, 0); g.add(sp);
    for (const [x, z] of [[-1.4, 1.0], [1.4, 1.0], [-1.4, -1.0], [1.4, -1.0]]) wheel(g, x, z, 0.5, 0.4);
  } else if (type === 'moto') {
    wheel(g, -0.75, 0, 0.34, 0.14); wheel(g, 0.75, 0, 0.34, 0.14);
    B(g, 1.1, 0.35, 0.3, opt.color || '#C0272D', 0, 0.62, 0);
    B(g, 0.6, 0.12, 0.32, '#1A1A1A', -0.25, 0.85, 0);
    B(g, 0.5, 0.3, 0.32, opt.color || '#C0272D', 0.35, 0.85, 0);
    const fk = B(g, 0.08, 0.7, 0.08, '#9AA0A6', 0.68, 0.7, 0); fk.rotation.z = 0.35;
    B(g, 0.08, 0.08, 0.7, '#1A1A1A', 0.58, 1.08, 0);
    B(g, 0.3, 0.12, 0.12, '#9AA0A6', -0.45, 0.4, 0.18);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
export function makeSign(text, w, h, bg = '#1B1A2E', fg = '#FFD23F') {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = fg; x.font = `900 ${Math.round(c.height * 0.62)}px Rubik, Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, c.width / 2, c.height / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
}

// Builds the Macarena map. Returns { colliders, occluders, update(night) }.
export function buildCity(scene) {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pick = a => a[Math.floor(rnd() * a.length)];
  const colliders = []; // {x0,x1,z0,z1}
  const occluders = []; // {mesh, x0,x1,z0,z1,h}
  const statics = new THREE.Group();
  let target = statics;
  const mats = new Map();
  const mat = c => { if (!mats.has(c)) mats.set(c, new THREE.MeshLambertMaterial({ color: c })); return mats.get(c); };
  const add = (m, tag) => { if (tag) m.userData.tag = tag; target.add(m); return m; };
  const box = (w, h, d, c, x, y, z, tag) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); return add(m, tag); };
  const cyl = (rt, rb, h, c, x, y, z, seg = 8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c)); m.position.set(x, y, z); return add(m); };
  const ico = (r, c, x, y, z, det = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, det), mat(c)); m.position.set(x, y, z); return add(m); };
  const col = (x0, x1, z0, z1) => colliders.push({ x0, x1, z0, z1 });
  const occStart = () => { const g = new THREE.Group(); scene.add(g); target = g; return g; };
  const occEnd = (g, x0, x1, z0, z1, h) => { target = statics; occluders.push({ group: g, x0, x1, z0, z1, h }); col(x0, x1, z0, z1); };

  const WALLS = ['#F6F1E7', '#F6F1E7', '#EDB84A', '#F1DDB3', '#E9A68E', '#F6F1E7', '#E3934A', '#F3E6C4', '#D9C8E8'];
  const TRIMS = ['#D9993F', '#B5462F', '#F6F1E7'];

  function win(w, h, d, x, y, z) {
    const lit = rnd() < 0.5;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(lit ? '#FFC56B' : '#2E3B4E'));
    m.position.set(x, y, z); return add(m, lit ? 'lit' : null);
  }

  function house(x0, x1, z0, z1, floors, opts = {}) {
    const g = occStart();
    const w = x1 - x0, d = z1 - z0, fh = 3.1, h = floors * fh + 0.6;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const wall = opts.wall || pick(WALLS), trim = opts.trim || pick(TRIMS);
    box(w, h, d, wall, cx, h / 2, cz);
    box(w + 0.3, 0.35, d + 0.3, trim, cx, h + 0.1, cz);
    box(w + 0.1, 0.8, d + 0.1, trim === '#F6F1E7' ? '#D9993F' : trim, cx, 0.4, cz);
    if (opts.tile || rnd() < 0.35) {
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, Math.min(w, d) * 0.72, 2.2, 4), mat('#B9583A'));
      roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.min(w, d), 1, d / Math.min(w, d)); roof.position.set(cx, h + 1.25, cz); add(roof);
    } else {
      box(w - 0.6, 0.12, d - 0.6, '#CFC6B6', cx, h + 0.32, cz);
      if (rnd() < 0.5) box(1.2, 1.4, 1.2, wall, cx + (rnd() - 0.5) * (w - 2), h + 0.9, cz + (rnd() - 0.5) * (d - 2));
    }
    const shutter = pick(['#3E6B4E', '#3E6B4E', '#7A4A2A', '#2F5D7C']);
    const faces = [{ len: w, along: 'x', fixed: z1 + 0.06, start: x0 }, { len: d, along: 'z', fixed: x1 + 0.06, start: z0 }];
    for (const f of faces) {
      const n = Math.max(1, Math.floor(f.len / 3.2)), step = f.len / n;
      for (let fl = 0; fl < floors; fl++) for (let i = 0; i < n; i++) {
        const a = f.start + step * (i + 0.5), ground = fl === 0;
        const ww = ground ? 1.3 : 1.05, wh = ground ? 2.2 : 1.6, yy = ground ? 1.4 : fl * fh + 1.8;
        const P = (along, out) => f.along === 'x' ? [a + along, yy, f.fixed + out] : [f.fixed + out, yy, a + along];
        const Sz = (sa, so) => f.along === 'x' ? [sa, wh, so] : [so, wh, sa];
        const isDoor = ground && i === Math.floor(n / 2);
        if (isDoor) { const m = box(...Sz(ww, 0.1), '#5A3A26', ...P(0, 0)); }
        else win(...Sz(ww, 0.1), ...P(0, 0));
        box(...Sz(ww + 0.3, 0.06).map((v, k) => k === 1 ? wh + 0.3 : v), trim, ...P(0, -0.03));
        if (!ground) {
          for (const s of [-1, 1]) box(...Sz(0.45, 0.06), shutter, ...P(s * (ww / 2 + 0.28), 0.02));
          if ((fl + i) % 2 === 0 || opts.balconies) {
            const bp = P(0, 0.45); bp[1] = yy - wh / 2 - 0.05;
            box(...(f.along === 'x' ? [ww + 0.8, 0.12, 0.9] : [0.9, 0.12, ww + 0.8]), trim, ...bp);
            const rp = P(0, 0.88); rp[1] = yy - wh / 2 + 0.45;
            box(...(f.along === 'x' ? [ww + 0.8, 0.8, 0.05] : [0.05, 0.8, ww + 0.8]), '#2A2D33', ...rp);
            if (rnd() < 0.35) { const pp = P(-0.3, 0.7); pp[1] = yy - wh / 2 + 0.2; ico(0.28, pick(['#E2364A', '#E85C9A', '#F26B3A']), ...pp, 0); }
          }
        }
      }
    }
    occEnd(g, x0, x1, z0, z1, h);
  }

  function orangeTree(x, z, s = 1) {
    cyl(0.15 * s, 0.2 * s, 2.0 * s, '#6B4A32', x, 1.0 * s, z, 6);
    ico(1.35 * s, '#3D7A3A', x, 2.7 * s, z);
    for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, e = (rnd() - 0.3) * 1.2; ico(0.16 * s, '#FF8A1F', x + Math.cos(a) * 1.25 * s, 2.7 * s + e * s, z + Math.sin(a) * 1.25 * s, 0); }
    box(1.2 * s, 0.15, 1.2 * s, '#B07A4A', x, 0.08, z);
    col(x - 0.35, x + 0.35, z - 0.35, z + 0.35);
  }
  function planeTree(x, z, s = 1) {
    cyl(0.25 * s, 0.35 * s, 3.6 * s, '#8C7B62', x, 1.8 * s, z, 6);
    for (let i = 0; i < 3; i++) ico((1.7 - i * 0.3) * s, i % 2 ? '#4E8A3E' : '#5A9A45', x + (rnd() - 0.5) * 1.2, (4.2 + i) * s, z + (rnd() - 0.5) * 1.2);
    col(x - 0.4, x + 0.4, z - 0.4, z + 0.4);
  }
  function palm(x, z) {
    cyl(0.22, 0.3, 7, '#8B6B48', x, 3.5, z, 6);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 0.6), mat('#3E8E46'));
      leaf.position.set(x + Math.cos(a) * 1.4, 6.8, z + Math.sin(a) * 1.4); leaf.rotation.set(0, -a, -0.45); add(leaf);
    }
    col(x - 0.35, x + 0.35, z - 0.35, z + 0.35);
  }
  function lamp(x, z) {
    cyl(0.08, 0.12, 4, '#1E2126', x, 2, z, 6);
    box(0.45, 0.6, 0.45, '#FFD27A', x, 4.2, z, 'lamp');
    box(0.6, 0.12, 0.6, '#1E2126', x, 4.55, z);
  }
  function car(x, z, rotY, color) {
    const g = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.9, 1.8), mat(color)); b1.position.y = 0.75; g.add(b1);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.75, 1.6), mat('#2B3442')); b2.position.set(-0.2, 1.5, 0); g.add(b2);
    for (const [wx, wz] of [[-1.3, 0.85], [1.3, 0.85], [-1.3, -0.85], [1.3, -0.85]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 10), mat('#16181C')); w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); g.add(w); }
    g.position.set(x, 0, z); g.rotation.y = rotY; add(g);
    const along = Math.abs(Math.cos(rotY)) > 0.5;
    if (along) col(x - 2, x + 2, z - 0.95, z + 0.95); else col(x - 0.95, x + 0.95, z - 2, z + 2);
  }
  function terrace(x, z, umb) {
    cyl(0.45, 0.45, 0.06, '#EDEDED', x, 0.95, z, 10); cyl(0.05, 0.05, 0.95, '#555', x, 0.48, z, 6);
    for (const [dx, dz] of [[0.8, 0], [-0.8, 0], [0, 0.8]]) box(0.42, 0.45, 0.42, '#C7472E', x + dx, 0.25, z + dz);
    if (umb) { cyl(0.04, 0.04, 2.4, '#ddd', x, 1.6, z, 6); const u = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.6, 8), mat(umb)); u.position.set(x, 2.8, z); add(u); }
    col(x - 1.0, x + 1.0, z - 0.6, z + 1.0);
  }

  // ---------- ground ----------
  box(96, 6, 100, '#8A6248', 1, -3.02, -4);
  box(96.2, 1.2, 100.2, '#6E9A4E', 1, -0.6, -4);
  box(89, 0.02, 100, '#E2D8C6', 4.5, 0.0, -4);
  for (const [x0, x1, z0, z1] of [[-40, 49, -28, -22], [2.5, 11.5, -28, 46], [-40, 49, 6, 13], [-40, -33, -54, 46], [-40, 49, 40, 45]]) box(x1 - x0, 0.06, z1 - z0, '#5D6270', (x0 + x1) / 2, 0.03, (z0 + z1) / 2);
  for (let x = -38; x < 48; x += 5) { box(2, 0.02, 0.2, '#E9E4D6', x, 0.07, -25); box(2, 0.02, 0.2, '#E9E4D6', x, 0.07, 9.5); }
  const water = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.3, 100.1), new THREE.MeshLambertMaterial({ color: '#3C8FC0' })); water.position.set(-44.2, -0.3, -4); scene.add(water);
  box(1.2, 1.0, 100.1, '#C9B58E', -41.0, 0.2, -4);
  col(-60, -40.4, -60, 60); col(49, 60, -60, 60); col(-60, 60, -60, -54); col(-60, 60, 46, 60);
  for (let z = -50; z < 44; z += 9) palm(-36.5 + (z % 2), z);
  box(3.2, 0.5, 1.2, '#F2F2F2', -44, 0.1, 18); box(1.2, 0.7, 0.9, '#2E86C1', -44.5, 0.6, 18);

  // ---------- muralla y arco ----------
  const brick = '#B9744C';
  const wallSeg = (x0, x1) => { box(x1 - x0, 8, 2.4, brick, (x0 + x1) / 2, 4, -20); for (let x = x0 + 0.6; x < x1; x += 1.6) box(0.8, 1.0, 2.4, brick, x, 8.5, -20); col(x0, x1, -21.2, -18.8); };
  wallSeg(-30, -6.2); wallSeg(0.2, 3);
  for (const tx of [-30, -18]) { box(4, 10, 4, '#AE6A44', tx, 5, -20); col(tx - 2, tx + 2, -22, -18); }
  const ac = '#F0C14B';
  box(2.0, 9, 3.2, ac, -5.2, 4.5, -20); box(2.0, 9, 3.2, ac, -0.8, 4.5, -20); col(-6.2, -4.2, -21.6, -18.4); col(-1.8, 0.2, -21.6, -18.4);
  box(6.4, 3.4, 3.2, ac, -3, 10.2, -20); box(6.8, 0.4, 3.6, '#F7EFE0', -3, 12.0, -20); box(3.4, 2.4, 3.0, ac, -3, 13.4, -20); box(3.8, 0.3, 3.4, '#F7EFE0', -3, 14.7, -20);
  { const cup = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.2, 6), mat('#F7EFE0')); cup.position.set(-3, 16, -20); add(cup); }
  box(2.6, 1.3, 0.2, '#2F6FA8', -3, 11.4, -18.35);

  // ---------- basílica ----------
  { const g = occStart();
    const bw = '#F6F1E7', bo = '#C94F35';
    box(9, 7, 16, bw, -14, 3.5, -9); box(9.6, 0.6, 16.6, bo, -14, 7.2, -9);
    box(10, 9, 1.2, bw, -14, 4.5, -0.6); box(10.4, 0.8, 1.4, '#E8B54A', -14, 9.2, -0.6);
    box(3.4, 5.4, 0.3, bo, -14, 2.7, 0.1); box(2.4, 4.4, 0.3, '#4A2E20', -14, 2.2, 0.2);
    for (const sx of [-1, 1]) box(0.8, 8, 0.6, '#E8B54A', -14 + sx * 3.5, 4, 0.1);
    box(3.6, 14, 3.6, bw, -8.6, 7, -14); box(4.0, 0.6, 4.0, bo, -8.6, 10.5, -14); box(4.0, 0.5, 4.0, bo, -8.6, 14.2, -14);
    const tc = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4, 4), mat('#2F6FA8')); tc.rotation.y = Math.PI / 4; tc.position.set(-8.6, 16.4, -14); add(tc);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#E8B54A')); dome.position.set(-14, 7.4, -12); add(dome);
    occEnd(g, -19, -9, -17, 0.2, 9); col(-10.4, -6.8, -15.8, -12.2);
  }
  // ---------- parlamento ----------
  { const pc = '#EFE2C4', ps = '#D4B98A';
    box(52, 8, 12, pc, -6, 4, -44); box(52.6, 0.6, 12.6, '#C9A36A', -6, 8.2, -44);
    for (const tx of [-32, 20]) { box(6, 11, 12, pc, tx, 5.5, -44); }
    box(10, 12, 6, ps, -6, 6, -37.5); box(10.6, 0.8, 6.4, '#C9A36A', -6, 12.4, -37.5);
    for (let x = -30; x < 20; x += 3.5) if (Math.abs(x + 6) > 6) win(1.1, 1.6, 0.1, x, 5, -37.95);
    col(-35, 23, -50, -38); col(-11, -1, -40.5, -34.5);
    box(56, 0.12, 8, '#7FB069', -6, 0.07, -32.5);
    for (let x = -30; x < 22; x += 6) orangeTree(x, -30.5, 0.9);
  }
  // ---------- calle feria ----------
  let z = -18;
  while (z < 38) { const d = 4 + Math.floor(rnd() * 3); if (!(z < 13.5 && z + d > 5.5)) house(-1.5, 2, z, Math.min(z + d, 40), 1 + Math.floor(rnd() * 2)); z += d; }
  z = -18;
  while (z < 38) { const d = 4 + Math.floor(rnd() * 3); if (!(z < 13.5 && z + d > 5.5) && !(z + d > 13 && z < 27)) house(12, 15.5, z, Math.min(z + d, 40), 1 + Math.floor(rnd() * 2)); z += d; }
  { const g = occStart();
    box(9, 5, 12, '#E9DFC9', 16.5, 2.5, 20.5);
    const mr = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 12.4, 12, 1, false, 0, Math.PI), mat('#5C7A6E'));
    mr.rotation.set(Math.PI / 2, 0, Math.PI / 2); mr.scale.set(1, 1, 0.45); mr.position.set(16.5, 5, 20.5); add(mr);
    for (let zz = 16; zz <= 25; zz += 3) win(0.1, 2.4, 1.8, 11.95, 2.0, zz);
    box(0.2, 0.9, 6, '#B5462F', 11.9, 4.4, 20.5);
    occEnd(g, 12, 21, 14.5, 26.5, 7);
  }
  for (const zz of [15, 26]) { box(2, 1, 1.2, '#8A5A3A', 10.4, 0.5, zz); box(2.4, 0.1, 1.8, '#E2364A', 10.4, 2.2, zz); col(9.4, 11.4, zz - 0.6, zz + 0.6); }

  // ---------- alameda ----------
  box(20, 0.08, 26, '#E2C487', -18, 0.05, 26);
  for (const cx of [-21, -15]) {
    cyl(0.75, 0.85, 10, '#D8D2C4', cx, 5.6, 15.5, 10); box(2.4, 1.2, 2.4, '#CFC8B8', cx, 0.6, 15.5); box(2.0, 0.6, 2.0, '#CFC8B8', cx, 10.8, 15.5);
    const st = makeChar({ hair: 'short', hairColor: '#6E7563', beard: 'full', beardColor: '#6E7563', shirt: '#7D8572', pants: '#7D8572' });
    st.traverse(o => { if (o.isMesh) o.material = mat('#7F8A74'); });
    st.scale.setScalar(1.6); st.position.set(cx, 11.1, 15.5); st.rotation.y = Math.PI / 4; add(st);
    col(cx - 1.2, cx + 1.2, 14.3, 16.7);
  }
  for (const cx of [-21, -15]) { cyl(0.6, 0.7, 10, '#E6E0D2', cx, 5.6, 38, 10); box(1.8, 1, 1.8, '#CFC8B8', cx, 0.5, 38); box(1.6, 0.9, 1.0, '#C8A23C', cx, 11.0, 38); col(cx - 0.9, cx + 0.9, 37.1, 38.9); }
  for (let zz = 17; zz < 37; zz += 5) { planeTree(-25.5, zz, 0.9); planeTree(-10.5, zz, 0.9); }
  const umbs = ['#E2364A', '#F2B134', '#2E86C1', '#F6F1E7', '#16A085'];
  for (let i = 0; i < 5; i++) terrace(-13 + (i % 2) * 1.5, 18 + i * 3.6, umbs[i]);
  for (let i = 0; i < 4; i++) terrace(-23 + (i % 2) * 1.2, 20 + i * 4, umbs[(i + 2) % 5]);
  box(3, 3, 3, '#2F6B5A', -18, 1.5, 32.5); { const kr = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.4, 4), mat('#F2B134')); kr.rotation.y = Math.PI / 4; kr.position.set(-18, 3.7, 32.5); add(kr); } col(-19.5, -16.5, 31, 34);
  z = 13.5; while (z < 40) { const d = 5 + Math.floor(rnd() * 3); house(-32, -28, z, Math.min(z + d, 40), 2); z += d; }
  z = 13.5; while (z < 40) { const d = 4 + Math.floor(rnd() * 3); house(-6.5, -2.5, z, Math.min(z + d, 40), 1 + Math.floor(rnd() * 2), { balconies: true }); z += d; }
  house(-6.5, -2.5, -2, 5, 1);
  box(10, 0.06, 14, '#EBDDBF', -3.5, 0.04, -10); orangeTree(-7.5, -3, 0.9); orangeTree(-1.5, -16, 0.9);
  house(-30, -20, -16, -6, 2); house(-30, -20, -5, 5, 2, { wall: '#9FD3C7', trim: '#F6F1E7' }); house(-19, -16, 2, 5, 1);
  z = -18; while (z < 38) { const d = 5 + Math.floor(rnd() * 3); if (!(z < 13.5 && z + d > 5.5) && !(z + d > 13 && z < 27)) house(18, 23, z, Math.min(z + d, 40), 1 + Math.floor(rnd() * 2)); z += d; }

  // ---------- edificio de Station ----------
  { const g = occStart();
    const sx0 = 26, sx1 = 36, sz0 = -18, sz1 = -8, fh = 3.0;
    box(sx1 - sx0, 9 * fh + 0.6, sz1 - sz0, '#E7DCCB', 31, (9 * fh + 0.6) / 2, -13);
    for (let f = 0; f < 9; f++) {
      const y = f * fh + 1.7;
      box(10.2, 0.25, 10.2, '#C7B9A3', 31, f * fh + 0.1, -13);
      for (let i = 0; i < 3; i++) {
        const a = sx0 + 1.7 + i * 3.3;
        if (f === 8) { box(2.2, 1.7, 0.1, '#FF3FA4', a, y, sz1 + 0.06, 'party'); box(0.1, 1.7, 2.2, '#3FE0FF', sx1 + 0.06, y, sz0 + 1.7 + i * 3.3, 'party'); }
        else { win(2.2, 1.7, 0.1, a, y, sz1 + 0.06); win(0.1, 1.7, 2.2, sx1 + 0.06, y, sz0 + 1.7 + i * 3.3); }
        if (f > 0) { box(2.8, 0.15, 1.1, '#C7B9A3', a, y - 0.95, sz1 + 0.55); box(2.8, 0.7, 0.06, '#9AA3AD', a, y - 0.5, sz1 + 1.08); }
      }
    }
    box(10.4, 0.6, 10.4, '#B9AA92', 31, 9 * fh + 0.6, -13);
    box(2.4, 3, 0.2, '#3A2C22', 31, 1.5, -7.9);
    occEnd(g, sx0, sx1, sz0, sz1, 28);
  }
  // portal marker (home)
  const homeRing = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.1, 6, 32), new THREE.MeshBasicMaterial({ color: '#FFD23F' }));
  homeRing.rotation.x = Math.PI / 2; homeRing.position.set(31, 0.12, -6.2); scene.add(homeRing);

  // plaza de los naranjos
  box(12, 0.1, 12, '#EFE6D3', 30, 0.06, 20);
  cyl(2.2, 2.4, 0.8, '#E0D6C2', 30, 0.4, 20, 12); cyl(0.3, 0.4, 1.8, '#E0D6C2', 30, 1.3, 20, 8);
  { const fw = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.1, 12), new THREE.MeshLambertMaterial({ color: '#5BB6DD' })); fw.position.set(30, 0.82, 20); scene.add(fw); }
  col(27.8, 32.2, 17.8, 22.2);
  for (const [dx, dz] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) orangeTree(30 + dx, 20 + dz);
  house(37, 47, 22, 26, 1); house(25, 36, 29, 34, 2); house(38, 47, 28, 38, 2, { tile: true });
  house(39, 47, -20, -12, 2); house(39, 47, -10, -2, 2); house(39, 47, 0, 5, 1);
  box(10, 0.06, 9, '#EBDDBF', 30, 0.04, 0); orangeTree(26, 3, 0.8);

  for (let zz = -14; zz < 38; zz += 7) if (zz < 4 || zz > 28) orangeTree(16.75, zz, 0.7);
  for (let x = -28; x < 45; x += 8) { if (x + 3 < 1 || x + 3 > 13) orangeTree(x + 3, 5.2, 0.7); }
  for (let zz = -16; zz < 40; zz += 8) { lamp(2.7, zz); lamp(11.3, zz + 4); }
  for (let x = -30; x < 45; x += 10) { lamp(x, -21.4); if (x + 4 < 1 || x + 4 > 13) lamp(x + 4, 13.3); }
  for (let zz = 16; zz < 40; zz += 6) { lamp(-9, zz); lamp(-27, zz); }
  car(-20, -26.5, 0, '#E9E9E9'); car(12, -23.5, Math.PI, '#C0392B'); car(30, -26.5, 0, '#2E86C1');
  car(-30, 9.5, 0, '#1E1E1E'); car(-36.5, 25, Math.PI / 2, '#E67E22');


  // ---------- vehicles & shops ----------
  const signs = [];
  const placeV = (type, x, z, rotY, opt, len, wid) => {
    const v = makeVehicle(type, opt); v.position.set(x, 0, z); v.rotation.y = rotY; scene.add(v);
    const along = Math.abs(Math.cos(rotY)) > 0.5;
    if (along) col(x - len / 2, x + len / 2, z - wid / 2, z + wid / 2); else col(x - wid / 2, x + wid / 2, z - len / 2, z + len / 2);
    return v;
  };
  placeV('camper', 34.0, -1.5, 0, { lower: '#F28C28', upper: '#FFFFFF', door: true }, 5.3, 2.3);
  // taller (garage) facing +x
  { const g = occStart();
    box(7, 4.2, 8, '#B8BDC4', 40.5, 2.1, 18);
    box(7.2, 0.3, 8.2, '#7A8087', 40.5, 4.35, 18);
    box(0.1, 3.0, 5.2, '#6E747B', 44.05, 1.5, 18);
    for (let i = 0; i < 9; i++) box(0.12, 0.06, 5.2, '#5A6066', 44.08, 0.2 + i * 0.33, 18);
    box(0.1, 1.0, 7, '#C0272D', 44.06, 3.6, 18);
    occEnd(g, 37, 44, 14, 22, 4.6);
    for (let i = 0; i < 4; i++) cyl(0.45, 0.45, 0.3, '#16181C', 45.4, 0.15 + i * 0.3, 14.8, 12);
    cyl(0.45, 0.45, 0.3, '#16181C', 46.3, 0.15, 15.6, 12);
    cyl(0.35, 0.35, 1, '#2E86C1', 45.6, 0.5, 21.2, 10); cyl(0.35, 0.35, 1, '#C0272D', 46.4, 0.5, 21.0, 10);
    col(44.9, 46.8, 14.2, 16.1); col(45.2, 46.8, 20.6, 21.6);
    const sg = makeSign('TALLER', 6.4, 0.9, '#C0272D', '#FFFFFF'); sg.position.set(44.13, 3.6, 18); sg.rotation.y = Math.PI / 2; scene.add(sg);
  }
  // concesionario de coches facing +z
  { const g = occStart();
    box(14, 4.6, 7, '#E9EEF2', 35, 2.3, -35.5);
    box(12, 3.2, 0.1, '#9FD6EA', 35, 1.9, -31.95);
    for (let i = 0; i < 5; i++) box(0.15, 3.4, 0.14, '#5A6066', 29 + i * 3, 1.9, -31.92);
    box(14.4, 0.4, 7.4, '#1E4FA3', 35, 4.75, -35.5);
    occEnd(g, 28, 42, -39, -32, 5);
    const sg = makeSign('COCHES DE OCASIÓN', 10, 1.0, '#1E4FA3', '#FFFFFF'); sg.position.set(35, 4.2, -31.88); scene.add(sg);
    car(30.5, -29.6, 0, '#F2B134'); car(36, -29.6, 0, '#C0392B');
    for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 3), mat(['#E2364A', '#F2B134', '#2E86C1', '#5BE08A'][i % 4])); f.rotation.z = Math.PI; f.position.set(28.6 + i * 1.8, 3.0, -29.0); add(f); }
    box(14, 0.04, 0.04, '#333', 35, 3.2, -29.0);
    cyl(0.08, 0.08, 3.3, '#555', 28, 1.65, -29); cyl(0.08, 0.08, 3.3, '#555', 42, 1.65, -29);
  }

  // ---------- hamburger stall ----------
  { box(3.6, 2.2, 2.2, '#C0272D', 30, 1.1, 36.6); box(3.8, 0.2, 2.6, '#F2C230', 30, 2.3, 36.8);
    for (let i = 0; i < 6; i++) box(0.62, 0.5, 0.1, i % 2 ? '#FFFFFF' : '#C0272D', 28.45 + i * 0.62, 2.55, 38.05);
    box(3.0, 0.9, 0.08, '#2B3442', 30, 1.55, 37.72); box(3.4, 0.12, 0.5, '#E8E2D0', 30, 1.0, 37.95);
    for (const x of [28.2, 31.8]) { cyl(0.22, 0.22, 0.6, '#555', x, 0.3, 39.2, 8); cyl(0.3, 0.3, 0.06, '#C0272D', x, 0.62, 39.2, 10); }
    col(28.1, 31.9, 35.4, 37.9);
    const sg = makeSign('HAMBURGER', 3.6, 0.7, '#F2C230', '#C0272D'); sg.position.set(30, 3.1, 37.8); scene.add(sg);
  }
  // ---------- casa de los padres: cartel ----------
  { const sg = makeSign('CASA DE TUS PADRES', 6, 0.7, '#1B1A2E', '#9FD3C7'); sg.position.set(-25, 5.4, 5.12); scene.add(sg); }
  // ---------- 24 horas (detrás del concesionario) ----------
  { box(8, 3.4, 5, '#F2EEE4', 36, 1.7, -47.5); box(8.4, 0.4, 5.4, '#1B8E3E', 36, 3.6, -47.5); col(32, 40, -50, -45);
    const sg = makeSign('24 HORAS', 5.2, 1.0, '#1B8E3E', '#FFFFFF'); sg.position.set(36, 2.9, -44.96); scene.add(sg);
    box(3.6, 1.5, 0.1, '#9FD3E8', 34.2, 1.2, -44.98); box(1.3, 2.1, 0.1, '#2B3442', 38.4, 1.05, -44.98);
    for (let i = 0; i < 3; i++) box(0.7, 0.5, 0.5, i % 2 ? '#C0272D' : '#F2C230', 33.2 + i * 0.8, 0.25, -44.4); }
  // ---------- peluquería (al lado del 24 horas) ----------
  { box(6.4, 3.2, 5, '#F4E3E3', 44.6, 1.6, -47.5); box(6.8, 0.4, 5.4, '#C0272D', 44.6, 3.4, -47.5); col(41.4, 47.8, -50, -45);
    const sg = makeSign('PELUQUERÍA', 5.2, 0.9, '#C0272D', '#FFD23F'); sg.position.set(44.6, 2.75, -44.96); scene.add(sg);
    box(2.6, 1.4, 0.1, '#9FD3E8', 43.2, 1.2, -44.98); box(1.2, 2.0, 0.1, '#2B3442', 46.4, 1.0, -44.98);
    cyl(0.16, 0.16, 1.6, '#FFFFFF', 41.8, 1.4, -44.7, 10);
    for (let i = 0; i < 4; i++) cyl(0.17, 0.17, 0.16, i % 2 ? '#1E4FA3' : '#C0272D', 41.8, 0.8 + i * 0.4, -44.7, 10);
    for (const x of [42.6, 46.6]) { cyl(0.28, 0.28, 0.5, '#E0342C', x, 3.0, -44.7, 10); cyl(0.12, 0.12, 0.08, '#F2C230', x, 3.29, -44.7, 8); cyl(0.12, 0.12, 0.08, '#F2C230', x, 2.71, -44.7, 8); } }
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#FFD23F', transparent: true, opacity: 0.35, depthWrite: false });
  const beacons = {};
  for (const [k, [x, z], c] of [['burger', [30, 39.6], '#FF3FA4'], ['parents', [-25, 7.2], '#5BE08A'], ['taller', [46.8, 16.8], '#FF9A2A']]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 30, 16, 1, true), beaconMat.clone()); m.material.color.set(c);
    m.position.set(x, 15, z); m.visible = false; scene.add(m);
    const r = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.12, 6, 32), new THREE.MeshBasicMaterial({ color: c })); r.rotation.x = Math.PI / 2; r.position.set(x, 0.14, z); r.visible = false; scene.add(r);
    beacons[k] = { col: m, ring: r, x, z };
  }
  // ---------- merge ----------
  const special = o => o.userData.tag === 'lit' || o.userData.tag === 'lamp' || o.userData.tag === 'party';
  const mk = (geo, material) => { if (!geo) return null; const m = new THREE.Mesh(geo, material); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const litMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: '#3A4458' });
  const lampMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: '#555' });
  const partyMat = new THREE.MeshBasicMaterial({ vertexColors: true, color: '#555' });
  const litGeos = [], lampGeos = [], partyGeos = [];
  mk(mergeUnder(statics, o => !special(o)), VC_MAT);
  const collectSpecial = (root) => {
    const lg = mergeUnder(root, o => o.userData.tag === 'lit'); if (lg) litGeos.push(lg);
    const pg = mergeUnder(root, o => o.userData.tag === 'party'); if (pg) partyGeos.push(pg);
    const lm = mergeUnder(root, o => o.userData.tag === 'lamp'); if (lm) lampGeos.push(lm);
  };
  collectSpecial(statics);
  for (const oc of occluders) {
    collectSpecial(oc.group);
    const geo = mergeUnder(oc.group, o => !special(o));
    const material = VC_MAT.clone();
    const mesh = new THREE.Mesh(geo, material); mesh.castShadow = true; mesh.receiveShadow = true;
    scene.remove(oc.group); scene.add(mesh);
    oc.mesh = mesh; oc.fade = 1;
  }
  const litMeshes = litGeos.map(g => mk(g, litMat));
  const lampMeshes = lampGeos.map(g => mk(g, lampMat));
  const partyMeshes = partyGeos.map(g => mk(g, partyMat));
  [...litMeshes, ...lampMeshes, ...partyMeshes].forEach(m => m && (m.castShadow = false));

  const day = new THREE.Color('#3A4458'), lit = new THREE.Color('#FFFFFF');
  function update(night, t) {
    litMat.color.copy(day).lerp(lit, night);
    lampMat.color.set('#555').lerp(lit, night);
    partyMat.color.set('#555').lerp(lit, Math.max(0, night - 0.3) / 0.7 * (0.75 + 0.25 * Math.sin(t * 8)));
    water.material.color.set('#3C8FC0').lerp(new THREE.Color('#18305A'), night);
    homeRing.scale.setScalar(1 + 0.08 * Math.sin(t * 4));
  }
  return { colliders, occluders, update, homeRing, beacons };
}
