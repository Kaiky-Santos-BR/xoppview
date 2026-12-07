// Fallback embutido para os cadernos de demonstracao (permite abrir via file:// sem erros de CORS)
window.XOPP_DEMOS = {
  'caderno-estudos': {
    name: 'caderno-estudos.xopp',
    path: 'assets/samples/caderno-estudos.xopp',
    xml: `<?xml version="1.0" standalone="no"?>
<xournal creator="xournalpp 1.3.8" fileversion="4">
<title>Caderno de Estudos — Cálculo e Arquitetura (Exemplo XoppView)</title>
<page width="595.28" height="841.89">
<background type="solid" color="#fffefaff" style="lined"/>
<layer name="Anotações Principais">
<text font="Sans Bold" size="20" x="90" y="54" color="#1e293bff">Cálculo Integral &amp; Teorema Fundamental</text>
<text font="Sans" size="11" x="90" y="84" color="#64748bff">Aula 04 — Demonstração interativa no XoppView • Alterne as camadas na barra lateral</text>
<stroke tool="highlighter" color="#fde047ff" width="14" capStyle="round">88 73 465 73</stroke>
<stroke tool="pen" color="#3b82f6ff" width="1.8" capStyle="round">88 104 520 104</stroke>

<text font="Sans Bold" size="13" x="90" y="132" color="#1d4ed8ff">1. Definição da Integral Definida (Soma de Riemann)</text>
<text font="Sans" size="11.5" x="90" y="158" color="#1e293bff">Seja f(x) uma função contínua no intervalo fechado [a, b].
A área líquida sob a curva é obtida pelo limite das somas de retângulos:</text>

<stroke tool="pen" color="#6366f1ff" width="1.6" style="dash" capStyle="round">95 204 510 204 510 264 95 264 95 204</stroke>
<text font="Serif Italic" size="16" x="155" y="224" color="#0f172aff">∫[a → b] f(x) dx  =  F(b) − F(a)</text>

<text font="Sans Bold" size="13" x="90" y="294" color="#1d4ed8ff">2. Interpretação Geométrica</text>
<text font="Sans" size="11.5" x="90" y="320" color="#334155ff">A região destacada entre x = a e x = b representa o acúmulo total da taxa de variação.</text>

<stroke tool="pen" color="#3b82f655" width="1.0" fill="65">170.00 540.00 170.00 450.04 178.00 444.28 186.00 438.77 194.00 433.54 202.00 428.60 210.00 423.98 218.00 419.67 226.00 415.71 234.00 412.11 242.00 408.87 250.00 406.00 258.00 403.52 266.00 401.43 274.00 399.73 282.00 398.44 290.00 397.54 298.00 397.05 306.00 396.95 314.00 397.25 322.00 397.95 330.00 399.02 338.00 400.48 346.00 402.30 354.00 404.47 362.00 406.99 370.00 409.83 370.00 540.00 170.00 540.00</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">115 540 485 540</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">476 534 485 540 476 546</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">130 565 130 360</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">124 369 130 360 136 369</stroke>
<stroke tool="pen" color="#2563ebff" width="2.8" capStyle="round">130.00 481.93 138.00 475.21 146.00 468.65 154.00 462.25 162.00 456.04 170.00 450.04 178.00 444.28 186.00 438.77 194.00 433.54 202.00 428.60 210.00 423.98 218.00 419.67 226.00 415.71 234.00 412.11 242.00 408.87 250.00 406.00 258.00 403.52 266.00 401.43 274.00 399.73 282.00 398.44 290.00 397.54 298.00 397.05 306.00 396.95 314.00 397.25 322.00 397.95 330.00 399.02 338.00 400.48 346.00 402.30 354.00 404.47 362.00 406.99 370.00 409.83 378.00 412.99 386.00 416.44 394.00 420.17 402.00 424.16 410.00 428.38 418.00 432.82 426.00 437.45 434.00 442.26 442.00 447.20 450.00 452.27</stroke>
<stroke tool="pen" color="#ef4444ff" width="1.5" style="dash">170 540 170 434</stroke>
<stroke tool="pen" color="#ef4444ff" width="1.5" style="dash">370 540 370 412</stroke>

<text font="Sans Bold" size="12" x="490" y="534" color="#0f172aff">x</text>
<text font="Sans Bold" size="12" x="114" y="352" color="#0f172aff">y</text>
<text font="Sans Bold" size="12" x="165" y="550" color="#dc2626ff">a</text>
<text font="Sans Bold" size="12" x="366" y="550" color="#dc2626ff">b</text>
<text font="Serif Italic" size="13" x="395" y="408" color="#1d4ed8ff">y = f(x)</text>
<text font="Sans Bold" size="11.5" x="235" y="485" color="#1e40afff">Área = ∫ f(x) dx</text>

<text font="Sans Bold" size="13" x="90" y="608" color="#1d4ed8ff">3. Exercício Proposto</text>
<text font="Sans" size="12" x="90" y="634" color="#1e293bff">Calcule o valor exato de:   I = ∫[0 → 2] (3x² + 2x) dx</text>
</layer>
<layer name="Gabarito (Oculte na aba Camadas)">
<stroke tool="highlighter" color="#86efacff" width="16" capStyle="round">92 688 470 688</stroke>
<text font="Sans Bold" size="12" x="95" y="680" color="#166534ff">Resolução Passo a Passo (Camada Independente):</text>
<text font="Monospace" size="11.5" x="95" y="710" color="#14532dff">F(x) = x³ + x²
I = F(2) − F(0) = (8 + 4) − (0 + 0) = 12</text>
<stroke tool="pen" color="#16a34aff" width="2.2" capStyle="round">352 722 412 722 412 746 352 746 352 722</stroke>
</layer>
</page>

<page width="595.28" height="841.89">
<background type="solid" color="#ffffffff" style="graph"/>
<layer name="Gráficos de Funções">
<text font="Sans Bold" size="18" x="56" y="48" color="#0f172aff">Análise de Funções no Plano Cartesiano</text>
<text font="Sans" size="11" x="56" y="76" color="#64748bff">Papel quadriculado 5mm • Traços com variação dinâmica de pressão</text>

<stroke tool="pen" color="#334155ff" width="1.8" capStyle="round">70 400 530 400</stroke>
<stroke tool="pen" color="#334155ff" width="1.8" capStyle="round">520 394 530 400 520 406</stroke>
<stroke tool="pen" color="#334155ff" width="1.8" capStyle="round">298 620 298 180</stroke>
<stroke tool="pen" color="#334155ff" width="1.8" capStyle="round">292 190 298 180 304 190</stroke>

<stroke tool="pen" color="#6366f1ff" width="2.2 2.33 2.19 2.04 1.87 1.70 1.68 1.85 2.02 2.18 2.32 2.44 2.54 2.62 2.67 2.70 2.69 2.66 2.60 2.52 2.41 2.28 2.14 1.98 1.81 1.63 1.74 1.92 2.08 2.23 2.37 2.48 2.58 2.64 2.69 2.70 2.69 2.64 2.58 2.48 2.37 2.23 2.08 1.92 1.74 1.63 1.81 1.98 2.14 2.28 2.41 2.52 2.60 2.66 2.69 2.70 2.67 2.62 2.54 2.44 2.32 2.18 2.02 1.85 1.68 1.70 1.87 2.04 2.19 2.33 2.45" capStyle="round">95.00 346.34 100.80 336.52 106.60 328.33 112.40 321.96 118.20 317.59 124.00 315.33 129.80 315.22 135.60 317.28 141.40 321.46 147.20 327.64 153.00 335.67 158.80 345.35 164.60 356.41 170.40 368.60 176.20 381.58 182.00 395.04 187.80 408.62 193.60 421.98 199.40 434.78 205.20 446.70 211.00 457.41 216.80 466.67 222.60 474.22 228.40 479.87 234.20 483.48 240.00 484.96 245.80 484.27 251.60 481.43 257.40 476.51 263.20 469.63 269.00 460.98 274.80 450.76 280.60 439.25 286.40 426.74 292.20 413.54 298.00 400.00 303.80 386.46 309.60 373.26 315.40 360.75 321.20 349.24 327.00 339.02 332.80 330.37 338.60 323.49 344.40 318.57 350.20 315.73 356.00 315.04 361.80 316.52 367.60 320.13 373.40 325.78 379.20 333.33 385.00 342.59 390.80 353.30 396.60 365.22 402.40 378.02 408.20 391.38 414.00 404.96 419.80 418.42 425.60 431.40 431.40 443.59 437.20 454.65 443.00 464.33 448.80 472.36 454.60 478.54 460.40 482.72 466.20 484.78 472.00 484.67 477.80 482.41 483.60 478.04 489.40 471.67 495.20 463.48 501.00 453.66</stroke>
<stroke tool="pen" color="#ef4444ff" width="2.4" capStyle="round">133.00 281.72 140.50 299.78 148.00 317.00 155.50 333.38 163.00 348.92 170.50 363.62 178.00 377.48 185.50 390.50 193.00 402.68 200.50 414.02 208.00 424.52 215.50 434.18 223.00 443.00 230.50 450.98 238.00 458.12 245.50 464.42 253.00 469.88 260.50 474.50 268.00 478.28 275.50 481.22 283.00 483.32 290.50 484.58 298.00 485.00 305.50 484.58 313.00 483.32 320.50 481.22 328.00 478.28 335.50 474.50 343.00 469.88 350.50 464.42 358.00 458.12 365.50 450.98 373.00 443.00 380.50 434.18 388.00 424.52 395.50 414.02 403.00 402.68 410.50 390.50 418.00 377.48 425.50 363.62 433.00 348.92 440.50 333.38 448.00 317.00 455.50 299.78 463.00 281.72</stroke>

<text font="Sans Bold" size="12" x="534" y="394" color="#334155ff">x</text>
<text font="Sans Bold" size="12" x="308" y="176" color="#334155ff">y</text>

<stroke tool="pen" color="#6366f1ff" width="3.0" capStyle="round">72 676 112 676</stroke>
<text font="Sans Bold" size="12" x="122" y="669" color="#4338caff">f(x) = sen(x)  — traço com pressão variável</text>

<stroke tool="pen" color="#ef4444ff" width="3.0" capStyle="round">72 708 112 708</stroke>
<text font="Sans Bold" size="12" x="122" y="701" color="#b91c1cff">g(x) = −0.25x² + c  — parábola côncava</text>
</layer>
<layer name="Pontos Críticos">
<stroke tool="highlighter" color="#38bdf8ff" width="14" capStyle="round">195 314 222 314</stroke>
<stroke tool="pen" color="#0284c7ff" width="2.0" capStyle="round">208 300 245 256</stroke>
<text font="Sans Bold" size="11" x="250" y="248" color="#0369a1ff">Máximo local (f'(x) = 0)</text>

<stroke tool="highlighter" color="#fb923cff" width="14" capStyle="round">286 485 310 485</stroke>
<stroke tool="pen" color="#ea580cff" width="2.0" capStyle="round">298 495 342 545</stroke>
<text font="Sans Bold" size="11" x="348" y="540" color="#c2410cff">Vértice da parábola</text>
</layer>
</page>

<page width="595.28" height="841.89">
<background type="solid" color="#f8fafcff" style="dotted"/>
<layer name="Diagrama de Fluxo">
<text font="Sans Bold" size="18" x="56" y="48" color="#0f172aff">Fluxo de Processamento 100% Local</text>
<text font="Sans" size="11" x="56" y="74" color="#64748bff">Papel pontilhado • Privacidade total: seus arquivos nunca saem do dispositivo</text>

<stroke tool="pen" color="#6366f1ff" width="2.2" fill="25">70 150 230 150 230 225 70 225 70 150</stroke>
<text font="Sans Bold" size="12" x="96" y="172" color="#312e81ff">1. Arquivo .xopp</text>
<text font="Sans" size="10.5" x="96" y="194" color="#475569ff">Gzip + XML vetorial</text>

<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">235 188 282 188</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">274 182 282 188 274 194</stroke>

<stroke tool="pen" color="#0284c7ff" width="2.2" fill="25">290 150 515 150 515 225 290 225 290 150</stroke>
<text font="Sans Bold" size="12" x="314" y="172" color="#0c4a6eff">2. DecompressionStream</text>
<text font="Sans" size="10.5" x="314" y="194" color="#475569ff">Descompressão nativa no browser</text>

<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">402 230 402 285</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">396 277 402 285 408 277</stroke>

<stroke tool="pen" color="#0d9488ff" width="2.2" fill="25">170 295 515 295 515 375 170 375 170 295</stroke>
<text font="Sans Bold" size="12" x="195" y="318" color="#115e59ff">3. Motor de Renderização HiDPI + Camadas</text>
<text font="Sans" size="10.5" x="195" y="340" color="#475569ff">Canvas 2D nítido • Traços, Marca-texto, Imagens &amp; Textos</text>

<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">342 380 342 435</stroke>
<stroke tool="pen" color="#0f172aff" width="2.0" capStyle="round">336 427 342 435 348 427</stroke>

<stroke tool="pen" color="#d97706ff" width="2.2" fill="25">70 445 215 445 215 515 70 515 70 445</stroke>
<text font="Sans Bold" size="12" x="95" y="472" color="#92400eff">Exportar PNG</text>
<text font="Sans" size="10" x="95" y="492" color="#78350fff">Alta definição 2x</text>

<stroke tool="pen" color="#7c3aedff" width="2.2" fill="25">235 445 380 445 380 515 235 515 235 445</stroke>
<text font="Sans Bold" size="12" x="260" y="472" color="#5b21b6ff">Exportar SVG</text>
<text font="Sans" size="10" x="260" y="492" color="#4c1d95ff">Vetor escalável</text>

<stroke tool="pen" color="#e11d48ff" width="2.2" fill="25">400 445 525 445 525 515 400 515 400 445</stroke>
<text font="Sans Bold" size="12" x="422" y="472" color="#9f1239ff">Imprimir PDF</text>
<text font="Sans" size="10" x="422" y="492" color="#881337ff">Pronto p/ envio</text>

<stroke tool="highlighter" color="#fef08aff" width="15" capStyle="round">70 584 480 584</stroke>
<text font="Sans Bold" size="12.5" x="74" y="576" color="#0f172aff">Dica: Experimente usar Ctrl + Scroll para Zoom e a tecla N para Modo Noturno!</text>
</layer>
</page>
</xournal>`
  },
  'musica-e-geometria': {
    name: 'musica-e-geometria.xopp',
    path: 'assets/samples/musica-e-geometria.xopp',
    xml: `<?xml version="1.0" standalone="no"?>
<xournal creator="xournalpp 1.3.8" fileversion="4">
<title>Geometria Isométrica &amp; Partitura (Exemplo XoppView)</title>
<page width="595.28" height="841.89">
<background type="solid" color="#ffffffff" style="isometricgraph"/>
<layer name="Cubo Isométrico">
<text font="Sans Bold" size="18" x="56" y="48" color="#0f172aff">Projeção Isométrica 3D</text>
<text font="Sans" size="11" x="56" y="74" color="#64748bff">Fundo isométrico nativo com faces preenchidas e arestas tracejadas</text>
<stroke tool="pen" color="#3b82f6ff" width="2.4" fill="45">298 180 418 250 298 320 178 250 298 180</stroke>
<stroke tool="pen" color="#1d4ed8ff" width="2.4" fill="65">178 250 298 320 298 460 178 390 178 250</stroke>
<stroke tool="pen" color="#0284c7ff" width="2.4" fill="30">298 320 418 250 418 390 298 460 298 320</stroke>
<stroke tool="pen" color="#64748bff" width="1.5" style="dash">298 180 298 320</stroke>
<stroke tool="pen" color="#94a3b8ff" width="1.5" style="dash">178 390 298 320 418 390</stroke>
<text font="Sans Bold" size="12" x="258" y="492" color="#1e293bff">Volume = a³</text>
</layer>
</page>
<page width="595.28" height="841.89">
<background type="solid" color="#fffef8ff" style="staves"/>
<layer name="Pauta Musical">
<text font="Sans Bold" size="18" x="56" y="42" color="#0f172aff">Esboço de Pauta Musical (Staves)</text>
<text font="Sans" size="11" x="56" y="68" color="#64748bff">Suporte completo ao estilo staves do Xournal++</text>
<stroke tool="pen" color="#0f172aff" width="2.2" capStyle="round">120 138 120 104</stroke>
<stroke tool="pen" color="#0f172aff" width="7.5" capStyle="round">114 140 118 138</stroke>
<stroke tool="pen" color="#0f172aff" width="2.2" capStyle="round">168 132 168 98</stroke>
<stroke tool="pen" color="#0f172aff" width="7.5" capStyle="round">162 134 166 132</stroke>
<stroke tool="pen" color="#0f172aff" width="2.2" capStyle="round">216 126 216 92</stroke>
<stroke tool="pen" color="#0f172aff" width="7.5" capStyle="round">210 128 214 126</stroke>
<stroke tool="pen" color="#0f172aff" width="3.2" capStyle="round">120 104 216 92</stroke>
<text font="Serif Italic" size="12" x="108" y="166" color="#475569ff">C4        D4        E4</text>
</layer>
</page>
</xournal>`
  }
};