// Draws a rigged athlete in the poses of pose.js. One canvas moves to wherever the live figure is shown.
import * as T from './three.js';
import { pose } from './pose.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const X = V(1, 0, 0), K = 0.0109;
const at = ([x, y], side = 0) => V(side, (184 - y) * K, (x - 100) * K);
const turn = deg => new T.Quaternion().setFromAxisAngle(X, deg * Math.PI / 180);
// The exercise mat shows the body area.
const MATS = { piernas: '#dcbf6c', pecho: '#de9d8b', espalda: '#8eacd4', brazos: '#b59fcd', abdomen: '#8cbd9f' }, MAT_WIDTH = 0.76;
const INK = '#2a2852', PINK = '#b8325e';

// Light to shade in one soft step.
const ramp = new T.DataTexture(Uint8Array.from({ length: 256 }, (_, i) => {
  const x = Math.min(1, Math.max(0, (i / 255 - 0.3) / 0.6));
  return 145 + 110 * x * x * (3 - 2 * x);
}), 256, 1, T.RedFormat);
ramp.needsUpdate = true;
const toon = (color, more) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...more });

// The mannequin has wider shoulders than the drawings in pose.js.
const WIDE = 1.08;

let renderer, scene, camera, sun, failed = false;
let who;

function setup() {
  renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(22, 1, 0.1, 50);
  scene.add(new T.HemisphereLight('#ffffff', '#c9c4e6', 1.6));
  sun = new T.DirectionalLight('#ffffff', 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.8, bottom: -1.6, near: 0.5, far: 9 });
  sun.shadow.bias = -0.001;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 2.5;
  const floor = new T.Mesh(new T.PlaneGeometry(8, 8), new T.ShadowMaterial({ opacity: 0.22, color: '#1d1b3a' }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.024;
  floor.receiveShadow = true;
  scene.add(sun, sun.target, floor);
}

// Plates and joints meet at points with different normals. One shared direction for each point keeps them closed.
const spot = p => p.map(v => v.toFixed(4)).join();
function directions(geos) {
  const all = {};
  for (const { attributes: { position: p, normal: n } } of geos) for (let i = 0; i < p.count; i++)
    (all[spot([p.getX(i), p.getY(i), p.getZ(i)])] ??= V(0, 0, 0)).add(V(n.getX(i), n.getY(i), n.getZ(i)));
  for (const key in all) all[key] = all[key].normalize().toArray();
  return all;
}
// Splits each triangle in four. The new points follow the curve of the surface, so the outline has no corners.
function smooth(geo, shared) {
  const old = geo.attributes, index = geo.index.array, Attribute = geo.index.constructor, names = Object.keys(old);
  const read = (name, i) => Array.from({ length: old[name].itemSize }, (_, k) => old[name].getComponent(i, k));
  const points = Array.from({ length: old.position.count }, (_, i) => Object.fromEntries(names.map(n => [n, read(n, i)])));
  const middles = new Map(), faces = [];
  const middle = (i, j) => {
    const key = i < j ? `${i}_${j}` : `${j}_${i}`;
    if (!middles.has(key)) {
      const a = points[i], b = points[j], mean = n => a[n].map((v, k) => (v + b[n][k]) / 2), p = mean('position'), up = [a, b].map(q => shared[spot(q.position)]);
      const lift = [a, b].map((q, e) => up[e].reduce((sum, n, k) => sum + (q.position[k] - p[k]) * n, 0));
      const normal = mean('normal'), long = Math.hypot(...normal) || 1, pull = {};
      for (const q of [a, b]) q.skinIndex.forEach((bone, k) => { pull[bone] = (pull[bone] ?? 0) + q.skinWeight[k]; });
      const top = Object.entries(pull).sort((x, y) => y[1] - x[1]).slice(0, 4), sum = top.reduce((n, [, w]) => n + w, 0);
      while (top.length < 4) top.push([0, 0]);
      points.push({
        normal: normal.map(n => n / long),
        position: p.map((v, k) => v + (lift[0] * up[0][k] + lift[1] * up[1][k]) / 4),
        skinIndex: top.map(([bone]) => Number(bone)), skinWeight: top.map(([, w]) => w / sum),
      });
      middles.set(key, points.length - 1);
    }
    return middles.get(key);
  };
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.subarray(i, i + 3), ab = middle(a, b), bc = middle(b, c), ca = middle(c, a);
    faces.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  for (const n of names) geo.setAttribute(n, new Attribute((n === 'skinIndex' ? Uint16Array : Float32Array).from(points.flatMap(q => q[n])), old[n].itemSize));
  geo.setIndex(new Attribute(Uint32Array.from(faces), 1));
}

const fingers = ['thumb', 'index', 'middle', 'ring', 'pinky'];
async function load() {
  const root = (await new T.GLTFLoader().loadAsync(new URL('maniqui.glb', import.meta.url).href)).scene, bones = {}, rest = {}, meshes = [];
  root.updateMatrixWorld(true);
  root.traverse(o => {
    if (o.isBone) {
      bones[o.name] = o;
      rest[o.name] = { local: o.quaternion.clone(), place: o.position.clone(), world: o.getWorldQuaternion(new T.Quaternion()), pos: o.getWorldPosition(V()) };
    }
    if (o.isMesh) meshes.push(o);
  });
  const shared = directions(meshes.map(o => o.geometry));
  for (const o of meshes) {
    smooth(o.geometry, shared);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    o.material = toon(o.material.name === 'juntas' ? INK : '#e9e8f2');
  }
  scene.add(root);
  return { root, bones, rest };
}

const basis = (d, f) => {
  const x = d.clone().normalize(), y = f.clone().addScaledVector(x, -f.dot(x)).normalize();
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, V().crossVectors(x, y)));
};
function setWorld(bone, q) {
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
  bone.updateMatrixWorld(true);
}
const place = bone => bone.getWorldPosition(V());

