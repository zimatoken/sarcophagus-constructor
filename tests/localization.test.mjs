import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const ucHtml = readFileSync(join(root, 'docs-app/universal-constructor.html'), 'utf8');
const ucJs = readFileSync(join(root, 'docs-app/universal-constructor.js'), 'utf8');
const shellHtml = readFileSync(join(root, 'docs-app/index.html'), 'utf8');
const wizardJs = readFileSync(join(root, 'docs-app/constructor-v2.js'), 'utf8');
const koJs = readFileSync(join(root, 'docs-app/knowledge-os.js'), 'utf8');
const CYRILLIC = /[А-Яа-яЁё]/;

// Load the UC presentation layer in a DOM-free VM: strip ESM imports and the
// start() bootstrap so only pure helpers/maps are evaluated.
function loadUcPresentation() {
  const body = ucJs
    .split('\n')
    .filter(line => !line.startsWith('import '))
    .join('\n')
    .replace(/\nstart\(\);\s*$/, '\n');
  const context = { console: { debug() {} }, document: { querySelector: () => null, querySelectorAll: () => [], createElement: () => ({}) }, window: {}, URL, Blob, TextEncoder, structuredClone, setTimeout, clearTimeout, location: { search: '' } };
  vm.runInNewContext(`${body}\nglobalThis.__uc = { localizeError, labelOf, KIND_LABELS, VERIFICATION_LABELS, ORIGIN_LABELS, EVIDENCE_STATUS_LABELS, ACTION_STATUS_LABELS, REL_STATE_LABELS, REL_TYPE_LABELS, QUALITY_STATUS_LABELS, FALLBACK_ERROR };`, context);
  return context.__uc;
}

test('UC document is Russian-first with lang="ru"', () => {
  assert.match(ucHtml, /<html lang="ru">/);
  assert.ok(ucHtml.includes('<title>Саркофаг · Конструктор знаний</title>'));
});

test('UC static navigation and sections are Russian', () => {
  for (const expected of ['Обзор', 'Проект', 'Модель предметной области', 'Знания', 'Доказательства', 'Связи', 'Решения и действия', 'Качество', 'Импорт и экспорт']) {
    assert.ok(ucHtml.includes(`>${expected}<`), `missing nav label: ${expected}`);
  }
  for (const gone of ['>Overview<', '>Domain model<', '>Knowledge<', '>Evidence<', '>Relationships<', '>Decisions &amp; actions<', '>Quality<', '>Import &amp; export<', 'New Sarcophagus', 'Create a project', 'Save project']) {
    assert.ok(!ucHtml.includes(gone), `leftover English UI: ${gone}`);
  }
});

test('UC internal identifiers, option values and form names are preserved', () => {
  for (const id of ['workspace-nav', 'page-title', 'save-state', 'new-project-open', 'show-archived', 'project-list', 'knowledge-form', 'knowledge-kind', 'knowledge-origin', 'evidence-form', 'relationship-form', 'relationship-type', 'decision-form', 'risk-form', 'question-form', 'action-form', 'quality-grid', 'download-zip', 'download-backup', 'import-file', 'apply-import', 'replace-confirm', 'backup-list', 'new-project-dialog', 'new-project-form', 'create-project']) {
    assert.ok(ucHtml.includes(`id="${id}"`), `missing id: ${id}`);
  }
  for (const value of ['USER_INPUT', 'EXTERNAL_SOURCE', 'IMPORTED', 'AI_SUGGESTION', 'SYSTEM_DERIVED', 'SUPPORTS', 'CHALLENGES', 'ALL', 'UNVERIFIED', 'CONSTRAINT', 'RISK', 'create', 'cancel']) {
    assert.ok(ucHtml.includes(`value="${value}"`), `missing option value: ${value}`);
  }
  for (const section of ['dashboard', 'project', 'domain', 'knowledge', 'evidence', 'relationships', 'decisions', 'quality', 'portability']) {
    assert.ok(ucHtml.includes(`data-section="${section}"`), `missing data-section: ${section}`);
  }
});

