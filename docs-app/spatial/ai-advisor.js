// V6.4 AI Advisor — local deterministic recommendation engine for Spatial Shell.
// STRICT READ-ONLY per docs/PRODUCT_INTERACTION_CONTRACT_v1.0.md:
//   - no state.data mutation, no toggleModule, no persistence, no export calls
//   - no external LLM / network / dependencies
//   - recommendations are PROPOSED; registry facts are VERIFIED canonical metadata
//   - UI actions limited to: highlight node, focus node, open existing hint/details
import {
  MODULE_LIBRARY, LIB_META,
  doorByType, moduleRequirement, moduleDoorLinks
} from './data-adapter.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Same global-lexical read pattern as data-adapter.js (constructor-v2.js `state` is a top-level const).
const _readGlobal = (typeof Function === 'function')
  ? new Function('n', 'try { return (typeof globalThis !== "undefined" && globalThis[n] !== undefined) ? globalThis[n] : eval(n); } catch (e) { return undefined; }')
  : () => undefined;

const REQ_LABEL = { required: 'обязательный', conditional: 'условный', optional: 'опциональный' };
const STATUS_LABEL = {
  VERIFIED: 'VERIFIED · канонический реестр',
  PROPOSED: 'PROPOSED · рекомендация ассистента',
  'NOT VERIFIED': 'NOT VERIFIED'
};

function projectData() {
  try {
    const s = _readGlobal('state');
    return (s && s.data) ? s.data : null;
  } catch (e) { return null; }
}

function modules() {
  return (MODULE_LIBRARY && Array.isArray(MODULE_LIBRARY.modules)) ? MODULE_LIBRARY.modules : [];
}

// Conditional requirement applies only when its actual schema confirms the project type.
function conditionalForType(mod, typeLetter) {
  if (!typeLetter) return false;
  const condMap = LIB_META.conditional_required || {};
  const list = condMap[mod.id];
  if (Array.isArray(list) && list.includes(typeLetter)) return true;
  if (Array.isArray(mod.conditional_required_for) && mod.conditional_required_for.includes(typeLetter)) return true;
  return false;
}

// Any conditional metadata exists at all (regardless of which types it covers).
function hasConditionalMeta(mod) {
  const condMap = LIB_META.conditional_required || {};
  const list = condMap[mod.id];
  return (Array.isArray(list) && list.length > 0) ||
         (Array.isArray(mod.conditional_required_for) && mod.conditional_required_for.length > 0);
}

// Per-type requirement status for display — never upgrades conditional to mandatory.
function reqStatusForType(mod, typeLetter) {
  if (moduleRequirement(mod) === 'required') return 'обязательное (подтверждено: required / required_modules)';
  if (conditionalForType(mod, typeLetter)) return `условное, применимо к типу ${typeLetter} (подтверждено метаданными)`;
  if (hasConditionalMeta(mod)) return 'условное только для других типов проектов';
  if (moduleRequirement(mod) === 'optional') return 'опциональный';
  return 'не подтверждён';
}

function applicableToDoor(mod, doorId, typeLetter) {
  const { doorIds } = moduleDoorLinks(mod);
  if (doorIds.includes(doorId)) return true;
  // fallback: explicit type[] letter match (same canonical semantics, applicability only)
  return Array.isArray(mod.type) && mod.type.includes(typeLetter);
}