// Two bones from root to target. `bend` points where the middle joint goes.
function limb(upper, lower, end, target, bend, d0, f0, sign) {
  const { bones: B, rest: R } = who, a = place(B[upper]);
  const l1 = R[upper].pos.distanceTo(R[lower].pos), l2 = R[lower].pos.distanceTo(R[end].pos);
  const line = target.clone().sub(a), d = Math.min(line.length(), (l1 + l2) * 0.999);
  line.normalize();
  const pole = bend.clone().addScaledVector(line, -bend.dot(line)).normalize();
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const mid = a.clone().addScaledVector(line, along).addScaledVector(pole, off), tip = a.clone().addScaledVector(line, d);
  const undo = basis(d0, f0).invert(), face = pole.clone().multiplyScalar(sign);
  for (const [name, from, to] of [[upper, a, mid], [lower, mid, tip]])
    setWorld(B[name], basis(to.clone().sub(from), face).multiply(undo).multiply(R[name].world));
}

const inPlane = (from, to, side) => { // Same convention as joint() in pose.js, in 3D.
  const dz = to.z - from.z, dy = from.y - to.y;
  return V(0, dz, dy).multiplyScalar(side || 1).normalize();
};

function apply(ex, t) {
  const p = pose(ex, t), m = ex.move, { bones: B, rest: R } = who;
  for (const n in B) { B[n].quaternion.copy(R[n].local); B[n].position.copy(R[n].place); }
  const hips = R.thigh_l.pos.clone().add(R.thigh_r.pos).multiplyScalar(0.5), tilt = turn(p.lean);
  B.pelvis.position.copy(B.pelvis.parent.worldToLocal(at(p.hip).add(R.pelvis.pos.clone().sub(hips).applyQuaternion(tilt))));
  setWorld(B.pelvis, tilt.multiply(R.pelvis.world));
  ['spine_01', 'spine_02', 'spine_03'].forEach((n, i) => setWorld(B[n], turn(p.lean + p.curl * (i + 1) / 3).multiply(R[n].world)));
  setWorld(B.neck_01, turn(p.lean + p.curl + p.nod / 2).multiply(R.neck_01.world));
  setWorld(B.Head, turn(p.lean + p.curl + p.nod).multiply(R.Head.world));

  for (const s of [1, -1]) {
    const side = s > 0 ? '_l' : '_r', out = V(s, 0, 0), foot = s > 0 ? p.foot2 : p.foot, toe = s > 0 ? p.toe2 : p.toe;
    const ankle = at(foot, s * (m.stance ?? 0.11)), hip = place(B['thigh' + side]);
    // The sole stays on the mat.
    ankle.y = Math.max(ankle.y, R['foot' + side].pos.y * Math.cos(toe));
    limb('thigh' + side, 'calf' + side, 'foot' + side, ankle,
      inPlane(hip, ankle, p.knee).addScaledVector(out, m.kneeOut ?? 0.12), V(0, -1, 0), V(0, 0, 1), 1);
    const deg = toe * 180 / Math.PI;
    setWorld(B['foot' + side], turn(deg).multiply(R['foot' + side].world));
    if (deg > 15 && deg < 85) setWorld(B['ball' + side], R['ball' + side].world.clone());

    const root = place(B['upperarm' + side]);
    const grip = s > 0 ? p.hand2 : p.hand;
    let wrist, bend;
    if (grip) {
      wrist = at(grip, s * (m.reach ?? 0.19) * (m.band || !['floor', 'fold', 'hip'].includes(m.palm) ? WIDE : 1));
      if (p.elbow) bend = inPlane(root, wrist, p.elbow).addScaledVector(out, m.flare ?? 0.25);
      else {
        // A straight arm keeps its length and only aims at the hand, so the elbow never pops out.
        const reach = R['upperarm' + side].pos.distanceTo(R['hand' + side].pos) * 0.985;
        wrist = root.clone().addScaledVector(wrist.sub(root).normalize(), reach);
        bend = out.clone();
      }
    } else {
      wrist = B.Head.localToWorld(B.Head.worldToLocal(place(B.Head))).add(V(s * 0.19, 0.09, -0.02).applyQuaternion(turn(p.lean + p.curl + p.nod)));
      bend = V(s, 0, 0).add(V(0, 0, 0.35).applyQuaternion(turn(p.lean + p.curl)));
    }
    limb('upperarm' + side, 'lowerarm' + side, 'hand' + side, wrist, bend, V(s, 0, 0), V(0, 0, 1), -1);
    const hand = B['hand' + side];
    // Where the fingers and the palm point: flat on the floor, folded under the head, around the head, or on the hips.
    const head = turn(p.lean + p.curl + p.nod);
    const [tips, palm] = !grip ? [V(-s * 0.4, 0.15, -1).applyQuaternion(head), V(-s, 0, -0.4).applyQuaternion(head)]
      : { floor: [V(s * -0.12, 0, 1), V(0, -1, 0)], fold: [V(-s, 0, 0.25), V(0, -1, 0)], hip: [V(-s * 0.12, -0.35, 1), V(-s, -0.1, -0.12)] }[m.palm] ?? [];
    if (tips) setWorld(hand, basis(tips, palm).multiply(basis(V(s, 0, 0), V(0, -1, 0)).invert()).multiply(R['hand' + side].world));
    else if (m.palm) {
      const axis = place(hand).sub(place(B['lowerarm' + side])).normalize();
      setWorld(hand, new T.Quaternion().setFromAxisAngle(axis, s * m.palm * Math.PI / 180).multiply(hand.getWorldQuaternion(new T.Quaternion())));
    }
    const fist = m.palm === 'floor' || m.palm === 'fold' ? 4 : m.band && !m.band.from ? 72 : p.hand ? 18 : 30;
    const axis = V(0, 0, 1);
    for (const f of fingers) for (const i of ['01', '02', '03']) {
      const n = `${f}_${i}${side}`;
      if (!B[n] || (f === 'thumb' && i === '01')) continue;
      const up = R[B[n].parent.name].world, bendBy = new T.Quaternion().setFromAxisAngle(axis, -s * (f === 'thumb' ? fist * 0.4 : fist) * Math.PI / 180);
      B[n].quaternion.copy(up.clone().invert().multiply(bendBy).multiply(up).multiply(R[n].local));
    }
  }
  who.root.updateMatrixWorld(true);
}

