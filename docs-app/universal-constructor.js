import { createProject, createKnowledge, createEvidence, createRelationship, updateRelationship, createId, validateProject, graphEdges, effectiveVerificationStatus, resolveActionDueAt, DomainRegistry, assessQuality, generatePortableSarcophagus, restorePortableSarcophagus, previewPortableSarcophagus, createPortableZip, parsePortableZip } from '../src/universal-core/index.mjs';
import { IndexedDbWorkspace } from '../src/universal-core/index.mjs';

const DOMAIN_MODEL_KEY = 'constructor.domain-model/v1';
const RECOVERY_KEY = 'constructor.recovery-evidence/v1';
const SUGGESTED_KINDS = [
  ['FACT', 'Факт'], ['ASSUMPTION', 'Предположение'], ['UNKNOWN', 'Неизвестное'], ['QUESTION', 'Вопрос'],
  ['OBSERVATION', 'Наблюдение'], ['DECISION', 'Решение'], ['PLAN', 'План'], ['REQUIREMENT', 'Требование'],
  ['CONSTRAINT', 'Ограничение'], ['RISK', 'Риск'], ['AI_SUGGESTION', 'Предложение ИИ']
];
const LABELS = { PROJECT: 'Проект', KNOWLEDGE: 'Знание', EVIDENCE: 'Доказательство', ACTION: 'Действие' };
const RELATIONSHIPS_EDITABLE = new Set(['HAS_KNOWLEDGE', 'HAS_EVIDENCE', 'HAS_ACTION', 'SUPPORTS', 'CHALLENGES', 'CONTRADICTS', 'AFFECTS', 'DEPENDS_ON', 'RELATED_TO', 'IMPLEMENTS']);

// ===== P0.2 Russian presentation layer (display only; stored values unchanged) =====
const FALLBACK_ERROR = 'Не удалось выполнить операцию. Проверьте данные и повторите попытку.';
const KIND_LABELS = { FACT: 'Факт', ASSUMPTION: 'Предположение', UNKNOWN: 'Неизвестное', QUESTION: 'Вопрос', OBSERVATION: 'Наблюдение', DECISION: 'Решение', PLAN: 'План', REQUIREMENT: 'Требование', CONSTRAINT: 'Ограничение', RISK: 'Риск', AI_SUGGESTION: 'Предложение ИИ' };
const VERIFICATION_LABELS = { VERIFIED: 'Проверено', UNVERIFIED: 'Не проверено', REVIEW_REQUIRED: 'Требуется проверка', SUPPORTED: 'Подтверждено', CHALLENGED: 'Оспорено', DISPUTED: 'Спорно', REJECTED: 'Отклонено', SUPERSEDED: 'Заменено' };
const ORIGIN_LABELS = { USER_INPUT: 'Введено пользователем', EXTERNAL_SOURCE: 'Внешний источник', IMPORTED: 'Импортировано', AI_SUGGESTION: 'Предложено ИИ', SYSTEM_DERIVED: 'Сформировано системой', UNSPECIFIED_LEGACY: 'Источник не указан' };
const EVIDENCE_STATUS_LABELS = { ACTIVE: 'Активно', WITHDRAWN: 'Отозвано', INVALIDATED: 'Аннулировано' };
const ACTION_STATUS_LABELS = { OPEN: 'Открыто', DONE: 'Выполнено' };
const REL_STATE_LABELS = { DRAFT: 'Черновик', VALIDATED: 'Проверено', REJECTED: 'Отклонено' };
const REL_TYPE_LABELS = { HAS_KNOWLEDGE: 'Содержит знание', HAS_EVIDENCE: 'Содержит доказательство', HAS_ACTION: 'Содержит действие', SUPPORTS: 'Подтверждает', CHALLENGES: 'Оспаривает', CONTRADICTS: 'Противоречит', DEPENDS_ON: 'Зависит от', RELATED_TO: 'Связано с', IMPLEMENTS: 'Реализует', AFFECTS: 'Влияет на' };
const QUALITY_STATUS_LABELS = { PASS: 'Пройдено', FAIL: 'Не пройдено', UNKNOWN: 'Нет данных', READY: 'Готово', NOT_READY: 'Не готово', REVIEW_REQUIRED: 'Требуется проверка', NO_RECORDED_CONTRADICTIONS: 'Противоречий не зафиксировано' };
const RECOVERY_FIELD_LABELS = { validatedExport: 'Проверенный экспорт существует', independentBackupVerified: 'Независимая резервная копия проверена', restoreProcedureDocumented: 'Процедура восстановления описана', restoreTestCompleted: 'Тест восстановления выполнен' };
const labelOf = (map, value) => (typeof value === 'string' && map[value]) || value;

const ERR_MAP = [
  [/IndexedDB is unavailable/i, 'Локальное хранилище браузера недоступно. Проверьте настройки браузера и повторите попытку.'],
  [/Archived projects must be restored/i, 'Проект находится в архиве. Сначала восстановите его из обзора.'],
  [/Malformed project JSON|Invalid or oversized project JSON/i, 'Файл проекта повреждён или имеет неподдерживаемый формат.'],
  [/Invalid restored project|Invalid project:|Cannot assess invalid project|Cannot build graph from invalid project/i, null],
  [/Duplicate project ID rejected/i, 'Проект с таким идентификатором уже существует в рабочем пространстве.'],
  [/Backup conflicts with existing project IDs/i, 'Резервная копия конфликтует с уже существующими проектами.'],
  [/Invalid backup:/i, 'Резервная копия повреждена или имеет неподдерживаемый формат.'],
  [/Workspace backup verification failed/i, 'Проверка восстановленной копии не пройдена; импортированные данные удалены.'],
  [/Imported project verification failed/i, 'Проверка импортированного проекта не пройдена; предыдущие данные восстановлены.'],
  [/Replacement backup verification failed/i, 'Проверка резервной копии перед заменой не пройдена; исходный проект сохранён.'],
  [/Verified replacement backup is required/i, 'Для замены проекта требуется проверенная резервная копия.'],
  [/Rollback revision conflict|Rollback verification failed/i, 'Конфликт версий при откате. Проверьте список резервных копий.'],
  [/Backup not found/i, 'Резервная копия не найдена.'],
  [/Project changed after replacement backup/i, 'Проект изменился после создания резервной копии; исходные данные сохранены.'],
  [/Replacement revision changed/i, 'Версия проекта изменилась после создания копии; исходный проект сохранён.'],
  [/Replacement requires the current project revision/i, 'Для замены требуется актуальная версия проекта.'],
  [/Secure UUIDv4 generation is unavailable/i, 'Внутренняя ошибка генерации идентификатора. Обратитесь к разработчику.'],
  [/Portable package must contain exactly four files|missing a required file/i, 'Портативный пакет повреждён: не хватает файлов.'],
  [/Local JSZip 3\.10\.1 is unavailable/i, 'Библиотека для работы с архивами не загружена. Перезагрузите страницу.'],
  [/exceeds the .*byte|entity limit .* exceeded/i, 'Созданные данные превышают допустимый размер.'],
  [/unsupported format/i, 'Неподдерживаемый формат файла.'],
  [/unsupported version/i, 'Неподдерживаемая версия формата.'],
  [/project must be an object/i, 'Неверная структура проекта.'],
  [/maximum nesting depth exceeded/i, 'Данные вложены слишком глубоко.'],
  [/number must be finite/i, 'Недопустимое числовое значение.'],
  [/value is not JSON-compatible/i, 'Значение не совместимо с JSON.'],
  [/unsafe property name/i, 'Недопустимое имя поля в данных.']
];

const ERR_PATH_ROOTS = { '$': 'данные', project: 'проект', records: 'записи знаний', evidence: 'доказательства', relationships: 'связи', actions: 'действия', formatId: 'формат', schemaVersion: 'версия схемы', exportedAt: 'дата экспорта', extensions: 'расширения', recovery: 'восстановление' };
const ERR_FIELDS = { id: 'идентификатор', name: 'название', content: 'содержимое', kind: 'тип', title: 'название', status: 'статус', type: 'тип', description: 'описание', source: 'источник', target: 'цель', validation: 'корректность', provenance: 'происхождение', origin: 'источник', actorType: 'тип автора', createdAt: 'дата создания', updatedAt: 'дата обновления', timestamps: 'даты', domains: 'области', objectives: 'цели', context: 'контекст', metadata: 'метаданные', version: 'версия', decision: 'решение', constraint: 'ограничение', risk: 'риск', options: 'варианты', alternatives: 'альтернативы', consequences: 'последствия', rationale: 'обоснование', selectedOption: 'выбранный вариант', contentHash: 'хеш содержимого', statusChangedAt: 'дата смены статуса', statusReason: 'причина статуса', instructions: 'инструкции', entityType: 'тип элемента', verification: 'проверка', endpoint: 'элемент' };
const ERR_REASONS = [
  [/non-empty string required|expected non-empty string/, 'требуется непустой текст'],
  [/string required|expected string$/, 'требуется текст'],
  [/expected string array/, 'ожидается список текстовых значений'],
  [/expected object/, 'ожидается объект'],
  [/expected array/, 'ожидается список'],
  [/expected UUIDv4/, 'ожидается корректный идентификатор'],
  [/duplicate identifier/, 'дублирующийся идентификатор'],
  [/invalid identifier/, 'некорректный идентификатор'],
  [/invalid timestamp|invalid timestamps|valid ISO timestamps required/, 'некорректная дата'],
  [/invalid origin/, 'некорректное происхождение'],
  [/invalid actor type/, 'некорректный тип автора'],
  [/unsupported status/, 'неподдерживаемый статус'],
  [/invalid lifecycle state|invalid state/, 'некорректный статус'],
  [/non-empty relationship identifier required/, 'требуется тип связи'],
  [/invalid typed endpoint/, 'некорректный элемент связи'],
  [/dangling or mistyped endpoint/, 'связь указывает на несуществующий или неверный элемент'],
  [/endpoint types are not allowed for/, 'несовместимые типы элементов для связи'],
  [/custom relationship endpoints are not registered\/allowed for/, 'типы элементов для этой связи не зарегистрированы'],
  [/self-reference is not allowed/, 'элемент не может ссылаться сам на себя'],
  [/AFFECTS source must be DECISION/, 'источником связи AFFECTS должно быть решение'],
  [/VERIFIED requires human or trusted external authority/, 'статус «Проверено» требует проверки человеком или доверенным источником'],
  [/VERIFIED requires an authorized review timestamp/, 'статус «Проверено» требует даты авторизованной проверки'],
  [/AI suggestion requires authorized review/, 'предложение ИИ требует авторизованной проверки перед сменой статуса'],
  [/withdrawn\/invalidated evidence requires/, 'для отозванного или аннулированного доказательства нужны дата и причина'],
  [/entity limit .* exceeded/, 'превышен лимит записей проекта'],
  [/duplicate domain identifiers/, 'дублирующиеся идентификаторы областей'],
  [/expected domain references with identifiers/, 'ожидаются ссылки на области с идентификаторами'],
  [/required$/, 'обязательное поле'],
  [/expected/, 'неверное значение']
];

