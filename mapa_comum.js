/*
 * ASTRO — CÓDIGO COMUM DO MAPA NATAL E DA REVOLUÇÃO SOLAR
 * ---------------------------------------------------------------------------
 * Tabelas, cálculos astronômicos, renderização, leitura em voz, pessoas salvas
 * e exportação usados igualmente por index.html e revolucao_solar.html.
 * O que muda de uma tela para a outra (textos, rótulos, contexto das leituras)
 * fica no objeto PAGINA, declarado no script de cada tela.
 * Depende de: astronomy-engine (CDN), comum.js e ia.js.
 * ---------------------------------------------------------------------------
 */

const SIGNOS_DADOS = [
    { nome: "Áries", simbolo: "♈︎", elemento: "Fogo", ritmo: "Cardinal", polaridade: "Yang" },
    { nome: "Touro", simbolo: "♉︎", elemento: "Terra", ritmo: "Fixo", polaridade: "Yin" },
    { nome: "Gêmeos", simbolo: "♊︎", elemento: "Ar", ritmo: "Mutável", polaridade: "Yang" },
    { nome: "Câncer", simbolo: "♋︎", elemento: "Água", ritmo: "Cardinal", polaridade: "Yin" },
    { nome: "Leão", simbolo: "♌︎", elemento: "Fogo", ritmo: "Fixo", polaridade: "Yang" },
    { nome: "Virgem", simbolo: "♍︎", elemento: "Terra", ritmo: "Mutável", polaridade: "Yin" },
    { nome: "Libra", simbolo: "♎︎", elemento: "Ar", ritmo: "Cardinal", polaridade: "Yang" },
    { nome: "Escorpião", simbolo: "♏︎", elemento: "Água", ritmo: "Fixo", polaridade: "Yin" },
    { nome: "Sagitário", simbolo: "♐︎", elemento: "Fogo", ritmo: "Mutável", polaridade: "Yang" },
    { nome: "Capricórnio", simbolo: "♑︎", elemento: "Terra", ritmo: "Cardinal", polaridade: "Yin" },
    { nome: "Aquário", simbolo: "♒︎", elemento: "Ar", ritmo: "Fixo", polaridade: "Yang" },
    { nome: "Peixes", simbolo: "♓︎", elemento: "Água", ritmo: "Mutável", polaridade: "Yin" }
];

const SIMBOLOS_ASTROS = {
    "Sol": "☉", "Lua": "☽", "Mercúrio": "☿", "Vênus": "♀", "Marte": "♂",
    "Júpiter": "♃", "Saturno": "♄", "Urano": "♅", "Netuno": "♆", "Plutão": "♇",
    "Ascendente (AC)": "AC", "Meio do Céu (MC)": "MC", 
    "Descendente (DC)": "DC", "Fundo do Céu (IC)": "IC",
    "Vertex": "Vx", "Anti-vertex": "Avx",
    "Quíron": "⚷", "Lilith": "⚸", "Roda da Fortuna": "⊗",
    "Nodo Norte": "☊", "Nodo Sul": "☋",
    "Ceres": "⚳", "Pallas": "⚴", "Juno": "⚵", "Vesta": "⚶",
    "Pholus": "⯛",
    "Éris": "⯰", "Sedna": "⯲", "Haumea": "🝻", "Makemake": "🝼",
    "Aldebaran": "✶", "Regulus": "✶", "Antares": "✶"
};

const DEFINICAO_ASPECTOS = [
    { nome: "Conjunção", angulo: 0, orbe: 8, classe: "conj", simbolo: "☌", iconClass: "icon-conj" },
    { nome: "Sextil", angulo: 60, orbe: 6, classe: "sext", simbolo: "✶", iconClass: "icon-sext" },
    { nome: "Quadratura", angulo: 90, orbe: 7, classe: "quad", simbolo: "□", iconClass: "icon-quad" },
    { nome: "Trígono", angulo: 120, orbe: 8, classe: "trig", simbolo: "△", iconClass: "icon-trig" },
    { nome: "Oposição", angulo: 180, orbe: 8, classe: "opp", simbolo: "☍", iconClass: "icon-opp" }
];

// Combinações temáticas: agrupam astros específicos por área da vida, para
// uma leitura de IA focada apenas naquele recorte (posições + aspectos entre
// eles), em vez de uma análise ponto a ponto ou do mapa inteiro.
const TEMAS_COMBINACOES = [
    { titulo: "Amor e Relacionamentos", astros: ["Vênus", "Lua", "Marte", "Sol"], descricao: "Amor, afeto, linguagem da sedução, dinâmica de atração e necessidades emocionais em relacionamentos." },
    { titulo: "Mente e Aprendizado", astros: ["Mercúrio", "Lua", "Saturno"], descricao: "Raciocínio, capacidade de aprendizado, foco, retenção de memória e estilo de comunicação." },
    { titulo: "Vitalidade e Autoafirmação", astros: ["Sol", "Ascendente (AC)", "Marte"], descricao: "Vitalidade, força de ação, expressão do ego, presença física e autoafirmação." },
    { titulo: "Carreira e Vocação", astros: ["Saturno", "Meio do Céu (MC)", "Sol", "Mercúrio"], descricao: "Ambição profissional, vocação, construção de carreira, reputação pública e métodos de trabalho." },
    { titulo: "Psique Profunda", astros: ["Lua", "Plutão", "Netuno"], descricao: "Psique profunda, padrões inconscientes, mecanismos de defesa, traumas, intuição e imaginação." },
    { titulo: "Propósito de Vida", astros: ["Nodo Norte", "Nodo Sul", "Saturno", "Quíron"], descricao: "Propósito de vida, bagagem de passado, lições evolutivas, feridas estruturantes e amadurecimento." },
    { titulo: "Personalidade Básica", astros: ["Sol", "Lua"], descricao: "Equilíbrio básico da personalidade, integração entre a vontade consciente e o mundo emocional interior." },
    { titulo: "Atração e Polaridade", astros: ["Vênus", "Marte"], descricao: "Dinâmica de atração sexual, polaridade entre desejo (conquista) e receptividade (relação)." },
    { titulo: "Filosofia de Vida", astros: ["Júpiter", "Saturno"], descricao: "Filosofia de vida, capacidade de expansão equilibrada com limites, ética e estrutura de crescimento no mundo." },
    { titulo: "Expressão Artística", astros: ["Mercúrio", "Vênus"], descricao: "Expressão artística, diplomacia na fala, estética verbal e inteligência social." },
    { titulo: "Impulso e Resiliência", astros: ["Marte", "Plutão"], descricao: "Impulso de sobrevivência, capacidade de regeneração, resiliência física e força de vontade sob extrema pressão." },
    { titulo: "Sensibilidade e Acolhimento", astros: ["Lua", "Vênus"], descricao: "Sensibilidade, busca por conforto, autocuidado e forma de acolher pessoas e ambientes." }
];

let ULTIMO_ASTROS = [];
let ULTIMO_CASAS = [];
let ULTIMO_ASPECTOS = [];
let ULTIMO_BALANCO = { elementos: {}, ritmos: {}, polaridades: {} };

function degToRad(deg) { return deg * Math.PI / 180; }

function radToDeg(rad) { return rad * 180 / Math.PI; }

function normalizar(graus) { return (graus % 360 + 360) % 360; }

// Retrogradação: compara a longitude do corpo no instante do mapa com a
// longitude dele 1 dia depois. Se o grau "andar pra trás" (considerando a
// volta do 360°/0°), o corpo está retrógrado nesse momento — aparente da
// Terra, exatamente como softwares profissionais calculam.
function ehRetrogrado(grauAtual, grauDepois) {
    let diff = grauDepois - grauAtual;
    diff = ((diff + 180) % 360 + 360) % 360 - 180;
    return diff < 0;
}

