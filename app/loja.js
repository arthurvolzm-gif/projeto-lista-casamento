/* Planner CheckLove: Lojinha do casamento (aberta pela sacola do rodapé).
   Para colocar um produto à venda: preencha img (foto), preco (texto, ex.: 'R$ 49,90') e link (endereço da loja).
   Produto sem link mostra "Em breve" ao tocar. */
(function () {
  'use strict';
  var PL = window.PL, U = PL.ui, e = PL.esc;

  /* produtos e categorias ficam em app/loja-dados.js (o painel /admin também lê de lá) */
  var CATS = window.LOJA_CATS || [], PRODUTOS = window.LOJA_PRODUTOS || [], FORA_RECOMENDADOS = window.LOJA_FORA_RECOMENDADOS || [];

  /* número de vendas como o Mercado Livre mostra: +10mil, +1000, +500 */
  var ORDEM = {};
  function semAcento(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  /* busca tolerante a erro de digitação: "xopo" acha "copo", "pulsera" acha "pulseira" */
  function distancia(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }
  function parecido(w, nome, tokens) {
    if (nome.indexOf(w) >= 0) return true;
    if (w.length < 3) return false;
    var tol = w.length >= 7 ? 2 : 1;
    return tokens.some(function (t) {
      if (distancia(w, t) <= tol) return true;
      /* palavra ainda sendo digitada: compara com o começo do nome */
      return t.length > w.length && distancia(w, t.slice(0, w.length)) <= tol && w.length >= 4;
    });
  }
  document.addEventListener('input', function (ev) {
    if (ev.target.id !== 'loja-q') return;
    var q = semAcento(ev.target.value.trim()), res = document.getElementById('loja-res'), sec = document.getElementById('loja-secoes');
    if (!res || !sec) return;
    res.hidden = !q; sec.hidden = !!q;
    var n = 0, palavras = q.split(/\s+/).filter(Boolean);
    res.querySelectorAll('.loja-prod').forEach(function (c) {
      var nome = c.getAttribute('data-nome'), tokens = nome.split(/[^a-z0-9]+/).filter(Boolean);
      var ok = palavras.every(function (w) { return parecido(w, nome, tokens); });
      c.hidden = !ok; if (ok) n++;
    });
    res.querySelector('.loja-res-vazio').hidden = n > 0;
    res.querySelector('.loja-titulo').textContent = n ? n + (n === 1 ? ' produto encontrado' : ' produtos encontrados') : 'Resultados';
  });
  /* carrinho: fica salvo nos dados da conta, pelo link do produto */
  function carrinho() { if (!Array.isArray(PL.s.carrinho)) PL.s.carrinho = []; return PL.s.carrinho; }
  function noCarrinho(link) { return carrinho().indexOf(link) >= 0; }
  function btCarrinho() {
    var n = carrinho().filter(function (l) { return PRODUTOS.some(function (p) { return p.link === l; }); }).length;
    return '<button type="button" class="loja-carro-bt" data-act="ir" data-to="loja/carrinho" aria-label="Abrir o carrinho">' + PL.ic('carrinho') +
      (n ? '<span class="loja-carro-n">' + n + '</span>' : '') + '</button>';
  }
  function precoNum(t) { var v = String(t || '').replace(/[^\d,]/g, '').replace(',', '.'); return parseFloat(v) || 0; }
  function moeda(v) { return 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function vendidos(v) { return v === 1 ? '1 vendido' : (v >= 10000 ? '+' + Math.round(v / 1000) + 'mil' : '+' + v) + ' vendidos'; }
  PL.mod('loja', {
    titulo: 'Lojinha', icone: 'sacola', menu: 'Lojinha',
    render: function () {
      /* categoria vem do endereço (#loja/vestidos): abre como outra página, e o voltar do celular funciona */
      var seg = (location.hash || '').replace('#', '').split('/')[1] || '';
      if (seg === 'carrinho') return telaCarrinho();
      var cat = CATS.some(function (c) { return c.id === seg; }) ? seg : 'todos';
      /* Recomendados: só produtos com link, do mais vendido (número de vendas do anúncio) para o menos */
      var lista = cat === 'todos'
        ? PRODUTOS.filter(function (p) { return p.link && FORA_RECOMENDADOS.indexOf(p.cat) < 0; }).slice().sort(function (a, b) { return (b.vendas || 0) - (a.vendas || 0); })
        : PRODUTOS.filter(function (p) { return p.cat === cat; });
      /* categorias com aleatorio: true mostram os produtos misturados; a ordem é sorteada uma vez por abertura do app */
      var cObj = CATS.filter(function (x) { return x.id === cat; })[0];
      if (cObj && cObj.aleatorio) {
        ORDEM[cat] = ORDEM[cat] || lista.map(function () { return Math.random(); });
        var sorte = ORDEM[cat];
        lista = lista.map(function (p, i) { return { p: p, k: sorte[i] === undefined ? Math.random() : sorte[i] }; }).sort(function (x, y) { return x.k - y.k; }).map(function (x) { return x.p; });
      }
      /* categorias com maisVendidos: true vêm do mais vendido para o menos (empate: maior nota) */
      if (cObj && cObj.maisVendidos) lista = lista.slice().sort(function (x, y) { return (y.vendas || 0) - (x.vendas || 0) || (y.nota || 0) - (x.nota || 0); });
      /* produtos com topo: true ficam sempre em primeiro na própria categoria */
      if (cat !== 'todos') lista = lista.filter(function (p) { return p.topo; }).concat(lista.filter(function (p) { return !p.topo; }));
      var nomeCat = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.nome : ''; };
      var icCat = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.icone : 'presente'; };
      if (cat !== 'todos') {
        /* página da categoria: caminho de volta, título e só os produtos dela */
        var html = '<div class="cer-volta no-print"><button type="button" data-act="ir" data-to="loja">' + PL.ic('baixo') + 'Lojinha</button><span>' + e(nomeCat(cat)) + '</span>' + btCarrinho() + '</div>' +
          '<div class="loja-cat-topo"><span class="loja-bola"' + (function () { var c = CATS.filter(function (x) { return x.id === cat; })[0]; return c.img ? ' style="background-image:url(\'' + e(c.img) + '\')"' : ''; })() + '></span>' +
          '<div><h1>' + e(nomeCat(cat)) + '</h1><small>' + lista.length + (lista.length === 1 ? ' produto' : ' produtos') + '</small></div>' +
          '<button type="button" class="loja-sug-bt" data-act="lojaSugerir" data-c="' + e(cat) + '">Sugestão de Produtos ?</button></div>';
        return html + (lista.length ? grade(lista) : U.vazio('Os produtos desta parte chegam em breve.'));
      }
      var html = U.cab('Lojinha', 'Tudo para o <i>seu casamento</i>', '', [btCarrinho()]);
      /* aviso do grupo de promoções no topo */
      var link = PL.grupoPromo ? PL.grupoPromo() : '';
      html += '<section class="loja-promo"><div class="loja-promo-tx"><span class="loja-promo-selo">Exclusivo</span><b>Grupo de promoções <i>para casa nova</i></b>' +
        '<small>Ofertas selecionadas de eletrodomésticos, utensílios, cama, mesa, banho e decoração para montar sua casa.</small></div>' +
        (link ? '<a class="loja-promo-bt" href="' + e(link) + '" target="_blank" rel="noopener">Entrar no grupo</a>' : '<button type="button" class="loja-promo-bt" data-act="grupoEmBreve">Entrar no grupo</button>') + '</section>';
      /* busca por nome: mostra os produtos que combinam no lugar das seções da Lojinha */
      html += '<label class="loja-busca"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
        '<input type="search" id="loja-q" placeholder="Buscar produtos pelo nome" autocomplete="off" aria-label="Buscar produtos pelo nome"></label>' +
        '<div id="loja-res" hidden><h2 class="loja-titulo">Resultados</h2>' + grade(PRODUTOS.filter(function (p) { return p.link; })) + '<p class="loja-res-vazio" hidden>Nenhum produto com esse nome. Que tal mandar uma sugestão pela categoria?</p></div><div id="loja-secoes">';
      html += '<div class="loja-bolas">' + CATS.filter(function (c) { return !c.oculta; }).map(function (c) {
        return '<button type="button" data-act="lojaCat" data-c="' + c.id + '" class="' + (cat === c.id ? 'on' : '') + '"><span class="loja-bola"' + (c.img ? ' style="background-image:url(\'' + e(c.img) + '\')"' : '') + '>' + (c.img ? '' : PL.ic(c.icone)) + '</span><span class="loja-bola-nome">' + e(c.nome) + '</span></button>';
      }).join('') + '</div>';
      /* banner de Natal: abre a página da categoria natal (fora dos círculos) */
      html += '<button type="button" class="loja-natal" data-act="lojaCat" data-c="natal" style="background-image:url(\'/img/loja/natal.webp?v=2\')">' +
        '<span class="loja-natal-tx"><small>Especial</small><b>Natal</b><span>Presentes e decoração para o primeiro Natal de vocês</span><i>Ver ofertas</i></span></button>';
      html += '<h2 class="loja-titulo">Recomendados</h2>';
      return html + grade(lista) + '</div>';
      function grade(lista) { return '<div class="loja-grade">' + lista.map(function (p) {
        var dentro = p.link && noCarrinho(p.link);
        return '<div class="loja-prod" data-nome="' + e(semAcento(p.nome + ' ' + nomeCat(p.cat))) + '" role="link" tabindex="0" data-act="lojaAbrir" data-link="' + e(p.link || '') + '">' +
          (p.link ? '<button type="button" class="loja-add' + (dentro ? ' on' : '') + '" data-act="lojaCarrinho" data-link="' + e(p.link) + '" aria-pressed="' + dentro + '" aria-label="' + (dentro ? 'Tirar do carrinho' : 'Adicionar ao carrinho') + '">' + PL.ic(dentro ? 'certo' : 'carrinho') + '</button>' : '') +
          /* foto como <img> com carregamento preguiçoso: só baixa quando o produto chega perto da tela */
          '<span class="loja-img">' + (p.img ? '<img src="' + e(p.img) + '" alt="" loading="lazy" decoding="async" width="440" height="440">' : PL.ic(icCat(p.cat))) + '</span>' +
          '<span class="loja-info"><small>' + e(nomeCat(p.cat)) + '</small><b>' + e(p.nome) + '</b>' +
          (p.qtd ? '<span class="loja-qtd">' + e(p.qtd) + '</span>' : '') +
          (p.nota || p.vendas ? '<span class="loja-aval">' + (p.nota ? '<i>★</i> ' + String(p.nota).replace('.', ',') : '') + (p.nota && p.vendas ? ' · ' : '') + (p.vendas ? vendidos(p.vendas) : '') + '</span>' : '') +
          (p.preco ? '<span class="loja-preco">' + e(p.preco) + '</span>' : '') +
          '<span class="loja-ver">' + (p.link ? 'Comprar' : 'Em breve') + '</span></span></div>';
      }).join('') + '</div>'; }
    }
  });
  function telaCarrinho() {
    var itens = carrinho().map(function (l) { return PRODUTOS.filter(function (p) { return p.link === l; })[0]; }).filter(Boolean);
    var html = '<div class="cer-volta no-print"><button type="button" data-act="ir" data-to="loja">' + PL.ic('baixo') + 'Lojinha</button><span>Carrinho</span></div>' +
      U.cab('Lojinha', 'Seu <i>carrinho</i>');
    if (!itens.length) return html + U.vazio('Seu carrinho está vazio. Toque no carrinho de um produto para guardar aqui.');
    var total = itens.reduce(function (t, p) { return t + precoNum(p.preco); }, 0);
    html += '<div class="loja-carro-lista">' + itens.map(function (p) {
      return '<div class="loja-carro-item"><span class="loja-carro-img"' + (p.img ? ' style="background-image:url(\'' + e(p.img) + '\')"' : '') + '></span>' +
        '<div class="loja-carro-tx"><b>' + e(p.nome) + '</b>' + (p.qtd ? '<small>' + e(p.qtd) + '</small>' : '') + (p.preco ? '<span>' + e(p.preco) + '</span>' : '') +
        '<div class="loja-carro-bts"><button type="button" class="btn peq" data-act="lojaAbrir" data-link="' + e(p.link) + '">Comprar</button>' +
        '<button type="button" class="btn sec peq" data-act="lojaCarrinho" data-link="' + e(p.link) + '">Remover</button></div></div></div>';
    }).join('') + '</div>' +
      '<div class="loja-carro-total"><span>' + itens.length + (itens.length === 1 ? ' produto' : ' produtos') + '</span><b>Total estimado <i>' + moeda(total) + '</i></b></div>' +
      '<p class="loja-carro-nota">Cada produto é comprado na loja dele. Os preços podem mudar na loja.</p>';
    return html;
  }
  PL.acoes.lojaCarrinho = function (d) {
    var c = carrinho(), i = c.indexOf(d.link);
    if (i >= 0) { c.splice(i, 1); PL.toast('Removido do carrinho.'); }
    else { c.push(d.link); PL.toast('Adicionado ao carrinho.'); }
    PL.salvar(); PL.render(true);
  };
  /* sugestão de produto: vai para a tabela sugestoes do Supabase (o administrador lê em /admin) */
  PL.acoes.lojaSugerir = function (d) {
    var nome = (CATS.filter(function (x) { return x.id === d.c; })[0] || {}).nome || '';
    var m = document.createElement('div'); m.className = 'extra-m';
    m.innerHTML = '<form class="extra-caixa loja-sug" role="dialog" aria-modal="true" aria-labelledby="sug-t">' +
      '<span class="chip acc">' + e(nome || 'Lojinha') + '</span><h2 id="sug-t">Sugestão de produto</h2>' +
      '<p>Conte qual produto você gostaria de encontrar aqui na Lojinha.</p>' +
      '<textarea name="texto" rows="4" maxlength="1000" required placeholder="Ex.: porta-alianças de madeira com o nome dos noivos"></textarea>' +
      '<div class="extra-botoes"><button type="button" class="btn sec" data-sug-fechar>Cancelar</button><button type="submit" class="btn">Enviar sugestão</button></div></form>';
    document.body.appendChild(m);
    requestAnimationFrame(function () { m.classList.add('in'); var t = m.querySelector('textarea'); if (t) t.focus(); });
    function fechar() { m.classList.remove('in'); setTimeout(function () { m.remove(); }, 250); document.removeEventListener('keydown', esc); }
    function esc(ev) { if (ev.key === 'Escape') fechar(); }
    document.addEventListener('keydown', esc);
    m.addEventListener('click', function (ev) { if (ev.target === m || ev.target.closest('[data-sug-fechar]')) fechar(); });
    m.querySelector('form').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var texto = this.texto.value.trim(), bt = this.querySelector('[type=submit]');
      if (texto.length < 3) { PL.toast('Escreva um pouco mais sobre o produto.'); return; }
      var sb = window.PLConta && window.PLConta.sb;
      bt.disabled = true; bt.textContent = 'Enviando...';
      try {
        if (!sb) throw new Error('sem conta');
        var r = await sb.from('sugestoes').insert({ categoria: d.c, texto: texto });
        if (r.error) throw r.error;
        fechar(); PL.toast('Obrigado! Recebemos sua sugestão.');
      } catch (err) {
        bt.disabled = false; bt.textContent = 'Enviar sugestão';
        PL.toast('Não deu para enviar agora. Confira a internet e tente de novo.');
      }
    });
  };
  PL.acoes.lojaCat = function (d) { location.hash = d.c === 'todos' ? 'loja' : 'loja/' + d.c; };
  PL.acoes.lojaAbrir = function (d) {
    if (!d.link) { PL.toast('Este produto chega em breve na lojinha.'); return; }
    window.open(d.link, '_blank', 'noopener');
  };
})();