let kit, kitFor;
const rod = (r, color) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 14), toon(color)); m.castShadow = true; return m; };
function span(mesh, a, b, r = 1) {
  const d = b.clone().sub(a), l = Math.max(0.001, d.length());
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(V(0, 1, 0), d.divideScalar(l));
  mesh.scale.set(r, l, r);
}
function props(ex, [lo, hi]) {
  if (kitFor === ex.id) return;
  kitFor = ex.id;
  if (kit) { scene.remove(kit); kit.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  kit = new T.Group();
  const mat = new T.Mesh(new T.BoxGeometry(MAT_WIDTH, 0.018, hi - lo), toon(MATS[ex.area] ?? '#f4f4f8'));
  mat.position.set(0, -0.014, (lo + hi) / 2);
  mat.receiveShadow = true;
  kit.add(mat);
  const m = ex.move, WOOD = '#ffffff';
  if (m.chair) {
    const box = (w, h, d, x, y, z) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), toon(WOOD)); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; kit.add(b); };
    const wide = m.stool ? 0.5 : 0.68, legs = [wide / 2 - 0.03, 0.03 - wide / 2], [edge, dir] = m.chair, z = (edge - 100) * K, top = 0.46;
    box(wide, 0.05, 0.44, 0, top - 0.025, z + dir * 0.22);
    for (const x of legs) for (const f of [0.03, 0.41]) box(0.04, top - 0.04, 0.04, x, (top - 0.04) / 2, z + dir * f);
    if (!m.stool) box(wide, 0.22, 0.04, 0, 0.82, z + dir * 0.43);
    if (!m.stool) for (const x of legs) box(0.04, 0.5, 0.04, x, 0.68, z + dir * 0.43);
  }
  if (m.band) {
    kit.bands = Array.from({ length: 9 }, () => rod(1, PINK));
    kit.add(...kit.bands);
    const p = at(m.band.to === 'back' ? [0, 0] : m.band.to), post = (a, b) => { const r = rod(1, INK); span(r, a, b, 0.022); kit.add(r); };
    if (m.post === 'bar') post(p.clone().add(V(-0.35, 0.02, 0)), p.clone().add(V(0.35, 0.02, 0)));
    if (m.post === 'pole') post(V(0, 0, p.z), V(0, 0.35, p.z));
    if (m.post === 'frame') for (const x of [-1, 1].map(s => s * m.band.wide * WIDE)) post(V(x, 0, p.z), V(x, p.y + 0.25, p.z));
  }
  scene.add(kit);
}
function stretch(ex, t) {
  const { band } = ex.move, { bones: B } = who;
  if (!band) return;
  const wide = WIDE, runs = [], ends = [];
  for (const s of [1, -1]) {
    const side = s > 0 ? '_l' : '_r';
    const from = band.from ? place(t < 0 ? B.foot_l : B.foot_r).lerp(place(t < 0 ? B.ball_l : B.ball_r), 0.1) : place(B['middle_01' + side]).lerp(place(B['hand' + side]), 0.15);
    if (band.to === 'back') {
      // Over the shoulder blades, then down the outer side of each arm.
      const back = B.spine_03.getWorldQuaternion(new T.Quaternion()).multiply(who.rest.spine_03.world.clone().invert());
      const beside = (bone, off, up = 0) => place(B[bone + side]).add(V(s * off * wide * wide, up * wide, 0));
      ends.push(V(s * 0.1, 0, -0.15 * wide).applyQuaternion(back).add(place(B.spine_03).lerp(place(B.neck_01), 0.45)));
      runs.push([ends.at(-1), beside('upperarm', 0.115, 0.06), beside('lowerarm', 0.085), beside('hand', 0.05), from]);
    } else {
      ends.push(at(band.to, s * wide * (band.wide ?? (ex.move.post ? 0.02 : 0.11))));
      runs.push([from, ends.at(-1)]);
    }
  }
  if (band.to === 'back' || !ex.move.post) runs.push(ends);
  const pieces = runs.flatMap(run => run.slice(1).map((p, i) => [run[i], p, run.reduce((n, q, k) => k ? n + q.distanceTo(run[k - 1]) : 0, 0)]));
  kit.bands.forEach((piece, i) => {
    piece.visible = !!pieces[i];
    if (pieces[i]) span(piece, pieces[i][0], pieces[i][1], Math.min(0.018, Math.max(0.0085, 0.011 / pieces[i][2])));
  });
}

