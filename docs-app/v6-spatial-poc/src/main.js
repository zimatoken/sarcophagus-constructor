// V6.1 Spatial Shell — read-only projection of Canonical Runtime data.
// DOOR_REGISTRY + MODULE_LIBRARY + HINTS → 3D graph + floating panels.
// No network, no AI, no writes to canonical sources or persistent storage.
import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import {
  buildCanonicalGraph, buildSearchIndex, searchIndex,
  doorByType, PROJECT_TYPES, LIB_META, DOOR_REGISTRY
} from './data-adapter.js';
import { layoutGraph } from './graph-layout.js';

const BG = 0x0b0a08;
const GOLD = 0xd8ad59;
const CAM_HOME = { pos: new THREE.Vector3(0, 10, 34), target: new THREE.Vector3(0, 0, 0) };
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = window.matchMedia('(pointer: coarse)').matches;

const $ = id => document.getElementById(id);
const state = {
  mode: '3d', webgl: true, selected: null,
  view: 'doors',              // 'doors' (initial) | 'all' | 'doorsOnly'
  navFilter: 'all',            // 'all' | 'door' | 'module' | 'required' | 'conditional' | 'optional'
  revealedDoors: new Set(),    // door ids whose modules are expanded
  revealedGroups: new Set(),   // group ids expanded
  appearing: new Map(),        // nodeId → reveal timestamp (scale-in animation)
  focusAnim: null, downPos: null, hovered: null,
  nodeMeshes: new Map(), edgeLines: [], core: null,
  renderer: null, scene: null, camera: null, controls: null,
  graph: null, positions: null, searchIdx: null,
  svgNodes: new Map()
};

const REQ_LABEL = { required: 'обязательный', conditional: 'условный', optional: 'опциональный' };
const KIND_LABEL = { door: 'ДВЕРЬ', module: 'МОДУЛЬ', group: 'ГРУППА', hint: 'ПОДСКАЗКА' };

// ---------- boot ----------
async function init() {
  state.graph = buildCanonicalGraph();
  state.positions = layoutGraph(state.graph);
  state.searchIdx = buildSearchIndex(state.graph.nodes);
  renderStats();
  renderProjectTypes();
  renderFallback();           // SVG ready regardless of WebGL
  initWidgets();
  bindPanelDrag();
  bindSearch();
  bindNav();
  bindHeaderButtons();
  bindParallaxAndTilt();
  applyVisibility();

  try {
    init3D();
    applyVisibility(); // meshes now exist — enforce doors-only initial view
  } catch (err) {
    console.error('WebGL init failed:', err);
    state.webgl = false;
    enterFallback();
    bindUI();
    return;
  }
  bindUI();
  bindPointer3D();
}

function nodeById(id) { return state.graph.nodes.find(n => n.id === id); }
function edgesOf(id) {
  return state.graph.edges.filter(e => e.from === id || e.to === id);
}

function renderStats() {
  const s = state.graph.stats;
  const reqCount = state.graph.nodes.filter(n => n.reqClass === 'required').length;
  $('shell-stats').textContent =
    `${s.doors} двери · ${s.modules} модулей · ${reqCount} обяз. · ${s.unassigned} unassigned`;
}

// ---------- visibility / disclosure ----------
function moduleVisible(n) {
  if (state.view === 'doorsOnly') return false;
  if (state.view === 'all') return true;
  // view === 'doors': show modules of revealed doors (+ revealed groups)
  if (n.unassigned) return state.revealedGroups.has('unassigned');
  return (n.doorIds || []).some(d => state.revealedDoors.has(d));
}

function nodeVisible(n) {
  if (n.category === 'core' || n.category === 'door') return true;
  if (n.category === 'group') return state.view === 'all' || state.revealedGroups.has(n.id) || n.id === 'unassigned' && state.view !== 'doorsOnly';
  return moduleVisible(n);
}

function navDim(n) {
  // returns true if node should be DIMMED by navFilter (still visible)
  const f = state.navFilter;
  if (f === 'all') return false;
  if (f === 'door') return n.category !== 'door' && n.category !== 'core';
  if (f === 'module') return n.category !== 'module';
  if (f === 'required' || f === 'conditional' || f === 'optional') return n.reqClass !== f;
  return false;
}

function edgeVisible(e) {
  const a = nodeById(e.from), b = nodeById(e.to);
  if (!a || !b) return false;
  return nodeVisible(a) && nodeVisible(b);
}

function applyVisibility(animateNew = true) {
  for (const n of state.graph.nodes) {
    const vis = nodeVisible(n);
    const dim = vis && navDim(n);
    if (state.webgl) {
      const mesh = state.nodeMeshes.get(n.id);
      if (mesh) {
        mesh.visible = vis;
        mesh.material.transparent = true;
        const base = mesh.userData.baseOpacity ?? 1;
        mesh.material.opacity = dim ? base * 0.15 : base;
        if (vis && animateNew && (n.category === 'module' || n.category === 'group') && !state.appearing.has(n.id)) {
          state.appearing.set(n.id, performance.now());
        }
      }
    } else {
      const el = state.svgNodes.get(n.id);
      if (el) {
        el.style.display = vis ? '' : 'none';
        el.classList.toggle('dim', !!dim);
        el.classList.toggle('hidden-node', !vis);
      }
    }
  }
  for (const line of state.edgeLines) {
    const e = line.userData.edge;
    line.visible = edgeVisible(e);
  }
  if (!state.webgl) renderFallbackEdges();
}

