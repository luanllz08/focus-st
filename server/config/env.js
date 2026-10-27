const path = require('path');
const crypto = require('crypto');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const RAIZ = path.resolve(__dirname, '../..');
const AMBIENTE = (process.env.NODE_ENV || 'development').trim();
const IS_PRODUCAO = AMBIENTE === 'production';

const MARCADORES_SEGREDOS = [
  'CHANGE_ME',
  'INSEGURO',
  'MUDE_EM_PRODUCAO',
  'TROQUE_ESTE',
  'REPLACE_ME',
  'EXEMPLO',
];

function texto(chave, padrao = '') {
  const bruto = process.env[chave];
  if (bruto === undefined || bruto === null) return padrao;
  const valor = String(bruto).trim();
  return valor === '' ? padrao : valor;
}

function inteiro(chave, padrao, min = Number.MIN_SAFE_INTEGER, max = Number.MAX_SAFE_INTEGER) {
  const bruto = texto(chave);
  if (!bruto) return padrao;
  const convertido = Number.parseInt(bruto, 10);
  if (!Number.isFinite(convertido)) return padrao;
  if (convertido < min) return min;
  if (convertido > max) return max;
  return convertido;
}

function booleano(chave, padrao) {
  const bruto = texto(chave).toLowerCase();
  if (!bruto) return padrao;
  return ['1', 'true', 'sim', 'yes', 'on'].includes(bruto);
}

function lista(chave, padrao = []) {
  const bruto = texto(chave);
  if (!bruto) return padrao;
  return bruto.split(',').map((item) => item.trim()).filter(Boolean);
}

function resolver(caminho) {
  return path.isAbsolute(caminho) ? caminho : path.resolve(RAIZ, caminho);
}

function trustProxy() {
  const bruto = texto('TRUST_PROXY');
  if (!bruto || bruto.toLowerCase() === 'false') return false;
  if (bruto.toLowerCase() === 'true') return true;
  if (/^\d+$/.test(bruto)) return Number.parseInt(bruto, 10);
  return lista('TRUST_PROXY');
}

function avaliarSegredo(bruto) {
  if (!bruto) return { valido: false, motivo: 'ausente' };
  if (MARCADORES_SEGREDOS.some((marcador) => bruto.toUpperCase().includes(marcador))) {
    return { valido: false, motivo: 'contém marcador de placeholder' };
  }
  if (bruto.length < 32) return { valido: false, motivo: 'tem menos de 32 caracteres' };
  return { valido: true, motivo: 'válido' };
}

const problemas = [];
const avisos = [];

const port = inteiro('PORT', 3000, 1, 65535);
const host = texto('HOST', IS_PRODUCAO ? '0.0.0.0' : '127.0.0.1');

const segredoBruto = texto('JWT_SECRET');
const diagnosticoSegredo = avaliarSegredo(segredoBruto);
let jwtSecret = segredoBruto;

if (!diagnosticoSegredo.valido) {
  if (IS_PRODUCAO) {
    problemas.push(`JWT_SECRET ${diagnosticoSegredo.motivo}. Defina um segredo de no mínimo 32 caracteres no arquivo .env.`);
  } else {
    jwtSecret = crypto.randomBytes(48).toString('hex');
    avisos.push(`JWT_SECRET ${diagnosticoSegredo.motivo} no .env: chave efêmera gerada em memória (tokens expiram a cada reinício do servidor).`);
  }
}

const corsOrigins = lista('CORS_ORIGIN', [
  `http://localhost:${port}`,
  `http://127.0.0.1:${port}`,
]);

const frontendDir = resolver(texto('FRONTEND_DIR', './frontend'));
const dbFile = resolver(texto('DB_FILE', './database/focus_stt.db'));

const bcryptRounds = inteiro('BCRYPT_ROUNDS', 12, 10, 15);
if (IS_PRODUCAO && bcryptRounds < 12) {
  avisos.push('BCRYPT_ROUNDS abaixo de 12 em produção: o requisito RSNF-SEG-01 exige custo mínimo 12.');
}

const seedSenha = texto('SEED_ADMIN_PASSWORD');
if (IS_PRODUCAO && (!seedSenha || seedSenha.length < 12)) {
  problemas.push('SEED_ADMIN_PASSWORD ausente ou com menos de 12 caracteres: defina no .env antes de rodar o seed em produção.');
}

