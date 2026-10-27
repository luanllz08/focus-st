const config = require('../config/env');

const CACHE = new Map();
const CACHE_CAMPOS = new Map();

const TIPOS = Object.freeze({
  GERAL: 'geral',
  ARTIGO: 'artigo',
  VIDEO: 'video',
  RESUMO: 'resumo',
  EXERCICIO: 'exercicio',
});

const PALAVRAS_AREA = Object.freeze({
  exatas: 'ciências exatas',
  biologicas: 'ciências biológicas',
  humanas: 'ciências humanas',
});

const PALAVRAS_NIVEL = Object.freeze({
  'ensino-medio': 'ensino médio',
  vestibular: 'vestibular ENEM',
  superior: 'ensino superior',
});

const CAMPOS_OPENALEX = Object.freeze({
  exatas: [
    'Engineering',
    'Mathematics',
    'Computer Science',
    'Physics and Astronomy',
    'Chemistry',
  ],
  biologicas: [
    'Medicine',
    'Agricultural and Biological Sciences',
    'Biochemistry, Genetics and Molecular Biology',
    'Health Professions',
    'Neuroscience',
  ],
  humanas: [
    'Social Sciences',
    'Arts and Humanities',
    'Economics, Econometrics and Finance',
    'Psychology',
    'Decision Sciences',
  ],
});

const USER_AGENT = `FocusSTT-Pesquisa/1.0 (${config.pesquisa.emailContato || 'projeto-foco-stt'})`;

function urlSegura(url) {
  if (!url || typeof url !== 'string') return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch (err) {
    return null;
  }
}

function texto(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.join(' ');
  return String(value);
}

function limpar(value, limite = 400) {
  const resultado = texto(value).replace(/\s+/g, ' ').trim();
  if (resultado.length <= limite) return resultado;
  return `${resultado.slice(0, limite - 1).trim()}…`;
}

function removerTags(html) {
  return texto(html).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function consultarExterno(url) {
  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), config.pesquisa.timeoutMs);

  try {
    const resposta = await fetch(url, {
      signal: controlador.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': USER_AGENT,
      },
    });

    if (!resposta.ok) {
      const erro = new Error('Fonte externa indisponível.');
      erro.codigo = 'FONTE_INDISPONIVEL';
      erro.statusExterno = resposta.status;
      throw erro;
    }

    return await resposta.json();
  } finally {
    clearTimeout(temporizador);
  }
}

function chaveCache(chave) {
  if (config.pesquisa.cacheTtlMs <= 0) return null;
  const registro = CACHE.get(chave);
  if (!registro) return null;
  if (Date.now() > registro.expiraEm) {
    CACHE.delete(chave);
    return null;
  }
  return registro.valor;
}

function guardarCache(chave, valor) {
  if (config.pesquisa.cacheTtlMs <= 0) return;
  CACHE.set(chave, { valor, expiraEm: Date.now() + config.pesquisa.cacheTtlMs });
  if (CACHE.size > 200) {
    const maisAntigo = CACHE.keys().next().value;
    CACHE.delete(maisAntigo);
  }
}

function montarConsulta(termo, areas, niveis) {
  const partes = [termo];
  for (const area of areas) {
    if (PALAVRAS_AREA[area]) partes.push(PALAVRAS_AREA[area]);
  }
  for (const nivel of niveis) {
    if (PALAVRAS_NIVEL[nivel]) partes.push(PALAVRAS_NIVEL[nivel]);
  }
  return partes.join(' ');
}

async function primeiroNaoVazio(executores) {
  let ultimoErro = null;

  for (const executor of executores) {
    try {
      const resultados = await executor();
      if (resultados && resultados.length) return resultados;
    } catch (err) {
      ultimoErro = err;
    }
  }

  if (ultimoErro) throw ultimoErro;
  return [];
}