function revealNodeAndParents(id) {
  const n = nodeById(id);
  if (!n) return;
  if (n.category === 'door') {
    state.revealedDoors.add(n.id);
    if (state.view === 'doorsOnly') state.view = 'doors';
  } else if (n.category === 'module') {
    if (n.unassigned) state.revealedGroups.add('unassigned');
    else (n.doorIds || []).forEach(d => state.revealedDoors.add(d));
    if (state.view === 'doorsOnly') state.view = 'doors';
  } else if (n.category === 'group') {
    state.revealedGroups.add(n.id);
    if (state.view === 'doorsOnly') state.view = 'doors';
  }
  applyVisibility();
}

function showAll() {
  state.view = 'all';
  state.graph.nodes.filter(n => n.category === 'door').forEach(d => state.revealedDoors.add(d.id));
  state.graph.nodes.filter(n => n.category === 'group').forEach(g => state.revealedGroups.add(g.id));
  state.navFilter = 'all';
  syncNavButtons();
  applyVisibility();
}

function doorsOnly() {
  state.view = 'doorsOnly';
  state.revealedDoors.clear();
  state.revealedGroups.clear();
  applyVisibility();
}

function resetView() {
  state.view = 'doors';
  state.revealedDoors.clear();
  state.revealedGroups.clear();
  state.navFilter = 'all';
  syncNavButtons();
  clearSelection();
  if (state.webgl && state.camera) {
    state.focusAnim = { camPos: CAM_HOME.pos.clone(), target: CAM_HOME.target.clone() };
  }
  applyVisibility();
}

function syncNavButtons() {
  document.querySelectorAll('.nav-item').forEach(b =>
    b.classList.toggle('active', b.dataset.nav === state.navFilter));
}

// ---------- 3D scene ----------
function init3D() {
  const host = $('gl-host');
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  host.appendChild(renderer.domElement);
  state.renderer = renderer;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.013);
  state.scene = scene;

  const camera = new THREE.PerspectiveCamera(58, host.clientWidth / host.clientHeight, 0.1, 220);
  camera.position.copy(CAM_HOME.pos);
  state.camera = camera;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(CAM_HOME.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 5;
  controls.maxDistance = 110;
  state.controls = controls;

  scene.add(new THREE.AmbientLight(0x8a8578, 0.85));
  const key = new THREE.DirectionalLight(0xfff2d8, 1.3); key.position.set(14, 20, 12); scene.add(key);
  const rim = new THREE.PointLight(GOLD, 70, 70); rim.position.set(-16, 12, -14); scene.add(rim);
  const fill = new THREE.PointLight(0x5aa9e6, 26, 55); fill.position.set(14, -8, 12); scene.add(fill);

  state.core = buildCore();
  scene.add(state.core.group);

  // edges (under nodes) — style encodes requirement class, NOT canonical claims
  for (const e of state.graph.edges) {
    const a = state.positions[e.from], b = state.positions[e.to];
    if (!a || !b) continue;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(a.x, a.y, a.z), new THREE.Vector3(b.x, b.y, b.z)
    ]);
    let mat;
    if (e.kind === 'group') {
      mat = new THREE.LineDashedMaterial({ color: 0x6b6558, transparent: true, opacity: 0.4, dashSize: 1.6, gapSize: 1.2 });
    } else if (e.reqClass === 'required') {
      mat = new THREE.LineBasicMaterial({ color: 0xf0d089, transparent: true, opacity: 0.6 });
    } else if (e.reqClass === 'conditional') {
      mat = new THREE.LineBasicMaterial({ color: 0xc9a86a, transparent: true, opacity: 0.38 });
    } else {
      mat = new THREE.LineDashedMaterial({ color: 0x8f8574, transparent: true, opacity: 0.3, dashSize: 1.4, gapSize: 1.4 });
    }
    const line = new THREE.Line(geo, mat);
    if (mat.isLineDashedMaterial) line.computeLineDistances();
    line.userData.edge = e;
    scene.add(line);
    state.edgeLines.push(line);
  }

  // nodes
  for (const n of state.graph.nodes) {
    if (n.category === 'core') continue;
    const p = state.positions[n.id];
    if (!p) continue;
    const mesh = makeNodeMesh(n);
    mesh.position.set(p.x, p.y, p.z);
    mesh.userData.node = n;
    scene.add(mesh);
    state.nodeMeshes.set(n.id, mesh);
  }
  // core doubles as selectable 'core' node
  state.nodeMeshes.set('core', state.core.hitMesh);
  state.core.hitMesh.userData.node = nodeById('core');
  state.core.hitMesh.userData.baseScale = state.core.hitMesh.scale.clone();
  state.core.hitMesh.userData.baseOpacity = 1;

  window.addEventListener('resize', onResize);
  renderer.setAnimationLoop(tick);
}

