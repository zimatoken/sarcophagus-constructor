// ============================================
// Sarcophagus Constructor v3.0 — Knowledge OS Mode
// Isolated module for docs-app
// All functions prefixed with KO to avoid conflicts
// ============================================

const KO_STORAGE_KEY = 'sarcophagus-knowledge-os';
const KO_VERSION = '1.0.0';
let KOinitialized = false;
let KOeditingKnowledgeId = null;
let KOeditingEvidenceId = null;

// Module catalog from library-v2.js
const KO_MODULES = [
    ["M01", "Философия и принципы", "Ценности, инварианты и правила проекта"],
    ["M02", "Цели и метрики", "Цели, критерии успеха и измерение"],
    ["M03", "Архитектура системы", "Компоненты, слои, связи и границы"],
    ["M04", "Технологический стек", "Языки, платформы, инструменты и версии"],
    ["M05", "Данные и модели", "Сущности, схемы, форматы и хранилища"],
    ["M06", "Функциональность", "Функции, сценарии и пользовательские потоки"],
    ["M07", "Интерфейс и UX", "Экраны, навигация, состояния и доступность"],
    ["M08", "API и интеграции", "Контракты, внешние системы и обмен"],
    ["M09", "Безопасность", "Угрозы, доступы, секреты и защита"],
    ["M10", "Тестирование и QA", "Тесты, результаты, покрытие и ограничения"],
    ["M11", "Развёртывание", "Сборка, запуск, окружения и релизы"],
    ["M12", "Эксплуатация", "Мониторинг, поддержка и восстановление"],
    ["M13", "Команда и роли", "Участники, полномочия и ответственность"],
    ["M14", "Процессы и регламенты", "Рабочие процедуры и правила изменений"],
    ["M15", "Документация", "Руководства, спецификации и справочники"],
    ["M16", "Риски и угрозы", "Риски, вероятность, влияние и меры"],
    ["M17", "Решения и ADR", "Принятые и отклонённые решения, причины"],
    ["M18", "История и версии", "Изменения, миграции и совместимость"],
    ["M19", "Производительность", "Метрики, оптимизация и ограничения"],
    ["M20", "Монетизация", "Модель дохода, ценообразование и каналы"],
    ["M21", "Юридические аспекты", "Лицензии, контракты и соответствие"],
    ["M22", "Маркетинг", "Позиционирование, каналы и стратегии"],
    ["M23", "Поддержка пользователей", "Каналы, SLA и процедуры"],
    ["M24", "Аналитика", "Сбор данных, метрики и отчёты"],
    ["M25", "Международализация", "Локализация, языки и регионы"],
    ["M26", "Доступность", "WCAG, инклюзивность и адаптации"],
    ["M27", "Экосистема", "Партнёры, интеграции и расширения"],
    ["M28", "Обучение", "Документация, туториалы и онбординг"],
    ["M29", "Качество кода", "Стандарты, ревью и метрики"],
    ["M30", "Инновации", "R&D, эксперименты и исследования"]
];

// P0.2: display labels for stored knowledge kinds (values unchanged)
const KO_KIND_LABELS = {
    "FACT": "Факт", "ASSUMPTION": "Предположение", "PLAN": "План", "UNKNOWN": "Неизвестное",
    "DECISION": "Решение", "REQUIREMENT": "Требование", "CONSTRAINT": "Ограничение",
    "RISK": "Риск", "QUESTION": "Вопрос"
};
const KOkindLabel = kind => KO_KIND_LABELS[kind] || kind;

// Fresh data structure
function KOfreshData() {
    return {
        meta: {
            schemaVersion: "1.0",
            constructorVersion: "3.0.0",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        },
        project: {
            name: "",
            version: "",
            type: "A",
            status: "В разработке",
            mission: "",
            principles: "",
            currentState: "",
            architecture: "",
            techStack: "",
            nextSteps: ""
        },
        modules: [],
        knowledge: [],
        evidence: []
    };
}

let KOdata = KOloadData();