async function buscarWikipedia(consultas, { limite, resumo = false }) {
  const idioma = config.pesquisa.idiomaWiki;

  const consultar = async (termo) => {
    const url = `https://${idioma}.wikipedia.org/w/api.php?action=query&generator=search`
      + `&gsrsearch=${encodeURIComponent(termo)}&gsrlimit=${limite}`
      + '&prop=extracts%7Cinfo%7Cpageimages&exintro=1&explaintext=1&inprop=url'
      + '&piprop=thumbnail&pithumbsize=200&format=json&formatversion=2&origin=*';

    const dados = await consultarExterno(url);
    const paginas = dados && dados.query && Array.isArray(dados.query.pages) ? dados.query.pages : [];

    return paginas.map((pagina) => ({
      tipo: resumo ? TIPOS.RESUMO : TIPOS.GERAL,
      titulo: limpar(pagina.title, 200),
      descricao: limpar(pagina.extract, resumo ? 280 : 420),
      url: urlSegura(pagina.fullurl),
      fonte: 'Wikipédia',
      imagem: urlSegura(pagina.thumbnail && pagina.thumbnail.source),
      extra: {},
    })).filter((item) => item.titulo && item.url);
  };

  return primeiroNaoVazio([
    () => consultar(consultas.refinada),
    () => consultar(consultas.simples),
  ]);
}

async function buscarWikibooks(consultas, limite) {
  const idioma = config.pesquisa.idiomaWiki;

  const consultar = async (termo) => {
    const url = `https://${idioma}.wikibooks.org/w/api.php?action=query&generator=search`
      + `&gsrsearch=${encodeURIComponent(termo)}&gsrlimit=${limite}`
      + '&prop=extracts%7Cinfo%7Cpageimages&exintro=1&explaintext=1&inprop=url'
      + '&piprop=thumbnail&pithumbsize=200&format=json&formatversion=2&origin=*';

    const dados = await consultarExterno(url);
    const paginas = dados && dados.query && Array.isArray(dados.query.pages) ? dados.query.pages : [];

    return paginas.map((pagina) => ({
      tipo: TIPOS.EXERCICIO,
      titulo: limpar(pagina.title, 200),
      descricao: limpar(pagina.extract, 320),
      url: urlSegura(pagina.fullurl),
      fonte: 'Wikibooks',
      imagem: urlSegura(pagina.thumbnail && pagina.thumbnail.source),
      extra: { material: 'Exercícios' },
    })).filter((item) => item.titulo && item.url);
  };

  return primeiroNaoVazio([
    () => consultar(consultas.refinada),
    () => consultar(consultas.simples),
  ]);
}

function reconstruirResumo(indices) {
  if (!indices || typeof indices !== 'object') return '';
  const palavras = [];
  for (const [palavra, posicoes] of Object.entries(indices)) {
    if (!Array.isArray(posicoes)) continue;
    for (const posicao of posicoes) palavras[posicao] = palavra;
  }
  return palavras.filter(Boolean).join(' ').trim();
}

async function idsCamposOpenAlex() {
  if (CACHE_CAMPOS.size > 0) return CACHE_CAMPOS;

  try {
    const url = 'https://api.openalex.org/fields?per-page=100';
    const dados = await consultarExterno(url);
    const resultados = dados && Array.isArray(dados.results) ? dados.results : [];
    for (const campo of resultados) {
      const id = String(campo.id).split('/').pop();
      CACHE_CAMPOS.set(campo.display_name, id);
    }
  } catch (err) {
    return new Map();
  }

  return CACHE_CAMPOS;
}

async function filtroAreaOpenAlex(areas) {
  if (!areas.length) return null;
  const mapa = await idsCamposOpenAlex();
  const ids = [];

  for (const area of areas) {
    for (const nome of CAMPOS_OPENALEX[area] || []) {
      const id = mapa.get(nome);
      if (id) ids.push(id);
    }
  }

  return ids.length ? ids.join('|') : null;
}

