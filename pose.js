// Poses live on a side-view plane: 200 units wide, facing right, floor at y=184.
// hip, hand and foot are joints (wrist and ankle). lean tilts the pelvis forward, curl bends the spine, nod bends the neck.
// knee and elbow set the bend direction: 1, -1, or 0 for a straight limb.
// A `free` limb swings by joint angle; the others follow a planted or gripped point.
export const LEN = { torso: 43.5, arm: [22, 22.8], leg: [37.4, 42.6] };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const angle = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const polar = (p, ang, len) => [p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len];
const lerpAngle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

export const shoulder = p => {
  const a = (p.lean + (p.curl ?? 0) / 2) * Math.PI / 180;
  return [p.hip[0] + Math.sin(a) * LEN.torso, p.hip[1] - Math.cos(a) * LEN.torso];
};

export function joint(a, b, [l1, l2], side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 0.001, l1 + l2);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), off = side * Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return [a[0] + (dx * along + dy * off) / d, a[1] + (dy * along - dx * off) / d];
}

function swing(rootA, endA, rootB, endB, root, len, side, t) {
  const midA = joint(rootA, endA, len, side), midB = joint(rootB, endB, len, side);
  const mid = polar(root, lerpAngle(angle(rootA, midA), angle(rootB, midB), t), len[0]);
  return polar(mid, lerpAngle(angle(midA, endA), angle(midB, endB), t), len[1]);
}

export function pose(ex, t) {
  if (t < 0) {
    const p = pose(ex, -t);
    return { ...p, foot: p.foot2, foot2: p.foot, toe: p.toe2, toe2: p.toe, hand: p.hand2, hand2: p.hand };
  }
  const { a, b, knee = 1, elbow = -1, free, toe = [12, 0] } = ex.move;
  const num = (key, def = 0) => lerp(a[key] ?? def, b[key] ?? def, t);
  const p = { hip: lerp2(a.hip, b.hip, t), lean: num('lean'), curl: num('curl'), nod: num('nod'), knee, elbow };
  p.shoulder = shoulder(p);
  p.foot = free === 'leg' ? swing(a.hip, a.foot, b.hip, b.foot, p.hip, LEN.leg, knee, t) : lerp2(a.foot, b.foot, t);
  p.toe = lerpAngle(angle([0, 0], a.toe ?? toe), angle([0, 0], b.toe ?? toe), t);
  p.foot2 = b.foot2 ? lerp2(a.foot2 ?? a.foot, b.foot2, t) : p.foot;
  p.toe2 = b.foot2 ? lerpAngle(angle([0, 0], a.toe2 ?? toe), angle([0, 0], b.toe2 ?? toe), t) : p.toe;
  p.hand = a.hand === 'head' ? null
    : free === 'arm' ? swing(shoulder(a), a.hand, shoulder(b), b.hand, p.shoulder, LEN.arm, elbow, t) : lerp2(a.hand, b.hand, t);
  p.hand2 = a.hand2 ? lerp2(a.hand2, b.hand2, t) : p.hand;
  return p;
}

// One repetition: move, short hold, return, short hold. Below zero means the other side.
export function phase(ms, { period = 3200, turns } = {}) {
  if (turns && Math.floor(ms / period) % 2) return -phase(ms, { period });
  const x = (ms % period) / period;
  const ease = u => u * u * (3 - 2 * u);
  if (x < 0.4) return ease(x / 0.4);
  if (x < 0.5) return 1;
  if (x < 0.9) return 1 - ease((x - 0.5) / 0.4);
  return 0;
}