function analyze(selectedId, getNode) {
  const recs = [];
  const data = projectData();
  const typeLetter = (data && typeof data.type === 'string' && ['A', 'B', 'C', 'D'].includes(data.type)) ? data.type : null;
  const typeSpecific = (data && data.typeSpecific) || {};
  const seq = () => 'rec-' + Math.random().toString(36).slice(2, 8);

  const push = r => recs.push({ id: seq(), ...r });

  if (!typeLetter) {
    push({
      kind: 'no-door', moduleId: null, doorId: null,
      title: 'Ветка проекта не выбрана',
      explanation: 'AI Advisor не может оценивать требования без выбранной двери (типа проекта A–D). Выберите дверь в Spatial Shell или на шаге 0 Конструктора.',
      reqClass: null, verification: 'PROPOSED',
      action: null
    });
    return recs;
  }

  const door = doorByType(typeLetter);
  const doorId = door ? door.id : null;
  const doorLabel = door ? `${door.title} (тип ${typeLetter})` : `тип ${typeLetter}`;

  // Contextual note when a specific node is selected
  const node = selectedId ? getNode(selectedId) : null;
  if (node && node.category === 'module') {
    const m = node.record || {};
    const checked = typeSpecific[`module_${m.id}`] === true;
    const reqClass = node.reqClass;
    push({
      kind: 'module-context', moduleId: m.id, doorId,
      title: `${m.id} — ${m.name || node.label}`,
      explanation: `Класс: ${REQ_LABEL[reqClass] || reqClass}; для типа ${typeLetter}: ${reqStatusForType(m, typeLetter)}. Применимость: ${(m.type || []).join(', ') || 'UNASSIGNED'} → типы проектов (не владение). В проекте: ${checked ? 'модуль отмечен' : 'модуль НЕ отмечен'}.`,
      reqClass, verification: 'VERIFIED',
      action: { kind: 'focus', nodeId: m.id, label: 'Фокус на модуле' }
    });
    if (node.hint) {
      push({
        kind: 'hint-available', moduleId: m.id, doorId,
        title: 'Доступна подсказка HINTS',
        explanation: `Для поля ${node.hint.field || m.id} есть каноническая подсказка: «${String(node.hint.description || '').slice(0, 140)}».`,
        reqClass, verification: 'VERIFIED',
        action: { kind: 'focus', nodeId: m.id, label: 'Открыть подсказку' }
      });
    }
  }

  // Requirement scan for the active door type
  const applicable = modules().filter(m => applicableToDoor(m, doorId, typeLetter));
  let optionalCount = 0;
  for (const m of applicable) {
    const checked = typeSpecific[`module_${m.id}`] === true;
    const reqClass = moduleRequirement(m);
    const isCond = conditionalForType(m, typeLetter);
    const hasFields = Array.isArray(m.fields) && m.fields.length > 0;
    const inputVal = typeSpecific[`input_${m.id}`];
    const inputEmpty = hasFields && (typeof inputVal !== 'string' || !inputVal.trim());
    let pushed = false;

    // missing requirement — only when module is NOT checked (unchanged semantics)
    if (!checked && (reqClass === 'required' || isCond)) {
      push({
        kind: isCond ? 'missing-conditional' : 'missing-required', moduleId: m.id, doorId,
        title: `${m.id} — ${REQ_LABEL[isCond ? 'conditional' : 'required']}: не отмечен`,
        explanation: isCond
          ? `Условное требование подтверждено: meta.conditional_required / conditional_required_for включает тип ${typeLetter}. Модуль применим к ${doorLabel}, но не выбран в проекте.`
          : `Обязательный модуль (MODULE_LIBRARY.meta.required_modules / required=true), применим к ${doorLabel}, но не выбран в проекте.`,
        reqClass: isCond ? 'conditional' : 'required', verification: 'VERIFIED',
        action: { kind: 'highlight', nodeId: m.id, label: 'Подсветить модуль' }
      });
      pushed = true;
    }

    // checked module with empty input → suggest filling via existing UI (any reqClass)
    if (checked && inputEmpty) {
      push({
        kind: 'fill-input', moduleId: m.id, doorId,
        title: `${m.id} — поля не заполнены`,
        explanation: `Модуль отмечен, но input_${m.id} пуст. Заполните через Конструктор (шаг модулей) — AI не изменяет данные.`,
        reqClass, verification: 'VERIFIED',
        action: { kind: 'focus', nodeId: m.id, label: 'Открыть модуль' }
      });
      pushed = true;
    }

    // optional applicable, unchecked → low-priority PROPOSED tip (max 3)
    if (!checked && !pushed && optionalCount < 3) {
      optionalCount++;
      const condOther = !isCond && hasConditionalMeta(m);
      push({
        kind: 'optional-tip', moduleId: m.id, doorId,
        title: condOther ? `${m.id} — опционально (условный для других типов)` : `${m.id} — опциональный модуль`,
        explanation: condOther
          ? `Условное требование подтверждено метаданными только для других типов проектов; для типа ${typeLetter} модуль опционален. Применим к ${doorLabel} (type[] → применимость). Решение за пользователем.`
          : `Применим к ${doorLabel} (type[] → применимость). Может быть полезен; решение за пользователем.`,
        reqClass: 'optional', verification: 'PROPOSED',
        action: { kind: 'highlight', nodeId: m.id, label: 'Подсветить' }
      });
    }
  }

  if (!recs.length) {
    push({
      kind: 'all-good', moduleId: null, doorId,
      title: 'Обязательные модули покрыты',
      explanation: `Для типа ${typeLetter} все подтверждённые обязательные и условные требования отмечены в проекте.`,
      reqClass: null, verification: 'VERIFIED', action: null
    });
  }
  return recs;
}