function buildCore() {
  const group = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: GOLD, emissive: GOLD, emissiveIntensity: 0.4,
    metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.95
  });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.0, 1), goldMat);
  const inner = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.0, 0),
    new THREE.MeshBasicMaterial({ color: 0xf4d48b, wireframe: true, transparent: true, opacity: 0.75 })
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.9, 0.045, 8, 72),
    new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.45 })
  );
  ring.rotation.x = Math.PI / 2.3;
  const halo = new THREE.PointLight(GOLD, 80, 42);
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  group.add(shell, inner, ring, halo, hitMesh);
  group.userData = { shell, inner, ring };
  return { group, hitMesh, shell, inner, ring };
}

function makeNodeMesh(n) {
  let geo, mat;
  const color = new THREE.Color(n.color || GOLD);
  switch (n.category) {
    case 'door': {
      geo = new THREE.OctahedronGeometry(1.55, 0);
      mat = new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 0.4,
        metalness: 0.65, roughness: 0.3, transparent: true, opacity: 0.95
      });
      break;
    }
    case 'module': {
      const r = n.reqClass === 'required' ? 0.44 : n.reqClass === 'conditional' ? 0.35 : 0.27;
      geo = new THREE.SphereGeometry(r, 18, 14);
      mat = new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: n.reqClass === 'required' ? 0.35 : 0.18,
        roughness: 0.45, transparent: true, opacity: 0.95
      });
      break;
    }
    case 'group': {
      geo = new THREE.DodecahedronGeometry(1.5, 0);
      mat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.7 });
      break;
    }
    default: {
      geo = new THREE.SphereGeometry(0.3, 12, 10);
      mat = new THREE.MeshStandardMaterial({ color });
    }
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.baseScale = mesh.scale.clone();
  mesh.userData.baseOpacity = mat.opacity ?? 1;
  mesh.userData.baseEmissive = mat.emissive ? mat.emissiveIntensity : null;
  return mesh;
}

function tick() {
  const now = performance.now();
  // core idle animation (disabled under reduced-motion)
  if (state.core && !REDUCED && !state.focusAnim) {
    state.core.inner.rotation.y += 0.008;
    state.core.inner.rotation.x += 0.004;
    state.core.ring.rotation.z += 0.002;
    const s = 1 + Math.sin(now * 0.0012) * 0.03;
    state.core.shell.scale.setScalar(s);
  }
  // progressive-disclosure scale-in
  if (!REDUCED) {
    for (const [id, t0] of state.appearing) {
      const mesh = state.nodeMeshes.get(id);
      if (!mesh) { state.appearing.delete(id); continue; }
      const t = Math.min(1, (now - t0) / 450);
      const back = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); // easeOutBack-ish
      const s = Math.max(0.001, back);
      mesh.scale.copy(mesh.userData.baseScale).multiplyScalar(s);
      if (t >= 1) { mesh.scale.copy(mesh.userData.baseScale); state.appearing.delete(id); }
    }
  } else {
    state.appearing.clear();
  }
  // hover emphasis
  if (state.hovered && state.webgl) {
    const m = state.nodeMeshes.get(state.hovered);
    if (m && !state.appearing.has(state.hovered)) {
      const target = m.userData.baseScale.clone().multiplyScalar(1.22);
      m.scale.lerp(target, 0.2);
      if (m.material.emissive) m.material.emissiveIntensity = (m.userData.baseEmissive ?? 0.2) + 0.5;
    }
  }
  if (state.focusAnim) {
    const f = state.focusAnim;
    if (REDUCED) {
      state.camera.position.copy(f.camPos);
      state.controls.target.copy(f.target);
      state.focusAnim = null;
    } else {
      state.camera.position.lerp(f.camPos, 0.08);
      state.controls.target.lerp(f.target, 0.08);
      if (state.camera.position.distanceTo(f.camPos) < 0.05) state.focusAnim = null;
    }
  }
  state.controls?.update();
  state.renderer?.render(state.scene, state.camera);
}

function onResize() {
  const host = $('gl-host');
  if (!host || !state.camera || !state.renderer) return;
  state.camera.aspect = host.clientWidth / host.clientHeight;
  state.camera.updateProjectionMatrix();
  state.renderer.setSize(host.clientWidth, host.clientHeight);
}