test('UC JS keeps stored enum values while localizing display labels', () => {
  for (const stored of ['VALIDATED', 'UNVERIFIED', 'REVIEW_REQUIRED', 'USER_INPUT', 'EXTERNAL_SOURCE', 'IMPORTED', 'AI_SUGGESTION', 'SYSTEM_DERIVED', 'ACTIVE', 'WITHDRAWN', 'INVALIDATED', 'OPEN', 'DONE', 'DRAFT', 'REJECTED', 'HAS_KNOWLEDGE', 'SUPPORTS', 'CHALLENGES', 'DEPENDS_ON']) {
    assert.ok(ucJs.includes(stored), `stored enum value missing: ${stored}`);
  }
  const uc = loadUcPresentation();
  assert.equal(uc.labelOf(uc.KIND_LABELS, 'FACT'), 'Факт');
  assert.equal(uc.labelOf(uc.VERIFICATION_LABELS, 'VERIFIED'), 'Проверено');
  assert.equal(uc.labelOf(uc.ORIGIN_LABELS, 'USER_INPUT'), 'Введено пользователем');
  assert.equal(uc.labelOf(uc.EVIDENCE_STATUS_LABELS, 'ACTIVE'), 'Активно');
  assert.equal(uc.labelOf(uc.ACTION_STATUS_LABELS, 'DONE'), 'Выполнено');
  assert.equal(uc.labelOf(uc.REL_STATE_LABELS, 'VALIDATED'), 'Проверено');
  assert.equal(uc.labelOf(uc.REL_TYPE_LABELS, 'SUPPORTS'), 'Подтверждает');
  assert.equal(uc.labelOf(uc.QUALITY_STATUS_LABELS, 'READY'), 'Готово');
  assert.equal(uc.labelOf(uc.KIND_LABELS, 'CUSTOM_KIND'), 'CUSTOM_KIND');
});

test('localizeError maps known core and adapter errors to Russian', () => {
  const uc = loadUcPresentation();
  const cases = [
    ['IndexedDB is unavailable', /хранилище браузера недоступно/i],
    ['Archived projects must be restored before editing', /архиве/i],
    ['Malformed project JSON', /повреждён/i],
    ['Duplicate project ID rejected', /уже существует/i],
    ['Workspace backup verification failed', /Проверка восстановленной копии/i],
    ['Secure UUIDv4 generation is unavailable', /идентификатора/i],
    ['Local JSZip 3.10.1 is unavailable; import stopped.', /архивами не загружена/i],
    ['project.name: non-empty string required', /проект\.название: требуется непустой текст/],
    ['records[0].verification.status: unsupported status', /записи знаний\[0\]\.проверка\.статус: неподдерживаемый статус/],
    ['evidence[2].status: invalid lifecycle state', /доказательства\[2\]\.статус: некорректный статус/],
    ['relationships[0].source: dangling or mistyped endpoint abc', /несуществующий или неверный элемент/],
    ['records[0].verification: VERIFIED requires human or trusted external authority', /статус «Проверено» требует проверки человеком/],
    ['Cannot assess invalid project: records[0].kind: unsupported status', /записи знаний\[0\]\.тип: неподдерживаемый статус/],
    ['Invalid project: project.id: expected UUIDv4', /проект\.идентификатор: ожидается корректный идентификатор/],
    ['formatId: unsupported format', /неподдерживаемый формат/i],
    ['schemaVersion: unsupported version 9.9.9', /неподдерживаемая версия/i]
  ];
  for (const [input, expected] of cases) {
    const out = uc.localizeError(input);
    assert.match(out, expected, `mapping failed for: ${input}`);
    assert.ok(!/[A-Za-z]{4,}/.test(out.replace(/JSZip|UUID|JSON|ZIP|IndexedDB|AI|MVP/g, '')), `untranslated English leaked: ${out}`);
  }
});

