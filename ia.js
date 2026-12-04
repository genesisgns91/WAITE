/*
 * ASTRO — CLIENTE DAS WORKERS DE IA (compartilhado por todas as telas)
 * ---------------------------------------------------------------------------
 * As Workers recebem { prompt } e respondem { resposta } (algumas trazem também
 * status/etapa/modelo). Elas são tentadas NA ORDEM de WORKERS_IA; a falha de uma
 * é silenciosa e a próxima é chamada automaticamente.
 *
 * Respostas incompletas: cada Worker tem um limite de tamanho de saída, e textos
 * longos (relatórios, síntese, tiragens de muitas cartas) chegavam cortados no
 * meio de uma frase — e mesmo assim eram aceitos, porque só se verificava se o
 * campo "resposta" existia. Agora:
 *   1. a resposta só é dada como completa quando termina numa frase concluída;
 *   2. se vier cortada, o texto é aparado na última frase inteira e é feito um
 *      pedido de CONTINUAÇÃO (mesmo prompt + texto já escrito), emendado ao
 *      anterior, até MAX_CONTINUACOES vezes;
 *   3. uma resposta muito curta e cortada (Worker com limite muito baixo) é
 *      descartada e a próxima Worker é tentada do zero;
 *   4. cada chamada tem tempo limite, para uma Worker travada não segurar a fila.
 *
 * API:
 *   AstroIA.chamar(prompt, { aoTentar(n, continuando) })  -> Promise<string>
 *   AstroIA.paraHtml(texto)        -> HTML com <p>/<strong> (telas de astrologia)
 *   AstroIA.limparMarkdown(texto)  -> texto corrido sem marcações (Tarot / voz)
 * ---------------------------------------------------------------------------
 */