// ---------- 3D pointer: click select / dblclick focus / hover ----------
function bindPointer3D() {
  const dom = state.renderer.domElement;
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let moved = false;
  let downPos = null;

  const pick = ev => {
    const rect = dom.getBoundingClientRect();
    ptr.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    ptr.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    ray.setFromCamera(ptr, state.camera);
    const meshes = [...state.nodeMeshes.values()].filter(m => m.visible);
    const hits = ray.intersectObjects(meshes, false);
    return hits.length ? hits[0].object : null;
  };

  dom.addEventListener('pointerdown', ev => {
    downPos = { x: ev.clientX, y: ev.clientY };
    moved = false;
  });
  dom.addEventListener('pointermove', ev => {
    if (downPos && Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 6) moved = true;
    if (!moved) {
      const hit = pick(ev);
      const id = hit ? hit.userData.node?.id : null;
      if (id !== state.hovered) {
        if (state.hovered) {
          const pm = state.nodeMeshes.get(state.hovered);
          if (pm && !state.appearing.has(state.hovered)) {
            pm.scale.copy(pm.userData.baseScale);
            if (pm.material.emissive && pm.userData.baseEmissive !== null) pm.material.emissiveIntensity = pm.userData.baseEmissive;
          }
        }
        state.hovered = id;
        dom.style.cursor = id ? 'pointer' : '';
      }
    }
  });
  dom.addEventListener('pointerup', ev => {
    if (moved || !downPos) { downPos = null; return; }
    downPos = null;
    const hit = pick(ev);
    if (hit) onNodeActivate(hit.userData.node);
    else clearSelection();
  });
  dom.addEventListener('dblclick', ev => {
    const hit = pick(ev);
    if (hit) focusNode(hit.userData.node.id);
  });
  dom.addEventListener('pointerleave', () => {
    if (state.hovered) {
      const pm = state.nodeMeshes.get(state.hovered);
      if (pm && !state.appearing.has(state.hovered)) {
        pm.scale.copy(pm.userData.baseScale);
        if (pm.material.emissive && pm.userData.baseEmissive !== null) pm.material.emissiveIntensity = pm.userData.baseEmissive;
      }
    }
    state.hovered = null;
    dom.style.cursor = '';
  });
}

function onNodeActivate(n) {
  if (!n) return;
  // door click → progressive disclosure of its modules
  if (n.category === 'door') {
    const wasOpen = state.revealedDoors.has(n.id);
    if (state.view !== 'all') {
      if (wasOpen) state.revealedDoors.delete(n.id); else state.revealedDoors.add(n.id);
      applyVisibility();
    }
  }
  if (n.category === 'group') {
    if (state.revealedGroups.has(n.id)) state.revealedGroups.delete(n.id);
    else state.revealedGroups.add(n.id);
    applyVisibility();
  }
  selectNode(n.id);
}

// ---------- selection / details ----------
function selectNode(id) {
  state.selected = id;
  document.querySelectorAll('.svg-node.selected').forEach(el => el.classList.remove('selected'));
  state.svgNodes.get(id)?.classList.add('selected');
  const related = new Set([id, ...edgesOf(id).flatMap(e => [e.from, e.to])]);
  for (const [nid, mesh] of state.nodeMeshes) {
    const n = nodeById(nid);
    if (!n) continue;
    const isRel = related.has(nid);
    mesh.material.transparent = true;
    const base = mesh.userData.baseOpacity ?? 1;
    const dim = navDim(n) ? 0.15 : 1;
    mesh.material.opacity = (mesh.visible ? (isRel ? base : base * 0.18) : 0) * dim;
    if (nid === id) {
      mesh.scale.copy(mesh.userData.baseScale).multiplyScalar(1.45);
      if (mesh.material.emissive) mesh.material.emissiveIntensity = 0.95;
    }
  }
  for (const line of state.edgeLines) {
    const e = line.userData.edge;
    const hot = e.from === id || e.to === id;
    line.material.opacity = hot ? Math.max(line.material.opacity, 0.9) : line.material.opacity * 0.25;
  }
  showDetails(id);
}

function clearSelection() {
  state.selected = null;
  if (state.webgl) {
    for (const [nid, mesh] of state.nodeMeshes) {
      const n = nodeById(nid);
      mesh.scale.copy(mesh.userData.baseScale);
      if (mesh.material.emissive && mesh.userData.baseEmissive !== null) mesh.material.emissiveIntensity = mesh.userData.baseEmissive;
      const base = mesh.userData.baseOpacity ?? 1;
      mesh.material.opacity = navDim(n) ? base * 0.15 : base;
    }
    // restore edge opacities by reqClass
    for (const line of state.edgeLines) {
      const e = line.userData.edge;
      if (e.kind === 'group') line.material.opacity = 0.4;
      else if (e.reqClass === 'required') line.material.opacity = 0.6;
      else if (e.reqClass === 'conditional') line.material.opacity = 0.38;
      else line.material.opacity = 0.3;
    }
  }
  $('details').classList.add('hidden');
}

function focusNode(id) {
  const p = state.positions[id];
  if (!p) return;
  if (!state.camera) { selectNode(id); return; } // 2D fallback: no camera
  const target = new THREE.Vector3(p.x, p.y, p.z);
  const dir = state.camera.position.clone().sub(state.controls.target).normalize();
  state.focusAnim = { camPos: target.clone().add(dir.multiplyScalar(10)), target };
  selectNode(id);
}