function localizePath(path) {
  return String(path).split('.').map((segment, i) => {
    const root = segment.match(/^([A-Za-z_$][\w$]*)(.*)$/);
    if (!root) return segment;
    const [, name, rest] = root;
    const translated = ERR_PATH_ROOTS[name] ?? ERR_FIELDS[name] ?? name;
    return (i === 0 ? translated : translated) + rest;
  }).join('.');
}

function localizeValidationPart(part) {
  const match = part.match(/^(.+?):\s*(.+)$/);
  if (!match) return null;
  const [, path, reason] = match;
  if (!/^[\w$.[\]-]+$/.test(path)) return null;
  const reasonRu = ERR_REASONS.find(([re]) => re.test(reason))?.[1] ?? 'неверное значение';
  return `${localizePath(path)}: ${reasonRu}`;
}

function localizeError(message) {
  if (typeof message !== 'string' || !message.trim()) return FALLBACK_ERROR;
  if (/[А-Яа-яЁё]/.test(message)) return message;
  for (const [pattern, ru] of ERR_MAP) {
    if (!pattern.test(message)) continue;
    if (ru === null) {
      const inner = message.replace(/^[^:]*:\s*/, '');
      const parts = inner.split('; ').map(localizeValidationPart);
      if (parts.every(Boolean)) return parts.join('; ');
      return FALLBACK_ERROR;
    }
    return ru;
  }
  const parts = message.split('; ').map(localizeValidationPart);
  if (parts.every(Boolean) && parts.length) return parts.join('; ');
  console.debug('[uc] Untranslated error presented to user:', message);
  return FALLBACK_ERROR;
}

const $ = selector => document.querySelector(selector);
const state = { workspace: null, row: null, section: 'dashboard', noticeTimer: null, pending: null, actionDueAtOriginal: null };
const now = () => new Date().toISOString();
const text = (value, fallback = '—') => typeof value === 'string' && value.length ? value : fallback;
const provenance = (origin, source = '') => ({ origin, actorType: origin === 'AI_SUGGESTION' ? 'AI' : origin === 'IMPORTED' ? 'IMPORT' : 'HUMAN', actorId: 'local-user', ...(source ? { source: { description: source } } : {}) });

function node(tag, { className, attrs = {}, textContent } = {}) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  for (const [key, value] of Object.entries(attrs)) if (value !== undefined && value !== null) item.setAttribute(key, String(value));
  if (textContent !== undefined) item.textContent = String(textContent);
  return item;
}
function clear(element) { element.replaceChildren(); }
function splitLines(value) { return value.split(/\r?\n/).map(s => s.trim()).filter(Boolean); }
function parseObject(value, label) {
  let parsed;
  try { parsed = JSON.parse(value || '{}'); } catch { throw new Error(`${label} должен быть корректным JSON`); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error(`${label} должен быть JSON-объектом`);
  return parsed;
}
function parseDefinitionLines(value, fields, label) {
  return splitLines(value).map((line, i) => {
    const parts = line.split('|').map(x => x.trim());
    if (parts.length < fields || parts.slice(0, fields).some(x => !x)) throw new Error(`${label}, строка ${i + 1}: ожидается ${fields} обязательных поля через |`);
    return parts;
  });
}
function domainId(label) {
  const slug = label.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 72);
  return `user/${slug || `domain-${createId()}`}`;
}
function currentProject() { return state.row?.data ?? null; }
function extension(project, key, fallback = {}) { return project.extensions?.[key] ?? fallback; }
function getDomainModels(project = currentProject()) {
  if (!project) return [];
  const stored = extension(project, DOMAIN_MODEL_KEY, null);
  if (Array.isArray(stored?.domains)) return stored.domains.filter(model => model && typeof model === 'object');
  return stored?.id ? [stored] : [];
}
function getDomainModel(project = currentProject(), id) {
  const models = getDomainModels(project);
  if (id) return models.find(model => model.id === id) ?? null;
  const activeId = extension(project, DOMAIN_MODEL_KEY, {})?.activeDomainId;
  return models.find(model => model.id === activeId) ?? models[0] ?? null;
}
function validateDomainModels(models) {
  const registry = new DomainRegistry(), classificationIds = new Set();
  const endpointTypes = new Set(['PROJECT', 'KNOWLEDGE', 'EVIDENCE', 'ACTION']);
  for (const model of models) {
    if (typeof model.id !== 'string' || !model.id.trim() || typeof model.version !== 'string' || !model.version.trim()) throw new Error('Каждая модель области требует стабильный идентификатор и версию.');
    for (const item of model.classifications ?? []) {
      if (!item.id?.trim() || !item.label?.trim()) throw new Error('Каждая классификация требует идентификатор и название.');
      if (item.verificationEligible !== undefined && typeof item.verificationEligible !== 'boolean') throw new Error(`Классификация ${item.id} имеет некорректное правило проверки.`);
      if (classificationIds.has(item.id)) throw new Error(`Дублирующийся идентификатор классификации проекта: ${item.id}`);
      classificationIds.add(item.id);
    }
    for (const item of model.entityTypes ?? []) if (!item.id?.trim() || !item.label?.trim()) throw new Error('Каждое описание сущности требует идентификатор и название.');
    for (const item of model.terminology ?? []) if (!item.term?.trim() || !item.definition?.trim()) throw new Error('Каждая запись терминологии требует термин и определение.');
    if ((model.requiredMetadataFields ?? []).some(field => !field.trim())) throw new Error('Обязательные поля метаданных области не могут быть пустыми.');
    for (const relation of model.relationshipTypes ?? []) {
      if (typeof relation.type !== 'string' || !relation.type.trim() || typeof relation.label !== 'string' || !relation.label.trim() || !Array.isArray(relation.sourceTypes) || !Array.isArray(relation.targetTypes) || !relation.sourceTypes.length || !relation.targetTypes.length || [...relation.sourceTypes, ...relation.targetTypes].some(type => !endpointTypes.has(type))) throw new Error(`Пользовательская связь ${relation.type ?? '(без имени)'} имеет некорректный идентификатор или тип конца.`);
    }
    registry.register({ id: model.id, version: model.version, relationshipTypes: model.relationshipTypes ?? [] });
  }
}

function buildRegistry(project = currentProject()) {
  const registry = new DomainRegistry();
  if (!project) return registry;
  const models = getDomainModels(project);
  for (const domain of project.project.domains) {
    const def = models.find(model => model.id === domain.id) ?? null;
    try {
      if (!registry.get(domain.id)) registry.register({
        id: domain.id,
        version: domain.version ?? def?.version ?? '1.0.0',
        validateMetadata: metadata => {
          const required = Array.isArray(def?.requiredMetadataFields) ? def.requiredMetadataFields : [];
          return required.filter(key => !Object.prototype.hasOwnProperty.call(metadata, key)).map(key => `required domain metadata missing: ${key}`);
        },
        relationshipTypes: Array.isArray(def?.relationshipTypes) ? def.relationshipTypes : []
      });
    } catch { /* malformed imported domain definitions stay preserved but inactive until repaired */ }
  }
  return registry;
}

function showNotice(message, isError = false) {
  const notice = $('#notice');
  notice.textContent = isError ? localizeError(message) : message;
  notice.hidden = false;
  notice.classList.toggle('error', isError);
  clearTimeout(state.noticeTimer);
  state.noticeTimer = setTimeout(() => { notice.hidden = true; }, 6500);
}
function setSaveState(value) { $('#save-state').textContent = value; }

async function commitMutation(mutator, successMessage = 'Проект сохранён.') {
  if (!state.row) throw new Error('Сначала откройте проект.');
  const before = structuredClone(state.row.data);
  setSaveState('Сохранение…');
  try {
    mutator(state.row.data);
    state.row.data.project.updatedAt = now();
    state.row = await state.workspace.save(state.row.data, { expectedRevision: state.row.revision });
    setSaveState('Сохранено');
    await renderWorkspace();
    showNotice(successMessage);
  } catch (error) {
    state.row.data = before;
    setSaveState('Не удалось сохранить');
    showNotice(error.message, true);
    throw error;
  }
}

