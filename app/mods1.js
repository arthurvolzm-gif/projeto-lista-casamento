/* Planner CheckLove: início, perfil e planejamento (financeiro, fornecedores, agenda, tarefas, contratos) */
(function () {
  'use strict';
  var PL = window.PL, U = PL.ui, D = PL.D, e = PL.esc;

  function totaisGastos() {
    var t = { prev: 0, pago: 0 };
    PL.s.gastos.forEach(function (g) { t.prev += PL.num(g.valor); t.pago += Math.min(PL.num(g.pago), PL.num(g.valor) || PL.num(g.pago)); });
    t.falta = Math.max(0, t.prev - t.pago); return t;
  }
  function statusGasto(g) {
    var v = PL.num(g.valor), p = PL.num(g.pago);
    if (v && p >= v) return ['Pago', 'ok'];
    if (p > 0) return ['Parcial', 'azul'];
    return ['Pendente', ''];
  }
  PL.totaisGastos = totaisGastos;

  /* ============ PRINCIPAL ============ */
  PL.grupo('Principal');

  PL.mod('inicio', {
    titulo: 'Início', icone: 'casa', menu: 'Visão geral',
    render: function () {
      var s = PL.s, p = s.perfil, t = totaisGastos();
      var conv = s.convidados.length, conf = s.convidados.filter(function (c) { return c.status === 'Confirmado'; }).length;
      var tf = s.tarefas.length, td = s.tarefas.filter(function (x) { return x.ok; }).length;
      var hoje = PL.hoje();
      var prox = s.tarefas.filter(function (x) { return !x.ok; }).sort(function (a, b) { return (a.prazo || '9999').localeCompare(b.prazo || '9999'); }).slice(0, 6);
      var venc = s.gastos.filter(function (g) { return g.venc && PL.num(g.valor) > PL.num(g.pago); }).sort(function (a, b) { return a.venc.localeCompare(b.venc); }).slice(0, 5);
      var nome = p.noiva || p.noivo;
      var html = U.contagem();   /* sem o título "Bem-vindos / Seu planner" (pedido do usuário) */
      html += U.kpis([
        { r: 'Orçamento usado', v: p.orcamento ? PL.pct(t.prev, PL.num(p.orcamento)) + '%' : PL.brl(t.prev), s: p.orcamento ? PL.t('{a} de {b}', { a: PL.brl(t.prev), b: PL.brl(PL.num(p.orcamento)) }) : 'defina o orçamento no perfil', cls: p.orcamento && t.prev > PL.num(p.orcamento) ? 'erro' : 'acc' },
        { r: 'Já pago', v: PL.brl(t.pago), s: PL.t('falta {v}', { v: PL.brl(t.falta) }), cls: 'ok' },
        { r: 'Tarefas', v: td + '/' + tf, s: tf ? PL.t('{p}% concluído', { p: PL.pct(td, tf) }) : 'nenhuma ainda' },
        { r: 'Convidados', v: conf + '/' + conv, s: 'confirmados' }
      ]);
      html += '<div class="g2"><section class="card"><h2>Próximas tarefas <button type="button" class="btn leve peq" data-act="ir" data-to="tarefas">Ver todas</button></h2>' +
        (prox.length ? '<ul class="chk">' + prox.map(function (x) {
          var atras = x.prazo && x.prazo < hoje;
          return '<li>' + U.chk('tarefas', x.id, 'ok', x.ok, 'Concluída') + '<div class="txt" style="padding:4px 6px">' + e(x.t) + '<small style="padding:0">' + (x.prazo ? PL.dataBR(x.prazo) : 'sem prazo') + '</small></div>' + (atras ? '<span class="chip erro">Atrasada</span>' : '') + '</li>';
        }).join('') + '</ul>' : U.vazio('Sem tarefas pendentes. Em Tarefas e prazos dá para gerar o cronograma de 12 meses.')) + '</section>' +
        '<section class="card"><h2>Pagamentos a vencer <button type="button" class="btn leve peq" data-act="ir" data-to="financeiro">Financeiro</button></h2>' +
        (venc.length ? '<ul class="chk">' + venc.map(function (g) {
          var atras = g.venc < hoje;
          return '<li><div class="txt" style="padding:4px 0">' + e(g.desc || g.cat) + '<small style="padding:0">' + e(PL.t('{cat} · vence {d}', { cat: PL.t(g.cat), d: PL.dataBR(g.venc) })) + '</small></div><b style="font-variant-numeric:tabular-nums">' + PL.brl(PL.num(g.valor) - PL.num(g.pago)) + '</b>' + (atras ? '<span class="chip erro">Vencido</span>' : '') + '</li>';
        }).join('') + '</ul>' : U.vazio('Nenhum pagamento com vencimento marcado.')) + '</section></div>';
      return html;
    }
  });

  PL.mod('perfil', {
    titulo: 'Meu perfil', icone: 'user',
    render: function () {
      var p = PL.s.perfil, s = PL.s;
      var ini = [p.noiva, p.noivo].filter(Boolean).map(function (n) { return n.trim().charAt(0).toUpperCase(); }).join('&');
      var dias = p.data ? Math.ceil((new Date(p.data + 'T12:00:00') - new Date(PL.hoje() + 'T12:00:00')) / 864e5) : null;
      var tf = s.tarefas.length, td = s.tarefas.filter(function (x) { return x.ok; }).length;
      var conf = s.convidados.filter(function (x) { return x.status === 'Confirmado'; }).length;
      var linha = function (ic, rot, ctrl, extra) { return '<div class="pf-linha' + (extra || '') + '"><span class="pf-ic">' + PL.ic(ic) + '</span><span class="pf-rot">' + rot + '</span><span class="pf-ctrl">' + ctrl + '</span></div>'; };
      var acao = function (act, ic, rot, cls) { return '<button type="button" class="pf-linha pf-acao' + (cls ? ' ' + cls : '') + '" data-act="' + act + '"><span class="pf-ic">' + PL.ic(ic) + '</span><span class="pf-rot">' + rot + '</span><span class="pf-seta">' + PL.ic('baixo') + '</span></button>'; };
      var html = '<section class="pf-topo">' +
        '<label class="pf-avatar' + (p.fotoPerfil ? ' tem-foto' : '') + '" title="Trocar a foto de perfil" aria-label="Trocar a foto de perfil">' +
          (p.fotoPerfil ? '<img src="' + e(p.fotoPerfil) + '" alt="">' : (ini ? e(ini) : PL.ic('taca'))) +
          '<span class="pf-avatar-cam">' + PL.ic('foto') + '</span><input type="file" accept="image/*" data-arquivo="perfil" hidden></label>' +
        (p.fotoPerfil ? '<button type="button" class="pf-avatar-tirar" data-act="tirarFotoPerfil">Tirar foto</button>' : '') +
        '<h1 class="pf-nome">' + e(PL.casal()) + '</h1>' +
        (PL.conta ? '<p class="pf-email">' + e(PL.conta.email) + '</p>' : '') +
        '<div class="pf-chips">' + (p.data ? '<span class="chip acc">' + PL.ic('cal') + PL.dataLonga(p.data) + '</span>' : '<span class="chip">' + PL.ic('cal') + 'Defina a data abaixo</span>') + (p.cidade ? '<span class="chip">' + e(p.cidade) + '</span>' : '') + '</div>' +
        '<div class="pf-stats">' +
          '<div><b>' + (dias == null ? '–' : dias > 0 ? dias : 0) + '</b><span>' + (dias === 1 ? 'dia para o casamento' : 'dias para o casamento') + '</span></div>' +
          '<div><b>' + PL.pct(td, tf) + '%</b><span>das tarefas feitas</span></div>' +
          '<div><b>' + conf + '</b><span>' + (conf === 1 ? 'convidado confirmado' : 'convidados confirmados') + '</span></div>' +
        '</div></section>';
      /* mural de inspiração entre o cartão do casal e os dados: as fotos mais recentes, em faixa que rola para o lado */
      var mural = (s.moodboard || []).filter(function (x) { return x.src; }).slice(-12).reverse();
      html += '<section class="card pf-mural pf-sem-titulo">' +
        (mural.length
          ? '<div class="pf-mural-fotos">' + mural.map(function (x) { return '<button type="button" data-act="ir" data-to="moodboard" aria-label="Abrir o mural"><img src="' + e(x.src) + '" alt="" loading="lazy"></button>'; }).join('') + '</div>' +
            '<button type="button" class="pf-mural-ver" data-act="ir" data-to="moodboard">Ver o mural completo' + PL.ic('baixo') + '</button>'
          : '<button type="button" class="pf-mural-vazio" data-act="ir" data-to="moodboard"><span class="pf-ic">' + PL.ic('foto') + '</span><span><b>Monte o mural de vocês</b><small>Guarde as referências de vestido, decoração, flores e bolo.</small></span>' + PL.ic('baixo') + '</button>') +
        '</section>';
      var auto = (MOEDAS.filter(function (m) { return m[0] === PL.moedaPais; })[0] || [PL.moedaPais, PL.moedaPais])[1];
      var temaAt = D.temas.filter(function (x) { return x.id === (p.tema || 'roxo'); })[0] || D.temas[0];
      html += '<section class="card pf-grupo pf-pref pf-sem-titulo">' +
        /* foto da contagem em destaque, com o botão Trocar por cima */
        '<div class="pf-capa2"' + U.heroFoto() + '><div class="pf-capa2-txt"><small>Foto da contagem</small><b>' + e(PL.casal()) + '</b></div>' +
          '<div class="pf-capa2-bts">' + (p.fotoCapa ? '<button type="button" class="pf-capa2-bt sec" data-act="capaPadrao">Usar a padrão</button>' : '') +
          '<label class="pf-capa2-bt">' + PL.ic('foto') + 'Trocar<input type="file" accept="image/*" data-arquivo="capa" hidden></label></div></div>' +
        /* cor do planner: a linha inteira abre as opções */
        '<button type="button" class="pf-linha pf-acao pf-tema" data-act="trocarTema"><span class="pf-ic pf-cor-atual" aria-hidden="true"><i style="background:' + temaAt.cor + '"></i></span>' +
          '<span class="pf-rot">Cor do planner</span><span class="pf-valor">' + e(temaAt.nome) + '<em>Trocar Tema</em></span><span class="pf-seta">' + PL.ic('baixo') + '</span></button>' +
        linha('din', 'Moeda', U.sel('perfil', '', 'moeda', p.moeda || '', [['', 'Automática: ' + auto]].concat(MOEDAS), 'Moeda')).replace(/<span class="pf-ic">[\s\S]*?<\/span>/, '<span class="pf-ic pf-bandeira" aria-hidden="true">' + (BANDEIRAS[PL.moeda()] || '\uD83C\uDF0E') + '</span>') + '</section>';
      html += '<section class="card pf-grupo pf-sem-titulo">' +
        linha('user', 'Nome da noiva', U.inp('perfil', '', 'noiva', p.noiva, { ph: 'Digite o nome' })) +
        linha('user', 'Nome do noivo', U.inp('perfil', '', 'noivo', p.noivo, { ph: 'Digite o nome' })) +
        linha('cal', 'Data do casamento', U.inp('perfil', '', 'data', p.data, { tipo: 'date' })) +
        linha('din', 'Orçamento total (' + PL.simbolo() + ')', U.inp('perfil', '', 'orcamento', p.orcamento, { n: 1, ph: '0,00' })) + '</section>';
      if (PL.conta) html += compartilhar();
      html += '<h2 class="pf-titulo">Ajuda</h2><section class="card pf-grupo">' + acao('suporte', 'ajuda', 'Falar com o suporte') + '</section>';
      html += '<section class="card pf-grupo">' + (PL.conta ? acao('sair', 'user', 'Sair da conta') : '') + acao('zerar', 'lixo', 'Apagar tudo', 'pf-perigo') + '</section>';
      return '<div class="pf">' + html + '</div>';
    }
  });
  /* bandeira do país de cada moeda (no lugar do ícone da linha Moeda) */
  var BANDEIRAS = { BRL: '🇧🇷', USD: '🇺🇸', EUR: '🇪🇺', GBP: '🇬🇧', JPY: '🇯🇵', CAD: '🇨🇦', AUD: '🇦🇺', MXN: '🇲🇽', ARS: '🇦🇷', CLP: '🇨🇱', CHF: '🇨🇭' };
  var MOEDAS = [['BRL', 'Real (R$)'], ['USD', 'Dólar americano (US$)'], ['EUR', 'Euro (€)'], ['GBP', 'Libra esterlina (£)'], ['JPY', 'Iene (¥)'], ['CAD', 'Dólar canadense (CA$)'], ['AUD', 'Dólar australiano (A$)'], ['MXN', 'Peso mexicano (MX$)'], ['ARS', 'Peso argentino (ARS)'], ['CLP', 'Peso chileno (CLP)'], ['CHF', 'Franco suíço (CHF)']];

  function compartilhar() {
    var c = PL.conta;
    if (!c.dono) return '<h2 class="pf-titulo">Planner compartilhado</h2><section class="card pf-bloco"><p>' + PL.t('Você está editando o planner de <b>{email}</b>. O que você muda aparece para os dois.', { email: e(c.donoEmail || PL.t('outra conta')) }) + '</p></section>';
    var m = c.membros || [];
    return '<h2 class="pf-titulo">Compartilhar o planner</h2><section class="card pf-bloco">' +
      (m.length ? '<ul class="chk" style="margin-bottom:6px">' + m.map(function (x) { return '<li><div class="txt" style="padding:4px 6px">' + e(x) + '</div><button type="button" class="ic" data-act="tirarMembro" data-email="' + e(x) + '" aria-label="Parar de compartilhar">' + PL.ic('lixo') + '</button></li>'; }).join('') + '</ul>' : '') +
      '<form class="add-linha" data-form="membro"><input name="email" type="email" placeholder="email@exemplo.com" aria-label="E-mail para compartilhar" required><button class="btn leve" type="submit">' + PL.ic('mais') + 'Compartilhar</button></form></section>';
  }
  PL.forms.membro = function (d) {
    var em = (d.email || '').toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { PL.toast('Esse e-mail não parece válido.'); return false; }
    if (em === (PL.conta.email || '').toLowerCase()) { PL.toast('Esse já é o seu e-mail.'); return false; }
    var m = (PL.conta.membros || []).slice(); if (m.indexOf(em) < 0) m.push(em);
    PL.salvarMembros(m).then(function () { PL.render(true); PL.toast(PL.t('Compartilhado com {email}.', { email: em })); }, function () { PL.toast('Não deu para compartilhar agora. Confira a internet.'); });
    return false;
  };
  PL.acoes.tirarMembro = function (d) {
    var m = (PL.conta.membros || []).filter(function (x) { return x !== d.email; });
    PL.salvarMembros(m).then(function () { PL.render(true); PL.toast('Compartilhamento removido.'); }, function () { PL.toast('Não deu para remover agora.'); });
  };
  PL.acoes.tema = function (d) { PL.s.perfil.tema = d.tema; PL.salvar(); PL.render(true); var f = document.querySelector('.folha-tema'); if (f) fecharTema(f); };
  /* janela de baixo com as cores disponíveis */
  function fecharTema(f) { f.classList.remove('in'); setTimeout(function () { f.remove(); }, 300); }
  PL.acoes.trocarTema = function () {
    if (document.querySelector('.folha-tema')) return;
    var atual = PL.s.perfil.tema || 'roxo', f = document.createElement('div');
    f.className = 'folha-tema';
    f.innerHTML = '<div class="ft-caixa" role="dialog" aria-modal="true" aria-label="Trocar Tema"><div class="ft-puxa"></div><h3>Trocar Tema</h3>' +
      '<div class="ft-cores">' + D.temas.map(function (t) {
        return '<button type="button" data-act="tema" data-tema="' + t.id + '" class="' + (t.id === atual ? 'on' : '') + '"><i style="background:' + t.cor + '"></i><span>' + e(t.nome) + '</span></button>';
      }).join('') + '</div></div>';
    document.body.appendChild(f);
    requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add('in'); }); });
    f.addEventListener('click', function (ev) { if (ev.target === f) fecharTema(f); });
  };
  document.addEventListener('keydown', function (ev) { var f = document.querySelector('.folha-tema'); if (f && ev.key === 'Escape') fecharTema(f); });
  PL.acoes.backup = function () {
    PL.baixar('planner-checklove-' + PL.hoje() + '.json', JSON.stringify(PL.s), 'application/json');
  };
  PL.acoes.zerar = function () {
    if (!window.confirm(PL.t('Apagar todos os dados do planner neste navegador? Faça um backup antes, se quiser guardar.'))) return;
    PL.s = PL.novo(); PL.salvar(true); PL.render(); PL.toast('Planner zerado.');
  };
  PL.acoes.exemplo = function () {
    if (!window.confirm(PL.t('Isso substitui os dados atuais por dados de exemplo. Continuar?'))) return;
    PL.s = PL.exemplo(); PL.salvar(true); PL.ir('inicio'); PL.toast('Exemplo carregado. Use "Apagar tudo" no perfil para começar do zero.');
  };
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (el.getAttribute('data-arquivo') !== 'backup' || !el.files[0]) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var s = JSON.parse(r.result); if (!s || !s.perfil) throw new Error();
        PL.s = s; PL.salvar(true); location.reload();
      } catch (x) { PL.toast('Esse arquivo não é um backup do planner.'); }
    };
    r.readAsText(el.files[0]);
  });

  /* ============ PLANEJAMENTO ============ */
  PL.grupo('Planejamento');

  /* ícone de cada categoria de gasto */
  function icCat(c) {
    c = (c || '').toLowerCase();
    if (/local|cerimonial|assessoria/.test(c)) return 'casa';
    if (/buffet|bebida|bolo|doce|bem-casado/.test(c)) return 'taca';
    if (/foto|filmagem/.test(c)) return 'foto';
    if (/dj|banda|atra/.test(c)) return 'musica';
    if (/vestido|traje|cabelo|maquiagem|noiva/.test(c)) return 'user';
    if (/decora|flores/.test(c)) return 'gota';
    if (/convite|papelaria|cart/.test(c)) return 'carta';
    if (/lua de mel|transporte|núpcias/.test(c)) return 'aviao';
    if (/alian|lembran/.test(c)) return 'presente';
    return 'din';
  }
  PL.mod('financeiro', {
    titulo: 'Financeiro', icone: 'din',
    render: function () {
      var s = PL.s, t = totaisGastos(), orc = PL.num(s.perfil.orcamento), disp = orc - t.prev, acima = orc && disp < 0;
      var filtro = PL.temp.finFiltro || 'tudo';
      var html = U.cab('Planejamento', 'Controle <i>financeiro</i>');
      /* destaque: disponível, orçamento e gráfico */
      var base = Math.max(orc, t.prev) || 1, C = 2 * Math.PI * 52, off = 0;
      var partes = [[t.pago, 'var(--ok)'], [t.falta, 'var(--azul)']];
      /* contorno roxo fino só por fora do conjunto (sem linha entre o verde e o azul) */
      var tot = Math.min(C, (t.pago + t.falta) / base * C);
      var arcos = (tot > 0 ? '<circle cx="70" cy="70" r="52" fill="none" stroke="var(--acc)" stroke-width="16" stroke-linecap="' + (tot < C - 1 ? 'round' : 'butt') + '" stroke-dasharray="' + tot.toFixed(2) + ' ' + (C - tot + 0.01).toFixed(2) + '" transform="rotate(-90 70 70)"/>' : '') +
        partes.map(function (x) { var l = Math.min(x[0] / base * C, C - off); var a = l > 0 ? '<circle cx="70" cy="70" r="52" fill="none" stroke="' + x[1] + '" stroke-width="13" stroke-linecap="butt" stroke-dasharray="' + l.toFixed(2) + ' ' + (C - l).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 70 70)"/>' : ''; off += l; return a; }).join('');
      /* pontas arredondadas só no começo e no fim do conjunto; entre as cores o traço é reto */
      var usadas = partes.filter(function (x) { return x[0] > 0; });
      if (usadas.length && tot < C - 1) {
        var ponta = function (pos, cor) { return '<circle cx="70" cy="70" r="52" fill="none" stroke="' + cor + '" stroke-width="13" stroke-linecap="round" stroke-dasharray="0.01 ' + C.toFixed(2) + '" stroke-dashoffset="' + (-pos).toFixed(2) + '" transform="rotate(-90 70 70)"/>'; };
        arcos += ponta(0, usadas[0][1]) + ponta(tot - 0.01, usadas[usadas.length - 1][1]);
      }
      html += '<section class="fin-hero">' +
        '<div class="fin-topo"><div class="fin-orc"><span>' + (acima ? 'Acima do orçamento' : 'Disponível') + '</span><b class="' + (acima ? 'erro' : '') + '">' + PL.brl(Math.abs(disp)) + '</b>' +
          '<small>' + (orc ? 'de ' + PL.brl(orc) + ' de orçamento' : 'Defina o orçamento') + '</small></div>' +
          '<button type="button" class="fin-lapis" data-act="editarOrc" aria-label="Editar o orçamento">' + PL.ic('lapis') + '</button></div>' +
        '<div class="fin-rosca"><svg viewBox="0 0 140 140" role="img" aria-label="Pago e a pagar"><circle cx="70" cy="70" r="52" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="14"/>' + arcos + '</svg>' +
          '<div class="fin-rosca-c"><b>' + PL.pct(t.pago, t.prev) + '%</b><span>pago</span></div></div>' +
        '<div class="fin-trio"><div><i style="background:var(--acc)"></i><span>Previsto</span><b>' + PL.brl(t.prev) + '</b></div>' +
          '<div><i style="background:var(--ok)"></i><span>Pago</span><b>' + PL.brl(t.pago) + '</b></div>' +
          '<div><i style="background:var(--azul)"></i><span>A pagar</span><b>' + PL.brl(t.falta) + '</b></div></div>' +
        '</section>';
      /* atalhos */
      html += '<div class="fin-atalhos">' +
        '<button type="button" class="' + (PL.temp.finAdd ? 'on' : '') + '" data-act="finAdd"><span>' + PL.ic('mais') + '</span>Adicionar gasto</button>' +
        '<button type="button" data-act="ir" data-to="fornecedores"><span>' + PL.ic('forn') + '</span>Fornecedores</button>' +
        '<button type="button" data-act="editarOrc"><span>' + PL.ic('lapis') + '</span>Editar orçamento</button></div>';
      if (PL.temp.finAdd || !s.gastos.length) html += '<section class="card fin-novo"><h2>Novo gasto</h2>' + U.form('gasto', [
        U.f('cat', 'Categoria', { opts: D.gastos }), U.f('desc', 'Descrição', { ph: 'Ex.: nome do fornecedor' }),
        U.f('valor', 'Valor total (' + PL.simbolo() + ')', { n: 1, ph: '0,00' }), U.f('pago', 'Já pago (' + PL.simbolo() + ')', { n: 1, ph: '0,00' }), U.f('venc', 'Próximo vencimento', { tipo: 'date' })
      ]) + '</section>';
      if (!s.gastos.length) return html + '<section class="card">' + U.vazio('Nenhum gasto ainda. Comece pelo local e pelo buffet, que costumam ser os maiores.') + '</section>';
      /* lista estilo extrato */
      var lista = s.gastos.filter(function (g) { var st = statusGasto(g)[0]; return filtro === 'tudo' || (filtro === 'pago' ? st === 'Pago' : st !== 'Pago'); });
      html += '<section class="card fin-lista"><div class="fin-lista-cab"><h2>Gastos</h2><div class="fin-filtro">' +
        [['tudo', 'Tudo'], ['pago', 'Pago'], ['apagar', 'A pagar']].map(function (f) { return '<button type="button" data-act="finFiltro" data-f="' + f[0] + '" class="' + (filtro === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + '</div></div>' +
        (lista.length ? lista.map(function (g) {
          var st = statusGasto(g), falta = Math.max(0, PL.num(g.valor) - PL.num(g.pago)), aberto = PL.temp.finAberto === g.id;
          return '<details class="fin-item"' + (aberto ? ' open' : '') + ' data-id="' + g.id + '"><summary><span class="fin-ic">' + PL.ic(icCat(g.cat)) + '</span>' +
            '<span class="fin-tx"><b>' + e(g.desc || g.cat) + '</b><small>' + e(g.desc ? g.cat : '') + (g.venc ? (g.desc ? ' · ' : '') + 'vence ' + PL.dataBR(g.venc) : '') + '</small></span>' +
            '<span class="fin-vl"><b>' + PL.brl(PL.num(g.valor)) + '</b><span class="chip ' + st[1] + '">' + st[0] + '</span></span></summary>' +
            '<div class="fin-edit">' + U.campo('Categoria', U.sel('gastos', g.id, 'cat', g.cat, D.gastos, 'Categoria')) + U.campo('Descrição', U.inp('gastos', g.id, 'desc', g.desc, { aria: 'Descrição' })) +
              U.campo('Valor total', U.inp('gastos', g.id, 'valor', g.valor, { n: 1, aria: 'Valor' })) + U.campo('Já pago', U.inp('gastos', g.id, 'pago', g.pago, { n: 1, aria: 'Pago' })) +
              U.campo('Vencimento', U.inp('gastos', g.id, 'venc', g.venc, { tipo: 'date', aria: 'Vencimento' })) +
              '<div class="fin-edit-pe"><span>Falta pagar <b>' + PL.brl(falta) + '</b></span>' + U.del('gastos', g.id) + '</div></div></details>';
        }).join('') : U.vazio(filtro === 'pago' ? 'Nenhum gasto pago por completo ainda.' : 'Nada a pagar. Tudo quitado!')) +
        '</section>';
      html += '<section class="card"><h2>Por categoria</h2>' + porCategoria() + '</section>';
      return html;
    }
  });
  PL.acoes.finFiltro = function (d) { PL.temp.finFiltro = d.f; PL.render(true); };
  PL.acoes.finAdd = function () { PL.temp.finAdd = !PL.temp.finAdd; PL.render(true); if (PL.temp.finAdd) setTimeout(function () { var f = document.querySelector('.fin-novo'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); };
  document.addEventListener('toggle', function (ev) { var d = ev.target; if (!d.classList || !d.classList.contains('fin-item')) return; if (d.open) PL.temp.finAberto = d.getAttribute('data-id'); else if (PL.temp.finAberto === d.getAttribute('data-id')) PL.temp.finAberto = null; }, true);
  function porCategoria() {
    var m = {}; PL.s.gastos.forEach(function (g) { m[g.cat] = (m[g.cat] || 0) + PL.num(g.valor); });
    var arr = Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 7), max = arr.length ? arr[0][1] : 1;
    if (!arr.length) return U.vazio('Os gastos aparecem aqui por categoria.');
    return '<div style="display:flex;flex-direction:column;gap:9px">' + arr.map(function (x) {
      return '<div><div class="lin" style="font-size:13px"><span>' + e(x[0]) + '</span><span class="esp"></span><b style="font-variant-numeric:tabular-nums">' + PL.brl(x[1]) + '</b></div><div class="barra" style="margin-top:4px"><i style="width:' + Math.max(3, x[1] / max * 100) + '%"></i></div></div>';
    }).join('') + '</div>';
  }
  /* editar o orçamento direto no card de Finanças */
  PL.acoes.editarOrc = function (d, el) {
    var k = el.closest('.kpi') || document.querySelector('.fin-orc'); if (!k || k.querySelector('.kpi-orc-form')) return;
    if (k.classList.contains('fin-orc')) k.scrollIntoView({ behavior: 'smooth', block: 'center' });
    var orc = PL.num(PL.s.perfil.orcamento);
    k.innerHTML = '<span>Orçamento (' + e(PL.simbolo()) + ')</span><form class="kpi-orc-form"><input inputmode="decimal" autocomplete="off" aria-label="Valor do orçamento" placeholder="0,00" value="' + (orc ? e(String(orc).replace('.', ',')) : '') + '">' +
      '<div class="kpi-orc-bt"><button type="button" class="btn sec peq" data-orc="cancelar">Cancelar</button><button type="submit" class="btn peq">Salvar</button></div></form>';
    var f = k.querySelector('form'), i = f.querySelector('input'); i.focus(); i.select();
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      PL.s.perfil.orcamento = PL.num(i.value) || 0; PL.salvar(); PL.render(); PL.toast('Orçamento atualizado.');
    });
    f.querySelector('[data-orc="cancelar"]').addEventListener('click', function () { PL.render(); });
    i.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') PL.render(); });
  };
  PL.forms.gasto = function (d) {
    if (!d.desc && !d.valor) { PL.toast('Preencha a descrição ou o valor.'); return false; }
    PL.add('gastos', { cat: d.cat, desc: d.desc, valor: PL.num(d.valor), pago: PL.num(d.pago), venc: d.venc });
    PL.temp.finAdd = false;
  };
  PL.acoes.csvGastos = function () {
    PL.csv('gastos-casamento', ['Categoria', 'Descrição', 'Valor', 'Pago', 'Falta', 'Vencimento', 'Status'], PL.s.gastos.map(function (g) {
      return [g.cat, g.desc, PL.dec(PL.num(g.valor)), PL.dec(PL.num(g.pago)), PL.dec(Math.max(0, PL.num(g.valor) - PL.num(g.pago))), PL.dataBR(g.venc), statusGasto(g)[0]];
    }));
  };

  var STATUS_FORN = ['Pesquisando', 'Orçamento pedido', 'Negociando', 'Contratado', 'Descartado'];
  PL.mod('fornecedores', {
    titulo: 'Fornecedores', icone: 'forn',
    render: function () {
      var f = PL.s.fornecedores, n = function (st) { return f.filter(function (x) { return x.status === st; }).length; };
      var html = U.cab('Planejamento', 'Gestão de <i>fornecedores</i>', 'Contatos, valores e o andamento de cada um. Dá para copiar a lista e mandar para quem vai coordenar o dia.',
        [U.btn('copiarForn', 'Copiar lista', 'copiar'), U.btnPrint()]);
      html += U.kpis([{ r: 'Fornecedores', v: f.length }, { r: 'Contratados', v: n('Contratado'), cls: 'ok' }, { r: 'Negociando', v: n('Negociando') + n('Orçamento pedido'), cls: 'alerta' }, { r: 'Pesquisando', v: n('Pesquisando') }]);
      html += '<section class="card"><h2>Adicionar fornecedor</h2>' + U.form('forn', [
        U.f('cat', 'Categoria', { opts: D.fornecedores.concat(['Celebrante', 'Convites e papelaria', 'Transporte', 'Outro']) }), U.f('nome', 'Nome', { req: true }),
        U.f('contato', 'Telefone ou WhatsApp'), U.f('valor', 'Valor (' + PL.simbolo() + ')', { n: 1, ph: '0,00' }), U.f('status', 'Status', { opts: STATUS_FORN }), U.f('contrato', 'Link do contrato', { tipo: 'url', ph: 'https://drive.google.com/...' }), U.f('obs', 'Observações', { cls: 'largo' })
      ]) + '<p class="nota" style="margin-top:10px">Ao marcar um fornecedor como <b>Contratado</b> com valor, o gasto entra sozinho no financeiro.</p>' +
        '<details class="nota" style="margin-top:8px"><summary style="cursor:pointer;font-weight:600">Como guardar os contratos no Google Drive</summary><ol class="passos" style="margin-top:10px"><li>Crie uma pasta "Casamento" no Drive e, dentro dela, "Contratos".</li><li>Salve cada contrato em PDF com o nome do fornecedor.</li><li>Clique com o botão direito no arquivo, em Compartilhar e em Copiar link.</li><li>Cole o link no fornecedor.</li></ol></details></section>';
      if (!f.length) return html + '<section class="card">' + U.vazio('Nenhum fornecedor ainda.') + '</section>';
      html += '<section class="card"><h2>Lista</h2><div class="tabela"><table class="tb"><thead><tr><th>Categoria</th><th>Nome</th><th>Contato</th><th class="num">Valor</th><th>Status</th><th>Contrato</th><th>Observações</th><th></th></tr></thead><tbody>' +
        f.map(function (x) {
          return '<tr><td style="min-width:140px">' + U.inp('fornecedores', x.id, 'cat', x.cat, { r: 0, aria: 'Categoria' }) + '</td><td style="min-width:150px">' + U.inp('fornecedores', x.id, 'nome', x.nome, { r: 0, aria: 'Nome' }) + '</td>' +
            '<td style="min-width:140px">' + U.inp('fornecedores', x.id, 'contato', x.contato, { r: 0, aria: 'Contato' }) + '</td><td class="num" style="min-width:110px">' + U.inp('fornecedores', x.id, 'valor', x.valor, { n: 1, aria: 'Valor' }) + '</td>' +
            '<td style="min-width:150px">' + U.sel('fornecedores', x.id, 'status', x.status, STATUS_FORN, 'Status') + '</td>' +
            '<td style="min-width:190px"><div class="lin" style="gap:4px;flex-wrap:nowrap">' + U.inp('fornecedores', x.id, 'contrato', x.contrato, { tipo: 'url', ph: 'Link', aria: 'Link do contrato' }) + (/^https?:\/\//i.test(x.contrato || '') ? '<a class="ic mov" href="' + e(x.contrato) + '" target="_blank" rel="noopener" aria-label="Abrir contrato" title="Abrir contrato">' + PL.ic('link') + '</a>' : '') + '</div></td><td style="min-width:180px">' + U.inp('fornecedores', x.id, 'obs', x.obs, { r: 0, aria: 'Observações' }) + '</td><td>' + U.del('fornecedores', x.id) + '</td></tr>';
        }).join('') + '</tbody></table></div></section>';
      return html;
    }
  });
  PL.forms.forn = function (d) { var f = PL.add('fornecedores', { cat: d.cat, nome: d.nome, contato: d.contato, valor: PL.num(d.valor), status: d.status, obs: d.obs, contrato: d.contrato }); sincGasto(f); };
  /* fornecedor contratado vira gasto no financeiro, ligado pelo id */
  var MAPA_CAT = { 'Vestido': 'Vestido e acessórios', 'Outro': 'Outros' };
  function sincGasto(f) {
    if (!f || f.status !== 'Contratado' || !(PL.num(f.valor) > 0)) return;
    var g = PL.s.gastos.find(function (x) { return x.forn === f.id; });
    if (g) { g.valor = PL.num(f.valor); return; }
    var cat = D.gastos.indexOf(f.cat) >= 0 ? f.cat : (MAPA_CAT[f.cat] || 'Outros');
    PL.s.gastos.push({ id: PL.uid(), cat: cat, desc: f.nome, valor: PL.num(f.valor), pago: 0, venc: '', forn: f.id });
    PL.salvar();
    setTimeout(function () { PL.toast(PL.t('Gasto de {nome} criado no financeiro.', { nome: f.nome || PL.t('fornecedor') }), 'Ver', 'irFin'); }, 50);
  }
  PL.acoes.irFin = function () { PL.ir('financeiro'); };
  PL.aoMudar = function (p, id, campo, o) {
    if (p === 'fornecedores' && (campo === 'status' || campo === 'valor')) sincGasto(o);
    if (p === 'gastos' && campo === 'valor' && o.forn) { var f = PL.alvo('fornecedores', o.forn); if (f) f.valor = o.valor; }
  };
  PL.acoes.copiarForn = function () {
    var txt = PL.t('Fornecedores') + ' · ' + PL.casal() + (PL.s.perfil.data ? ' · ' + PL.dataBR(PL.s.perfil.data) : '') + '\n\n' +
      PL.s.fornecedores.filter(function (x) { return x.status !== 'Descartado'; }).map(function (x) { return PL.t(x.cat) + ': ' + x.nome + (x.contato ? ' · ' + x.contato : '') + ' (' + PL.t(x.status) + ')'; }).join('\n');
    PL.copiar(txt);
  };
  PL.acoes.csvForn = function () {
    PL.csv('fornecedores-casamento', ['Categoria', 'Nome', 'Contato', 'Valor', 'Status', 'Contrato', 'Observações'], PL.s.fornecedores.map(function (x) { return [x.cat, x.nome, x.contato, PL.dec(PL.num(x.valor)), x.status, x.contrato || '', x.obs]; }));
  };

  /* aba Agenda do dia removida a pedido do usuário (os dados antigos continuam salvos em PL.s.agenda) */

  PL.mod('tarefas', {
    titulo: 'Tarefas e prazos', icone: 'tarefa', menu: 'Tarefas',
    render: function () {
      var t = PL.s.tarefas, hoje = PL.hoje(), ordem = { Alta: 0, 'Média': 1, Baixa: 2 };
      var pend = t.filter(function (x) { return !x.ok; }).sort(function (a, b) { return (a.prazo || '9999').localeCompare(b.prazo || '9999') || (ordem[a.prio] - ordem[b.prio]); });
      var feitas = t.filter(function (x) { return x.ok; });
      var atras = pend.filter(function (x) { return x.prazo && x.prazo < hoje; }).length;
      var html = U.cab('Planejamento', 'Tarefas e <i>prazos</i>', 'Gere o cronograma de 12 meses com os prazos calculados pela data do casamento, e acrescente o que for de vocês.', [U.btnPrint()]);
      html += U.kpis([{ r: 'Pendentes', v: pend.length }, { r: 'Atrasadas', v: atras, cls: atras ? 'erro' : '' }, { r: 'Concluídas', v: feitas.length, cls: 'ok' }]);
      var gerado = PL.s.cronoGerado && t.some(function (x) { return x.grupo; });
      if (gerado) html += '<section class="card"><h2>Cronograma de 12 meses ' + U.btn('ajustarCrono', 'Ajustar prazos à data', 'cal', 'leve peq') + '</h2>' + U.prog(feitas.length, t.length) + '</section>';
      else html += '<section class="card"><h2>Cronograma de 12 meses</h2><p class="nota" style="margin-bottom:12px">' + PL.esc(PL.t('Cria {n} tarefas, do "12 meses antes" até o grande dia, com o prazo de cada uma calculado a partir da data do casamento. Se faltar menos de um ano, os prazos são distribuídos entre hoje e o casamento, na mesma ordem.', { n: D.cronograma.reduce(function (n, g) { return n + g[1].length; }, 0) })) + '</p>' +
        U.btn('gerarCrono', PL.s.cronoGerado ? 'Gerar de novo' : 'Gerar tarefas do cronograma', 'cal', 'leve') + (t.length ? '<div style="margin-top:12px">' + U.prog(feitas.length, t.length) + '</div>' : '') + '</section>';
      html += '<section class="card"><h2>Nova tarefa</h2>' + U.form('tarefa', [U.f('t', 'Tarefa', { req: true, cls: 'largo' }), U.f('prazo', 'Prazo', { tipo: 'date' }), U.f('prio', 'Prioridade', { opts: ['Média', 'Alta', 'Baixa'] })]) + '</section>';
      html += t.length ? porMes(t, hoje, ordem) : '<section class="card">' + U.vazio('Nada pendente.') + '</section>';
      var pap = PL.s.papelaria, todos = pap.pre.concat(pap.cer, pap.festa), ok = function (a) { return a.filter(function (x) { return x.ok; }).length; };
      html += '<section class="card"><h2>Papelaria <small>' + ok(todos) + '/' + todos.length + '</small></h2><p class="nota" style="margin-bottom:12px">Do save the date às tags das lembrancinhas, separado por momento.</p><div class="g3">' +
        [['pre', 'Antes do casamento'], ['cer', 'Cerimônia'], ['festa', 'Festa e recepção']].map(function (g) { return '<div><h3 style="font-size:14px;color:var(--tinta);margin-bottom:6px">' + g[1] + ' <span class="nota">' + ok(pap[g[0]]) + '/' + pap[g[0]].length + '</span></h3>' + U.checklist('papelaria/' + g[0], pap[g[0]]) + '</div>'; }).join('') + '</div></section>';
      return html;
    }
  });
  /* um card por mês (pelo prazo), fechado; a setinha abre as tarefas do mês. A tarefa marcada fica no lugar. */
  var mesesAbertos = {};
  function porMes(t, hoje, ordem) {
    var grupos = {};
    t.forEach(function (x) { var k = x.prazo ? x.prazo.slice(0, 7) : 'sem'; (grupos[k] = grupos[k] || []).push(x); });
    return '<div class="meses">' + Object.keys(grupos).sort(function (a, b) { return a === 'sem' ? 1 : b === 'sem' ? -1 : a.localeCompare(b); }).map(function (k) {
      var arr = grupos[k].sort(function (a, b) { return (a.prazo || '').localeCompare(b.prazo || '') || (ordem[a.prio] - ordem[b.prio]); });
      var ok = arr.filter(function (x) { return x.ok; }).length, atr = arr.filter(function (x) { return !x.ok && x.prazo && x.prazo < hoje; }).length;
      var nome = k === 'sem' ? 'Sem prazo' : new Date(k + '-15T12:00:00').toLocaleDateString(PL.loc, { month: 'long', year: 'numeric' });
      nome = nome.charAt(0).toUpperCase() + nome.slice(1);
      var aberto = !!mesesAbertos[k];
      return '<section class="card mes' + (aberto ? ' aberto' : '') + '" data-mes="' + k + '">' +
        '<button type="button" class="mes-cab" data-act="mes" data-m="' + k + '" aria-expanded="' + aberto + '">' +
        '<span class="mes-nome">' + e(nome) + '</span>' +
        '<span class="mes-info">' + (atr ? '<span class="chip erro">' + atr + ' ' + (atr === 1 ? 'atrasada' : 'atrasadas') + '</span>' : ok === arr.length ? '<span class="chip ok">Concluído</span>' : '') +
        '<span class="nota">' + ok + '/' + arr.length + '</span><span class="mes-seta">' + PL.ic('baixo') + '</span></span></button>' +
        '<div class="mes-corpo">' + linhasTarefas(arr, hoje) + '</div></section>';
    }).join('') + '</div>';
  }
  PL.acoes.mes = function (d, el) {
    var card = el.closest('.mes'), abrir = !card.classList.contains('aberto');
    if (abrir) mesesAbertos[d.m] = 1; else delete mesesAbertos[d.m];
    card.classList.toggle('aberto', abrir); el.setAttribute('aria-expanded', abrir);
  };
  function linhasTarefas(arr, hoje) {
    return '<div class="tabela"><table class="tb"><thead><tr><th></th><th>Tarefa</th><th>Prazo</th><th>Prioridade</th><th></th><th></th></tr></thead><tbody>' + arr.map(function (x) {
      var atras = !x.ok && x.prazo && x.prazo < hoje;
      return '<tr class="' + (x.ok ? 'feito' : '') + '"><td style="width:36px">' + U.chk('tarefas', x.id, 'ok', x.ok, 'Concluída') + '</td><td style="min-width:220px">' + U.inp('tarefas', x.id, 't', x.t, { r: 0, aria: 'Tarefa' }) + (x.grupo && !x.ajustado ? '<small class="nota" style="padding:0 8px">' + e(x.grupo) + '</small>' : '') + '</td>' +
        '<td style="width:150px">' + U.inp('tarefas', x.id, 'prazo', x.prazo, { tipo: 'date', aria: 'Prazo' }) + '</td><td style="width:120px">' + U.sel('tarefas', x.id, 'prio', x.prio, ['Alta', 'Média', 'Baixa'], 'Prioridade') + '</td>' +
        '<td>' + (atras ? '<span class="chip erro">Atrasada</span>' : x.prio === 'Alta' && !x.ok ? '<span class="chip alerta">Alta</span>' : '') + '</td><td>' + U.del('tarefas', x.id) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  PL.forms.tarefa = function (d) { PL.add('tarefas', { t: d.t, prazo: d.prazo, prio: d.prio, ok: false }); };
  /* Com 12 meses ou mais até o casamento, cada etapa vence "N meses antes". Com menos, as etapas
     mensais são distribuídas por igual entre hoje e 1 mês antes do casamento (ou 1 semana antes, se
     faltar pouco), na mesma ordem. Última semana e véspera ficam como estão. */
  function prazosCrono(data) {
    var DIA = 864e5, base = new Date(data + 'T12:00:00'), hoje = new Date(PL.hoje() + 'T12:00:00');
    var umAno = new Date(base); umAno.setMonth(umAno.getMonth() - 12);
    var fim = new Date(base); fim.setMonth(fim.getMonth() - 1);
    if ((fim - hoje) / DIA < 14) fim = new Date(base.getTime() - 7 * DIA);
    var ajustar = hoje > umAno && fim > hoje, r = {};
    D.cronograma.forEach(function (g) {
      var d = new Date(base), m = g[0].match(/^(\d+) m/);
      if (m && ajustar) d = new Date(hoje.getTime() + Math.round((fim - hoje) * (13 - Number(m[1])) / 12 / DIA) * DIA);
      else if (m) d.setMonth(d.getMonth() - Number(m[1]));
      else if (/semana/i.test(g[0])) d.setDate(d.getDate() - 7);
      else d.setDate(d.getDate() - 1);
      r[g[0]] = { prazo: PL.iso(d), ajustado: !!(m && ajustar) };
    });
    return r;
  }
  /* recalcula só os prazos das tarefas do cronograma (ex.: mudou a data ou gerou com a regra antiga) */
  PL.acoes.ajustarCrono = function () {
    var data = PL.s.perfil.data;
    if (!data) { PL.toast('Coloque a data do casamento no perfil primeiro.'); PL.ir('perfil'); return; }
    var prazos = prazosCrono(data), n = 0;
    PL.s.tarefas.forEach(function (x) { var pz = x.grupo && prazos[x.grupo]; if (!pz) return; x.prazo = pz.prazo; if (pz.ajustado) x.ajustado = true; else delete x.ajustado; n++; });
    PL.salvar(); PL.render(true); PL.toast(n ? 'Prazos ajustados à data do casamento.' : 'Nenhuma tarefa do cronograma para ajustar.');
  };
  PL.acoes.gerarCrono = function () {
    var data = PL.s.perfil.data;
    if (!data) { PL.toast('Coloque a data do casamento no perfil primeiro.'); PL.ir('perfil'); return; }
    if (PL.s.cronoGerado && !window.confirm(PL.t('O cronograma já foi gerado. Gerar de novo acrescenta as tarefas outra vez. Continuar?'))) return;
    var prazos = prazosCrono(data);
    D.cronograma.forEach(function (g, i) {
      var pz = prazos[g[0]];
      g[1].forEach(function (t) { var x = { id: PL.uid(), t: PL.t(t), prazo: pz.prazo, prio: i >= 11 ? 'Alta' : 'Média', grupo: g[0], ok: false }; if (pz.ajustado) x.ajustado = true; PL.s.tarefas.push(x); });
    });
    PL.s.cronoGerado = true; PL.salvar(); PL.render(true); PL.toast('Cronograma criado.');
  };

})();