function showDetails(id) {
  const n = nodeById(id);
  if (!n) return;
  $('det-title').textContent = n.label || n.id;
  $('det-body').innerHTML = detailsHTML(n);
  $('details').classList.remove('hidden');
}

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function detailsHTML(n) {
  const rows = [];
  const push = (k, v) => { if (v !== undefined && v !== null && v !== '') rows.push(`<dt>${k}</dt><dd>${esc(v)}</dd>`); };
  const pushHtml = (k, v) => { if (v) rows.push(`<dt>${k}</dt><dd>${v}</dd>`); };
  const unavailable = v => `<span class="unavail">unavailable</span> <span class="unavail-note">${esc(v || '')}</span>`;

  push('ID', n.id);
  push('Категория', { core: 'ядро (визуальный якорь)', door: 'дверь', module: 'модуль', group: 'группа' }[n.category] || n.category);
  push('Подпись', n.sub);

  if (n.category === 'core') {
    const s = state.graph.stats || {};
    push('Статус', 'Визуальный навигационный якорь — НЕ каноническая сущность');
    push('Дверей', s.doors);
    push('Модулей', s.modules);
    push('Связей', state.graph.edges.length);
    push('Unassigned', s.unassigned);
    push('Источники', 'docs-app/hints.js (DOOR_REGISTRY, HINTS), docs-app/library-v2.js (MODULE_LIBRARY)');
  } else if (n.category === 'door') {
    const d = n.record || {};
    push('Тип', d.type);
    push('Название', d.title);
    push('Краткое', d.short);
    push('Тип проекта', PROJECT_TYPES[d.type] || 'unavailable');
    const mods = state.graph.nodes.filter(m => m.category === 'module' && (m.doorIds || []).includes(n.id));
    push('Модулей применимо (type[])', mods.length ? mods.map(m => m.id).join(', ') : '0');
    push('Связь модулей', 'Из явного metadata module.type[] → door.type (machine-readable)');
  } else if (n.category === 'module') {
    const m = n.record || {};
    push('Название', m.name);
    const reqSrc = n.reqClass === 'required'
      ? `required=true / meta.required_modules (${(LIB_META.required_modules || []).join(', ')})`
      : n.reqClass === 'conditional'
        ? `meta.conditional_required / conditional_required_for (${JSON.stringify(LIB_META.conditional_required || {})})`
        : 'required=false, отсутствует в required/conditional метаданных';
    push('Класс обязательности', `${REQ_LABEL[n.reqClass]} — источник: ${reqSrc}`);
    push('Типы проектов (type[])', (m.type || []).join(', ') + ' → ' + (m.type || []).map(t => doorByType(t)?.title || t).join(', '));
    push('Описание', m.description);
    if (Array.isArray(m.fields) && m.fields.length) push('Поля', m.fields.join(', '));
    if (Array.isArray(m.source) && m.source.length) push('Источники (проекты)', m.source.join(', '));
    if (m.example) push('Пример', m.example);
    if (m.template) push('Шаблон', m.template);
    if (n.unassigned) pushHtml('Привязка', unavailable('module.type[] пуст или без совпадений с DOOR_REGISTRY'));
    else push('Привязка к дверям', (n.doorIds || []).map(id => nodeById(id)?.label || id).join(', '));
    pushHtml('Канонический проект-источник', unavailable('MODULE_LIBRARY не содержит поля project_id'));
    if (n.hint) {
      push('Подсказка (HINTS)', n.hint.description);
      if (Array.isArray(n.hint.examples)) push('Примеры подсказки', n.hint.examples.join(' · '));
      if (n.hint.nextDoor) {
        const nd = DOOR_REGISTRY.find(d => d.id === n.hint.nextDoor);
        push('nextDoor', nd ? `${nd.title} (${nd.id})` : n.hint.nextDoor);
      }
    } else {
      pushHtml('Подсказка (HINTS)', unavailable('нет записи HINTS для этого field'));
    }
  } else if (n.category === 'group') {
    const members = state.graph.nodes.filter(m => m.category === 'module' && m.unassigned);
    push('Состав', members.map(m => m.id).join(', ') || '—');
    push('Причина', 'Отсутствие явной машинно-читаемой связи module.type[] → door.type. Принадлежность НЕ выводится из имён или описаний.');
  }
  return `<dl>${rows.join('')}</dl>`;
}

