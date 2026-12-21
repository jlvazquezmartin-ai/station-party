import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.85, metalness: 0, ...opts }));
  }
  return matCache.get(key);
}

function cyl(rt, rb, h, color, x, y, z, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function box(w, h, d, color, x = 0, y = 0, z = 0, r = 0, opts) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 1, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat(color, opts));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

const SKIN = { light: '#E8B996', tan: '#D9A47C', moreno: '#C08A60', dark: '#A8714C', verde: '#7CE04A' };
export const HAIR = { black: '#1C1917', dbrown: '#3A2618', brown: '#5E3C22', gray: '#9C9C9A', white: '#E4E2DC', blond: '#D9B45C', silver: '#C9C9C6' };
const EYES = { brown: '#5A3A1E', blue: '#2F7FD6', green: '#5E9E63' };

function shade(hex, f) {
  const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString();
}

// chibi block style
export function makeChar(s) {
  const g = new THREE.Group();
  const skin = SKIN[s.skin || 'light'];
  const b = s.build || 'normal';
  const bw = b === 'chubby' ? 0.46 : b === 'big' ? 0.5 : b === 'thin' ? (s.tall ? 0.29 : 0.32) : 0.38;
  const bd = b === 'chubby' || b === 'big' ? 0.32 : b === 'thin' ? 0.23 : 0.26;
  const legH = (b === 'thin' ? 0.24 : 0.18) + (s.tall ? 0.1 : 0);
  const bodyH = (b === 'thin' ? 0.4 : 0.36) + (s.tall ? 0.06 : 0);
  const shoes = s.shoes || '#5A3A28';
  const pants = s.pants || '#2D3436';
  const shirt = s.shirt || '#888';
  const B = (w, h, d, c, x, y, z, p = g) => { const m = box(w, h, d, c, x, y, z, 0.012); p.add(m); return m; };
  // feet + legs
  const legs = [];
  for (const sx of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(sx * 0.08, 0.08 + legH, 0);
    B(0.13, 0.08, 0.2, shoes, 0, -legH - 0.04, 0.025, leg);
    B(0.12, legH, 0.13, pants, 0, -legH / 2, 0, leg);
    g.add(leg); legs.push(leg);
  }
  const arms = [];
  const by0 = 0.08 + legH, byc = by0 + bodyH / 2;
  B(bw, bodyH, bd, shirt, 0, byc, 0);
  if (s.mono) B(bw * 0.3, 0.1, 0.01, shade(shirt, 0.8), -bw * 0.2, byc + 0.06, bd / 2 + 0.005);
  if (s.jacket) for (const sx of [-1, 1]) B(bw * 0.32, bodyH + 0.005, bd + 0.02, s.jacket, sx * (bw / 2 - bw * 0.16), byc, 0);
  if (s.apron) B(bw * 0.55, bodyH * 0.7, 0.01, s.apron, 0, byc - 0.04, bd / 2 + 0.006);
  // belt
  B(bw + 0.012, 0.035, bd + 0.012, s.mono ? shade(shirt, 0.7) : '#4A2E1E', 0, by0 + 0.035, 0);
  B(0.05, 0.035, 0.012, '#C9C9C9', 0, by0 + 0.035, bd / 2 + 0.01);
  if (s.flowers) {
    let k = 3;
    const r = () => ((k = (k * 9301 + 49297) % 233280) / 233280);
    const fl = (x, y, z, side) => {
      const c = s.flowers[Math.floor(r() * s.flowers.length)];
      const sz = 0.045;
      if (side) { B(0.008, sz, sz, c, x, y, z); B(0.01, sz * 0.4, sz * 0.4, '#FFE066', x + 0.002, y, z); }
      else { B(sz, sz, 0.008, c, x, y, z); B(sz * 0.4, sz * 0.4, 0.01, '#FFE066', x, y, z + 0.002); }
    };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) fl(-bw / 2 + 0.05 + i * (bw - 0.1) / 3 + (j % 2) * 0.03, by0 + 0.08 + j * (bodyH - 0.12) / 3, bd / 2 + 0.006, false);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) fl(bw / 2 + 0.006, by0 + 0.1 + j * (bodyH - 0.14) / 2, -bd / 2 + 0.06 + i * (bd - 0.12) + (j % 2) * 0.03, true);
    // open collar + button line
    B(0.08, 0.06, 0.01, skin, 0, by0 + bodyH - 0.035, bd / 2 + 0.007);
    B(0.012, bodyH - 0.08, 0.01, shade(shirt, 0.8), 0, by0 + (bodyH - 0.08) / 2 + 0.02, bd / 2 + 0.007);
  }
  if (s.trim) {
    for (const sx of [-1, 1]) B(0.02, bodyH, bd + 0.005, s.trim, sx * (bw / 2 - 0.008), byc, 0);
    B(bw * 0.45, 0.035, 0.012, s.trim, 0, by0 + bodyH - 0.02, bd / 2 + 0.008);
  }
  if (s.badge) {
    const bx = -bw * 0.22, by = by0 + bodyH * 0.68, bz = bd / 2 + 0.008;
    B(0.075, 0.07, 0.01, s.badge, bx, by, bz);
    B(0.045, 0.04, 0.012, s.badge, bx, by - 0.045, bz);
    B(0.045, 0.045, 0.013, '#FFFFFF', bx, by + 0.005, bz + 0.002);
  }
  // collar
  B(bw * 0.4, 0.03, 0.01, shade(shirt, 0.8), 0, by0 + bodyH - 0.02, bd / 2 + 0.005);
  // arms
  for (const sx of [-1, 1]) {
    const arm = new THREE.Group();
    const sl = s.longSleeve || s.jacket ? 0.24 : 0.14;
    B(0.1, sl, 0.12, s.jacket || shirt, 0, -sl / 2, 0, arm);
    B(0.09, 0.3 - sl, 0.1, skin, 0, -sl - (0.3 - sl) / 2, 0.005, arm);
    arm.position.set(sx * (bw / 2 + 0.055), by0 + bodyH - 0.03, 0.02);
    g.add(arm); arms.push(arm);
  }
  // head
  const hw = 0.56, hh = 0.52, hd = 0.5;
  const head = new THREE.Group();
  head.position.y = by0 + bodyH + hh / 2 + 0.01;
  g.add(head);
  B(hw, hh, hd, skin, 0, 0, 0, head);
  const fz = hd / 2;
  for (const sx of [-1, 1]) B(0.04, 0.1, 0.08, shade(skin, 0.93), sx * (hw / 2 + 0.015), -0.02, -0.02, head);
  // eyes
  const eyeC = EYES[s.eyes || 'brown'];
  for (const sx of [-1, 1]) {
    B(0.1, 0.06, 0.01, '#FFFFFF', sx * 0.12, 0.0, fz + 0.004, head);
    B(0.05, 0.06, 0.01, eyeC === EYES.brown ? '#2A1E18' : eyeC, sx * 0.12 + sx * -0.02, 0.0, fz + 0.009, head);
    if (eyeC !== EYES.brown) B(0.024, 0.03, 0.01, '#111', sx * 0.12 + sx * -0.02, 0.0, fz + 0.013, head);
    const browC = s.beardColor && s.hair === 'bald' ? s.beardColor : (HAIR[s.hairColor] || s.hairColor || '#2A1E18');
    const br = B(0.12, 0.022, 0.012, shade(browC, 0.85), sx * 0.12, 0.065, fz + 0.006, head);
    br.rotation.z = s.expr === 'angry' ? sx * 0.38 : s.expr === 'happy' ? -sx * 0.22 : -sx * 0.1;
    if (s.expr === 'happy') br.position.y += 0.025;
    if (s.expr === 'angry') br.position.y -= 0.01;
  }
  // nose
  B(0.05, 0.06, 0.035, shade(skin, 0.92), 0, -0.05, fz + 0.012, head);
  // mouth
  const beard = s.beard || 'none';
  const bc = s.beardColor || '#1C1917';
  g.userData.mouthPos = new THREE.Vector3(0, head.position.y - 0.13, fz + 0.008);
  if (s.smile === 'none') {
  } else if (s.smile === 'big') {
    B(0.11, 0.022, 0.01, '#B03A2E', 0, -0.135, fz + 0.005, head);
    for (const sx of [-1, 1]) B(0.025, 0.022, 0.01, '#B03A2E', sx * 0.06, -0.122, fz + 0.005, head);
  } else if (beard !== 'full') {
    B(0.065, 0.022, 0.01, '#C0392B', 0, -0.13, fz + 0.005, head);
  }
  if (beard === 'full' || beard === 'short') {
    const col = beard === 'short' ? new THREE.Color(bc).lerp(new THREE.Color(skin), 0.3).getStyle() : bc;
    B(hw + 0.005, 0.12, 0.025, col, 0, -hh / 2 + 0.06, fz + 0.002, head);
    B(hw * 0.6, 0.05, 0.04, col, 0, -hh / 2 - 0.015, fz - 0.015, head);
    for (const sx of [-1, 1]) B(0.02, 0.2, hd * 0.45, col, sx * (hw / 2 + 0.005), -0.13, 0.08, head);
    B(0.16, 0.035, 0.03, shade(col, 0.95), 0, -0.095, fz + 0.012, head);
    B(0.06, 0.02, 0.01, '#C0392B', 0, -0.135, fz + 0.02, head);
  }
  if (beard === 'goatee') {
    B(0.16, 0.035, 0.03, bc, 0, -0.095, fz + 0.012, head);
    B(0.09, 0.15, 0.04, bc, 0, -hh / 2 + 0.0, fz + 0.0, head);
  }
  if (beard === 'perilla') {
    B(0.14, 0.03, 0.03, bc, 0, -0.09, fz + 0.012, head);
    for (const sx of [-1, 1]) B(0.025, 0.07, 0.03, bc, sx * 0.075, -0.125, fz + 0.012, head);
    B(0.1, 0.1, 0.035, bc, 0, -hh / 2 + 0.02, fz + 0.004, head);
  }
  if (beard === 'mustache') B(0.2, 0.045, 0.035, bc, 0, -0.095, fz + 0.012, head);
  if (s.expr) {
    const mz = fz + 0.05;
    if (s.expr === 'happy') {
      B(0.16, 0.06, 0.012, '#7A1E1E', 0, -0.14, mz, head);
      B(0.14, 0.02, 0.014, '#FFFFFF', 0, -0.122, mz + 0.002, head);
      for (const sx of [-1, 1]) B(0.03, 0.03, 0.012, '#7A1E1E', sx * 0.09, -0.115, mz, head);
      for (const sx of [-1, 1]) B(0.06, 0.035, 0.01, '#E88A7A', sx * 0.17, -0.07, fz + 0.006, head);
    } else {
      B(0.09, 0.022, 0.012, '#7A1E1E', 0, -0.125, mz, head);
      for (const sx of [-1, 1]) B(0.03, 0.022, 0.012, '#7A1E1E', sx * 0.055, -0.14, mz, head);
    }
  }
  if (s.glasses || s.sunglasses) {
    for (const sx of [-1, 1]) {
      const x = sx * 0.12, z = fz + 0.022;
      if (s.sunglasses) B(0.13, 0.08, 0.01, '#141820', x, 0.0, z, head);
      B(0.14, 0.018, 0.012, '#141414', x, 0.045, z, head);
      B(0.14, 0.018, 0.012, '#141414', x, -0.045, z, head);
      B(0.018, 0.1, 0.012, '#141414', x - 0.065, 0, z, head);
      B(0.018, 0.1, 0.012, '#141414', x + 0.065, 0, z, head);
    }
    B(0.1, 0.018, 0.012, '#141414', 0, 0.03, fz + 0.022, head);
  }
  // hair
  const hc = HAIR[s.hairColor] || s.hairColor || '#222';
  const top = hh / 2;
  const st = s.hair || 'short';
  if (st === 'buzz') {
    B(hw + 0.01, 0.04, hd + 0.01, hc, 0, top + 0.005, 0, head);
    B(hw + 0.01, 0.2, 0.02, hc, 0, top - 0.1, -hd / 2 - 0.005, head);
  } else if (st === 'undercut') {
    // rapado a los lados (sombra corta) y volumen arriba
    const fade = shade(skin, 0.72);
    for (const sx of [-1, 1]) B(0.012, 0.2, hd * 0.82, fade, sx * (hw / 2 + 0.004), top - 0.1, -0.03, head);
    B(hw + 0.012, 0.22, 0.012, fade, 0, top - 0.11, -hd / 2 - 0.004, head);
    B(hw * 0.8, 0.15, hd * 0.86, hc, 0, top + 0.06, -0.01, head);
    const q = B(hw * 0.78, 0.1, 0.12, hc, 0, top + 0.12, fz - 0.03, head); q.rotation.x = -0.35;
    for (let i = 0; i < 4; i++) { const t = B(0.08, 0.06, hd * 0.7, shade(hc, 1.25), -0.15 + i * 0.1, top + 0.14, -0.04, head); t.rotation.z = (i - 1.5) * 0.05; }
  } else if (st !== 'bald') {
    const capH = 0.085;
    if (s.sidePart) {
      const px = -0.1;
      const lw = px + hw / 2 + 0.012, rw = hw / 2 - px + 0.012;
      const l = B(lw, capH, hd + 0.03, hc, -hw / 2 - 0.006 + lw / 2, top + capH / 2 - 0.02, -0.005, head); l.rotation.z = 0.08;
      const rr = B(rw, capH + 0.02, hd + 0.03, hc, hw / 2 + 0.006 - rw / 2, top + capH / 2 - 0.01, -0.005, head); rr.rotation.z = -0.06;
      const sw = B(rw - 0.06, 0.09, 0.05, hc, hw / 2 + 0.006 - rw / 2 + 0.03, top - 0.035, fz + 0.01, head); sw.rotation.z = -0.15;
      B(lw - 0.03, 0.05, 0.035, hc, -hw / 2 + lw / 2, top - 0.02, fz + 0.005, head);
      B(0.025, 0.015, hd * 0.85, shade(skin, 0.95), px, top + 0.004, 0.02, head);
    } else if (s.part) {
      for (const sx of [-1, 1]) {
        const p = B(hw / 2 + 0.01, capH, hd + 0.04, hc, sx * (hw / 4 + 0.012), top + capH / 2 - 0.025, -0.005, head);
        p.rotation.z = -sx * 0.12;
        B(hw / 2 - 0.02, 0.1, 0.04, hc, sx * (hw / 4 + 0.03), top - 0.06, fz + 0.005, head); // fringe panels
      }
      B(0.03, 0.02, hd * 0.9, shade(skin, 0.95), 0, top + 0.002, 0.02, head);
    } else {
      B(hw + 0.025, capH, hd + 0.025, hc, 0, top + capH / 2 - 0.015, -0.005, head);
      B(hw + 0.025, 0.06, 0.03, hc, 0, top - 0.03, fz + 0.003, head);
    }
    B(hw + 0.025, hh * 0.6, 0.035, hc, 0, top - hh * 0.3, -hd / 2 - 0.012, head);
    for (const sx of [-1, 1]) B(0.025, 0.14, hd * 0.7, hc, sx * (hw / 2 + 0.012), top - 0.07, -0.07, head);
    if (st === 'spiky') {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
        const c = B(0.09, 0.09, 0.09, hc, -0.22 + i * 0.11, top + 0.1 - (j === 3 ? 0.02 : 0), 0.18 - j * 0.13, head);
        c.rotation.set(0.6 + (j - 1.5) * 0.2, 0.78, (i - 2) * 0.15);
      }
      for (let i = 0; i < 5; i++) { const c = B(0.08, 0.08, 0.08, hc, -0.22 + i * 0.11, top - 0.04, -hd / 2 - 0.05, head); c.rotation.set(-0.6, 0.78, 0); }
      for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) { const c = B(0.07, 0.07, 0.07, hc, sx * (hw / 2 + 0.03), top - 0.01, 0.12 - j * 0.15, head); c.rotation.set(0.78, 0, sx * 0.6); }
    }
    if (st === 'curly') {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) B(0.11, 0.09, 0.11, shade(hc, (i + j) % 2 ? 1.25 : 1), -0.22 + i * 0.11, top + 0.1, -0.2 + j * 0.13, head);
    }
    if (st === 'medium' || st === 'mediumShort' || st === 'long') {
      const len = st === 'long' ? hh + 0.28 : st === 'medium' ? hh * 0.95 : hh * 0.7;
      const sideD = st === 'mediumShort' ? hd * 0.62 : hd * 0.85, sideZ = st === 'mediumShort' ? -0.1 : -0.04;
      for (const sx of [-1, 1]) B(st === 'mediumShort' ? 0.05 : 0.07, len, sideD, hc, sx * (hw / 2 + 0.03), top - len / 2 + 0.02, sideZ, head);
      B(hw + 0.1, len, 0.07, hc, 0, top - len / 2 + 0.02, -hd / 2 - 0.03, head);
    }
  }
  if (s.felpa) B(hw + 0.06, 0.06, hd + 0.06, s.felpa, 0, top - 0.04, 0, head);
  if (s.cap) {
    B(hw + 0.05, 0.14, hd + 0.05, s.cap, 0, top + 0.06, 0, head);
    B(hw * 0.9, 0.03, 0.2, s.cap, 0, top + 0.005, fz + 0.1, head);
  }
  if (s.hat) {
    B(hw + 0.3, 0.03, hd + 0.3, s.hat, 0, top + 0.01, 0, head);
    B(hw + 0.02, 0.16, hd + 0.02, s.hat, 0, top + 0.1, 0, head);
    B(hw + 0.03, 0.04, hd + 0.03, s.hatBand || '#7A1E1E', 0, top + 0.045, 0, head);
  }
  if (s.beanie) {
    B(hw + 0.06, 0.18, hd + 0.06, s.beanie, 0, top + 0.06, 0, head);
    B(hw + 0.07, 0.05, hd + 0.07, shade(s.beanie, 0.8), 0, top - 0.01, 0, head);
  }
  const sc = b === 'big' ? 1.1 : 1;
  g.scale.setScalar(sc);
  g.userData.parts = { legs, arms, head };
  g.userData.height = (by0 + bodyH + hh + 0.15) * sc;
  return g;
}

