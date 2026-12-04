/*
 * ASTRO — UTILITÁRIOS COMUNS A TODAS AS TELAS
 * ---------------------------------------------------------------------------
 *  • escaparHtml(texto): evita que nomes, títulos ou mensagens quebrem o HTML.
 *  • dataLocalISO(d) / horaLocalHHMM(d): data e hora no fuso do aparelho
 *    (toISOString() devolve UTC: à noite no Brasil ele já mostrava "amanhã").
 *  • limparCacheDoApp(): remove o Service Worker e o cache técnico e recarrega
 *    a página. Dados salvos (localStorage e Firebase) não são tocados.
 * ---------------------------------------------------------------------------
 */
function escaparHtml(texto) {
    return String(texto == null ? '' : texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function dataLocalISO(d) {
    d = d || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function horaLocalHHMM(d) {
    d = d || new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

async function limparCacheDoApp() {
    const confirmou = confirm(
        'Isso vai limpar o cache técnico do app e recarregar a página, para ' +
        'garantir que você veja a versão mais recente.\n\n' +
        'Seus dados salvos (pessoas, perfis, leituras e histórico) NÃO serão ' +
        'apagados — ficam guardados em outro lugar, separado desse cache.\n\nContinuar?'
    );
    if (!confirmou) return;

    try {
        if ('serviceWorker' in navigator) {
            const registros = await navigator.serviceWorker.getRegistrations();
            await Promise.all(registros.map((registro) => registro.unregister()));
        }
        if ('caches' in window) {
            const chaves = await caches.keys();
            await Promise.all(chaves.map((chave) => caches.delete(chave)));
        }
    } catch (err) {
        console.warn('Erro ao limpar cache técnico:', err);
    }

    // Query string nova garante que a recarga não seja servida por cache antigo.
    window.location.href = window.location.pathname + '?atualizado=' + Date.now();
}