function switchSection(name) {
  state.section = name;
  document.querySelectorAll('.uc-section').forEach(section => {
    const sectionName = section.id.replace('section-', '');
    if (SpatialWorkspace.windows.has(sectionName)) return;
    section.hidden = section.id !== `section-${name}`;
  });
  document.querySelectorAll('.uc-nav-item').forEach(button => {
    const active = button.dataset.section === name;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  const labels = { dashboard: 'Ваши проекты', project: currentProject()?.project.name ?? 'Проект', domain: 'Модель предметной области', knowledge: 'Знания', evidence: 'Доказательства', relationships: 'Связи', decisions: 'Решения и действия', quality: 'Показатели качества', portability: 'Импорт и экспорт' };
  $('#page-title').textContent = labels[name] ?? 'Конструктор саркофагов';
  if (SpatialWorkspace.windows.has(name)) SpatialWorkspace.focus(name);
  const render = name === 'dashboard' ? renderDashboard() : currentProject() ? renderWorkspace() : Promise.resolve();
  render.catch(error => showNotice(error.message, true));
}

function setProjectNavEnabled(enabled) {
  document.querySelectorAll('.uc-nav-item').forEach(button => {
    const availableWithoutProject = ['dashboard', 'portability'].includes(button.dataset.section);
    button.disabled = !availableWithoutProject && !enabled;
    button.setAttribute('aria-disabled', String(!availableWithoutProject && !enabled));
  });
}

function statCard(value, label) {
  const card = node('div', { className: 'uc-stat' });
  card.append(node('strong', { textContent: value }), node('span', { textContent: label }));
  return card;
}

async function renderDashboard() {
  const includeArchived = $('#show-archived').checked;
  const rows = await state.workspace.list({ includeArchived });
  const active = rows.filter(row => !row.archivedAt);
  const records = active.reduce((sum, row) => sum + row.data.records.length, 0);
  const evidence = active.reduce((sum, row) => sum + row.data.evidence.length, 0);
  const summary = $('#workspace-summary'); clear(summary);
  summary.append(statCard(String(active.length), 'Активных проектов'), statCard(String(records), 'Записей знаний'), statCard(String(evidence), 'Доказательств'), statCard('6', 'Независимых показателей качества'));
  const list = $('#project-list'); clear(list);
  if (!rows.length) {
    const empty = node('div', { className: 'uc-empty', textContent: 'Проектов пока нет. Создайте пространство для любой темы — даже той, у которой ещё нет устоявшейся предметной области.' });
    empty.style.gridColumn = '1 / -1'; list.append(empty); return;
  }
  for (const row of rows) {
    const card = node('article', { className: 'uc-project-card' });
    const domainNames = row.data.project.domains.map(domain => domain.metadata?.displayName ?? domain.id);
    card.append(node('span', { className: 'uc-domain-pill', textContent: domainNames.join(' · ') || 'Область не указана' }));
    card.append(node('h3', { textContent: row.data.project.name }));
    card.append(node('p', { textContent: row.data.project.description || 'Описание не указано.' }));
    const meta = node('div', { className: 'uc-project-meta' });
    meta.append(node('span', { textContent: `${row.data.records.length} знаний` }), node('span', { textContent: `${row.data.evidence.length} доказательств` }), node('span', { textContent: `${row.data.relationships.length} связей` }));
    const miniQuality = assessQuality(row.data);
    meta.append(node('span', { textContent: `Структура ${miniQuality.structuralCompleteness.score ?? 'н/д'}%` }));
    meta.append(node('span', { textContent: `Создан ${new Date(row.data.project.createdAt).toLocaleDateString('ru-RU')}` }), node('span', { textContent: `Обновлён ${new Date(row.updatedAt).toLocaleDateString('ru-RU')}` }));
    card.append(meta);
    const actions = node('div', { className: 'uc-card-actions' });
    if (row.archivedAt) {
      const badge = node('span', { className: 'uc-tag warn', textContent: 'В АРХИВЕ' }); actions.append(badge);
      actions.append(actionButton('Восстановить проект', 'restore-project', row.id, 'uc-button secondary'));
    } else {
      actions.append(actionButton('Открыть пространство', 'open-project', row.id, 'uc-button primary'));
      actions.append(actionButton('В архив', 'archive-project', row.id, 'uc-button quiet'));
    }
    card.append(actions); list.append(card);
  }
}

function actionButton(label, action, id, className = 'uc-button quiet') {
  const button = node('button', { className, textContent: label, attrs: { type: 'button', 'data-action': action, 'data-id': id } });
  return button;
}

async function openProject(id) {
  const row = await state.workspace.load(id);
  if (!row) throw new Error('Проект больше не существует в этом рабочем пространстве.');
  state.row = row;
  setProjectNavEnabled(!row.archivedAt);
  $('#new-project-open').textContent = '＋ Новый саркофаг';
  if (row.archivedAt) throw new Error('Проект в архиве. Восстановите его из обзора перед редактированием.');
  await renderWorkspace();
  switchSection('project');
}

function domainReference(label, prior = null) {
  if (prior) return { ...prior, metadata: { ...(prior.metadata ?? {}), displayName: prior.metadata?.displayName ?? label } };
  return { id: domainId(label), version: '1.0.0', metadata: { displayName: label } };
}

function collectDomainReferences(primary, additional, previous = []) {
  const labels = [primary, ...splitLines(additional)].map(x => x.trim()).filter(Boolean);
  const oldByLabel = new Map(previous.map(item => [item.metadata?.displayName ?? item.id, item]));
  const refs = labels.map(label => domainReference(label, oldByLabel.get(label)));
  if (new Set(refs.map(ref => ref.id)).size !== refs.length) throw new Error('Идентификаторы областей в проекте должны быть уникальными.');
  return refs;
}

function fillProjectForm(project) {
  if (!project) return;
  const domains = project.project.domains;
  $('#project-name').value = project.project.name;
  $('#project-domain').value = domains[0]?.metadata?.displayName ?? domains[0]?.id ?? '';
  $('#project-domains').value = domains.slice(1).map(d => d.metadata?.displayName ?? d.id).join('\n');
  $('#project-description').value = project.project.description;
  $('#project-objectives').value = project.project.objectives.join('\n');
  $('#project-context').value = JSON.stringify(project.project.context, null, 2);
  $('#project-domain-metadata').value = JSON.stringify(Object.fromEntries(domains.map(domain => [domain.id, domain.metadata ?? {}])), null, 2);
  $('#project-recovery').value = project.recovery.instructions;
}

function modelAsLines(items, render) { return Array.isArray(items) ? items.filter(item => item && typeof item === 'object').map(render).join('\n') : ''; }
function fillDomainModel(project) {
  const model = getDomainModel(project) ?? {};
  $('#domain-model-id').value = model.id ?? project.project.domains[0]?.id ?? '';
  $('#domain-model-version').value = model.version ?? project.project.domains[0]?.version ?? '1.0.0';
  $('#domain-classifications').value = modelAsLines(model.classifications, x => `${x.id} | ${x.label} | ${x.description ?? ''} | ${x.verificationEligible === false ? 'false' : 'true'}`);
  $('#domain-entities').value = modelAsLines(model.entityTypes, x => `${x.id} | ${x.label} | ${x.description ?? ''}`);
  $('#domain-relations').value = modelAsLines(model.relationshipTypes, x => `${x.type} | ${x.label} | ${(Array.isArray(x.sourceTypes) ? x.sourceTypes : []).join(',')} | ${(Array.isArray(x.targetTypes) ? x.targetTypes : []).join(',')}`);
  $('#domain-terms').value = modelAsLines(model.terminology, x => `${x.term} | ${x.definition}`);
  $('#domain-required-fields').value = (model.requiredMetadataFields ?? []).join('\n');
  const preview = $('#domain-model-preview'); clear(preview);
  const models = getDomainModels(project);
  if (!models.length) preview.append(node('div', { className: 'uc-empty', textContent: 'Пользовательской структуры области пока нет. Проект остаётся корректным и без неё.' }));
  else for (const item of models) preview.append(recordCard(`${item.id} · ${item.version}`, `${item.classifications?.length ?? 0} классификаций · ${item.entityTypes?.length ?? 0} описаний сущностей · ${item.relationshipTypes?.length ?? 0} пользовательских типов связей`, [`${item.terminology?.length ?? 0} терминов`], [actionButton('Изменить область', 'edit-domain-model', item.id)]));
}

function fillSelect(select, options, placeholder = 'Выберите…', selectedValue = '') {
  clear(select);
  select.append(node('option', { textContent: placeholder, attrs: { value: '' } }));
  for (const option of options) {
    const item = node('option', { textContent: option.label, attrs: { value: option.value } });
    if (option.value === selectedValue) item.selected = true;
    select.append(item);
  }
}

function entityOptions(project) {
  const values = [{ value: `PROJECT|${project.project.id}`, label: `Проект · ${project.project.name}` }];
  for (const item of project.records) values.push({ value: `KNOWLEDGE|${item.id}`, label: `Знание · ${item.title || item.content.slice(0, 85)}` });
  for (const item of project.evidence) values.push({ value: `EVIDENCE|${item.id}`, label: `Доказательство · ${item.type} · ${item.description.slice(0, 65)}` });
  for (const item of project.actions) values.push({ value: `ACTION|${item.id}`, label: `Действие · ${item.title}` });
  return values;
}
function makeEndpoint(value) {
  const [entityType, id] = value.split('|');
  if (!['PROJECT', 'KNOWLEDGE', 'EVIDENCE', 'ACTION'].includes(entityType) || !id) throw new Error('Выберите корректный конец связи.');
  return { entityType, id };
}

function fillKnowledgeFormOptions(project) {
  const models = getDomainModels(project);
  const kinds = new Map(SUGGESTED_KINDS.map(([id, label]) => [id, label]));
  for (const model of models) for (const item of Array.isArray(model.classifications) ? model.classifications.filter(x => x && typeof x.id === 'string' && typeof x.label === 'string') : []) kinds.set(item.id, item.label);
  for (const record of project.records) if (!kinds.has(record.kind)) kinds.set(record.kind, record.kind);
  const filter = $('#knowledge-filter'), existingFilter = filter.value;
  for (const option of [...filter.options]) if (option.dataset.dynamic) option.remove();
  for (const [id, label] of kinds) {
    const option = node('option', { textContent: label, attrs: { value: id, 'data-dynamic': 'true' } }); filter.append(option);
  }
  if ([...filter.options].some(option => option.value === existingFilter)) filter.value = existingFilter; else filter.value = 'ALL';
  fillSelect($('#knowledge-kind'), [...kinds].map(([value, label]) => ({ value, label })), 'Выберите классификацию');
}

function recordCard(title, body, tags = [], buttons = null) {
  const card = node('article', { className: 'uc-record-card' });
  card.append(node('h3', { textContent: title }));
  if (body) card.append(node('p', { textContent: body }));
  if (tags.length) {
    const meta = node('div', { className: 'uc-record-meta' });
    for (const value of tags) meta.append(node('span', { className: 'uc-tag', textContent: value }));
    card.append(meta);
  }
  if (buttons) { const row = node('div', { className: 'uc-record-buttons' }); row.append(...buttons); card.append(row); }
  return card;
}
function renderEmpty(target, message) { clear(target); target.append(node('div', { className: 'uc-empty', textContent: message })); }

function renderKnowledge(project) {
  fillKnowledgeFormOptions(project);
  const filter = $('#knowledge-filter').value;
  const list = $('#knowledge-list'); clear(list);
  const records = project.records.filter(record => filter === 'ALL' || (filter === 'UNVERIFIED' ? ['UNVERIFIED', 'REVIEW_REQUIRED'].includes(record.verification.status) : filter === 'AI_SUGGESTION' ? record.provenance.origin === 'AI_SUGGESTION' : record.kind === filter));
  if (!records.length) { renderEmpty(list, 'Нет записей для этого вида. Добавьте утверждение или выберите другой фильтр.'); return; }
  for (const record of records) {
    const status = effectiveVerificationStatus(project, record.id);
    const tags = [labelOf(KIND_LABELS, record.kind), labelOf(VERIFICATION_LABELS, status), labelOf(ORIGIN_LABELS, record.provenance.origin), `создано ${new Date(record.createdAt).toLocaleDateString('ru-RU')}`];
    if (record.verification.authority?.id) tags.push(`проверил(а): ${record.verification.authority.id}`);
    const buttons = [actionButton('Изменить', 'edit-knowledge', record.id), actionButton('Удалить…', 'delete-knowledge', record.id, 'uc-button danger')];
    if (status !== 'VERIFIED') buttons.unshift(actionButton(status === 'REVIEW_REQUIRED' ? 'Проверить' : 'Проверить…', 'verify-knowledge', record.id, 'uc-button secondary'));
    const card = recordCard(record.title || record.content.slice(0, 95), record.content, tags, buttons);
    if (record.sourceDescription) card.append(node('p', { textContent: `Источник: ${record.sourceDescription}` }));
    const links = project.relationships.filter(rel => rel.source?.id === record.id || rel.target?.id === record.id);
    if (links.length) card.append(node('p', { textContent: `Сохранённые связи: ${links.map(rel => `${labelOf(REL_TYPE_LABELS, rel.type) || rel.type} · ${endpointLabel(findEntity(project, rel.source), rel.source)} → ${endpointLabel(findEntity(project, rel.target), rel.target)}`).join(' | ')}` }));
    if (record.domainExtension && Object.keys(record.domainExtension).length) card.append(node('p', { textContent: `Данные области: ${JSON.stringify(record.domainExtension)}` }));
    if (status === 'REVIEW_REQUIRED') card.append(node('p', { className: 'uc-tag warn', textContent: 'Изменение доказательств или связей требует проверки человеком.' }));
    list.append(card);
  }
}

function renderEvidence(project) {
  fillSelect($('#evidence-record'), project.records.map(record => ({ value: record.id, label: `${labelOf(KIND_LABELS, record.kind)} · ${record.title || record.content.slice(0, 90)}` })), 'Нет связанной записи');
  const list = $('#evidence-list'); clear(list);
  if (!project.evidence.length) { renderEmpty(list, 'Доказательств пока нет. Источники можно связывать со знаниями как подтверждающие или оспаривающие.'); return; }
  for (const evidence of project.evidence) {
    const relations = project.relationships.filter(rel => rel.source?.id === evidence.id && ['SUPPORTS', 'CHALLENGES'].includes(rel.type));
    const linked = relations.map(rel => `${labelOf(REL_TYPE_LABELS, rel.type) || rel.type} ${project.records.find(record => record.id === rel.target.id)?.title ?? 'запись не найдена'}`);
    const tags = [evidence.type, labelOf(EVIDENCE_STATUS_LABELS, evidence.status), ...linked];
    const buttons = [actionButton('Изменить', 'edit-evidence', evidence.id, 'uc-button secondary')];
    if (evidence.status === 'ACTIVE') {
      buttons.push(actionButton('Отозвать…', 'withdraw-evidence', evidence.id, 'uc-button quiet'));
      buttons.push(actionButton('Аннулировать…', 'invalidate-evidence', evidence.id, 'uc-button danger'));
    }
    list.append(recordCard(evidence.description, `Ссылка на источник: ${evidence.source?.uri ?? evidence.source?.description ?? 'Не указана'}${evidence.statusReason ? `\nПричина статуса: ${evidence.statusReason}` : ''}`, tags, buttons));
  }
}

function renderRelationships(project) {
  const items = entityOptions(project);
  fillSelect($('#relationship-source'), items, 'Выберите источник');
  fillSelect($('#relationship-target'), items, 'Выберите цель');
  const custom = getDomainModels(project).flatMap(model => Array.isArray(model.relationshipTypes) ? model.relationshipTypes.filter(item => item && typeof item.type === 'string') : []);
  const editableTypes = new Set([...RELATIONSHIPS_EDITABLE, ...custom.map(item => item.type)]);
  const types = [
    ['HAS_KNOWLEDGE', 'Содержит знание'], ['HAS_EVIDENCE', 'Содержит доказательство'], ['HAS_ACTION', 'Содержит действие'], ['SUPPORTS', 'Подтверждает'], ['CHALLENGES', 'Оспаривает'], ['CONTRADICTS', 'Противоречит'], ['DEPENDS_ON', 'Зависит от'], ['RELATED_TO', 'Связано с'], ['IMPLEMENTS', 'Реализует'], ['AFFECTS', 'Влияет на']
  ].map(([value, label]) => ({ value, label }));
  for (const item of custom) types.push({ value: item.type, label: `${item.label} · ${item.type}` });
  const knownTypes = new Set(types.map(item => item.value));
  for (const rel of project.relationships) if (!knownTypes.has(rel.type)) types.push({ value: rel.type, label: `Незарегистрированный · ${rel.type}` });
  fillSelect($('#relationship-type'), types, 'Выберите тип связи');
  const list = $('#relationship-list'); clear(list);
  const edges = graphEdges(project, { registry: buildRegistry(project) });
  if (!project.relationships.length) { renderEmpty(list, 'Сохранённых связей пока нет.'); return; }
  for (const rel of project.relationships) {
    const source = findEntity(project, rel.source), target = findEntity(project, rel.target);
    const valid = edges.some(edge => edge.id === rel.id);
    const tags = [labelOf(REL_TYPE_LABELS, rel.type) || rel.type, labelOf(REL_STATE_LABELS, rel.validation), valid ? 'отображается на схеме' : 'не отображается'];
    const editable = editableTypes.has(rel.type);
    const actions = editable ? [actionButton('Изменить', 'edit-relationship', rel.id), actionButton('Удалить…', 'delete-relationship', rel.id, 'uc-button danger')] : [];
    if (!editable) tags.push('неизвестный тип сохранён; редактирование отключено');
    list.append(recordCard(`${endpointLabel(source, rel.source)} → ${labelOf(REL_TYPE_LABELS, rel.type) || rel.type} → ${endpointLabel(target, rel.target)}`, rel.description || 'Без описания.', tags, actions));
  }
}

function findEntity(project, endpoint) {
  if (!endpoint) return null;
  if (endpoint.entityType === 'KNOWLEDGE') return project.records.find(item => item.id === endpoint.id);
  if (endpoint.entityType === 'EVIDENCE') return project.evidence.find(item => item.id === endpoint.id);
  if (endpoint.entityType === 'ACTION') return project.actions.find(item => item.id === endpoint.id);
  if (endpoint.entityType === 'PROJECT' && project.project.id === endpoint.id) return project.project;
  return null;
}
function endpointLabel(entity, endpoint) { return entity?.title ?? entity?.description ?? entity?.type ?? entity?.content?.slice(0, 75) ?? `${endpoint?.entityType ?? 'Unknown'}:${endpoint?.id ?? '?'}`; }

function renderDecisions(project) {
  const list = $('#decision-list'); clear(list);
  const records = project.records.filter(item => ['DECISION', 'CONSTRAINT', 'RISK', 'QUESTION', 'PLAN'].includes(item.kind));
  if (!records.length && !project.actions.length) { renderEmpty(list, 'Решений, вопросов, ограничений, рисков и действий пока нет.'); return; }
  for (const record of records) {
    const details = record.decision ?? record.constraint ?? record.risk ?? {};
    const detailText = [details.rationale, details.selectedOption ? `Выбрано: ${details.selectedOption}` : '', details.impact ? `Влияние: ${details.impact}` : '', details.response ? `Мера: ${details.response}` : '', details.alternatives?.length ? `Альтернативы: ${details.alternatives.join('; ')}` : '', details.consequences?.length ? `Последствия: ${details.consequences.join('; ')}` : ''].filter(Boolean).join('\n');
    list.append(recordCard(`${labelOf(KIND_LABELS, record.kind) || record.kind}: ${record.title ?? record.content.slice(0, 100)}`, `${record.content}${detailText ? `\n${detailText}` : ''}`, [labelOf(VERIFICATION_LABELS, record.verification.status), labelOf(ORIGIN_LABELS, record.provenance.origin)], [actionButton('Удалить…', 'delete-knowledge', record.id, 'uc-button danger')]));
  }
  for (const action of project.actions) {
    const buttons = [actionButton('Изменить', 'edit-action', action.id, 'uc-button secondary')];
    if (action.status !== 'DONE') buttons.push(actionButton('Отметить выполненной', 'complete-action', action.id, 'uc-button secondary'));
    list.append(recordCard(`Задача: ${action.title}`, action.description ?? '', [labelOf(ACTION_STATUS_LABELS, action.status), ...(action.dueAt ? [`срок ${action.dueAt}`] : []), labelOf(ORIGIN_LABELS, action.provenance.origin)], buttons));
  }
}

const QUALITY_INFO = [
  ['structuralCompleteness', 'Полнота структуры', 'Обязательные поля проекта заполнены. Отсутствующие поля — не доказательство неверной информации.'],
  ['evidenceCoverage', 'Покрытие доказательствами', 'Записи, допускающие проверку, связанные с активными подтверждающими доказательствами. Доказательство само по себе не доказывает утверждение.'],
  ['verificationCoverage', 'Покрытие проверкой', 'Записи, допускающие проверку, с явной авторизованной проверкой. Предложения ИИ никогда не считаются проверенными.'],
  ['contradictionStatus', 'Статус противоречий', 'Зафиксированные связи противоречия, требующие проверки; победитель не выбирается автоматически.'],
  ['dependencyIntegrity', 'Целостность зависимостей', 'Объявленные зависимости, которые разрешаются и проверяются.'],
  ['recoveryReadiness', 'Готовность к восстановлению', 'Независимые условия: экспорт, резервная копия, процедура восстановления и тест восстановления.']
];
function renderQuality(project) {
  const recovery = extension(project, RECOVERY_KEY, {});
  const quality = assessQuality(project, { recovery, classifications: getDomainModels(project).flatMap(model => Array.isArray(model.classifications) ? model.classifications : []) });
  const grid = $('#quality-grid'); clear(grid);
  for (const [key, title, explanation] of QUALITY_INFO) {
    const value = quality[key];
    const card = node('article', { className: 'uc-quality-card' });
    card.append(node('h3', { textContent: title }));
    let display;
    if ('score' in value) display = value.score === null ? 'н/д' : `${value.score}%`;
    else if ('ratio' in value) display = value.ratio === null ? 'н/д' : `${Math.round(value.ratio * 100)}% (${value.numerator}/${value.denominator})`;
    else if (key === 'contradictionStatus') display = `${value.count} · ${labelOf(QUALITY_STATUS_LABELS, value.status)}`;
    else display = labelOf(QUALITY_STATUS_LABELS, value.status);
    card.append(node('div', { className: 'uc-quality-value', textContent: display }));
    card.append(node('p', { textContent: explanation }));
    if (key === 'verificationCoverage' && value.reviewRequiredRecordIds.length) card.append(node('p', { className: 'uc-tag warn', textContent: `${value.reviewRequiredRecordIds.length} записей требуют проверки` }));
    if (key === 'recoveryReadiness') {
      const checks = node('div', { className: 'uc-form-stack' });
      for (const [field, label] of [['validatedExport', 'Проверенный экспорт существует'], ['independentBackupVerified', 'Независимая резервная копия проверена'], ['restoreTestCompleted', 'Тест восстановления выполнен']]) {
        const wrapper = node('label', { className: 'uc-check-inline' });
        const input = node('input', { attrs: { type: 'checkbox', 'data-recovery': field } }); input.checked = recovery[field] === true;
        wrapper.append(input, document.createTextNode(label)); checks.append(wrapper);
      }
      const checklist = node('ul');
      for (const [field, status] of Object.entries(value.checks)) checklist.append(node('li', { textContent: `${RECOVERY_FIELD_LABELS[field] ?? field}: ${labelOf(QUALITY_STATUS_LABELS, status)}` }));
      card.append(checks, checklist);
    }
    grid.append(card);
  }
}

function renderExport(project) {
  const preview = $('#export-preview'); clear(preview);
  const files = generatePortableSarcophagus(project, { registry: buildRegistry(project) });
  const box = node('div', { className: 'uc-preview-box' });
  box.append(node('strong', { textContent: 'Проверенный канонический пакет' }));
  const list = node('ul');
  for (const [name, content] of files) list.append(node('li', { textContent: `${name} · ${new TextEncoder().encode(content).byteLength.toLocaleString('ru-RU')} байт` }));
  box.append(list, node('p', { textContent: 'JSON-пакет сохраняет пользовательские поля и неизвестные расширения. Markdown-файлы — читаемые представления.' }));
  preview.append(box);
}

async function renderBackups() {
  const list = $('#backup-list'); clear(list);
  const backups = await state.workspace.listBackups(currentProject()?.project.id);
  if (!backups.length) { renderEmpty(list, 'Резервных копий для этого проекта нет. Копия создаётся и проверяется перед каждой подтверждённой заменой.'); return; }
  for (const backup of backups) {
    const card = recordCard(`Копия · ${backup.projectId}`, `Сохранена ${new Date(backup.createdAt).toLocaleString('ru-RU')} из версии ${backup.previousRevision}.`, [backup.reason], [actionButton('Восстановить эту копию…', 'rollback-backup', backup.id, 'uc-button secondary')]);
    list.append(card);
  }
}

async function renderWorkspace() {
  const project = currentProject();
  if (!project) { setProjectNavEnabled(false); await renderDashboard(); return; }
  fillProjectForm(project);
  fillDomainModel(project);
  renderKnowledge(project);
  renderEvidence(project);
  renderRelationships(project);
  renderDecisions(project);
  renderQuality(project);
  renderExport(project);
  await renderBackups();
  setProjectNavEnabled(!state.row.archivedAt);
  $('#new-project-open').disabled = false;
}

function resetKnowledgeForm() {
  $('#knowledge-form').reset(); $('#knowledge-id').value = ''; $('#knowledge-extension').value = '{}'; $('#knowledge-form-title').textContent = 'Добавить утверждение'; $('#knowledge-cancel').hidden = true;
  if (currentProject()) fillKnowledgeFormOptions(currentProject());
}

function resetEvidenceForm() {
  $('#evidence-form').reset(); $('#evidence-id').value = '';
  $('#evidence-record').disabled = false; $('#evidence-relation').disabled = false;
  $('#evidence-form').querySelector('[type="submit"]').textContent = 'Добавить доказательство';
  $('#evidence-form-title').textContent = 'Добавить доказательство'; $('#evidence-cancel').hidden = true;
  if (currentProject()) fillSelect($('#evidence-record'), currentProject().records.map(record => ({ value: record.id, label: `${labelOf(KIND_LABELS, record.kind)} · ${record.title || record.content.slice(0, 90)}` })), 'Нет связанной записи');
}

function resetActionForm() {
  $('#action-form').reset(); $('#action-id').value = '';
  state.actionDueAtOriginal = null;
  $('#action-due-clear').checked = false;
  $('#action-due-hint').textContent = '';
  $('#action-form').querySelector('[type="submit"]').textContent = 'Добавить задачу';
  $('#action-cancel').hidden = true;
}

function bindUI() {
  $('#workspace-nav').addEventListener('click', event => {
    const button = event.target.closest('[data-section]');
    if (button && !button.disabled) switchSection(button.dataset.section);
  });
  document.querySelector('[data-action="new-project"]')?.addEventListener('click', () => $('#new-project-dialog').showModal());
  $('#new-project-open').addEventListener('click', () => $('#new-project-dialog').showModal());
  $('#new-project-dialog').addEventListener('click', event => {
    if (event.target.closest('button[value="cancel"]')) $('#new-project-dialog').close('cancel');
  });
  $('#show-archived').addEventListener('change', () => renderDashboard().catch(error => showNotice(error.message, true)));
  $('#knowledge-filter').addEventListener('change', () => currentProject() && renderKnowledge(currentProject()));
  $('#new-project-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (event.submitter?.value === 'cancel') { $('#new-project-dialog').close(); return; }
    try {
      const name = $('#new-name').value.trim();
      if (!name) throw new Error('Укажите название проекта.');
      const refs = collectDomainReferences($('#new-domain').value, $('#new-domains').value);
      const project = createProject({ name, description: $('#new-description').value.trim(), domains: refs, objectives: splitLines($('#new-objectives').value), context: parseObject($('#new-context').value, 'Контекст') });
      const validation = validateProject(project);
      if (!validation.valid) throw new Error(validation.errors.join('; '));
      state.row = await state.workspace.create(project);
      $('#new-project-dialog').close(); $('#new-project-form').reset(); $('#new-context').value = '{}';
      await renderWorkspace(); switchSection('project'); showNotice('Новый независимый проект создан.');
    } catch (error) { showNotice(error.message, true); }
  });
  $('#save-project').addEventListener('click', async () => {
    try {
      const context = parseObject($('#project-context').value, 'Контекст');
      const metadataByDomain = parseObject($('#project-domain-metadata').value, 'Метаданные областей');
      for (const [id, metadata] of Object.entries(metadataByDomain)) if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata)) throw new Error(`Метаданные области ${id} должны быть JSON-объектом.`);
      await commitMutation(project => {
        project.project.name = $('#project-name').value.trim();
        if (!project.project.name) throw new Error('Укажите название проекта.');
        project.project.description = $('#project-description').value;
        project.project.domains = collectDomainReferences($('#project-domain').value, $('#project-domains').value, project.project.domains);
        for (const domain of project.project.domains) if (Object.prototype.hasOwnProperty.call(metadataByDomain, domain.id)) domain.metadata = metadataByDomain[domain.id];
        project.project.objectives = splitLines($('#project-objectives').value);
        project.project.context = context;
        project.recovery.instructions = $('#project-recovery').value;
      }, 'Данные проекта сохранены.');
    } catch (error) { showNotice(error.message, true); }
  });
  $('#save-domain-model').addEventListener('click', async () => {
    try {
      const id = $('#domain-model-id').value.trim();
      if (!id) throw new Error('Укажите идентификатор области перед сохранением её модели.');
      const version = $('#domain-model-version').value.trim() || '1.0.0';
      const classifications = parseDefinitionLines($('#domain-classifications').value, 2, 'Классификация').map(([id, label, description = '', eligible = 'true']) => {
        if (!['true', 'false'].includes(eligible.toLowerCase())) throw new Error(`Классификация ${id}: признак допуска к проверке должен быть true или false.`);
        return { id, label, description, verificationEligible: eligible.toLowerCase() === 'true' };
      });
      const entityTypes = parseDefinitionLines($('#domain-entities').value, 2, 'Сущность').map(([id, label, description = '']) => ({ id, label, description }));
      const relationshipTypes = parseDefinitionLines($('#domain-relations').value, 4, 'Связь').map(([type, label, source, target]) => ({ type, label, sourceTypes: source.split(',').map(x => x.trim()), targetTypes: target.split(',').map(x => x.trim()) }));
      const terminology = parseDefinitionLines($('#domain-terms').value, 2, 'Термин').map(([term, definition]) => ({ term, definition }));
      const requiredMetadataFields = splitLines($('#domain-required-fields').value);
      const nextModel = { id, version, classifications, entityTypes, relationshipTypes, terminology, requiredMetadataFields };
      validateDomainModels([...getDomainModels(currentProject()).filter(model => model.id !== id), nextModel]);
      await commitMutation(project => {
        const existingDomain = project.project.domains.find(domain => domain.id === id);
        if (existingDomain) existingDomain.version = version;
        else project.project.domains.push({ id, version, metadata: { displayName: id } });
        const stored = extension(project, DOMAIN_MODEL_KEY, {});
        const models = getDomainModels(project).filter(model => model.id !== id);
        models.push(nextModel);
        project.extensions[DOMAIN_MODEL_KEY] = { ...stored, activeDomainId: id, domains: models };
      }, 'Структура области сохранена в расширении проекта.');
    } catch (error) { showNotice(error.message, true); }
  });
  $('#knowledge-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const id = $('#knowledge-id').value;
      const kind = $('#knowledge-kind').value;
      if (!kind) throw new Error('Выберите классификацию.');
      const extra = parseObject($('#knowledge-extension').value, 'Данные предметной области');
      const input = { title: $('#knowledge-title').value.trim(), content: $('#knowledge-content').value, kind, provenance: provenance($('#knowledge-origin').value, $('#knowledge-source').value.trim()), verification: { status: 'UNVERIFIED' }, sourceDescription: $('#knowledge-source').value.trim(), domainExtension: extra, requiresEvidence: $('#knowledge-requires-evidence').checked };
      if (!input.title || !input.content.trim()) throw new Error('Укажите название и содержание.');
      await commitMutation(project => {
        if (id) {
          const record = project.records.find(item => item.id === id); if (!record) throw new Error('Запись знания была удалена в другой операции.');
          const previousVerification = record.verification;
          const substantiveChange = record.title !== input.title || record.content !== input.content || record.kind !== input.kind || JSON.stringify(record.provenance) !== JSON.stringify(input.provenance) || record.sourceDescription !== input.sourceDescription || JSON.stringify(record.domainExtension) !== JSON.stringify(input.domainExtension) || record.requiresEvidence !== input.requiresEvidence;
          Object.assign(record, input, { updatedAt: now() });
          record.verification = previousVerification.status === 'VERIFIED' && substantiveChange ? { status: 'REVIEW_REQUIRED' } : previousVerification;
        } else createKnowledge(project, { ...input, now: now() });
      }, id ? 'Запись знания обновлена.' : 'Запись знания добавлена.');
      resetKnowledgeForm();
    } catch (error) { showNotice(error.message, true); }
  });
  $('#knowledge-cancel').addEventListener('click', resetKnowledgeForm);
  $('#evidence-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const editId = $('#evidence-id').value;
      const type = $('#evidence-type').value.trim();
      const description = $('#evidence-description').value.trim();
      if (!type || !description) throw new Error('Укажите тип и описание доказательства.');
      if (editId) {
        await commitMutation(project => {
          const evidence = project.evidence.find(item => item.id === editId);
          if (!evidence) throw new Error('Доказательство было удалено в другой операции.');
          evidence.type = type;
          evidence.description = description;
          evidence.source = { ...(evidence.source ?? {}), uri: $('#evidence-source').value.trim() };
        }, 'Доказательство обновлено.');
      } else {
        const targetId = $('#evidence-record').value;
        await commitMutation(project => {
          const evidence = createEvidence(project, { type, source: { uri: $('#evidence-source').value.trim() }, description, provenance: provenance('USER_INPUT', $('#evidence-source').value.trim()) });
          if (targetId) createRelationship(project, { source: { entityType: 'EVIDENCE', id: evidence.id }, target: { entityType: 'KNOWLEDGE', id: targetId }, type: $('#evidence-relation').value, provenance: provenance('USER_INPUT') });
        }, 'Доказательство и его сохранённая связь записаны.');
      }
      resetEvidenceForm();
    } catch (error) { showNotice(error.message, true); }
  });
  $('#evidence-cancel').addEventListener('click', resetEvidenceForm);
  $('#relationship-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const id = $('#relationship-id')?.value;
      const source = makeEndpoint($('#relationship-source').value), target = makeEndpoint($('#relationship-target').value);
      if (source.id === target.id) throw new Error('Выберите два разных элемента.');
      const type = $('#relationship-type').value, description = $('#relationship-description').value.trim();
      const registry = buildRegistry(currentProject());
      const existingRel = id ? currentProject().relationships.find(item => item.id === id) : null;
      if (id && !existingRel) throw new Error('Связь не найдена.');
      const trial = structuredClone(currentProject());
      let candidate;
      if (id) {
        candidate = { ...existingRel, source, target, type, description };
        trial.relationships = trial.relationships.map(item => item.id === id ? candidate : item);
      } else {
        candidate = { id: createId(), source, target, type, description, provenance: provenance('USER_INPUT', $('#relationship-provenance').value.trim()), createdAt: now(), validation: 'VALIDATED' };
        trial.relationships.push(candidate);
      }
      const check = validateProject(trial, { registry });
      if (!check.valid) throw new Error(check.errors.join('; '));
      await commitMutation(project => { if (id) updateRelationship(project, id, { source, target, type, description }); else createRelationship(project, candidate); }, id ? 'Связь обновлена.' : 'Связь сохранена.');
      resetRelationshipForm();
    } catch (error) { showNotice(error.message, true); }
  });
  $('#decision-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      await commitMutation(project => createKnowledge(project, { title: $('#decision-title').value.trim(), content: $('#decision-title').value.trim(), kind: 'DECISION', verification: { status: 'UNVERIFIED' }, provenance: provenance('USER_INPUT'), decision: { rationale: $('#decision-rationale').value.trim(), alternatives: splitLines($('#decision-alternatives').value), options: splitLines($('#decision-alternatives').value), selectedOption: $('#decision-selected').value.trim(), consequences: splitLines($('#decision-consequences').value) } }), 'Решение сохранено как непроверенное до авторизованной проверки.');
      $('#decision-form').reset();
    } catch (error) { showNotice(error.message, true); }
  });
  $('#risk-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const kind = $('#risk-kind').value;
      await commitMutation(project => createKnowledge(project, { title: $('#risk-title').value.trim(), content: $('#risk-description').value.trim(), kind, verification: { status: 'UNVERIFIED' }, provenance: provenance('USER_INPUT'), [kind.toLowerCase()]: { impact: $('#risk-impact').value.trim(), response: $('#risk-response').value.trim(), boundary: $('#risk-response').value.trim() } }), `${labelOf(KIND_LABELS, kind)} записано.`);
      $('#risk-form').reset();
    } catch (error) { showNotice(error.message, true); }
  });
  $('#question-form').addEventListener('submit', async event => {
    event.preventDefault();
    try { await commitMutation(project => createKnowledge(project, { title: $('#question-text').value.trim(), content: $('#question-text').value.trim(), kind: 'QUESTION', verification: { status: 'UNVERIFIED' }, provenance: provenance('USER_INPUT') }), 'Открытый вопрос записан.'); $('#question-form').reset(); }
    catch (error) { showNotice(error.message, true); }
  });
  $('#action-form').addEventListener('submit', async event => {
    event.preventDefault();
    try {
      const editId = $('#action-id').value;
      const title = $('#action-title').value.trim();
      if (!title) throw new Error('Укажите название задачи.');
      const resolvedDueAt = resolveActionDueAt({ originalDueAt: state.actionDueAtOriginal, inputValue: $('#action-due').value, clearRequested: $('#action-due-clear').checked });
      const fields = { title, description: $('#action-description').value.trim(), dueAt: resolvedDueAt.dueAt };
      await commitMutation(project => {
        if (editId) {
          const task = project.actions.find(item => item.id === editId);
          if (!task) throw new Error('Задача была удалена в другой операции.');
          Object.assign(task, fields, { updatedAt: now() });
        } else {
          project.actions.push({ id: createId(), ...fields, status: 'OPEN', provenance: provenance('USER_INPUT'), createdAt: now(), updatedAt: now() });
        }
      }, editId ? 'Задача обновлена.' : 'Задача добавлена.');
      resetActionForm();
    } catch (error) { showNotice(error.message, true); }
  });
  $('#action-cancel').addEventListener('click', resetActionForm);
  $('#quality-grid').addEventListener('change', async event => {
    const field = event.target.dataset.recovery;
    if (!field) return;
    try { await commitMutation(project => { project.extensions[RECOVERY_KEY] = { ...extension(project, RECOVERY_KEY), [field]: event.target.checked }; }, 'Данные готовности к восстановлению сохранены.'); }
    catch (error) { showNotice(error.message, true); }
  });
  $('#download-zip').addEventListener('click', async () => {
    try {
      if (window.JSZip?.version !== '3.10.1') throw new Error('Встроенная библиотека JSZip 3.10.1 недоступна. Архив не создан.');
      const blob = await createPortableZip(currentProject(), window.JSZip, { registry: buildRegistry(currentProject()), outputType: 'blob' });
      downloadBlob(blob, safeFileName(currentProject().project.name) + '.zip');
      showNotice('ZIP-архив из четырёх файлов создан из проверенного канонического снимка.');
    } catch (error) { showNotice(error.message, true); }
  });
  $('#download-backup').addEventListener('click', async () => {
    try { downloadBlob(new Blob([await state.workspace.exportBackup()], { type: 'application/json' }), 'sarcophagus-workspace-backup.json'); showNotice('Резервная копия рабочего пространства скачана.'); }
    catch (error) { showNotice(error.message, true); }
  });
  $('#import-file').addEventListener('change', importSelectedFile);
  $('#apply-import').addEventListener('click', applyPendingImport);
  $('#replace-confirm').addEventListener('change', () => { $('#apply-import').disabled = Boolean(state.pending?.duplicate && !$('#replace-confirm').checked); });
  $('#project-list').addEventListener('click', handleProjectAction);
  document.body.addEventListener('click', handleRecordAction);
}

