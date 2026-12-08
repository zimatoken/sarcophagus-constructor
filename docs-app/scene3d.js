// ============================================================
// V5.2 «ГЛУБИНА САРКОФАГА» — Canonical Visual Layer (scene3d.js)
// CSS 3D transforms only. No external dependencies.
// Классический скрипт: globalThis.Scene3D
// Контракт: docs-app/CANONICAL_3D_SPEC.md
// ============================================================

const Scene3D = (() => {
    // Реестр дверей — синхронизирован с DOOR_REGISTRY в hints.js
    const DOORS = [
        { id: 'door-A', type: 'A', title: 'Активный продуктовый', short: 'Продукт', glyph: '◈', desc: 'Игра, сайт, приложение — живой продукт' },
        { id: 'door-B', type: 'B', title: 'Экосистема', short: 'Семейство', glyph: '✦', desc: 'Семейство связанных приложений' },
        { id: 'door-C', type: 'C', title: 'Закрытый проект', short: 'Урок', glyph: '◷', desc: 'Завершённый проект или извлечённый урок' },
        { id: 'door-D', type: 'D', title: 'Сложное ядро', short: 'Ядро', glyph: '⚙', desc: 'Enterprise, безопасность, критичная архитектура' }
    ];

    const WINDOWS = [
        { id: 'win-basic', title: 'Основная информация', stage: 'Шаг 2' },
        { id: 'win-modules', title: 'Модули', stage: 'Шаг 3' },
        { id: 'win-options', title: 'Опции и памятка', stage: 'Шаг 4–5' }
    ];

    const STATE_META = {
        'available': { cls: 'state-available', badge: '·', label: 'доступна' },
        'requires-input': { cls: 'state-requires-input', badge: '!', label: 'требует ввода' },
        'ready': { cls: 'state-ready', badge: '✓', label: 'готова' }
    };

    function supports3D() {
        try {
            if (typeof CSS === 'undefined' || !CSS.supports) return false;
            return CSS.supports('transform-style', 'preserve-3d') && CSS.supports('perspective', '1px');
        } catch (e) { return false; }
    }

    function prefersReducedMotion() {
        try {
            return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (e) { return false; }
    }

    function el(tag, cls, text) {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text !== undefined && text !== null) n.textContent = text;
        return n;
    }

    // Геометрия дверей: дуга перед саркофагом, разная глубина z
    function doorLayout(count, w, h) {
        const cx = w / 2, cy = h * 0.62;
        const rx = Math.min(w * 0.34, 340), ry = h * 0.30;
        const out = [];
        for (let i = 0; i < count; i++) {
            // равномерная дуга от -55° до +55° (0 = центр)
            const t = count === 1 ? 0 : (i / (count - 1)) * 2 - 1; // -1..1
            const ang = t * 55 * Math.PI / 180;
            const x = cx + rx * Math.sin(ang);
            const y = cy - ry * Math.cos(ang) * 0.55 - h * 0.02;
            // глубина: центральные двери ближе, крайние глубже — эффект «храма»
            const z = 30 - Math.abs(t) * 90;
            // поворот дверного полотна к центру сцены
            const rotY = -t * 38;
            out.push({ x, y, z, rotY });
        }
        return out;
    }

    function windowLayout(w, h) {
        return [
            { x: w * 0.16, y: h * 0.16, z: -160, rx: 8 },
            { x: w * 0.50, y: h * 0.08, z: -220, rx: -4 },
            { x: w * 0.84, y: h * 0.16, z: -160, rx: 8 }
        ];
    }

    function buildDoorFace(door, mode) {
        const face = el('div', 'scene-door-face');
        face.appendChild(el('span', 'scene-door-glyph', door.glyph));
        face.appendChild(el('span', 'scene-door-title', door.title));
        face.appendChild(el('span', 'scene-door-short', door.short));
        const badge = el('span', 'scene-door-badge state-available', '·');
        badge.dataset.stateBadge = '1';
        face.appendChild(badge);
        return face;
    }

    function init(container, options) {
        options = options || {};
        const mode = options.mode === 'result' ? 'result' : 'construction';
        const onSelect = typeof options.onSelect === 'function' ? options.onSelect : null;
        const forceFlat = !!options.forceFlat;
        const use3D = !forceFlat && supports3D();
        const reduced = prefersReducedMotion();

        container.innerHTML = '';
        container.classList.add('scene-host');
        container.classList.toggle('scene-host--flat', !use3D);
        container.dataset.sceneMode = mode;

        const root = el('div', use3D ? 'scene-3d' : 'scene-flat');
        root.dataset.mode = mode;
        container.appendChild(root);

        const doors = {};
        const doorEls = [];

        if (use3D) {
            const world = el('div', 'scene-world');
            world.setAttribute('aria-hidden', mode === 'result' ? 'true' : 'false');
            root.appendChild(world);

            // Центральный саркофаг
            const core = el('div', 'scene-core');
            core.appendChild(el('span', 'scene-core-glyph', '🛡'));
            world.appendChild(core);

            // Окна конструктора (3D-плоскости на разной глубине)
            WINDOWS.forEach(win => {
                const slot = el('div', 'scene-window-slot');
                const winEl = el('div', 'scene-window');
                winEl.appendChild(el('span', 'scene-window-stage', win.stage));
                winEl.appendChild(el('span', 'scene-window-title', win.title));
                slot.appendChild(winEl);
                slot.dataset.windowId = win.id;
                world.appendChild(slot);
                win._slot = slot; win._el = winEl;
            });

            // Двери
            DOORS.forEach(door => {
                const slot = el('div', 'scene-door-slot');
                slot.dataset.doorSlot = door.id;
                let doorEl;
                if (mode === 'construction') {
                    doorEl = el('button', 'scene-door');
                    doorEl.type = 'button';
                    doorEl.dataset.doorId = door.id;
                    doorEl.dataset.doorType = door.type;
                    doorEl.appendChild(buildDoorFace(door, mode));
                    doorEl.addEventListener('click', () => { if (onSelect) onSelect(door.type, door.id); });
                } else {
                    doorEl = el('div', 'scene-door scene-door--static');
                    doorEl.dataset.doorId = door.id;
                    doorEl.dataset.doorType = door.type;
                    doorEl.appendChild(buildDoorFace(door, mode));
                }
                slot.appendChild(doorEl);
                world.appendChild(slot);
                doors[door.id] = doorEl;
                doorEls.push(doorEl);
                door._slot = slot;
            });

            // layout + parallax
            let rafId = null, disposed = false;
            let targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
            let idleT = 0, lastT = 0, interacting = false, idleTimer = null;

            function layout() {
                const w = root.clientWidth || container.clientWidth || 640;
                const h = root.clientHeight || container.clientHeight || 380;
                const dl = doorLayout(DOORS.length, w, h);
                DOORS.forEach((door, i) => {
                    const p = dl[i];
                    door._slot.style.transform = `translate3d(${p.x - 55}px, ${p.y - 70}px, ${p.z}px) rotateY(${p.rotY}deg)`;
                });
                const wl = windowLayout(w, h);
                WINDOWS.forEach((win, i) => {
                    const p = wl[i];
                    win._slot.style.transform = `translate3d(${p.x - 90}px, ${p.y - 40}px, ${p.z}px) rotateX(${p.rx}deg)`;
                });
                const coreW = Math.min(w * 0.16, 130);
                core.style.width = coreW + 'px';
                core.style.height = (coreW * 1.25) + 'px';
                core.style.left = (w / 2 - coreW / 2) + 'px';
                core.style.top = (h * 0.60 - coreW * 0.62) + 'px';
            }

            function applyWorld() {
                const idle = (!interacting && !reduced) ? Math.sin(idleT * 0.00045) * 5 : 0;
                world.style.transform = `rotateX(${(curRX).toFixed(2)}deg) rotateY(${(curRY + idle).toFixed(2)}deg)`;
            }

            function tick(t) {
                if (disposed) return;
                if (!lastT) lastT = t;
                const dt = Math.min(50, t - lastT); lastT = t;
                idleT += dt;
                curRX += (targetRX - curRX) * 0.08;
                curRY += (targetRY - curRY) * 0.08;
                applyWorld();
                rafId = requestAnimationFrame(tick);
            }

            function onMove(e) {
                const r = root.getBoundingClientRect();
                const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
                const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
                targetRY = nx * 7;
                targetRX = -ny * 5;
                interacting = true;
                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => { interacting = false; }, 1800);
            }
            function onLeave() { targetRX = 0; targetRY = 0; }

            if (!reduced) {
                root.addEventListener('mousemove', onMove);
                root.addEventListener('mouseleave', onLeave);
                rafId = requestAnimationFrame(tick);
            } else {
                applyWorld();
            }

            layout();
            if (typeof ResizeObserver === 'function') {
                const ro = new ResizeObserver(() => layout());
                ro.observe(root);
            } else {
                window.addEventListener('resize', layout);
            }

            var cleanup = () => {
                disposed = true;
                if (rafId) cancelAnimationFrame(rafId);
                clearTimeout(idleTimer);
                root.removeEventListener('mousemove', onMove);
                root.removeEventListener('mouseleave', onLeave);
            };
        } else {
            // ---- 2D fallback: та же семантика, плоский ряд ----
            const flatWorld = el('div', 'scene-flat-world');
            root.appendChild(flatWorld);
            WINDOWS.forEach(win => {
                const winEl = el('div', 'scene-window scene-window--flat');
                winEl.appendChild(el('span', 'scene-window-stage', win.stage));
                winEl.appendChild(el('span', 'scene-window-title', win.title));
                flatWorld.appendChild(winEl);
            });
            const core = el('div', 'scene-core scene-core--flat');
            core.appendChild(el('span', 'scene-core-glyph', '🛡'));
            flatWorld.appendChild(core);
            DOORS.forEach(door => {
                let doorEl;
                if (mode === 'construction') {
                    doorEl = el('button', 'scene-door');
                    doorEl.type = 'button';
                    doorEl.dataset.doorId = door.id;
                    doorEl.dataset.doorType = door.type;
                    doorEl.appendChild(buildDoorFace(door, mode));
                    doorEl.addEventListener('click', () => { if (onSelect) onSelect(door.type, door.id); });
                } else {
                    doorEl = el('div', 'scene-door scene-door--static');
                    doorEl.dataset.doorId = door.id;
                    doorEl.dataset.doorType = door.type;
                    doorEl.appendChild(buildDoorFace(door, mode));
                }
                flatWorld.appendChild(doorEl);
                doors[door.id] = doorEl;
                doorEls.push(doorEl);
            });
            var cleanup = () => { root.innerHTML = ''; };
        }

        // ---- API ----
        function setDoorStates(states) {
            DOORS.forEach(door => {
                const el = doors[door.id];
                if (!el) return;
                const st = (states && states[door.id]) || 'available';
                const meta = STATE_META[st] || STATE_META['available'];
                el.classList.remove('state-available', 'state-requires-input', 'state-ready');
                el.classList.add(meta.cls);
                const badge = el.querySelector('[data-state-badge]');
                if (badge) badge.textContent = meta.badge;
                if (mode === 'construction') {
                    el.setAttribute('aria-label',
                        `Дверь «${door.title}» — ${meta.label}. Перейти к ветви ${door.type}.`);
                }
            });
        }

        let hlTimer = null;
        function highlightDoor(id) {
            DOORS.forEach(door => {
                const el = doors[door.id];
                if (!el) return;
                el.classList.toggle('door-highlight', door.id === id);
            });
            if (hlTimer) clearTimeout(hlTimer);
            hlTimer = setTimeout(() => {
                DOORS.forEach(door => { const el = doors[door.id]; if (el) el.classList.remove('door-highlight'); });
            }, 2400);
        }

        function destroy() {
            if (hlTimer) clearTimeout(hlTimer);
            if (cleanup) cleanup();
            container.innerHTML = '';
            container.classList.remove('scene-host', 'scene-host--flat');
            delete container.dataset.sceneMode;
        }

        // начальное состояние
        setDoorStates(options.doorStates || {});
        if (mode === 'result') {
            container.setAttribute('role', 'img');
            container.setAttribute('aria-label',
                'Сцена Саркофага: четыре двери ветвей знаний — Продукт, Семейство, Урок, Ядро. Только для обзора.');
        } else {
            container.removeAttribute('role');
        }

        return { setDoorStates, highlightDoor, destroy, mode, use3D, doors, DOORS };
    }

    return { DOORS, WINDOWS, STATE_META, supports3D, prefersReducedMotion, init };
})();

if (typeof globalThis !== 'undefined') {
    globalThis.Scene3D = Scene3D;
}
