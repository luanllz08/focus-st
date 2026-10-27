const rateLimit = require('express-rate-limit');
const config = require('../config/env');

function createLimiter({ max, windowMs, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests,
    skip: (req) => req.method === 'OPTIONS',
    validate: { trustProxy: false, xForwardedForHeader: false },
    handler: (req, res) => res.status(429).json({
      erro: 'Muitas requisições. Tente novamente mais tarde.',
      requestId: req.id,
    }),
  });
}

const rateLimiterGeral = createLimiter({
  max: config.rateLimit.max,
  windowMs: config.rateLimit.windowMs,
});

const rateLimiterLogin = createLimiter({
  max: config.rateLimit.loginMax,
  windowMs: config.rateLimit.windowMs,
  skipSuccessfulRequests: config.rateLimit.skipSuccessfulLogin,
});

const rateLimiterAtendimento = createLimiter({
  max: config.rateLimit.atendimentoMax,
  windowMs: config.rateLimit.windowMs,
});

const rateLimiterEstatico = createLimiter({
  max: Math.max(config.rateLimit.max * 5, 500),
  windowMs: config.rateLimit.windowMs,
});

const rateLimiterPesquisa = createLimiter({
  max: config.rateLimit.pesquisaMax,
  windowMs: config.rateLimit.windowMs,
});

module.exports = {
  rateLimiterGeral,
  rateLimiterLogin,
  rateLimiterAtendimento,
  rateLimiterEstatico,
  rateLimiterPesquisa,
};