test('localizeError passes Russian through and falls back safely', () => {
  const uc = loadUcPresentation();
  assert.equal(uc.localizeError('Укажите название проекта.'), 'Укажите название проекта.');
  assert.equal(uc.localizeError(''), uc.FALLBACK_ERROR);
  assert.equal(uc.localizeError(null), uc.FALLBACK_ERROR);
  const unknown = uc.localizeError('Some completely unknown english failure xyz');
  assert.equal(unknown, uc.FALLBACK_ERROR);
  assert.ok(CYRILLIC.test(unknown));
});

test('canonical shell English remnants are localized, filenames preserved', () => {
  for (const expected of ['Краткая капсула', 'Полный саркофаг', 'JSON-проект', 'Локальный режим', 'ВАШИ ЗНАНИЯ. УПОРЯДОЧЕНЫ', 'Контактные данные поддержки уточняются', 'Универсальный · смешанный профиль']) {
    assert.ok(shellHtml.includes(expected), `missing shell text: ${expected}`);
  }
  for (const filename of ['SHORT CAPSULE.md', 'FULL SARCOPHAGUS.md', 'KNOWLEDGE CORE.json']) {
    assert.ok(shellHtml.includes(filename), `artifact filename changed: ${filename}`);
  }
  assert.ok(!shellHtml.includes('Support destinations pending verification'));
  assert.ok(!shellHtml.includes('OFFLINE-FIRST FOUNDATION'));
});

test('Wizard preset titles are Russian, preset structure preserved', () => {
  for (const expected of ['Строгая безопасность данных', 'Скорость поставки (MVP)', 'Подход «AI-first»', 'Ориентация на пользователя', 'Клиент-сервер (React + Node.js)', 'Статический сайт / локальный режим', 'Микросервисная архитектура', 'Serverless-архитектура', 'Без внешних зависимостей', 'Сначала тесты (TDD)', 'Данные пользователя только для чтения', 'Обязательное код-ревью', 'Безопасность прежде всего', 'Требования к производительности', 'Замечания по соответствию']) {
    assert.ok(wizardJs.includes(`title: '${expected}'`), `missing preset title: ${expected}`);
  }
  for (const gone of ['Strict Data Security', 'Speed of Delivery', 'User-Centric Design', 'Microservices Architecture', 'Code Review Required']) {
    assert.ok(!wizardJs.includes(gone), `leftover English preset: ${gone}`);
  }
});

test('Knowledge OS graph and kind labels are Russian, stored kinds unchanged', () => {
  for (const expected of ['ПРОЕКТ', 'МОДУЛИ (', 'ДОКАЗАТЕЛЬСТВА (', 'Факт', 'Предположение', 'Неизвестное', 'Решение', 'Требование', 'Ограничение', 'Риск', 'Вопрос']) {
    assert.ok(koJs.includes(expected), `missing KO label: ${expected}`);
  }
  assert.ok(!koJs.includes('MODULES ('), 'English MODULES label remains');
  assert.ok(!koJs.includes('EVIDENCE ('), 'English EVIDENCE label remains');
  for (const kind of ['"FACT"', '"ASSUMPTION"', '"PLAN"', '"UNKNOWN"', '"DECISION"', '"REQUIREMENT"', '"CONSTRAINT"', '"RISK"', '"QUESTION"']) {
    assert.ok(koJs.includes(kind), `stored kind value missing: ${kind}`);
  }
});

test('core contract files remain English-only (no presentation leakage)', () => {
  const coreDir = join(root, 'src/universal-core');
  for (const file of readdirSync(coreDir).filter(name => name.endsWith('.mjs'))) {
    const content = readFileSync(join(coreDir, file), 'utf8');
    assert.ok(!CYRILLIC.test(content), `Cyrillic found in core file ${file} — core must stay presentation-neutral`);
  }
});
