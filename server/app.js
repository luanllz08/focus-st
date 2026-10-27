const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const config = require('./config/env');
const { sanitizacaoGlobal } = require('./middlewares/sanitizacao');
const { tratarErros } = require('./middlewares/erros');
const { rateLimiterGeral, rateLimiterEstatico } = require('./middlewares/rateLimiter');
const {
  identificadorRequisicao,
  cabecalhosSeguranca,
  semCacheApi,
  logRequisicao,
} = require('./middlewares/seguranca');
const { verificarCsrf } = require('./middlewares/csrf');
const rotasPublicas = require('./routes/rotasPublicas');
const rotasAuth = require('./routes/rotasAuth');
const rotasAdmin = require('./routes/rotasAdmin');
const rotasPesquisa = require('./routes/rotasPesquisa');

function politicaCsp() {
  const connectSrc = ["'self'", ...config.cors.origins];
  return {
    useDefaults: true,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'"],
      connectSrc,
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: config.isProducao ? [] : null,
    },
  };
}

function mesmaOrigem(req, origem) {
  try {
    return new URL(origem).hostname === req.hostname;
  } catch (err) {
    return false;
  }
}

function validarOrigem(req, res, next) {
  const origem = req.headers.origin;
  if (!origem) return next();
  if (config.cors.origins.includes(origem)) return next();
  if (mesmaOrigem(req, origem)) return next();
  return res.status(403).json({ erro: 'Origem não permitida.', requestId: req.id });
}

function corsSeguro() {
  return cors({
    origin: true,
    credentials: config.cors.credentials,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id', 'RateLimit', 'RateLimit-Policy'],
    maxAge: 600,
  });
}

function cspLegado() {
  const connectSrc = ["'self'", ...config.cors.origins];
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://unpkg.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    `connect-src ${connectSrc.join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');
}

function legadoEstatico() {
  const diretorio = path.resolve(config.raiz, 'legado');
  const router = express.Router();

  router.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', cspLegado());
    next();
  });

  router.use(express.static(diretorio, {
    dotfiles: 'ignore',
    index: 'index.html',
    maxAge: config.isProducao ? '1h' : 0,
  }));

  return router;
}

function criarApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', config.security.trustProxy);

  app.use(identificadorRequisicao);

  app.use(helmet({
    contentSecurityPolicy: politicaCsp(),
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    frameguard: { action: 'deny' },
    hsts: config.security.hstsEnabled
      ? { maxAge: config.security.hstsMaxAge, includeSubDomains: true, preload: false }
      : false,
    noSniff: true,
    xssFilter: true,
  }));

  app.use(cabecalhosSeguranca);
  app.use(validarOrigem);
  app.use(corsSeguro());
  app.use(express.json({ limit: config.security.bodyLimit }));
  app.use(sanitizacaoGlobal);
  app.use(logRequisicao);

  app.get('/js/config.js', (req, res) => {
    const payload = {
      API_BASE_URL: config.public.apiBaseUrl,
      API_TIMEOUT_MS: config.public.apiTimeoutMs,
      CSRF_HEADER_NAME: config.security.csrfHeaderName,
    };
    res.type('application/javascript');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(`window.APP_CONFIG = Object.assign(${JSON.stringify(payload)}, window.APP_CONFIG || {});\n`);
  });

  app.use(rateLimiterEstatico);
  app.use(express.static(config.frontend.dir, {
    dotfiles: 'ignore',
    index: false,
    redirect: false,
    maxAge: config.isProducao ? '1h' : 0,
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  }));

  const api = express.Router();
  api.use(rateLimiterGeral);
  api.use(semCacheApi);
  api.use(verificarCsrf);
  api.use(rotasPublicas);
  api.use(rotasPesquisa);
  api.use('/auth', rotasAuth);
  api.use('/admin', rotasAdmin);
  app.use('/api', api);

  app.use('/legado', legadoEstatico());

  app.get('/', (req, res) => {
    res.redirect('/legado/index.html');
  });

  app.get('/admin/login', (req, res) => {
    res.sendFile(path.join(config.frontend.dir, 'admin/login.html'));
  });

  app.get('/admin/dashboard', (req, res) => {
    res.sendFile(path.join(config.frontend.dir, 'admin/dashboard.html'));
  });

  app.use((req, res) => {
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ erro: 'Rota não encontrada.' });
    }
    return res.status(404).type('text/plain').send('Página não encontrada.');
  });

  app.use(tratarErros);

  return app;
}

module.exports = criarApp;
