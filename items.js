import * as THREE from 'three';

const M = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, ...o });

// Catalog: id -> { name, kind, a, b } (a/b = colors for generic models)
export const ITEMS = {
  cerveza: { name: 'Cerveza', kind: 'can', a: '#D62B2B', b: '#E8C35A' },
  whisky: { name: 'Whisky Continente', kind: 'bottle', a: '#B8742A', b: '#F1E2B8' },
  cocacola: { name: 'Coca-Cola', kind: 'can', a: '#E41E26', b: '#FFFFFF' },
  ron: { name: 'Lote de ron', kind: 'ron' },
  pollo: { name: 'Medio pollo', kind: 'pollo' },
  serranito: { name: 'Serranito', kind: 'serranito' },
  kebab: { name: 'Kebab', kind: 'kebab' },
  pizza: { name: 'Pizza', kind: 'pizza' },
  gambasajillo: { name: 'Gambas al ajillo', kind: 'cazuela', a: '#FF7A4D' },
  puntillitas: { name: 'Puntillitas', kind: 'cono' },
  chistorra: { name: 'Chistorra', kind: 'chistorra' },
  solomillo: { name: 'Solomillo al whisky', kind: 'solomillo' },
  cochinillo: { name: 'Cochinillo', kind: 'cochinillo' },
  gambas: { name: 'Caja de gambas', kind: 'caja' },
  breakbeat: { name: 'Disco de Break Beat', kind: 'disco', a: '#FF3FA4' },
  dnb: { name: 'Disco de Drum and Bass', kind: 'disco', a: '#3FE0FF' },
  metallica: { name: 'Disco de rock', kind: 'disco', a: '#9AA0A6' },
  pelicula: { name: 'Película', kind: 'dvd', a: '#2A2F6B' },
  videojuego: { name: 'Videojuego', kind: 'mando' },
  altavoz: { name: 'Altavoz', kind: 'altavoz' },
  entradamoto: { name: 'Entrada carrera de moto', kind: 'ticket', a: '#2E86C1', b: '#F2F2F2' },
  turbo: { name: 'Turbo para el coche', kind: 'turbo' },
  poker: { name: 'Partida de póker', kind: 'cartas' },
  detector: { name: 'Detector de metales', kind: 'detector' },
  cana: { name: 'Caña de pescar', kind: 'cana' },
  langostino: { name: 'Langostino de cartera', kind: 'langostino' },
  pimiento: { name: 'Pimiento de mantenimiento', kind: 'pimiento' },
  mosca: { name: 'Alita de mosca', kind: 'mosca' },
  mpa3: { name: 'MPA3', kind: 'bolsita' },
  mitsubishi: { name: 'Pastilla Mitsubishi', kind: 'pastilla' },
  cogollo: { name: 'Cogollo', kind: 'cogollo' },
  cbd: { name: 'CBD', kind: 'cbd' },
  pitillo: { name: 'Pitillo', kind: 'pitillo' },
  copas: { name: 'Copas de más', kind: 'copas', special: true },
  aceite: { name: 'Bote de aceite', kind: 'aceite', special: true },
  // traps
  biblia: { name: 'Biblia', kind: 'biblia', trap: true },
  sinalcohol: { name: 'Cerveza sin alcohol', kind: 'can', a: '#2E7D4F', b: '#F2F2F2', trap: true },
  chaleco: { name: 'Chaleco sin mangas', kind: 'chaleco', trap: true },
  toros: { name: 'Entrada para los toros', kind: 'ticket', a: '#F2C230', b: '#C0272D', trap: true },
  nautico: { name: 'Zapato náutico', kind: 'nautico', trap: true },
  pulsera: { name: 'Pulsera de flamenca', kind: 'pulsera', trap: true },
};

export const TRAPS = Object.keys(ITEMS).filter(k => ITEMS[k].trap);

