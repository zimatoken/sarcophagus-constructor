// V5.2 «ГЛУБИНА САРКОФАГА» — валидация декларативных данных hints.js
// и реестра дверей scene3d.js против реальных полей конструктора.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../', import.meta.url));
const hintsSrc = readFileSync(join(root, 'docs-app/hints.js'), 'utf8');
const sceneSrc = readFileSync(join(root, 'docs-app/scene3d.js'), 'utf8');
const libSrc = readFileSync(join(root, 'docs-app/library-v2.js'), 'utf8');
const wizardSrc = readFileSync(join(root, 'docs-app/constructor-v2.js'), 'utf8');

// --- Загрузка hints.js в vm (классический скрипт → globalThis) ---
function loadHints() {
    const sandbox = { globalThis: {} };
    sandbox.globalThis = sandbox; // globalThis.HINTS = ... пишет в sandbox
    vm.runInNewContext(hintsSrc, sandbox);
    const toNode = v => JSON.parse(JSON.stringify(v));
    return {
        HINTS: toNode(sandbox.HINTS),
        DOOR_REGISTRY: toNode(sandbox.DOOR_REGISTRY),
        getHint: sandbox.getHint,
        validateHintsData: sandbox.validateHintsData
    };
}

// --- Загрузка scene3d.js в vm (DOM не трогаем — только top-level API) ---
function loadScene() {
    const sandbox = { globalThis: {}, window: {}, document: undefined, CSS: undefined, matchMedia: undefined };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(sceneSrc, sandbox);
    return sandbox.Scene3D;
}

// --- MODULE_LIBRARY ---
function loadLibrary() {
    const sandbox = {};
    vm.runInNewContext(libSrc + '\n;globalThis.__lib = MODULE_LIBRARY;', sandbox);
    return sandbox.__lib;
}

// --- FIELD_META keys из constructor-v2.js ---
function extractFieldMetaKeys() {
    const start = wizardSrc.indexOf('const FIELD_META = {');
    assert.ok(start >= 0, 'FIELD_META block not found');
    const end = wizardSrc.indexOf('\n};', start);
    assert.ok(end > start, 'FIELD_META block end not found');
    const block = wizardSrc.slice(start, end);
    const keys = new Set();
    const re = /^ {4}(?:'([^']+)'|"([^"]+)"|([A-Za-z0-9_-]+)):\s*\{/gm;
    let m;
    while ((m = re.exec(block)) !== null) {
        keys.add(m[1] || m[2] || m[3]);
    }
    return keys;
}

const { HINTS, DOOR_REGISTRY, getHint, validateHintsData } = loadHints();
const Scene3D = loadScene();
const MODULE_LIBRARY = loadLibrary();
const fieldMetaKeys = extractFieldMetaKeys();
const moduleIds = new Set(MODULE_LIBRARY.modules.map(m => m.id));

// Валидные field id: FIELD_META keys + module ids
const validFields = new Set([...fieldMetaKeys, ...moduleIds]);
const doorIds = new Set(DOOR_REGISTRY.map(d => d.id));
const sceneDoorIds = new Set(Scene3D.DOORS.map(d => d.id));

test('hints.js и scene3d.js парсятся как классические скрипты', () => {
    assert.doesNotThrow(() => new vm.Script(hintsSrc, { filename: 'hints.js' }));
    assert.doesNotThrow(() => new vm.Script(sceneSrc, { filename: 'scene3d.js' }));
});

test('реестр дверей: минимум 3 двери, уникальные id, синхрон с hints.js', () => {
    assert.ok(DOOR_REGISTRY.length >= 3, 'нужно минимум 3 двери');
    assert.equal(doorIds.size, DOOR_REGISTRY.length, 'дубли door-id в DOOR_REGISTRY');
    for (const d of DOOR_REGISTRY) {
        assert.ok(d.id && d.type && d.title, `неполная дверь: ${JSON.stringify(d)}`);
    }
    // scene3d.js DOORS — тот же реестр
    assert.deepEqual([...sceneDoorIds].sort(), [...doorIds].sort(), 'Scene3D.DOORS ≠ DOOR_REGISTRY');
});

test('каждый nextDoor ссылается на зарегистрированный door-id', () => {
    const errors = [...validateHintsData(validFields, doorIds)];
    assert.deepEqual(errors, [], 'ошибки валидации hints:\n' + errors.join('\n'));
});

test('каждый hint.field существует в FIELD_META или MODULE_LIBRARY', () => {
    const bad = HINTS.filter(h => !validFields.has(h.field)).map(h => h.field);
    assert.deepEqual(bad, [], `неизвестные field id: ${bad.join(', ')}`);
});

test('нет дублирующихся field id', () => {
    const seen = new Set();
    const dup = [];
    HINTS.forEach(h => { if (seen.has(h.field)) dup.push(h.field); seen.add(h.field); });
    assert.deepEqual(dup, []);
});

test('examples: 2–5 непустых строк на каждый hint', () => {
    for (const h of HINTS) {
        assert.ok(Array.isArray(h.examples), `${h.field}: examples не массив`);
        assert.ok(h.examples.length >= 2 && h.examples.length <= 5,
            `${h.field}: examples ${h.examples.length} (нужно 2–5)`);
        h.examples.forEach((ex, i) => {
            assert.equal(typeof ex, 'string', `${h.field}[${i}]: не строка`);
            assert.ok(ex.trim().length > 0, `${h.field}[${i}]: пустой пример`);
        });
    }
});

test('description непустой у каждого hint', () => {
    for (const h of HINTS) {
        assert.ok(typeof h.description === 'string' && h.description.trim().length > 0,
            `${h.field}: пустое description`);
    }
});

test('покрытие: все FIELD_META поля и все модули имеют hint', () => {
    const covered = new Set(HINTS.map(h => h.field));
    const missingMeta = [...fieldMetaKeys].filter(k => !covered.has(k));
    const missingModules = [...moduleIds].filter(id => !covered.has(id));
    assert.deepEqual(missingMeta, [], `FIELD_META без hint: ${missingMeta.join(', ')}`);
    assert.deepEqual(missingModules, [], `модули без hint: ${missingModules.join(', ')}`);
});

test('getHint возвращает данные по field id и null для неизвестного', () => {
    assert.ok(getHint('purpose'), 'getHint(purpose) пусто');
    assert.equal(getHint('nonexistent-field'), null);
    assert.equal(getHint('M01').nextDoor, 'door-D');
});

test('Scene3D API: init/supports3D/STATE_META экспортированы', () => {
    assert.equal(typeof Scene3D.init, 'function');
    assert.equal(typeof Scene3D.supports3D, 'function');
    assert.ok(Scene3D.STATE_META['available'] && Scene3D.STATE_META['ready'] && Scene3D.STATE_META['requires-input']);
});
