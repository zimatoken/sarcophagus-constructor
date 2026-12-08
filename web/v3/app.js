// ============================================
// Sarcophagus Constructor v3.0 — Obsidian Gold Interface
// Knowledge Operating System
// ============================================

const STORAGE_KEY = 'sarcophagus-v3';

// Module catalog from existing library
const MODULES = [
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

// Fresh data structure
function freshData() {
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

let data = loadData();

// Load data from localStorage
function loadData() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }
    } catch (e) {
        console.error("Failed to load data:", e);
    }
    return freshData();
}

// Persist data to localStorage
function persist() {
    data.meta.updatedAt = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    refreshUI();
}

// Navigation
function go(page) {
    document.querySelectorAll(".page").forEach(el => el.classList.add("hidden"));
    const targetPage = document.getElementById("page-" + page);
    if (targetPage) {
        targetPage.classList.remove("hidden");
    }
    document.querySelectorAll(".nav button").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === page);
    });
    if (page === "export") {
        previewExports();
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Render modules list
function renderModules() {
    const container = document.getElementById("moduleList");
    if (!container) return;
    
    container.innerHTML = MODULES.map(([id, name, desc]) => `
        <label class="module">
            <input type="checkbox" data-module="${id}" ${data.modules.includes(id) ? "checked" : ""}>
            <span>
                <strong>${id} · ${name}</strong>
                <small>${desc}</small>
            </span>
        </label>
    `).join("");
    
    container.querySelectorAll("[data-module]").forEach(checkbox => {
        checkbox.addEventListener("change", () => {
            const moduleId = checkbox.dataset.module;
            if (checkbox.checked) {
                if (!data.modules.includes(moduleId)) {
                    data.modules.push(moduleId);
                }
            } else {
                data.modules = data.modules.filter(id => id !== moduleId);
            }
            persist();
        });
    });
}

// Add knowledge item
function addKnowledge(kind, text) {
    if (!text || !text.trim()) return;
    
    data.knowledge.unshift({
        id: crypto.randomUUID(),
        kind: kind,
        text: text.trim(),
        createdAt: new Date().toISOString()
    });
    
    persist();
}

// Render knowledge list
function renderKnowledge() {
    const container = document.getElementById("knowledgeList");
    if (!container) return;
    
    if (data.knowledge.length === 0) {
        container.innerHTML = '<div class="muted small">Знаний пока нет.</div>';
        return;
    }
    
    container.innerHTML = data.knowledge.map(k => `
        <div class="module" style="display:block; margin:8px 0">
            <span class="pill">${k.kind}</span>
            <div style="margin-top:6px">${escapeHtml(k.text)}</div>
            <div class="muted small">${new Date(k.createdAt).toLocaleString("ru-RU")}</div>
        </div>
    `).join("");
}

// Add evidence
function addEvidence(claim, type, source, result) {
    if (!claim || !claim.trim()) {
        alert("Добавь утверждение для подтверждения.");
        return;
    }
    
    data.evidence.push({
        id: crypto.randomUUID(),
        claim: claim.trim(),
        type: type,
        source: source,
        result: result,
        createdAt: new Date().toISOString()
    });
    
    persist();
}

// Render evidence list
function renderEvidence() {
    const container = document.getElementById("evidenceList");
    if (!container) return;
    
    if (data.evidence.length === 0) {
        container.innerHTML = '<div class="muted small">Доказательств пока нет.</div>';
        return;
    }
    
    container.innerHTML = data.evidence.map(e => `
        <div class="module" style="display:block; margin:8px 0">
            <strong>${escapeHtml(e.claim)}</strong>
            <div class="muted small">${escapeHtml(e.type)} · ${escapeHtml(e.source || "Источник не указан")}</div>
            <div class="small">${escapeHtml(e.result || "Результат не описан")}</div>
            <div class="muted small">${new Date(e.createdAt).toLocaleString("ru-RU")}</div>
        </div>
    `).join("");
}

// Render knowledge graph from actual data
function renderGraph() {
    const graphContainer = document.querySelector(".graph");
    if (!graphContainer) return;
    
    const hasData = data.project.name || data.knowledge.length > 0 || data.modules.length > 0 || data.evidence.length > 0;
    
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
        label: data.project.name || "PROJECT",
        type: "project"
    });
    
    // Knowledge nodes by type
    const knowledgeByType = {};
    data.knowledge.forEach((k, idx) => {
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
            label: kind,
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
    if (data.modules.length > 0) {
        const moduleNodeId = nodeId++;
        nodes.push({
            id: moduleNodeId,
            x: 600,
            y: 50,
            r: 8,
            label: `MODULES (${data.modules.length})`,
            type: "modules"
        });
        edges.push({ from: projectNodeId, to: moduleNodeId });
    }
    
    // Evidence nodes
    if (data.evidence.length > 0) {
        const evidenceNodeId = nodeId++;
        nodes.push({
            id: evidenceNodeId,
            x: 100,
            y: 50,
            r: 8,
            label: `EVIDENCE (${data.evidence.length})`,
            type: "evidence"
        });
        edges.push({ from: projectNodeId, to: evidenceNodeId });
    }
    
    // Generate SVG
    let svgContent = `<g class="edge">`;
    edges.forEach(e => {
        const from = nodes[e.from];
        const to = nodes[e.to];
        svgContent += `<path d="M${from.x} ${from.y}L${to.x} ${to.y}"/>`;
    });
    svgContent += `</g><g>`;
    nodes.forEach(n => {
        const color = n.color || "#e3bd70";
        svgContent += `<circle class="node" cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${color}"/>`;
    });
    svgContent += `</g><g class="graphlabel">`;
    nodes.forEach(n => {
        if (n.type === "project" || n.type === "kind" || n.type === "modules" || n.type === "evidence") {
            const labelX = n.x + (n.x < 350 ? -n.r - 5 : n.r + 5);
            svgContent += `<text x="${labelX}" y="${n.y + 4}">${n.label}</text>`;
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
function refreshUI() {
    const p = data.project;
    
    // Update statistics
    const keys = ["name", "version", "mission", "principles", "currentState", "architecture", "techStack", "nextSteps"];
    const filledKeys = keys.filter(k => p[k] && p[k].trim()).length;
    const completion = Math.round(filledKeys / keys.length * 100);
    
    const completionEl = document.getElementById("completion");
    if (completionEl) completionEl.textContent = completion + "%";
    
    const moduleCountEl = document.getElementById("moduleCount");
    if (moduleCountEl) moduleCountEl.textContent = data.modules.length;
    
    const evidenceCountEl = document.getElementById("evidenceCount");
    if (evidenceCountEl) evidenceCountEl.textContent = data.evidence.length;
    
    // Update recent entries
    const recentEl = document.getElementById("recent");
    if (recentEl) {
        if (data.knowledge.length > 0) {
            recentEl.innerHTML = data.knowledge.slice(0, 5).map(k => `
                <p><span class="pill">${k.kind}</span> ${escapeHtml(k.text)}</p>
            `).join("");
        } else {
            recentEl.innerHTML = '<div class="muted small">Пока нет записей. Используй быстрый захват или открой паспорт проекта.</div>';
        }
    }
    
    // Update history page
    const createdAtEl = document.getElementById("createdAt");
    if (createdAtEl) createdAtEl.value = new Date(data.meta.createdAt).toLocaleString("ru-RU");
    
    const updatedAtEl = document.getElementById("updatedAt");
    if (updatedAtEl) updatedAtEl.value = new Date(data.meta.updatedAt).toLocaleString("ru-RU");
    
    // Re-render lists and graph
    renderModules();
    renderKnowledge();
    renderEvidence();
    renderGraph();
}

// Generate Markdown export
function generateMarkdown(short = false) {
    const p = data.project;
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
${data.modules.map(id => {
    const m = MODULES.find(x => x[0] === id);
    return `- ${id} — ${m?.[1] || ""}`;
}).join("\n") || "Не выбраны"}

## Знания
${data.knowledge.map(k => `### ${k.kind}
${k.text}

Дата: ${k.createdAt}`).join("\n\n") || "Записей нет"}

## Доказательства
${data.evidence.map(e => `### ${e.claim}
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
function previewExports() {
    const shortPreview = document.getElementById("shortPreview");
    const fullPreview = document.getElementById("fullPreview");
    
    if (shortPreview) shortPreview.textContent = generateMarkdown(true);
    if (fullPreview) fullPreview.textContent = generateMarkdown(false);
}

// Download file
function downloadFile(filename, content, mimeType = "text/markdown") {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Initialize event listeners
function initEventListeners() {
    // Navigation
    document.querySelectorAll(".nav button").forEach(btn => {
        btn.addEventListener("click", () => go(btn.dataset.page));
    });
    
    // Project fields
    document.querySelectorAll("[data-field]").forEach(el => {
        el.value = data.project[el.dataset.field] || "";
        el.addEventListener("input", () => {
            data.project[el.dataset.field] = el.value;
            persist();
        });
    });
    
    // Quick note
    const quickNote = document.getElementById("quickNote");
    const quickKind = document.getElementById("quickKind");
    const addNoteBtn = document.getElementById("addNote");
    
    if (addNoteBtn && quickNote && quickKind) {
        addNoteBtn.addEventListener("click", () => {
            addKnowledge(quickKind.value, quickNote.value);
            quickNote.value = "";
        });
    }
    
    // Add knowledge
    const newKnowledge = document.getElementById("newKnowledge");
    const newKind = document.getElementById("newKind");
    const addKnowledgeBtn = document.getElementById("addKnowledge");
    
    if (addKnowledgeBtn && newKnowledge && newKind) {
        addKnowledgeBtn.addEventListener("click", () => {
            addKnowledge(newKind.value, newKnowledge.value);
            newKnowledge.value = "";
        });
    }
    
    // Add evidence
    const evClaim = document.getElementById("evClaim");
    const evType = document.getElementById("evType");
    const evSource = document.getElementById("evSource");
    const evResult = document.getElementById("evResult");
    const addEvidenceBtn = document.getElementById("addEvidence");
    
    if (addEvidenceBtn && evClaim) {
        addEvidenceBtn.addEventListener("click", () => {
            addEvidence(evClaim.value, evType?.value, evSource?.value, evResult?.value);
            evClaim.value = "";
            if (evSource) evSource.value = "";
            if (evResult) evResult.value = "";
        });
    }
    
    // Export buttons
    const shortBtn = document.getElementById("shortBtn");
    const fullBtn = document.getElementById("fullBtn");
    const jsonBtn = document.getElementById("jsonBtn");
    const bundleBtn = document.getElementById("bundleBtn");
    
    if (shortBtn) {
        shortBtn.addEventListener("click", () => {
            downloadFile("SHORT_CAPSULE.md", generateMarkdown(true));
        });
    }
    
    if (fullBtn) {
        fullBtn.addEventListener("click", () => {
            downloadFile("FULL_SARCOPHAGUS.md", generateMarkdown(false));
        });
    }
    
    if (jsonBtn) {
        jsonBtn.addEventListener("click", () => {
            downloadFile("KNOWLEDGE_CORE.json", JSON.stringify(data, null, 2), "application/json");
        });
    }
    
    if (bundleBtn) {
        bundleBtn.addEventListener("click", async () => {
            try {
                const zip = new JSZip();
                
                // Add files to ZIP
                zip.file("SHORT_CAPSULE.md", generateMarkdown(true));
                zip.file("FULL_SARCOPHAGUS.md", generateMarkdown(false));
                zip.file("KNOWLEDGE_CORE.json", JSON.stringify(data, null, 2));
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
    const saveBtn = document.getElementById("saveBtn");
    if (saveBtn) {
        saveBtn.addEventListener("click", () => {
            persist();
            alert("Сохранено локально.");
        });
    }
    
    // Import button
    const importBtn = document.getElementById("importBtn");
    const fileInput = document.getElementById("fileInput");
    
    if (importBtn && fileInput) {
        importBtn.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", async () => {
            const file = fileInput.files[0];
            if (!file) return;
            
            try {
                const text = await file.text();
                const imported = JSON.parse(text);
                
                if (!imported.project || !imported.meta) {
                    throw new Error("Неверная структура файла");
                }
                
                data = imported;
                persist();
                location.reload();
            } catch (e) {
                alert("Импорт не выполнен: " + e.message);
            }
        });
    }
    
    // Reset button
    const resetBtn = document.getElementById("resetBtn");
    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            if (confirm("Очистить локальные данные этого конструктора?")) {
                data = freshData();
                persist();
                location.reload();
            }
        });
    }
}

// Initialize application
function init() {
    initEventListeners();
    refreshUI();
    renderModules();
    renderKnowledge();
    renderEvidence();
    previewExports();
}

// Start when DOM is ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
} else {
    init();
}
