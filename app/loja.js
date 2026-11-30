/* Planner CheckLove: Lojinha do casamento (aberta pela sacola do rodapé).
   Para colocar um produto à venda: preencha img (foto), preco (texto, ex.: 'R$ 49,90') e link (endereço da loja).
   Produto sem link mostra "Em breve" ao tocar. */
(function () {
  'use strict';
  var PL = window.PL, U = PL.ui, e = PL.esc;

  /* img: foto redonda de cada categoria (ex.: '/img/loja/vestidos.webp') */
  var CATS = [
    { id: 'lembrancinhas', nome: 'Lembrancinhas', icone: 'presente', img: '/img/loja/lembrancinhas.webp' },
    { id: 'vestidos', nome: 'Vestidos', icone: 'user', img: '/img/loja/vestidos.webp' },
    { id: 'acessorios', aleatorio: true, nome: 'Acessórios', icone: 'gota', img: '/img/loja/acessorios.webp' },
    { id: 'noivo', nome: 'Traje do noivo', icone: 'duo', img: '/img/loja/noivo.webp' },
    { id: 'decoracao', oculta: true, nome: 'Decoração', icone: 'taca', img: '/img/loja/decoracao.webp' },
    { id: 'natal', oculta: true, nome: 'Natal', icone: 'presente', img: '/img/loja/natal.webp?v=2' },
    { id: 'papelaria', oculta: true, nome: 'Papelaria', icone: 'carta', img: '/img/loja/papelaria.webp' },
    { id: 'padrinhos', nome: 'Padrinhos', icone: 'grupo', img: '/img/loja/padrinhos.webp' },
    { id: 'casa', nome: 'Para sua casa', icone: 'sofa', img: '/img/loja/casa.webp' },
    { id: 'luamel', nome: 'Lua de mel', icone: 'aviao', img: '/img/loja/luamel.webp' },
    { id: 'lembrancas', nome: 'Lembranças', icone: 'foto', img: '/img/loja/lembrancas.webp' }
  ];

  /* categorias que não aparecem em Recomendados (só dentro da própria categoria) */
  var FORA_RECOMENDADOS = ['noivo'];
  var PRODUTOS = [
    { cat: 'lembrancinhas', nome: 'Chaveiros', img: '/img/loja/prod/chaveiros.webp', preco: 'R$ 154,90', qtd: '100 chaveiros personalizados', link: 'https://meli.la/12aPyga' },
    { cat: 'lembrancinhas', nome: 'Caixa para 6 doces com visor', vendas: 1, img: '/img/loja/prod/caixa-doces.webp', preco: 'R$ 151,32', qtd: '70 caixas', link: 'https://meli.la/1x1sW2E' },
    { cat: 'lembrancinhas', nome: 'Saquinhos de organza', img: 'https://http2.mlstatic.com/D_Q_NP_2X_692681-MLB118796323113_102026-E--kit-100-saquinho-saco-organza-7x9-branco-lembrancinha-joia.webp', preco: 'R$ 22,90', qtd: '100 saquinhos 7x9cm', link: 'https://meli.la/2JQ6V8r' },
    { cat: 'lembrancinhas', nome: 'Mini difusor aromatizador', vendas: 1000, nota: 4.8, img: '/img/loja/prod/mini-difusor.webp', preco: 'R$ 54,00', qtd: '30 mini difusores', link: 'https://meli.la/1ofBAZK' },
    { cat: 'lembrancinhas', nome: 'Aromatizador "Enfim, casados!"', vendas: 1000, nota: 4.8, img: '/img/loja/prod/aromatizador.webp', preco: 'R$ 85,00', qtd: '50 aromatizadores', link: 'https://meli.la/32YQVij' },
    { cat: 'lembrancinhas', nome: 'Caixinha para lembrança', vendas: 1000, nota: 4.9, img: '/img/loja/prod/caixinha-lembranca.webp', preco: 'R$ 67,49', qtd: '100 caixinhas 7x7x5cm', link: 'https://meli.la/27tnSi7' },
    { cat: 'lembrancinhas', nome: 'Mini velas aromáticas', img: 'https://http2.mlstatic.com/D_Q_NP_2X_907362-MLB118082356995_092026-E--10-lembrancinha-vela-aromatica-personalizada-organza-e-terco.webp', preco: 'R$ 159,39', qtd: '10 unidades', link: 'https://meli.la/2K6hzgX' },
    { cat: 'lembrancinhas', nome: 'Sabonetes artesanais', img: 'https://http2.mlstatic.com/D_Q_NP_2X_690505-MLB121202350125_112026-E-kit-50-lembrancinhas-sabonete-rosa-flor-encontro-mulheres.webp', preco: 'R$ 69,47', qtd: '50 unidades', link: 'https://meli.la/1zR6nPW' },
    { cat: 'lembrancinhas', nome: 'Chinelos para a pista', img: 'https://http2.mlstatic.com/D_Q_NP_2X_869841-MLB118274918429_092026-E--10-pares-chinelos-personalizados-casamento-aniversario.webp', preco: 'R$ 199,00', qtd: '10 pares', link: 'https://meli.la/31EbDpz' },
    { cat: 'lembrancinhas', nome: 'Mudas de plantas em tubete', img: 'https://http2.mlstatic.com/D_Q_NP_2X_624735-MLB116418876538_092026-E--10-mudas-mini-suculentas-coloridas-lembrancinha-presente.webp', preco: 'R$ 38,70', qtd: '10 mudas de suculentas', link: 'https://meli.la/2wrt6JQ' },
    { cat: 'lembrancinhas', nome: 'Sachês perfumados', img: 'https://http2.mlstatic.com/D_Q_NP_2X_724755-MLB89837760484_082025-E.webp', preco: 'R$ 41,00', qtd: '5 unidades de 10g', link: 'https://meli.la/2A1shYo' },
    { cat: 'lembrancinhas', nome: 'Mini garrafas de cachaça ou licor', img: 'https://http2.mlstatic.com/D_Q_NP_2X_645905-MLB100759002495_122025-E-kit-40-mini.webp', preco: 'R$ 71,24', qtd: '100 garrafinhas PVC 50ml (vazias)', link: 'https://meli.la/2JjPGR4' },
    { cat: 'lembrancinhas', nome: 'Caixinhas para bem-casados', img: 'https://http2.mlstatic.com/D_Q_NP_2X_858816-MLB69456717264_052023-E.webp', preco: 'R$ 56,90', qtd: '100 caixinhas', link: 'https://meli.la/2vwdsPz' },
    { cat: 'lembrancinhas', nome: 'Tubetes personalizados', img: '/img/loja/prod/tubetes.webp', preco: 'R$ 32,10', qtd: '50 tubetes acrílicos 8cm', link: 'https://meli.la/1Q6wYHX' },
    { cat: 'lembrancinhas', nome: 'Mini álcool em gel', img: '/img/loja/prod/alcool-gel.webp', preco: 'R$ 78,50', qtd: '50 unidades', link: 'https://meli.la/1Mm7gRv' },
    { cat: 'lembrancinhas', nome: 'Leques', img: 'https://http2.mlstatic.com/D_Q_NP_2X_778177-MLA119363955508_112026-E.webp', preco: 'R$ 51,20', qtd: '12 leques de madeira', link: 'https://meli.la/2VT6NSB' },
    { cat: 'lembrancinhas', nome: 'Imãs de geladeira', img: 'https://http2.mlstatic.com/D_Q_NP_2X_885014-MLB76600291065_052024-E--ima-de-geladeira-personalizado-lembrancinha-30-unidades.webp', preco: 'R$ 49,80', qtd: '30 unidades', link: 'https://meli.la/2k5XxyH' },
    { cat: 'lembrancinhas', nome: 'Caixinhas acrílicas', img: '/img/loja/prod/caixinhas-acrilicas.webp', preco: 'R$ 69,43', qtd: '100 caixinhas 5x5cm', link: 'https://meli.la/1MDGBGZ' },
    { cat: 'lembrancinhas', nome: 'Difusores de ambiente', img: '/img/loja/prod/difusor.webp', preco: 'R$ 47,69', qtd: '50 mini difusores 40ml', link: 'https://meli.la/1Kb9Jxf' },
    { cat: 'vestidos', nome: 'Vestido longo para o civil com manga de renda', vendas: 500, nota: 4.8, img: '/img/loja/prod/vestido-01.webp?v=2', preco: 'R$ 110,20', link: 'https://meli.la/2nzGCnM' },
    { cat: 'vestidos', nome: 'Vestido de noiva midi ombro a ombro', vendas: 1000, nota: 4.9, img: '/img/loja/prod/vestido-02.webp?v=2', preco: 'R$ 187,18', link: 'https://meli.la/2YuyHUQ' },
    { cat: 'vestidos', nome: 'Vestido de noiva com peito bordado', vendas: 500, nota: 4.7, img: '/img/loja/prod/vestido-03.webp?v=2', preco: 'R$ 269,49', link: 'https://meli.la/2EEFBN4' },
    { cat: 'vestidos', nome: 'Vestido de noiva longo ombro a ombro', vendas: 100, nota: 4.9, img: '/img/loja/prod/vestido-04.webp?v=2', preco: 'R$ 398,90', link: 'https://meli.la/2p5pNZy' },
    { cat: 'vestidos', nome: 'Vestido de noiva longo princesa', vendas: 100, nota: 4.8, img: '/img/loja/prod/vestido-05.webp?v=2', preco: 'R$ 390,92', link: 'https://meli.la/34mNeN6' },
    { cat: 'vestidos', nome: 'Vestido longo de noiva para o civil', vendas: 100, nota: 4.6, img: '/img/loja/prod/vestido-06.webp?v=2', preco: 'R$ 197,16', link: 'https://meli.la/1HJKrp4' },
    { cat: 'vestidos', nome: 'Vestido de noiva simples longo', vendas: 1000, nota: 4.8, img: '/img/loja/prod/vestido-07.webp?v=2', preco: 'R$ 185,90', link: 'https://meli.la/1ytUwsN' },
    { cat: 'vestidos', nome: 'Vestido para casamento civil', vendas: 100, nota: 4.6, img: '/img/loja/prod/vestido-08.webp?v=2', preco: 'R$ 100,99', link: 'https://meli.la/1Svvj3g' },
    { cat: 'vestidos', nome: 'Vestido de alcinha para o civil', vendas: 100, nota: 4.8, img: '/img/loja/prod/vestido-09.webp?v=2', preco: 'R$ 138,90', link: 'https://meli.la/1brFsKr' },
    { cat: 'vestidos', nome: 'Vestido godê de renda manga longa', vendas: 50, nota: 4.4, img: '/img/loja/prod/vestido-11.webp?v=2', preco: 'R$ 149,90', link: 'https://meli.la/1HgUnku' },
    { cat: 'vestidos', nome: 'Vestido sereia longo ombro a ombro', img: '/img/loja/prod/vestido-12.webp?v=2', preco: 'R$ 227,63', link: 'https://meli.la/1u3Vt46' },
    { cat: 'acessorios', nome: 'Véu mantilha de tule longo', vendas: 500, nota: 4.5, img: '/img/loja/prod/veu-01.webp', preco: 'R$ 56,90', link: 'https://meli.la/1VNgsRF' },
    { cat: 'acessorios', nome: 'Véu mantilha 2 metros com renda', vendas: 100, nota: 5.0, img: '/img/loja/prod/veu-02.webp', preco: 'R$ 117,65', link: 'https://meli.la/1iJBCJG' },
    { cat: 'acessorios', nome: 'Véu longo 2 camadas de 3 metros', vendas: 500, nota: 4.8, img: '/img/loja/prod/veu-03.webp', preco: 'R$ 125,21', link: 'https://meli.la/2mgqEB3' },
    { cat: 'acessorios', nome: 'Véu longo com renda e pente', vendas: 100, nota: 5.0, img: '/img/loja/prod/veu-04.webp', preco: 'R$ 159,90', link: 'https://meli.la/313k8kJ' },
    { cat: 'acessorios', nome: 'Coroa tiara de noiva com strass', vendas: 1000, nota: 4.9, img: '/img/loja/prod/tiara-01.webp', preco: 'R$ 42,90', link: 'https://meli.la/1AoTJTk' },
    { cat: 'acessorios', nome: 'Arranjo de cabelo com flores e pérolas', vendas: 1000, nota: 4.8, img: '/img/loja/prod/tiara-02.webp', preco: 'R$ 30,40', link: 'https://meli.la/1TfiNUk' },
    { cat: 'acessorios', nome: 'Pente de noiva prata com pérolas e cristais', vendas: 100, nota: 5.0, img: '/img/loja/prod/tiara-03.webp', preco: 'R$ 34,19', link: 'https://meli.la/1Y9bd2j' },
    { cat: 'acessorios', nome: 'Grinalda de noiva com pérolas', vendas: 1000, nota: 4.8, img: '/img/loja/prod/tiara-04.webp', preco: 'R$ 29,44', link: 'https://meli.la/11hdt1c' },
    { cat: 'acessorios', nome: 'Conjunto colar e brincos gota de strass', vendas: 1000, nota: 4.9, img: '/img/loja/prod/joia-01.webp', preco: 'R$ 29,73', link: 'https://meli.la/1K5cHBw' },
    { cat: 'acessorios', nome: 'Conjunto colar e brincos prata para noiva', vendas: 1000, nota: 4.7, img: '/img/loja/prod/joia-02.webp', preco: 'R$ 47,40', link: 'https://meli.la/2Picegn' },
    { cat: 'acessorios', nome: 'Colar prata 925 ponto de luz coração', vendas: 5000, nota: 4.8, img: '/img/loja/prod/joia-03.webp?v=2', preco: 'R$ 28,18', link: 'https://meli.la/1yXR66u' },
    { cat: 'acessorios', nome: 'Conjunto colar e brinco zircônia folheado a ouro', vendas: 5000, nota: 4.8, img: '/img/loja/prod/joia-04.webp?v=2', preco: 'R$ 36,76', link: 'https://meli.la/2ZzynQJ' },
    { cat: 'acessorios', nome: 'Conjunto dourado flor de zircão', vendas: 1000, nota: 4.6, img: '/img/loja/prod/joia-05.webp?v=2', preco: 'R$ 50,34', link: 'https://meli.la/2D6JyoS' },
    { cat: 'acessorios', nome: 'Kit colar, pulseira e brincos banhado a ouro', vendas: 5000, nota: 4.8, img: '/img/loja/prod/joia-06.webp?v=2', preco: 'R$ 35,62', link: 'https://meli.la/2B3bd6G' },
    { cat: 'acessorios', nome: 'Almofada porta-alianças de renda, pérola e cetim', vendas: 500, nota: 5.0, img: '/img/loja/prod/porta-alianca-01.webp', preco: 'R$ 49,00', link: 'https://meli.la/27r2UoG' },
    { cat: 'acessorios', nome: 'Almofada porta-alianças de renda branca', vendas: 500, nota: 4.9, img: '/img/loja/prod/porta-alianca-02.webp', preco: 'R$ 27,00', link: 'https://meli.la/19jCieQ' },
    { cat: 'acessorios', nome: 'Pulseira bracelete de strass para noiva', vendas: 100, nota: 4.8, img: '/img/loja/prod/pulseira-01.webp', preco: 'R$ 25,55', link: 'https://meli.la/1VjkKNu' },
    { cat: 'acessorios', nome: 'Pulseira de strass trançada para noiva', vendas: 1000, nota: 4.8, img: '/img/loja/prod/pulseira-02.webp', preco: 'R$ 28,40', link: 'https://meli.la/1y8GYep' },
    { cat: 'noivo', nome: 'Gravata-borboleta com regulador', vendas: 5000, nota: 4.8, img: '/img/loja/prod/gravata-borboleta.webp', preco: 'R$ 19,85', qtd: '2 unidades', link: 'https://meli.la/127Q55q' },
    { cat: 'noivo', nome: 'Gravata slim social', vendas: 10000, nota: 4.9, img: '/img/loja/prod/gravata-slim.webp', preco: 'R$ 20,33', link: 'https://meli.la/2vjg8Ez' },
    { cat: 'noivo', nome: 'Gravata slim premium', vendas: 10000, nota: 4.7, img: '/img/loja/prod/gravata-slim-azul.webp', preco: 'R$ 23,08', link: 'https://meli.la/2KZmg2S' },
    { cat: 'noivo', nome: 'Sapato social masculino', vendas: 50000, nota: 4.7, img: '/img/loja/prod/sapato-social.webp', preco: 'R$ 66,40', link: 'https://meli.la/2Y7yQVy' },
    { cat: 'noivo', nome: 'Sapato social masculino com fivela', vendas: 100, nota: 4.8, img: '/img/loja/prod/sapato-social-2.webp', preco: 'R$ 50,72', link: 'https://meli.la/2koGKBk' },
    { cat: 'noivo', nome: 'Sapato social masculino confortável', vendas: 10000, nota: 4.8, img: '/img/loja/prod/sapato-social-3.webp', preco: 'R$ 66,33', link: 'https://meli.la/2dPmLBQ' },
    { cat: 'noivo', nome: 'Sapato social branco', vendas: 1000, nota: 4.7, img: '/img/loja/prod/sapato-branco.webp', preco: 'R$ 92,89', link: 'https://meli.la/22pa2bx' },
    { cat: 'noivo', nome: 'Camisa social masculina manga longa', vendas: 100, nota: 5.0, img: '/img/loja/prod/camisa-01.webp', preco: 'R$ 65,45', link: 'https://meli.la/216G7FT' },
    { cat: 'noivo', nome: 'Camisa social com elastano', vendas: 10000, nota: 4.6, img: '/img/loja/prod/camisa-02.webp', preco: 'R$ 58,67', link: 'https://meli.la/11Udze7' },
    { cat: 'noivo', nome: 'Camisa social slim fit branca', vendas: 250000, nota: 4.7, img: '/img/loja/prod/camisa-03.webp', preco: 'R$ 62,60', link: 'https://meli.la/1zM3tCJ' },
    { cat: 'noivo', nome: 'Terno italiano slim preto', vendas: 50000, nota: 4.5, img: '/img/loja/prod/terno-preto.webp', preco: 'R$ 169,23', link: 'https://meli.la/1BNQ1ji' },
    { cat: 'noivo', nome: 'Terno italiano slim bege', vendas: 50000, nota: 4.5, img: '/img/loja/prod/terno-bege.webp', preco: 'R$ 199,10', link: 'https://meli.la/1BNQ1ji' },
    { cat: 'noivo', nome: 'Terno slim oxford azul', vendas: 10000, nota: 4.5, img: '/img/loja/prod/terno-azul.webp', preco: 'R$ 161,09', link: 'https://meli.la/1qqKz5K' },
    { cat: 'noivo', nome: 'Calça alfaiataria azul-marinho', vendas: 50000, nota: 4.8, img: '/img/loja/prod/calca-alfaiataria.webp', preco: 'R$ 120,00', link: 'https://meli.la/1q7eZiH' },
    { cat: 'noivo', nome: 'Calça alfaiataria bege', vendas: 50000, nota: 4.8, img: '/img/loja/prod/calca-alfaiataria-bege.webp', preco: 'R$ 120,00', link: 'https://meli.la/1q7eZiH' },
    { cat: 'noivo', nome: 'Calça alfaiataria slim fit preta', vendas: 10000, nota: 4.8, img: '/img/loja/prod/calca-slim-preta.webp', preco: 'R$ 64,46', link: 'https://meli.la/1TSDoeW' },
    { cat: 'decoracao', nome: 'Kit boleiras, bandejas e vasos de vidro', vendas: 5000, nota: 4.8, img: '/img/loja/prod/kit-boleiras.webp', preco: 'R$ 75,00', link: 'https://meli.la/1igM2k7' },
    { cat: 'decoracao', nome: 'Placa de boas-vindas', img: '', preco: '', link: '' },
    { cat: 'decoracao', nome: 'Números de mesa', img: '', preco: '', link: '' },
    { cat: 'decoracao', nome: 'Velas e lanternas', img: '', preco: '', link: '' },
    { cat: 'decoracao', nome: 'Topo de bolo', img: '', preco: '', link: '' },
    { cat: 'papelaria', nome: 'Convites', img: '', preco: '', link: '' },
    { cat: 'papelaria', nome: 'Cardápios', img: '', preco: '', link: '' },
    { cat: 'papelaria', nome: 'Livro de assinaturas', img: '', preco: '', link: '' },
    { cat: 'padrinhos', nome: 'Caixa convite para padrinhos com gravata', vendas: 5000, nota: 4.9, img: '/img/loja/prod/caixa-padrinhos.webp', preco: 'R$ 46,99', link: 'https://meli.la/1e5X2iJ' },
    { cat: 'padrinhos', nome: 'Caixa convite com xícara e pires para padrinhos', vendas: 100, nota: 5.0, img: '/img/loja/prod/caixa-xicara-padrinhos.webp', preco: 'R$ 173,62', link: 'https://meli.la/23fYAxL' },
    { cat: 'padrinhos', nome: 'Kit convite padrinhos com 2 canecas e caixa MDF', vendas: 100, img: '/img/loja/prod/kit-canecas-padrinhos.webp', preco: 'R$ 78,20', link: 'https://meli.la/2NxkAaQ' },
    { cat: 'padrinhos', nome: 'Caixa convite padrinhos com 2 taças', vendas: 1000, nota: 4.8, img: '/img/loja/prod/caixa-tacas-padrinhos.webp', preco: 'R$ 51,31', link: 'https://meli.la/1fxanQc' },
    { cat: 'padrinhos', nome: 'Kit padrinhos com caixa e 2 taças personalizadas', vendas: 500, nota: 5.0, img: '/img/loja/prod/kit-tacas-floripa.webp', preco: 'R$ 75,04', link: 'https://meli.la/1e9khe9' },
    { cat: 'padrinhos', nome: 'Kit com 8 gravatas com tag para padrinhos', vendas: 100, nota: 5.0, img: '/img/loja/prod/kit-gravatas-padrinhos.webp', preco: 'R$ 150,00', qtd: '8 gravatas', link: 'https://meli.la/2MxvyzS' },
    { cat: 'padrinhos', nome: 'Kit 10 pulseiras para madrinhas', vendas: 100, nota: 4.8, img: '/img/loja/prod/pulseiras-madrinhas.webp', preco: 'R$ 74,81', qtd: '10 pulseiras', link: 'https://meli.la/1N8QXgR' },
    { cat: 'casa', nome: 'Air fryer oven 15 litros Philco', vendas: 10000, nota: 4.9, img: '/img/loja/prod/airfryer.webp', preco: 'R$ 492,91', link: 'https://meli.la/1FayS42' },
    { cat: 'casa', nome: 'Jogo de jantar 10 peças', vendas: 1000, nota: 4.9, img: '/img/loja/prod/jogo-jantar.webp', preco: 'R$ 159,90', link: 'https://meli.la/1w9CSbc' },
    { cat: 'casa', nome: 'Espelho 60x40 com LED', vendas: 500, nota: 4.8, img: '/img/loja/prod/espelho.webp', preco: 'R$ 131,90', link: 'https://meli.la/1KwK3Y1' },
    { cat: 'casa', nome: 'Smart TV 40" Roku AOC', vendas: 10000, nota: 4.9, img: '/img/loja/prod/smart-tv.webp', preco: 'R$ 1.499,00', link: 'https://meli.la/2xHytiJ' },
    { cat: 'casa', nome: 'Sanduicheira Mondial', vendas: 50000, nota: 4.8, img: '/img/loja/prod/sanduicheira.webp', preco: 'R$ 108,76', link: 'https://meli.la/1TyFkTt' },
    { cat: 'casa', nome: 'Jogo de lençol 4 peças percal', vendas: 100, nota: 4.7, img: '/img/loja/prod/lencol.webp', preco: 'R$ 64,84', link: 'https://meli.la/28knbKg' },
    { cat: 'casa', nome: 'Garrafa térmica nórdica 1L', vendas: 5000, nota: 4.7, img: '/img/loja/prod/garrafa-termica.webp', preco: 'R$ 54,99', link: 'https://meli.la/1QpKup9' },
    { cat: 'casa', nome: 'Lava e seca LG 14kg', vendas: 1000, nota: 4.8, img: '/img/loja/prod/lava-seca.webp?v=2', preco: 'R$ 6.015,00', link: 'https://meli.la/1tyhVKK' },
    { cat: 'casa', nome: 'Cafeteira italiana 6 xícaras', vendas: 1000, nota: 4.8, img: '/img/loja/prod/cafeteira-italiana.webp', preco: 'R$ 52,99', link: 'https://meli.la/1VtRxjh' },
    { cat: 'casa', nome: 'Air fryer Philco 6,5 litros', vendas: 10000, nota: 4.9, img: '/img/loja/prod/airfryer-65.webp', preco: 'R$ 318,66', link: 'https://meli.la/1efejcr' },
    { cat: 'casa', nome: 'Manta para sofá 240x180', vendas: 5000, nota: 4.6, img: '/img/loja/prod/manta-sofa.webp', preco: 'R$ 39,98', link: 'https://meli.la/14Ftsjx' },
    { cat: 'casa', nome: 'Aparelho de jantar 30 peças', vendas: 5000, nota: 4.6, img: '/img/loja/prod/aparelho-jantar-30.webp', preco: 'R$ 75,04', link: 'https://meli.la/2QLrKut' },
    { cat: 'casa', nome: 'Espelho oval 100x40', vendas: 5000, nota: 4.8, img: '/img/loja/prod/espelho-oval.webp', preco: 'R$ 86,90', link: 'https://meli.la/1y9cbAC' },
    { cat: 'casa', nome: 'Geladeira Brastemp 3 portas 630L', vendas: 500, nota: 4.7, img: '/img/loja/prod/geladeira.webp', preco: 'R$ 6.584,00', link: 'https://meli.la/2afWcfc' },
    { cat: 'casa', nome: 'Ventilador de coluna Ventisol 30cm', vendas: 50000, nota: 4.7, img: '/img/loja/prod/ventilador.webp', preco: 'R$ 174,26', link: 'https://meli.la/24gSwFs' },
    { cat: 'casa', nome: 'Cama box baú casal com colchão', vendas: 1000, nota: 4.5, img: '/img/loja/prod/cama-box.webp', preco: 'R$ 395,00', link: 'https://meli.la/2yh3tjB' },
    { cat: 'casa', nome: 'Espelho redondo 50cm com LED', vendas: 10000, nota: 4.8, img: '/img/loja/prod/espelho-redondo.webp', preco: 'R$ 64,60', link: 'https://meli.la/2hHydiW' },
    { cat: 'casa', nome: 'Jogo de toalhas Camesa 4 peças', vendas: 5000, nota: 4.7, img: '/img/loja/prod/toalha-camesa.webp', preco: 'R$ 83,61', link: 'https://meli.la/34193Ep' },
    { cat: 'casa', nome: 'Jogo de toalhas Buddemeyer', vendas: 10000, nota: 4.8, img: '/img/loja/prod/toalha-buddemeyer.webp', preco: 'R$ 179,91', link: 'https://meli.la/1YTWcjk' },
    { cat: 'casa', nome: 'Jogo de panelas Tramontina 5 peças', vendas: 10000, nota: 4.9, img: '/img/loja/prod/panelas.webp', preco: 'R$ 533,49', link: 'https://meli.la/2haPYrP' },
    { cat: 'casa', nome: 'Conjunto de panelas antiaderente 10 peças', vendas: 100000, nota: 4.7, img: '/img/loja/prod/panelas-10.webp', preco: 'R$ 181,55', link: 'https://meli.la/17NdMJN' },
    { cat: 'natal', nome: 'Glamour Midnight O Boticário (colônia feminina)', vendas: 10000, nota: 4.7, img: '/img/loja/prod/glamour-midnight.webp', preco: 'R$ 99,90', link: 'https://meli.la/1DEEYjj' },
    { cat: 'luamel', nome: 'Mala de bordo rígida ABS preta', vendas: 5000, nota: 4.8, img: '/img/loja/prod/mala-preta.webp?v=2', preco: 'R$ 160,95', link: 'https://meli.la/2td4R9u' },
    { cat: 'luamel', nome: 'Mala de bordo rígida rosa', vendas: 1000, nota: 4.8, img: '/img/loja/prod/mala-rosa.webp?v=2', preco: 'R$ 166,50', link: 'https://meli.la/1PoxHXb' },
    { cat: 'luamel', nome: 'Kit organizador de malas', vendas: 10000, nota: 4.8, img: '/img/loja/prod/organizador-malas.webp', preco: 'R$ 29,20', link: 'https://meli.la/1QF6QDJ' },
    { cat: 'luamel', nome: 'Kit nécessaire impermeável 3 peças', vendas: 10000, nota: 4.9, img: '/img/loja/prod/necessaire-washbag.webp', preco: 'R$ 28,49', qtd: '3 nécessaires', link: 'https://meli.la/1aPWkT8' },
    { cat: 'luamel', nome: 'Power bank Basike 20000mAh', vendas: 50000, nota: 4.8, img: '/img/loja/prod/power-bank.webp', preco: 'R$ 139,96', link: 'https://meli.la/1T9J5nu' },
    { cat: 'luamel', nome: 'Bolsa de praia grande em palha', vendas: 1000, nota: 4.9, img: '/img/loja/prod/bolsa-palha.webp', preco: 'R$ 60,89', link: 'https://meli.la/1dGoxbR' },
    { cat: 'luamel', nome: 'Bolsa de praia com nécessaire de brinde', vendas: 1000, nota: 4.9, img: '/img/loja/prod/bolsa-estrela.webp', preco: 'R$ 36,10', link: 'https://meli.la/1PxB29s' },
    { cat: 'lembrancas', nome: 'Caixa da aliança para o pedido', img: '', preco: '', link: '' },
    { cat: 'lembrancas', nome: 'Letreiros para o pedido', img: '', preco: '', link: '' },
    { cat: 'lembrancas', nome: 'Balões para o pedido', img: '', preco: '', link: '' },
    { cat: 'lembrancas', nome: 'Porta-retratos', img: '', preco: '', link: '' },
    { cat: 'lembrancas', nome: 'Álbum do casamento', img: '', preco: '', link: '' },
    { cat: 'lembrancas', nome: 'Quadro com a data', img: '', preco: '', link: '' },
    { cat: 'lembrancas', nome: 'Caixa de memórias', img: '', preco: '', link: '' }
  ];

  /* número de vendas como o Mercado Livre mostra: +10mil, +1000, +500 */
  var ORDEM = {};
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
      var nomeCat = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.nome : ''; };
      var icCat = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.icone : 'presente'; };
      if (cat !== 'todos') {
        /* página da categoria: caminho de volta, título e só os produtos dela */
        var html = '<div class="cer-volta no-print"><button type="button" data-act="ir" data-to="loja">' + PL.ic('baixo') + 'Lojinha</button><span>' + e(nomeCat(cat)) + '</span>' + btCarrinho() + '</div>' +
          '<div class="loja-cat-topo"><span class="loja-bola"' + (function () { var c = CATS.filter(function (x) { return x.id === cat; })[0]; return c.img ? ' style="background-image:url(\'' + e(c.img) + '\')"' : ''; })() + '></span>' +
          '<div><h1>' + e(nomeCat(cat)) + '</h1><small>' + lista.length + (lista.length === 1 ? ' produto' : ' produtos') + '</small></div></div>';
        return html + (lista.length ? grade(lista) : U.vazio('Os produtos desta parte chegam em breve.'));
      }
      var html = U.cab('Lojinha', 'Tudo para o <i>seu casamento</i>', '', [btCarrinho()]);
      /* aviso do grupo de promoções no topo */
      var link = PL.grupoPromo ? PL.grupoPromo() : '';
      html += '<section class="loja-promo"><div class="loja-promo-tx"><span class="loja-promo-selo">Exclusivo</span><b>Grupo de promoções <i>para casa nova</i></b>' +
        '<small>Ofertas selecionadas de eletrodomésticos, utensílios, cama, mesa, banho e decoração para montar sua casa.</small></div>' +
        (link ? '<a class="loja-promo-bt" href="' + e(link) + '" target="_blank" rel="noopener">Entrar no grupo</a>' : '<button type="button" class="loja-promo-bt" data-act="grupoEmBreve">Entrar no grupo</button>') + '</section>';
      html += '<div class="loja-bolas">' + CATS.filter(function (c) { return !c.oculta; }).map(function (c) {
        return '<button type="button" data-act="lojaCat" data-c="' + c.id + '" class="' + (cat === c.id ? 'on' : '') + '"><span class="loja-bola"' + (c.img ? ' style="background-image:url(\'' + e(c.img) + '\')"' : '') + '>' + (c.img ? '' : PL.ic(c.icone)) + '</span><span class="loja-bola-nome">' + e(c.nome) + '</span></button>';
      }).join('') + '</div>';
      /* banner de Natal: abre a página da categoria natal (fora dos círculos) */
      html += '<button type="button" class="loja-natal" data-act="lojaCat" data-c="natal" style="background-image:url(\'/img/loja/natal.webp?v=2\')">' +
        '<span class="loja-natal-tx"><small>Especial</small><b>Natal</b><span>Presentes e decoração para o primeiro Natal de vocês</span><i>Ver ofertas</i></span></button>';
      html += '<h2 class="loja-titulo">Recomendados</h2>';
      return html + grade(lista);
      function grade(lista) { return '<div class="loja-grade">' + lista.map(function (p) {
        var dentro = p.link && noCarrinho(p.link);
        return '<div class="loja-prod" role="link" tabindex="0" data-act="lojaAbrir" data-link="' + e(p.link || '') + '">' +
          (p.link ? '<button type="button" class="loja-add' + (dentro ? ' on' : '') + '" data-act="lojaCarrinho" data-link="' + e(p.link) + '" aria-pressed="' + dentro + '" aria-label="' + (dentro ? 'Tirar do carrinho' : 'Adicionar ao carrinho') + '">' + PL.ic(dentro ? 'certo' : 'carrinho') + '</button>' : '') +
          '<span class="loja-img"' + (p.img ? ' style="background-image:url(\'' + e(p.img) + '\')"' : '') + '>' + (p.img ? '' : PL.ic(icCat(p.cat))) + '</span>' +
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
  PL.acoes.lojaCat = function (d) { location.hash = d.c === 'todos' ? 'loja' : 'loja/' + d.c; };
  PL.acoes.lojaAbrir = function (d) {
    if (!d.link) { PL.toast('Este produto chega em breve na lojinha.'); return; }
    window.open(d.link, '_blank', 'noopener');
  };
})();