function formatarDMS(grausDecimal) {
    const gAbs = grausDecimal % 30;
    const g = Math.floor(gAbs);
    const m = Math.floor((gAbs - g) * 60);
    return `${g}°${m.toString().padStart(2, '0')}'`;
}

// ==========================================
// ELEMENTOS ORBITAIS REAIS (cada corpo com sua própria época de referência)
// ==========================================
// a = semieixo maior (UA), e = excentricidade, i = inclinação (graus),
// om = longitude do nodo ascendente (graus), w = argumento do periélio (graus),
// M0 = anomalia média na época (graus), epoch = data juliana da época de
// referência (fonte: JPL Small-Body Database, elementos osculadores recentes).
// ⚠️ Níveis de confiança diferentes (ver também NIVEL_PRECISAO mais abaixo,
// usado para colorir os ícones na roda):
// - Ceres, Pallas, Juno, Vesta: cinturão principal, órbitas estáveis e pouco
//   perturbadas por planetas gigantes — confiança "média" (amarelo).
// - Quíron, Pholus: centauros que cruzam as órbitas de Saturno/Urano/Netuno,
//   mais sensíveis a perturbações não modeladas neste cálculo de 2 corpos —
//   confiança "baixa" (vermelho), mesmo com elementos reais e época recente.
// - Éris, Sedna, Haumea, Makemake: TNOs de período muito longo (283 a ~11.400
//   anos) — confiança "baixa" (vermelho) pela mesma razão.
// - Todos os 10 corpos abaixo usam elementos orbitais REAIS (JPL Small-Body
//   Database, via Wikipedia), cada um com sua própria época de referência
//   recente (2020-2025) — não mais uma única estimativa arbitrária para o ano
//   2000. Cálculo por órbita de 2 corpos (sem perturbações planetárias).
const ELEMENTOS_KEPLER = {
    "Quíron":   { epoch: 2459396.5, a: 13.70,   e: 0.3772,  i: 6.9299,  om: 209.27,  w: 339.71,  M0: 180.70  },
    "Ceres":    { epoch: 2460200.5, a: 2.767,   e: 0.0789,  i: 10.59,   om: 80.25,   w: 73.42,   M0: 60.08   },
    "Pallas":   { epoch: 2460200.5, a: 2.77,    e: 0.2302,  i: 34.93,   om: 172.9,   w: 310.9,   M0: 40.6    },
    "Juno":     { epoch: 2460200.5, a: 2.67,    e: 0.2562,  i: 12.991,  om: 169.84,  w: 247.74,  M0: 37.02   },
    "Vesta":    { epoch: 2460200.5, a: 2.36,    e: 0.0894,  i: 7.1422,  om: 103.71,  w: 151.66,  M0: 169.4   },
    "Pholus":   { epoch: 2459396.5, a: 20.348,  e: 0.5698,  i: 24.617,  om: 119.44,  w: 354.77,  M0: 117.26  },
    "Éris":     { epoch: 2461000.5, a: 67.69,   e: 0.44,    i: 44.18,   om: 36.02,   w: 151.66,  M0: 205.11  },
    "Sedna":    { epoch: 2458900.5, a: 506.0,   e: 0.8496,  i: 11.9307, om: 144.248, w: 311.352, M0: 358.117 },
    "Haumea":   { epoch: 2459200.5, a: 43.116,  e: 0.19642, i: 28.2137, om: 122.167, w: 239.041, M0: 218.205 },
    "Makemake": { epoch: 2461000.5, a: 45.499,  e: 0.1604,  i: 29.002,  om: 79.441,  w: 296.065, M0: 170.497 }
};

// Classificação de confiança de cada ponto, usada para colorir os ícones na
// roda (azul = alta, amarelo = média, vermelho = mais baixa).
const NIVEL_PRECISAO = {
    "Sol": "alta", "Lua": "alta", "Mercúrio": "alta", "Vênus": "alta", "Marte": "alta",
    "Júpiter": "alta", "Saturno": "alta", "Urano": "alta", "Netuno": "alta", "Plutão": "alta",
    "Ascendente (AC)": "alta", "Descendente (DC)": "alta",
    "Meio do Céu (MC)": "alta", "Fundo do Céu (IC)": "alta",
    "Vertex": "alta", "Anti-vertex": "alta",
    "Nodo Norte": "alta", "Nodo Sul": "alta", "Lilith": "alta", "Roda da Fortuna": "alta",
    "Aldebaran": "alta", "Regulus": "alta", "Antares": "alta",
    "Ceres": "media", "Pallas": "media", "Juno": "media", "Vesta": "media",
    "Quíron": "baixa", "Pholus": "baixa",
    "Éris": "baixa", "Sedna": "baixa", "Haumea": "baixa", "Makemake": "baixa"
};

const CORES_PRECISAO = { alta: "#58a6ff", media: "#e3b341", baixa: "#f85149" };

function dataParaJD(dataUTC) {
    return (dataUTC.getTime() / 86400000) + 2440587.5;
}

// Resolve a equação de Kepler M = E - e*sin(E) por Newton-Raphson
function resolverKepler(Mrad, e) {
    let E = Mrad;
    for (let k = 0; k < 60; k++) {
        const dE = (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
        E -= dE;
        if (Math.abs(dE) < 1e-9) break;
    }
    return E;
}

// Longitude eclíptica GEOCÊNTRICA de um corpo a partir de elementos
// keplerianos heliocêntricos (eclíptica J2000) + posição heliocêntrica real da
// Terra (astronomy-engine). O vetor do corpo é levado ao equador J2000 (EQJ),
// o mesmo referencial devolvido por Astronomy.HelioVector, e só então convertido
// para a eclíptica DA DATA por Astronomy.Ecliptic — exatamente como é feito com
// os planetas. Antes, um vetor na eclíptica J2000 era subtraído de outro na
// eclíptica da data (referenciais diferentes, erro de até ~0,3° por precessão).
const OBLIQUIDADE_J2000 = degToRad(23.4392911);
function calcularLongitudeKepleriana(el, dataUTC) {
    const periodoDias = Math.pow(el.a, 1.5) * 365.25;
    const n = 360 / periodoDias;
    const dt = dataParaJD(dataUTC) - el.epoch;
    const M = normalizar(el.M0 + n * dt);
    const E = resolverKepler(degToRad(M), el.e);

    const xOrb = el.a * (Math.cos(E) - el.e);
    const yOrb = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);

    const wRad = degToRad(el.w), iRad = degToRad(el.i), omRad = degToRad(el.om);
    const cosO = Math.cos(omRad), sinO = Math.sin(omRad);
    const cosW = Math.cos(wRad), sinW = Math.sin(wRad);
    const cosI = Math.cos(iRad), sinI = Math.sin(iRad);

    // posição heliocêntrica na eclíptica J2000
    const xEcl = (cosO * cosW - sinO * sinW * cosI) * xOrb + (-cosO * sinW - sinO * cosW * cosI) * yOrb;
    const yEcl = (sinO * cosW + cosO * sinW * cosI) * xOrb + (-sinO * sinW + cosO * cosW * cosI) * yOrb;
    const zEcl = (sinW * sinI) * xOrb + (cosW * sinI) * yOrb;

    // eclíptica J2000 -> equador J2000
    const cosE = Math.cos(OBLIQUIDADE_J2000), sinE = Math.sin(OBLIQUIDADE_J2000);
    const xEq = xEcl;
    const yEq = yEcl * cosE - zEcl * sinE;
    const zEq = yEcl * sinE + zEcl * cosE;

    const terra = Astronomy.HelioVector(Astronomy.Body.Earth, dataUTC);
    const geo = new Astronomy.Vector(xEq - terra.x, yEq - terra.y, zEq - terra.z, terra.t);
    return normalizar(Astronomy.Ecliptic(geo).elon);
}