export function makeItem(id) {
  const it = ITEMS[id];
  const g = new THREE.Group();
  const B = (w, h, d, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); g.add(m); return m; };
  const C = (rt, rb, h, c, x = 0, y = 0, z = 0, seg = 12) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(c)); m.position.set(x, y, z); g.add(m); return m; };
  const S = (r, c, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), M(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
  switch (it.kind) {
    case 'can': C(0.17, 0.17, 0.5, it.a); C(0.172, 0.172, 0.13, it.b, 0, 0.02); C(0.15, 0.17, 0.05, '#CFCFCF', 0, 0.27); break;
    case 'litro': C(0.13, 0.15, 0.6, it.a, 0, -0.05); C(0.05, 0.12, 0.18, it.a, 0, 0.33); C(0.04, 0.04, 0.05, '#D9B44A', 0, 0.44); C(0.151, 0.151, 0.2, it.b, 0, -0.05); break;
    case 'glass': C(0.14, 0.11, 0.42, it.a, 0, -0.05); C(0.15, 0.14, 0.1, it.b, 0, 0.2); break;
    case 'bottle': B(0.3, 0.46, 0.2, it.a, 0, -0.05); C(0.05, 0.06, 0.18, it.a, 0, 0.27); C(0.06, 0.06, 0.06, '#1B1A2E', 0, 0.38); B(0.24, 0.16, 0.01, it.b, 0, -0.05, 0.105); break;
    case 'ron': B(0.7, 0.24, 0.4, '#A8743E', 0, -0.18); for (const [x, z] of [[-0.18, 0], [0.04, -0.05], [0.22, 0.05]]) { C(0.075, 0.075, 0.42, '#6B2E12', x, 0.1, z); C(0.03, 0.05, 0.14, '#6B2E12', x, 0.38, z); B(0.1, 0.12, 0.01, '#F1E2B8', x, 0.1, z + 0.077); } B(0.2, 0.05, 0.42, '#C0272D', 0, -0.05); break;
    case 'pollo': B(0.7, 0.06, 0.5, '#F4F1EA', 0, -0.2); S(0.28, '#C9772E', 0, -0.06, 0, 1, 0.7, 1.15); C(0.04, 0.07, 0.3, '#B8642A', 0.28, -0.08, 0.1).rotation.z = 1.1; break;
    case 'serranito': B(0.7, 0.12, 0.3, '#E3B26A', 0, -0.08); B(0.68, 0.06, 0.3, '#8A3E2A'); B(0.66, 0.05, 0.32, '#2E9E3A', 0, 0.05); B(0.7, 0.12, 0.3, '#E8BC78', 0, 0.13); break;
    case 'kebab': { const w = C(0.16, 0.12, 0.62, '#E8C98A', 0, 0, 0, 8); w.rotation.z = 0.5; const t = C(0.15, 0.15, 0.08, '#7A4A2A', -0.13, 0.25, 0, 8); t.rotation.z = 0.5; S(0.08, '#3E9E46', -0.16, 0.3, 0.05); break; }
    case 'falafel': B(0.66, 0.05, 0.5, '#F4F1EA', 0, -0.2); for (const [x, z] of [[-0.15, 0], [0.12, -0.08], [0.1, 0.12]]) S(0.12, '#8A5A2A', x, -0.08, z); break;
    case 'pizza': C(0.36, 0.36, 0.05, '#E8B45A', 0, -0.15, 0, 16); C(0.32, 0.32, 0.06, '#D9442E', 0, -0.13, 0, 16); for (let i = 0; i < 6; i++) S(0.05, i % 2 ? '#FFF1C9' : '#8A2A1E', Math.cos(i) * 0.18, -0.09, Math.sin(i) * 0.18, 1, 0.4, 1); break;
    case 'cazuela': C(0.32, 0.26, 0.14, '#B5562E', 0, -0.12, 0, 14); for (let i = 0; i < 5; i++) S(0.06, '#FF7A4D', Math.cos(i * 1.3) * 0.15, -0.04, Math.sin(i * 1.3) * 0.15, 1.4, 0.6, 1); break;
    case 'cono': { const c = C(0.24, 0.02, 0.5, '#F4F1EA', 0, -0.05, 0, 10); for (let i = 0; i < 6; i++) S(0.06, '#E0A45A', (i % 3 - 1) * 0.08, 0.22, (i > 2 ? 0.05 : -0.05)); break; }
    case 'chistorra': B(0.7, 0.05, 0.4, '#F4F1EA', 0, -0.2); for (let i = 0; i < 4; i++) { const s = C(0.06, 0.06, 0.22, '#B5321E', -0.2 + i * 0.14, -0.12, 0, 8); s.rotation.x = Math.PI / 2; } break;
    case 'solomillo': C(0.36, 0.3, 0.05, '#F4F1EA', 0, -0.2, 0, 16); for (let i = 0; i < 3; i++) C(0.1, 0.1, 0.08, '#6B3A22', -0.15 + i * 0.15, -0.14, 0, 10); C(0.08, 0.08, 0.06, '#E0B04A', 0.2, -0.14, 0.12, 8); break;
    case 'cochinillo': B(0.7, 0.04, 0.4, '#C9A46A', 0, -0.22); S(0.2, '#E8A06A', 0, -0.06, 0, 1.6, 0.8, 1); S(0.12, '#E8A06A', 0.32, -0.02, 0); B(0.06, 0.08, 0.06, '#E8A06A', 0.42, -0.03, 0); break;
    case 'caja': B(0.72, 0.2, 0.46, '#C9A46A', 0, -0.12); B(0.66, 0.03, 0.4, '#EAF4F8', 0, -0.01); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) S(0.05, '#FF7A5A', -0.24 + i * 0.16, 0.04, -0.12 + j * 0.12, 1.6, 0.6, 0.9); break;
    case 'disco': { const d = C(0.35, 0.35, 0.03, '#141416', 0, 0, 0, 24); d.rotation.x = Math.PI / 2; const l = C(0.12, 0.12, 0.035, it.a, 0, 0, 0, 16); l.rotation.x = Math.PI / 2; break; }
    case 'dvd': B(0.46, 0.62, 0.06, it.a); B(0.38, 0.3, 0.01, '#F2F2F2', 0, 0.06, 0.035); B(0.38, 0.08, 0.01, '#FFD23F', 0, -0.18, 0.035); break;
    case 'mando': B(0.56, 0.2, 0.26, '#2B2E36'); B(0.18, 0.22, 0.26, '#2B2E36', -0.24, -0.08); B(0.18, 0.22, 0.26, '#2B2E36', 0.24, -0.08); for (const [x, c] of [[0.17, '#E2364A'], [0.24, '#3FB3E0']]) B(0.05, 0.03, 0.05, c, x, 0.11, 0); B(0.12, 0.03, 0.04, '#9AA0A6', -0.18, 0.11, 0); break;
    case 'altavoz': B(0.45, 0.62, 0.36, '#23262D'); for (const [y, r] of [[0.13, 0.12], [-0.13, 0.08]]) { const c = C(r, r, 0.04, '#3FE0FF', 0, y, 0.18, 14); c.rotation.x = Math.PI / 2; } break;
    case 'piano': B(0.7, 0.4, 0.34, '#141414', 0, 0); B(0.66, 0.05, 0.14, '#F4F4F4', 0, 0.02, 0.22); for (let i = 0; i < 6; i++) B(0.04, 0.05, 0.08, '#141414', -0.25 + i * 0.1, 0.05, 0.2); B(0.7, 0.3, 0.06, '#141414', 0, 0.3, -0.14); break;
    case 'ticket': B(0.72, 0.34, 0.02, it.b); B(0.72, 0.1, 0.025, it.a, 0, 0.12); B(0.72, 0.1, 0.025, it.a, 0, -0.12); break;
    case 'turbo': { const t = C(0.24, 0.24, 0.2, '#9AA0A6', 0, 0, 0, 12); t.rotation.x = Math.PI / 2; const p = C(0.08, 0.08, 0.3, '#7A8087', 0.25, 0, 0, 8); p.rotation.z = Math.PI / 2; C(0.1, 0.1, 0.22, '#C0272D', 0, 0, 0.0, 10).rotation.x = Math.PI / 2; break; }
    case 'cartas': for (let i = 0; i < 4; i++) { const c = B(0.3, 0.42, 0.01, '#FFFFFF', -0.12 + i * 0.08, 0, i * 0.012); c.rotation.z = -0.3 + i * 0.2; B(0.08, 0.08, 0.012, i % 2 ? '#C0272D' : '#141414', -0.12 + i * 0.08, 0.1, i * 0.012 + 0.008); } break;
    case 'detector': { const s = C(0.025, 0.025, 0.8, '#2B2E36', 0, 0.05, 0, 8); s.rotation.z = 0.4; const d = C(0.16, 0.16, 0.03, '#F2B134', -0.17, -0.32, 0, 16); B(0.1, 0.1, 0.06, '#2B2E36', 0.15, 0.38, 0); break; }
    case 'cana': { const s = C(0.015, 0.025, 1.0, '#6B4A32', 0, 0, 0, 6); s.rotation.z = -0.6; const r = C(0.07, 0.07, 0.06, '#9AA0A6', -0.12, -0.18, 0.05, 10); r.rotation.x = Math.PI / 2; break; }
    case 'langostino': B(0.5, 0.36, 0.16, '#7A3E8C', -0.12, -0.1); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI * 1.05; S(0.09 - i * 0.007, '#FF7A4D', 0.15 + Math.cos(a) * 0.2, 0.15 + Math.sin(a) * 0.2, 0.12, 1, 1, 1.2); } break;
    case 'pimiento': { S(0.22, '#2E9E3A', 0, 0, 0, 0.85, 1.6, 0.85); const st = C(0.03, 0.05, 0.18, '#4A6B2A', 0, 0.42, 0, 6); st.rotation.z = 0.3; g.rotation.z = 0.4; break; }
    case 'mosca': S(0.16, '#1E2A26', 0, 0, 0, 1.4, 0.9, 1); S(0.11, '#1E2A26', 0.24, 0, 0); for (const sx of [-1, 1]) { S(0.07, '#B3261E', 0.28, 0.04, sx * 0.07); const w = S(0.22, '#D6EEF2', -0.08, 0.16, sx * 0.18, 1.2, 0.08, 0.55); w.material.transparent = true; w.material.opacity = 0.7; } break;
    case 'bolsita': B(0.26, 0.32, 0.04, '#E8F2F4'); B(0.27, 0.04, 0.05, '#3FB3E0', 0, 0.15); S(0.07, '#FFFFFF', 0, -0.05, 0.02, 1.4, 1, 0.5); break;
    case 'pastilla': { const p = C(0.2, 0.2, 0.08, '#8EC9FF', 0, 0, 0, 16); p.rotation.x = Math.PI / 2.4; break; }
    case 'cogollo': S(0.2, '#4E8A3E', 0, 0, 0, 0.9, 1.3, 0.9); for (let i = 0; i < 6; i++) S(0.07, i % 2 ? '#7FB069' : '#B8742A', Math.cos(i) * 0.16, (i - 3) * 0.06, Math.sin(i) * 0.16); break;
    case 'cbd': S(0.2, '#7FD17A', 0, 0, 0, 0.9, 1.3, 0.9); for (let i = 0; i < 6; i++) S(0.07, i % 2 ? '#A8E6A0' : '#5BBF5B', Math.cos(i) * 0.16, (i - 3) * 0.06, Math.sin(i) * 0.16); B(0.2, 0.12, 0.02, '#FFFFFF', 0.2, -0.22, 0.12); break;
    case 'pitillo': { const p = C(0.04, 0.04, 0.6, '#F4F1EA', 0, 0, 0, 8); p.rotation.z = 1.2; const t = C(0.042, 0.042, 0.08, '#E8742A', -0.28, -0.1, 0, 8); t.rotation.z = 1.2; break; }
    case 'copas':
      for (const [x, z] of [[-0.12, 0.05], [0.14, -0.04]]) { B(0.26, 0.5, 0.18, '#B8742A', x, 0.05, z); C(0.04, 0.05, 0.16, '#B8742A', x, 0.38, z); B(0.2, 0.14, 0.01, '#F1E2B8', x, 0.05, z + 0.095); }
      for (const [x, z] of [[0.3, 0.18], [-0.3, 0.2], [0.02, 0.26]]) { C(0.1, 0.085, 0.3, '#3A1C10', x, -0.08, z, 10); C(0.105, 0.105, 0.04, '#E8F4F8', x, 0.08, z, 10); C(0.012, 0.012, 0.3, '#FF3FA4', x + 0.04, 0.12, z, 4).rotation.z = 0.3; }
      C(0.16, 0.16, 0.42, '#E41E26', 0.42, -0.03, -0.12); C(0.162, 0.162, 0.1, '#FFFFFF', 0.42, 0.0, -0.12);
      break;
    case 'aceite': B(0.4, 0.56, 0.2, '#F2C230', 0, -0.06); C(0.06, 0.08, 0.16, '#F2C230', 0.1, 0.28, 0); C(0.065, 0.065, 0.06, '#1B1A2E', 0.1, 0.38, 0); B(0.3, 0.24, 0.01, '#1B1A2E', 0, -0.06, 0.105); B(0.16, 0.06, 0.01, '#F2C230', 0, -0.02, 0.112); B(0.08, 0.28, 0.08, '#D9A820', -0.24, 0.02, 0); break;
    case 'biblia': B(0.5, 0.64, 0.14, '#2A1E1A'); B(0.46, 0.6, 0.12, '#F1E7CF', 0.03); B(0.05, 0.3, 0.01, '#D9B44A', 0, 0.04, 0.075); B(0.18, 0.05, 0.01, '#D9B44A', 0, 0.1, 0.075); break;
    case 'guia': B(0.5, 0.66, 0.24, '#F2C230'); B(0.3, 0.08, 0.01, '#1B1A2E', 0, 0.18, 0.125); B(0.36, 0.04, 0.01, '#1B1A2E', 0, 0.06, 0.125); break;
    case 'chaleco': B(0.56, 0.62, 0.06, '#6E5230', 0, 0, -0.06); for (const sx of [-1, 1]) { B(0.25, 0.46, 0.08, '#8A6A3E', sx * 0.145, -0.08); const s2 = B(0.12, 0.22, 0.08, '#8A6A3E', sx * 0.2, 0.25); s2.rotation.z = sx * 0.35; } break;
    case 'nautico': B(0.7, 0.07, 0.28, '#F4F1EA', 0, -0.12); B(0.66, 0.16, 0.26, '#8B5A2B'); B(0.3, 0.12, 0.24, '#8B5A2B', -0.16, 0.12); B(0.34, 0.025, 0.27, '#E8D9B0', 0.1, 0.075); break;
    case 'pulsera': for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; S(0.06, i % 2 ? '#D21F2B' : '#FFFFFF', Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0); } S(0.1, '#D21F2B', 0, -0.34, 0.02, 1, 1.3, 0.5); break;
    default: B(0.4, 0.4, 0.4, '#FF00FF');
  }
  return g;
}

// Render an icon for every item once, into data URLs.
export function renderIcons(renderer) {
  const size = 128;
  const rt = new THREE.WebGLRenderTarget(size, size); rt.texture.colorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#8a8ea0', 2.4));
  const l = new THREE.DirectionalLight('#ffffff', 2.6); l.position.set(2, 4, 3); scene.add(l);
  const cam = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -10, 10);
  cam.position.set(0.8, 0.9, 2.2); cam.lookAt(0, 0, 0);
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const buf = new Uint8Array(size * size * 4);
  const img = ctx.createImageData(size, size);
  const icons = {};
  const prevClear = renderer.getClearAlpha();
  renderer.setClearColor(0x000000, 0);
  for (const id of Object.keys(ITEMS)) {
    const m = makeItem(id); m.rotation.y -= 0.5; scene.add(m);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, size, size, buf);
    for (let y = 0; y < size; y++) img.data.set(buf.subarray((size - 1 - y) * size * 4, (size - y) * size * 4), y * size * 4);
    ctx.putImageData(img, 0, 0);
    icons[id] = canvas.toDataURL('image/png');
    scene.remove(m);
  }
  renderer.setRenderTarget(null);
  renderer.setClearColor(0x000000, prevClear);
  rt.dispose();
  return icons;
}
