# WAITE — Astro

Mapa natal, Revolução Solar, trânsitos diários e Tarot com leitura simbólica por IA.
Site: https://genesisgns91.github.io/WAITE/

## Estrutura

| Arquivo | Função |
| --- | --- |
| `index.html` | Mapa Natal |
| `revolucao_solar.html` | Revolução Solar |
| `transitos_diarios.html` | Trânsitos do dia sobre o mapa natal |
| `tarot.html` | Tiragens, estudo das cartas e histórico (Firebase) |
| `mapa_comum.js` | Código compartilhado pelo Mapa Natal e pela Revolução Solar (cálculos, roda, listas, voz, pessoas salvas, exportação). Os textos de cada tela ficam no objeto `PAGINA` de cada página |
| `ia.js` | Cliente das Workers de IA: ordem de tentativa, fallback, tempo limite e continuação automática de respostas cortadas |
| `comum.js` | Utilitários de todas as telas (escape de HTML, data local, limpar cache) |
| `abertura.js`, `icones.js`, `pwa.js`, `sw.js`, `manifest.json` | Abertura animada, ícones, instalação como app e cache offline |
| `estilos.css` | Estilos de todas as telas |
| `cards/` | Imagens das 78 cartas |
| `teste_workers_ia.html` | Página de teste das Workers de IA (individual ou todas em sequência) |

## Workers de IA

A lista e a ordem ficam em `WORKERS_IA`, no início de `ia.js` (e repetidas em
`teste_workers_ia.html`). Ao publicar mudanças em arquivos do app, troque
`VERSAO` em `sw.js` para os aparelhos receberem a versão nova.