// Vertex: "Ascendente" calculado com a co-latitude e com o ARMC girado 180°
// (mesmo método do Swiss Ephemeris). O Anti-vertex é o ponto oposto.
// Antes o cálculo usava o ARMC sem o giro de 180°, o que deslocava o Vertex
// dezenas de graus.
function calcularVertex(lstGraus, latGraus, obliqRad) {
    const coLat = latGraus >= 0 ? 90 - latGraus : -90 - latGraus;
    const armc = degToRad(lstGraus + 180);
    return normalizar(radToDeg(Math.atan2(
        Math.cos(armc),
        -Math.sin(armc) * Math.cos(obliqRad) - Math.tan(degToRad(coLat)) * Math.sin(obliqRad)
    )));
}

async function buscarCoordenadas() {
    const cidadeStr = document.getElementById('cidadeInput').value.trim();
    const statusDiv = document.getElementById('geoStatus');
    if (!cidadeStr) return;

    statusDiv.style.display = 'block';
    statusDiv.style.color = '#8b949e';
    statusDiv.textContent = 'Buscando coordenadas...';

    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cidadeStr)}&limit=1`);
        const data = await response.json();

        if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat).toFixed(4);
            const lon = parseFloat(data[0].lon).toFixed(4);
            
            document.getElementById('lat').value = lat;
            document.getElementById('lon').value = lon;
            
            statusDiv.style.color = 'var(--terra)';
            statusDiv.textContent = `✓ Local encontrado: Lat ${lat}, Lon ${lon}`;
        } else {
            statusDiv.style.color = 'var(--fogo)';
            statusDiv.textContent = 'Local não encontrado. Insira a Lat/Lon manualmente.';
        }
    } catch (err) {
        console.error(err);
        statusDiv.style.color = 'var(--fogo)';
        statusDiv.textContent = 'Erro ao buscar cidade. Insira a Lat/Lon manualmente.';
    }
}

function calcularAspectos(astros) {
    const aspectos = [];
    for (let i = 0; i < astros.length; i++) {
        for (let j = i + 1; j < astros.length; j++) {
            const a1 = astros[i], a2 = astros[j];
            let diff = Math.abs(a1.grau - a2.grau);
            if (diff > 180) diff = 360 - diff;
 
            DEFINICAO_ASPECTOS.forEach(asp => {
                const orbeAtual = Math.abs(diff - asp.angulo);
                if (orbeAtual <= asp.orbe) {
                    aspectos.push({
                        astro1: a1.nome, astro2: a2.nome, aspecto: asp.nome,
                        classe: asp.classe, simbolo: asp.simbolo, iconClass: asp.iconClass, orbe: orbeAtual.toFixed(1)
                    });
                }
            });
        }
    }
    return aspectos;
}

function renderizarBalanço(astros) {
    const elementos = { Fogo: 0, Terra: 0, Ar: 0, Água: 0 };
    const ritmos = { Cardinal: 0, Fixo: 0, Mutável: 0 };
    const polaridades = { Yang: 0, Yin: 0 };
 
    const planetasPrincipais = astros.filter(a => ["Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno", "Urano", "Netuno", "Plutão"].includes(a.nome));
    
    planetasPrincipais.forEach(a => {
        const sIdx = Math.floor(a.grau / 30) % 12;
        const signo = SIGNOS_DADOS[sIdx];
        elementos[signo.elemento]++;
        ritmos[signo.ritmo]++;
        polaridades[signo.polaridade]++;
    });
 
    const total = planetasPrincipais.length;
    ULTIMO_BALANCO = { elementos, ritmos, polaridades };
    const coresElementos = { Fogo: "var(--fogo)", Terra: "var(--terra)", Ar: "var(--ar)", Água: "var(--agua)" };
 
    document.getElementById('elementosBars').innerHTML = Object.keys(elementos).map(k => {
        const pct = Math.round((elementos[k] / total) * 100);
        return `
            <div class="progress-item">
                <div class="progress-info"><span>${k} (${elementos[k]})</span><span>${pct}%</span></div>
                <div class="bar-bg"><div class="bar-fill" style="width:${pct}%; background:${coresElementos[k]}"></div></div>
            </div>
        `;
    }).join('');
 
    document.getElementById('ritmosBars').innerHTML = Object.keys(ritmos).map(k => {
        const pct = Math.round((ritmos[k] / total) * 100);
        return `
            <div class="progress-item">
                <div class="progress-info"><span>${k} (${ritmos[k]})</span><span>${pct}%</span></div>
                <div class="bar-bg"><div class="bar-fill" style="width:${pct}%; background:var(--destaque)"></div></div>
            </div>
        `;
    }).join('');
 
    document.getElementById('polaridadesBars').innerHTML = Object.keys(polaridades).map(k => {
        const pct = Math.round((polaridades[k] / total) * 100);
        const label = PAGINA.rotulosPolaridade[k] || k;
        return `
            <div class="progress-item">
                <div class="progress-info"><span>${label}</span><span>${pct}%</span></div>
                <div class="bar-bg"><div class="bar-fill" style="width:${pct}%; background:var(--sol)"></div></div>
            </div>
        `;
    }).join('');
}

function renderizarAstrosExpansivel(astros) {
    const container = document.getElementById('astrosExpandList');
    const ordensSalvas = obterOrdensSalvas();
    container.innerHTML = astros.map(a => {
        const sIdx = Math.floor(a.grau / 30) % 12;
        const signo = SIGNOS_DADOS[sIdx];
        const simAstro = SIMBOLOS_ASTROS[a.nome] || '';
        const explicacaoAstro = DEFINICAO_ASTROS[a.nome] || "";
        const nivel = NIVEL_PRECISAO[a.nome] || "alta";
        const corNivel = CORES_PRECISAO[nivel];
        const rotuloNivel = nivel === 'alta' ? 'Confiabilidade alta' : (nivel === 'media' ? 'Confiabilidade média' : 'Confiabilidade mais baixa');
        const jaFeito = ordensSalvas.has(2000 + ORDEM_ASTROS_BASE.indexOf(a.nome));
        const marcaR = a.retrogrado ? '<span class="marca-retrogrado" title="Retrógrado">℞</span>' : '';

        return `
            <div class="expand-card">
                <div class="expand-header" onclick="this.parentElement.classList.toggle('open')">
                    <div class="expand-title">
                        <span title="${rotuloNivel}" style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${corNivel}; flex-shrink:0;"></span>
                        <span style="color:var(--sol); font-size:1.1rem;">${simAstro}</span>
                        <span>${a.nome}${marcaR} em ${signo.nome} ${signo.simbolo}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        ${indicadorFeitoHtml(jaFeito)}
                        <span class="expand-badge">Casa ${a.casa}</span>
                        <span class="arrow-icon">▼</span>
                    </div>
                </div>
                <div class="expand-content">
                    <p style="margin-bottom: 8px;"><strong>${PAGINA.astro.rotuloSimbolismo}:</strong> ${explicacaoAstro}</p>
                    <p style="margin-bottom: 8px;">${PAGINA.astro.significado(a, signo)}</p>
                    <p style="margin-bottom: 6px;"><strong>Posição Exata:</strong> ${formatarDMS(a.grau)}${a.retrogrado ? ' ℞' : ''}</p>
                    <p style="margin-bottom: 6px;"><strong>${rotuloNivel}</strong></p>
                    
                    <button class="btn-ia btn-ia-inline" onclick="event.stopPropagation(); dispararAnaliseIA('${a.nome}', '${signo.nome}', ${a.casa}, ${a.retrogrado ? 'true' : 'false'})">
                        ${PAGINA.astro.botaoIA}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderizarCasasExpansivel(casas, astros) {
    const container = document.getElementById('casasExpandList');
    const ordensSalvas = obterOrdensSalvas();
    container.innerHTML = casas.map((grauCasa, index) => {
        const numCasa = index + 1;
        const sIdx = Math.floor(grauCasa / 30) % 12;
        const signoCuspide = SIGNOS_DADOS[sIdx];
        
        const astrosNaCasa = astros.filter(a => a.casa === numCasa);
        const nomesAstros = astrosNaCasa.length > 0 
            ? astrosNaCasa.map(a => `${SIMBOLOS_ASTROS[a.nome] || ''} ${a.nome}${a.retrogrado ? ' ℞' : ''}`).join(', ')
            : 'Nenhum planeta presente (Casa Vazia)';

        const ocupantesNomes = astrosNaCasa.map(a => `${a.nome}${a.retrogrado ? ' (retrógrado)' : ''}`).join(', ') || 'nenhum astro relevante';
        const jaFeito = ordensSalvas.has(3000 + numCasa);

        return `
            <div class="expand-card">
                <div class="expand-header" onclick="this.parentElement.classList.toggle('open')">
                    <div class="expand-title">
                        <span style="color:var(--destaque); font-weight:bold;">Casa ${numCasa}</span>
                        <span>em ${signoCuspide.nome} ${signoCuspide.simbolo}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        ${indicadorFeitoHtml(jaFeito)}
                        <span class="expand-badge">${astrosNaCasa.length} astro(s)</span>
                        <span class="arrow-icon">▼</span>
                    </div>
                </div>
                <div class="expand-content">
                    <p style="margin-bottom: 8px;"><strong>${PAGINA.casa.rotuloTema}:</strong> ${DEFINICAO_CASAS[numCasa]}</p>
                    <p style="margin-bottom: 8px;"><strong>${PAGINA.casa.rotuloCuspide}:</strong> ${signoCuspide.nome} (${formatarDMS(grauCasa)})</p>
                    <p style="margin-bottom: 6px;"><strong>${PAGINA.casa.rotuloOcupantes}:</strong> ${nomesAstros}</p>
                    
                    <button class="btn-ia btn-ia-inline" onclick="event.stopPropagation(); dispararAnaliseCasaIA(${numCasa}, '${signoCuspide.nome}', '${ocupantesNomes}')">
                        ${PAGINA.casa.botaoIA}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderizarAspectosExpansivel(aspectos) {
    const container = document.getElementById('aspectosExpandList');
    const ordensSalvas = obterOrdensSalvas();
    container.innerHTML = aspectos.map((asp, indice) => {
        const sim1 = SIMBOLOS_ASTROS[asp.astro1] || '';
        const sim2 = SIMBOLOS_ASTROS[asp.astro2] || '';
        const jaFeito = ordensSalvas.has(5000 + indice);

        return `
            <div class="expand-card">
                <div class="expand-header" onclick="this.parentElement.classList.toggle('open')">
                    <div class="expand-title">
                        <span>${sim1} ${asp.astro1} ${asp.simbolo} ${asp.astro2} ${sim2}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        ${indicadorFeitoHtml(jaFeito)}
                        <span class="badge-aspecto ${asp.classe}">${asp.aspecto}</span>
                        <span class="arrow-icon">▼</span>
                    </div>
                </div>
                <div class="expand-content">
                    <p style="margin-bottom: 8px;">${PAGINA.aspecto.dinamica(asp)}</p>
                    <p style="margin-bottom: 6px;"><strong>Orbe de Precisão:</strong> ${asp.orbe}°</p>
                    
                    <button class="btn-ia btn-ia-inline" onclick="event.stopPropagation(); dispararAnaliseAspectoIA('${asp.astro1}', '${asp.aspecto}', '${asp.astro2}')">
                        ${PAGINA.aspecto.botaoIA}
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function renderizarTemas(astros) {
    const container = document.getElementById('temasExpandList');
    if (!container) return;
    const ordensSalvas = obterOrdensSalvas();

    container.innerHTML = TEMAS_COMBINACOES.map((tema, indice) => {
        const astrosEncontrados = tema.astros
            .map(nome => astros.find(a => a.nome === nome))
            .filter(Boolean);

        const resumoPosicoes = astrosEncontrados.map(a => {
            const sIdx = Math.floor(a.grau / 30) % 12;
            const signo = SIGNOS_DADOS[sIdx];
            const sim = SIMBOLOS_ASTROS[a.nome] || '';
            return `${sim} ${a.nome}${a.retrogrado ? ' ℞' : ''} em ${signo.nome} (Casa ${a.casa})`;
        }).join(' · ');

        const jaFeito = ordensSalvas.has(6000 + indice);

        return `
            <div class="expand-card">
                <div class="expand-header" onclick="this.parentElement.classList.toggle('open')">
                    <div class="expand-title">
                        <span>${tema.titulo}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        ${indicadorFeitoHtml(jaFeito)}
                        <span class="expand-badge">${tema.astros.length} astros</span>
                        <span class="arrow-icon">▼</span>
                    </div>
                </div>
                <div class="expand-content">
                    <p style="margin-bottom: 8px;"><strong>Sobre este tema:</strong> ${tema.descricao}</p>
                    <p style="margin-bottom: 8px; font-size:0.8rem;">${resumoPosicoes || PAGINA.temaSemPosicoes}</p>

                    <button class="btn-ia btn-ia-inline" onclick="event.stopPropagation(); dispararAnaliseTemaIA(${indice})">
                        ✦ Analisar este Tema com IA
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function gerarMatrizHtml(astros, aspectos) {
    let html = "";
    const total = astros.length;
 
    for (let i = 0; i < total; i++) {
        html += "<tr>";
        for (let j = 0; j < total; j++) {
            if (i === j) {
                html += `<th class="header-astro" title="${astros[i].nome}">${SIMBOLOS_ASTROS[astros[i].nome]}</th>`;
            } else if (i > j) {
                const asp = aspectos.find(a => (a.astro1 === astros[i].nome && a.astro2 === astros[j].nome) || (a.astro2 === astros[i].nome && a.astro1 === astros[j].nome));
                if (asp) {
                    html += `<td class="cell-aspect ${asp.iconClass}" title="${asp.aspecto}">${asp.simbolo}</td>`;
                } else {
                    html += `<td class="cell-aspect"></td>`;
                }
            } else {
                html += `<td class="empty-cell"></td>`;
            }
        }
        html += "</tr>";
    }
 
    document.getElementById('matrixAspectos').innerHTML = html;
}

function desenharRodaSVG(astros, casas, asc) {
    const svg = document.getElementById('chartSvg');
    svg.innerHTML = '';
    const cx = 300, cy = 300, rOuter = 285, rInner = 230, rCasas = 160, rCore = 80;
 
    const grauParaAngulo = (g) => (180 + (g - asc)) % 360;
    const polarToCart = (r, a) => {
        const rad = (a - 180) * Math.PI / 180;
        return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
    };
 
    for (let i = 0; i < 12; i++) {
        const aIn = grauParaAngulo(i * 30), aFim = grauParaAngulo((i + 1) * 30);
        const p1 = polarToCart(rOuter, aIn), p2 = polarToCart(rOuter, aFim);
        const p3 = polarToCart(rInner, aFim), p4 = polarToCart(rInner, aIn);
 
        const d = `M ${p1.x} ${p1.y} A ${rOuter} ${rOuter} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${rInner} ${rInner} 0 0 0 ${p4.x} ${p4.y} Z`;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d);
        path.setAttribute('fill', i % 2 === 0 ? '#161b22' : '#0d1117');
        path.setAttribute('stroke', '#30363d');
        svg.appendChild(path);
 
        const pTxt = polarToCart((rOuter + rInner) / 2, grauParaAngulo(i * 30 + 15));
        const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txt.setAttribute('x', pTxt.x); txt.setAttribute('y', pTxt.y);
        txt.setAttribute('class', 'signo-symbol');
        txt.textContent = SIGNOS_DADOS[i].simbolo;
        svg.appendChild(txt);
    }
 
    casas.forEach((c, i) => {
        const p1 = polarToCart(rInner, grauParaAngulo(c)), p2 = polarToCart(rCore, grauParaAngulo(c));
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', p1.x); line.setAttribute('y1', p1.y);
        line.setAttribute('x2', p2.x); line.setAttribute('y2', p2.y);
        line.setAttribute('stroke', (i % 3 === 0) ? '#58a6ff' : '#30363d');
        svg.appendChild(line);
    });
 
    const coreCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    coreCircle.setAttribute('cx', cx); coreCircle.setAttribute('cy', cy); coreCircle.setAttribute('r', rCore);
    coreCircle.setAttribute('fill', '#0b0e14'); coreCircle.setAttribute('stroke', '#30363d');
    svg.appendChild(coreCircle);
 
    astros.forEach(a => {
        const p = polarToCart(rCasas, grauParaAngulo(a.grau));
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'planet-node');
        g.setAttribute('transform', `translate(${p.x}, ${p.y})`);

        const nivel = NIVEL_PRECISAO[a.nome] || "alta";
        const corNivel = CORES_PRECISAO[nivel];
 
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('r', 14);
        c.setAttribute('stroke', corNivel);
        c.setAttribute('stroke-width', 2);
 
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('y', 1); 
        t.setAttribute('fill', a.nome === "Sol" ? 'var(--sol)' : 'var(--destaque)');
        t.setAttribute('font-size', '15px');
        t.textContent = SIMBOLOS_ASTROS[a.nome] || a.nome[0];
 
        g.appendChild(c); 
        g.appendChild(t);

        if (a.retrogrado) {
            const rTxt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            rTxt.setAttribute('x', 10);
            rTxt.setAttribute('y', -8);
            rTxt.setAttribute('font-size', '8px');
            rTxt.setAttribute('font-weight', 'bold');
            rTxt.setAttribute('fill', '#f0883e');
            rTxt.textContent = 'R';
            g.appendChild(rTxt);
        }
        
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
        title.textContent = `${a.nome}: ${formatarDMS(a.grau)} — confiabilidade ${nivel === 'alta' ? 'alta' : (nivel === 'media' ? 'média' : 'mais baixa')}${a.retrogrado ? ' — Retrógrado' : ''}`;
        g.appendChild(title);
 
        svg.appendChild(g);
    });
}

// ==========================================
// INTEGRAÇÃO COM A IA
// ==========================================
 
// Ordem canônica dos astros, igual à ordem em que aparecem na lista
// "Posições Astrológicas" — usada para ordenar as leituras salvas na mesma
// sequência dos blocos do app.
const ORDEM_ASTROS_BASE = [
    "Sol", "Lua", "Mercúrio", "Vênus", "Marte", "Júpiter", "Saturno", "Urano", "Netuno", "Plutão",
    "Ascendente (AC)", "Descendente (DC)", "Meio do Céu (MC)", "Fundo do Céu (IC)", "Vertex", "Anti-vertex",
    "Roda da Fortuna", "Nodo Norte", "Nodo Sul", "Quíron", "Lilith",
    "Ceres", "Pallas", "Juno", "Vesta",
    "Pholus",
    "Éris", "Sedna", "Haumea", "Makemake",
    "Aldebaran", "Regulus", "Antares"
];

function iniciarAnaliseIA(titulo, promptText, ordem) {
    ULTIMO_TITULO_ANALISE = titulo;
    ULTIMO_ORDEM_ANALISE = (ordem !== undefined && ordem !== null) ? ordem : 9999;
    document.getElementById('modalTitle').textContent = `✦ ${titulo}`;
    document.getElementById('modalBody').innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p id="statusConsultaIA">${PAGINA.statusIA}...</p>
        </div>`;
    document.getElementById('aiModal').classList.add('active');
    gerarAnaliseIA(promptText);
}

async function gerarAnaliseIA(promptText) {
    const modalBody = document.getElementById('modalBody');
    try {
        const resposta = await AstroIA.chamar(promptText, {
            aoTentar: (n, continuando) => {
                const statusEl = document.getElementById('statusConsultaIA');
                if (statusEl) statusEl.innerText = `${PAGINA.statusIA} (...${n}${continuando ? ', completando o texto' : ''})`;
            }
        });
        exibirResultadoIA(resposta);
    } catch (err) {
        console.error(err);
        modalBody.innerHTML = `<p style="color:var(--fogo);"><strong>Erro:</strong> ${escaparHtml(err.message)}</p>`;
    }
}

function exibirResultadoIA(texto) {
    const htmlFormatado = AstroIA.paraHtml(texto);
    document.getElementById('modalBody').innerHTML = htmlFormatado;
    if (PESSOA_ATIVA_ID && ULTIMO_TITULO_ANALISE) {
        salvarLeituraNaPessoaAtiva(ULTIMO_TITULO_ANALISE, htmlFormatado, ULTIMO_ORDEM_ANALISE);
    }
}

function fecharModal() {
    document.getElementById('aiModal').classList.remove('active');
    pararLeituraVoz();
}

function fecharModalOuter(e) {
    if (e.target.id === 'aiModal') fecharModal();
}

// ==========================================
// LEITURA EM VOZ ALTA (Web Speech API — nativa do navegador, sem custo)
// ==========================================
// A qualidade da voz depende só do que o aparelho/navegador oferece — não
// dá pra trocar por uma "biblioteca melhor" sem sair do modelo 100%
// gratuito e client-side. Em compensação, aqui a gente: (1) tenta escolher
// automaticamente a MELHOR voz em português disponível (vozes "de rede",
// tipo Google/Microsoft neurais, soam bem mais humanas que as vozes locais
// básicas do sistema); (2) deixa a pessoa escolher manualmente entre todas
// as vozes em português do aparelho, e lembra a escolha pra próxima vez.
let vozAtiva = false;
let VOZES_DISPONIVEIS = [];
const CHAVE_VOZ_PREFERIDA = 'astro_voz_preferida_v1';

// Nomes de vozes de rede (neurais/WaveNet) conhecidas por soarem mais
// naturais, usadas para ordenar a lista com as melhores primeiro.
const PISTAS_VOZ_BOA = ['google', 'wavenet', 'neural', 'natural', 'online', 'luciana', 'microsoft'];

function pontuarVoz(v) {
    const nome = (v.name || '').toLowerCase();
    let pontos = 0;
    if (v.lang && v.lang.toLowerCase() === 'pt-br') pontos += 10;
    else if (v.lang && v.lang.toLowerCase().startsWith('pt')) pontos += 5;
    PISTAS_VOZ_BOA.forEach(pista => { if (nome.includes(pista)) pontos += 3; });
    if (!v.localService) pontos += 2; // vozes de rede tendem a soar melhor que as locais
    return pontos;
}

function carregarVozes() {
    if (!('speechSynthesis' in window)) return;
    const todas = speechSynthesis.getVoices();
    let candidatas = todas.filter(v => v.lang && v.lang.toLowerCase().startsWith('pt'));
    if (!candidatas.length) candidatas = todas; // aparelho sem voz em pt: mostra todas como fallback

    VOZES_DISPONIVEIS = candidatas.slice().sort((a, b) => pontuarVoz(b) - pontuarVoz(a));
    popularSeletorVozes();
}

function popularSeletorVozes() {
    const select = document.getElementById('vozSelect');
    if (!select || !VOZES_DISPONIVEIS.length) return;

    const preferida = localStorage.getItem(CHAVE_VOZ_PREFERIDA);

    select.innerHTML = VOZES_DISPONIVEIS.map(v =>
        `<option value="${v.name}">${v.name}${v.lang ? ' (' + v.lang + ')' : ''}</option>`
    ).join('');

    if (preferida && VOZES_DISPONIVEIS.some(v => v.name === preferida)) {
        select.value = preferida;
    } else {
        select.value = VOZES_DISPONIVEIS[0].name; // já vem ordenada com a melhor primeiro
    }
}

function salvarVozPreferida() {
    const select = document.getElementById('vozSelect');
    if (!select) return;
    localStorage.setItem(CHAVE_VOZ_PREFERIDA, select.value);
}

function extrairTextoParaVoz() {
    const clone = document.getElementById('modalBody').cloneNode(true);
    return clone.textContent.replace(/\s+/g, ' ').trim();
}

function alternarLeituraVoz() {
    if (!('speechSynthesis' in window)) {
        alert('Seu navegador não suporta leitura em voz alta.');
        return;
    }
    const btn = document.getElementById('btnOuvir');
    if (vozAtiva) {
        pararLeituraVoz();
        return;
    }
    const texto = extrairTextoParaVoz();
    if (!texto) return;

    const utterance = new SpeechSynthesisUtterance(texto);
    utterance.lang = 'pt-BR';
    // Um pouco mais lenta que o padrão (1.0) costuma soar mais natural e
    // menos "robótica" na leitura de textos longos.
    utterance.rate = 0.93;
    utterance.pitch = 1;

    const select = document.getElementById('vozSelect');
    const nomeEscolhido = select ? select.value : '';
    const vozEscolhida = VOZES_DISPONIVEIS.find(v => v.name === nomeEscolhido) || VOZES_DISPONIVEIS[0];
    if (vozEscolhida) utterance.voice = vozEscolhida;

    utterance.onend = () => { vozAtiva = false; btn.textContent = '🔊'; };
    utterance.onerror = () => { vozAtiva = false; btn.textContent = '🔊'; };

    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    vozAtiva = true;
    btn.textContent = '⏹️';
}

function pararLeituraVoz() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    vozAtiva = false;
    const btn = document.getElementById('btnOuvir');
    if (btn) btn.textContent = '🔊';
}

// ==========================================
// MECANISMO DE TRANSIÇÃO ENTRE MAPA NATAL E REVOLUÇÃO SOLAR
// ==========================================
// Os dados de nascimento (data, hora, fuso, cidade e coordenadas) são salvos
// no localStorage do navegador. Assim, ao clicar na aba "Revolução Solar",
// aquela página já abre com os mesmos dados natais preenchidos, sem precisar
// digitar tudo de novo. Não envolve nenhum servidor, apenas o navegador local.
const CHAVE_DADOS_NATAIS = 'astro_dados_natais_v1';

function salvarDadosNatais() {
    try {
        const dados = {
            date: document.getElementById('date').value,
            time: document.getElementById('time').value,
            fuso: document.getElementById('fuso').value,
            lat: document.getElementById('lat').value,
            lon: document.getElementById('lon').value,
            cidade: document.getElementById('cidadeInput').value
        };
        localStorage.setItem(CHAVE_DADOS_NATAIS, JSON.stringify(dados));
    } catch (err) {
        console.warn('Não foi possível salvar os dados natais localmente:', err);
    }
}

function carregarDadosNatais() {
    try {
        const raw = localStorage.getItem(CHAVE_DADOS_NATAIS);
        if (!raw) return false;
        const dados = JSON.parse(raw);
        if (dados.date) document.getElementById('date').value = dados.date;
        if (dados.time) document.getElementById('time').value = dados.time;
        if (dados.fuso !== undefined && dados.fuso !== '') document.getElementById('fuso').value = dados.fuso;
        if (dados.lat !== undefined && dados.lat !== '') document.getElementById('lat').value = dados.lat;
        if (dados.lon !== undefined && dados.lon !== '') document.getElementById('lon').value = dados.lon;
        if (dados.cidade) document.getElementById('cidadeInput').value = dados.cidade;
        return true;
    } catch (err) {
        console.warn('Não foi possível carregar os dados natais salvos:', err);
        return false;
    }
}

// ==========================================
// PESSOAS SALVAS + HISTÓRICO DE LEITURAS DE IA (localStorage do navegador)
// ==========================================
// Cada pessoa salva guarda seus dados de nascimento e um histórico de
// leituras de IA já geradas. Enquanto uma pessoa estiver "ativa", toda nova
// análise de IA gerada nesta página é automaticamente anexada ao histórico
// dela. Tudo fica salvo apenas neste navegador (sem servidor).
const CHAVE_PESSOAS_SALVAS = 'astro_pessoas_salvas_v1';

let PESSOA_ATIVA_ID = null;
let ULTIMO_TITULO_ANALISE = '';
let ULTIMO_ORDEM_ANALISE = 9999;

function carregarPessoasSalvas() {
    try {
        const raw = localStorage.getItem(CHAVE_PESSOAS_SALVAS);
        return raw ? JSON.parse(raw) : [];
    } catch (err) { return []; }
}

function salvarPessoasSalvas(lista) {
    try { localStorage.setItem(CHAVE_PESSOAS_SALVAS, JSON.stringify(lista)); }
    catch (err) { console.warn('Não foi possível salvar pessoas:', err); }
}

function salvarOuAtivarPessoa() {
    const nome = (document.getElementById('nomePessoaInput').value || '').trim();
    if (!nome) { alert('Digite um nome para salvar.'); return; }

    const dados = {
        date: document.getElementById('date').value,
        time: document.getElementById('time').value,
        fuso: document.getElementById('fuso').value,
        lat: document.getElementById('lat').value,
        lon: document.getElementById('lon').value,
        cidade: document.getElementById('cidadeInput').value
    };

    const lista = carregarPessoasSalvas();
    let pessoa = lista.find(p => p.nome.toLowerCase() === nome.toLowerCase() && p.dados.date === dados.date && p.dados.time === dados.time);

    if (!pessoa) {
        pessoa = { id: 'p_' + Date.now(), nome, dados, criadoEm: new Date().toISOString(), leituras: [] };
        lista.push(pessoa);
    } else {
        pessoa.dados = dados;
    }

    salvarPessoasSalvas(lista);
    PESSOA_ATIVA_ID = pessoa.id;
    atualizarIndicadorPessoaAtiva();
    renderizarPessoasSalvas();
    atualizarTodosIndicadores();
}

function atualizarIndicadorPessoaAtiva() {
    const el = document.getElementById('pessoaAtivaIndicador');
    if (!el) return;
    if (!PESSOA_ATIVA_ID) { el.style.display = 'none'; return; }
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === PESSOA_ATIVA_ID);
    if (pessoa) {
        el.style.display = 'block';
        el.textContent = `💾 Gravando leituras para: ${pessoa.nome} (clique para parar)`;
    }
}

function desativarPessoa() {
    PESSOA_ATIVA_ID = null;
    atualizarIndicadorPessoaAtiva();
    atualizarTodosIndicadores();
}

// Identifica de qual página uma leitura salva veio ('natal' ou 'solar').
// Leituras novas já trazem o campo 'contexto' gravado diretamente. Leituras
// antigas (salvas antes dessa separação existir) não têm esse campo — nesse
// caso, inferimos pelo texto de 'origem' salvo junto com a leitura.
function obterContextoDaLeitura(l) {
    if (l.contexto) return l.contexto;
    return (l.origem || '').startsWith('Revolução Solar') ? 'solar' : 'natal';
}

// Retorna o conjunto de "ordem" já salvas para a pessoa ativa, filtrando
// apenas leituras do CONTEXTO desta página (Mapa Natal). Isso garante que um
// selo "✓ já feito" aqui não apareça por causa de uma leitura equivalente
// feita na Revolução Solar, e vice-versa — cada página passa a ter seu
// próprio controle de "já feito", independente da outra.
function obterOrdensSalvas() {
    if (!PESSOA_ATIVA_ID) return new Set();
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === PESSOA_ATIVA_ID);
    if (!pessoa) return new Set();
    return new Set(
        pessoa.leituras
            .filter(l => obterContextoDaLeitura(l) === PAGINA.contexto)
            .map(l => l.ordem)
    );
}

function indicadorFeitoHtml(jaFeito) {
    return jaFeito ? '<span class="indicador-feito" title="Já existe uma leitura de IA salva para este item">✓</span>' : '';
}

// Atualiza os selos "✓" fixos (fora das listas expansíveis): Síntese
// completa, Matriz de Aspectos completa e os 3 balanços.
function atualizarIndicadoresEstaticos() {
    const ordensSalvas = obterOrdensSalvas();
    const mapa = {
        indicadorSintese: 0,
        indicadorAspectosCompleta: 4000,
        indicadorBalancoElementos: 1000,
        indicadorBalancoRitmos: 1001,
        indicadorBalancoPolaridades: 1002
    };
    Object.entries(mapa).forEach(([idEl, ordem]) => {
        const el = document.getElementById(idEl);
        if (el) el.innerHTML = indicadorFeitoHtml(ordensSalvas.has(ordem));
    });
}

// Atualiza TODOS os selos "já feito": as listas expansíveis (astros, casas,
// aspectos, temas) e os indicadores fixos — sem precisar recalcular o mapa
// inteiro, usando os dados já calculados (ULTIMO_ASTROS, etc).
function atualizarTodosIndicadores() {
    if (!ULTIMO_ASTROS.length) return;
    renderizarAstrosExpansivel(ULTIMO_ASTROS);
    renderizarCasasExpansivel(ULTIMO_CASAS, ULTIMO_ASTROS);
    renderizarAspectosExpansivel(ULTIMO_ASPECTOS);
    renderizarTemas(ULTIMO_ASTROS);
    atualizarIndicadoresEstaticos();
}

function salvarLeituraNaPessoaAtiva(titulo, html, ordem) {
    if (!PESSOA_ATIVA_ID) return;
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === PESSOA_ATIVA_ID);
    if (!pessoa) return;
    pessoa.leituras.unshift({
        id: 'l_' + Date.now(),
        titulo,
        origem: PAGINA.origemLeitura(),
        contexto: PAGINA.contexto,
        html,
        ordem: (ordem !== undefined && ordem !== null) ? ordem : 9999,
        criadoEm: new Date().toISOString()
    });
    salvarPessoasSalvas(lista);
    renderizarPessoasSalvas();
    atualizarTodosIndicadores();
}

// Ordena as leituras salvas seguindo a MESMA ordem em que os blocos
// aparecem no app (Síntese → Balanços → Posições → Casas → Aspectos →
// Temas), em vez da ordem cronológica de quando foram geradas. Leituras
// salvas antes desse recurso existir (sem "ordem") ficam ao final,
// ordenadas por data.
function ordenarLeituras(leituras) {
    return leituras.slice().sort((a, b) => {
        const oa = (a.ordem !== undefined && a.ordem !== null) ? a.ordem : Infinity;
        const ob = (b.ordem !== undefined && b.ordem !== null) ? b.ordem : Infinity;
        if (oa !== ob) return oa - ob;
        return new Date(b.criadoEm) - new Date(a.criadoEm);
    });
}

function excluirPessoa(id) {
    if (!confirm('Excluir esta pessoa e todas as leituras salvas dela?')) return;
    let lista = carregarPessoasSalvas();
    lista = lista.filter(p => p.id !== id);
    salvarPessoasSalvas(lista);
    if (PESSOA_ATIVA_ID === id) desativarPessoa();
    renderizarPessoasSalvas();
    atualizarTodosIndicadores();
}

function excluirLeitura(idPessoa, idLeitura) {
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === idPessoa);
    if (!pessoa) return;
    pessoa.leituras = pessoa.leituras.filter(l => l.id !== idLeitura);
    salvarPessoasSalvas(lista);
    renderizarPessoasSalvas();
    atualizarTodosIndicadores();
}

