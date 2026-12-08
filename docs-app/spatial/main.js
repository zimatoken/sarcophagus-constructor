// V6.2 Spatial Shell engine — Scene3D-compatible spatial layer for Canonical Runtime.
// API contract (mirrors scene3d.js Scene3D.init return):
//   init(container, { mode, onSelect, doorStates }) → { setDoorStates, highlightDoor, destroy, mode, use3D, doors, DOORS }
// Construction Mode only. Result Mode stays on legacy Scene3D (V5.1/V5.2 preserved).
// Read-only projection of DOOR_REGISTRY / MODULE_LIBRARY / HINTS. No writes anywhere.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import {
  buildCanonicalGraph, buildSearchIndex, searchIndex,
  doorByType, PROJECT_TYPES, LIB_META, DOOR_REGISTRY
} from './data-adapter.js';
import { layoutGraph } from './graph-layout.js';
import { createAdvisor } from './ai-advisor.js';

const BG = 0x0b0a08;
const GOLD = 0xd8ad59;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = window.matchMedia('(pointer: coarse)').matches;

const REQ_LABEL = { required: 'обязательный', conditional: 'условный', optional: 'опциональный' };
const KIND_LABEL = { door: 'ДВЕРЬ', module: 'МОДУЛЬ', group: 'ГРУППА', hint: 'ПОДСКАЗКА' };
const STATE_STYLE = {
  'available':       { emissive: 0xd8ad59, intensity: 0.35, label: 'доступна' },
  'requires-input':  { emissive: 0xda8b80, intensity: 0.55, label: 'требует ввода' },
  'ready':           { emissive: 0xf4d48b, intensity: 0.85, label: 'готова' }
};
const SELECTED_EMISSIVE = 0.95; // single source for selected-node glow (selectNode + flash restore)

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function initSpatialScene(container, options) {
  options = options || {};
  const mode = options.mode === 'result' ? 'result' : 'construction';
  const onSelect = typeof options.onSelect === 'function' ? options.onSelect : null;
  const doorStates = options.doorStates || {};

  // ---- DOM scaffold (all classes spx-* scoped) ----
  container.innerHTML = '';
  container.classList.add('spx-host');
  const root = document.createElement('div');
  root.className = 'spx-root';
  root.innerHTML = `
    <div class="spx-gl" aria-label="Пространственный граф Саркофага"></div>
    <div class="spx-fallback hidden"><div class="spx-fallback-svg"></div></div>
    <div class="spx-controls" role="toolbar" aria-label="Управление графом">
      <button type="button" class="spx-btn" data-act="all">Показать все</button>
      <button type="button" class="spx-btn" data-act="doors">Только двери</button>
      <button type="button" class="spx-btn" data-act="reset">Сбросить вид</button>
    </div>
    <div class="spx-doorbar" role="navigation" aria-label="Двери ветвей"></div>
    <div class="spx-hint">Клик по двери — выбрать ветвь и раскрыть её модули · двойной клик — фокус</div>
    <aside class="spx-details hidden" role="dialog" aria-label="Сведения об узле">
      <div class="spx-details-head">
        <span class="spx-details-title"></span>
        <button type="button" class="spx-btn spx-details-close" aria-label="Закрыть">✕</button>
      </div>
      <div class="spx-details-body"></div>
    </aside>`;
  container.appendChild(root);

  const glHost = root.querySelector('.spx-gl');
  const fallbackHost = root.querySelector('.spx-fallback');
  const fallbackSvg = root.querySelector('.spx-fallback-svg');
  const doorbar = root.querySelector('.spx-doorbar');
  const detailsEl = root.querySelector('.spx-details');
  const detailsTitle = root.querySelector('.spx-details-title');
  const detailsBody = root.querySelector('.spx-details-body');

  // ---- canonical graph ----
  const graph = buildCanonicalGraph();
  const positions = layoutGraph(graph);
  const searchIdx = buildSearchIndex(graph.nodes);
  const nodeById = id => graph.nodes.find(n => n.id === id);
  const edgesOf = id => graph.edges.filter(e => e.from === id || e.to === id);

  const state = {
    webgl: true, selected: null,
    view: 'doors', navFilter: 'all',
    revealedDoors: new Set(), revealedGroups: new Set(),
    appearing: new Map(), focusAnim: null, hovered: null,
    nodeMeshes: new Map(), edgeLines: [], core: null,
    renderer: null, scene: null, camera: null, controls: null,
    doorStates: { ...doorStates },
    svgNodes: new Map(), rafId: null, disposed: false,
    downPos: null, moved: false,
    reduced: REDUCED, mouse: { x: 0, y: 0 },
    world: null, dust: null, dustMax: 0, dustGeo: null,
    fpsAcc: 0, fpsN: 0, adaptTick: 0,
    flashes: new Map()
  };

  // dynamic prefers-reduced-motion (reacts to OS setting changes)
  const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onRmChange = e => { state.reduced = e.matches; };
  if (rmQuery.addEventListener) rmQuery.addEventListener('change', onRmChange);
  else if (rmQuery.addListener) rmQuery.addListener(onRmChange);
  state._rmCleanup = () => {
    if (rmQuery.removeEventListener) rmQuery.removeEventListener('change', onRmChange);
    else if (rmQuery.removeListener) rmQuery.removeListener(onRmChange);
  };

  // door glyphs/descriptions reused from canonical Scene3D.DOORS (no duplication)
  const SCENE_DOORS = (typeof Scene3D !== 'undefined' && Scene3D.DOORS) ? Scene3D.DOORS : DOOR_REGISTRY.map(d => ({ id: d.id, type: d.type, title: d.title, short: d.short, glyph: '◈' }));

  // ================= visibility / disclosure =================
  function moduleVisible(n) {
    if (state.view === 'doorsOnly') return false;
    if (state.view === 'all') return true;
    if (n.unassigned) return state.revealedGroups.has('unassigned');
    return (n.doorIds || []).some(d => state.revealedDoors.has(d));
  }
  function nodeVisible(n) {
    if (n.category === 'core' || n.category === 'door') return true;
    if (n.category === 'group') return state.view === 'all' || state.revealedGroups.has(n.id);
    return moduleVisible(n);
  }
  function navDim(n) {
    const f = state.navFilter;
    if (f === 'all') return false;
    if (f === 'door') return n.category !== 'door' && n.category !== 'core';
    if (f === 'module') return n.category !== 'module';
    if (f === 'required' || f === 'conditional' || f === 'optional') return n.reqClass !== f;
    return false;
  }
  function edgeVisible(e) {
    const a = nodeById(e.from), b = nodeById(e.to);
    return !!(a && b && nodeVisible(a) && nodeVisible(b));
  }

  function applyVisibility(animateNew = true) {
    for (const n of graph.nodes) {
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
        }
      }
    }
    for (const line of state.edgeLines) {
      line.visible = edgeVisible(line.userData.edge);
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
    graph.nodes.filter(n => n.category === 'door').forEach(d => state.revealedDoors.add(d.id));
    graph.nodes.filter(n => n.category === 'group').forEach(g => state.revealedGroups.add(g.id));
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
    clearSelection();
    if (state.camera) {
      const home = homeCamera();
      const dir = state.camera.position.clone().sub(state.controls.target).normalize();
      state.focusAnim = { camPos: home.target.clone().add(dir.multiplyScalar(home.pos.distanceTo(home.target))), target: home.target.clone() };
    }
    applyVisibility();
  }

  // ================= door bar (semantic door chips, mirrors legacy states) =================
  function renderDoorbar() {
    doorbar.innerHTML = '';
    SCENE_DOORS.forEach(sd => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'spx-doorchip';
      chip.dataset.doorId = sd.id;
      const st = state.doorStates[sd.id] || 'available';
      const meta = STATE_STYLE[st] || STATE_STYLE['available'];
      chip.innerHTML = `<span class="spx-doorchip-glyph">${esc(sd.glyph || '◈')}</span>
        <span class="spx-doorchip-text"><b>${esc(sd.title)}</b><i>${esc(sd.short || '')}</i></span>
        <span class="spx-doorchip-badge st-${esc(st)}" title="${esc(meta.label)}">${st === 'ready' ? '✓' : st === 'requires-input' ? '!' : '·'}</span>`;
      chip.addEventListener('click', () => activateDoor(sd.id));
      doorbar.appendChild(chip);
    });
  }
  function refreshDoorbarStates() {
    doorbar.querySelectorAll('.spx-doorchip').forEach(chip => {
      const st = state.doorStates[chip.dataset.doorId] || 'available';
      chip.classList.remove('st-available', 'st-requires-input', 'st-ready');
      chip.classList.add('st-' + st);
      const badge = chip.querySelector('.spx-doorchip-badge');
      if (badge) {
        badge.className = 'spx-doorchip-badge st-' + st;
        badge.textContent = st === 'ready' ? '✓' : st === 'requires-input' ? '!' : '·';
        badge.title = (STATE_STYLE[st] || STATE_STYLE['available']).label;
      }
    });
  }

  // ================= selection / details =================
  function selectNode(id) {
    state.selected = id;
    document.querySelectorAll('.spx-svg-node.selected').forEach(el => el.classList.remove('selected'));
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
        if (mesh.material.emissive) mesh.material.emissiveIntensity = SELECTED_EMISSIVE;
      }
    }
    for (const line of state.edgeLines) {
      const e = line.userData.edge;
      const hot = e.from === id || e.to === id;
      line.material.opacity = hot ? Math.max(line.material.opacity, 0.9) : line.material.opacity * 0.25;
    }
    showDetails(id);
    if (advisor) { try { advisor.onSelection(id); } catch (e) { /* advisor must not break selection */ } }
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
      for (const line of state.edgeLines) {
        const e = line.userData.edge;
        if (e.kind === 'group') line.material.opacity = 0.4;
        else if (e.reqClass === 'required') line.material.opacity = 0.6;
        else if (e.reqClass === 'conditional') line.material.opacity = 0.38;
        else line.material.opacity = 0.3;
      }
    }
    detailsEl.classList.add('hidden');
    if (advisor) { try { advisor.onSelection(null); } catch (e) { /* advisor must not break selection */ } }
  }

  function focusNode(id) {
    const p = positions[id];
    if (!p) return;
    if (!state.camera) { selectNode(id); return; }
    const target = new THREE.Vector3(p.x, p.y, p.z);
    const dir = state.camera.position.clone().sub(state.controls.target).normalize();
    state.focusAnim = { camPos: target.clone().add(dir.multiplyScalar(9)), target };
    selectNode(id);
  }

  function showDetails(id) {
    const n = nodeById(id);
    if (!n) return;
    detailsTitle.textContent = n.label || n.id;
    detailsBody.innerHTML = detailsHTML(n);
    detailsEl.classList.remove('hidden');
  }

  function detailsHTML(n) {
    const rows = [];
    const push = (k, v) => { if (v !== undefined && v !== null && v !== '') rows.push(`<dt>${k}</dt><dd>${esc(v)}</dd>`); };
    const pushHtml = (k, v) => { if (v) rows.push(`<dt>${k}</dt><dd>${v}</dd>`); };
    const unavailable = v => `<span class="spx-unavail">unavailable</span> <span class="spx-unavail-note">${esc(v || '')}</span>`;

    push('ID', n.id);
    push('Категория', { core: 'ядро (визуальный якорь)', door: 'дверь', module: 'модуль', group: 'группа' }[n.category] || n.category);
    push('Подпись', n.sub);

    if (n.category === 'core') {
      const s = graph.stats || {};
      push('Статус', 'Визуальный навигационный якорь — НЕ каноническая сущность');
      push('Дверей', s.doors);
      push('Модулей', s.modules);
      push('Связей применимости', graph.edges.filter(e => e.kind === 'applies').length);
      push('Unassigned', s.unassigned);
      push('Источники', 'hints.js (DOOR_REGISTRY, HINTS), library-v2.js (MODULE_LIBRARY)');
    } else if (n.category === 'door') {
      const d = n.record || {};
      const st = state.doorStates[n.id] || 'available';
      push('Тип', d.type);
      push('Название', d.title);
      push('Краткое', d.short);
      push('Состояние', `${(STATE_STYLE[st] || STATE_STYLE['available']).label} (${st})`);
      push('Тип проекта', PROJECT_TYPES[d.type] || 'unavailable');
      const mods = graph.nodes.filter(m => m.category === 'module' && (m.doorIds || []).includes(n.id));
      push('Модулей применимо (type[])', mods.length ? mods.map(m => m.id).join(', ') : '0');
      push('Семантика связей', 'module.type[] → применимость к типу проекта. Дверь — навигационный якорь типа, не владелец модуля.');
    } else if (n.category === 'module') {
      const m = n.record || {};
      push('Название', m.name);
      const reqSrc = n.reqClass === 'required'
        ? `required=true / meta.required_modules (${(LIB_META.required_modules || []).join(', ')})`
        : n.reqClass === 'conditional'
          ? `meta.conditional_required / conditional_required_for`
          : 'required=false, отсутствует в required/conditional метаданных';
      push('Класс обязательности', `${REQ_LABEL[n.reqClass]} — источник: ${reqSrc}`);
      push('Применимость (type[])', (m.type || []).join(', ') + ' → типы проектов: ' + (m.type || []).map(t => PROJECT_TYPES[t] || t).join(', '));
      push('Описание', m.description);
      if (Array.isArray(m.fields) && m.fields.length) push('Поля', m.fields.join(', '));
      if (Array.isArray(m.source) && m.source.length) push('Источники (проекты)', m.source.join(', '));
      if (m.example) push('Пример', m.example);
      if (m.template) push('Шаблон', m.template);
      if (n.unassigned) pushHtml('Привязка', unavailable('module.type[] пуст или без совпадений с DOOR_REGISTRY'));
      else push('Навигационные якоря', (n.doorIds || []).map(id => nodeById(id)?.label || id).join(', '));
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
      const members = graph.nodes.filter(m => m.category === 'module' && m.unassigned);
      push('Состав', members.map(m => m.id).join(', ') || '—');
      push('Причина', 'Отсутствие явной машинно-читаемой связи module.type[] → door.type. Принадлежность НЕ выводится из имён или описаний.');
    }
    return `<dl>${rows.join('')}</dl>`;
  }

  // ================= node activation =================
  function activateDoor(doorId) {
    const n = nodeById(doorId);
    if (!n) return;
    // canonical behavior: door click = select branch
    if (onSelect && n.record && n.record.type) onSelect(n.record.type, n.record.id);
    // spatial behavior: progressive disclosure + details
    const wasOpen = state.revealedDoors.has(doorId);
    if (state.view !== 'all') {
      if (wasOpen) state.revealedDoors.delete(doorId); else state.revealedDoors.add(doorId);
      applyVisibility();
    }
    focusNode(doorId);
  }

  function onNodeActivate(n) {
    if (!n) return;
    if (n.category === 'door') { activateDoor(n.id); return; }
    if (n.category === 'group') {
      if (state.revealedGroups.has(n.id)) state.revealedGroups.delete(n.id);
      else state.revealedGroups.add(n.id);
      applyVisibility();
    }
    selectNode(n.id);
  }

  // ================= 3D scene =================
  function camDistance() {
    const w = glHost.clientWidth || 800;
    const h = glHost.clientHeight || 340;
    const aspect = w / h;
    // fit ~55 units wide, ~14 tall
    const vFov = 50 * Math.PI / 180;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const distW = 30 / Math.tan(hFov / 2);
    const distH = 9 / Math.tan(vFov / 2);
    return Math.max(distW, distH) * 1.05;
  }
  // Home camera: base fit distance + clearance for nearest module ring (z≈+16)
  function homeCamera() {
    const dist = camDistance();
    return { pos: new THREE.Vector3(0, dist * 0.16, dist + 24), target: new THREE.Vector3(0, 0, 0) };
  }

  function init3D() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(glHost.clientWidth || 800, glHost.clientHeight || 340);
    glHost.appendChild(renderer.domElement);
    state.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG);
    scene.fog = new THREE.FogExp2(BG, 0.012);
    state.scene = scene;

    // world group: parallax target (nodes/edges/core/dust live here; lights stay in scene)
    const world = new THREE.Group();
    scene.add(world);
    state.world = world;

    const camera = new THREE.PerspectiveCamera(50, (glHost.clientWidth || 800) / (glHost.clientHeight || 340), 0.1, 300);
    const home = homeCamera();
    camera.position.copy(home.pos);
    state.camera = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 12;
    controls.maxDistance = 160;
    controls.enablePan = false;
    state.controls = controls;
    // user input always wins: any camera interaction cancels fly-to animation
    controls.addEventListener('start', () => { state.focusAnim = null; });

    scene.add(new THREE.AmbientLight(0x8a8578, 0.9));
    const key = new THREE.DirectionalLight(0xfff2d8, 1.2); key.position.set(14, 20, 12); scene.add(key);
    const rim = new THREE.PointLight(GOLD, 60, 80); rim.position.set(-16, 12, -14); scene.add(rim);
    const fill = new THREE.PointLight(0x5aa9e6, 22, 60); fill.position.set(14, -8, 12); scene.add(fill);

    // core visual anchor
    const coreGroup = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: GOLD, emissive: GOLD, emissiveIntensity: 0.6,
      metalness: 0.7, roughness: 0.25, transparent: true, opacity: 0.95
    });
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 1), goldMat);
    const inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshBasicMaterial({ color: 0xf4d48b, wireframe: true, transparent: true, opacity: 0.75 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.5, 0.04, 8, 64),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2.3;
    const halo = new THREE.PointLight(GOLD, 70, 40);
    const hitMesh = new THREE.Mesh(new THREE.SphereGeometry(2.2, 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
    coreGroup.add(shell, inner, ring, halo, hitMesh);
    world.add(coreGroup);
    state.core = { group: coreGroup, shell, inner, ring };

    // --- golden starfield dust (adaptive count, additive glow) ---
    const DUST_MAX = 500, DUST_MIN = 120;
    const dustCount = 420;
    const dPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dPos[i * 3] = (Math.random() - 0.5) * 120;
      dPos[i * 3 + 1] = (Math.random() - 0.5) * 60;
      dPos[i * 3 + 2] = (Math.random() - 0.5) * 90 - 10;
    }
    const dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    const dMat = new THREE.PointsMaterial({
      color: 0xe8c877, size: 0.14, transparent: true, opacity: 0.7,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
    });
    const dust = new THREE.Points(dGeo, dMat);
    world.add(dust);
    state.dust = dust;
    state.dustGeo = dGeo;
    state.dustMax = dustCount;
    state.dustMin = DUST_MIN;
    state.dustCeil = DUST_MAX;
    state.nodeMeshes.set('core', hitMesh);
    hitMesh.userData.node = nodeById('core');
    hitMesh.userData.baseScale = hitMesh.scale.clone();
    hitMesh.userData.baseOpacity = 1;
    hitMesh.userData.baseEmissive = null;

    // edges
    for (const e of graph.edges) {
      const a = positions[e.from], b = positions[e.to];
      if (!a || !b) continue;
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(a.x, a.y, a.z), new THREE.Vector3(b.x, b.y, b.z)
      ]);
      let mat;
      if (e.kind === 'group') {
        mat = new THREE.LineDashedMaterial({ color: 0x6b6558, transparent: true, opacity: 0.4, dashSize: 1.6, gapSize: 1.2 });
      } else if (e.reqClass === 'required') {
        mat = new THREE.LineBasicMaterial({ color: 0xf0d089, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending });
      } else if (e.reqClass === 'conditional') {
        mat = new THREE.LineBasicMaterial({ color: 0xc9a86a, transparent: true, opacity: 0.38 });
      } else {
        mat = new THREE.LineDashedMaterial({ color: 0x8f8574, transparent: true, opacity: 0.3, dashSize: 1.4, gapSize: 1.4 });
      }
      const line = new THREE.Line(geo, mat);
      if (mat.isLineDashedMaterial) line.computeLineDistances();
      line.userData.edge = e;
      world.add(line);
      state.edgeLines.push(line);
    }

    // nodes
    for (const n of graph.nodes) {
      if (n.category === 'core') continue;
      const p = positions[n.id];
      if (!p) continue;
      const mesh = makeNodeMesh(n);
      mesh.position.set(p.x, p.y, p.z);
      mesh.userData.node = n;
      world.add(mesh);
      state.nodeMeshes.set(n.id, mesh);
    }

    applyDoorStatesToMeshes();
    window.addEventListener('resize', onResize);
    state.rafId = requestAnimationFrame(tick);
  }

  function makeNodeMesh(n) {
    let geo, mat;
    const color = new THREE.Color(n.color || GOLD);
    if (n.category === 'door') {
      geo = new THREE.OctahedronGeometry(1.35, 0);
      mat = new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 0.35,
        metalness: 0.65, roughness: 0.3, transparent: true, opacity: 0.95
      });
    } else if (n.category === 'module') {
      const r = n.reqClass === 'required' ? 0.4 : n.reqClass === 'conditional' ? 0.32 : 0.25;
      geo = new THREE.SphereGeometry(r, 18, 14);
      mat = new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: n.reqClass === 'required' ? 0.35 : 0.18,
        roughness: 0.45, transparent: true, opacity: 0.95
      });
    } else {
      geo = new THREE.DodecahedronGeometry(1.3, 0);
      mat = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.7 });
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.baseScale = mesh.scale.clone();
    mesh.userData.baseOpacity = mat.opacity ?? 1;
    mesh.userData.baseEmissive = mat.emissive ? mat.emissiveIntensity : null;
    mesh.userData.baseEmissiveColor = mat.emissive ? mat.emissive.getHex() : null;
    return mesh;
  }

  function applyDoorStatesToMeshes() {
    for (const n of graph.nodes) {
      if (n.category !== 'door') continue;
      const mesh = state.nodeMeshes.get(n.id);
      if (!mesh || !mesh.material.emissive) continue;
      const st = state.doorStates[n.id] || 'available';
      const meta = STATE_STYLE[st] || STATE_STYLE['available'];
      mesh.material.emissive.setHex(meta.emissive);
      mesh.material.emissiveIntensity = meta.intensity;
      mesh.userData.baseEmissive = meta.intensity;
      mesh.userData.baseEmissiveColor = meta.emissive;
    }
  }

  function tick() {
    if (state.disposed) return;
    const now = performance.now();
    // pause work when host hidden (display:none via syncSceneVisibility)
    if (glHost.clientWidth === 0) { state.rafId = requestAnimationFrame(tick); return; }
    // fps adaptive sampling for dust
    state.fpsAcc += 1; state.fpsN++;
    if (++state.adaptTick >= 90) {
      const fps = state.fpsN / (state.fpsAcc / 1000);
      state.fpsAcc = 0; state.fpsN = 0; state.adaptTick = 0;
      if (state.dustGeo && !state.reduced) {
        if (fps < 45 && state.dustMax > state.dustMin) {
          state.dustMax = Math.max(state.dustMin, state.dustMax - 80);
          state.dustGeo.setDrawRange(0, state.dustMax);
        } else if (fps > 57 && state.dustMax < state.dustCeil) {
          state.dustMax = Math.min(state.dustCeil, state.dustMax + 60);
          state.dustGeo.setDrawRange(0, state.dustMax);
        }
      }
    }
    if (state.core && !state.reduced && !state.focusAnim) {
      state.core.inner.rotation.y += 0.008;
      state.core.inner.rotation.x += 0.004;
      state.core.ring.rotation.z += 0.002;
      const s = 1 + Math.sin(now * 0.0012) * 0.03;
      state.core.shell.scale.setScalar(s);
    }
    if (!state.reduced) {
      for (const [id, t0] of state.appearing) {
        const mesh = state.nodeMeshes.get(id);
        if (!mesh) { state.appearing.delete(id); continue; }
        const t = Math.min(1, (now - t0) / 450);
        const back = 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
        const s = Math.max(0.001, back);
        mesh.scale.copy(mesh.userData.baseScale).multiplyScalar(s);
        if (t >= 1) { mesh.scale.copy(mesh.userData.baseScale); state.appearing.delete(id); }
      }
    } else {
      state.appearing.clear();
    }
    // gentle parallax on world group (does not fight OrbitControls)
    if (state.world) {
      const tx = state.reduced ? 0 : state.mouse.x * 1.1;
      const ty = state.reduced ? 0 : -state.mouse.y * 0.7;
      state.world.position.x += (tx - state.world.position.x) * 0.04;
      state.world.position.y += (ty - state.world.position.y) * 0.04;
    }
    if (state.dust && !state.reduced) state.dust.rotation.y += 0.0004;
    // advisor highlight flashes (visual only, auto-expire)
    if (state.flashes.size) {
      const t = performance.now();
      for (const [fid, until] of state.flashes) {
        const m = state.nodeMeshes.get(fid);
        if (!m) { state.flashes.delete(fid); continue; }
        if (t >= until) {
          if (m.material.emissive) {
            // restore correct state: selected glow if still selected, else base
            if (fid === state.selected) m.material.emissiveIntensity = SELECTED_EMISSIVE;
            else if (m.userData.baseEmissive !== null) m.material.emissiveIntensity = m.userData.baseEmissive;
          }
          state.flashes.delete(fid);
        }
      }
    }
    if (state.hovered) {
      const m = state.nodeMeshes.get(state.hovered);
      if (m && !state.appearing.has(state.hovered)) {
        const target = m.userData.baseScale.clone().multiplyScalar(1.22);
        m.scale.lerp(target, 0.2);
        if (m.material.emissive) m.material.emissiveIntensity = (m.userData.baseEmissive ?? 0.2) + 0.5;
      }
    }
    if (state.focusAnim) {
      const f = state.focusAnim;
      if (state.reduced) {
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
    state.rafId = requestAnimationFrame(tick);
  }

  function onResize() {
    if (!state.camera || !state.renderer || glHost.clientWidth === 0) return;
    state.camera.aspect = glHost.clientWidth / glHost.clientHeight;
    state.camera.updateProjectionMatrix();
    state.renderer.setSize(glHost.clientWidth, glHost.clientHeight);
  }

  // ================= 3D pointer =================
  function bindPointer3D() {
    const dom = state.renderer.domElement;
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();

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
      state.downPos = { x: ev.clientX, y: ev.clientY };
      state.moved = false;
      state.focusAnim = null; // user input interrupts fly-to
    });
    dom.addEventListener('pointermove', ev => {
      if (state.downPos && Math.hypot(ev.clientX - state.downPos.x, ev.clientY - state.downPos.y) > 6) state.moved = true;
      const rect = dom.getBoundingClientRect();
      state.mouse.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      state.mouse.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      if (!state.moved) {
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
      if (state.moved || !state.downPos) { state.downPos = null; return; }
      state.downPos = null;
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

  // ================= SVG fallback =================
  function renderFallback() {
    const W = 900, H = 340;
    const cx = W / 2, cy = H / 2 + 6;
    const scale = 8.5;
    const px = id => {
      const p = positions[id];
      return p ? [cx + p.x * scale, cy + p.z * scale * 0.55 - p.y * 3] : [cx, cy];
    };
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="spx-svg" role="img" aria-label="2D схема канонического графа">`;
    svg += `<defs><radialGradient id="spxbg" cx="50%" cy="45%" r="75%"><stop offset="0%" stop-color="#14110d"/><stop offset="100%" stop-color="#0b0a08"/></radialGradient></defs>`;
    svg += `<rect width="${W}" height="${H}" fill="url(#spxbg)"/>`;
    for (const e of graph.edges) {
      const a = nodeById(e.from), b = nodeById(e.to);
      if (!a || !b) continue;
      const [x1, y1] = px(e.from), [x2, y2] = px(e.to);
      const stroke = e.kind === 'group' ? '#6b6558' : e.reqClass === 'required' ? '#f0d089' : e.reqClass === 'conditional' ? '#c9a86a' : '#8f8574';
      const op = e.kind === 'group' ? 0.4 : e.reqClass === 'required' ? 0.55 : e.reqClass === 'conditional' ? 0.35 : 0.28;
      const dash = (e.reqClass === 'optional' || e.kind === 'group') ? ' stroke-dasharray="4 4"' : '';
      svg += `<line class="spx-svg-edge" data-from="${e.from}" data-to="${e.to}" x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${stroke}" stroke-opacity="${op}" stroke-width="1"${dash}/>`;
    }
    for (const n of graph.nodes) {
      if (n.category === 'core') continue;
      const [x, y] = px(n.id);
      const r = n.category === 'door' ? 11 : n.category === 'group' ? 9 : n.reqClass === 'required' ? 5.5 : n.reqClass === 'conditional' ? 4.5 : 3.5;
      const showLabel = n.category === 'door' || n.category === 'group' || n.reqClass === 'required';
      svg += `<g class="spx-svg-node cat-${n.category}" data-id="${n.id}" transform="translate(${x.toFixed(0)},${y.toFixed(0)})" style="cursor:pointer">`;
      if (n.category === 'group') {
        svg += `<polygon points="${[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`; }).join(' ')}" fill="none" stroke="${n.color || '#d8ad59'}" stroke-opacity="0.7"/>`;
      } else {
        const stColor = n.category === 'door' ? doorStateColor(n.id) : (n.color || '#d8ad59');
        svg += `<circle r="${r}" fill="${stColor}" fill-opacity="${n.category === 'door' ? 0.9 : 0.75}" stroke="${stColor}" stroke-opacity="0.9" stroke-width="1"/>`;
      }
      if (showLabel) {
        svg += `<text y="${-r - 4}" text-anchor="middle" fill="#cfcabb" font-size="9" pointer-events="none">${esc(n.label.length > 20 ? n.label.slice(0, 19) + '…' : n.label)}</text>`;
      }
      svg += `</g>`;
    }
    svg += `<text x="10" y="${H - 8}" fill="#8a8f85" font-size="10">2D FALLBACK — канонический граф (клик по узлу — сведения)</text></svg>`;
    fallbackSvg.innerHTML = svg;
    fallbackSvg.querySelectorAll('.spx-svg-node').forEach(el => state.svgNodes.set(el.dataset.id, el));
    fallbackSvg.querySelectorAll('.spx-svg-edge').forEach(el => { el.dataset.edgeKey = el.dataset.from + '>' + el.dataset.to; });
    fallbackSvg.onclick = ev => {
      const g = ev.target.closest('.spx-svg-node');
      if (!g) { clearSelection(); return; }
      const n = nodeById(g.dataset.id);
      if (n) onNodeActivate(n);
    };
    fallbackSvg.ondblclick = ev => {
      const g = ev.target.closest('.spx-svg-node');
      if (g) focusNode(g.dataset.id);
    };
    applyVisibility();
  }

  function doorStateColor(doorId) {
    const st = state.doorStates[doorId] || 'available';
    if (st === 'requires-input') return '#da8b80';
    if (st === 'ready') return '#f4d48b';
    return '#e8c877';
  }

  function renderFallbackEdges() {
    fallbackSvg.querySelectorAll('.spx-svg-edge').forEach(el => {
      const e = graph.edges.find(x => x.from === el.dataset.from && x.to === el.dataset.to);
      if (e) el.style.display = edgeVisible(e) ? '' : 'none';
    });
  }

  function enterFallback() {
    state.webgl = false;
    glHost.classList.add('hidden');
    fallbackHost.classList.remove('hidden');
    renderFallback();
  }

  // ================= controls =================
  function bindControls() {
    root.querySelector('.spx-controls').addEventListener('click', ev => {
      const btn = ev.target.closest('.spx-btn[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'all') showAll();
      else if (act === 'doors') doorsOnly();
      else if (act === 'reset') resetView();
    });
    root.querySelector('.spx-details-close').addEventListener('click', clearSelection);
  }

  // ================= header search integration =================
  function bindSearch() {
    const input = document.getElementById('spatialSearch');
    if (!input) return;
    const box = document.createElement('div');
    box.className = 'spx-search-results hidden';
    document.body.appendChild(box);
    let debounce = null;
    const close = () => box.classList.add('hidden');
    const position = () => {
      const r = input.getBoundingClientRect();
      box.style.left = Math.max(8, Math.min(r.left, window.innerWidth - 340)) + 'px';
      box.style.top = (r.bottom + 6) + 'px';
      box.style.width = Math.min(340, window.innerWidth - 16) + 'px';
    };
    const render = q => {
      const hits = searchIndex(searchIdx, q, 8);
      position();
      if (!hits.length) {
        box.innerHTML = '<div class="spx-sr-empty">Ничего не найдено в канонических данных</div>';
        box.classList.remove('hidden');
        return;
      }
      box.innerHTML = hits.map(h => {
        const n = nodeById(h.nodeId);
        return `<button type="button" class="spx-sr-item" data-id="${h.nodeId}" role="option">
          <span class="spx-sr-kind k-${h.kind}">${KIND_LABEL[h.kind] || h.kind}</span>
          <span class="spx-sr-label">${esc(n ? n.label : h.nodeId)}</span>
          <span class="spx-sr-sub">${esc(n ? n.sub : '')}</span>
        </button>`;
      }).join('');
      box.classList.remove('hidden');
      box.querySelectorAll('.spx-sr-item').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          close();
          input.value = '';
          revealNodeAndParents(id);
          focusNode(id);
        });
      });
    };
    const onInput = () => {
      clearTimeout(debounce);
      const q = input.value;
      if (!q.trim()) { close(); return; }
      debounce = setTimeout(() => render(q), 120);
    };
    const onKey = ev => {
      if (ev.key === 'Escape') { close(); input.blur(); }
      if (ev.key === 'Enter') {
        const first = box.querySelector('.spx-sr-item');
        if (first) first.click();
      }
    };
    input.addEventListener('input', onInput);
    input.addEventListener('keydown', onKey);
    const onDocClick = ev => {
      if (!ev.target.closest('.spx-search-wrap') && ev.target !== input && !ev.target.closest('.spx-search-results')) close();
    };
    const onWinResize = () => close();
    document.addEventListener('click', onDocClick);
    window.addEventListener('resize', onWinResize);
    state._searchCleanup = () => {
      box.remove();
      input.removeEventListener('input', onInput);
      input.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onDocClick);
      window.removeEventListener('resize', onWinResize);
    };
  }

  // ================= AI advisor (V6.4, read-only, optional) =================
  let advisor = null;
  function flashNode(id) {
    const m = state.nodeMeshes.get(id);
    if (m && m.material.emissive) {
      m.material.emissiveIntensity = Math.max(m.material.emissiveIntensity ?? 0, 1.3);
      state.flashes.set(id, performance.now() + 1400);
    }
    const svgNode = state.svgNodes.get(id);
    if (svgNode) {
      svgNode.classList.add('spx-flash');
      setTimeout(() => svgNode.classList.remove('spx-flash'), 1400);
    }
  }
  try {
    advisor = createAdvisor(root, {
      getNode: id => nodeById(id),
      highlightNode: flashNode,
      focusNode: id => focusNode(id)
    });
  } catch (err) {
    console.warn('AI advisor unavailable, Spatial Shell unaffected:', err);
    advisor = null;
  }

  // ================= boot =================
  renderDoorbar();
  bindControls();
  bindSearch();
  applyVisibility();

  try {
    init3D();
    applyVisibility();
    bindPointer3D();
  } catch (err) {
    console.error('Spatial WebGL init failed, using SVG fallback:', err);
    enterFallback();
  }

  // ================= public API (Scene3D-compatible) =================
  const api = {
    mode,
    get use3D() { return state.webgl; },
    doors: {},
    DOORS: SCENE_DOORS,
    setDoorStates(states) {
      state.doorStates = { ...(states || {}) };
      applyDoorStatesToMeshes();
      refreshDoorbarStates();
      if (!state.webgl) renderFallback();
    },
    highlightDoor(id) {
      const mesh = state.nodeMeshes.get(id);
      if (mesh && mesh.material.emissive) {
        const base = mesh.userData.baseEmissive ?? 0.4;
        mesh.material.emissiveIntensity = 1.4;
        setTimeout(() => {
          if (!state.disposed && mesh.material.emissive) mesh.material.emissiveIntensity = base;
        }, 2400);
      }
      const chip = doorbar.querySelector(`[data-door-id="${id}"]`);
      if (chip) {
        chip.classList.add('spx-doorchip--flash');
        setTimeout(() => chip.classList.remove('spx-doorchip--flash'), 2400);
      }
      focusNode(id);
    },
    destroy() {
      state.disposed = true;
      if (advisor) { try { advisor.destroy(); } catch (e) {} advisor = null; }
      if (state.rafId) cancelAnimationFrame(state.rafId);
      window.removeEventListener('resize', onResize);
      if (state._rmCleanup) state._rmCleanup();
      if (state.controls && state.controls.dispose) state.controls.dispose();
      if (state._searchCleanup) state._searchCleanup();
      if (state.renderer) {
        state.renderer.dispose();
        const dom = state.renderer.domElement;
        if (dom && dom.parentNode) dom.parentNode.removeChild(dom);
      }
      if (state.scene) {
        state.scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach(m => m.dispose && m.dispose());
          }
        });
      }
      state.nodeMeshes.clear();
      state.edgeLines = [];
      container.innerHTML = '';
      container.classList.remove('spx-host');
    }
  };
  // doors map for API parity (doorId → chip element)
  SCENE_DOORS.forEach(sd => { api.doors[sd.id] = doorbar.querySelector(`[data-door-id="${sd.id}"]`); });

  return api;
}
