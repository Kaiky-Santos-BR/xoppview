/**
 * XoppView — Motor de Parsing, Renderizacao HiDPI e Exportacao Vetorial para Xournal++ (.xopp / .xoj)
 * 100% client-side, sem dependencias externas obrigatorias.
 */
(function (global) {
    'use strict';

    const XOPP_COLORS = {
        black: '#000000',
        blue: '#3333cc',
        red: '#ff0000',
        green: '#008000',
        gray: '#808080',
        grey: '#808080',
        lightblue: '#00c0ff',
        lightgreen: '#00ff00',
        magenta: '#ff00ff',
        orange: '#ff8000',
        yellow: '#ffff00',
        white: '#ffffff'
    };

    const PAPER_PRESETS = [
        { name: 'A4', w: 595.28, h: 841.89 },
        { name: 'A4 Paisagem', w: 841.89, h: 595.28 },
        { name: 'Carta (Letter)', w: 612, h: 792 },
        { name: 'Carta Paisagem', w: 792, h: 612 },
        { name: 'A5', w: 419.53, h: 595.28 },
        { name: 'A3', w: 841.89, h: 1190.55 },
        { name: '16:9 Apresentação', w: 960, h: 540 }
    ];

    function parseColor(colorAttr, fallback = '#000000') {
        if (!colorAttr) return parseColor(fallback);
        const raw = colorAttr.trim();
        const lower = raw.toLowerCase();

        if (XOPP_COLORS[lower]) {
            return parseColor(XOPP_COLORS[lower]);
        }

        if (raw.startsWith('#')) {
            if (raw.length === 9) {
                const r = parseInt(raw.slice(1, 3), 16);
                const g = parseInt(raw.slice(3, 5), 16);
                const b = parseInt(raw.slice(5, 7), 16);
                const a = parseInt(raw.slice(7, 9), 16) / 255;
                return { r, g, b, a, css: `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`, hex: `#${raw.slice(1, 7)}` };
            }
            if (raw.length === 7) {
                const r = parseInt(raw.slice(1, 3), 16);
                const g = parseInt(raw.slice(3, 5), 16);
                const b = parseInt(raw.slice(5, 7), 16);
                return { r, g, b, a: 1, css: `rgb(${r}, ${g}, ${b})`, hex: raw };
            }
            if (raw.length === 4) {
                const r = parseInt(raw[1] + raw[1], 16);
                const g = parseInt(raw[2] + raw[2], 16);
                const b = parseInt(raw[3] + raw[3], 16);
                return { r, g, b, a: 1, css: `rgb(${r}, ${g}, ${b})`, hex: `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}` };
            }
        }

        return { r: 0, g: 0, b: 0, a: 1, css: raw, hex: '#000000' };
    }

    function parsePangoFont(fontAttr, sizePt) {
        const raw = (fontAttr || 'Sans').trim();
        const tokens = raw.split(/\s+/);
        let weight = '400';
        let style = 'normal';
        const familyTokens = [];

        tokens.forEach((tok) => {
            const lower = tok.toLowerCase();
            if (lower === 'bold') weight = '700';
            else if (lower === 'semibold' || lower === 'demibold') weight = '600';
            else if (lower === 'medium') weight = '500';
            else if (lower === 'light') weight = '300';
            else if (lower === 'italic' || lower === 'oblique') style = 'italic';
            else if (!/^\d+(\.\d+)?$/.test(tok)) {
                familyTokens.push(tok);
            }
        });

        let family = familyTokens.join(' ').trim();
        const fl = family.toLowerCase();
        if (!family || fl === 'sans' || fl === 'sans-serif') {
            family = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif';
        } else if (fl === 'serif') {
            family = 'Georgia, "Times New Roman", serif';
        } else if (fl === 'monospace' || fl === 'mono') {
            family = '"JetBrains Mono", ui-monospace, Consolas, monospace';
        } else {
            family = `"${family}", "Plus Jakarta Sans", sans-serif`;
        }

        const size = Number.isFinite(sizePt) && sizePt > 0 ? sizePt : 12;
        return {
            css: `${style} ${weight} ${size}px ${family}`,
            style,
            weight,
            family,
            size
        };
    }

    function parseConfig(configStr) {
        const map = {};
        if (!configStr) return map;
        configStr.split(',').forEach((pair) => {
            const [k, v] = pair.split('=').map((s) => s && s.trim());
            if (k && v !== undefined) map[k] = v;
        });
        return map;
    }

    function detectPaperFormat(width, height) {
        for (const preset of PAPER_PRESETS) {
            if (Math.abs(preset.w - width) < 6 && Math.abs(preset.h - height) < 6) {
                return preset.name;
            }
        }
        const mmW = Math.round((width / 72) * 25.4);
        const mmH = Math.round((height / 72) * 25.4);
        return `Personalizado (${mmW} × ${mmH} mm)`;
    }

    function getBackgroundStyleLabel(bg) {
        if (!bg) return 'Liso';
        if (bg.type === 'pdf') return 'PDF Externo';
        if (bg.type === 'pixmap') return 'Imagem de Fundo';
        const labels = {
            plain: 'Liso',
            lined: 'Pautado com Margem',
            ruled: 'Pautado',
            graph: 'Quadriculado (5mm)',
            dotted: 'Pontilhado',
            isometricdotted: 'Pontilhado Isométrico',
            isometricgraph: 'Grade Isométrica',
            staves: 'Pauta Musical'
        };
        return labels[bg.style] || bg.style || 'Liso';
    }

    function isGzipBuffer(arrayBuffer) {
        const view = new Uint8Array(arrayBuffer);
        return view.length >= 2 && view[0] === 0x1f && view[1] === 0x8b;
    }

    async function decompressArrayBuffer(arrayBuffer) {
        if (isGzipBuffer(arrayBuffer)) {
            if (typeof DecompressionStream === 'undefined') {
                throw new Error('Seu navegador não suporta DecompressionStream (gzip). Atualize para uma versão recente.');
            }
            try {
                const ds = new DecompressionStream('gzip');
                const decompressedStream = new Response(arrayBuffer).body.pipeThrough(ds);
                return await new Response(decompressedStream).text();
            } catch (err) {
                throw new Error('Não foi possível descomprimir o arquivo Gzip (.xopp). O arquivo pode estar corrompido.');
            }
        }
        return new TextDecoder('utf-8').decode(arrayBuffer);
    }

    function loadImageElement(dataUrl) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = dataUrl;
        });
    }

    function detectImageMime(base64) {
        const clean = base64.trim();
        if (clean.startsWith('/9j/')) return 'image/jpeg';
        if (clean.startsWith('iVBOR')) return 'image/png';
        if (clean.startsWith('R0lGOD')) return 'image/gif';
        if (clean.startsWith('UklGR')) return 'image/webp';
        if (clean.startsWith('PHN2Z') || clean.startsWith('PD94b')) return 'image/svg+xml';
        return 'image/png';
    }

    async function parseDocument(xmlText, fileMeta = {}) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
        const parseErr = xmlDoc.querySelector('parsererror');
        if (parseErr) {
            throw new Error('O conteúdo do arquivo não é um XML Xournal++ válido.');
        }

        const root = xmlDoc.querySelector('xournal');
        if (!root) {
            throw new Error('Tag raiz <xournal> não encontrada. Verifique se o arquivo é um caderno .xopp ou .xoj válido.');
        }

        const pageNodes = Array.from(xmlDoc.querySelectorAll('page'));
        if (pageNodes.length === 0) {
            throw new Error('Este arquivo Xournal++ não contém páginas.');
        }

        const previewNode = xmlDoc.querySelector('preview');
        const previewRaw = previewNode ? previewNode.textContent.trim() : '';
        const previewDataUrl = previewRaw ? `data:${detectImageMime(previewRaw)};base64,${previewRaw}` : null;

        const titleNode = xmlDoc.querySelector('title');
        const docTitle = titleNode ? titleNode.textContent.trim() : '';

        let totalStrokes = 0;
        let totalTexts = 0;
        let totalImages = 0;
        let totalLayers = 0;
        let hasPdfBackground = false;

        const pages = [];

        for (let pageIdx = 0; pageIdx < pageNodes.length; pageIdx++) {
            const pageNode = pageNodes[pageIdx];
            const width = parseFloat(pageNode.getAttribute('width')) || 595.28;
            const height = parseFloat(pageNode.getAttribute('height')) || 841.89;

            const bgNode = pageNode.querySelector('background');
            const bgType = (bgNode?.getAttribute('type') || 'solid').toLowerCase();
            const bgStyle = (bgNode?.getAttribute('style') || 'plain').toLowerCase();
            const bgColor = parseColor(bgNode?.getAttribute('color') || '#ffffff', '#ffffff');
            const bgConfig = parseConfig(bgNode?.getAttribute('config'));
            const bgFilename = bgNode?.getAttribute('filename') || '';
            const bgPageno = parseInt(bgNode?.getAttribute('pageno') || '1', 10);

            if (bgType === 'pdf') hasPdfBackground = true;

            let pixmapImg = null;
            let pixmapDataUrl = null;
            if (bgType === 'pixmap' && bgNode && bgNode.textContent.trim()) {
                const rawB64 = bgNode.textContent.trim();
                pixmapDataUrl = `data:${detectImageMime(rawB64)};base64,${rawB64}`;
                pixmapImg = await loadImageElement(pixmapDataUrl);
            }

            const background = {
                type: bgType,
                style: bgStyle,
                color: bgColor,
                config: bgConfig,
                filename: bgFilename,
                pageno: bgPageno,
                pixmapImg,
                pixmapDataUrl
            };

            const layerNodes = Array.from(pageNode.querySelectorAll('layer'));
            const layers = [];

            for (let layerIdx = 0; layerIdx < layerNodes.length; layerIdx++) {
                const layerNode = layerNodes[layerIdx];
                const layerName = layerNode.getAttribute('name') || `Camada ${layerIdx + 1}`;
                const elements = [];

                // Preserva a ordem real de empilhamento (z-order) dos filhos da camada
                for (const child of Array.from(layerNode.children)) {
                    const tag = child.tagName.toLowerCase();

                    if (tag === 'stroke') {
                        const tool = (child.getAttribute('tool') || 'pen').toLowerCase();
                        const color = parseColor(child.getAttribute('color'), '#000000');
                        const widths = (child.getAttribute('width') || '1.4')
                            .trim()
                            .split(/\s+/)
                            .map(Number)
                            .filter((n) => Number.isFinite(n) && n > 0);
                        const coords = child.textContent
                            .trim()
                            .split(/\s+/)
                            .map(Number)
                            .filter((n) => Number.isFinite(n));

                        if (coords.length < 4) continue;

                        const style = (child.getAttribute('style') || 'solid').toLowerCase();
                        const capStyle = (child.getAttribute('capStyle') || 'round').toLowerCase();
                        const fillAttr = child.getAttribute('fill');
                        const fillAlpha = fillAttr !== null ? Math.max(0, Math.min(255, parseInt(fillAttr, 10))) / 255 : null;

                        elements.push({
                            kind: 'stroke',
                            tool,
                            color,
                            widths: widths.length ? widths : [1.4],
                            coords,
                            style,
                            capStyle,
                            fillAlpha
                        });
                        totalStrokes++;
                    } else if (tag === 'text') {
                        const x = parseFloat(child.getAttribute('x')) || 0;
                        const y = parseFloat(child.getAttribute('y')) || 0;
                        const size = parseFloat(child.getAttribute('size')) || 12;
                        const font = parsePangoFont(child.getAttribute('font'), size);
                        const color = parseColor(child.getAttribute('color'), '#000000');
                        const content = child.textContent || '';

                        elements.push({
                            kind: 'text',
                            x,
                            y,
                            size,
                            font,
                            color,
                            content
                        });
                        totalTexts++;
                    } else if (tag === 'image' || tag === 'teximage') {
                        const left = parseFloat(child.getAttribute('left')) || 0;
                        const top = parseFloat(child.getAttribute('top')) || 0;
                        const right = parseFloat(child.getAttribute('right')) || left + 100;
                        const bottom = parseFloat(child.getAttribute('bottom')) || top + 100;
                        const rawB64 = child.textContent.trim();
                        const texText = child.getAttribute('text') || '';
                        let imgEl = null;
                        let dataUrl = null;

                        if (rawB64 && !rawB64.startsWith('JVBERi0')) {
                            // Nao tentar carregar PDF base64 diretamente em <img>
                            dataUrl = `data:${detectImageMime(rawB64)};base64,${rawB64}`;
                            imgEl = await loadImageElement(dataUrl);
                        }

                        elements.push({
                            kind: tag,
                            left,
                            top,
                            right,
                            bottom,
                            width: Math.max(1, right - left),
                            height: Math.max(1, bottom - top),
                            texText,
                            dataUrl,
                            imgEl
                        });
                        totalImages++;
                    }
                }

                layers.push({
                    index: layerIdx,
                    name: layerName,
                    visible: true,
                    elements
                });
                totalLayers++;
            }

            pages.push({
                index: pageIdx,
                width,
                height,
                formatLabel: detectPaperFormat(width, height),
                background,
                layers
            });
        }

        return {
            fileName: fileMeta.fileName || 'documento.xopp',
            fileSize: fileMeta.fileSize || xmlText.length,
            creator: root.getAttribute('creator') || 'Xournal++',
            fileVersion: root.getAttribute('fileversion') || '4',
            title: docTitle,
            previewDataUrl,
            hasPdfBackground,
            rawXml: xmlText,
            stats: {
                pageCount: pages.length,
                totalStrokes,
                totalTexts,
                totalImages,
                totalLayers
            },
            pages
        };
    }

    function applyDashPattern(ctx, style, lineWidth) {
        const w = Math.max(1, lineWidth);
        if (style === 'dash') {
            ctx.setLineDash([w * 4.5, w * 3]);
        } else if (style === 'dashdot') {
            ctx.setLineDash([w * 4.5, w * 2.5, w * 1.1, w * 2.5]);
        } else if (style === 'dot') {
            ctx.setLineDash([w * 0.4, w * 3]);
        } else {
            ctx.setLineDash([]);
        }
    }

    function drawBackground(ctx, bg, width, height) {
        const bgCss = bg?.color?.css || '#ffffff';
        ctx.fillStyle = bgCss;
        ctx.fillRect(0, 0, width, height);

        if (!bg) return;

        if (bg.type === 'pixmap' && bg.pixmapImg) {
            ctx.drawImage(bg.pixmapImg, 0, 0, width, height);
            return;
        }

        if (bg.type === 'pdf') {
            ctx.save();
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(0, 0, width, height);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(18, 18, width - 36, height - 36);
            ctx.setLineDash([]);
            ctx.fillStyle = '#64748b';
            ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
            ctx.textBaseline = 'top';
            const label = `Fundo PDF referenciado externamente${bg.filename ? `: ${bg.filename}` : ''} (pág. ${bg.pageno || 1}) — anotações exibidas acima`;
            ctx.fillText(label, 28, 26);
            ctx.restore();
            return;
        }

        const style = bg.style || 'plain';
        const lineColor = bg.config?.f1 ? parseColor(bg.config.f1, '#c8d6e8').css : '#d0daea';
        const marginColor = bg.config?.m1 ? parseColor(bg.config.m1, '#f0a0a0').css : '#f3a4a4';
        const rulingSpacing = parseFloat(bg.config?.r1) || 24;

        ctx.save();
        ctx.strokeStyle = lineColor;
        ctx.fillStyle = lineColor;
        ctx.lineWidth = 0.75;

        if (style === 'lined' || style === 'ruled') {
            const topOffset = 80;
            for (let y = topOffset; y < height - 12; y += rulingSpacing) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
                ctx.stroke();
            }
            if (style === 'lined') {
                ctx.strokeStyle = marginColor;
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(72, 0);
                ctx.lineTo(72, height);
                ctx.stroke();
            }
        } else if (style === 'graph') {
            const step = parseFloat(bg.config?.r1) || 14.173; // ~5mm a 72dpi
            ctx.beginPath();
            for (let x = step; x < width; x += step) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
            }
            for (let y = step; y < height; y += step) {
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
            }
            ctx.stroke();
        } else if (style === 'dotted') {
            const step = parseFloat(bg.config?.r1) || 14.173;
            ctx.fillStyle = '#b4c2d4';
            for (let x = step; x < width; x += step) {
                for (let y = step; y < height; y += step) {
                    ctx.beginPath();
                    ctx.arc(x, y, 0.85, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        } else if (style === 'isometricdotted' || style === 'isometricgraph') {
            const step = parseFloat(bg.config?.r1) || 18;
            const dx = step * Math.cos(Math.PI / 6);
            const dy = step * Math.sin(Math.PI / 6);

            if (style === 'isometricdotted') {
                ctx.fillStyle = '#b4c2d4';
                let col = 0;
                for (let x = dx; x < width; x += dx, col++) {
                    const yOffset = (col % 2) * dy;
                    for (let y = step + yOffset; y < height; y += step) {
                        ctx.beginPath();
                        ctx.arc(x, y, 0.9, 0, Math.PI * 2);
                        ctx.fill();
                    }
                }
            } else {
                ctx.strokeStyle = '#d4deec';
                ctx.lineWidth = 0.6;
                ctx.beginPath();
                // Linhas verticais
                for (let x = dx; x < width; x += dx) {
                    ctx.moveTo(x, 0);
                    ctx.lineTo(x, height);
                }
                // Diagonais +30 e -30 graus
                const slope = Math.tan(Math.PI / 6);
                for (let y0 = -width * slope; y0 < height + width * slope; y0 += step) {
                    ctx.moveTo(0, y0);
                    ctx.lineTo(width, y0 + width * slope);
                    ctx.moveTo(0, y0);
                    ctx.lineTo(width, y0 - width * slope);
                }
                ctx.stroke();
            }
        } else if (style === 'staves') {
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 0.85;
            const marginX = 48;
            const staffGap = 72;
            const lineGap = 7;
            for (let topY = 104; topY + lineGap * 4 < height - 48; topY += staffGap) {
                for (let l = 0; l < 5; l++) {
                    const y = topY + l * lineGap;
                    ctx.beginPath();
                    ctx.moveTo(marginX, y);
                    ctx.lineTo(width - marginX, y);
                    ctx.stroke();
                }
            }
        }

        ctx.restore();
    }

    function drawStroke(ctx, el, pageBgColorCss) {
        const { tool, color, widths, coords, style, capStyle, fillAlpha } = el;
        const pointCount = coords.length / 2;
        if (pointCount < 2) return;

        ctx.save();
        ctx.lineCap = capStyle === 'butt' || capStyle === 'square' ? capStyle : 'round';
        ctx.lineJoin = 'round';

        const strokeCss = tool === 'eraser' ? pageBgColorCss : color.css;
        ctx.strokeStyle = strokeCss;

        if (tool === 'highlighter') {
            ctx.globalAlpha = 0.36;
            ctx.globalCompositeOperation = 'multiply';
        }

        // Preenchimento de poligono/forma fechada (quando fill esta definido)
        if (fillAlpha !== null && fillAlpha > 0 && tool !== 'eraser') {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(coords[0], coords[1]);
            for (let i = 2; i < coords.length; i += 2) {
                ctx.lineTo(coords[i], coords[i + 1]);
            }
            ctx.closePath();
            const alpha = tool === 'highlighter' ? fillAlpha * 0.36 : fillAlpha * color.a;
            ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha.toFixed(3)})`;
            ctx.fill();
            ctx.restore();
        }

        const isVariableWidth = widths.length > 1;
        const baseWidth = widths[0] || 1.4;

        if (!isVariableWidth) {
            ctx.lineWidth = baseWidth;
            applyDashPattern(ctx, style, baseWidth);
            ctx.beginPath();
            ctx.moveTo(coords[0], coords[1]);
            for (let i = 2; i < coords.length; i += 2) {
                ctx.lineTo(coords[i], coords[i + 1]);
            }
            ctx.stroke();
        } else {
            // Traço sensivel a pressao (mesa digitalizadora)
            // Em Xournal++, widths[0] e a espessura base e widths[1..n] sao espessuras por segmento
            const offset = widths.length === pointCount ? 1 : 0;
            for (let seg = 0; seg < pointCount - 1; seg++) {
                const x1 = coords[seg * 2];
                const y1 = coords[seg * 2 + 1];
                const x2 = coords[(seg + 1) * 2];
                const y2 = coords[(seg + 1) * 2 + 1];
                const w = widths[seg + offset] || widths[seg] || baseWidth;

                ctx.beginPath();
                ctx.lineWidth = w;
                applyDashPattern(ctx, style, w);
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    function drawText(ctx, el) {
        ctx.save();
        ctx.fillStyle = el.color.css;
        ctx.font = el.font.css;
        ctx.textBaseline = 'top';
        const lines = el.content.split('\n');
        const lineHeight = el.size * 1.28;
        lines.forEach((line, idx) => {
            ctx.fillText(line, el.x, el.y + idx * lineHeight);
        });
        ctx.restore();
    }

    function drawImageElement(ctx, el) {
        ctx.save();
        if (el.imgEl) {
            ctx.drawImage(el.imgEl, el.left, el.top, el.width, el.height);
        } else if (el.kind === 'teximage' && el.texText) {
            // Fallback elegante para formulas LaTeX quando o preview embarcado e PDF
            ctx.fillStyle = 'rgba(99, 102, 241, 0.08)';
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.45)';
            ctx.lineWidth = 1;
            ctx.fillRect(el.left, el.top, el.width, el.height);
            ctx.strokeRect(el.left, el.top, el.width, el.height);
            ctx.fillStyle = '#1e293b';
            ctx.font = 'italic 12px "JetBrains Mono", monospace';
            ctx.textBaseline = 'middle';
            ctx.fillText(el.texText, el.left + 8, el.top + el.height / 2, Math.max(20, el.width - 16));
        }
        ctx.restore();
    }

    function renderPageToCanvas(page, canvas, options = {}) {
        const scale = options.scale || 1.5;
        const dpr = options.useDpr === false ? 1 : Math.min(window.devicePixelRatio || 1, 2);
        const pixelScale = scale * dpr;

        canvas.width = Math.max(1, Math.round(page.width * pixelScale));
        canvas.height = Math.max(1, Math.round(page.height * pixelScale));
        canvas.style.width = `${Math.round(page.width * scale)}px`;
        canvas.style.height = `${Math.round(page.height * scale)}px`;

        const ctx = canvas.getContext('2d');
        ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);

        drawBackground(ctx, page.background, page.width, page.height);

        const bgCss = page.background?.color?.css || '#ffffff';
        const layers = page.layers || [];

        layers.forEach((layer) => {
            if (layer.visible === false) return;
            layer.elements.forEach((el) => {
                if (el.kind === 'stroke') {
                    drawStroke(ctx, el, bgCss);
                } else if (el.kind === 'text') {
                    drawText(ctx, el);
                } else if (el.kind === 'image' || el.kind === 'teximage') {
                    drawImageElement(ctx, el);
                }
            });
        });
    }

    function escapeXml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }

    function exportPageToSvg(page) {
        const { width, height, background, layers } = page;
        const parts = [];
        parts.push(`<?xml version="1.0" encoding="UTF-8"?>`);
        parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">`);

        const bgCss = background?.color?.hex || '#ffffff';
        parts.push(`<rect width="${width}" height="${height}" fill="${escapeXml(bgCss)}"/>`);

        if (background?.type === 'pixmap' && background.pixmapDataUrl) {
            parts.push(`<image href="${background.pixmapDataUrl}" x="0" y="0" width="${width}" height="${height}" preserveAspectRatio="none"/>`);
        } else {
            const style = background?.style || 'plain';
            if (style === 'lined' || style === 'ruled') {
                const spacing = parseFloat(background?.config?.r1) || 24;
                const lineParts = [];
                for (let y = 80; y < height - 12; y += spacing) {
                    lineParts.push(`M0 ${y.toFixed(1)} H${width.toFixed(1)}`);
                }
                parts.push(`<path d="${lineParts.join(' ')}" stroke="#d0daea" stroke-width="0.75" fill="none"/>`);
                if (style === 'lined') {
                    parts.push(`<line x1="72" y1="0" x2="72" y2="${height}" stroke="#f3a4a4" stroke-width="0.9"/>`);
                }
            } else if (style === 'graph') {
                const step = parseFloat(background?.config?.r1) || 14.173;
                const d = [];
                for (let x = step; x < width; x += step) d.push(`M${x.toFixed(2)} 0 V${height}`);
                for (let y = step; y < height; y += step) d.push(`M0 ${y.toFixed(2)} H${width}`);
                parts.push(`<path d="${d.join(' ')}" stroke="#d0daea" stroke-width="0.75" fill="none"/>`);
            } else if (style === 'dotted') {
                const step = parseFloat(background?.config?.r1) || 14.173;
                parts.push(`<defs><pattern id="dotPattern" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step}" cy="${step}" r="0.85" fill="#b4c2d4"/></pattern></defs>`);
                parts.push(`<rect width="${width}" height="${height}" fill="url(#dotPattern)"/>`);
            } else if (style === 'staves') {
                const d = [];
                for (let topY = 104; topY + 28 < height - 48; topY += 72) {
                    for (let l = 0; l < 5; l++) {
                        d.push(`M48 ${topY + l * 7} H${width - 48}`);
                    }
                }
                parts.push(`<path d="${d.join(' ')}" stroke="#94a3b8" stroke-width="0.85" fill="none"/>`);
            }
        }

        layers.forEach((layer) => {
            if (layer.visible === false) return;
            parts.push(`<g data-layer="${escapeXml(layer.name)}">`);

            layer.elements.forEach((el) => {
                if (el.kind === 'stroke') {
                    const strokeColor = el.tool === 'eraser' ? bgCss : el.color.css;
                    const opacityAttr = el.tool === 'highlighter' ? ' opacity="0.36" style="mix-blend-mode:multiply"' : '';
                    const cap = el.capStyle === 'butt' || el.capStyle === 'square' ? el.capStyle : 'round';
                    const baseW = el.widths[0] || 1.4;
                    let dashAttr = '';
                    if (el.style === 'dash') dashAttr = ` stroke-dasharray="${(baseW * 4.5).toFixed(1)},${(baseW * 3).toFixed(1)}"`;
                    else if (el.style === 'dashdot') dashAttr = ` stroke-dasharray="${(baseW * 4.5).toFixed(1)},${(baseW * 2.5).toFixed(1)},${(baseW * 1.1).toFixed(1)},${(baseW * 2.5).toFixed(1)}"`;
                    else if (el.style === 'dot') dashAttr = ` stroke-dasharray="${(baseW * 0.4).toFixed(1)},${(baseW * 3).toFixed(1)}"`;

                    let d = `M${el.coords[0].toFixed(2)} ${el.coords[1].toFixed(2)}`;
                    for (let i = 2; i < el.coords.length; i += 2) {
                        d += ` L${el.coords[i].toFixed(2)} ${el.coords[i + 1].toFixed(2)}`;
                    }

                    if (el.fillAlpha !== null && el.fillAlpha > 0 && el.tool !== 'eraser') {
                        const a = el.tool === 'highlighter' ? el.fillAlpha * 0.36 : el.fillAlpha * el.color.a;
                        parts.push(`<path d="${d} Z" fill="rgba(${el.color.r},${el.color.g},${el.color.b},${a.toFixed(3)})" stroke="none"/>`);
                    }

                    if (el.widths.length <= 1) {
                        parts.push(`<path d="${d}" fill="none" stroke="${escapeXml(strokeColor)}" stroke-width="${baseW.toFixed(2)}" stroke-linecap="${cap}" stroke-linejoin="round"${dashAttr}${opacityAttr}/>`);
                    } else {
                        const pointCount = el.coords.length / 2;
                        const offset = el.widths.length === pointCount ? 1 : 0;
                        parts.push(`<g stroke="${escapeXml(strokeColor)}" stroke-linecap="${cap}" stroke-linejoin="round"${dashAttr}${opacityAttr}>`);
                        for (let s = 0; s < pointCount - 1; s++) {
                            const w = el.widths[s + offset] || el.widths[s] || baseW;
                            parts.push(`<line x1="${el.coords[s * 2].toFixed(2)}" y1="${el.coords[s * 2 + 1].toFixed(2)}" x2="${el.coords[(s + 1) * 2].toFixed(2)}" y2="${el.coords[(s + 1) * 2 + 1].toFixed(2)}" stroke-width="${w.toFixed(2)}"/>`);
                        }
                        parts.push(`</g>`);
                    }
                } else if (el.kind === 'text') {
                    const lines = el.content.split('\n');
                    const lh = el.size * 1.28;
                    lines.forEach((line, idx) => {
                        const ty = el.y + idx * lh + el.size * 0.88;
                        parts.push(`<text x="${el.x.toFixed(2)}" y="${ty.toFixed(2)}" fill="${escapeXml(el.color.css)}" font-family="${escapeXml(el.font.family)}" font-size="${el.size}" font-weight="${el.font.weight}" font-style="${el.font.style}">${escapeXml(line)}</text>`);
                    });
                } else if ((el.kind === 'image' || el.kind === 'teximage') && el.dataUrl) {
                    parts.push(`<image href="${el.dataUrl}" x="${el.left}" y="${el.top}" width="${el.width}" height="${el.height}" preserveAspectRatio="none"/>`);
                }
            });

            parts.push(`</g>`);
        });

        parts.push(`</svg>`);
        return parts.join('\n');
    }

    global.XoppEngine = {
        parseColor,
        parsePangoFont,
        detectPaperFormat,
        getBackgroundStyleLabel,
        decompressArrayBuffer,
        parseDocument,
        renderPageToCanvas,
        exportPageToSvg
    };
})(window);
