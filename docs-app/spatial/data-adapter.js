// V6.2 Spatial data adapter — read-only projection of Canonical Runtime data.
// Sources are the SAME classic-script globals already loaded by docs-app/index.html:
//   DOOR_REGISTRY, HINTS, HINT_BY_FIELD  (hints.js → globalThis.*)
//   MODULE_LIBRARY                     (library-v2.js → top-level const, global lexical scope)
// No duplicate registries, no writes, no synthetic relationships.
// module.type[] → door.type means APPLICABILITY to a project type, not ownership.

// Bare-identifier reads cover both globalThis.* props and top-level const/let
// lexical bindings from classic scripts (MODULE_LIBRARY is the latter).
// Function() resolves in global scope, which includes the global lexical
// environment shared by classic scripts and ES modules.
const _readGlobal = (typeof Function === 'function')
  ? new Function('n', 'try { return (typeof globalThis !== "undefined" && globalThis[n] !== undefined) ? globalThis[n] : eval(n); } catch (e) { return undefined; }')
  : () => undefined;
function readGlobal(name) { return _readGlobal(name); }

export const DOOR_REGISTRY = Array.isArray(readGlobal('DOOR_REGISTRY')) ? readGlobal('DOOR_REGISTRY') : [];
export const HINTS = Array.isArray(readGlobal('HINTS')) ? readGlobal('HINTS') : [];
export const HINT_BY_FIELD = readGlobal('HINT_BY_FIELD') || {};
export const MODULE_LIBRARY = readGlobal('MODULE_LIBRARY') || null;

export const PROJECT_TYPES = (MODULE_LIBRARY && MODULE_LIBRARY.project_types) || {};
export const LIB_META = (MODULE_LIBRARY && MODULE_LIBRARY.meta) || {};

export function doorByType(letter) {
  return DOOR_REGISTRY.find(d => d.type === letter) || null;
}
export function doorIdByType(letter) {
  const d = doorByType(letter);
  return d ? d.id : null;
}

// required / conditional / optional — ONLY from explicit canonical metadata.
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

// Explicit applicability links: module.type[] letters → door ids.
export function moduleDoorLinks(mod) {
  const types = Array.isArray(mod.type) ? mod.type : [];
  const doorIds = [];
  for (const t of types) {
    const did = doorIdByType(t);
    if (did && !doorIds.includes(did)) doorIds.push(did);
  }
  return { doorIds, unassigned: doorIds.length === 0 };
}

// Canonical graph. Core = visual anchor only (non-canonical, edgeless).
export function buildCanonicalGraph() {
  const nodes = [];
  const edges = [];

  nodes.push({
    id: 'core', label: 'SARCOPHAGUS CORE', category: 'core',
    sub: 'визуальный якорь · не каноническая сущность',
    color: '#d8ad59', record: null, hint: null, reqClass: null, doorIds: []
  });

  for (const d of DOOR_REGISTRY) {
    const ptype = PROJECT_TYPES[d.type] || '';
    nodes.push({
      id: d.id, label: d.title, category: 'door',
      sub: `${d.short} · тип ${d.type}${ptype ? ' — ' + ptype : ''}`,
      color: '#e8c877', record: d, hint: null, reqClass: null,
      doorIds: [d.id], doorType: d.type
    });
  }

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
      record: m, hint, reqClass, doorIds, unassigned
    });
    for (const did of doorIds) {
      edges.push({ from: m.id, to: did, kind: 'applies', reqClass });
    }
  }

  if (unassignedCount > 0) {
    nodes.push({
      id: 'unassigned', label: 'UNASSIGNED', category: 'group',
      sub: `${unassignedCount} модулей без явной привязки к типам проектов`,
      color: '#6b6558', record: null, hint: null, reqClass: null, doorIds: []
    });
    for (const n of nodes) {
      if (n.category === 'module' && n.unassigned) edges.push({ from: n.id, to: 'unassigned', kind: 'group' });
    }
  }

  return { nodes, edges, stats: { modules: modules.length, doors: DOOR_REGISTRY.length, unassigned: unassignedCount } };
}

// ---------- Search index (real IDs, names, descriptions, fields, hint text) ----------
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
      push(n.id, 'module', n.id, 10);
      push(n.id, 'module', m.id, 10);
      push(n.id, 'module', n.label, 10);
      push(n.id, 'module', m.name, 10);
      push(n.id, 'module', m.description, 6);
      push(n.id, 'module', (m.fields || []).join(' '), 5);
      push(n.id, 'module', (m.source || []).join(' '), 4);
      push(n.id, 'module', m.example || '', 4);
      push(n.id, 'module', m.template || '', 3);
      push(n.id, 'module', n.reqClass, 3);
      push(n.id, 'module', n.sub, 4);
      const h = n.hint;
      if (h) {
        push(n.id, 'hint', h.field, 4);
        push(n.id, 'hint', h.description, 5);
        (h.examples || []).forEach(ex => push(n.id, 'hint', ex, 3));
        if (h.nextDoor) {
          const nd = DOOR_REGISTRY.find(x => x.id === h.nextDoor);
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

export function searchIndex(index, query, limit = 8) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const hits = [];
  for (const entry of index) {
    if (!terms.every(t => entry.text.includes(t))) continue;
    hits.push({ nodeId: entry.nodeId, kind: entry.kind, score: entry.boost + (entry.text.startsWith(q) ? 5 : 0) });
  }
  const best = new Map();
  for (const h of hits) {
    const cur = best.get(h.nodeId);
    if (!cur || h.score > cur.score) best.set(h.nodeId, h);
  }
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}