export const CAST = [
  { id: 'station', name: 'Station', role: 'Protagonista', skin: 'moreno', hair: 'mediumShort', sidePart: true, hairColor: 'black', smile: 'big', shirt: '#1F8A8A', flowers: ['#FF5A8A', '#FFFFFF', '#FF8A2A', '#FFD23F'], pants: '#24324D', shoes: '#FFFFFF' },
  { id: 'stuntman', name: 'Stuntman', nick: 'el Celu', hair: 'short', hairColor: 'silver', beard: 'full', beardColor: '#A9A9A6', shirt: '#1A1A1C', pants: '#121214', shoes: '#0E0E0E', jacket: '#232326', hard: true },
  { id: 'jose', name: 'José', nick: 'el Chino', skin: 'tan', hair: 'short', hairColor: 'black', beard: 'full', beardColor: '#1C1917', glasses: true, shirt: '#2F8F83', pants: '#3B3B45' },
  { id: 'david', name: 'David', nick: 'el Huevo', hair: 'short', hairColor: 'white', beard: 'full', beardColor: '#E8E6E0', eyes: 'blue', shirt: '#F4F2EE', trim: '#D21F2B', badge: '#D21F2B', pants: '#3F4B5E' },
  { id: 'sergio', name: 'Sergio', hair: 'short', hairColor: 'gray', beard: 'full', beardColor: '#8F8F8D', build: 'chubby', shirt: '#E9A23B', pants: '#3E4A61' },
  { id: 'antv', name: 'Antoñito Vázquez', hair: 'spiky', hairColor: 'dbrown', beard: 'full', beardColor: '#3A2618', shirt: '#6C5CE7', pants: '#2D3436' },
  { id: 'idris', name: 'Idris', skin: 'tan', hair: 'curly', hairColor: '#2A1D15', beard: 'full', beardColor: '#2A1D15', eyes: 'blue', shirt: '#1E88E5', pants: '#C9B79C' },
  { id: 'marco', name: 'Marco', hair: 'short', hairColor: 'black', shirt: '#E2437F', pants: '#2D3436' },
  { id: 'mecanico', name: 'Sergio el Mecánico', hair: 'bald', beard: 'goatee', beardColor: '#2A2420', shirt: '#24467A', pants: '#24467A', mono: true, shoes: '#3A2A20' },
  { id: 'cala', name: 'El Cala', hair: 'long', hairColor: 'black', beard: 'full', beardColor: '#1C1917', shirt: '#2F6B3A', pants: '#1F2A36', shoes: '#222' },
  { id: 'destroyer', name: 'Antoñito Destroyer', hair: 'buzz', hairColor: 'brown', shirt: '#D63031', pants: '#2D3436' },
  { id: 'carglass', name: 'Carglass', hair: 'mediumShort', hairColor: 'black', shirt: '#F4C542', pants: '#34495E', hard: true },
  { id: 'daniele', name: 'Daniele', hair: 'short', hairColor: '#55524E', shirt: '#74B0F0', pants: '#2C3E50' },
  { id: 'hugo', name: 'Hugo', hair: 'bald', beard: 'mustache', beardColor: '#3A2618', shirt: '#9C8FF0', pants: '#2D3436' },
  { id: 'garvao', name: 'El Garvao', hair: 'bald', beard: 'full', beardColor: '#1C1917', shirt: '#F06A5E', pants: '#1E272E' },
  { id: 'johnny', name: 'Johnny', hair: 'short', hairColor: 'brown', eyes: 'green', shirt: '#00A884', pants: '#2D3436', hard: true },
  { id: 'lora', name: 'El Lora', skin: 'moreno', hair: 'short', hairColor: 'black', beard: 'short', beardColor: '#1C1917', shirt: '#0A74D6', pants: '#636E72' },
  { id: 'juan', name: 'Juan', nick: 'el Caverna', hair: 'short', hairColor: 'black', shirt: '#EDE7DD', jacket: '#8A5530', pants: '#2D3436' },
  { id: 'moy', name: 'Moy', hair: 'spiky', hairColor: 'blond', eyes: 'blue', shirt: '#3FD6B0', pants: '#2D3436' },
  { id: 'pedrola', name: 'Pedrola', hair: 'short', hairColor: 'black', beard: 'full', beardColor: '#1C1917', build: 'big', shirt: '#D9663F', pants: '#2D3436' },
  { id: 'salva', name: 'Salva', skin: 'moreno', hair: 'short', hairColor: 'black', build: 'thin', tall: true, shirt: '#F5F5F2', pants: '#2C3A47', hard: true },
  { id: 'oscar', name: 'Oscar', hair: 'bald', beard: 'perilla', beardColor: '#2A2420', shirt: '#2D2D3A', jacket: '#5B6B3A', pants: '#2B2B2B', shoes: '#1E1E1E' },
  { id: 'ruano', name: 'Ruano', hair: 'bald', beard: 'perilla', beardColor: '#A3A3A0', shirt: '#D9A62E', pants: '#2F3B52' },
  { id: 'angel', name: 'Ángel', hair: 'undercut', hairColor: 'black', beard: 'full', beardColor: '#16130F', glasses: true, shirt: '#E67E22', pants: '#2D3436' },
  { id: 'guillermo', name: 'Guillermo', hair: 'bald', tall: true, cap: '#1F3A5F', shirt: '#E9E2D0', pants: '#3A4A5E' },
  { id: 'victor', name: 'Víctor', hair: 'medium', hairColor: 'dbrown', beard: 'full', beardColor: '#3A2618', build: 'thin', tall: true, shirt: '#4B6584', pants: '#1E272E', hard: true },
];

