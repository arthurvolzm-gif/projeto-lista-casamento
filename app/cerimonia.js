/* Planner LoveCheck: tela de entrada da Cerimônia, com as partes agrupadas por assunto.
   Dentro de cada parte aparecem só as abas do mesmo grupo e um "← Cerimônia" para voltar. */
(function () {
  'use strict';
  var PL = window.PL, U = PL.ui, e = PL.esc;

  PL.GRUPOS_CER = [
    { nome: 'Convidados', mods: ['convidados', 'padrinhos', 'convites'] },
    { nome: 'O dia', mods: ['cortejo', 'mesas', 'votos'] },
    { nome: 'Clima da festa', mods: ['playlist', 'eventos', 'moodboard'] },
    { nome: 'Vida a dois', mods: ['civil', 'enxoval', 'luamel'] }
  ];
  PL.grupoCer = function (id) { return PL.GRUPOS_CER.filter(function (g) { return !g.fora && g.mods.indexOf(id) >= 0; })[0] || null; };

  /* foto de fundo de cada card (coloque o arquivo em /img/cerimonia/ e o caminho aqui) */
  var FOTOS = {
    convidados: '/img/cerimonia/convidados.webp', padrinhos: '/img/cerimonia/padrinhos.webp', convites: '/img/cerimonia/convites.webp',
    cortejo: '/img/cerimonia/cortejo.webp', mesas: '/img/cerimonia/mesas.webp', votos: '/img/cerimonia/votos.webp',
    playlist: '/img/cerimonia/playlist.webp', eventos: '/img/cerimonia/eventos.webp', moodboard: '/img/cerimonia/mural.webp',
    civil: '/img/cerimonia/civil.webp', enxoval: '/img/bonus1-casa.webp', luamel: '/img/bonus-luamel.webp'
  };
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  /* resumo de cada parte, a partir do que já foi preenchido */
  function resumo(id) {
    var s = PL.s, c = s.convidados || [];
    if (id === 'convidados') {
      if (!c.length) return 'Comece a lista';
      var conf = c.filter(function (x) { return x.status === 'Confirmado'; }).length;
      return conf + ' de ' + c.length + ' confirmados';
    }
    if (id === 'padrinhos') return (s.padrinhos || []).length ? plural(s.padrinhos.length, 'padrinho', 'padrinhos') : 'Ninguém ainda';
    if (id === 'convites') {
      var vao = c.filter(function (x) { return x.status !== 'Não vai'; });
      if (!vao.length) return 'Sem convidados';
      return c.filter(function (x) { return x.convite; }).length + ' de ' + vao.length + ' entregues';
    }
    if (id === 'cortejo') return (s.cortejo || []).length ? plural(s.cortejo.length, 'pessoa na ordem', 'pessoas na ordem') : 'Monte a ordem';
    if (id === 'mesas') {
      var m = s.mesas || []; if (!m.length) return 'Nenhuma mesa';
      var sem = c.filter(function (x) { return x.status !== 'Não vai' && !x.mesa; }).length;
      return plural(m.length, 'mesa', 'mesas') + (sem ? ' · ' + sem + ' sem lugar' : '');
    }
    if (id === 'votos') {
      var v = s.votos || {}, n = [v.noiva, v.noivo].filter(function (t) { return (t || '').trim(); }).length;
      return n === 2 ? 'Os dois escritos' : n === 1 ? 'Rascunho iniciado' : 'Ainda em branco';
    }
    if (id === 'playlist') return (s.playlist || []).length ? plural(s.playlist.length, 'música', 'músicas') : 'Nenhuma música';
    if (id === 'eventos') return (s.eventos || []).length ? plural(s.eventos.length, 'evento', 'eventos') : 'Nenhum marcado';
    if (id === 'moodboard') return (s.moodboard || []).length ? plural(s.moodboard.length, 'foto', 'fotos') : 'Nenhuma foto';
    return '';
  }

  PL.mod('cerimonia', {
    titulo: 'Cerimônia', icone: 'taca', menu: 'Cerimônia',
    render: function () {
      var html = U.cab('Organização', 'Cerimônia e <i>convidados</i>');
      PL.GRUPOS_CER.forEach(function (g) {
        html += '<h2 class="cer-grupo">' + e(g.nome) + '</h2><div class="cer-cards">' + g.mods.map(function (id) {
          var m = PL.mods[id]; if (!m) return '';
          var foto = FOTOS[id];
          return '<button type="button" class="cer-card' + (foto ? ' tem-foto' : '') + '" data-act="ir" data-to="' + id + '"' + (foto ? ' style="--cer-foto:url(\'' + foto + '\')"' : '') + '>' +
            (foto ? '' : '<span class="cer-ic">' + PL.ic(m.icone || 'tarefa') + '</span>') +
            '<span class="cer-txt"><b>' + e(m.menu || m.titulo) + '</b></span></button>';
        }).join('') + '</div>';
      });
      /* linha de bônus: mesmas imagens do site (a da casa nova é a foto da casa) */
      var BONUS = [
        ['tarefas', 'Cronograma', '/img/bonus-calendario.webp?v=2'],
        ['guia', 'Guia econômico', '/img/bonus2-foto.webp?v=3'],
        ['promocoes', 'Casa nova', '/img/cerimonia/casa-nova.webp']
      ];
      html += '<h2 class="cer-grupo">Bônus</h2><div class="cer-cards">' + BONUS.map(function (b) {
        if (!PL.mods[b[0]]) return '';
        return '<button type="button" class="cer-card tem-foto cer-bonus" data-act="ir" data-to="' + b[0] + '" style="--cer-foto:url(\'' + b[2] + '\')">' +
          '<span class="cer-txt"><b>' + e(b[1]) + '</b></span></button>';
      }).join('') + '</div>';
      return html;
    }
  });
})();