function resetRelationshipForm() {
  $('#relationship-form').reset();
  const id = $('#relationship-id'); if (id) id.value = '';
  $('#relationship-provenance').value = 'Связь указана пользователем';
  $('#relationship-provenance').disabled = false;
  $('#relationship-form').querySelector('[type="submit"]').textContent = 'Создать связь';
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = node('a', { attrs: { href: url, download: filename } });
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function safeFileName(value) { return value.normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'sarcophagus'; }

async function handleProjectAction(event) {
  const button = event.target.closest('[data-action]'); if (!button) return;
  const { action, id } = button.dataset;
  try {
    if (action === 'open-project') await openProject(id);
    else if (action === 'archive-project') {
      const row = await state.workspace.load(id); if (!row || !window.confirm(`Отправить «${row.data.project.name}» в архив? Данные сохранятся и проект можно будет восстановить.`)) return;
      await state.workspace.archive(id, row.revision); if (state.row?.id === id) state.row = null;
      setProjectNavEnabled(false); switchSection('dashboard'); showNotice('Проект отправлен в архив. Данные остаются в этом рабочем пространстве.');
    } else if (action === 'restore-project') {
      const row = await state.workspace.load(id); if (!row) throw new Error('Проект не найден.');
      await state.workspace.restoreArchived(id, row.revision); await renderDashboard(); showNotice('Проект восстановлен.');
    }
  } catch (error) { showNotice(error.message, true); }
}

async function handleRecordAction(event) {
  const button = event.target.closest('[data-action]'); if (!button) return;
  const { action, id } = button.dataset;
  if (!['edit-domain-model', 'edit-knowledge', 'delete-knowledge', 'verify-knowledge', 'edit-evidence', 'withdraw-evidence', 'invalidate-evidence', 'edit-relationship', 'delete-relationship', 'edit-action', 'complete-action', 'rollback-backup'].includes(action)) return;
  try {
    if (action === 'edit-domain-model') {
      const model = getDomainModel(currentProject(), id); if (!model) throw new Error('Определение области не найдено.');
      switchSection('domain');
      $('#domain-model-id').value = model.id; $('#domain-model-version').value = model.version ?? '1.0.0';
      $('#domain-classifications').value = modelAsLines(model.classifications, x => `${x.id} | ${x.label} | ${x.description ?? ''} | ${x.verificationEligible === false ? 'false' : 'true'}`);
      $('#domain-entities').value = modelAsLines(model.entityTypes, x => `${x.id} | ${x.label} | ${x.description ?? ''}`);
      $('#domain-relations').value = modelAsLines(model.relationshipTypes, x => `${x.type} | ${x.label} | ${(Array.isArray(x.sourceTypes) ? x.sourceTypes : []).join(',')} | ${(Array.isArray(x.targetTypes) ? x.targetTypes : []).join(',')}`);
      $('#domain-terms').value = modelAsLines(model.terminology, x => `${x.term} | ${x.definition}`);
      $('#domain-required-fields').value = (model.requiredMetadataFields ?? []).join('\n');
    } else if (action === 'edit-knowledge') {
      const record = currentProject().records.find(item => item.id === id); if (!record) throw new Error('Запись не найдена.');
      $('#knowledge-id').value = id; $('#knowledge-title').value = record.title ?? ''; $('#knowledge-kind').value = record.kind; $('#knowledge-content').value = record.content;
      $('#knowledge-origin').value = record.provenance.origin; $('#knowledge-source').value = record.sourceDescription ?? ''; $('#knowledge-extension').value = JSON.stringify(record.domainExtension ?? {}, null, 2); $('#knowledge-requires-evidence').checked = record.requiresEvidence === true;
      $('#knowledge-form-title').textContent = 'Изменить утверждение'; $('#knowledge-cancel').hidden = false; switchSection('knowledge'); $('#knowledge-title').focus();
    } else if (action === 'delete-knowledge') {
      const record = currentProject().records.find(item => item.id === id); if (!record || !confirm(`Удалить «${record.title ?? record.content.slice(0, 70)}»? Связанные доказательства и ссылки останутся видимыми как неразрешённые ссылки, поэтому удаление может быть заблокировано.`)) return;
      await commitMutation(project => {
        if (project.relationships.some(rel => rel.source.id === id || rel.target.id === id)) throw new Error('У этой записи есть связанные доказательства или отношения. Сначала проверьте и удалите эти ссылки.');
        project.records = project.records.filter(item => item.id !== id);
      }, 'Запись знания удалена.');
    } else if (action === 'verify-knowledge') {
      const record = currentProject().records.find(item => item.id === id); if (!record) throw new Error('Запись не найдена.');
      const verifier = window.prompt('Укажите имя человека, проводящего проверку, или идентификатор полномочия. Предложения ИИ требуют такой явной проверки.', '');
      if (!verifier?.trim()) return;
      await commitMutation(project => {
        const target = project.records.find(item => item.id === id);
        target.verification = { status: 'VERIFIED', authority: { type: 'HUMAN', id: verifier.trim() }, reviewedAt: now() };
      }, 'Полномочие проверки человеком и дата зафиксированы.');
    } else if (action === 'edit-evidence') {
      const evidence = currentProject().evidence.find(item => item.id === id); if (!evidence) throw new Error('Доказательство не найдено.');
      switchSection('evidence');
      resetEvidenceForm();
      $('#evidence-id').value = id;
      $('#evidence-type').value = evidence.type ?? '';
      $('#evidence-source').value = evidence.source?.uri ?? evidence.source?.description ?? '';
      $('#evidence-description').value = evidence.description ?? '';
      $('#evidence-record').disabled = true; $('#evidence-relation').disabled = true;
      $('#evidence-form').querySelector('[type="submit"]').textContent = 'Сохранить доказательство';
      $('#evidence-form-title').textContent = 'Изменить доказательство'; $('#evidence-cancel').hidden = false;
      $('#evidence-description').focus();
    } else if (action === 'withdraw-evidence' || action === 'invalidate-evidence') {
      const evidence = currentProject().evidence.find(item => item.id === id); if (!evidence) throw new Error('Доказательство не найдено.');
      const reason = window.prompt(action === 'withdraw-evidence' ? 'Почему это доказательство отзывается?' : 'Почему это доказательство аннулируется?', '');
      if (!reason?.trim()) return;
      await commitMutation(project => {
        const target = project.evidence.find(item => item.id === id);
        target.status = action === 'withdraw-evidence' ? 'WITHDRAWN' : 'INVALIDATED'; target.statusReason = reason.trim(); target.statusChangedAt = now();
      }, `Доказательство отмечено как ${action === 'withdraw-evidence' ? 'отозванное' : 'аннулированное'}; связанные знания помечены для проверки.`);
    } else if (action === 'edit-relationship') {
      const rel = currentProject().relationships.find(item => item.id === id); if (!rel) throw new Error('Связь не найдена.');
      switchSection('relationships');
      $('#relationship-id').value = id;
      $('#relationship-source').value = `${rel.source.entityType}|${rel.source.id}`;
      $('#relationship-target').value = `${rel.target.entityType}|${rel.target.id}`;
      $('#relationship-type').value = rel.type; $('#relationship-description').value = rel.description ?? '';
      $('#relationship-provenance').value = rel.provenance.source?.description ?? rel.provenance.origin ?? '';
      $('#relationship-provenance').disabled = true;
      $('#relationship-form').querySelector('[type="submit"]').textContent = 'Сохранить связь';
    } else if (action === 'delete-relationship') {
      const rel = currentProject().relationships.find(item => item.id === id); if (!rel || !confirm(`Удалить сохранённую связь «${rel.type}»?`)) return;
      await commitMutation(project => { project.relationships = project.relationships.filter(item => item.id !== id); }, 'Связь удалена.');
    } else if (action === 'edit-action') {
      const task = currentProject().actions.find(item => item.id === id); if (!task) throw new Error('Задача не найдена.');
      switchSection('decisions');
      resetActionForm();
      $('#action-id').value = id;
      state.actionDueAtOriginal = task.dueAt ?? null;
      const representable = typeof task.dueAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.dueAt);
      $('#action-due').value = representable ? task.dueAt : '';
      if (task.dueAt !== null && task.dueAt !== undefined && task.dueAt !== '' && !representable) $('#action-due-hint').textContent = `Сохранённый срок «${task.dueAt}» останется без изменений, пока вы не выберете новую дату или не отметите «Сбросить срок».`;
      $('#action-title').value = task.title ?? '';
      $('#action-description').value = task.description ?? '';
      $('#action-form').querySelector('[type="submit"]').textContent = 'Сохранить задачу';
      $('#action-cancel').hidden = false;
      $('#action-title').focus();
    } else if (action === 'complete-action') {
      await commitMutation(project => { const task = project.actions.find(item => item.id === id); if (task) { task.status = 'DONE'; task.updatedAt = now(); } }, 'Задача отмечена выполненной.');
    } else if (action === 'rollback-backup') {
      const backup = (await state.workspace.listBackups(currentProject()?.project.id)).find(item => item.id === id);
      if (!backup || !confirm('Восстановить эту сохранённую копию проекта как текущую? Точка отката останется сохранённой.')) return;
      state.row = await state.workspace.rollbackImport(id, { expectedRevision: state.row.revision });
      await renderWorkspace(); showNotice('Проект восстановлен из проверенной резервной копии.');
    }
  } catch (error) { showNotice(error.message, true); }
}

