// V6.2 deterministic 3D layout for the canonical graph (band viewport variant).
// Core at origin → doors on a horizontal ring (X-Z plane, reads as a wide arc
// from the front camera) → modules outward from linked-door centroid.
// module.type[] → door.type = applicability only; layout derives solely from it.

const DOOR_RADIUS = 13;
const MODULE_RADIUS = 23;
const UNASSIGNED_POS = { x: 0, y: -3, z: 26 };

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

  // Doors on a shallow arc in X-Z plane (front = +Z toward camera)
  doors.forEach((d, i) => {
    const a = (i / doors.length) * Math.PI * 2 - Math.PI / 2;
    pos[d.id] = {
      x: Math.cos(a) * DOOR_RADIUS,
      y: Math.sin(a * 2) * 1.6,
      z: Math.sin(a) * DOOR_RADIUS * 0.55   // compressed depth → wide band fit
    };
  });

  for (const m of modules) {
    const linked = (m.doorIds || []).map(id => pos[id]).filter(Boolean);
    if (m.unassigned || linked.length === 0) {
      pos[m.id] = {
        x: UNASSIGNED_POS.x + (hash01(m.id) - 0.5) * 7,
        y: UNASSIGNED_POS.y + (hash01(m.id + 'y') - 0.5) * 3,
        z: UNASSIGNED_POS.z + (hash01(m.id + 'z') - 0.5) * 3
      };
      continue;
    }
    const cx = linked.reduce((s, p) => s + p.x, 0) / linked.length;
    const cy = linked.reduce((s, p) => s + p.y, 0) / linked.length;
    const cz = linked.reduce((s, p) => s + p.z, 0) / linked.length;
    const out = MODULE_RADIUS / DOOR_RADIUS;
    pos[m.id] = {
      x: cx * out + (hash01(m.id + 'x') - 0.5) * 4,
      y: cy * out + (hash01(m.id + 'y') - 0.5) * 2.5,
      z: cz * out + (hash01(m.id + 'z') - 0.5) * 4
    };
  }

  groups.forEach((g, i) => {
    pos[g.id] = { x: (i - (groups.length - 1) / 2) * 10, y: -5, z: 24 };
  });

  return pos;
}