async function buscarOpenAlex(consultas, areas, limite) {
  const filtroArea = await filtroAreaOpenAlex(areas);

  const consultar = async (termo, usarFiltro) => {
    const filtros = [];
    if (usarFiltro && filtroArea) filtros.push(`primary_topic.field.id:${filtroArea}`);

    let url = `https://api.openalex.org/works?search=${encodeURIComponent(termo)}&per-page=${limite}`;
    if (filtros.length) url += `&filter=${encodeURIComponent(filtros.join(','))}`;
    if (config.pesquisa.emailContato) url += `&mailto=${encodeURIComponent(config.pesquisa.emailContato)}`;

    const dados = await consultarExterno(url);
    const trabalhos = dados && Array.isArray(dados.results) ? dados.results : [];

    return trabalhos.map((trabalho) => {
      const local = trabalho.primary_location || {};
      const fonte = local.source && local.source.display_name;
      const resumo = reconstruirResumo(trabalho.abstract_inverted_index);
      const urlPublicacao = urlSegura(local.landing_page_url)
        || urlSegura(trabalho.doi)
        || urlSegura(trabalho.open_access && trabalho.open_access.oa_url);

      return {
        tipo: TIPOS.ARTIGO,
        titulo: limpar(trabalho.title, 220),
        descricao: resumo
          ? limpar(resumo, 400)
          : `Artigo publicado${trabalho.publication_year ? ` em ${trabalho.publication_year}` : ''} em ${fonte || 'revista científica'}.`,
        url: urlPublicacao,
        fonte: fonte || 'OpenAlex',
        imagem: null,
        extra: {
          material: 'Artigo científico',
          ano: trabalho.publication_year || null,
          doi: trabalho.doi ? String(trabalho.doi).replace('https://doi.org/', '') : null,
          tipo: trabalho.type || null,
          citacoes: typeof trabalho.cited_by_count === 'number' ? trabalho.cited_by_count : null,
          pdf: urlSegura(local.pdf_url),
          acessoAberto: Boolean(trabalho.open_access && trabalho.open_access.is_oa),
        },
      };
    }).filter((item) => item.titulo && item.url);
  };

  return primeiroNaoVazio([
    () => consultar(consultas.refinada, true),
    () => consultar(consultas.simples, true),
    () => consultar(consultas.simples, false),
  ]);
}

async function buscarCrossref(consultas, limite) {
  const consultar = async (termo) => {
    const url = `https://api.crossref.org/works?query=${encodeURIComponent(termo)}&rows=${limite}`
      + '&select=title,abstract,URL,container-title,publisher,issued,DOI,type,author';

    const dados = await consultarExterno(url);
    const itens = dados && dados.message && Array.isArray(dados.message.items) ? dados.message.items : [];

    return itens.map((item) => {
      const container = Array.isArray(item['container-title']) ? item['container-title'][0] : '';
      const ano = item.issued && item.issued['date-parts'] && item.issued['date-parts'][0]
        ? item.issued['date-parts'][0][0]
        : null;
      const autores = Array.isArray(item.author) && item.author.length
        ? item.author.slice(0, 3).map((autor) => autor.family || autor.name).filter(Boolean).join(', ')
        : '';

      return {
        tipo: TIPOS.ARTIGO,
        titulo: limpar(Array.isArray(item.title) ? item.title[0] : '', 220),
        descricao: item.abstract
          ? limpar(removerTags(item.abstract), 400)
          : `${container || item.publisher || 'Publicação científica'}${ano ? ` (${ano})` : ''}${autores ? ` — ${autores}` : ''}.`,
        url: urlSegura(item.URL) || (item.DOI ? urlSegura(`https://doi.org/${item.DOI}`) : null),
        fonte: container || item.publisher || 'Crossref',
        imagem: null,
        extra: {
          material: 'Artigo científico',
          ano,
          doi: item.DOI || null,
          tipo: item.type || null,
          pdf: null,
          acessoAberto: false,
        },
      };
    }).filter((item) => item.titulo && item.url);
  };

  return primeiroNaoVazio([
    () => consultar(consultas.refinada),
    () => consultar(consultas.simples),
  ]);
}