async function importSelectedFile(event) {
  state.pending = null; $('#import-preview').replaceChildren(); $('#import-actions').hidden = true; $('#replace-confirm').checked = false;
  const file = event.target.files?.[0]; if (!file) return;
  try {
    if (file.size > 50 * 1024 * 1024) throw new Error('Выбранный файл превышает лимит 50 МиБ для архива или резервной копии.');
    let project, preview;
    if (file.name.toLowerCase().endsWith('.zip')) {
      if (window.JSZip?.version !== '3.10.1') throw new Error('Локальная библиотека JSZip 3.10.1 недоступна; импорт остановлен.');
      const parsed = await parsePortableZip(file, window.JSZip);
      project = parsed.project;
      const registry = buildRegistry(project);
      const check = validateProject(project, { registry });
      if (!check.valid) throw new Error(check.errors.join('; '));
      preview = { valid: true, formatId: project.formatId, schemaVersion: project.schemaVersion, counts: { records: project.records.length, evidence: project.evidence.length, relationships: project.relationships.length, actions: project.actions.length }, warnings: parsed.preview.warnings };
    } else if (file.name.toLowerCase().endsWith('.json')) {
      const backupText = await file.text();
      const backupPreview = await state.workspace.previewBackup(backupText);
      if (!backupPreview.valid) throw new Error(backupPreview.errors.join('; '));
      state.pending = { kind: 'backup', text: backupText, conflicts: backupPreview.conflicts, backupConflicts: backupPreview.backupConflicts ?? [], duplicate: backupPreview.conflicts.length > 0 };
      renderImportPreview(backupPreview, file.name);
      $('#import-actions').hidden = false;
      $('#replace-confirm').closest('label').hidden = true;
      $('#apply-import').disabled = !backupPreview.canApply;
      return;
    } else throw new Error('Выберите ZIP-пакет или резервную копию JSON.');
    const existing = await state.workspace.load(project.project.id);
    state.pending = { kind: 'project', project, duplicate: Boolean(existing), existing, fileName: file.name };
    preview = { ...preview, duplicate: Boolean(existing), existingRevision: existing?.revision, existingName: existing?.data.project.name };
    renderImportPreview(preview, file.name);
    $('#import-actions').hidden = false;
    $('#replace-confirm').closest('label').hidden = !existing;
    $('#apply-import').disabled = Boolean(existing);
  } catch (error) { renderImportError(error.message); }
}

