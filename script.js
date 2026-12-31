(() => {
    'use strict';

    const TOTAL = 60;
    const MIN = 6;
    const MAX = 20;
    const PRECO = 6; // aposta simples, em R$

    const $ = (id) => document.getElementById(id);
    const dd = (n) => String(n).padStart(2, '0');
    const num = (n, casas = 0) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
    const reais = (n, casas = 2) => 'R$ ' + num(n, casas);
    const resumido = (n) => n >= 1e9 ? `R$ ${num(n / 1e9, 2)} bi` : `R$ ${num(n / 1e6, 1)} mi`;
    const plural = (n, um, varios) => `${num(n)} ${n === 1 ? um : varios}`;
    const lista = (itens) => itens.length < 2 ? itens.join('') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`;

    const combinacoes = (n, k) => {
        let r = 1;
        for (let i = 1; i <= k; i++) r = r * (n - k + i) / i;
        return Math.round(r);
    };

    const TODAS = combinacoes(TOTAL, 6);

    // Chance de acertar exatamente k das 6 sorteadas marcando n dezenas
    const chance = (n, k) => combinacoes(n, k) * combinacoes(TOTAL - n, 6 - k) / TODAS;
    const umEm = (p) => `1 em ${num(Math.round(1 / p))}`;
    const porcento = (p) => (p * 100).toLocaleString('pt-BR', { maximumSignificantDigits: 2 }) + '%';
    const preco = (n) => combinacoes(n, 6) * PRECO;

    const opcoes = (escolhida) => Array.from({ length: MAX - MIN + 1 }, (_, i) => i + MIN)
        .map((n) => `<option value="${n}"${n === escolhida ? ' selected' : ''}>${n} números</option>`).join('');

    // Grupo de botões em que só um fica ativo
    function segmentos(id, itens, inicial, aoMudar) {
        const el = $(id);
        el.innerHTML = itens.map(([valor, texto]) =>
            `<button type="button" data-valor="${valor}" aria-pressed="${valor === inicial}">${texto}</button>`).join('');
        el.addEventListener('click', (e) => {
            const botao = e.target.closest('button');
            if (!botao) return;
            for (const b of el.children) b.setAttribute('aria-pressed', b === botao);
            aoMudar(botao.dataset.valor);
        });
    }

    /* ---------- Dica flutuante: elementos com data-dica="título|texto" ---------- */

    const dica = $('dica');
    document.addEventListener('pointermove', (e) => {
        const alvo = e.target.closest?.('[data-dica]');
        dica.hidden = !alvo;
        if (!alvo) return;
        const [titulo, texto] = alvo.dataset.dica.split('|');
        dica.innerHTML = `<strong>${titulo}</strong>${texto}`;
        const { width, height } = dica.getBoundingClientRect();
        dica.style.left = Math.max(8, Math.min(e.clientX + 14, innerWidth - width - 8)) + 'px';
        dica.style.top = (e.clientY - height - 14 < 8 ? e.clientY + 18 : e.clientY - height - 14) + 'px';
    });
    document.addEventListener('scroll', () => { dica.hidden = true; }, { passive: true });

    /* ---------- Gerador ---------- */

    const quantidade = $('quantidade');
    const historico = []; // só em memória: some ao recarregar a página
    let relogioAviso;

    // Inteiro aleatório de 1 a 60 sem viés de módulo
    function dezenaAleatoria() {
        const byte = new Uint8Array(1);
        do crypto.getRandomValues(byte); while (byte[0] >= 240);
        return byte[0] % TOTAL + 1;
    }

    function sortear(n) {
        const numeros = new Set();
        while (numeros.size < n) numeros.add(dezenaAleatoria());
        return [...numeros].sort((a, b) => a - b);
    }

    const texto = (jogo) => jogo.map(dd).join(' - ');

    function mostrarQuantidade() {
        const n = +quantidade.value;
        $('menos').disabled = n === MIN;
        $('mais').disabled = n === MAX;
        $('resumoAposta').textContent = `Custa ${reais(preco(n))}. Chance de sena: ${umEm(chance(n, 6))}.`;
        if (!historico.length) mostrarVazio(n);
    }

    function mostrarVazio(n) {
        $('sorteio').className = `sorteio vazio${n > 10 ? ' muitos' : ''}`;
        $('sorteio').innerHTML = '<b aria-hidden="true"></b>'.repeat(n);
    }

    function mostrarJogo(jogo) {
        $('sorteio').className = `sorteio${jogo.length > 10 ? ' muitos' : ''}`;
        $('sorteio').innerHTML = jogo.map((n, i) => `<b style="--i:${i}">${dd(n)}</b>`).join('');
    }

    function mostrarHistorico() {
        const total = historico.length;
        $('historicoLista').innerHTML = historico.map((jogo, i) =>
            `<li><span>${i + 1}.</span><span>${texto(jogo)}</span></li>`).reverse().join('');
        $('historicoVazio').hidden = total > 0;
        $('historicoAcoes').hidden = total === 0;
        $('historicoTotal').hidden = total === 0;
        $('historicoTotal').textContent =
            `${plural(total, 'jogo', 'jogos')}, ${reais(historico.reduce((s, j) => s + preco(j.length), 0))} no total`;
        $('copiar').disabled = total === 0;
    }

    function avisar(mensagem) {
        $('aviso').textContent = mensagem;
        clearTimeout(relogioAviso);
        relogioAviso = setTimeout(() => { $('aviso').textContent = ''; }, 2500);
    }

    // Usado quando a API de área de transferência é bloqueada (ex.: site aberto por http na rede local)
    function copiarPorSelecao(conteudo) {
        const campo = document.createElement('textarea');
        campo.value = conteudo;
        campo.style.cssText = 'position:fixed;top:0;opacity:0';
        document.body.append(campo);
        campo.select();
        const copiou = document.execCommand('copy');
        campo.remove();
        return copiou;
    }

    async function copiar(conteudo, mensagem) {
        let copiou = true;
        try {
            await navigator.clipboard.writeText(conteudo);
        } catch {
            copiou = copiarPorSelecao(conteudo);
        }
        avisar(copiou ? mensagem : 'Não foi possível copiar. Selecione os números manualmente.');
    }

    quantidade.innerHTML = opcoes(MIN);
    quantidade.addEventListener('change', mostrarQuantidade);
    $('menos').addEventListener('click', () => { quantidade.value = +quantidade.value - 1; mostrarQuantidade(); });
    $('mais').addEventListener('click', () => { quantidade.value = +quantidade.value + 1; mostrarQuantidade(); });

    $('gerar').addEventListener('click', () => {
        const jogo = sortear(+quantidade.value);
        historico.push(jogo);
        mostrarJogo(jogo);
        mostrarHistorico();
        $('historicoLista').scrollTop = 0;
    });
    $('copiar').addEventListener('click', () => copiar(texto(historico.at(-1)), 'Números copiados.'));
    $('copiarTudo').addEventListener('click', () => copiar(historico.map(texto).join('\n'), 'Histórico copiado.'));
    $('limpar').addEventListener('click', () => {
        historico.length = 0;
        mostrarHistorico();
        mostrarQuantidade();
    });

    /* ---------- Frequência ---------- */

    const estado = { periodo: RESULTADOS.length, destaque: 'todos', ordem: 'numero', selecionado: null };

    function analisar() {
        const edicoes = RESULTADOS.slice(0, estado.periodo);
        const numeros = Array.from({ length: TOTAL }, (_, i) => {
            const n = i + 1;
            const anos = edicoes.filter((r) => r.dezenas.includes(n)).map((r) => r.edicao).reverse();
            return { n, vezes: anos.length, anos };
        });
        return { edicoes, numeros, maximo: Math.max(...numeros.map((x) => x.vezes)) };
    }

    const nivel = (vezes) => `n${Math.min(vezes, 5)}`;

    function descricao({ n, vezes, anos }) {
        if (vezes) return [`${dd(n)} saiu ${plural(vezes, 'vez', 'vezes')}`, `Em ${lista(anos)}`];
        return estado.periodo === RESULTADOS.length
            ? [`${dd(n)} nunca saiu`, 'Em nenhuma edição da Virada']
            : [`${dd(n)} não saiu`, `Nas últimas ${estado.periodo} edições`];
    }

    function mostrarFrequencia() {
        const { edicoes, numeros, maximo } = analisar();
        const todas = edicoes.length === RESULTADOS.length;
        const ausentes = numeros.filter((x) => !x.vezes);
        const lideres = numeros.filter((x) => x.vezes === maximo);
        const media = edicoes.length * 6 / TOTAL;
        const zero = todas ? 'Nunca' : 'Não saiu';
        const periodo = todas ? `em ${edicoes.length} edições` : `nas últimas ${edicoes.length} edições`;

        const emDestaque = ({ vezes }) =>
            estado.destaque === 'mais' ? vezes === maximo : estado.destaque === 'nunca' ? !vezes : true;
        const classe = (x) => !emDestaque(x) ? `${nivel(x.vezes)} apagado`
            : estado.destaque === 'nunca' ? 'realce-zero' : nivel(x.vezes);

        // Frase-resumo
        if (estado.destaque === 'nunca') {
            $('achado').textContent = todas
                ? `${ausentes.length} números nunca saíram na Mega da Virada: ${lista(ausentes.map((x) => dd(x.n)))}.`
                : `${ausentes.length} dos 60 números não saíram ${periodo}.`;
        } else if (maximo === 1) {
            $('achado').textContent = `Nenhum número se repetiu ${periodo}: foram ${lideres.length} dezenas diferentes.`;
        } else {
            const nomes = lista(lideres.map((x) => dd(x.n)));
            $('achado').textContent = lideres.length === 1
                ? `O ${nomes} é o número mais sorteado ${periodo}: saiu ${maximo} vezes.`
                : `${nomes} são os mais sorteados ${periodo}: ${maximo} vezes cada.`;
        }

        // Volante
        $('volante').innerHTML = numeros.map((x) =>
            `<button type="button" class="${classe(x)}" data-n="${x.n}" data-dica="${descricao(x).join('|')}"
                aria-pressed="${x.n === estado.selecionado}" aria-label="${descricao(x).join('. ')}">${dd(x.n)}</button>`).join('');
        $('legendaVolante').innerHTML = estado.destaque === 'nunca'
            ? `<span><i class="realce-zero"></i>${zero}</span>`
            : Array.from({ length: maximo + 1 }, (_, v) =>
                `<span><i class="${nivel(v)}"></i>${v ? plural(v, 'vez', 'vezes') : zero}</span>`).join('');
        $('detalhe').textContent = estado.selecionado
            ? descricao(numeros[estado.selecionado - 1]).join('. ') + '.'
            : 'Clique em um número para ver em quais edições ele saiu.';

        // Grupos por quantidade de vezes
        const grupos = [];
        for (let v = maximo; v >= 0; v--) {
            const itens = numeros.filter((x) => x.vezes === v);
            if (itens.length && emDestaque(itens[0])) grupos.push([v, itens]);
        }
        $('grupos').innerHTML = grupos.map(([v, itens]) => `
            <div class="grupo${grupos.length === 1 ? ' grande' : ''}">
                <span>${v ? plural(v, 'vez', 'vezes') : zero}</span>
                <div class="bolas">${itens.map((x) => `<b class="bola ${classe(x)}">${dd(x.n)}</b>`).join('')}</div>
            </div>`).join('');

        // Colunas
        const ordenados = estado.ordem === 'numero' ? numeros
            : [...numeros].sort((a, b) => b.vezes - a.vezes || a.n - b.n);
        const topo = Math.max(maximo, 2);
        const altura = (v) => `calc(24px + (100% - 32px) * ${v / topo})`;
        $('notaColunas').textContent = `A linha tracejada marca a média por número no período: ${num(media, 1)}.`;
        $('colunas').innerHTML =
            Array.from({ length: topo + 1 }, (_, v) => `<div class="grade-y" style="bottom:${altura(v)}"><span>${v}</span></div>`).join('')
            + `<div class="grade-y media" style="bottom:${altura(media)}"></div>`
            + ordenados.map((x) => `
                <div class="coluna${emDestaque(x) ? '' : ' apagado'}" data-dica="${descricao(x).join('|')}">
                    <i style="height:${x.vezes / topo * 100}%"></i><span>${dd(x.n)}</span>
                </div>`).join('');

        // Pares e ímpares
        const dezenas = edicoes.flatMap((r) => r.dezenas);
        const pares = dezenas.filter((n) => n % 2 === 0).length;
        const impares = dezenas.length - pares;
        const fatia = (q) => num(q / dezenas.length * 100) + '%';
        const equilibradas = edicoes.filter((r) => r.dezenas.filter((n) => n % 2 === 0).length === 3).length;
        $('paridade').innerHTML = `
            <div class="dividida" role="img" aria-label="Pares ${fatia(pares)}, ímpares ${fatia(impares)}">
                <i class="par" style="flex:${pares} 0 0" data-dica="${pares} pares|de ${dezenas.length} dezenas sorteadas">${fatia(pares)}</i>
                <i class="impar" style="flex:${impares} 0 0" data-dica="${impares} ímpares|de ${dezenas.length} dezenas sorteadas">${fatia(impares)}</i>
            </div>
            <div class="legenda"><span><i class="par"></i>Pares (${pares})</span><span><i class="impar"></i>Ímpares (${impares})</span></div>
            <p class="nota">${equilibradas ? plural(equilibradas, 'edição teve', 'edições tiveram') : 'Nenhuma edição teve'} exatamente 3 pares e 3 ímpares, a divisão mais comum. O globo não a favorece: só há mais combinações assim.</p>`;

        // Faixas de dez números
        const faixas = Array.from({ length: 6 }, (_, i) => dezenas.filter((n) => Math.ceil(n / 10) === i + 1).length);
        const maior = Math.max(...faixas);
        $('notaFaixas').textContent = `Dezenas sorteadas em cada linha. A média é ${num(dezenas.length / 6, 1)}.`;
        $('faixas').innerHTML = faixas.map((q, i) => `
            <div class="barra" data-dica="${plural(q, 'dezena', 'dezenas')}|entre ${dd(i * 10 + 1)} e ${i * 10 + 10}">
                <span>${dd(i * 10 + 1)}–${i * 10 + 10}</span>
                <div class="trilho"><i style="width:${q / maior * 100}%"></i></div><span>${q}</span>
            </div>`).join('');
    }

    segmentos('filtroPeriodo',
        [['2', 'Últimas 2'], ['5', 'Últimas 5'], ['10', 'Últimas 10'], [String(RESULTADOS.length), `Todas (${RESULTADOS.length})`]],
        String(estado.periodo), (v) => { estado.periodo = +v; mostrarFrequencia(); });
    segmentos('filtroDestaque', [['todos', 'Todos'], ['mais', 'Mais sorteados'], ['nunca', 'Nunca saíram']],
        estado.destaque, (v) => { estado.destaque = v; mostrarFrequencia(); });
    segmentos('ordemColunas', [['numero', 'De 01 a 60'], ['vezes', 'Mais sorteados primeiro']],
        estado.ordem, (v) => { estado.ordem = v; mostrarFrequencia(); });
    $('volante').addEventListener('click', (e) => {
        const n = +e.target.dataset.n;
        if (!n) return;
        estado.selecionado = estado.selecionado === n ? null : n;
        mostrarFrequencia();
        $('volante').children[n - 1].focus({ preventScroll: true });
    });

    /* ---------- Chances ---------- */

    const comparados = [6, 7];

    function mostrarComparacao() {
        const [a, b] = comparados;
        for (const [i, n] of comparados.entries()) {
            $(`dados${i}`).innerHTML = [
                ['Preço', reais(preco(n))],
                ['Sena', `${umEm(chance(n, 6))} (${porcento(chance(n, 6))})`],
                ['Quina', umEm(chance(n, 5))],
                ['Quadra', umEm(chance(n, 4))],
            ].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('');
        }
        const [menor, maior] = a < b ? [a, b] : [b, a];
        const razao = combinacoes(maior, 6) / combinacoes(menor, 6);
        const vezes = num(razao, Number.isInteger(razao) || razao >= 100 ? 0 : 1);
        $('comparadorFrase').textContent = a === b
            ? 'Escolha quantidades diferentes para comparar.'
            : `Com ${maior} dezenas, a chance de sena é ${vezes} vezes a de ${menor}, e o preço também é ${vezes} vezes maior.`;
        for (const linha of $('tabelaChances').tBodies[0].rows) {
            linha.classList.toggle('marcada', comparados.includes(+linha.dataset.n));
        }
    }

    $('comparador').innerHTML = comparados.map((n, i) => `
        <div>
            <label for="lado${i}">${i ? 'com' : 'Comparar'}</label>
            <select id="lado${i}">${opcoes(n)}</select>
            <dl id="dados${i}"></dl>
        </div>`).join('');
    comparados.forEach((_, i) => $(`lado${i}`).addEventListener('change', (e) => {
        comparados[i] = +e.target.value;
        mostrarComparacao();
    }));

    $('tabelaChances').tBodies[0].innerHTML = Array.from({ length: MAX - MIN + 1 }, (_, i) => i + MIN).map((n) => {
        const celula = (k) => `<td><strong>${porcento(chance(n, k))}</strong><small>${umEm(chance(n, k))}</small></td>`;
        return `<tr data-n="${n}">
            <th scope="row">${n}</th>
            ${celula(6)}${celula(5)}${celula(4)}
            <td>${reais(preco(n))}</td>
            <td>${num(combinacoes(n, 6))}</td>
        </tr>`;
    }).join('');

    /* ---------- Resultados ---------- */

    const faixaPremio = (nome, [ganhadores, valor]) =>
        `<div><dt>${nome}</dt><dd>${plural(ganhadores, 'aposta', 'apostas')} de ${reais(valor)}</dd><dd class="soma">Total: ${reais(ganhadores * valor)}</dd></div>`;
    const totalPago = (r) => [r.sena, r.quina, r.quadra].reduce((s, [ganhadores, valor]) => s + ganhadores * valor, 0);

    const emBreve = RESULTADOS.some((r) => r.concurso === PROXIMA.concurso) ? '' : `
        <tr>
            <th scope="row" data-rotulo="Edição">${PROXIMA.edicao}</th>
            <td data-rotulo="Concurso">${PROXIMA.concurso}</td>
            <td data-rotulo="Data do sorteio">${PROXIMA.data}</td>
            <td class="dezenas" colspan="2"><span class="em-breve">Em breve</span></td>
        </tr>`;

    $('tabelaResultados').tBodies[0].innerHTML = emBreve + RESULTADOS.map((r) => `
        <tr>
            <th scope="row" data-rotulo="Edição">${r.edicao}</th>
            <td data-rotulo="Concurso">${r.concurso}</td>
            <td data-rotulo="Data do sorteio">${r.data}</td>
            <td class="dezenas"><div class="bolas">${r.dezenas.map((n) => `<b class="bola">${dd(n)}</b>`).join('')}</div></td>
            <td class="acao"><button type="button" class="ver" aria-expanded="false" aria-controls="premio${r.edicao}">Ver premiação</button></td>
        </tr>
        <tr class="premiacao" id="premio${r.edicao}" hidden>
            <td colspan="5"><dl><div class="total-pago"><dt>Total da premiação</dt><dd>${reais(totalPago(r))}</dd></div>${faixaPremio('Sena', r.sena)}${faixaPremio('Quina', r.quina)}${faixaPremio('Quadra', r.quadra)}</dl></td>
        </tr>`).join('');

    $('tabelaResultados').addEventListener('click', (e) => {
        const botao = e.target.closest('.ver');
        if (!botao) return;
        const abrir = botao.getAttribute('aria-expanded') === 'false';
        botao.setAttribute('aria-expanded', abrir);
        botao.textContent = abrir ? 'Ocultar premiação' : 'Ver premiação';
        $(botao.getAttribute('aria-controls')).hidden = !abrir;
    });

    /* ---------- Prêmios ---------- */

    const premio = { metrica: 'total', ordem: 'ano' };
    const totalSena = (r) => r.sena[0] * r.sena[1];

    function mostrarPremios() {
        const valor = premio.metrica === 'total' ? totalSena : (r) => r.sena[1];
        const linhas = premio.ordem === 'ano' ? RESULTADOS : [...RESULTADOS].sort((a, b) => valor(b) - valor(a));
        const maior = Math.max(...RESULTADOS.map(valor));
        $('graficoPremios').innerHTML = linhas.map((r) => `
            <div class="barra" data-dica="${reais(valor(r))}|${r.edicao}, ${plural(r.sena[0], 'aposta ganhadora', 'apostas ganhadoras')}">
                <span>${r.edicao}</span>
                <div class="trilho"><i style="width:${valor(r) / maior * 100}%"></i></div><span>${resumido(valor(r))}</span>
            </div>`).join('');
    }

    const recorde = [...RESULTADOS].sort((a, b) => b.sena[1] - a.sena[1])[0];
    $('numerosPremios').innerHTML = [
        ['pagos em prêmios da sena', resumido(RESULTADOS.reduce((s, r) => s + totalSena(r), 0))],
        ['apostas acertaram as 6 dezenas', num(RESULTADOS.reduce((s, r) => s + r.sena[0], 0))],
        [`foi o maior prêmio para uma só aposta, em ${recorde.edicao}`, resumido(recorde.sena[1])],
    ].map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('');

    segmentos('metricaPremio', [['total', 'Prêmio total da sena'], ['aposta', 'Por aposta ganhadora']],
        premio.metrica, (v) => { premio.metrica = v; mostrarPremios(); });
    segmentos('ordemPremio', [['ano', 'Por ano'], ['valor', 'Maiores primeiro']],
        premio.ordem, (v) => { premio.ordem = v; mostrarPremios(); });

    /* ---------- Ganhadores: real x esperado ---------- */

    const maisGanhadores = Math.max(...RESULTADOS.map((r) => r.sena[0]));
    $('graficoGanhadores').innerHTML = RESULTADOS.map((r) => {
        const esperado = r.apostas / TODAS;
        return `<div class="barra" data-dica="${plural(r.sena[0], 'ganhador', 'ganhadores')}|${r.edicao}. Esperado por acaso: ${num(esperado, 1)}. Dezenas: ${r.dezenas.map(dd).join(' ')}">
            <span>${r.edicao}</span>
            <div class="trilho"><i style="width:${r.sena[0] / maisGanhadores * 100}%"></i><u style="left:${esperado / maisGanhadores * 100}%"></u></div>
            <span>${r.sena[0]}</span>
        </div>`;
    }).join('');

    mostrarQuantidade();
    mostrarFrequencia();
    mostrarComparacao();
    mostrarPremios();
})();
