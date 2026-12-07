/**
 * XoppView — Controlador de Interface, Navegacao, Camadas, Zoom e Exportacoes
 */
(function () {
    'use strict';

    const state = {
        doc: null,
        scale: 1.25,
        zoomMode: 'fit-width', // 'custom' | 'fit-width' | 'fit-page'
        viewMode: 'continuous', // 'continuous' | 'single' | 'spread'
        currentPage: 0,
        nightPaper: false,
        sidebarOpen: window.innerWidth > 760,
        pageCanvases: [],
        thumbCanvases: [],
        observer: null,
        dragCounter: 0
    };

    // Referencias do DOM
    const el = {
        fileInput: document.getElementById('fileInput'),
        brandHomeBtn: document.getElementById('brandHomeBtn'),
        docMetaPill: document.getElementById('docMetaPill'),
        docFileName: document.getElementById('docFileName'),
        docPageCountBadge: document.getElementById('docPageCountBadge'),
        viewerControls: document.getElementById('viewerControls'),
        viewerActions: document.getElementById('viewerActions'),

        openFileTopBtn: document.getElementById('openFileTopBtn'),
        zoomOutBtn: document.getElementById('zoomOutBtn'),
        zoomInBtn: document.getElementById('zoomInBtn'),
        zoomSelect: document.getElementById('zoomSelect'),
        viewModeBtns: Array.from(document.querySelectorAll('[data-view-mode]')),
        nightPaperBtn: document.getElementById('nightPaperBtn'),
        exportMenuBtn: document.getElementById('exportMenuBtn'),
        exportDropdown: document.getElementById('exportDropdown'),
        toggleSidebarBtn: document.getElementById('toggleSidebarBtn'),
        themeToggleBtn: document.getElementById('themeToggleBtn'),
        shortcutsBtn: document.getElementById('shortcutsBtn'),
        footerShortcutsBtn: document.getElementById('footerShortcutsBtn'),
        fullscreenBtn: document.getElementById('fullscreenBtn'),

        landingView: document.getElementById('landingView'),
        heroDropzone: document.getElementById('heroDropzone'),
        demoBtns: Array.from(document.querySelectorAll('[data-demo]')),

        workspaceView: document.getElementById('workspaceView'),
        sidebar: document.getElementById('sidebar'),
        tabBtns: Array.from(document.querySelectorAll('.tab-btn')),
        tabPanels: Array.from(document.querySelectorAll('.tab-panel')),
        thumbnailsList: document.getElementById('thumbnailsList'),
        layersPageTitle: document.getElementById('layersPageTitle'),
        layersList: document.getElementById('layersList'),
        showAllLayersBtn: document.getElementById('showAllLayersBtn'),
        infoContent: document.getElementById('infoContent'),
        closeDocBtn: document.getElementById('closeDocBtn'),

        viewport: document.getElementById('viewport'),
        pdfNoticeBanner: document.getElementById('pdfNoticeBanner'),
        pagesContainer: document.getElementById('pagesContainer'),
        prevPageBtn: document.getElementById('prevPageBtn'),
        nextPageBtn: document.getElementById('nextPageBtn'),
        pageJumpInput: document.getElementById('pageJumpInput'),
        hudTotalPages: document.getElementById('hudTotalPages'),
        fitWidthBtn: document.getElementById('fitWidthBtn'),

        globalDropOverlay: document.getElementById('globalDropOverlay'),
        shortcutsModal: document.getElementById('shortcutsModal'),
        toastContainer: document.getElementById('toastContainer')
    };

    // ========================================================================
    // Utilitarios
    // ========================================================================
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `<span class="toast-dot"></span><span></span>`;
        toast.querySelector('span:last-child').textContent = message;
        el.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px)';
            toast.style.transition = 'all 0.2s ease';
            setTimeout(() => toast.remove(), 220);
        }, 3200);
    }

    function formatBytes(bytes) {
        if (!Number.isFinite(bytes) || bytes <= 0) return '—';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function triggerDownload(blobOrDataUrl, fileName) {
        const a = document.createElement('a');
        if (typeof blobOrDataUrl === 'string') {
            a.href = blobOrDataUrl;
        } else {
            a.href = URL.createObjectURL(blobOrDataUrl);
        }
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (typeof blobOrDataUrl !== 'string') {
            setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        }
    }

    function getBaseFileName() {
        if (!state.doc) return 'xoppview';
        return state.doc.fileName.replace(/\.(xopp|xoj|xml)$/i, '') || 'documento';
    }

    // ========================================================================
    // Tema (Claro / Escuro)
    // ========================================================================
    function initTheme() {
        const saved = localStorage.getItem('xoppview-theme');
        if (saved === 'light' || saved === 'dark') {
            document.documentElement.setAttribute('data-theme', saved);
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('xoppview-theme', next);
        showToast(next === 'dark' ? 'Tema escuro ativado' : 'Tema claro ativado');
    }

    // ========================================================================
    // Carregamento de Arquivos & Demos
    // ========================================================================
    async function openFileObject(file) {
        if (!file) return;
        try {
            const buffer = await file.arrayBuffer();
            const xmlText = await window.XoppEngine.decompressArrayBuffer(buffer);
            const parsed = await window.XoppEngine.parseDocument(xmlText, {
                fileName: file.name,
                fileSize: file.size
            });
            loadParsedDocument(parsed);
            showToast(`"${file.name}" carregado (${parsed.stats.pageCount} pág.)`, 'success');
        } catch (err) {
            console.error(err);
            showToast(err.message || 'Erro ao abrir o arquivo .xopp.', 'error');
        }
    }

    async function loadDemoById(demoId) {
        const demo = window.XOPP_DEMOS && window.XOPP_DEMOS[demoId];
        if (!demo) {
            showToast('Caderno de demonstração não encontrado.', 'error');
            return;
        }

        try {
            let xmlText = null;
            let fileSize = demo.xml.length;

            // Tenta buscar o arquivo .xopp comprimido real (funciona em GitHub Pages / servidor HTTP)
            try {
                const resp = await fetch(demo.path);
                if (resp.ok) {
                    const buffer = await resp.arrayBuffer();
                    fileSize = buffer.byteLength;
                    xmlText = await window.XoppEngine.decompressArrayBuffer(buffer);
                }
            } catch (_) {
                // Fallback automatico para ambiente local file://
            }

            if (!xmlText) {
                xmlText = demo.xml;
            }

            const parsed = await window.XoppEngine.parseDocument(xmlText, {
                fileName: demo.name,
                fileSize
            });
            loadParsedDocument(parsed);
            showToast(`Exemplo "${demo.name}" aberto`, 'success');
        } catch (err) {
            console.error(err);
            showToast('Erro ao carregar o caderno de demonstração.', 'error');
        }
    }

    async function loadRemoteUrl(url) {
        try {
            const resp = await fetch(url);
            if (!resp.ok) throw new Error(`Falha HTTP ${resp.status} ao baixar arquivo.`);
            const buffer = await resp.arrayBuffer();
            const xmlText = await window.XoppEngine.decompressArrayBuffer(buffer);
            const name = decodeURIComponent(url.split('/').pop() || 'remoto.xopp');
            const parsed = await window.XoppEngine.parseDocument(xmlText, {
                fileName: name,
                fileSize: buffer.byteLength
            });
            loadParsedDocument(parsed);
            showToast(`"${name}" carregado via URL`, 'success');
        } catch (err) {
            console.error(err);
            showToast(err.message || 'Não foi possível carregar o arquivo da URL informada.', 'error');
        }
    }

    function loadParsedDocument(parsed) {
        state.doc = parsed;
        state.currentPage = 0;
        state.zoomMode = 'fit-width';

        // Alterna UI para modo Workspace
        el.landingView.classList.add('hidden');
        el.workspaceView.classList.remove('hidden');
        el.viewerControls.classList.remove('hidden');
        el.viewerActions.classList.remove('hidden');
        el.docMetaPill.classList.remove('hidden');
        document.body.classList.add('viewer-open');

        // Atualiza cabecalho
        el.docFileName.textContent = parsed.fileName;
        el.docPageCountBadge.textContent = `${parsed.stats.pageCount} ${parsed.stats.pageCount === 1 ? 'pág' : 'págs'}`;
        el.hudTotalPages.textContent = parsed.stats.pageCount;
        el.pageJumpInput.max = parsed.stats.pageCount;
        el.pageJumpInput.value = 1;

        el.pdfNoticeBanner.classList.toggle('hidden', !parsed.hasPdfBackground);

        applySidebarState();
        computeAutoScale();
        buildPagesDOM();
        buildThumbnailsDOM();
        renderInspectorInfo();
        renderLayersPanel();
        applyViewMode();
        setupPageObserver();
        el.viewport.scrollTo({ top: 0 });
    }

    function closeDocument() {
        if (state.observer) {
            state.observer.disconnect();
            state.observer = null;
        }
        state.doc = null;
        state.pageCanvases = [];
        state.thumbCanvases = [];

        el.pagesContainer.innerHTML = '';
        el.thumbnailsList.innerHTML = '';
        el.layersList.innerHTML = '';
        el.infoContent.innerHTML = '';

        el.workspaceView.classList.add('hidden');
        el.viewerControls.classList.add('hidden');
        el.viewerActions.classList.add('hidden');
        el.docMetaPill.classList.add('hidden');
        el.landingView.classList.remove('hidden');
        document.body.classList.remove('viewer-open');
    }

    // ========================================================================
    // Calculo de Zoom & Renderizacao
    // ========================================================================
    function computeAutoScale() {
        if (!state.doc) return;
        const page = state.doc.pages[state.currentPage] || state.doc.pages[0];
        const availableW = Math.max(280, el.viewport.clientWidth - 72);
        const availableH = Math.max(320, el.viewport.clientHeight - 135);

        if (state.zoomMode === 'fit-width') {
            const divisor = state.viewMode === 'spread' && window.innerWidth > 1080 ? 2.08 : 1;
            const targetW = availableW / divisor;
            state.scale = Math.max(0.45, Math.min(1.85, targetW / page.width));
            el.zoomSelect.value = 'fit-width';
        } else if (state.zoomMode === 'fit-page') {
            const scaleW = availableW / page.width;
            const scaleH = availableH / page.height;
            state.scale = Math.max(0.4, Math.min(2.2, Math.min(scaleW, scaleH)));
            el.zoomSelect.value = 'fit-page';
        } else {
            syncZoomSelectToNumeric();
        }
    }

    function syncZoomSelectToNumeric() {
        const rounded = Number(state.scale.toFixed(2));
        const match = Array.from(el.zoomSelect.options).find(
            (opt) => !Number.isNaN(Number(opt.value)) && Math.abs(Number(opt.value) - rounded) < 0.03
        );
        if (match) {
            el.zoomSelect.value = match.value;
        } else {
            let customOpt = el.zoomSelect.querySelector('option[data-custom="true"]');
            if (!customOpt) {
                customOpt = document.createElement('option');
                customOpt.dataset.custom = 'true';
                el.zoomSelect.insertBefore(customOpt, el.zoomSelect.firstChild);
            }
            customOpt.value = String(rounded);
            customOpt.textContent = `${Math.round(rounded * 100)}%`;
            el.zoomSelect.value = customOpt.value;
        }
    }

    function setZoom(newScale) {
        if (!state.doc) return;
        state.zoomMode = 'custom';
        state.scale = Math.max(0.35, Math.min(3.0, newScale));
        syncZoomSelectToNumeric();
        rerenderAllPages();
    }

    function buildPagesDOM() {
        el.pagesContainer.innerHTML = '';
        state.pageCanvases = [];

        state.doc.pages.forEach((page, idx) => {
            const card = document.createElement('article');
            card.className = 'page-card';
            card.dataset.pageIndex = String(idx);

            const header = document.createElement('div');
            header.className = 'page-header';

            const bgLabel = window.XoppEngine.getBackgroundStyleLabel(page.background);
            header.innerHTML = `
                <div class="page-header-meta">
                    <strong>Página ${idx + 1}</strong>
                    <span>• ${page.formatLabel}</span>
                    <span>• ${bgLabel}</span>
                </div>
                <div class="page-header-actions">
                    <button type="button" class="mini-pill-btn" data-quick-png="${idx}" title="Exportar esta página em PNG">PNG</button>
                    <button type="button" class="mini-pill-btn" data-quick-svg="${idx}" title="Exportar esta página em SVG vetorial">SVG</button>
                </div>
            `;

            const canvasWrap = document.createElement('div');
            canvasWrap.className = 'page-canvas-wrap';

            const canvas = document.createElement('canvas');
            canvas.className = 'page-canvas';
            canvas.setAttribute('aria-label', `Página ${idx + 1} do caderno`);

            canvasWrap.appendChild(canvas);
            card.appendChild(header);
            card.appendChild(canvasWrap);
            el.pagesContainer.appendChild(card);

            state.pageCanvases.push(canvas);
            window.XoppEngine.renderPageToCanvas(page, canvas, { scale: state.scale });
        });
    }

    function rerenderAllPages() {
        if (!state.doc) return;
        state.doc.pages.forEach((page, idx) => {
            const canvas = state.pageCanvases[idx];
            if (canvas) {
                window.XoppEngine.renderPageToCanvas(page, canvas, { scale: state.scale });
            }
        });
    }

    function rerenderSinglePage(pageIndex) {
        if (!state.doc) return;
        const page = state.doc.pages[pageIndex];
        if (!page) return;
        const mainCanvas = state.pageCanvases[pageIndex];
        if (mainCanvas) {
            window.XoppEngine.renderPageToCanvas(page, mainCanvas, { scale: state.scale });
        }
        const thumbCanvas = state.thumbCanvases[pageIndex];
        if (thumbCanvas) {
            window.XoppEngine.renderPageToCanvas(page, thumbCanvas, { scale: 0.28, useDpr: true });
        }
    }

    // ========================================================================
    // Miniaturas, Camadas & Detalhes
    // ========================================================================
    function buildThumbnailsDOM() {
        el.thumbnailsList.innerHTML = '';
        state.thumbCanvases = [];

        state.doc.pages.forEach((page, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `thumb-item${idx === state.currentPage ? ' active' : ''}`;
            btn.dataset.thumbIndex = String(idx);

            const canvas = document.createElement('canvas');
            canvas.className = 'thumb-canvas';
            window.XoppEngine.renderPageToCanvas(page, canvas, { scale: 0.28, useDpr: true });

            const label = document.createElement('span');
            label.className = 'thumb-label';
            label.textContent = `Página ${idx + 1}`;

            btn.appendChild(canvas);
            btn.appendChild(label);
            btn.addEventListener('click', () => goToPage(idx));

            el.thumbnailsList.appendChild(btn);
            state.thumbCanvases.push(canvas);
        });
    }

    function renderLayersPanel() {
        if (!state.doc) return;
        const page = state.doc.pages[state.currentPage];
        if (!page) return;

        el.layersPageTitle.textContent = `Página ${state.currentPage + 1} (${page.layers.length} ${page.layers.length === 1 ? 'camada' : 'camadas'})`;
        el.layersList.innerHTML = '';

        // Exibe do topo para a base (ordem de pintura reversa, como em Figma/Xournal++)
        const reversed = [...page.layers].reverse();

        reversed.forEach((layer) => {
            const strokeCount = layer.elements.filter((e) => e.kind === 'stroke').length;
            const textCount = layer.elements.filter((e) => e.kind === 'text').length;
            const imgCount = layer.elements.filter((e) => e.kind === 'image' || e.kind === 'teximage').length;

            const parts = [];
            if (strokeCount) parts.push(`${strokeCount} traço${strokeCount > 1 ? 's' : ''}`);
            if (textCount) parts.push(`${textCount} texto${textCount > 1 ? 's' : ''}`);
            if (imgCount) parts.push(`${imgCount} img`);
            const summary = parts.length ? parts.join(' • ') : 'Camada vazia';

            const row = document.createElement('div');
            row.className = `layer-item${layer.visible === false ? ' layer-hidden' : ''}`;

            const eyeOpenSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
            const eyeOffSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

            row.innerHTML = `
                <div class="layer-meta">
                    <span class="layer-name"></span>
                    <span class="layer-count"></span>
                </div>
                <button type="button" class="layer-toggle-btn" title="${layer.visible === false ? 'Mostrar camada' : 'Ocultar camada'}" aria-label="Alternar visibilidade da camada">
                    ${layer.visible === false ? eyeOffSvg : eyeOpenSvg}
                </button>
            `;
            row.querySelector('.layer-name').textContent = layer.name;
            row.querySelector('.layer-count').textContent = summary;

            row.querySelector('.layer-toggle-btn').addEventListener('click', () => {
                layer.visible = layer.visible === false ? true : false;
                rerenderSinglePage(state.currentPage);
                renderLayersPanel();
            });

            el.layersList.appendChild(row);
        });
    }

    function renderInspectorInfo() {
        if (!state.doc) return;
        const d = state.doc;
        const firstPage = d.pages[0];

        let html = '';
        if (d.previewDataUrl) {
            html += `<div class="info-preview-box"><img src="${d.previewDataUrl}" alt="Prévia embutida do documento"></div>`;
        }

        html += `
            <div class="info-grid">
                <div class="stat-box"><span class="stat-val">${d.stats.pageCount}</span><span class="stat-key">Páginas</span></div>
                <div class="stat-box"><span class="stat-val">${d.stats.totalLayers}</span><span class="stat-key">Camadas</span></div>
                <div class="stat-box"><span class="stat-val">${d.stats.totalStrokes}</span><span class="stat-key">Traços</span></div>
                <div class="stat-box"><span class="stat-val">${d.stats.totalTexts + d.stats.totalImages}</span><span class="stat-key">Textos / Imgs</span></div>
            </div>
            <div class="meta-table">
                <div class="meta-row"><span>Arquivo</span><span id="metaFile"></span></div>
                <div class="meta-row"><span>Tamanho</span><span>${formatBytes(d.fileSize)}</span></div>
                <div class="meta-row"><span>Criado por</span><span id="metaCreator"></span></div>
                <div class="meta-row"><span>Versão XML</span><span>v${d.fileVersion}</span></div>
                <div class="meta-row"><span>Formato pág. 1</span><span>${firstPage.formatLabel}</span></div>
                <div class="meta-row"><span>Fundo pág. 1</span><span>${window.XoppEngine.getBackgroundStyleLabel(firstPage.background)}</span></div>
            </div>
        `;

        el.infoContent.innerHTML = html;
        el.infoContent.querySelector('#metaFile').textContent = d.fileName;
        el.infoContent.querySelector('#metaCreator').textContent = d.creator;
    }

    // ========================================================================
    // Navegacao & Modos de Visualizacao
    // ========================================================================
    function applyViewMode() {
        if (!state.doc) return;
        el.pagesContainer.classList.remove('mode-continuous', 'mode-single', 'mode-spread');
        el.pagesContainer.classList.add(`mode-${state.viewMode}`);

        el.viewModeBtns.forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.viewMode === state.viewMode);
        });

        const cards = Array.from(el.pagesContainer.querySelectorAll('.page-card'));
        cards.forEach((card, idx) => {
            if (state.viewMode === 'single') {
                card.classList.toggle('hidden-page', idx !== state.currentPage);
            } else {
                card.classList.remove('hidden-page');
            }
        });

        if (state.zoomMode === 'fit-width' || state.zoomMode === 'fit-page') {
            computeAutoScale();
            rerenderAllPages();
        }
    }

    function updateActivePageIndicators(pageIndex) {
        if (!state.doc) return;
        const clamped = Math.max(0, Math.min(state.doc.pages.length - 1, pageIndex));
        if (state.currentPage === clamped && el.pageJumpInput.value === String(clamped + 1)) {
            return;
        }
        state.currentPage = clamped;
        el.pageJumpInput.value = clamped + 1;

        el.thumbnailsList.querySelectorAll('.thumb-item').forEach((item, i) => {
            item.classList.toggle('active', i === clamped);
        });

        renderLayersPanel();
    }

    function goToPage(pageIndex) {
        if (!state.doc) return;
        const target = Math.max(0, Math.min(state.doc.pages.length - 1, pageIndex));
        updateActivePageIndicators(target);

        if (state.viewMode === 'single') {
            applyViewMode();
            el.viewport.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            const card = el.pagesContainer.querySelector(`.page-card[data-page-index="${target}"]`);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }

    function setupPageObserver() {
        if (state.observer) state.observer.disconnect();
        if (!state.doc || typeof IntersectionObserver === 'undefined') return;

        state.observer = new IntersectionObserver(
            (entries) => {
                if (state.viewMode === 'single') return;
                let bestIdx = null;
                let bestRatio = 0;
                entries.forEach((entry) => {
                    if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
                        bestRatio = entry.intersectionRatio;
                        bestIdx = Number(entry.target.dataset.pageIndex);
                    }
                });
                if (bestIdx !== null && bestIdx !== state.currentPage) {
                    updateActivePageIndicators(bestIdx);
                }
            },
            {
                root: el.viewport,
                threshold: [0.25, 0.5, 0.75]
            }
        );

        el.pagesContainer.querySelectorAll('.page-card').forEach((card) => {
            state.observer.observe(card);
        });
    }

    // ========================================================================
    // Sidebar, Night Paper & Modais
    // ========================================================================
    function applySidebarState() {
        el.sidebar.classList.toggle('collapsed', !state.sidebarOpen);
        el.toggleSidebarBtn.classList.toggle('active', state.sidebarOpen);
        el.toggleSidebarBtn.setAttribute('aria-pressed', String(state.sidebarOpen));
    }

    function toggleSidebar() {
        state.sidebarOpen = !state.sidebarOpen;
        applySidebarState();
        if (state.doc && (state.zoomMode === 'fit-width' || state.zoomMode === 'fit-page')) {
            setTimeout(() => {
                computeAutoScale();
                rerenderAllPages();
            }, 220);
        }
    }

    function toggleNightPaper() {
        state.nightPaper = !state.nightPaper;
        el.viewport.classList.toggle('night-paper', state.nightPaper);
        el.nightPaperBtn.classList.toggle('active', state.nightPaper);
        el.nightPaperBtn.setAttribute('aria-pressed', String(state.nightPaper));
        showToast(state.nightPaper ? 'Modo papel noturno ativado' : 'Modo papel normal ativado');
    }

    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
            document.exitFullscreen?.().catch(() => {});
        }
    }

    function openShortcutsModal() {
        el.shortcutsModal.classList.remove('hidden');
    }

    function closeShortcutsModal() {
        el.shortcutsModal.classList.add('hidden');
    }

    // ========================================================================
    // Exportacoes (PNG 2x, SVG Vetorial, PDF/Print, XML)
    // ========================================================================
    function exportPagePng(pageIndex = state.currentPage) {
        if (!state.doc) return;
        const page = state.doc.pages[pageIndex];
        if (!page) return;

        const exportCanvas = document.createElement('canvas');
        window.XoppEngine.renderPageToCanvas(page, exportCanvas, { scale: 2.5, useDpr: false });
        const dataUrl = exportCanvas.toDataURL('image/png');
        const name = `${getBaseFileName()}-pagina-${pageIndex + 1}.png`;
        triggerDownload(dataUrl, name);
        showToast(`Página ${pageIndex + 1} exportada em PNG (Alta Res.)`, 'success');
    }

    function exportPageSvg(pageIndex = state.currentPage) {
        if (!state.doc) return;
        const page = state.doc.pages[pageIndex];
        if (!page) return;

        const svgStr = window.XoppEngine.exportPageToSvg(page);
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const name = `${getBaseFileName()}-pagina-${pageIndex + 1}.svg`;
        triggerDownload(blob, name);
        showToast(`Página ${pageIndex + 1} exportada em SVG vetorial`, 'success');
    }

    function exportPrintPdf() {
        if (!state.doc) return;
        window.print();
    }

    function exportRawXml() {
        if (!state.doc) return;
        const blob = new Blob([state.doc.rawXml], { type: 'application/xml;charset=utf-8' });
        triggerDownload(blob, `${getBaseFileName()}.xml`);
        showToast('XML descomprimido baixado', 'success');
    }

    // ========================================================================
    // Eventos
    // ========================================================================
    function bindEvents() {
        // Abertura de arquivos
        el.openFileTopBtn.addEventListener('click', () => el.fileInput.click());
        el.heroDropzone.addEventListener('click', () => el.fileInput.click());
        el.heroDropzone.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                el.fileInput.click();
            }
        });

        el.fileInput.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (file) openFileObject(file);
            el.fileInput.value = '';
        });

        // Botoes de demonstracao
        el.demoBtns.forEach((btn) => {
            btn.addEventListener('click', () => loadDemoById(btn.dataset.demo));
        });

        // Voltar para home / fechar documento
        el.brandHomeBtn.addEventListener('click', () => {
            if (state.doc) closeDocument();
        });
        el.closeDocBtn.addEventListener('click', closeDocument);

        // Zoom
        el.zoomInBtn.addEventListener('click', () => setZoom(state.scale + 0.2));
        el.zoomOutBtn.addEventListener('click', () => setZoom(state.scale - 0.2));
        el.zoomSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val === 'fit-width' || val === 'fit-page') {
                state.zoomMode = val;
                computeAutoScale();
                rerenderAllPages();
            } else {
                setZoom(Number(val));
            }
        });

        el.fitWidthBtn.addEventListener('click', () => {
            state.zoomMode = 'fit-width';
            computeAutoScale();
            rerenderAllPages();
            showToast('Ajustado à largura da janela');
        });

        // Ctrl + Scroll para zoom suave
        el.viewport.addEventListener(
            'wheel',
            (e) => {
                if (!state.doc || (!e.ctrlKey && !e.metaKey)) return;
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.14 : -0.14;
                setZoom(state.scale + delta);
            },
            { passive: false }
        );

        // Modos de visualizacao
        el.viewModeBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                state.viewMode = btn.dataset.viewMode;
                applyViewMode();
            });
        });

        // Navegacao entre paginas
        el.prevPageBtn.addEventListener('click', () => goToPage(state.currentPage - 1));
        el.nextPageBtn.addEventListener('click', () => goToPage(state.currentPage + 1));
        el.pageJumpInput.addEventListener('change', () => {
            const num = parseInt(el.pageJumpInput.value, 10);
            if (Number.isFinite(num)) goToPage(num - 1);
        });

        // Botoes rapidos PNG/SVG em cada pagina
        el.pagesContainer.addEventListener('click', (e) => {
            const pngBtn = e.target.closest('[data-quick-png]');
            if (pngBtn) {
                exportPagePng(Number(pngBtn.dataset.quickPng));
                return;
            }
            const svgBtn = e.target.closest('[data-quick-svg]');
            if (svgBtn) {
                exportPageSvg(Number(svgBtn.dataset.quickSvg));
            }
        });

        // Sidebar tabs
        el.tabBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const tabId = btn.dataset.tab;
                el.tabBtns.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', String(active));
                });
                el.tabPanels.forEach((p) => {
                    p.classList.toggle('active', p.id === `tab-${tabId}`);
                });
            });
        });

        el.showAllLayersBtn.addEventListener('click', () => {
            if (!state.doc) return;
            const page = state.doc.pages[state.currentPage];
            if (!page) return;
            page.layers.forEach((l) => { l.visible = true; });
            rerenderSinglePage(state.currentPage);
            renderLayersPanel();
            showToast('Todas as camadas reativadas');
        });

        el.toggleSidebarBtn.addEventListener('click', toggleSidebar);
        el.nightPaperBtn.addEventListener('click', toggleNightPaper);
        el.themeToggleBtn.addEventListener('click', toggleTheme);
        el.fullscreenBtn.addEventListener('click', toggleFullscreen);
        el.shortcutsBtn.addEventListener('click', openShortcutsModal);
        el.footerShortcutsBtn.addEventListener('click', openShortcutsModal);

        // Dropdown de exportacao
        el.exportMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isHidden = el.exportDropdown.classList.toggle('hidden');
            el.exportMenuBtn.setAttribute('aria-expanded', String(!isHidden));
        });

        el.exportDropdown.addEventListener('click', (e) => {
            const item = e.target.closest('[data-export]');
            if (!item) return;
            el.exportDropdown.classList.add('hidden');
            el.exportMenuBtn.setAttribute('aria-expanded', 'false');

            const type = item.dataset.export;
            if (type === 'png') exportPagePng();
            else if (type === 'svg') exportPageSvg();
            else if (type === 'print') exportPrintPdf();
            else if (type === 'xml') exportRawXml();
        });

        document.addEventListener('click', () => {
            if (!el.exportDropdown.classList.contains('hidden')) {
                el.exportDropdown.classList.add('hidden');
                el.exportMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });

        // Fechar modal
        el.shortcutsModal.addEventListener('click', (e) => {
            if (e.target.closest('[data-close-modal]')) {
                closeShortcutsModal();
            }
        });

        // Drag & Drop Global
        window.addEventListener('dragenter', (e) => {
            e.preventDefault();
            state.dragCounter++;
            el.globalDropOverlay.classList.remove('hidden');
            el.heroDropzone.classList.add('drag-over');
        });

        window.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        window.addEventListener('dragleave', (e) => {
            e.preventDefault();
            state.dragCounter = Math.max(0, state.dragCounter - 1);
            if (state.dragCounter === 0) {
                el.globalDropOverlay.classList.add('hidden');
                el.heroDropzone.classList.remove('drag-over');
            }
        });

        window.addEventListener('drop', (e) => {
            e.preventDefault();
            state.dragCounter = 0;
            el.globalDropOverlay.classList.add('hidden');
            el.heroDropzone.classList.remove('drag-over');
            const file = e.dataTransfer?.files?.[0];
            if (file) openFileObject(file);
        });

        // Resize responsivo
        let resizeTimer = null;
        window.addEventListener('resize', () => {
            if (!state.doc) return;
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (state.zoomMode === 'fit-width' || state.zoomMode === 'fit-page') {
                    computeAutoScale();
                    rerenderAllPages();
                }
            }, 140);
        });

        // Atalhos de teclado
        document.addEventListener('keydown', (e) => {
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

            if (e.key === 'Escape') {
                closeShortcutsModal();
                el.exportDropdown.classList.add('hidden');
                return;
            }
            if (e.key === '?') {
                e.preventDefault();
                openShortcutsModal();
                return;
            }
            if (e.key.toLowerCase() === 'o' && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                el.fileInput.click();
                return;
            }
            if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey) {
                e.preventDefault();
                toggleFullscreen();
                return;
            }

            if (!state.doc) return;

            if (e.key === '+' || e.key === '=') {
                e.preventDefault();
                setZoom(state.scale + 0.2);
            } else if (e.key === '-') {
                e.preventDefault();
                setZoom(state.scale - 0.2);
            } else if (e.key === '0') {
                e.preventDefault();
                state.zoomMode = 'fit-width';
                computeAutoScale();
                rerenderAllPages();
            } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
                e.preventDefault();
                goToPage(state.currentPage - 1);
            } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
                e.preventDefault();
                goToPage(state.currentPage + 1);
            } else if (e.key.toLowerCase() === 'b') {
                e.preventDefault();
                toggleSidebar();
            } else if (e.key.toLowerCase() === 'n') {
                e.preventDefault();
                toggleNightPaper();
            }
        });
    }

    // ========================================================================
    // Inicializacao + Suporte a Parametros de URL (?demo=... ou ?file=...)
    // ========================================================================
    function init() {
        initTheme();
        bindEvents();

        const params = new URLSearchParams(window.location.search);
        const demoParam = params.get('demo');
        const fileParam = params.get('file');

        if (demoParam && window.XOPP_DEMOS?.[demoParam]) {
            loadDemoById(demoParam);
        } else if (fileParam) {
            loadRemoteUrl(fileParam);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