function carregarMapaDaPessoa(id) {
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === id);
    if (!pessoa) return;
    document.getElementById('date').value = pessoa.dados.date;
    document.getElementById('time').value = pessoa.dados.time;
    document.getElementById('fuso').value = pessoa.dados.fuso;
    document.getElementById('lat').value = pessoa.dados.lat;
    document.getElementById('lon').value = pessoa.dados.lon;
    document.getElementById('cidadeInput').value = pessoa.dados.cidade;
    document.getElementById('nomePessoaInput').value = pessoa.nome;
    PESSOA_ATIVA_ID = pessoa.id;
    atualizarIndicadorPessoaAtiva();
    executarTudo();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function reabrirLeituraSalva(idPessoa, idLeitura) {
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === idPessoa);
    if (!pessoa) return;
    const leitura = pessoa.leituras.find(l => l.id === idLeitura);
    if (!leitura) return;
    document.getElementById('modalTitle').textContent = `✦ ${leitura.titulo}`;
    document.getElementById('modalBody').innerHTML = leitura.html;
    document.getElementById('aiModal').classList.add('active');
}

function extrairTextoDeHtml(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent.replace(/\n{3,}/g, '\n\n').trim();
}

function exportarTxtPessoa(id) {
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === id);
    if (!pessoa) return;

    let conteudo = `LEITURAS ASTROLÓGICAS — ${pessoa.nome}\n`;
    conteudo += `Nascimento: ${pessoa.dados.date} às ${pessoa.dados.time} (UTC${pessoa.dados.fuso >= 0 ? '+' : ''}${pessoa.dados.fuso}) — ${pessoa.dados.cidade}\n`;
    conteudo += `${'='.repeat(60)}\n\n`;

    if (!pessoa.leituras.length) {
        conteudo += 'Nenhuma leitura salva ainda.\n';
    } else {
        ordenarLeituras(pessoa.leituras).forEach(l => {
            conteudo += `${l.titulo}\n`;
            conteudo += `${l.origem} — ${new Date(l.criadoEm).toLocaleString('pt-BR')}\n`;
            conteudo += `${'-'.repeat(40)}\n`;
            conteudo += `${extrairTextoDeHtml(l.html)}\n\n`;
        });
    }

    const blob = new Blob([conteudo], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pessoa.nome.replace(/[^\p{L}\p{N}]+/gu, '_')}_leituras.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Extrai o período (ex: "2026-2027") do texto salvo em "origem" de uma
