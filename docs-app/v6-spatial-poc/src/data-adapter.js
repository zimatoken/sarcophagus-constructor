// V6.1 Data Adapter — read-only projection of Canonical Runtime contracts.
// Sources (loaded as classic scripts in index.html, bridged via window.__CANON):
//   DOOR_REGISTRY  — docs-app/hints.js  (4 doors: id, type, title, short)
//   HINTS          — docs-app/hints.js  (field hints: field, description, examples, nextDoor)
//   MODULE_LIBRARY — docs-app/library-v2.js (30 modules + meta + project_types)
// NO writes, NO synthetic relationships. Module→door edges come ONLY from
// module.type[] letters mapped to door.type (explicit machine-readable metadata).

const CANON = (typeof window !== 'undefined' && window.__CANON) ? window.__CANON : {};

export const DOOR_REGISTRY = Array.isArray(CANON.DOOR_REGISTRY) ? CANON.DOOR_REGISTRY : [];
export const HINTS = Array.isArray(CANON.HINTS) ? CANON.HINTS : [];
export const HINT_BY_FIELD = CANON.HINT_BY_FIELD || {};
export const MODULE_LIBRARY = CANON.MODULE_LIBRARY || null;

export const PROJECT_TYPES = (MODULE_LIBRARY && MODULE_LIBRARY.project_types) || {};
export const LIB_META = (MODULE_LIBRARY && MODULE_LIBRARY.meta) || {};

// door type letter ('A'..'D') → door record
export function doorByType(letter) {
  return DOOR_REGISTRY.find(d => d.type === letter) || null;
}
export function doorIdByType(letter) {
  const d = doorByType(letter);
  return d ? d.id : null;
}

// Required / conditional / optional classification — ONLY from explicit metadata:
//   required    : module.required === true OR id ∈ meta.required_modules
//   conditional : id ∈ meta.conditional_required OR module.conditional_required_for non-empty
//   optional    : everything else
export function moduleRequirement(mod) {
  const id = mod.id;
  const reqModules = Array.isArray(LIB_META.required_modules) ? LIB_META.required_modules : [];
  const condMap = LIB_META.conditional_required || {};
  if (mod.required === true || reqModules.includes(id)) return 'required';
  if (Object.prototype.hasOwnProperty.call(condMap, id) ||
      (Array.isArray(mod.conditional_required_for) && mod.conditional_required_for.length > 0)) {
    return 'conditional';
  }
  return 'optional';
}

// Explicit door links for a module: module.type[] letters → door ids.
// Returns { doorIds: [...], unassigned: bool }.
export function moduleDoorLinks(mod) {
  const types = Array.isArray(mod.type) ? mod.type : [];
  const doorIds = [];
  for (const t of types) {
    const did = doorIdByType(t);
    if (did && !doorIds.includes(did)) doorIds.push(did);
  }
  return { doorIds, unassigned: doorIds.length === 0 };
}

