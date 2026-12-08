/* ============================================================
 * readiness.js — Sarcophagus Constructor · Assembly Readiness V1
 *
 * Чистая детерминированная функция computeReadiness().
 * Без DOM, localStorage, сети и побочных эффектов (UOD-01).
 *
 * WIZARD_FIELD_RULES — ДУБЛИРУЮЩИЙ источник ограничений,
 * зеркалирующий validateStage() в constructor-v2.js
 * (намеренно не изменяемом). При изменении лимитов в
 * validateStage() обновлять и здесь; паритет контролируется
 * тестами tests/readiness.test.mjs.
 * ============================================================ */
(function () {
    'use strict';

    // Зеркало правил validateStage() (constructor-v2.js).
    // validateStage() не изменяется; этот объект — единственный
    // источник правил для readiness. parity-тесты обязательны.
    const WIZARD_FIELD_RULES = {
        type:       { enum: ['A', 'B', 'C', 'D'] },
        name:       { required: true, max: 300 },
        status:     { enum: ['✅', '🟡', '⚠️', '🏁'] },
        philosophy: { required: true, max: 30000 },
        purpose:    { required: true, max: 30000 },
        version:    { max: 80 },
        architecture:{ max: 50000 }
    };

    // Опциональные блоки этапа 3 (ключи state.data.optional / optionalText).
    const OPTIONAL_BLOCKS = [
        { key: 'currentStatus', label: 'Фактический статус' },
        { key: 'checklists',    label: 'Чек-листы' },
        { key: 'risks',         label: 'Риски' },
        { key: 'changelog',     label: 'История изменений' },
        { key: 'links',         label: 'Ссылки' }
    ];

    const STATUS_NOT_STARTED = 'NOT_STARTED';
    const STATUS_IN_PROGRESS = 'IN_PROGRESS';
    const STATUS_COMPLETED = 'COMPLETED';

    function asObject(v) {
        return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {};
    }

    function asText(v) {
        return typeof v === 'string' ? v : '';
    }

    function isBlank(v) {
        return asText(v).trim().length === 0;
    }

    // Незаполненные [плейсхолдеры] вида [текст] — до 80 символов внутри.
    function hasPlaceholder(v) {
        return /\[[^\]\n]{1,80}\]/.test(asText(v));
    }

    function moduleTemplate(module) {
        return asText(module && (module.template || module.example)).trim();
    }

    // Контент, дословно совпадающий с шаблоном модуля/блока,
    // не считается заполненным содержимым.
    function isTemplateOnly(content, template) {
        const c = asText(content).trim();
        const t = asText(template).trim();
        return c.length > 0 && t.length > 0 && c === t;
    }

    // Оценка текстового компонента: blank / placeholder / rule-валидация.
    // Возвращает { status, reasons[] }.
    function evalTextComponent(value, rule, opts) {
        opts = opts || {};
        const reasons = [];
        const s = asText(value);
        if (s.trim().length === 0) {
            return { status: STATUS_NOT_STARTED, reasons: ['empty'] };
        }
        if (hasPlaceholder(s)) {
            reasons.push('placeholder');
        }
        if (opts.template && isTemplateOnly(s, opts.template)) {
            reasons.push('template-only');
        }
        if (rule) {
            if (rule.max && s.length > rule.max) {
                reasons.push('exceeds-max-length');
            }
            if (rule.enum && rule.enum.indexOf(s) === -1) {
                reasons.push('invalid-value');
            }
        }
        if (reasons.length > 0) {
            return { status: STATUS_IN_PROGRESS, reasons: reasons };
        }
        return { status: STATUS_COMPLETED, reasons: [] };
    }

    // Оценка enum-поля (type, status): null/blank → NOT_STARTED,
    // значение вне списка → IN_PROGRESS + invalid-value.
    function evalEnumComponent(value, rule) {
        const s = asText(value);
        if (s.length === 0) {
            return { status: STATUS_NOT_STARTED, reasons: ['empty'] };
        }
        if (rule.enum && rule.enum.indexOf(s) === -1) {
            return { status: STATUS_IN_PROGRESS, reasons: ['invalid-value'] };
        }
        return { status: STATUS_COMPLETED, reasons: [] };
    }

    function isApplicableType(type) {
        return typeof type === 'string' && ['A', 'B', 'C', 'D'].indexOf(type) !== -1;
    }

    function isModuleRequired(module, type) {
        return module.required === true ||
            (Array.isArray(module.conditional_required_for) &&
             module.conditional_required_for.indexOf(type) !== -1);
    }

    function moduleStageTarget(moduleId) {
        return { stage: 2, selector: '#input_' + moduleId };
    }

    function computeReadiness(data, MODULE_LIBRARY, OPTIONAL_TEMPLATES, currentStage) {
        try {
            const d = asObject(data);
            const ts = asObject(d.typeSpecific);
            const opt = asObject(d.optional);
            const optText = asObject(d.optionalText);
            const library = asObject(MODULE_LIBRARY);
            const modules = Array.isArray(library.modules) ? library.modules : [];
            const optTemplates = asObject(OPTIONAL_TEMPLATES);
            const stage = typeof currentStage === 'number' ? currentStage : 0;

            const components = [];
            const remarks = [];
            const blockers = [];
            let completedWeight = 0;
            let totalWeight = 0;
            let completedCount = 0;
            let totalCount = 0;

            function pushComponent(comp) {
                components.push(comp);
                totalCount += 1;
                totalWeight += comp.weight;
                if (comp.status === STATUS_COMPLETED) {
                    completedCount += 1;
                    completedWeight += comp.weight;
                }
            }

            // ---------- C1: Тип проекта ----------
            const typeRaw = asText(d.type);
            const typeValid = isApplicableType(typeRaw) ? typeRaw : null;
            const c1 = evalEnumComponent(typeRaw, WIZARD_FIELD_RULES.type);
            pushComponent({
                id: 'C1', label: 'Тип проекта', stage: 0, weight: 3,
                status: c1.status, reasons: c1.reasons,
                target: { stage: 0, selector: 'input[name="type"]' }
            });
            if (c1.status !== STATUS_COMPLETED) {
                blockers.push('Не выбран тип проекта — применимость модулей не определена.');
            }

            // ---------- C2–C7: текстовые поля этапа 1 ----------
            const textFields = [
                { id: 'C2', label: 'Название проекта', key: 'name', rule: WIZARD_FIELD_RULES.name, stage: 1, selector: '#name' },
                { id: 'C3', label: 'Текущий статус', key: 'status', rule: WIZARD_FIELD_RULES.status, stage: 1, selector: 'input[name="status"]', enum: true },
                { id: 'C4', label: 'Основная идея', key: 'philosophy', rule: WIZARD_FIELD_RULES.philosophy, stage: 1, selector: '#philosophy' },
                { id: 'C5', label: 'Назначение', key: 'purpose', rule: WIZARD_FIELD_RULES.purpose, stage: 1, selector: '#purpose' },
                { id: 'C6', label: 'Архитектура', key: 'architecture', rule: WIZARD_FIELD_RULES.architecture, stage: 1, selector: '#architecture' },
                { id: 'C7', label: 'Версия', key: 'version', rule: WIZARD_FIELD_RULES.version, stage: 1, selector: '#version' }
            ];
            textFields.forEach(function (f) {
                const ev = f.enum
                    ? evalEnumComponent(d[f.key], f.rule)
                    : evalTextComponent(d[f.key], f.rule);
                pushComponent({
                    id: f.id, label: f.label, stage: f.stage, weight: f.id === 'C6' || f.id === 'C7' ? 1 : 3,
                    status: ev.status, reasons: ev.reasons,
                    target: { stage: f.stage, selector: f.selector }
                });
            });

            // ---------- C8: Памятка для AI ----------
            const aiMemo = asText(d.aiMemo);
            let c8;
            if (aiMemo === 'custom') {
                c8 = evalTextComponent(d.customAiMemo, null);
                // Пользователь выбрал «Своя», но не заполнен — IN_PROGRESS.
                if (c8.status === STATUS_NOT_STARTED) {
                    c8 = { status: STATUS_IN_PROGRESS, reasons: ['activated-empty'] };
                }
            } else if (aiMemo === 'standard') {
                // Стандартная памятка — фиксированная системная строка:
                // артефакт полон по определению. Подтверждение выбора
                // Wizard нигде не фиксирует — фиксируем это в remark.
                c8 = { status: STATUS_COMPLETED, reasons: [] };
                remarks.push('Памятка для AI: стандартная (системная). Явное подтверждение выбора Wizard не отслеживает.');
            } else {
                c8 = { status: STATUS_IN_PROGRESS, reasons: ['invalid-value'] };
            }
            pushComponent({
                id: 'C8', label: 'Памятка для AI', stage: 4, weight: 1,
                status: c8.status, reasons: c8.reasons,
                target: { stage: 4, selector: aiMemo === 'custom' ? '#customAiMemo' : 'input[name="aiMemo"]' }
            });

            // ---------- Модули (этап 2) ----------
            const requiredIncomplete = [];
            const optionalActiveIncomplete = [];
            modules.forEach(function (m) {
                if (!m || typeof m.id !== 'string') return;
                const mTypes = Array.isArray(m.type) ? m.type : [];
                if (typeValid === null || mTypes.indexOf(typeValid) === -1) return;
                const required = isModuleRequired(m, typeValid);
                const activated = ts['module_' + m.id] === true;
                if (!required && !activated) return; // не входит в знаменатель
                const weight = required ? 3 : 1;
                const ev = evalTextComponent(ts['input_' + m.id], null, { template: moduleTemplate(m) });
                const comp = {
                    id: 'M-' + m.id, label: m.name + ' (' + m.id + ')',
                    stage: 2, weight: weight,
                    status: ev.status,
                    reasons: ev.reasons,
                    target: moduleStageTarget(m.id),
                    kind: required ? 'required' : 'optional'
                };
                // Активированный optional без содержимого — IN_PROGRESS (намерение есть).
                if (!required && ev.status === STATUS_NOT_STARTED) {
                    comp.status = STATUS_IN_PROGRESS;
                    comp.reasons = ['activated-empty'];
                }
                pushComponent(comp);
                if (comp.status !== STATUS_COMPLETED) {
                    (required ? requiredIncomplete : optionalActiveIncomplete).push(comp.id);
                }
            });

            // ---------- Опциональные блоки (этап 3) ----------
            OPTIONAL_BLOCKS.forEach(function (b) {
                if (opt[b.key] !== 'yes') return; // 'no'/null — вне знаменателя
                const ev = evalTextComponent(optText[b.key], null, { template: optTemplates[b.key] });
                const comp = {
                    id: 'O-' + b.key, label: b.label,
                    stage: 3, weight: 1,
                    status: ev.status === STATUS_NOT_STARTED ? STATUS_IN_PROGRESS : ev.status,
                    reasons: ev.status === STATUS_NOT_STARTED ? ['activated-empty'] : ev.reasons,
                    target: { stage: 3, selector: '#opttext_' + b.key },
                    kind: 'optional'
                };
                pushComponent(comp);
                if (comp.status !== STATUS_COMPLETED) {
                    optionalActiveIncomplete.push(comp.id);
                }
            });

            const percent = totalWeight > 0
                ? Math.round(100 * completedWeight / totalWeight)
                : 0;

            return {
                percent: percent,
                completedCount: completedCount,
                totalCount: totalCount,
                completedWeight: completedWeight,
                totalWeight: totalWeight,
                components: components,
                requiredIncomplete: requiredIncomplete,
                optionalActiveIncomplete: optionalActiveIncomplete,
                remarks: remarks,
                blockers: blockers,
                stage: stage
            };
        } catch (e) {
            return {
                percent: 0,
                completedCount: 0,
                totalCount: 0,
                completedWeight: 0,
                totalWeight: 0,
                components: [],
                requiredIncomplete: [],
                optionalActiveIncomplete: [],
                remarks: [],
                blockers: ['Ошибка расчёта готовности: ' + (e && e.message ? e.message : 'unknown')],
                stage: typeof currentStage === 'number' ? currentStage : 0
            };
        }
    }

    const api = {
        computeReadiness: computeReadiness,
        WIZARD_FIELD_RULES: WIZARD_FIELD_RULES,
        OPTIONAL_BLOCKS: OPTIONAL_BLOCKS
    };

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    }
    if (typeof globalThis !== 'undefined') {
        globalThis.SarcophagusReadiness = api;
        globalThis.computeReadiness = computeReadiness;
    }
})();