// leitura da Revolução Solar. Leituras sem período identificável caem em
// "Outros períodos" (ex: leituras muito antigas, salvas antes desse texto
// existir no campo "origem").
function extrairPeriodoDeOrigem(origem) {
    const match = (origem || '').match(/(\d{4}-\d{4})/);
    return match ? match[1] : 'Outros períodos';
}

// Agrupa as leituras de uma pessoa para o PDF: um capítulo único para o
// Mapa Natal, e um capítulo "Revolução Solar" subdividido por período
// (já que a mesma pessoa pode ter mais de um período salvo). Cada grupo
// sai na mesma sequência dos blocos do app (ordenarLeituras).
function agruparLeiturasParaPdf(leituras) {
    const ordenadas = ordenarLeituras(leituras);
    const natal = ordenadas.filter(l => obterContextoDaLeitura(l) === 'natal');
    const solar = ordenadas.filter(l => obterContextoDaLeitura(l) === 'solar');

    const solarPorPeriodo = {};
    solar.forEach(l => {
        const periodo = extrairPeriodoDeOrigem(l.origem);
        if (!solarPorPeriodo[periodo]) solarPorPeriodo[periodo] = [];
        solarPorPeriodo[periodo].push(l);
    });

    // Períodos ordenados pelo ano inicial (mais antigo primeiro). Períodos
    // sem ano identificável ("Outros períodos") ficam sempre por último.
    const periodosOrdenados = Object.keys(solarPorPeriodo).sort((a, b) => {
        const anoA = parseInt(a, 10);
        const anoB = parseInt(b, 10);
        if (isNaN(anoA) && isNaN(anoB)) return 0;
        if (isNaN(anoA)) return 1;
        if (isNaN(anoB)) return -1;
        return anoA - anoB;
    });

    return { natal, solarPorPeriodo, periodosOrdenados };
}