// ---------- Panel UI ----------
export function createAdvisor(root, hooks) {
  const { getNode, highlightNode, focusNode } = hooks || {};
  let panel = null, reopen = null, body = null, lastRecs = [];
  let destroyed = false, dismissed = false;

  function ensureDom() {
    if (panel) return;
    panel = document.createElement('aside');
    panel.className = 'spx-advisor hidden';
    panel.setAttribute('role', 'complementary');
    panel.setAttribute('aria-label', 'AI Assistant');
    panel.innerHTML = `
      <div class="spx-advisor-head">
        <span class="spx-advisor-title">✦ AI Assistant</span>
        <span class="spx-advisor-badge">read-only</span>
        <button type="button" class="spx-btn spx-advisor-close" aria-label="Скрыть ассистента">✕</button>
      </div>
      <div class="spx-advisor-body" aria-live="polite"></div>`;
    root.appendChild(panel);
    body = panel.querySelector('.spx-advisor-body');
    panel.querySelector('.spx-advisor-close').addEventListener('click', () => {
      dismissed = true;
      panel.classList.add('hidden');
      if (reopen) reopen.classList.remove('hidden');
    });
    reopen = document.createElement('button');
    reopen.type = 'button';
    reopen.className = 'spx-advisor-reopen hidden';
    reopen.textContent = '✦ AI';
    reopen.setAttribute('aria-label', 'Показать AI Assistant');
    reopen.addEventListener('click', () => {
      dismissed = false;
      panel.classList.remove('hidden');
      reopen.classList.add('hidden');
    });
    root.appendChild(reopen);
  }

  function render(recs) {
    lastRecs = recs || [];
    if (!body) return;
    if (!lastRecs.length) {
      body.innerHTML = '<div class="spx-advisor-empty">Нет рекомендаций. Выберите дверь или узел графа.</div>';
      return;
    }
    const statusClass = v => 'st-' + String(v || '').replace(/\s+/g, '-');
    body.innerHTML = lastRecs.map((r, i) => `
      <article class="spx-advisor-msg" style="animation-delay:${Math.min(i * 60, 300)}ms">
        <header>
          <strong>${esc(r.title)}</strong>
          <span class="spx-advisor-status ${statusClass(r.verification)}">${esc(STATUS_LABEL[r.verification] || r.verification)}</span>
        </header>
        <p>${esc(r.explanation)}</p>
        ${r.reqClass ? `<span class="spx-advisor-req">${esc(REQ_LABEL[r.reqClass] || r.reqClass)}</span>` : ''}
        ${r.action ? `<div class="spx-advisor-actions"><button type="button" class="spx-btn" data-ai="${i}">${esc(r.action.label)}</button></div>` : ''}
      </article>`).join('');
    body.querySelectorAll('[data-ai]').forEach(btn => {
      btn.addEventListener('click', () => {
        const r = lastRecs[Number(btn.dataset.ai)];
        if (!r || !r.action) return;
        try {
          if (r.action.kind === 'highlight' && typeof highlightNode === 'function') highlightNode(r.action.nodeId);
          else if (r.action.kind === 'focus' && typeof focusNode === 'function') focusNode(r.action.nodeId);
        } catch (e) { /* advisor action failure must not break shell */ }
      });
    });
  }

  return {
    onSelection(selectedId) {
      if (destroyed || dismissed) return; // dismissed panel stays hidden until explicit reopen
      try {
        ensureDom();
        panel.classList.remove('hidden');
        if (reopen) reopen.classList.add('hidden');
        body.innerHTML = '<div class="spx-advisor-loading">Анализирую канонические данные…</div>';
        // defer so loading state paints; analysis is synchronous & cheap
        setTimeout(() => {
          if (destroyed) return;
          try { render(analyze(selectedId, getNode)); }
          catch (e) {
            body.innerHTML = `<div class="spx-advisor-error">AI Advisor: ошибка анализа — ${esc(e.message)}. Spatial Shell продолжает работать.</div>`;
          }
        }, 30);
      } catch (e) { /* advisor failure must never break Spatial Shell */ }
    },
    destroy() {
      destroyed = true;
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
      if (reopen && reopen.parentNode) reopen.parentNode.removeChild(reopen);
      panel = null; reopen = null; body = null;
    }
  };
}
