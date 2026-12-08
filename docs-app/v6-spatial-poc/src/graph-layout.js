// V6.1 deterministic 3D layout for the canonical graph.
// Core at origin → 4 doors on a ring → modules clustered outward from
// the centroid of their explicitly-linked doors. No semantic inference:
// a module's position derives ONLY from its module.type[] → door links.

const DOOR_RADIUS = 15;
const MODULE_RADIUS = 26;
const UNASSIGNED_POS = { x: 0, y: -4, z: 30 };

// Stable hash → [0,1) for deterministic jitter
function hash01(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function layoutGraph(graph) {
  const pos = {};
  const doors = graph.nodes.filter(n => n.category === 'door');
  const modules = graph.nodes.filter(n => n.category === 'module');
  const groups = graph.nodes.filter(n => n.category === 'group');

  pos['core'] = { x: 0, y: 0, z: 0 };

  // Doors evenly on a ring, starting at top (+Z toward camera)
  doors.forEach((d, i) => {
    const a = (i / doors.length) * Math.PI * 2 - Math.PI / 2;
    pos[d.id] = {
      x: Math.cos(a) * DOOR_RADIUS,
      y: Math.sin(a * 2) * 2.5,          // slight vertical wave
      z: Math.sin(a) * DOOR_RADIUS
    };
  });

  // Modules: centroid of linked doors, pushed outward + deterministic jitter.
  // Multi-door modules sit between their doors; single-door modules extend outward.
  for (const m of modules) {
    const linked = (m.doorIds || []).map(id => pos[id]).filter(Boolean);
    if (m.unassigned || linked.length === 0) {
      pos[m.id] = {
        x: UNASSIGNED_POS.x + (hash01(m.id) - 0.5) * 8,
        y: UNASSIGNED_POS.y + (hash01(m.id + 'y') - 0.5) * 4,
        z: UNASSIGNED_POS.z + (hash01(m.id + 'z') - 0.5) * 4
      };
      continue;
    }
    const cx = linked.reduce((s, p) => s + p.x, 0) / linked.length;
    const cy = linked.reduce((s, p) => s + p.y, 0) / linked.length;
    const cz = linked.reduce((s, p) => s + p.z, 0) / linked.length;
    const len = Math.hypot(cx, cy, cz) || 1;
    const out = MODULE_RADIUS / DOOR_RADIUS; // ~1.73× farther out
    const jx = (hash01(m.id + 'x') - 0.5) * 5;
    const jy = (hash01(m.id + 'y') - 0.5) * 3;
    const jz = (hash01(m.id + 'z') - 0.5) * 5;
    pos[m.id] = {
      x: cx * out + jx,
      y: cy * out + jy,
      z: cz * out + jz
    };
  }

  // Groups (e.g. Unassigned) — arc below the ring
  groups.forEach((g, i) => {
    const a = Math.PI / 2 + (i - (groups.length - 1) / 2) * 0.5;
    pos[g.id] = {
      x: Math.cos(a) * 20,
      y: -6 - i * 2,
      z: Math.sin(a) * 20 + 8
    };
  });

  return pos;
}