function exportarPdfPessoa(id) {
    const lista = carregarPessoasSalvas();
    const pessoa = lista.find(p => p.id === id);
    if (!pessoa) return;

    // Caminho absoluto do ícone do app, usado como logo na capa do PDF
    // (resolvido a partir da própria página, já que a janela do PDF abre
    // em branco e não tem uma URL base própria para caminhos relativos).
    const logoUrl = new URL('icon-192.png', window.location.href).href;

    const renderizarLeitura = (l) => `
        <div class="pdf-leitura">
            <h2>${escaparHtml(l.titulo)}</h2>
            <p class="pdf-meta">${l.origem} — ${new Date(l.criadoEm).toLocaleString('pt-BR')}</p>
            <div class="pdf-texto">${l.html}</div>
        </div>
        <hr class="pdf-divisor">
    `;

    let corpoHtml = '';

    if (!pessoa.leituras.length) {
        corpoHtml = '<p>Nenhuma leitura salva ainda.</p>';
    } else {
        const { natal, solarPorPeriodo, periodosOrdenados } = agruparLeiturasParaPdf(pessoa.leituras);
        let primeiroCapitulo = true;

        // Capítulo Mapa Natal — todas as leituras natais juntas, na mesma
        // ordem dos blocos do app.
        if (natal.length) {
            corpoHtml += `<div class="pdf-chapter">
                <h1 class="pdf-chapter-title">🌟 Mapa Natal</h1>
                ${natal.map(renderizarLeitura).join('')}
            </div>`;
            primeiroCapitulo = false;
        }

        // Capítulo Revolução Solar — começa em folha nova (se não for o
        // primeiro capítulo do documento) e cada período salvo abre sua
        // própria folha nova, identificado no título.
        if (periodosOrdenados.length) {
            corpoHtml += `<div class="pdf-chapter"${primeiroCapitulo ? '' : ' style="page-break-before:always;"'}>
                <h1 class="pdf-chapter-title">☀️ Revolução Solar</h1>
                ${periodosOrdenados.map((periodo, idx) => `
                    <h2 class="pdf-period-title"${idx === 0 ? '' : ' style="page-break-before:always;"'}>Período ${periodo}</h2>
                    ${solarPorPeriodo[periodo].map(renderizarLeitura).join('')}
                `).join('')}
            </div>`;
        }
    }

    const documentoHtml = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">
        <title>${escaparHtml(pessoa.nome)} — Leituras Astrológicas</title>
        <style>
            body { font-family: Georgia, 'Times New Roman', serif; padding: 30px; color:#222; }
            .pdf-cover { text-align:center; padding-top:120px; page-break-after:always; }
            .pdf-cover img { width:140px; height:140px; object-fit:contain; margin-bottom:24px; }
            .pdf-cover h1 { font-size:2.6rem; font-weight:bold; letter-spacing:6px; color:#5b3a00; margin-bottom:6px; }
            .pdf-cover .pdf-subtitulo { font-size:1rem; color:#888; letter-spacing:2px; text-transform:uppercase; margin-bottom:70px; }
            .pdf-cover .pdf-nome-pessoa { font-size:1.4rem; color:#222; margin-bottom:6px; }
            .pdf-cover .pdf-nascimento { font-size:0.9rem; color:#666; }
            .pdf-chapter-title { font-size:1.7rem; font-weight:bold; color:#5b3a00; border-bottom:3px solid #e3b341; padding-bottom:10px; margin-bottom:20px; }
            .pdf-period-title { font-size:1.2rem; font-weight:bold; color:#8957e5; margin:26px 0 12px 0; border-bottom:1px solid #ccc; padding-bottom:4px; }
            .pdf-leitura { margin-bottom:24px; page-break-inside:avoid; }
            .pdf-leitura h2 { color:#5b3a00; font-size:1.1rem; font-weight:bold; margin-bottom:2px; }
            .pdf-meta { font-size:0.8rem; color:#666; margin-bottom:10px; }
            .pdf-texto { font-size:0.95rem; line-height:1.6; color:#222; }
            .pdf-divisor { border:none; border-top:1px solid #ccc; margin:20px 0; }
            strong { color:#5b3a00; }
            @media print { body { padding: 10mm; } }
        </style>
        </head><body>
        <div class="pdf-cover">
            <img src="${logoUrl}" alt="Logo Astro">
            <h1>ASTRO</h1>
            <p class="pdf-subtitulo">Leituras Astrológicas</p>
            <p class="pdf-nome-pessoa"><strong>${escaparHtml(pessoa.nome)}</strong></p>
            <p class="pdf-nascimento">Nascimento: ${pessoa.dados.date} às ${pessoa.dados.time} (UTC${pessoa.dados.fuso >= 0 ? '+' : ''}${pessoa.dados.fuso}) — ${escaparHtml(pessoa.dados.cidade)}</p>
        </div>
        ${corpoHtml}
        </body></html>`;

    const janela = window.open('', '_blank');
    if (!janela) { alert('Permita pop-ups neste site para exportar em PDF.'); return; }
    janela.document.open();
    janela.document.write(documentoHtml);
    janela.document.close();
    const dispararImpressao = () => { janela.focus(); janela.print(); };
    janela.onload = dispararImpressao;
    setTimeout(dispararImpressao, 400);
}

function renderizarPessoasSalvas() {
    const container = document.getElementById('pessoasSalvasList');
    if (!container) return;
    const lista = carregarPessoasSalvas();

    if (!lista.length) {
        container.innerHTML = '<p style="color:#8b949e; font-size:0.85rem; padding: 8px 0;">Nenhuma pessoa salva ainda. Preencha os dados acima, digite um nome no campo "Nome da Pessoa" e clique em "Salvar / Ativar".</p>';
        return;
    }

    container.innerHTML = lista.slice().reverse().map(p => {
        const leiturasHtml = p.leituras.length
            ? ordenarLeituras(p.leituras).map(l => `
                <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid var(--border); gap:8px;">
                    <div style="cursor:pointer; flex:1;" onclick="reabrirLeituraSalva('${p.id}', '${l.id}')">
                        <div style="font-size:0.82rem; font-weight:600;">${escaparHtml(l.titulo)}</div>
                        <div style="font-size:0.7rem; color:#8b949e;">${l.origem} · ${new Date(l.criadoEm).toLocaleString('pt-BR')}</div>
                    </div>
                    <button class="modal-close" style="font-size:1rem;" title="Excluir leitura" onclick="event.stopPropagation(); excluirLeitura('${p.id}', '${l.id}')">🗑️</button>
                </div>`).join('')
            : '<p style="font-size:0.8rem; color:#8b949e; padding: 6px 0;">Nenhuma leitura salva ainda para esta pessoa.</p>';

        return `
            <div class="expand-card">
                <div class="expand-header" onclick="this.parentElement.classList.toggle('open')">
                    <div class="expand-title">
                        <span>👤 ${escaparHtml(p.nome)}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:8px;">
                        <span class="expand-badge">${p.leituras.length} leitura(s)</span>
                        <span class="arrow-icon">▼</span>
                    </div>
                </div>
                <div class="expand-content">
                    <p style="margin-bottom:8px;"><strong>Nascimento:</strong> ${p.dados.date} às ${p.dados.time} (UTC${p.dados.fuso >= 0 ? '+' : ''}${p.dados.fuso}) — ${escaparHtml(p.dados.cidade)}</p>
                    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                        <button class="btn-ia" onclick="carregarMapaDaPessoa('${p.id}')">📂 Carregar este Mapa</button>
                        <button class="btn-ia" onclick="exportarTxtPessoa('${p.id}')">📄 Exportar TXT</button>
                        <button class="btn-ia" onclick="exportarPdfPessoa('${p.id}')">🧾 Exportar PDF</button>
                        <button class="btn-ia" style="background: linear-gradient(135deg, #da3633, #8b2020);" onclick="excluirPessoa('${p.id}')">🗑️ Excluir Pessoa</button>
                    </div>
                    <p style="margin-bottom:6px; font-size:0.8rem; color:#8b949e;"><strong>Leituras salvas:</strong></p>
                    ${leiturasHtml}
                </div>
            </div>
        `;
    }).join('');
}