if (IS_PRODUCAO && !texto('TRUST_PROXY')) {
  avisos.push('TRUST_PROXY não definido em produção: ajuste conforme a quantidade de proxies reversos (ex.: TRUST_PROXY=1).');
}

if (IS_PRODUCAO && corsOrigins.some((origem) => origem === '*' || !origem.startsWith('https://'))) {
  avisos.push('CORS_ORIGIN em produção deve conter apenas origens HTTPS explícitas.');
}

if (problemas.length > 0) {
  const erro = new Error(
    `Configuração de ambiente inválida (NODE_ENV=${AMBIENTE}):\n- ${problemas.join('\n- ')}`
  );
  erro.code = 'ENV_INVALIDO';
  throw erro;
}

module.exports = {
  raiz: RAIZ,
  ambiente: AMBIENTE,
  isProducao: IS_PRODUCAO,
  port,
  host,
  avisos,
  frontend: {
    dir: frontendDir,
    url: frontendDir,
  },
  public: {
    apiBaseUrl: texto('PUBLIC_API_BASE_URL', '/api'),
    apiTimeoutMs: inteiro('PUBLIC_API_TIMEOUT_MS', 15000, 1000),
  },
  jwt: {
    secret: jwtSecret,
    expiration: inteiro('JWT_EXPIRATION', 3600, 60, 86400),
    issuer: texto('JWT_ISSUER', 'focus-stt'),
    audience: texto('JWT_AUDIENCE', 'focus-stt-api'),
    algorithm: 'HS256',
  },
  bcryptRounds,
  db: {
    file: dbFile,
  },
  cors: {
    origins: corsOrigins,
    credentials: booleano('CORS_CREDENTIALS', false),
  },
  rateLimit: {
    windowMs: inteiro('RATE_LIMIT_WINDOW_MS', 900000, 1000),
    max: inteiro('RATE_LIMIT_MAX', 100, 1),
    loginMax: inteiro('RATE_LIMIT_LOGIN_MAX', 10, 1),
    atendimentoMax: inteiro('RATE_LIMIT_ATENDIMENTO_MAX', 5, 1),
    pesquisaMax: inteiro('RATE_LIMIT_PESQUISA_MAX', 30, 1),
    skipSuccessfulLogin: booleano('RATE_LIMIT_SKIP_SUCCESSFUL_LOGIN', true),
  },
  security: {
    bodyLimit: texto('BODY_LIMIT', '16kb'),
    trustProxy: trustProxy(),
    hstsEnabled: booleano('HSTS_ENABLED', IS_PRODUCAO),
    hstsMaxAge: inteiro('HSTS_MAX_AGE', 31536000, 0),
    cookieSecure: booleano('COOKIE_SECURE', IS_PRODUCAO),
    cookieSameSite: texto('COOKIE_SAME_SITE', 'strict'),
    csrfEnabled: booleano('CSRF_ENABLED', true),
    csrfCookieName: texto('CSRF_COOKIE_NAME', 'focus_csrf'),
    csrfHeaderName: texto('CSRF_HEADER_NAME', 'x-csrf-token'),
    requestTimeoutMs: inteiro('REQUEST_TIMEOUT_MS', 30000, 1000),
    headersTimeoutMs: inteiro('HEADERS_TIMEOUT_MS', 35000, 1000),
    keepAliveTimeoutMs: inteiro('KEEP_ALIVE_TIMEOUT_MS', 10000, 0),
    logRequests: booleano('LOG_REQUESTS', !IS_PRODUCAO),
  },
  seed: {
    nome: texto('SEED_ADMIN_NAME', 'Administrador'),
    email: texto('SEED_ADMIN_EMAIL', 'admin@focussstt.com'),
    senha: seedSenha,
  },
  pesquisa: {
    timeoutMs: inteiro('PESQUISA_TIMEOUT_MS', 7000, 1000, 30000),
    cacheTtlMs: inteiro('PESQUISA_CACHE_TTL_MS', 300000, 0),
    limiteResultados: inteiro('PESQUISA_LIMITE_RESULTADOS', 10, 1, 25),
    idiomaWiki: texto('PESQUISA_WIKI_IDIOMA', 'pt'),
    emailContato: texto('PESQUISA_EMAIL_CONTATO', ''),
    youtubeApiKey: texto('YOUTUBE_API_KEY', ''),
  },
};