function coletarDuckDuckGo(topicos, limite) {
  const resultados = [];

  const visitar = (lista) => {
    for (const topico of lista) {
      if (resultados.length >= limite) return;
      if (Array.isArray(topico.Topics)) {
        visitar(topico.Topics);
        continue;
      }
      if (topico.FirstURL && topico.Text) {
        resultados.push({
          tipo: TIPOS.GERAL,
          titulo: limpar(removerTags(topico.Text), 200),
          descricao: `Resultado relacionado oferecido pelo DuckDuckGo para a consulta realizada.`,
          url: urlSegura(topico.FirstURL),
          fonte: 'DuckDuckGo',
          imagem: null,
          extra: { material: 'Resultado complementar' },
        });
      }
    }
  };

  visitar(topicos || []);
  return resultados;
}

async function buscarDuckDuckGo(termo, limite) {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(termo)}`
    + '&format=json&no_html=1&skip_disambig=1&t=focus-stt';

  const dados = await consultarExterno(url);
  const resultados = [];

  if (dados && dados.AbstractText && dados.AbstractURL) {
    resultados.push({
      tipo: TIPOS.GERAL,
      titulo: limpar(dados.Heading || termo, 200),
      descricao: limpar(dados.AbstractText, 400),
      url: urlSegura(dados.AbstractURL),
      fonte: 'DuckDuckGo',
      imagem: urlSegura(dados.Image),
      extra: { material: 'Resumo verificado' },
    });
  }

  resultados.push(...coletarDuckDuckGo(dados && dados.RelatedTopics, limite));
  return resultados;
}

async function buscarYouTube(termo, limite) {
  const chave = config.pesquisa.youtubeApiKey;
  if (!chave) return [];

  const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video`
    + `&maxResults=${limite}&relevanceLanguage=pt&regionCode=BR&q=${encodeURIComponent(termo)}&key=${encodeURIComponent(chave)}`;

  const dados = await consultarExterno(url);
  const itens = dados && Array.isArray(dados.items) ? dados.items : [];

  return itens.map((item) => {
    const snippet = item.snippet || {};
    const videoId = item.id && item.id.videoId;
    const thumbs = snippet.thumbnails || {};

    return {
      tipo: TIPOS.VIDEO,
      titulo: limpar(snippet.title, 200),
      descricao: limpar(snippet.description, 300),
      url: videoId ? urlSegura(`https://www.youtube.com/watch?v=${videoId}`) : null,
      fonte: limpar(snippet.channelTitle, 80) || 'YouTube',
      imagem: urlSegura((thumbs.high || thumbs.medium || thumbs.default || {}).url),
      extra: {
        material: 'Vídeo-aula',
        canal: limpar(snippet.channelTitle, 80),
        publicadoEm: snippet.publishedAt || null,
        videoId: videoId || null,
      },
    };
  }).filter((item) => item.titulo && item.url);
}

function aviso(texto, fonte) {
  return { fonte, mensagem: texto };
}

async function executarFonte(nome, executor) {
  try {
    const resultado = await executor();
    return { nome, resultados: resultado, erro: null };
  } catch (err) {
    return { nome, resultados: [], erro: err };
  }
}