// A square window that holds every moment of the move, seen from the usual side.
const TIP = 0.2, axes = yaw => {
  const a = yaw * Math.PI / 180, back = V(-Math.cos(a) * Math.cos(TIP), Math.sin(TIP), Math.sin(a) * Math.cos(TIP));
  const right = V(0, 1, 0).cross(back).normalize();
  return { back, right, up: back.clone().cross(right) };
};
const frames = {};
function frame(ex) {
  if (!frames[ex.id]) {
    const { right, up } = axes(YAW), box = [9, -9, 9, -9], mat = [9, -9], m = ex.move;
    const add = (p, r) => {
      const x = p.dot(right), y = p.dot(up);
      box[0] = Math.min(box[0], x - r); box[1] = Math.max(box[1], x + r); box[2] = Math.min(box[2], y - r); box[3] = Math.max(box[3], y + r);
    };
    for (const t of [0, 0.5, 1]) {
      apply(ex, t);
      for (const n in who.bones) { const { z } = place(who.bones[n]); mat[0] = Math.min(mat[0], z - 0.12); mat[1] = Math.max(mat[1], z + 0.12); }
      for (const n in who.bones) add(place(who.bones[n]), n === 'Head' ? 0.25 : /hand|_03_|foot|ball/.test(n) ? 0.05 : /pelvis|spine|thigh/.test(n) ? 0.13 : 0.07);
    }
    const spare = Math.max(0, 1.05 - mat[1] + mat[0]) / 2;
    mat[0] -= spare; mat[1] += spare;
    for (const z of mat) for (const x of [-MAT_WIDTH / 2, MAT_WIDTH / 2]) add(V(x, 0, z), 0.01);
    if (m.post) add(at(m.band.to), 0.12);
    if (m.chair) for (const x of m.stool ? [-0.25, 0.25] : [-0.34, 0.34]) for (const d of [0, 0.44]) for (const y of [0, m.stool ? 0.46 : 0.93]) add(V(x, y, (m.chair[0] - 100) * K + m.chair[1] * d), 0.02);
    const size = Math.max(1.45, box[1] - box[0], box[3] - box[2]) * 1.16;
    // Centered sideways, with the lowest point near the bottom, so all the figures stand on one line.
    frames[ex.id] = { size, mat, aim: right.clone().multiplyScalar((box[0] + box[1]) / 2).addScaledVector(up, box[2] - size * 0.06 + size / 2) };
  }
  return frames[ex.id];
}

