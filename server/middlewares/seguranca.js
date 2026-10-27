const crypto = require('crypto');
const config = require('../config/env');

function identificadorRequisicao(req, res, next) {
  const recebido = req.get('x-request-id');
  const id = recebido && /^[A-Za-z0-9._-]{8,64}$/.test(recebido) ? recebido : crypto.randomUUID();
  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
}

function cabecalhosSeguranca(req, res, next) {
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Origin-Agent-Cluster', '?1');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.removeHeader('X-Powered-By');
  next();
}

function semCacheApi(req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}

function logRequisicao(req, res, next) {
  if (!config.security.logRequests) return next();
  const inicio = process.hrtime.bigint();
  res.on('finish', () => {
    const duracaoMs = Number(process.hrtime.bigint() - inicio) / 1e6;
    console.log(`[${req.id}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duracaoMs.toFixed(1)}ms`);
  });
  next();
}

module.exports = { identificadorRequisicao, cabecalhosSeguranca, semCacheApi, logRequisicao };
