(function () {
  'use strict';

  const PORTA_SERVIDOR = '3000';
  const CHAVE_HISTORICO = 'focus_stt_historico_pesquisa';
  const HISTORICO_PADRAO = ['Análise Sintática', 'Equação do 2º Grau', 'Revolução Industrial'];
  const MAXIMO_HISTORICO = 6;

  const campoBusca = document.getElementById('campoBusca');
  const botaoBusca = document.getElementById('botaoBusca');
  const listaResultados = document.getElementById('listaResultados');
  const historicoItens = document.querySelector('.history-items');

  if (!campoBusca || !botaoBusca || !listaResultados) return;

  const chavesTipo = Array.from(document.querySelectorAll('input[data-tipo]'));
  const chavesArea = Array.from(document.querySelectorAll('input[data-area]'));
  const chavesNivel = Array.from(document.querySelectorAll('input[data-nivel]'));

  window.__focusSttErros = [];
  window.addEventListener('error', (evento) => {
    window.__focusSttErros.push(String(evento.message));
  });
  window.addEventListener('unhandledrejection', (evento) => {
    window.__focusSttErros.push(String(evento.reason));
  });

  const ROTULOS_TIPO = {
    geral: 'Wikipédia',
    artigo: 'Artigo',
    video: 'Vídeo-Aula',
    resumo: 'Resumo',
    exercicio: 'Exercício',
  };

  let controlador = null;
  let requisicaoAtual = 0;
  let ultimaChave = '';
  let ultimaExecucao = 0;

  function baseApi() {
    if (typeof window.FOCUS_STT_API === 'string' && window.FOCUS_STT_API) {
      return window.FOCUS_STT_API.replace(/\/+$/, '');
    }
    const { protocol, hostname, port } = window.location;
    if (protocol === 'file:') return `http://localhost:${PORTA_SERVIDOR}/api`;
    if (port === PORTA_SERVIDOR) return '/api';
    return `http://${hostname}:${PORTA_SERVIDOR}/api`;
  }

  function criarElemento(tag, classe, conteudo) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (conteudo !== undefined && conteudo !== null) elemento.textContent = conteudo;
    return elemento;
  }

  function urlSegura(valor) {
    if (!valor || typeof valor !== 'string') return null;
    try {
      const url = new URL(valor);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
      return url.toString();
    } catch (err) {
      return null;
    }
  }

  function linkExterno(texto, url) {
    const seguro = urlSegura(url);
    const link = criarElemento('a', 'btn-card', texto);
    if (seguro) {
      link.href = seguro;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.setAttribute('aria-disabled', 'true');
    }
    return link;
  }

  function coletarFiltros() {
    return {
      tipos: chavesTipo.filter((chave) => chave.checked).map((chave) => chave.dataset.tipo),
      areas: chavesArea.filter((chave) => chave.checked).map((chave) => chave.dataset.area),
      niveis: chavesNivel.filter((chave) => chave.checked).map((chave) => chave.dataset.nivel),
    };
  }

  function montarUrl(termo, filtros) {
    const parametros = new URLSearchParams();
    parametros.set('q', termo);
    if (filtros.tipos.length) parametros.set('tipos', filtros.tipos.join(','));
    if (filtros.areas.length) parametros.set('areas', filtros.areas.join(','));
    if (filtros.niveis.length) parametros.set('niveis', filtros.niveis.join(','));
    return `${baseApi()}/pesquisa?${parametros.toString()}`;
  }

  function linksDaBusca(termo) {
    const consulta = encodeURIComponent(termo);
    return {
      google: `https://www.google.com/search?q=${consulta}`,
      bing: `https://www.bing.com/search?q=${consulta}`,
      youtube: `https://www.youtube.com/results?search_query=${consulta}`,
    };
  }

  function rotuloTipo(tipo) {
    return ROTULOS_TIPO[tipo] || 'Resultado';
  }

  function criarEstrela() {
    const estrela = criarElemento('span', 'favorite-star', '★');
    estrela.setAttribute('role', 'button');
    estrela.setAttribute('tabindex', '0');
    estrela.title = 'Favoritar resultado';
    return estrela;
  }

  function criarCard(resultado) {
    const card = criarElemento('article', 'result-card');

    const estrela = criarEstrela();
    card.appendChild(estrela);

    card.appendChild(criarElemento('span', 'tag', rotuloTipo(resultado.tipo)));
    card.appendChild(criarElemento('h2', null, resultado.titulo || 'Sem título'));

    const imagem = urlSegura(resultado.imagem);
    if (imagem) {
      const miniatura = document.createElement('img');
      miniatura.className = 'result-thumb';
      miniatura.src = imagem;
      miniatura.alt = '';
      miniatura.loading = 'lazy';
      miniatura.referrerPolicy = 'no-referrer';
      card.appendChild(miniatura);
    }

    if (resultado.descricao) {
      card.appendChild(criarElemento('p', null, resultado.descricao));
    }

    const url = urlSegura(resultado.url);
    const metadados = criarElemento('div', 'result-meta');
    metadados.appendChild(criarElemento('span', 'fonte', resultado.fonte || 'Fonte externa'));

    if (url) {
      const endereco = criarElemento('a', 'result-url', url.replace(/^https?:\/\//, '').replace(/\/$/, ''));
      endereco.href = url;
      endereco.target = '_blank';
      endereco.rel = 'noopener noreferrer';
      metadados.appendChild(endereco);
    }

    const extra = resultado.extra || {};
    if (extra.ano) metadados.appendChild(criarElemento('span', 'result-extra', String(extra.ano)));
    if (extra.canal && extra.canal !== resultado.fonte) {
      metadados.appendChild(criarElemento('span', 'result-extra', extra.canal));
    }
    if (extra.doi) metadados.appendChild(criarElemento('span', 'result-extra', `DOI: ${extra.doi}`));

    card.appendChild(metadados);

    const acoes = criarElemento('div', 'acoes-resultado');
    const acessar = criarElemento('a', 'btn-card', 'Acessar Conteúdo');
    if (url) {
      acessar.href = url;
      acessar.target = '_blank';
      acessar.rel = 'noopener noreferrer';
    }
    acoes.appendChild(acessar);

    const pdf = urlSegura(extra.pdf);
    if (pdf) {
      const verPdf = criarElemento('a', 'btn-card', 'Ver PDF');
      verPdf.href = pdf;
      verPdf.target = '_blank';
      verPdf.rel = 'noopener noreferrer';
      acoes.appendChild(verPdf);
    }

    card.appendChild(acoes);
    return card;
  }

  function mostrarMensagem(titulo, descricao, acoes) {
    listaResultados.textContent = '';
    const caixa = criarElemento('div', 'busca-mensagem');
    caixa.appendChild(criarElemento('h3', null, titulo));
    caixa.appendChild(criarElemento('p', null, descricao));

    if (acoes && acoes.length) {
      const container = criarElemento('div', 'busca-acoes');
      acoes.forEach((acao) => container.appendChild(acao));
      caixa.appendChild(container);
    }

    listaResultados.appendChild(caixa);
  }

  function mostrarAvisos(avisos) {
    if (!avisos || !avisos.length) return null;
    const caixa = criarElemento('div', 'busca-mensagem busca-aviso');
    avisos.forEach((aviso) => {
      const linha = criarElemento('p', null, aviso.mensagem);
      if (aviso.fonte) linha.appendChild(criarElemento('strong', null, ` ${aviso.fonte}.`));
      caixa.appendChild(linha);
    });
    return caixa;
  }

  function mostrarCarregando(termo) {
    listaResultados.textContent = '';
    const caixa = criarElemento('div', 'busca-mensagem');
    caixa.appendChild(criarElemento('div', 'busca-carregando', `Buscando resultados para "${termo}"...`));
    listaResultados.appendChild(caixa);
  }

  function descreverFiltros(dados) {
    const partes = [];
    if (dados.tipos && dados.tipos.length) {
      partes.push(`Tipo: ${dados.tipos.map(rotuloTipo).join(', ')}`);
    } else {
      partes.push('Tipo: Pesquisa geral');
    }
    if (dados.areas && dados.areas.length) partes.push(`Grande área: ${dados.areas.join(', ')}`);
    if (dados.niveis && dados.niveis.length) partes.push(`Nível: ${dados.niveis.join(', ')}`);
    return partes.join(' • ');
  }

  function renderizar(dados, termo) {
    listaResultados.textContent = '';

    const resultados = Array.isArray(dados.resultados) ? dados.resultados : [];
    const avisos = Array.isArray(dados.avisos) ? dados.avisos : [];
    const links = linksDaBusca(termo);
    const tipos = dados.tipos || [];

    if (!resultados.length) {
      const acoes = [];
      if (tipos.indexOf('video') !== -1) acoes.push(linkExterno('Abrir no YouTube', links.youtube));
      acoes.push(linkExterno('Pesquisar no Google', links.google));
      acoes.push(linkExterno('Pesquisar no Bing', links.bing));

      mostrarMensagem(
        'Nenhum resultado encontrado',
        `Não localizamos conteúdo para "${termo}" nas fontes consultadas. `
        + 'Você pode ampliar a busca diretamente nos serviços abaixo.',
        acoes
      );

      const caixaAviso = mostrarAvisos(avisos);
      if (caixaAviso) listaResultados.appendChild(caixaAviso);
      return;
    }

    const resumo = criarElemento('p', 'busca-filtros', descreverFiltros(dados));
    listaResultados.appendChild(resumo);

    const fragmento = document.createDocumentFragment();
    resultados.forEach((resultado) => fragmento.appendChild(criarCard(resultado)));
    listaResultados.appendChild(fragmento);

    if (tipos.indexOf('video') !== -1) {
      const extras = criarElemento('div', 'busca-acoes');
      extras.appendChild(linkExterno('Ver mais vídeos no YouTube', links.youtube));
      listaResultados.appendChild(extras);
    }

    const caixaAviso = mostrarAvisos(avisos);
    if (caixaAviso) listaResultados.appendChild(caixaAviso);
  }

  function chaveHistorico() {
    return typeof FocusConta !== 'undefined' && FocusConta.chave
      ? FocusConta.chave(CHAVE_HISTORICO)
      : CHAVE_HISTORICO;
  }

  function lerHistorico() {
    try {
      const bruto = localStorage.getItem(chaveHistorico());
      const guardado = bruto ? JSON.parse(bruto) : [];
      if (Array.isArray(guardado)) {
        return guardado.filter((item) => typeof item === 'string' && item.trim());
      }
    } catch (err) {
      // armazenamento indisponível
    }
    return [];
  }

  function registrarHistorico(termo) {
    let termos = lerHistorico();

    termos = termos.filter((item) => item !== termo);
    termos.unshift(termo);
    termos = termos.slice(0, MAXIMO_HISTORICO);

    try {
      localStorage.setItem(chaveHistorico(), JSON.stringify(termos));
    } catch (err) {
      // armazenamento indisponível: o histórico fica apenas em memória
    }

    desenharHistorico(termos);
  }

  function desenharHistorico(termos) {
    if (!historicoItens) return;
    const lista = termos && termos.length ? termos : HISTORICO_PADRAO;

    historicoItens.textContent = '';
    lista.forEach((termo) => {
      const link = criarElemento('a', 'history-tag', termo);
      link.href = '#';
      link.dataset.termo = termo;
      link.addEventListener('click', (evento) => {
        evento.preventDefault();
        campoBusca.value = termo;
        executarPesquisa();
      });
      historicoItens.appendChild(link);
    });
  }

  async function executarPesquisa() {
    const termo = campoBusca.value.trim();

    if (!termo) {
      mostrarMensagem(
        'Digite um assunto',
        'Informe um tema, matéria ou palavra-chave para iniciar a pesquisa.'
      );
      campoBusca.focus();
      return;
    }

    const filtros = coletarFiltros();
    const chave = JSON.stringify({ termo, filtros });

    if (chave === ultimaChave && Date.now() - ultimaExecucao < 1500) return;
    ultimaChave = chave;
    ultimaExecucao = Date.now();

    registrarHistorico(termo);

    if (controlador) controlador.abort();
    controlador = new AbortController();
    const identificador = ++requisicaoAtual;

    mostrarCarregando(termo);

    try {
      const resposta = await fetch(montarUrl(termo, filtros), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controlador.signal,
      });

      const dados = await resposta.json().catch(() => ({}));

      if (identificador !== requisicaoAtual) return;

      if (!resposta.ok) {
        mostrarMensagem(
          'Não foi possível realizar a pesquisa',
          dados.erro || 'O serviço de busca não respondeu agora. Tente novamente em instantes.'
        );
        return;
      }

      renderizar(dados, termo);
    } catch (erro) {
      if (erro && erro.name === 'AbortError') return;
      if (identificador !== requisicaoAtual) return;
      mostrarMensagem(
        'Não foi possível realizar a pesquisa',
        'Não foi possível contatar o servidor de busca. Confirme que a aplicação está em execução '
        + 'e tente novamente.'
      );
    }
  }

  botaoBusca.addEventListener('click', (evento) => {
    evento.preventDefault();
    executarPesquisa();
  });

  campoBusca.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter') {
      evento.preventDefault();
      executarPesquisa();
    }
  });

  chavesTipo.forEach((chave) => {
    chave.addEventListener('change', () => {
      if (chave.checked) {
        chavesTipo.forEach((outra) => {
          if (outra !== chave) outra.checked = false;
        });
      }
      if (campoBusca.value.trim()) executarPesquisa();
    });
  });

  chavesArea.concat(chavesNivel).forEach((chave) => {
    chave.addEventListener('change', () => {
      if (campoBusca.value.trim()) executarPesquisa();
    });
  });

  desenharHistorico(lerHistorico());

  const termoInicial = new URLSearchParams(window.location.search).get('q');
  if (termoInicial) {
    campoBusca.value = termoInicial;
    executarPesquisa();
  } else {
    mostrarMensagem(
      'Pesquise qualquer assunto',
      'Digite um tema, matéria ou palavra-chave e pressione Enter ou clique em Pesquisar. '
      + 'Use os filtros ao lado para escolher entre pesquisa geral, artigos científicos, '
      + 'vídeo-aulas, resumos e exercícios.'
    );
  }
})();