export const GIVERS = [
  { id: 'wilson', name: 'Wilson', hair: 'short', hairColor: 'black', skin: 'tan', cap: '#1B1B1B', sunglasses: true, shirt: '#151517', pants: '#151517', shoes: '#0E0E0E', longSleeve: true },
  { id: 'mackenzie', name: 'El Mackenzie', hair: 'short', hairColor: 'brown', hat: '#1A1A1A', hatBand: '#C9A23C', sunglasses: true, shirt: '#151517', pants: '#151517', shoes: '#0E0E0E', beard: 'short', beardColor: '#3A2618' },
  { id: 'pinomontano', name: 'El Loco de Pino Montano', hair: 'short', hairColor: 'dbrown', cap: '#2A2A2A', sunglasses: true, shirt: '#151517', pants: '#151517', shoes: '#0E0E0E', smile: 'big' },
  { id: 'bachillera', name: 'Su colega el de la Bachillera', hair: 'short', hairColor: 'black', hat: '#232323', hatBand: '#8A8A8A', sunglasses: true, shirt: '#151517', pants: '#151517', shoes: '#0E0E0E', longSleeve: true },
  { id: 'gilio', name: 'El Gilio', hair: 'buzz', hairColor: 'black', skin: 'moreno', cap: '#101010', sunglasses: true, shirt: '#151517', pants: '#151517', shoes: '#0E0E0E', beard: 'goatee', beardColor: '#1C1917' },
  { id: 'tresmil', name: 'El 3000 Viviendas', hair: 'short', hairColor: 'black', skin: 'light', hat: '#1A1A1A', hatBand: '#B03A2E', sunglasses: true, shirt: '#151517', pants: '#151517', shoes: '#0E0E0E', longSleeve: true },
];