const canvas = () => renderer.domElement;
export const YAW = 38;
export function draw(host, ex, t, { yaw = YAW, size, color = PINK } = {}) {
  if (failed) return false;
  if (!who) { prepare(); return false; }
  if (host && canvas().parentNode !== host) { document.querySelector('.figure.live')?.classList.remove('live'); host.append(canvas()); host.classList.add('live'); }
  const w = size ?? Math.round(host.clientWidth), h = size ?? Math.round(host.clientHeight);
  if (!w || !h) return true;
  const px = renderer.getPixelRatio();
  if (canvas().width !== Math.floor(w * px) || canvas().height !== Math.floor(h * px)) renderer.setSize(w, h, false);
  const f = frame(ex);
  props(ex, f.mat);
  apply(ex, t);
  stretch(ex, t);
  kit.bands?.forEach(piece => piece.material.color.set(color));
  const far = f.size * Math.max(1, h / w) / 2 / Math.tan(11 * Math.PI / 180);
  camera.aspect = w / h;
  camera.position.copy(f.aim).addScaledVector(axes(yaw).back, far);
  camera.lookAt(f.aim);
  camera.updateProjectionMatrix();
  sun.position.set(-2.2, 4.2, f.aim.z + 2);
  sun.target.position.set(0, 0.4, f.aim.z);
  renderer.render(scene, camera);
  return true;
}

let loading;
export function prepare() {
  return loading ??= (async () => {
    try {
      if (!renderer) setup();
      who = await load();
    } catch (err) {
      // No WebGL or no model: the saved pictures stay on screen.
      console.warn('3D:', err.message);
      if (!renderer) failed = true;
      else setTimeout(() => { loading = null; }, 5000);
    }
  })();
}
export const shot = () => canvas();
