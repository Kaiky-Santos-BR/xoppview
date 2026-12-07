# XoppView — Visualizador Profissional Xournal++ (`.xopp` / `.xoj`)

![Prévia do XoppView](assets/images/og-preview.jpg)

Aplicação web estática, rápida e **100% client-side** para visualizar, inspecionar camadas e exportar cadernos do **Xournal++** (`.xopp` e `.xoj`) diretamente no navegador — pronta para hospedar gratuitamente no **GitHub Pages**.

## Recursos

- **100% Privado (Zero-Upload):** Descompressão Gzip nativa via `DecompressionStream` e renderização inteiramente no navegador do usuário.
- **Renderização HiDPI Fiel:** Suporte a variação de pressão de mesa digitalizadora, marca-texto com mesclagem real, formas preenchidas, estilos de linha (`solid`, `dash`, `dashdot`, `dot`), textos com fontes Pango, imagens embarcadas e fórmulas LaTeX.
- **Todos os Papéis do Xournal++:** Liso, Pautado com Margem (`lined`), Pautado (`ruled`), Quadriculado 5mm (`graph`), Pontilhado (`dotted`), Grade e Pontilhado Isométrico, Pauta Musical (`staves`) e Imagens de Fundo (`pixmap`).
- **Controle de Camadas ao Vivo:** Oculte ou revele camadas individuais em qualquer página (ideal para esconder gabaritos de estudo).
- **Modos de Leitura:** Rolagem Contínua, Página Única, Duas Páginas (livro), Modo Papel Noturno (`N`) e Temas Claro/Escuro.
- **Exportação Profissional:**
  - **PNG 2x** (alta resolução)
  - **SVG Vetorial** (escalável e editável)
  - **Imprimir / Salvar PDF** (layout limpo via `@media print`)
  - **XML Descomprimido**
- **Abertura por URL:** Suporta `?demo=caderno-estudos` ou `?file=caminho/arquivo.xopp` para compartilhar links diretos de cadernos hospedados no seu repositório.

## Estrutura do Projeto

```text
├── index.html                        # Página principal (entrada do GitHub Pages)
├── 404.html                          # Página de erro amigável
├── manifest.json                     # Manifesto web / PWA
├── .nojekyll                         # Desativa processamento Jekyll no GitHub Pages
├── .github/workflows/deploy.yml      # Deploy automático via GitHub Actions
├── css/
│   └── styles.css                    # Design system responsivo (Dark/Light + Print)
├── js/
│   ├── xopp-parser.js                # Parser XML/Gzip, renderizador Canvas HiDPI e exportador SVG
│   ├── demo-data.js                  # Fallback offline dos cadernos de demonstração
│   └── app.js                        # Controlador interativo da interface
└── assets/
    ├── logo.svg                      # Logotipo vetorial
    ├── favicon.svg                   # Ícone da aba do navegador
    ├── images/
    │   └── og-preview.jpg            # Arte de destaque e OpenGraph (redes sociais)
    └── samples/
        ├── caderno-estudos.xopp      # Caderno exemplo (3 páginas, múltiplas camadas)
        └── musica-e-geometria.xopp   # Exemplo isométrico e partitura musical
```

## Atalhos de Teclado

| Tecla | Ação |
| --- | --- |
| `O` | Abrir arquivo `.xopp` / `.xoj` |
| `+` / `-` | Aumentar / diminuir zoom |
| `Ctrl + Scroll` | Zoom suave |
| `0` | Ajustar à largura da tela |
| `←` / `→` | Página anterior / próxima |
| `B` | Mostrar / ocultar barra lateral |
| `N` | Alternar modo papel noturno |
| `F` | Alternar tela cheia |
| `?` | Abrir janela de atalhos |