// Load data from localStorage
function KOloadData() {
    try {
        const stored = localStorage.getItem(KO_STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Knowledge OS: Failed to load data:", e);
    }
    return KOfreshData();
}

// Persist data to localStorage
function KOpersist() {
    KOdata.meta.updatedAt = new Date().toISOString();
    try {
        localStorage.setItem(KO_STORAGE_KEY, JSON.stringify(KOdata));
        KOrefreshUI();
    } catch (e) {
        console.error("Knowledge OS: Failed to persist data:", e);
        // Show error to user but don't crash
        const saveBtn = document.getElementById("ko-saveBtn");
        if (saveBtn) {
            saveBtn.textContent = "Ошибка сохранения";
            saveBtn.style.background = "#ef4444";
            setTimeout(() => {
                saveBtn.textContent = "Сохранить";
                saveBtn.style.background = "";
            }, 3000);
        }
    }
}

// Navigation within Knowledge OS
function KOgo(page) {
    document.querySelectorAll(".ko-page").forEach(el => el.classList.add("ko-hidden"));
    const targetPage = document.getElementById("ko-page-" + page);
    if (targetPage) {
        targetPage.classList.remove("ko-hidden");
    }
    document.querySelectorAll(".ko-nav-btn").forEach(btn => {
        btn.classList.toggle("ko-active", btn.dataset.koPage === page);
    });
    if (page === "export") {
        KOpreviewExports();
    }
}

// Escape HTML to prevent XSS
function KOescapeHtml(text) {
    if (text === null || text === undefined) return '';
    const str = String(text);
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Render modules list
function KOrenderModules() {
    const container = document.getElementById("ko-moduleList");
    if (!container) return;
    
    container.innerHTML = KO_MODULES.map(([id, name, desc]) => `
        <label class="ko-module">
            <input type="checkbox" data-ko-module="${id}" ${KOdata.modules.includes(id) ? "checked" : ""}>
            <span>
                <strong>${id} · ${name}</strong>
                <small>${desc}</small>
            </span>
        </label>
    `).join("");
    
    container.querySelectorAll("[data-ko-module]").forEach(checkbox => {
        checkbox.addEventListener("change", () => {
            const moduleId = checkbox.dataset.koModule;
            if (checkbox.checked) {
                if (!KOdata.modules.includes(moduleId)) {
                    KOdata.modules.push(moduleId);
                }
            } else {
                KOdata.modules = KOdata.modules.filter(id => id !== moduleId);
            }
            KOpersist();
        });
    });
}

// Add knowledge item
function KOaddKnowledge(kind, text) {
    if (!text || !text.trim()) return;
    
    KOdata.knowledge.unshift({
        id: crypto.randomUUID(),
        kind: kind,
        text: text.trim(),
        createdAt: new Date().toISOString()
    });
    
    KOpersist();
}

// Render knowledge list
function KOrenderKnowledge() {
    const container = document.getElementById("ko-knowledgeList");
    if (!container) return;
    
    if (KOdata.knowledge.length === 0) {
        container.innerHTML = '<div class="ko-muted ko-small">Знаний пока нет.</div>';
        return;
    }
    
    container.innerHTML = KOdata.knowledge.map(k => `
        <div class="ko-module" style="display:block; margin:8px 0">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px">
                <div style="flex:1">
                    <span class="ko-pill">${KOescapeHtml(KOkindLabel(k.kind))}</span>
                    <div style="margin-top:6px">${KOescapeHtml(k.text)}</div>
                    <div class="ko-muted ko-small">${new Date(k.createdAt).toLocaleString("ru-RU")}</div>
                </div>
                <div class="ko-actions" style="margin:0; flex-shrink:0">
                    <button class="ko-action-btn ko-edit-btn" data-ko-action="edit" data-ko-id="${KOescapeHtml(k.id)}" title="Редактировать запись">✏️</button>
                    <button class="ko-action-btn ko-delete-btn" data-ko-action="delete" data-ko-id="${KOescapeHtml(k.id)}" title="Удалить запись">🗑️</button>
                </div>
            </div>
        </div>
    `).join("");
}

// Add evidence
function KOaddEvidence(claim, type, source, result) {
    if (!claim || !claim.trim()) {
        alert("Добавь утверждение для подтверждения.");
        return;
    }
    
    KOdata.evidence.push({
        id: crypto.randomUUID(),
        claim: claim.trim(),
        type: type,
        source: source,
        result: result,
        createdAt: new Date().toISOString()
    });
    
    KOpersist();
}

// Render evidence list
function KOrenderEvidence() {
    const container = document.getElementById("ko-evidenceList");
    if (!container) return;
    
    if (KOdata.evidence.length === 0) {
        container.innerHTML = '<div class="ko-muted ko-small">Доказательств пока нет.</div>';
        return;
    }
    
    container.innerHTML = KOdata.evidence.map(e => `
        <div class="ko-module" style="display:block; margin:8px 0">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px">
                <div style="flex:1">
                    <strong>${KOescapeHtml(e.claim)}</strong>
                    <div class="ko-muted ko-small">${KOescapeHtml(e.type)} · ${KOescapeHtml(e.source || "Источник не указан")}</div>
                    <div class="ko-small">${KOescapeHtml(e.result || "Результат не описан")}</div>
                    <div class="ko-muted ko-small">${new Date(e.createdAt).toLocaleString("ru-RU")}</div>
                </div>
                <div class="ko-actions" style="margin:0; flex-shrink:0">
                    <button class="ko-action-btn ko-edit-btn" data-ko-action="edit" data-ko-id="${KOescapeHtml(e.id)}" title="Редактировать запись">✏️</button>
                    <button class="ko-action-btn ko-delete-btn" data-ko-action="delete" data-ko-id="${KOescapeHtml(e.id)}" title="Удалить запись">🗑️</button>
                </div>
            </div>
        </div>
    `).join("");
}

// Update knowledge item
function KOupdateKnowledge(id, kind, text) {
    if (!text || !text.trim()) return;
    
    const index = KOdata.knowledge.findIndex(k => k.id === id);
    if (index === -1) return;
    
    KOdata.knowledge[index] = {
        ...KOdata.knowledge[index],
        kind: kind,
        text: text.trim()
    };
    
    KOpersist();
}

// Delete knowledge item
function KOdeleteKnowledge(id) {
    const index = KOdata.knowledge.findIndex(k => k.id === id);
    if (index === -1) return;
    
    if (!confirm("Удалить эту запись знания?")) return;
    
    KOdata.knowledge.splice(index, 1);
    KOpersist();
}

// Start editing knowledge
function KOstartEditKnowledge(id) {
    const record = KOdata.knowledge.find(k => k.id === id);
    if (!record) return;
    
    KOeditingKnowledgeId = id;
    KOeditingEvidenceId = null; // Clear evidence editing
    
    const kindSelect = document.getElementById("ko-newKind");
    const textArea = document.getElementById("ko-newKnowledge");
    const addBtn = document.getElementById("ko-addKnowledge");
    const cancelBtn = document.getElementById("ko-cancelKnowledgeEdit");
    
    if (kindSelect) kindSelect.value = record.kind;
    if (textArea) textArea.value = record.text;
    if (addBtn) {
        addBtn.textContent = "💾 Сохранить изменения";
        addBtn.id = "ko-saveKnowledgeEdit";
    }
    if (cancelBtn) cancelBtn.classList.remove("ko-hidden");
    
    // Focus on text area
    if (textArea) textArea.focus();
}

// Cancel knowledge editing
function KOcancelEditKnowledge() {
    KOeditingKnowledgeId = null;
    
    const kindSelect = document.getElementById("ko-newKind");
    const textArea = document.getElementById("ko-newKnowledge");
    const addBtn = document.getElementById("ko-saveKnowledgeEdit") || document.getElementById("ko-addKnowledge");
    const cancelBtn = document.getElementById("ko-cancelKnowledgeEdit");
    
    if (kindSelect) kindSelect.value = "FACT";
    if (textArea) textArea.value = "";
    if (addBtn) {
        addBtn.textContent = "Добавить знание";
        addBtn.id = "ko-addKnowledge";
    }
    if (cancelBtn) cancelBtn.classList.add("ko-hidden");
}

// Update evidence item
function KOupdateEvidence(id, claim, type, source, result) {
    if (!claim || !claim.trim()) {
        alert("Добавь утверждение для подтверждения.");
        return;
    }
    
    const index = KOdata.evidence.findIndex(e => e.id === id);
    if (index === -1) return;
    
    KOdata.evidence[index] = {
        ...KOdata.evidence[index],
        claim: claim.trim(),
        type: type,
        source: source,
        result: result
    };
    
    KOpersist();
}

// Delete evidence item
function KOdeleteEvidence(id) {
    const index = KOdata.evidence.findIndex(e => e.id === id);
    if (index === -1) return;
    
    if (!confirm("Удалить это доказательство?")) return;
    
    KOdata.evidence.splice(index, 1);
    KOpersist();
}

// Start editing evidence
function KOstartEditEvidence(id) {
    const record = KOdata.evidence.find(e => e.id === id);
    if (!record) return;
    
    KOeditingEvidenceId = id;
    KOeditingKnowledgeId = null; // Clear knowledge editing
    
    const claimInput = document.getElementById("ko-evClaim");
    const typeSelect = document.getElementById("ko-evType");
    const sourceInput = document.getElementById("ko-evSource");
    const resultInput = document.getElementById("ko-evResult");
    const addBtn = document.getElementById("ko-addEvidence");
    const cancelBtn = document.getElementById("ko-cancelEvidenceEdit");
    
    if (claimInput) claimInput.value = record.claim;
    if (typeSelect) typeSelect.value = record.type;
    if (sourceInput) sourceInput.value = record.source || "";
    if (resultInput) resultInput.value = record.result || "";
    if (addBtn) {
        addBtn.textContent = "💾 Сохранить изменения";
        addBtn.id = "ko-saveEvidenceEdit";
    }
    if (cancelBtn) cancelBtn.classList.remove("ko-hidden");
    
    // Focus on claim input
    if (claimInput) claimInput.focus();
}

// Cancel evidence editing
function KOcancelEditEvidence() {
    KOeditingEvidenceId = null;
    
    const claimInput = document.getElementById("ko-evClaim");
    const typeSelect = document.getElementById("ko-evType");
    const sourceInput = document.getElementById("ko-evSource");
    const resultInput = document.getElementById("ko-evResult");
    const addBtn = document.getElementById("ko-saveEvidenceEdit") || document.getElementById("ko-addEvidence");
    const cancelBtn = document.getElementById("ko-cancelEvidenceEdit");
    
    if (claimInput) claimInput.value = "";
    if (typeSelect) typeSelect.value = "Тест";
    if (sourceInput) sourceInput.value = "";
    if (resultInput) resultInput.value = "";
    if (addBtn) {
        addBtn.textContent = "Добавить доказательство";
        addBtn.id = "ko-addEvidence";
    }
    if (cancelBtn) cancelBtn.classList.add("ko-hidden");
}

// Render knowledge graph from actual data
function KOrenderGraph() {
    const graphContainer = document.querySelector(".ko-graph");
    if (!graphContainer) return;
    
    const hasData = KOdata.project.name || KOdata.knowledge.length > 0 || KOdata.modules.length > 0 || KOdata.evidence.length > 0;
    
    if (!hasData) {
        // Empty state
        graphContainer.innerHTML = `
            <svg viewBox="0 0 700 255" role="img" aria-label="Граф знаний (пустой)">
                <text x="350" y="125" text-anchor="middle" fill="#a9a28e" font-size="14">
                    Заполни паспорт или добавь знания для формирования графа
                </text>
            </svg>
        `;
        return;
    }
    
    // Build nodes from actual data
    const nodes = [];
    const edges = [];
    let nodeId = 0;
    
    // Central project node
    const projectNodeId = nodeId++;
    nodes.push({
        id: projectNodeId,
        x: 350,
        y: 125,
        r: 14,
        label: KOdata.project.name || "ПРОЕКТ",
        type: "project"
    });
    
    // Knowledge nodes by type
    const knowledgeByType = {};
    KOdata.knowledge.forEach((k, idx) => {
        if (!knowledgeByType[k.kind]) {
            knowledgeByType[k.kind] = [];
        }
        knowledgeByType[k.kind].push(k);
    });
    
    const typeColors = {
        "FACT": "#77c69a",
        "DECISION": "#d8ad59",
        "ASSUMPTION": "#f4d48b",
        "PLAN": "#a9a28e",
        "UNKNOWN": "#d98572",
        "REQUIREMENT": "#60a5fa",
        "CONSTRAINT": "#d98572",
        "RISK": "#d98572",
        "QUESTION": "#f4d48b"
    };
    
    const typePositions = {
        "FACT": { x: 180, y: 65 },
        "DECISION": { x: 520, y: 55 },
        "ASSUMPTION": { x: 150, y: 190 },
        "PLAN": { x: 540, y: 190 },
        "UNKNOWN": { x: 100, y: 125 },
        "REQUIREMENT": { x: 600, y: 125 },
        "CONSTRAINT": { x: 250, y: 50 },
        "RISK": { x: 450, y: 200 },
        "QUESTION": { x: 300, y: 220 }
    };
    
    Object.keys(knowledgeByType).forEach(kind => {
        const pos = typePositions[kind] || { x: 350, y: 50 };
        const kindNodeId = nodeId++;
        nodes.push({
            id: kindNodeId,
            x: pos.x,
            y: pos.y,
            r: 8,
            label: KOkindLabel(kind),
            type: "kind",
            color: typeColors[kind] || "#e3bd70"
        });
        edges.push({ from: projectNodeId, to: kindNodeId });
        
        // Individual knowledge items (smaller nodes)
        knowledgeByType[kind].slice(0, 3).forEach((k, idx) => {
            const offsetX = (idx - 1) * 30;
            const offsetY = 25;
            const itemNodeId = nodeId++;
            nodes.push({
                id: itemNodeId,
                x: pos.x + offsetX,
                y: pos.y + offsetY,
                r: 4,
                label: k.text.substring(0, 10) + "...",
                type: "item",
                color: typeColors[kind] || "#e3bd70"
            });
            edges.push({ from: kindNodeId, to: itemNodeId });
        });
    });
    
    // Module nodes
    if (KOdata.modules.length > 0) {
        const moduleNodeId = nodeId++;
        nodes.push({
            id: moduleNodeId,
            x: 600,
            y: 50,
            r: 8,
            label: `МОДУЛИ (${KOdata.modules.length})`,
            type: "modules"
        });
        edges.push({ from: projectNodeId, to: moduleNodeId });
    }
    
    // Evidence nodes
    if (KOdata.evidence.length > 0) {
        const evidenceNodeId = nodeId++;
        nodes.push({
            id: evidenceNodeId,
            x: 100,
            y: 50,
            r: 8,
            label: `ДОКАЗАТЕЛЬСТВА (${KOdata.evidence.length})`,
            type: "evidence"
        });
        edges.push({ from: projectNodeId, to: evidenceNodeId });
    }
    
    // Generate SVG
    let svgContent = `<g class="ko-edge">`;
    edges.forEach(e => {
        const from = nodes[e.from];
        const to = nodes[e.to];
        svgContent += `<path d="M${from.x} ${from.y}L${to.x} ${to.y}"/>`;
    });
    svgContent += `</g><g>`;
    nodes.forEach(n => {
        const color = n.color || "#e3bd70";
        svgContent += `<circle class="ko-node" cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${color}"/>`;
    });
    svgContent += `</g><g class="ko-graphlabel">`;
    nodes.forEach(n => {
        if (n.type === "project" || n.type === "kind" || n.type === "modules" || n.type === "evidence") {
            const labelX = n.x + (n.x < 350 ? -n.r - 5 : n.r + 5);
            // Escape label text to prevent XSS
            const escapedLabel = KOescapeHtml(n.label);
            svgContent += `<text x="${labelX}" y="${n.y + 4}">${escapedLabel}</text>`;
        }
    });
    svgContent += `</g>`;
    
    graphContainer.innerHTML = `
        <svg viewBox="0 0 700 255" role="img" aria-label="Граф знаний">
            ${svgContent}
        </svg>
    `;
}

// Refresh all UI elements
function KOrefreshUI() {
    const p = KOdata.project;
    
    // Update statistics
    const keys = ["name", "version", "mission", "principles", "currentState", "architecture", "techStack", "nextSteps"];
    const filledKeys = keys.filter(k => p[k] && p[k].trim()).length;
    const completion = Math.round(filledKeys / keys.length * 100);
    
    const completionEl = document.getElementById("ko-completion");
    if (completionEl) completionEl.textContent = completion + "%";
    
    const moduleCountEl = document.getElementById("ko-moduleCount");
    if (moduleCountEl) moduleCountEl.textContent = KOdata.modules.length;
    
    const evidenceCountEl = document.getElementById("ko-evidenceCount");
    if (evidenceCountEl) evidenceCountEl.textContent = KOdata.evidence.length;
    
    // Update recent entries
    const recentEl = document.getElementById("ko-recent");
    if (recentEl) {
        if (KOdata.knowledge.length > 0) {
            recentEl.innerHTML = KOdata.knowledge.slice(0, 5).map(k => `
                <p><span class="ko-pill">${KOkindLabel(k.kind)}</span> ${KOescapeHtml(k.text)}</p>
            `).join("");
        } else {
            recentEl.innerHTML = '<div class="ko-muted ko-small">Пока нет записей. Используй быстрый захват или открой паспорт проекта.</div>';
        }
    }
    
    // Update history page
    const createdAtEl = document.getElementById("ko-createdAt");
    if (createdAtEl) createdAtEl.value = new Date(KOdata.meta.createdAt).toLocaleString("ru-RU");
    
    const updatedAtEl = document.getElementById("ko-updatedAt");
    if (updatedAtEl) updatedAtEl.value = new Date(KOdata.meta.updatedAt).toLocaleString("ru-RU");
    
    // Re-render lists and graph
    KOrenderModules();
    KOrenderKnowledge();
    KOrenderEvidence();
    KOrenderGraph();
}

// Generate Markdown export
function KOgenerateMarkdown(short = false) {
    const p = KOdata.project;
    let output = `# ${p.name || "Без названия"} — ${short ? "SHORT CAPSULE" : "FULL SARCOPHAGUS"}

Версия: ${p.version || "не указана"}
Тип: ${p.type}
Статус: ${p.status}
Сформировано: ${new Date().toISOString()}

## Назначение
${p.mission || "Не указано"}

## Принципы
${p.principles || "Не указаны"}

## Текущее состояние
${p.currentState || "Не подтверждено / не заполнено"}
`;

    if (!short) {
        output += `
## Архитектура
${p.architecture || "Не описана"}

## Технологический стек
${p.techStack || "Не указан"}

## Активные модули
${KOdata.modules.map(id => {
    const m = KO_MODULES.find(x => x[0] === id);
    return `- ${id} — ${m?.[1] || ""}`;
}).join("\n") || "Не выбраны"}

## Знания
${KOdata.knowledge.map(k => `### ${k.kind}
${k.text}

Дата: ${k.createdAt}`).join("\n\n") || "Записей нет"}

## Доказательства
${KOdata.evidence.map(e => `### ${e.claim}
- Тип: ${e.type}
- Источник: ${e.source || "не указан"}
- Результат: ${e.result || "не описан"}`).join("\n\n") || "Доказательств нет"}

## Следующие действия
${p.nextSteps || "Не определены"}

## Ограничения достоверности
Этот документ отражает только введённые данные. Наличие записи не доказывает её истинности. Непроверенные утверждения должны быть отдельно подтверждены.
`;
    }
    
    return output;
}

// Preview exports
function KOpreviewExports() {
    const shortPreview = document.getElementById("ko-shortPreview");
    const fullPreview = document.getElementById("ko-fullPreview");
    
    if (shortPreview) shortPreview.textContent = KOgenerateMarkdown(true);
    if (fullPreview) fullPreview.textContent = KOgenerateMarkdown(false);
}

// Download file
function KOdownloadFile(filename, content, mimeType = "text/markdown") {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Validate imported Knowledge OS data before any state change.
// Returns { valid, errors, counts }. Unknown fields on items are preserved
// because whole item objects are retained, never rebuilt field-by-field.
function KOvalidateImportData(imported) {
    const errors = [];
    if (!imported || typeof imported !== 'object' || Array.isArray(imported)) {
        return { valid: false, errors: ["Корень JSON должен быть объектом"], counts: null };
    }
    if (!imported.project || typeof imported.project !== 'object' || Array.isArray(imported.project)) {
        errors.push("Отсутствует объект project");
    }
    if (!imported.meta || typeof imported.meta !== 'object' || Array.isArray(imported.meta)) {
        errors.push("Отсутствует объект meta");
    }
    for (const key of ["modules", "knowledge", "evidence"]) {
        if (!Array.isArray(imported[key])) errors.push(`Поле ${key} должно быть массивом`);
    }
    if (errors.length) return { valid: false, errors, counts: null };

    const projectFields = ['name', 'version', 'type', 'status', 'mission', 'principles', 'currentState', 'architecture', 'techStack', 'nextSteps'];
    for (const field of projectFields) {
        if (imported.project[field] !== undefined && typeof imported.project[field] !== 'string') {
            errors.push(`Поле project.${field} должно быть текстом`);
        }
    }
    for (const field of ['schemaVersion', 'constructorVersion', 'createdAt', 'updatedAt']) {
        if (imported.meta[field] !== undefined && typeof imported.meta[field] !== 'string') {
            errors.push(`Поле meta.${field} должно быть строкой`);
        }
    }
    if (imported.modules.some(item => typeof item !== 'string')) {
        errors.push("Поле modules должно содержать только строковые идентификаторы");
    }

    const seenKnowledge = new Set();
    imported.knowledge.forEach((item, i) => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
            errors.push(`knowledge[${i}] должен быть объектом`);
            return;
        }
        for (const field of ['id', 'kind', 'text']) {
            if (typeof item[field] !== 'string' || !item[field].trim()) errors.push(`knowledge[${i}].${field}: обязательная непустая строка`);
        }
        if (item.createdAt !== undefined && typeof item.createdAt !== 'string') errors.push(`knowledge[${i}].createdAt должно быть строкой`);
        if (typeof item.id === 'string' && item.id.trim()) {
            if (seenKnowledge.has(item.id)) errors.push(`knowledge[${i}].id: дубликат идентификатора`);
            seenKnowledge.add(item.id);
        }
    });

    const seenEvidence = new Set();
    imported.evidence.forEach((item, i) => {
        if (!item || typeof item !== 'object' || Array.isArray(item)) {
            errors.push(`evidence[${i}] должен быть объектом`);
            return;
        }
        for (const field of ['id', 'claim']) {
            if (typeof item[field] !== 'string' || !item[field].trim()) errors.push(`evidence[${i}].${field}: обязательная непустая строка`);
        }
        for (const field of ['type', 'source', 'result', 'createdAt']) {
            if (item[field] !== undefined && typeof item[field] !== 'string') errors.push(`evidence[${i}].${field} должно быть строкой`);
        }
        if (typeof item.id === 'string' && item.id.trim()) {
            if (seenEvidence.has(item.id)) errors.push(`evidence[${i}].id: дубликат идентификатора`);
            seenEvidence.add(item.id);
        }
    });

    return {
        valid: errors.length === 0,
        errors,
        counts: { modules: imported.modules.length, knowledge: imported.knowledge.length, evidence: imported.evidence.length }
    };
}

// Initialize Knowledge OS mode
function KOinit() {
    if (!KOinitialized) {
        KOinitEventListeners();
        KOinitialized = true;
    }
    KOrefreshUI();
    KOrenderModules();
    KOrenderKnowledge();
    KOrenderEvidence();
    KOpreviewExports();
}

// Initialize event listeners
function KOinitEventListeners() {
    // Navigation
    document.querySelectorAll(".ko-nav-btn").forEach(btn => {
        btn.addEventListener("click", () => KOgo(btn.dataset.koPage));
    });
    
    // Project fields
    document.querySelectorAll("[data-ko-field]").forEach(el => {
        el.value = KOdata.project[el.dataset.koField] || "";
        el.addEventListener("input", () => {
            KOdata.project[el.dataset.koField] = el.value;
            KOpersist();
        });
    });
    
    // Quick note
    const quickNote = document.getElementById("ko-quickNote");
    const quickKind = document.getElementById("ko-quickKind");
    const addNoteBtn = document.getElementById("ko-addNote");
    
    if (addNoteBtn && quickNote && quickKind) {
        addNoteBtn.addEventListener("click", () => {
            KOaddKnowledge(quickKind.value, quickNote.value);
            quickNote.value = "";
        });
    }
    
    // Add/Edit knowledge
    const newKnowledge = document.getElementById("ko-newKnowledge");
    const newKind = document.getElementById("ko-newKind");
    const addKnowledgeBtn = document.getElementById("ko-addKnowledge");
    const cancelKnowledgeBtn = document.getElementById("ko-cancelKnowledgeEdit");
    
    if (addKnowledgeBtn && newKnowledge && newKind) {
        addKnowledgeBtn.addEventListener("click", () => {
            if (KOeditingKnowledgeId) {
                // Edit mode
                KOupdateKnowledge(KOeditingKnowledgeId, newKind.value, newKnowledge.value);
                KOcancelEditKnowledge();
            } else {
                // Add mode
                KOaddKnowledge(newKind.value, newKnowledge.value);
                newKnowledge.value = "";
            }
        });
    }
    
    if (cancelKnowledgeBtn) {
        cancelKnowledgeBtn.addEventListener("click", () => {
            KOcancelEditKnowledge();
        });
    }
    
    // Add/Edit evidence
    const evClaim = document.getElementById("ko-evClaim");
    const evType = document.getElementById("ko-evType");
    const evSource = document.getElementById("ko-evSource");
    const evResult = document.getElementById("ko-evResult");
    const addEvidenceBtn = document.getElementById("ko-addEvidence");
    const cancelEvidenceBtn = document.getElementById("ko-cancelEvidenceEdit");
    
    if (addEvidenceBtn && evClaim) {
        addEvidenceBtn.addEventListener("click", () => {
            if (KOeditingEvidenceId) {
                // Edit mode
                KOupdateEvidence(KOeditingEvidenceId, evClaim.value, evType?.value, evSource?.value, evResult?.value);
                KOcancelEditEvidence();
            } else {
                // Add mode
                KOaddEvidence(evClaim.value, evType?.value, evSource?.value, evResult?.value);
                evClaim.value = "";
                if (evSource) evSource.value = "";
                if (evResult) evResult.value = "";
            }
        });
    }
    
    if (cancelEvidenceBtn) {
        cancelEvidenceBtn.addEventListener("click", () => {
            KOcancelEditEvidence();
        });
    }
    
    // Delegated action handlers for knowledge/evidence lists.
    // Buttons carry data-ko-action/data-ko-id; no inline JS is generated.
    const koKnowledgeList = document.getElementById("ko-knowledgeList");
    if (koKnowledgeList) {
        koKnowledgeList.addEventListener("click", (event) => {
            const btn = event.target && event.target.closest ? event.target.closest("[data-ko-action]") : null;
            if (!btn) return;
            const action = btn.dataset.koAction;
            const id = btn.dataset.koId;
            if (action === "edit") KOstartEditKnowledge(id);
            else if (action === "delete") KOdeleteKnowledge(id);
        });
    }
    
    const koEvidenceList = document.getElementById("ko-evidenceList");
    if (koEvidenceList) {
        koEvidenceList.addEventListener("click", (event) => {
            const btn = event.target && event.target.closest ? event.target.closest("[data-ko-action]") : null;
            if (!btn) return;
            const action = btn.dataset.koAction;
            const id = btn.dataset.koId;
            if (action === "edit") KOstartEditEvidence(id);
            else if (action === "delete") KOdeleteEvidence(id);
        });
    }
    
    // Export buttons
    const shortBtn = document.getElementById("ko-shortBtn");
    const fullBtn = document.getElementById("ko-fullBtn");
    const jsonBtn = document.getElementById("ko-jsonBtn");
    const bundleBtn = document.getElementById("ko-bundleBtn");
    
    if (shortBtn) {
        shortBtn.addEventListener("click", () => {
            KOdownloadFile("SHORT_CAPSULE.md", KOgenerateMarkdown(true));
        });
    }
    
    if (fullBtn) {
        fullBtn.addEventListener("click", () => {
            KOdownloadFile("FULL_SARCOPHAGUS.md", KOgenerateMarkdown(false));
        });
    }
    
    if (jsonBtn) {
        jsonBtn.addEventListener("click", () => {
            KOdownloadFile("KNOWLEDGE_CORE.json", JSON.stringify(KOdata, null, 2), "application/json");
        });
    }
    
    if (bundleBtn) {
        bundleBtn.addEventListener("click", async () => {
            // Check if JSZip is available
            if (typeof JSZip !== 'function') {
                alert("Ошибка: локальная библиотека JSZip 3.10.1 не загружена. ZIP-файл не создан.");
                console.error("Local JSZip 3.10.1 is not available; ZIP export was not started");
                return;
            }
            
            try {
                const zip = new JSZip();
                
                // Add files to ZIP
                zip.file("SHORT_CAPSULE.md", KOgenerateMarkdown(true));
                zip.file("FULL_SARCOPHAGUS.md", KOgenerateMarkdown(false));
                zip.file("KNOWLEDGE_CORE.json", JSON.stringify(KOdata, null, 2));
                zip.file("README.txt", "Sarcophagus Constructor v3.0 export bundle. Treat facts, assumptions, plans and unknowns separately. Validate all claims before relying on them.");
                
                // Generate ZIP blob
                const content = await zip.generateAsync({ type: "blob" });
                
                // Download
                const url = URL.createObjectURL(content);
                const a = document.createElement("a");
                a.href = url;
                a.download = "SARCOPHAGUS_EXPORT_BUNDLE.zip";
                a.click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            } catch (e) {
                alert("Ошибка при создании ZIP: " + e.message);
                console.error("ZIP generation error:", e);
            }
        });
    }
    
    // Save button
    const saveBtn = document.getElementById("ko-saveBtn");
    if (saveBtn) {
        saveBtn.addEventListener("click", () => {
            KOpersist();
            alert("Сохранено локально.");
        });
    }
    
    // Import button
    const importBtn = document.getElementById("ko-importBtn");
    const fileInput = document.getElementById("ko-fileInput");
    
    if (importBtn && fileInput) {
        importBtn.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", async () => {
            const file = fileInput.files[0];
            if (!file) return;
            fileInput.value = '';

            let previous = null;
            try {
                if (file.size > 10 * 1024 * 1024) {
                    throw new Error("Файл превышает лимит 10 МиБ");
                }
                const text = await file.text();
                let imported;
                try {
                    imported = JSON.parse(text);
                } catch (parseError) {
                    throw new Error("Файл не является корректным JSON");
                }

                // VALIDATE — reject malformed or structurally invalid input before any state change
                const check = KOvalidateImportData(imported);
                if (!check.valid) {
                    throw new Error(check.errors.join("; "));
                }

                // PREVIEW — explicit user confirmation with counts before replacement
                const counts = check.counts;
                const proceed = confirm(
                    `Импорт заменит текущие данные Knowledge OS.\n\n` +
                    `Модулей: ${counts.modules}\n` +
                    `Записей знаний: ${counts.knowledge}\n` +
                    `Доказательств: ${counts.evidence}\n\n` +
                    `Продолжить?`
                );
                if (!proceed) {
                    alert("Импорт отменён. Текущие данные не изменены.");
                    return;
                }

                // BACKUP (in-memory) → APPLY → VERIFY
                previous = KOdata;
                KOdata = imported;
                KOpersist();
                const persisted = localStorage.getItem(KO_STORAGE_KEY);
                if (persisted !== JSON.stringify(KOdata)) {
                    throw new Error("Проверка сохранения не пройдена");
                }
                location.reload();
            } catch (e) {
                if (previous !== null) {
                    KOdata = previous;
                    KOpersist();
                }
                alert("Импорт не выполнен: " + e.message);
            }
        });
    }
    
    // Reset button
    const resetBtn = document.getElementById("ko-resetBtn");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (confirm("Очистить локальные данные Knowledge OS?")) {
                KOdata = KOfreshData();
                KOpersist();
                location.reload();
            }
        });
    }
}
