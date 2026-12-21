import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const VC_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });

const _c = new THREE.Color();
// Bake a mesh into a non-indexed geometry with position/normal/color, transformed by m.
function bake(mesh, m) {
  let g = mesh.geometry;
  g = g.index ? g.toNonIndexed() : g.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (!g.attributes.normal) g.computeVertexNormals();
  g.applyMatrix4(m);
  const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  _c.copy(mat.color || _c.set('#ffffff'));
  if (mesh.userData.colorMul) _c.multiplyScalar(mesh.userData.colorMul);
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// Merge all meshes under root (relative to root), optionally filtered. Returns geometry or null.
export function mergeUnder(root, filter = () => true, stop = null) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const geos = [];
  const m = new THREE.Matrix4();
  const walk = (o) => {
    if (o !== root && stop && stop(o)) return;
    if (o.isMesh && filter(o)) { m.multiplyMatrices(inv, o.matrixWorld); geos.push(bake(o, m)); }
    for (const c of o.children) walk(c);
  };
  walk(root);
  if (!geos.length) return null;
  return mergeGeometries(geos, false);
}

// Turn a character group (with userData.parts) into a light-weight rig: body mesh + limb meshes.
export function rigCharacter(src, material = VC_MAT) {
  const parts = src.userData.parts;
  const limbs = [...parts.legs, ...parts.arms];
  const rig = new THREE.Group();
  const scale = src.scale.x;
  src.scale.set(1, 1, 1);
  src.updateMatrixWorld(true);
  const bodyGeo = mergeUnder(src, () => true, o => limbs.includes(o));
  const body = new THREE.Mesh(bodyGeo, material); body.castShadow = true;
  const inner = new THREE.Group(); inner.scale.setScalar(scale); rig.add(inner);
  inner.add(body);
  const out = { legs: [], arms: [] };
  for (const l of limbs) {
    const pivot = new THREE.Group(); pivot.position.copy(l.position); pivot.rotation.copy(l.rotation);
    const geo = mergeUnder(l);
    const mesh = new THREE.Mesh(geo, material); mesh.castShadow = true;
    pivot.add(mesh); inner.add(pivot);
    (parts.legs.includes(l) ? out.legs : out.arms).push(pivot);
  }
  rig.userData.parts = out;
  rig.userData.body = inner;
  rig.userData.height = src.userData.height;
  return rig;
}