function renderImportPreview(preview, filename) {
  const box = node('div', { className: 'uc-preview-box' });
  box.append(node('strong', { textContent: `Проверенный предпросмотр · ${filename}` }));
  if (preview.backup) {
    box.append(node('p', { textContent: `Проектов: ${preview.projectCount}; конфликтов проектов: ${preview.conflicts.length}; конфликтов точек восстановления: ${preview.backupConflicts?.length ?? 0}.` }));
    for (const row of preview.backup.projects) box.append(node('p', { textContent: `${row.data.project.name} · ${row.id} · версия ${row.revision}` }));
  } else {
    const project = state.pending?.project;
    const name = project?.project.name ?? preview.project?.name ?? 'Портативный проект';
    box.append(node('p', { textContent: `${name} · схема ${preview.schemaVersion}` }));
    const counts = preview.counts ?? {};
    box.append(node('p', { textContent: `знаний: ${counts.records ?? 0} · доказательств: ${counts.evidence ?? 0} · связей: ${counts.relationships ?? 0} · действий: ${counts.actions ?? 0}` }));
    if (preview.duplicate) box.append(node('p', { className: 'uc-tag bad', textContent: `Дублирующийся идентификатор проекта. Действие по умолчанию — ОТКЛОНИТЬ. Текущая версия ${preview.existingRevision}; существующий проект «${preview.existingName}».` }));
  }
  for (const warning of preview.warnings ?? []) box.append(node('p', { className: 'uc-tag warn', textContent: warning }));
  $('#import-preview').replaceChildren(box);
}
function renderImportError(message) {
  state.pending = null; $('#import-actions').hidden = true;
  const box = node('div', { className: 'uc-preview-box' }); box.append(node('strong', { className: 'uc-tag bad', textContent: 'Импорт отклонён' }), node('p', { textContent: localizeError(message) }), node('p', { textContent: 'Данные проекта не были записаны.' }));
  $('#import-preview').replaceChildren(box);
}