// ---------- 2D SVG fallback (functional parity: select, search, details) ----------
function renderFallback() {
  const host = $('fallback-svg');
  const W = 900, H = 620;
  const cx = W / 2, cy = H / 2 + 10;
  // map 3D → 2D: x→x, z→y (depth becomes vertical), y→small vertical offset
  const scale = 11;
  const px = id => {
    const p = state.positions[id];
    return p ? [cx + p.x * scale, cy + p.z * scale * 0.9 - p.y * 4] : [cx, cy];
  };
  const col = n => n.color || '#d8ad59';
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2D схема канонического графа (fallback)">`;
  svg += `<defs><radialGradient id="fbg" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="#14110d"/><stop offset="100%" stop-color="#0b0a08"/></radialGradient></defs>`;
  svg += `<rect width="${W}" height="${H}" fill="url(#fbg)"/>`;

  // edges
  for (const e of state.graph.edges) {
    const a = nodeById(e.from), b = nodeById(e.to);
    if (!a || !b) continue;
    const [x1, y1] = px(e.from), [x2, y2] = px(e.to);
    const stroke = e.kind === 'group' ? '#6b6558' : e.reqClass === 'required' ? '#f0d089' : e.reqClass === 'conditional' ? '#c9a86a' : '#8f8574';
    const op = e.kind === 'group' ? 0.4 : e.reqClass === 'required' ? 0.55 : e.reqClass === 'conditional' ? 0.35 : 0.28;
    const dash = (e.reqClass === 'optional' || e.kind === 'group') ? ' stroke-dasharray="4 4"' : '';
    svg += `<line class="svg-edge" data-from="${e.from}" data-to="${e.to}" x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${stroke}" stroke-opacity="${op}" stroke-width="1"${dash}/>`;
  }

  // nodes
  for (const n of state.graph.nodes) {
    if (n.category === 'core') continue;
    const [x, y] = px(n.id);
    const r = n.category === 'door' ? 13 : n.category === 'group' ? 10 : n.reqClass === 'required' ? 6.5 : n.reqClass === 'conditional' ? 5 : 4;
    const labelY = y - r - 5;
    const showLabel = n.category === 'door' || n.category === 'group' || n.reqClass === 'required';
    svg += `<g class="svg-node cat-${n.category}" data-id="${n.id}" transform="translate(${x.toFixed(0)},${y.toFixed(0)})" style="cursor:pointer">`;
    if (n.category === 'group') {
      svg += `<polygon points="${[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ')}" fill="none" stroke="${col(n)}" stroke-opacity="0.7"/>`;
    } else {
      svg += `<circle r="${r}" fill="${col(n)}" fill-opacity="${n.category === 'door' ? 0.9 : 0.75}" stroke="${col(n)}" stroke-opacity="0.9" stroke-width="1"/>`;
    }
    if (showLabel) {
      svg += `<text y="${labelY - y}" text-anchor="middle" fill="#cfcabb" font-size="10" pointer-events="none">${esc(n.label.length > 22 ? n.label.slice(0, 21) + '…' : n.label)}</text>`;
    }
    svg += `</g>`;
    state.svgNodes.set(n.id, null); // placeholder, real refs set after innerHTML
  }
  svg += `<text x="14" y="${H - 12}" fill="#8a8f85" font-size="11">2D FALLBACK — канонический граф (те же данные; клик по узлу — детали)</text></svg>`;
  host.innerHTML = svg;
  // capture element refs
  host.querySelectorAll('.svg-node').forEach(el => state.svgNodes.set(el.dataset.id, el));
  host.querySelectorAll('.svg-edge').forEach(el => {
    el.dataset.edgeKey = el.dataset.from + '>' + el.dataset.to;
  });
  bindFallbackEvents();
  applyVisibility();
}

function renderFallbackEdges() {
  // edge visibility for SVG mirrors WebGL edgeVisible()
  const host = $('fallback-svg');
  if (!host) return;
  host.querySelectorAll('.svg-edge').forEach(el => {
    const e = state.graph.edges.find(x => x.from === el.dataset.from && x.to === el.dataset.to);
    if (e) el.style.display = edgeVisible(e) ? '' : 'none';
  });
}

function bindFallbackEvents() {
  const host = $('fallback-svg');
  host.addEventListener('click', ev => {
    const g = ev.target.closest('.svg-node');
    if (!g) { clearSelection(); return; }
    const n = nodeById(g.dataset.id);
    if (n) onNodeActivate(n);
  });
  host.addEventListener('dblclick', ev => {
    const g = ev.target.closest('.svg-node');
    if (g) focusNode(g.dataset.id);
  });
}

function setSub(text) {
  const label = document.querySelector('.shell-sub');
  if (!label) return;
  if (!label.dataset.orig) label.dataset.orig = label.textContent;
  label.textContent = text;
}

function enterFallback() {
  $('gl-host').classList.add('hidden');
  $('gl-fallback').classList.remove('hidden');
  setSub('2D FALLBACK · канонический граф');
  state.mode = '2d';
}

// ---------- panel drag (Pointer Events; independent of OrbitControls) ----------
function bindPanelDrag() {
  document.querySelectorAll('.panel-head[data-drag]').forEach(head => {
    const panel = head.closest('.spatial-panel');
    if (!panel || panel.id === 'details') return;
    head.addEventListener('pointerdown', ev => {
      if (ev.button !== 0 && ev.pointerType === 'mouse') return;
      const rect = panel.getBoundingClientRect();
      const stage = $('stage').getBoundingClientRect();
      const offX = ev.clientX - rect.left;
      const offY = ev.clientY - rect.top;
      panel.classList.add('is-dragging');
      panel.style.left = rect.left - stage.left + 'px';
      panel.style.top = rect.top - stage.top + 'px';
      panel.style.right = 'auto';
      panel.style.bottom = 'auto';
      panel.style.transform = 'none';
      try { head.setPointerCapture(ev.pointerId); } catch (e) { /* synthetic pointer */ }
      const move = e => {
        const nx = Math.min(Math.max(0, e.clientX - stage.left - offX), stage.width - rect.width);
        const ny = Math.min(Math.max(0, e.clientY - stage.top - offY), stage.height - 40);
        panel.style.left = nx + 'px';
        panel.style.top = ny + 'px';
      };
      const up = () => {
        panel.classList.remove('is-dragging');
        head.removeEventListener('pointermove', move);
        head.removeEventListener('pointerup', up);
        head.removeEventListener('pointercancel', up);
      };
      head.addEventListener('pointermove', move);
      head.addEventListener('pointerup', up);
      head.addEventListener('pointercancel', up);
    });
  });
}