// Build the canonical graph: nodes + edges.
// Node: { id, label, category, sub, color, record, hint, reqClass, doorIds }
// Edge: { from, to, kind }  kind: 'applies' (module→door, from module.type[])
// Core node is a VISUAL ANCHOR ONLY — not a canonical entity, has no edges.
export function buildCanonicalGraph() {
  const nodes = [];
  const edges = [];

  // Core — visual navigation anchor (explicitly non-canonical)
  nodes.push({
    id: 'core', label: 'SARCOPHAGUS CORE', category: 'core',
    sub: 'визуальный якорь · не каноническая сущность',
    color: '#d8ad59', record: null, hint: null, reqClass: null, doorIds: []
  });

  // Doors — real DOOR_REGISTRY records
  for (const d of DOOR_REGISTRY) {
    const ptype = PROJECT_TYPES[d.type] || '';
    nodes.push({
      id: d.id, label: d.title, category: 'door',
      sub: `${d.short} · тип ${d.type}${ptype ? ' — ' + ptype : ''}`,
      color: '#e8c877', record: d, hint: null, reqClass: null,
      doorIds: [d.id], doorType: d.type
    });
  }

  // Modules — real MODULE_LIBRARY.modules records
  const modules = (MODULE_LIBRARY && Array.isArray(MODULE_LIBRARY.modules)) ? MODULE_LIBRARY.modules : [];
  let unassignedCount = 0;
  for (const m of modules) {
    const { doorIds, unassigned } = moduleDoorLinks(m);
    if (unassigned) unassignedCount++;
    const reqClass = moduleRequirement(m);
    const hint = HINT_BY_FIELD[m.id] || HINTS.find(h => h.field === m.id) || null;
    nodes.push({
      id: m.id, label: m.name, category: 'module',
      sub: `${m.id} · ${reqClass === 'required' ? 'обязательный' : reqClass === 'conditional' ? 'условный' : 'опциональный'}`,
      color: reqClass === 'required' ? '#f0d089' : reqClass === 'conditional' ? '#c9a86a' : '#8f8574',
      record: m, hint, reqClass, doorIds,
      unassigned
    });
    // Edges ONLY from explicit module.type[] → door.type mapping
    for (const did of doorIds) {
      edges.push({ from: m.id, to: did, kind: 'applies', reqClass });
    }
  }

  // Unassigned group node if any module lacks explicit door links
  if (unassignedCount > 0) {
    nodes.push({
      id: 'unassigned', label: 'UNASSIGNED', category: 'group',
      sub: `${unassignedCount} модулей без явной привязки к дверям`,
      color: '#6b6558', record: null, hint: null, reqClass: null, doorIds: []
    });
    for (const n of nodes) {
      if (n.category === 'module' && n.unassigned) edges.push({ from: n.id, to: 'unassigned', kind: 'group' });
    }
  }

  return { nodes, edges, stats: { modules: modules.length, doors: DOOR_REGISTRY.length, unassigned: unassignedCount } };
}

// ---------- Search index (real IDs, names, descriptions, field labels, hint text) ----------
export function buildSearchIndex(nodes) {
  const index = [];
  const push = (nodeId, kind, text, boost = 0) => {
    if (!text) return;
    index.push({ nodeId, kind, text: String(text).toLowerCase(), boost });
  };

  for (const n of nodes) {
    if (n.category === 'core') continue;
    if (n.category === 'door') {
      const d = n.record || {};
      push(n.id, 'door', n.id, 10);
      push(n.id, 'door', n.label, 10);
      push(n.id, 'door', d.short, 6);
      push(n.id, 'door', d.type, 6);
      push(n.id, 'door', PROJECT_TYPES[d.type], 6);
      push(n.id, 'door', n.sub, 4);
    } else if (n.category === 'module') {
      const m = n.record || {};
      push(n.id, 'module', n.id, 10);                       // "M06"
      push(n.id, 'module', m.id, 10);
      push(n.id, 'module', n.label, 10);                   // name
      push(n.id, 'module', m.name, 10);
      push(n.id, 'module', m.description, 6);
      push(n.id, 'module', (m.fields || []).join(' '), 5); // field labels
      push(n.id, 'module', (m.source || []).join(' '), 4);
      push(n.id, 'module', m.example || '', 4);
      push(n.id, 'module', m.template || '', 3);
      push(n.id, 'module', n.reqClass, 3);
      push(n.id, 'module', n.sub, 4);
      // hint text attached to this module
      const h = n.hint;
      if (h) {
        push(n.id, 'hint', h.field, 4);
        push(n.id, 'hint', h.description, 5);
        (h.examples || []).forEach(ex => push(n.id, 'hint', ex, 3));
        if (h.nextDoor) {
          const nd = doorByType(h.nextDoor.replace('door-', '')) || DOOR_REGISTRY.find(x => x.id === h.nextDoor);
          if (nd) push(n.id, 'hint', nd.title, 2);
        }
      }
    } else if (n.category === 'group') {
      push(n.id, 'group', n.id, 8);
      push(n.id, 'group', n.label, 8);
      push(n.id, 'group', n.sub, 4);
    }
  }
  return index;
}

// Simple ranked search: all query terms must appear (AND), ranked by boost.
export function searchIndex(index, query, limit = 8) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const hits = [];
  for (const entry of index) {
    if (!terms.every(t => entry.text.includes(t))) continue;
    hits.push({ nodeId: entry.nodeId, kind: entry.kind, score: entry.boost + (entry.text.startsWith(q) ? 5 : 0) });
  }
  // dedupe by nodeId keeping best score/kind
  const best = new Map();
  for (const h of hits) {
    const cur = best.get(h.nodeId);
    if (!cur || h.score > cur.score) best.set(h.nodeId, h);
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}