async function applyPendingImport() {
  const pending = state.pending; if (!pending) return;
  try {
    if (pending.kind === 'backup') {
      if (pending.conflicts.length) throw new Error('Восстановление копии отклоняет дублирующиеся идентификаторы проектов; экспортируйте в пустое рабочее пространство или устраните конфликты.');
      const backupInfo = JSON.parse(pending.text);
      if (!confirm(`Восстановить ${backupInfo.projects.length} проект(ов) и ${(backupInfo.backups ?? []).length} точек восстановления в это рабочее пространство? Конфликтов с существующими идентификаторами нет.`)) return;
      await state.workspace.restoreBackup(pending.text);
      state.pending = null; $('#import-actions').hidden = true; showNotice('Резервная копия рабочего пространства восстановлена.'); switchSection('dashboard'); return;
    }
    if (pending.duplicate) {
      if (!$('#replace-confirm').checked) throw new Error('Дублирующийся идентификатор проекта отклонён. Проверьте существующую копию и явно подтвердите замену.');
      if (!confirm(`Заменить «${pending.existing.data.project.name}» импортируемым проектом «${pending.project.project.name}»? Сначала будет сохранена проверенная резервная копия.`)) return;
    } else if (!confirm(`Импортировать «${pending.project.project.name}» в это независимое рабочее пространство?`)) return;
    const row = await state.workspace.applyImport(pending.project, { replace: pending.duplicate, expectedRevision: pending.existing?.revision });
    state.row = row; state.pending = null; $('#import-actions').hidden = true;
    await renderWorkspace(); switchSection('project');
    showNotice(row.backupId ? 'Проект заменён. Предыдущая версия сохранена в проверенной резервной копии.' : 'Портативный проект восстановлен и проверен.');
  } catch (error) { showNotice(error.message, true); }
}


// ===== SPATIAL WORKSPACE V4.3 — floating section windows =====
const SP_WINDOWABLE = ['project', 'domain', 'knowledge', 'evidence', 'relationships', 'decisions', 'quality', 'portability'];
const SP_MAX_WINDOWS = 4;
const SP_SLOTS = [[16, 16], [48, 48], [80, 80], [112, 112]];
const SP_TITLES = { project: 'Проект', domain: 'Модель предметной области', knowledge: 'Знания', evidence: 'Доказательства', relationships: 'Связи', decisions: 'Решения и действия', quality: 'Показатели качества', portability: 'Импорт и экспорт' };