// ---------- search ----------
function bindSearch() {
  const input = $('search-input');
  const box = $('search-results');
  let debounce = null;

  const close = () => box.classList.add('hidden');
  const render = q => {
    const hits = searchIndex(state.searchIdx, q, 8);
    if (!hits.length) {
      box.innerHTML = '<div class="sr-empty">Ничего не найдено в канонических данных</div>';
      box.classList.remove('hidden');
      return;
    }
    box.innerHTML = hits.map((h, i) => {
      const n = nodeById(h.nodeId);
      return `<button type="button" class="sr-item" data-id="${h.nodeId}" role="option">
        <span class="sr-kind k-${h.kind}">${KIND_LABEL[h.kind] || h.kind}</span>
        <span class="sr-label">${esc(n ? n.label : h.nodeId)}</span>
        <span class="sr-sub">${esc(n ? n.sub : '')}</span>
      </button>`;
    }).join('');
    box.classList.remove('hidden');
    box.querySelectorAll('.sr-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        close();
        input.value = '';
        revealNodeAndParents(id);
        focusNode(id);
      });
    });
  };

  input.addEventListener('input', () => {
    clearTimeout(debounce);
    const q = input.value;
    if (!q.trim()) { close(); return; }
    debounce = setTimeout(() => render(q), 120);
  });
  input.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') { close(); input.blur(); }
    if (ev.key === 'Enter') {
      const first = box.querySelector('.sr-item');
      if (first) first.click();
    }
  });
  document.addEventListener('click', ev => {
    if (!ev.target.closest('.shell-search')) close();
  });
}

// ---------- nav / header buttons ----------
function bindNav() {
  $('nav-list').addEventListener('click', ev => {
    const btn = ev.target.closest('.nav-item');
    if (!btn) return;
    state.navFilter = btn.dataset.nav;
    syncNavButtons();
    applyVisibility();
    // also dim in SVG via class (applyVisibility handles)
  });
}

function bindHeaderButtons() {
  $('btn-show-all').addEventListener('click', showAll);
  $('btn-doors-only').addEventListener('click', doorsOnly);
  $('btn-reset').addEventListener('click', resetView);
  $('btn-mode').addEventListener('click', () => {
    if (!state.webgl) return;
    const to2d = state.mode === '3d';
    state.mode = to2d ? '2d' : '3d';
    $('gl-host').classList.toggle('hidden', to2d);
    $('gl-fallback').classList.toggle('hidden', !to2d);
    $('btn-mode').textContent = to2d ? '3D' : '2D';
    setSub(to2d ? '2D FALLBACK · канонический граф' : 'Knowledge OS · реальные данные DOOR_REGISTRY + MODULE_LIBRARY · read-only');
    if (!to2d) onResize();
    else renderFallbackEdges();
  });
  $('btn-close-details').addEventListener('click', clearSelection);
}

// ---------- parallax background + subtle panel tilt ----------
function bindParallaxAndTilt() {
  if (REDUCED || COARSE) return;
  const bg = document.querySelector('.bg-parallax');
  const stage = $('stage');
  let raf = null;
  stage.addEventListener('pointermove', ev => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = null;
      const r = stage.getBoundingClientRect();
      const nx = (ev.clientX - r.left) / r.width - 0.5;
      const ny = (ev.clientY - r.top) / r.height - 0.5;
      if (bg) bg.style.transform = `translate(${nx * -14}px, ${ny * -10}px)`;
      document.querySelectorAll('.spatial-panel').forEach(p => {
        if (p.classList.contains('is-dragging') || p.id === 'details') return;
        const pr = p.getBoundingClientRect();
        const px = (ev.clientX - (pr.left + pr.width / 2)) / pr.width;
        const py = (ev.clientY - (pr.top + pr.height / 2)) / pr.height;
        p.style.setProperty('--rx', `${(-py * 2.2).toFixed(2)}deg`);
        p.style.setProperty('--ry', `${(px * 2.2).toFixed(2)}deg`);
      });
    });
  });
  stage.addEventListener('pointerleave', () => {
    if (bg) bg.style.transform = 'translate(0,0)';
    document.querySelectorAll('.spatial-panel').forEach(p => {
      p.style.setProperty('--rx', '0deg');
      p.style.setProperty('--ry', '0deg');
    });
  });
}