(function () {
    'use strict';

    // Ordem de tentativa definida pelo dono do app.
    const WORKERS_IA = [
        "https://certificados-groq-proxy.genesisgns.workers.dev/",
        "https://gns91-groq-proxy.genesisgns.workers.dev/",
        "https://forzion-gpt-proxy.genesisgns.workers.dev/",
        "https://mamoot-gpt-proxy.genesisgns.workers.dev/",
        "https://groq-stock2.almatie-stock2.workers.dev/",
        "https://almatie-groq.almatie-stock.workers.dev/",
        "https://gecamaite.genesisgns.workers.dev/",
        "https://astro-gns-proxy.genesisgns.workers.dev/",
        "https://astro2.genesisgns.workers.dev/",
        "https://shiny-sky-21dd.genesisgns.workers.dev/",
        "https://xiicarina-groq.almatie-stock.workers.dev/",
        "https://flow-groq.almatie-stock.workers.dev/"
    ];

    const TEMPO_LIMITE_MS = 90000;        // por chamada
    const MAX_CONTINUACOES = 4;           // pedidos extras para completar um texto cortado
    const MIN_PALAVRAS_APROVEITAVEIS = 80; // abaixo disso, resposta cortada é descartada

    // Acrescentado a todo pedido: reforça que o texto precisa terminar.
    const INSTRUCAO_FECHAMENTO = `

REGRA DE COMPLETUDE: entregue a resposta INTEIRA, do começo ao fim, cumprindo todas as partes pedidas, e termine com uma frase final concluída (com ponto final). Seja denso e evite repetições, para que o texto completo caiba numa única resposta. Nunca termine no meio de uma frase.`;

    // ---------- utilidades de texto ----------
    function limparCercas(texto) {
        return String(texto || '')
            .replace(/```(?:html|markdown|md|text)?/gi, '')
            .trim();
    }

    function textoPuro(texto) {
        return String(texto || '')
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function contarPalavras(texto) {
        const puro = textoPuro(texto);
        return puro ? puro.split(' ').length : 0;
    }

    // Termina em . ! ? … (com aspas/parênteses de fechamento opcionais)?
    function pareceCompleto(texto) {
        return /[.!?…]["'”’»)\]]*$/.test(textoPuro(texto));
    }

    // Corta o texto logo após a última frase concluída. Devolve '' se não houver
    // nenhuma frase inteira. Pontos dentro de tags HTML são ignorados.
    function cortarNaUltimaFrase(texto) {
        const re = /[.!?…]["'”’»)\]]*(?=\s|<|$)/g;
        let fim = -1, m;
        while ((m = re.exec(texto))) {
            const antes = texto.slice(0, m.index);
            if (antes.lastIndexOf('<') > antes.lastIndexOf('>')) continue; // dentro de uma tag
            fim = m.index + m[0].length;
        }
        return fim > 0 ? texto.slice(0, fim) : '';
    }

    // Fecha <p>/<strong>/<em> deixados abertos por um corte.
    function fecharTags(html) {
        let saida = html;
        ['strong', 'em', 'b', 'i', 'p'].forEach((tag) => {
            const abertas = (saida.match(new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi')) || []).length;
            const fechadas = (saida.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
            for (let k = fechadas; k < abertas; k++) saida += `</${tag}>`;
        });
        return saida;
    }

    // Emenda a continuação removendo trechos repetidos na junção.
    function emendar(base, continuacao) {
        let cont = continuacao.trim();
        const fimBase = base.slice(-600);
        for (let tam = Math.min(400, cont.length); tam >= 20; tam--) {
            if (fimBase.endsWith(cont.slice(0, tam))) { cont = cont.slice(tam).trim(); break; }
        }
        if (!cont) return base;
        const separador = /^<p[\s>]/i.test(cont) || /^\n/.test(cont) ? '\n' : ' ';
        return base + separador + cont;
    }

    function montarPromptContinuacao(promptOriginal, textoParcial) {
        return `${promptOriginal}

=== CONTINUAÇÃO OBRIGATÓRIA ===
A resposta a este pedido foi interrompida por limite de tamanho. Abaixo está tudo o que já foi escrito. Continue EXATAMENTE do ponto onde o texto parou, como parte da mesma resposta: não repita nenhuma frase já escrita, não resuma o que já foi dito, não recomece, não escreva introdução nem comentário sobre a continuação. Mantenha o mesmo formato, o mesmo tom e a mesma estrutura, escreva as partes da estrutura que ainda faltam e termine com uma frase final concluída.

TEXTO JÁ ESCRITO:
<<<
${textoParcial}
>>>`;
    }

    // ---------- chamada a uma Worker ----------
    async function consultarWorker(url, prompt) {
        const controle = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const temporizador = controle ? setTimeout(() => controle.abort(), TEMPO_LIMITE_MS) : null;
        try {
            const response = await fetch(url, {
                method: 'POST',
                cache: 'no-store',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt }),
                signal: controle ? controle.signal : undefined
            });
            const corpoTexto = await response.text();
            let data = null;
            try { data = JSON.parse(corpoTexto); } catch (e) { /* corpo não é JSON */ }

            const statusOk = !data || !data.status || String(data.status).toUpperCase() === 'SUCCESS';
            const resposta = data && typeof data.resposta === 'string' ? limparCercas(data.resposta) : '';
            if (response.ok && statusOk && resposta) return resposta;

            const motivo = (data && (data.error || data.mensagem || data.message)) || corpoTexto || 'resposta vazia';
            throw new Error(`HTTP ${response.status} — ${String(motivo).slice(0, 200)}`);
        } catch (err) {
            if (err && err.name === 'AbortError') throw new Error('tempo limite excedido');
            throw err;
        } finally {
            if (temporizador) clearTimeout(temporizador);
        }
    }

    // ---------- chamada com fallback + continuação ----------
    async function chamar(prompt, opcoes) {
        const aoTentar = opcoes && typeof opcoes.aoTentar === 'function' ? opcoes.aoTentar : null;
        let texto = '';
        let melhorDescartado = '';
        let ultimoErro = null;
        let inicio = 0;      // índice da Worker que respondeu por último
        let tentativa = 0;

        for (let rodada = 0; rodada <= MAX_CONTINUACOES; rodada++) {
            const continuando = rodada > 0;
            const promptAtual = continuando
                ? montarPromptContinuacao(prompt, texto)
                : prompt + INSTRUCAO_FECHAMENTO;

            let obtido = null;
            for (let k = 0; k < WORKERS_IA.length; k++) {
                const i = (inicio + k) % WORKERS_IA.length;
                tentativa++;
                if (aoTentar) { try { aoTentar(tentativa, continuando); } catch (e) { /* erro de UI */ } }
                try {
                    const resposta = await consultarWorker(WORKERS_IA[i], promptAtual);
                    const curtaECortada = !continuando && !pareceCompleto(resposta) &&
                        contarPalavras(cortarNaUltimaFrase(resposta)) < MIN_PALAVRAS_APROVEITAVEIS;
                    if (curtaECortada) {
                        if (contarPalavras(resposta) > contarPalavras(melhorDescartado)) melhorDescartado = resposta;
                        ultimoErro = 'resposta cortada';
                        continue;
                    }
                    obtido = resposta;
                    inicio = i;
                    break;
                } catch (err) {
                    ultimoErro = err.message;
                }
            }

            if (obtido === null) break; // nenhuma Worker respondeu nesta rodada
            texto = continuando ? emendar(texto, obtido) : obtido;
            if (pareceCompleto(texto)) return fecharTags(texto);

            const aparado = cortarNaUltimaFrase(texto);
            if (aparado) texto = aparado;
        }

        // Melhor esforço: devolve o que houver, aparado na última frase inteira.
        const sobra = texto || melhorDescartado;
        if (sobra) return fecharTags(cortarNaUltimaFrase(sobra) || sobra);
        throw new Error(`Nenhum dos serviços de IA respondeu no momento. (${ultimoErro || 'sem detalhes'})`);
    }

    // ---------- formatação ----------
    function escapar(texto) {
        return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // Garante HTML com parágrafos, mesmo quando a IA responde em texto puro ou
    // com marcações markdown.
    function paraHtml(texto) {
        const limpo = limparCercas(texto);
        if (/<(p|div|br)[\s>/]/i.test(limpo)) return limpo;
        return limpo
            .split(/\n\s*\n/)
            .map((par) => par.trim())
            .filter(Boolean)
            .map((par) => {
                const html = escapar(par.replace(/^#{1,6}\s+/gm, ''))
                    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                    .replace(/\n/g, '<br>');
                return `<p>${html}</p>`;
            })
            .join('\n');
    }

    // Remove marcações de formatação (títulos, listas, negrito, tabelas) sem
    // destruir hífens de palavras compostas ("bem-estar") nem travessões.
    function limparMarkdown(texto) {
        return limparCercas(texto)
            .replace(/<[^>]*>/g, '')
            .replace(/^\s{0,3}#{1,6}\s+/gm, '')
            .replace(/^\s*>\s?/gm, '')
            .replace(/^\s*(?:[-*+•]|\d+[.)])\s+/gm, '')
            .replace(/\*\*|__|`/g, '')
            .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s.,;:!?)]|$)/gm, '$1$2')
            .replace(/\|/g, ' ')
            .replace(/[ \t]+\n/g, '\n')
            .replace(/\n{3,}/g, '\n\n')
            .replace(/[ \t]{2,}/g, ' ')
            .trim();
    }

    window.AstroIA = {
        WORKERS: WORKERS_IA.slice(),
        chamar,
        paraHtml,
        limparMarkdown,
        // expostos para testes
        _pareceCompleto: pareceCompleto,
        _cortarNaUltimaFrase: cortarNaUltimaFrase,
        _emendar: emendar
    };
})();