const SpatialWorkspace = {
  windows: new Map(),
  canvas: null, host: null, dock: null, zTop: 500,

  title(name) {
    if (name === 'project') return currentProject()?.project.name ?? SP_TITLES.project;
    return SP_TITLES[name] ?? name;
  },

  init() {
    this.canvas = $('#uc-canvas'); this.host = $('#sp-host'); this.dock = $('#sp-dock');
    if (!this.canvas || !this.host || !this.dock) return;
    for (const name of SP_WINDOWABLE) {
      const section = document.getElementById(`section-${name}`);
      if (!section) continue;
      const anchor = document.createElement('i');
      anchor.className = 'sp-slot'; anchor.dataset.slot = name; anchor.hidden = true;
      section.before(anchor);
      const heading = section.querySelector('.uc-panel-heading') || section.querySelector('.uc-section-heading');
      if (heading) heading.appendChild(node('button', { className: 'uc-button sp-open-btn', attrs: { type: 'button', 'data-sp-open': name }, textContent: '⧉ Открыть в окне' }));
    }
    this.canvas.addEventListener('click', event => this.onClick(event));
    this.canvas.addEventListener('pointerdown', event => this.onPointerDown(event));
    this.canvas.addEventListener('keydown', event => this.onKeyDown(event));
    window.addEventListener('resize', () => { if (window.innerWidth < 900 && this.windows.size) this.closeAll(); });
  },

  has(name) { return this.windows.has(name); },

  open(name) {
    if (!SP_WINDOWABLE.includes(name)) return false;
    if (window.innerWidth < 900) { showNotice('Окна рабочего пространства доступны на экранах от 900 px.', true); return false; }
    if (this.windows.has(name)) { this.restore(name); this.focus(name); return true; }
    if (this.windows.size >= SP_MAX_WINDOWS) { showNotice('Одновременно можно открыть не более 4 окон. Закройте одно из открытых.', true); return false; }
    const section = document.getElementById(`section-${name}`);
    if (!section) return false;
    const canvas = this.canvas, host = this.host;
    const needH = 608;
    if (canvas.clientHeight < needH) canvas.style.minHeight = needH + 'px';
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    const w = Math.min(720, Math.max(320, cw - 32));
    const h = Math.min(560, Math.max(320, ch - 24));
    const [sx, sy] = SP_SLOTS[this.windows.size] ?? SP_SLOTS[0];
    const x = Math.min(sx, Math.max(8, cw - w - 8));
    const y = Math.min(sy, Math.max(8, ch - h - 8));
    const title = this.title(name);
    const win = node('div', { className: 'sp-window', attrs: { role: 'dialog', 'aria-modal': 'false', tabindex: '-1', 'aria-label': `Окно: ${title}` } });
    win.dataset.spWindow = name;
    win.style.width = w + 'px'; win.style.height = h + 'px'; win.style.left = x + 'px'; win.style.top = y + 'px';
    const bar = node('div', { className: 'sp-titlebar', attrs: { tabindex: '0', 'aria-roledescription': 'Заголовок окна' } });
    bar.append(node('span', { className: 'sp-title', textContent: title }));
    const controls = node('div', { className: 'sp-controls' });
    controls.append(
      node('button', { className: 'sp-btn', attrs: { type: 'button', 'data-sp-min': name, 'aria-label': 'Свернуть окно' }, textContent: '–' }),
      node('button', { className: 'sp-btn', attrs: { type: 'button', 'data-sp-close': name, 'aria-label': 'Закрыть окно' }, textContent: '×' })
    );
    bar.append(controls);
    const body = node('div', { className: 'sp-window__body' });
    win.append(bar, body);
    host.appendChild(win);
    body.appendChild(section);
    section.hidden = false;
    section.dataset.windowed = name;
    const rec = { el: win, body, section, minimized: false, bodyScroll: 0, prevFocus: document.activeElement };
    this.windows.set(name, rec);
    this.activate(rec);
    win.focus({ preventScroll: true });
    this.syncNav();
    return true;
  },

  close(name) {
    const rec = this.windows.get(name);
    if (!rec) return;
    const { el, section } = rec;
    const anchor = this.canvas.querySelector(`.sp-slot[data-slot="${name}"]`);
    const anchorValid = anchor && anchor.parentElement === this.canvas && anchor.dataset.slot === name;
    if (!anchorValid) {
      console.error(`[SpatialWorkspace] close aborted: anchor missing or invalid for slot "${name}"`, { section: name, anchorFound: !!anchor, anchorParent: anchor?.parentElement?.id || null });
      showNotice(`Не удалось закрыть окно «${this.title(name)}»: отсутствует якорь раздела. Окно сохранено, данные не затронуты.`, true);
      return;
    }
    this.canvas.insertBefore(section, anchor);
    section.hidden = state.section !== name;
    delete section.dataset.windowed;
    const pill = this.dock.querySelector(`[data-sp-restore="${name}"]`);
    if (pill) pill.remove();
    el.remove();
    this.windows.delete(name);
    if (!this.windows.size) this.canvas.style.minHeight = '';
    this.syncNav();
    const prev = rec.prevFocus;
    if (prev && prev.isConnected) prev.focus({ preventScroll: true });
    else document.querySelector(`.uc-nav-item[data-section="${name}"]`)?.focus({ preventScroll: true });
  },

  minimize(name) {
    const rec = this.windows.get(name);
    if (!rec || rec.minimized) return;
    rec.minimized = true;
    rec.bodyScroll = rec.body.scrollTop;
    rec.el.classList.add('sp-window--min');
    this.dock.appendChild(node('button', { className: 'sp-pill', attrs: { type: 'button', 'data-sp-restore': name, 'aria-label': `Восстановить окно: ${this.title(name)}` }, textContent: this.title(name) }));
    this.syncNav();
  },

  restore(name) {
    const rec = this.windows.get(name);
    if (!rec || !rec.minimized) return;
    rec.minimized = false;
    rec.el.classList.remove('sp-window--min');
    rec.body.scrollTop = rec.bodyScroll;
    const pill = this.dock.querySelector(`[data-sp-restore="${name}"]`);
    if (pill) pill.remove();
    this.syncNav();
  },

  focus(name) {
    const rec = this.windows.get(name);
    if (!rec) return;
    if (rec.minimized) this.restore(name);
    this.activate(rec);
    rec.el.focus({ preventScroll: true });
  },

  activate(rec) {
    this.zTop += 1;
    rec.el.style.zIndex = String(this.zTop);
    for (const other of this.windows.values()) other.el.classList.toggle('sp-window--active', other === rec);
  },

  syncNav() {
    document.querySelectorAll('.uc-nav-item').forEach(button => {
      button.classList.toggle('windowed', this.windows.has(button.dataset.section));
    });
  },

  closeAll() {
    for (const name of [...this.windows.keys()]) this.close(name);
  },

  clamp(rec, x, y) {
    const canvas = this.canvas.getBoundingClientRect();
    const w = rec.el.offsetWidth, h = rec.el.offsetHeight;
    return [Math.min(Math.max(x, -(w - 140)), canvas.width - 60), Math.min(Math.max(y, 0), canvas.height - 36)];
  },

  onClick(event) {
    const openBtn = event.target.closest('[data-sp-open]');
    if (openBtn) { event.preventDefault(); this.open(openBtn.dataset.spOpen); return; }
    const minBtn = event.target.closest('[data-sp-min]');
    if (minBtn) { this.minimize(minBtn.dataset.spMin); return; }
    const closeBtn = event.target.closest('[data-sp-close]');
    if (closeBtn) { this.close(closeBtn.dataset.spClose); return; }
    const pill = event.target.closest('[data-sp-restore]');
    if (pill) { this.restore(pill.dataset.spRestore); this.focus(pill.dataset.spRestore); }
  },

  onPointerDown(event) {
    const bar = event.target.closest('.sp-titlebar');
    const winEl = event.target.closest('.sp-window');
    if (!winEl) return;
    const name = winEl.dataset.spWindow;
    const rec = name && this.windows.get(name);
    if (!rec) return;
    if (!bar) { this.activate(rec); return; }
    if (event.button !== 0 || event.target.closest('button')) return;
    const pid = event.pointerId;
    const startX = event.clientX, startY = event.clientY;
    const startLeft = parseFloat(winEl.style.left) || 0, startTop = parseFloat(winEl.style.top) || 0;
    let dragging = false;
    const move = ev => {
      if (ev.pointerId !== pid) return;
      const dx = ev.clientX - startX, dy = ev.clientY - startY;
      if (!dragging) {
        if (Math.hypot(dx, dy) < 4) return;
        dragging = true;
        try { bar.setPointerCapture(pid); } catch (_) { /* pointer capture unavailable */ }
      }
      ev.preventDefault();
      const [nx, ny] = this.clamp(rec, startLeft + dx, startTop + dy);
      winEl.style.left = nx + 'px'; winEl.style.top = ny + 'px';
    };
    const finish = ev => {
      if (ev.pointerId !== pid) return;
      cleanup();
      if (!dragging) this.activate(rec);
    };
    const cleanup = () => {
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', finish);
      bar.removeEventListener('pointercancel', finish);
      bar.removeEventListener('lostpointercapture', finish);
    };
    bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', finish);
    bar.addEventListener('pointercancel', finish);
    bar.addEventListener('lostpointercapture', finish);
  },

  onKeyDown(event) {
    const winEl = event.target.closest('.sp-window');
    if (!winEl) return;
    const name = winEl.dataset.spWindow;
    const rec = name && this.windows.get(name);
    if (!rec) return;
    if (event.key === 'Escape') { event.stopPropagation(); this.close(name); return; }
    if (event.target.classList.contains('sp-titlebar')) {
      const step = event.shiftKey ? 64 : 16;
      let dx = 0, dy = 0;
      if (event.key === 'ArrowLeft') dx = -step;
      else if (event.key === 'ArrowRight') dx = step;
      else if (event.key === 'ArrowUp') dy = -step;
      else if (event.key === 'ArrowDown') dy = step;
      else return;
      event.preventDefault();
      const [nx, ny] = this.clamp(rec, (parseFloat(winEl.style.left) || 0) + dx, (parseFloat(winEl.style.top) || 0) + dy);
      winEl.style.left = nx + 'px'; winEl.style.top = ny + 'px';
    }
  }
};

async function start() {
  try {
    state.workspace = new IndexedDbWorkspace({ registry: project => buildRegistry(project) });
    await state.workspace.open();
    bindUI(); SpatialWorkspace.init(); setProjectNavEnabled(false); await renderDashboard();
    const params = new URLSearchParams(location.search);
    if (params.has('project')) {
      const row = await state.workspace.load(params.get('project'), { includeArchived: false });
      if (row) { state.row = row; setProjectNavEnabled(true); await renderWorkspace(); }
    }
    if (window.JSZip?.version !== '3.10.1') showNotice('Встроенная библиотека JSZip 3.10.1 не загрузилась. Редактирование проекта работает; импорт и экспорт ZIP отключены.', true);
  } catch (error) { showNotice(`Постоянное рабочее пространство недоступно: ${localizeError(error.message)}`, true); setSaveState('Недоступно'); }
}

start();
