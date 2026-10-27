const API = (() => {
  const configuracao = Object.assign({
    API_BASE_URL: '/api',
    API_TIMEOUT_MS: 15000,
    CSRF_HEADER_NAME: 'X-CSRF-Token',
  }, window.APP_CONFIG || {});

  const BASE = String(configuracao.API_BASE_URL).replace(/\/+$/, '');
  const TOKEN_KEY = 'focus_stt_token';
  const CREDENCIAIS = /^https?:\/\//i.test(BASE) ? 'include' : 'same-origin';

  let csrfToken = null;
  let csrfPromise = null;

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function montarUrl(url) {
    if (/^https?:\/\//i.test(url)) return url;
    return `${BASE}${url.startsWith('/') ? url : `/${url}`}`;
  }

  async function obterTokenCsrf(forcar = false) {
    if (csrfToken && !forcar) return csrfToken;
    if (!csrfPromise) {
      csrfPromise = fetch(`${BASE}/auth/csrf`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        credentials: CREDENCIAIS,
      })
        .then((res) => {
          if (!res.ok) throw new Error('Falha ao obter token CSRF.');
          return res.json();
        })
        .then((data) => {
          csrfToken = data.csrfToken;
          csrfPromise = null;
          return csrfToken;
        })
        .catch((err) => {
          csrfPromise = null;
          throw err;
        });
    }
    return csrfPromise;
  }

  async function request(method, url, body = null, repetir = true) {
    const headers = { Accept: 'application/json' };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== null) headers['Content-Type'] = 'application/json';

    if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
      headers[configuracao.CSRF_HEADER_NAME] = await obterTokenCsrf();
    }

    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), configuracao.API_TIMEOUT_MS);

    let res;
    try {
      res = await fetch(montarUrl(url), {
        method,
        headers,
        body: body !== null ? JSON.stringify(body) : undefined,
        credentials: CREDENCIAIS,
        signal: controlador.signal,
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        throw { status: 0, mensagem: 'Tempo de resposta excedido. Tente novamente.', erros: [] };
      }
      throw { status: 0, mensagem: 'Falha de conexão com o servidor.', erros: [] };
    } finally {
      clearTimeout(temporizador);
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 403 && repetir && typeof data.erro === 'string' && data.erro.includes('CSRF')) {
        await obterTokenCsrf(true);
        return request(method, url, body, false);
      }
      throw {
        status: res.status,
        mensagem: data.erro || data.mensagem || 'Erro na requisição.',
        erros: data.erros || [],
      };
    }

    return data;
  }

  const api = {
    post: (url, body) => request('POST', url, body),
    get: (url) => request('GET', url),
    patch: (url, body) => request('PATCH', url, body),
    delete: (url) => request('DELETE', url),
    getToken,
    obterTokenCsrf,
  };

  window.API = api;
  window.api = api;
  return api;
})();