async function executarConsulta(termo, tipos, areas, niveis) {
  const limite = config.pesquisa.limiteResultados;
  const consultas = {
    simples: termo,
    refinada: montarConsulta(termo, areas, niveis),
  };
  const avisos = [];
  const alvos = tipos.length ? tipos : [TIPOS.GERAL];

  const porTipo = {
    [TIPOS.ARTIGO]: async () => {
      const [openAlex, crossref] = await Promise.all([
        executarFonte('OpenAlex', () => buscarOpenAlex(consultas, areas, limite)),
        executarFonte('Crossref', () => buscarCrossref(consultas, Math.min(limite, 8))),
      ]);

      const artigos = [...openAlex.resultados, ...crossref.resultados];
      if (artigos.length === 0 && (openAlex.erro || crossref.erro)) {
        avisos.push(aviso('As bases de artigos científicos não responderam agora.', 'Artigos científicos'));
      }
      return artigos;
    },

    [TIPOS.VIDEO]: async () => {
      if (!config.pesquisa.youtubeApiKey) {
        avisos.push(aviso(
          'A API do YouTube não está configurada neste ambiente. Use a pesquisa direta no YouTube apresentada abaixo.',
          'Vídeo-aulas'
        ));
        return [];
      }
      const youtube = await executarFonte('YouTube', () => buscarYouTube(termo, limite));
      if (youtube.erro) {
        avisos.push(aviso('A integração do YouTube está indisponível no momento.', 'Vídeo-aulas'));
      }
      return youtube.resultados;
    },

    [TIPOS.EXERCICIO]: async () => {
      const wikibooks = await executarFonte('Wikibooks', () => buscarWikibooks(consultas, limite));
      if (wikibooks.erro) {
        avisos.push(aviso('A base de exercícios (Wikibooks) não respondeu agora.', 'Exercícios'));
      }
      return wikibooks.resultados;
    },

    [TIPOS.RESUMO]: async () => {
      const [wikipedia, openAlex] = await Promise.all([
        executarFonte('Wikipédia', () => buscarWikipedia(consultas, { limite, resumo: true })),
        executarFonte('OpenAlex', () => buscarOpenAlex(consultas, areas, limite)),
      ]);

      const pdfs = openAlex.resultados
        .filter((item) => item.extra && item.extra.pdf)
        .map((item) => ({ ...item, tipo: TIPOS.RESUMO, extra: { ...item.extra, material: 'Resumo / PDF' } }));

      if (wikipedia.resultados.length === 0 && pdfs.length === 0 && (wikipedia.erro || openAlex.erro)) {
        avisos.push(aviso('As fontes de resumo não responderam agora.', 'Resumos / PDFs'));
      }
      return [...wikipedia.resultados, ...pdfs];
    },

    [TIPOS.GERAL]: async () => {
      const [wikipedia, duckduckgo] = await Promise.all([
        executarFonte('Wikipédia', () => buscarWikipedia(consultas, { limite })),
        executarFonte('DuckDuckGo', () => buscarDuckDuckGo(termo, limite)),
      ]);

      if (wikipedia.resultados.length === 0 && duckduckgo.resultados.length === 0
        && (wikipedia.erro || duckduckgo.erro)) {
        avisos.push(aviso('Nenhuma fonte externa respondeu à consulta agora.', 'Pesquisa geral'));
      }
      return [...wikipedia.resultados, ...duckduckgo.resultados];
    },
  };

  const lotes = await Promise.all(alvos.map((tipo) => porTipo[tipo]()));
  const resultados = lotes.flat();

  return { resultados: resultados.slice(0, limite), avisos };
}

const PesquisaService = {
  async buscar({ termo, tipos, areas, niveis }) {
    const chave = JSON.stringify({ termo, tipos, areas, niveis });
    const emCache = chaveCache(chave);
    if (emCache) return { ...emCache, cache: true };

    const { resultados, avisos: avisosGerados } = await executarConsulta(termo, tipos, areas, niveis);

    const consulta = encodeURIComponent(termo);
    const resposta = {
      consulta: termo,
      tipos,
      areas,
      niveis,
      resultados,
      avisos: avisosGerados,
      linksExternos: {
        google: `https://www.google.com/search?q=${consulta}`,
        bing: `https://www.bing.com/search?q=${consulta}`,
        youtube: `https://www.youtube.com/results?search_query=${consulta}`,
      },
      fontes: ['Wikipédia', 'Wikibooks', 'OpenAlex', 'Crossref', 'DuckDuckGo', 'YouTube'],
      total: resultados.length,
    };

    guardarCache(chave, resposta);
    return { ...resposta, cache: false };
  },
};

module.exports = PesquisaService;
module.exports.TIPOS = TIPOS;