// ---------- widgets (in-memory only — read-only contract) ----------
function initWidgets() {
  $('daily-date').textContent = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' });
  const daily = $('daily-text');
  daily.addEventListener('input', () => { /* in-memory only */ });

  const capForm = $('capture-form');
  const capInput = $('capture-input');
  const capList = $('capture-list');
  let captures = [];
  const renderCaptures = () => {
    capList.innerHTML = captures.length
      ? captures.map((c, i) => `<li><span>${esc(c)}</span><button type="button" class="cap-del" data-i="${i}" aria-label="Удалить">✕</button></li>`).join('')
      : '<li class="cap-empty">Пока пусто (in-memory)</li>';
  };
  renderCaptures();
  capForm.addEventListener('submit', ev => {
    ev.preventDefault();
    const v = capInput.value.trim();
    if (!v) return;
    captures.unshift(v);
    captures = captures.slice(0, 30);
    capInput.value = '';
    renderCaptures();
  });
  capList.addEventListener('click', ev => {
    const btn = ev.target.closest('.cap-del');
    if (!btn) return;
    captures.splice(Number(btn.dataset.i), 1);
    renderCaptures();
  });

  // AI demo — answers derived from REAL canonical data only
  const aiForm = $('ai-form');
  const aiInput = $('ai-input');
  const aiLog = $('ai-log');
  const botSay = text => {
    const d = document.createElement('div');
    d.className = 'ai-msg ai-msg-bot';
    d.textContent = text;
    aiLog.appendChild(d);
    aiLog.scrollTop = aiLog.scrollHeight;
  };
  const modules = state.graph.nodes.filter(n => n.category === 'module');
  const doors = state.graph.nodes.filter(n => n.category === 'door');
  const answer = q => {
    const s = q.toLowerCase();
    const modHit = modules.find(m => s.includes(m.id.toLowerCase()) || s.includes((m.record?.name || '').toLowerCase().slice(0, 12)));
    if (modHit) {
      const m = modHit.record || {};
      return `${modHit.id} — ${m.name}. Класс: ${REQ_LABEL[modHit.reqClass]}. Типы: ${(m.type || []).join('/')}. ${m.description || ''}`.slice(0, 300);
    }
    if (/(двер|door)/.test(s)) {
      return `4 двери: ${doors.map(d => `${d.record?.title} (${d.record?.type})`).join('; ')}. Клик по двери в графе раскрывает её модули.`;
    }
    if (/(обязательн|required)/.test(s)) {
      const req = modules.filter(m => m.reqClass === 'required').map(m => m.id);
      return `Обязательные модули (${req.length}): ${req.join(', ')}. Источник: meta.required_modules + module.required.`;
    }
    if (/(условн|conditional)/.test(s)) {
      const cond = modules.filter(m => m.reqClass === 'conditional').map(m => m.id);
      return `Условные модули (${cond.length}): ${cond.join(', ')}. Источник: meta.conditional_required / conditional_required_for.`;
    }
    if (/(модул|module|сколько)/.test(s)) {
      return `В MODULE_LIBRARY ${modules.length} модулей (M01–M30). Обязательных: ${modules.filter(m => m.reqClass === 'required').length}, условных: ${modules.filter(m => m.reqClass === 'conditional').length}, опциональных: ${modules.filter(m => m.reqClass === 'optional').length}.`;
    }
    if (/(unassigned|без привязки|не назначен)/.test(s)) {
      const un = modules.filter(m => m.unassigned).map(m => m.id);
      return un.length ? `Unassigned (${un.length}): ${un.join(', ')} — нет явной связи module.type[] → door.type.` : 'Unassigned модулей нет — у всех есть явные type[] привязки.';
    }
    if (/(привет|hello|hi)/.test(s)) return 'Привет! Я демо-ассистент V6.1 — отвечаю только по каноническим данным.';
    return 'Демо-режим: нет AI и сети. Могу рассказать про двери, модули по ID/имени, классы обязательности и unassigned.';
  };
  aiForm.addEventListener('submit', ev => {
    ev.preventDefault();
    const v = aiInput.value.trim();
    if (!v) return;
    const u = document.createElement('div');
    u.className = 'ai-msg ai-msg-user';
    u.textContent = v;
    aiLog.appendChild(u);
    aiInput.value = '';
    aiLog.scrollTop = aiLog.scrollHeight;
    setTimeout(() => botSay(answer(v)), REDUCED ? 0 : 350);
  });
}

// ---------- project types panel (real MODULE_LIBRARY.project_types) ----------
function renderProjectTypes() {
  const host = $('projects-list');
  const types = PROJECT_TYPES || {};
  const doorFor = t => DOOR_REGISTRY.find(d => d.type === t);
  host.innerHTML = Object.entries(types).map(([t, name]) => {
    const d = doorFor(t);
    const mods = state.graph.nodes.filter(m => m.category === 'module' && (m.doorIds || []).includes(d?.id)).length;
    return `<div class="project-card" data-door="${d ? d.id : ''}" role="button" tabindex="0">
      <h3>${esc(name)}</h3>
      <p>Тип ${t}${d ? ` · дверь «${esc(d.title)}»` : ''}</p>
      <span class="pc-tag">${mods} модулей</span>
    </div>`;
  }).join('');
  host.addEventListener('click', ev => {
    const card = ev.target.closest('.project-card');
    if (!card || !card.dataset.door) return;
    revealNodeAndParents(card.dataset.door);
    focusNode(card.dataset.door);
  });
}

// ---------- UI ----------
function bindUI() {
  $('btn-close-details').addEventListener('click', clearSelection);
}

init().then(() => { /* counts computed lazily in detailsHTML via state.graph.stats */ });
window.__shell = state; // read-only inspection handle
